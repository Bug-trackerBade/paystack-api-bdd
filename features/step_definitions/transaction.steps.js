const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

async function initialize(world, amount, reference) {
  world.responses.push(await world.send('POST', '/transaction/initialize', {
    email: 'customer@example.com',
    amount,
    currency: 'NGN',
    reference,
  }));
}

const describe = ({ status, body }) => `HTTP ${status}: ${body.message}`;

function assertAccepted(response) {
  assert.equal(response.status, 200, `transaction was not accepted, ${describe(response)}`);
  assert.equal(response.body.status, true, `accepted with status false, ${describe(response)}`);
}

Given('I have a fresh transaction reference', function () {
  this.reference = randomUUID();
});

When('I initialize a {int} kobo transaction with that reference', async function (amount) {
  await initialize(this, amount, this.reference);
});

When('I initialize a {int} kobo transaction with a different reference', async function (amount) {
  await initialize(this, amount, randomUUID());
});

Then('the first request is accepted', function () {
  assertAccepted(this.responses[0]);
});

Then('both requests are accepted', function () {
  assert.equal(this.responses.length, 2);
  this.responses.forEach(assertAccepted);
});

Then('the second request is rejected as a duplicate reference', function () {
  const [first, second] = this.responses;
  assertAccepted(first);
  assert.equal(second.body.status, false,
    `a used reference was accepted again, ${describe(second)}`);
  assert.match(second.body.message, /duplicate.*reference/i,
    `rejected for the wrong reason, ${describe(second)}`);
});

Then('the two transactions are different', function () {
  const [first, second] = this.responses;
  assert.notEqual(second.body.data.reference, first.body.data.reference);
  assert.notEqual(second.body.data.access_code, first.body.data.access_code,
    'two separate references collapsed into one transaction');
});

Then('the stored transaction amount is {int} kobo', async function (amount) {
  const stored = await this.send('GET', `/transaction/verify/${this.reference}`);
  assertAccepted(stored);
  assert.equal(stored.body.data.amount, amount,
    `the stored amount changed: expected ${amount} kobo, found ${stored.body.data.amount}`);
});
