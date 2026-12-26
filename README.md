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
| Declined payments | A failed payment treated as paid | Written |
| Refunds | Refunded totals drift | Written |

## Run it

1. `npm ci`
2. Copy `.env.example` to `.env` and paste your Paystack test key (secret, or restricted with read and write access to transactions).
3. `npm test`

The HTML report is written to `reports/report.html`.

## A finding worth knowing

Reusing a transaction reference is rejected, but an identical partial refund sent
twice is accepted twice in test mode. Code that retries refunds has to check what has
already been refunded before sending again.
