# paystack-api-bdd

BDD regression checks for payment APIs, written in Gherkin and run with Cucumber and
Playwright's API client against Paystack **test mode**. No real money moves.

## Why this exists

A retried request is where double charges come from. These scenarios check what was
actually stored, not only what the response said.

## What it covers

| Area | Risk | Status |
|---|---|---|
| Duplicate requests | A retry opens a second transaction | Written |
| Declined payments | A failed payment treated as paid | Planned |
| Refunds | Refunded totals drift | Planned |

## Run it

1. `npm ci`
2. Copy `.env.example` to `.env` and paste your Paystack test key (secret, or restricted with read and write access to transactions).
3. `npm test`

The HTML report is written to `reports/report.html`.
