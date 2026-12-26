const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { describe, assertAccepted } = require('../../support/assertions');

// Paystack's published test cards. They work only with a test key; sending raw
// card details to a live integration requires PCI DSS compliance.
const CARDS = {
  successful: { number: '4084084084084081', cvv: '408' },
  declined: { number: '4084080000005408', cvv: '001' },
  'insufficient funds': { number: '4084080000670037', cvv: '787' },
};

async function charge(world, amount, card) {
  assert.ok(CARDS[card], `unknown test card "${card}"`);
  world.reference = randomUUID();
  world.charge = await world.send('POST', '/charge', {
    email: 'customer@example.com',
    amount,
    currency: 'NGN',
    reference: world.reference,
    card: { ...CARDS[card], expiry_month: '12', expiry_year: '30' },
  });
}

async function storedTransaction(world) {
  const stored = await world.send('GET', `/transaction/verify/${world.reference}`);
  assertAccepted(stored);
  return stored.body.data;
}

When(/^I charge (\d+) kobo to the (.+) test card$/, async function (amount, card) {
  await charge(this, Number(amount), card);
});

Then('the charge is rejected with {string}', function (reason) {
  const { body } = this.charge;
  assert.equal(body.status, false, `the charge was accepted, ${describe(this.charge)}`);
  assert.equal(body.data?.message, reason, `rejected for the wrong reason, ${describe(this.charge)}`);
});

Then('the stored transaction status is {string}', async function (status) {
  const stored = await storedTransaction(this);
  assert.equal(stored.status, status,
    `expected a "${status}" transaction, stored as "${stored.status}" (${stored.gateway_response})`);
});

Given('a successful payment of {int} kobo', async function (amount) {
  await charge(this, amount, 'successful');
  assertAccepted(this.charge);
  const stored = await storedTransaction(this);
  assert.equal(stored.status, 'success', `the payment did not succeed: ${stored.gateway_response}`);
  this.transactionId = stored.id;
});

When('I refund {int} kobo', async function (amount) {
  this.responses.push(await this.send('POST', '/refund', { transaction: this.reference, amount }));
});

Then('every refund is accepted', function () {
  this.responses.forEach(assertAccepted);
});

Then('the last refund is rejected with {string}', function (reason) {
  const last = this.responses.at(-1);
  this.responses.slice(0, -1).forEach(assertAccepted);
  assert.equal(last.body.status, false, `the refund was accepted, ${describe(last)}`);
  assert.ok(last.body.message.includes(reason), `rejected for the wrong reason, ${describe(last)}`);
});

Then('the recorded refunds total {int} kobo', async function (expected) {
  const list = await this.send('GET', `/refund?transaction=${this.transactionId}`);
  assertAccepted(list);
  const total = list.body.data
    .filter((refund) => refund.status !== 'failed')
    .reduce((sum, refund) => sum + refund.amount, 0);
  assert.equal(total, expected, `refunded total is ${total} kobo, expected ${expected}`);
});
