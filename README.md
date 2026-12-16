# tv2u

tv2u is a responsive TV-plan website with channel browsing, setup guidance, a private client portal, account administration, and payment-provider integrations.

## Hosting

- `docs/` is the static public website published with GitHub Pages.
- The client portal, administrator tools, Firebase authentication, database, playlists, and payment callbacks run on the server-backed deployment.
- GitHub Pages links portal visitors to the secure backend because GitHub Pages cannot execute server-side routes or keep merchant secrets.

## Local development

Node.js 22.13 or newer is required.

```sh
npm run install:ci
npm run dev
```

Run `npm run build` to create the server deployment in `dist/`.

Never commit `.env`, `.dev.vars`, merchant credentials, Firebase service-account keys, or playlist credentials.
