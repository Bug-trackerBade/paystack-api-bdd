const assert = require('node:assert/strict');

const describe = ({ status, body }) => `HTTP ${status}: ${body.message}`;

function assertAccepted(response) {
  assert.equal(response.status, 200, `request was not accepted, ${describe(response)}`);
  assert.equal(response.body.status, true, `accepted with status false, ${describe(response)}`);
}

module.exports = { describe, assertAccepted };
