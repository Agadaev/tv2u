# tv2u accounts and access

## Admin
`/admin` uses the Sites platform's trusted signed-in identity plus the server-side `ADMIN_EMAIL` allowlist. Client passwords never grant administrator access. Admin can create/edit/suspend clients, assign playlists, and generate a setup/reset link.

## Client login
`/portal/` provides email/password login. There is no open registration: the admin creates the account, then uses **Set up / reset login → Generate setup link**. Share this link directly with the intended client. It expires in 24 hours and is single-use. The client chooses a 12–128 character password. Creating a new link revokes the previous password and sessions.

When Firebase is enabled, the administrator instead uses **Set up / reset login → Email Firebase invitation**. The server creates the matching Firebase Email/Password user when necessary and asks Firebase to send its password-reset email. This requires `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` from a restricted Firebase service account. The client email must exactly match the active tv2u client record. The legacy setup link remains available only as a non-Firebase fallback.

Passwords use salted scrypt (N=16384, r=8, p=5). Sessions use random 256-bit tokens, stored hashed server-side, in Secure/HttpOnly/SameSite=Lax host-only cookies. Sessions expire after seven days. Logout, reset, suspension, and email changes revoke access. Sign-in and setup attempts are throttled. State-changing requests require the same Origin. Client playlist lookup uses only the authenticated session's client ID.

User approved a public landing/login page on December 12, 2026. Admin routes and account APIs remain authenticated; the public page contains no client data. Coinbase payments are still unavailable.

## Sharing playlists
Store the client's provider playlist URL privately. Clients can view/copy it after login. Suspending an account blocks portal access but cannot revoke a provider URL already copied; revoke that at the IPTV provider.

## Validation
Password/access-control unit tests and local full-flow tests cover setup, token reuse, incorrect passwords, cookie attributes, per-client playlist isolation, admin denial, reset/logout/suspension/email-change invalidation, rejected duplicate-email updates, throttling, CSRF, malformed requests. Browser checks confirmed login, playlist display and logout. All fixtures are local only.
