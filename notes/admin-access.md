# Administrator access

The private administrator console is at `/admin`. It uses the Site's trusted visitor identity and the server-side `ADMIN_EMAIL` environment setting. Only the configured site-owner email is authorized. The setting is stored as a hosted secret, never in browser code.

Client records and playlist URLs are stored in D1. Add and edit clients, set active/suspended status, assign a playlist URL, and copy the provider link to share manually. No email or message is sent automatically. Suspending a client blocks the per-client playlist endpoint, but cannot revoke a provider URL already shared; revocation must happen at the IPTV provider.

`GET /api/playlist` returns only the signed-in, active client's playlist matched to their trusted email identity. Client email/password sign-in and Coinbase payments are still pending setup. Existing owner-private Site audience is preserved; this update does not invite clients or expose the site publicly.

Validation: unit checks plus local integration tests cover anonymous/client denial, owner access, cross-origin rejection, creation/editing, duplicate emails, playlist isolation, suspended access, and removal of the public admin preview. Local fixtures are never deployed.
