# tv2u client portal and billing

## Client area
- Authenticated client identity; server-side access only to their own account.
- Account balance in USD, stored as integer cents.
- Top-up amounts and provider-hosted payment checkout.
- Balance changes only after verified payment confirmation, never browser redirects.
- Payment history, invoice list, and invoice payment details.

## Administrator area
- Explicit administrator identity, enforced on every server operation.
- Client list, balances, invoices, and payment status.
- Create an invoice for a selected client with an amount, description, and due date.
- No automatic charges or outgoing messages without the administrator's explicit action.
- Idempotent payment reconciliation and an append-only account ledger.

## Pending choices
- Coinbase-only crypto top-ups selected. User has no Coinbase account yet; business country is still unknown.
- Email/password sign-in selected; authentication provider configuration is required.
- Merchant connection; no payment credentials are currently configured on this Site.

## Hosting constraints
- Current Site is owner-private; client access requires an appropriate audience or invitation setup.
- Sites supports ChatGPT sign-in natively. External authentication support must be established before choosing an external provider.
- Existing static pricing page remains live while portal implementation is prepared.

## Current monthly prices (USD)
Mini 4.80; Base 7.60; VIP 19.60; Israeli 12.00; Russian 7.60; USA 12.00. Optional sports 6.00; included with VIP.
