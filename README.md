# MixZone

Customer storefront and store-owner dashboard built with React, Vite, Cloudflare Pages Functions, and D1.

## Local development

```sh
npm ci
npm run dev
```

Run `npm run lint` and `npm run build` before publishing.

## Cloudflare setup

The Pages project needs the `DB` D1 binding configured in `wrangler.toml`, plus the `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` secrets. Set secrets in Cloudflare; do not put them in the repository. Generate a session secret with:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

For a new database, apply `schema.sql` once. Then apply versioned migrations:

```sh
npx wrangler d1 execute mixzone-db --remote --file=schema.sql
npx wrangler d1 migrations apply mixzone-db --remote
```

The migration keeps product stock in sync with new orders and restores stock when an order is deleted. Admin login is unavailable until both Cloudflare secrets are configured.
