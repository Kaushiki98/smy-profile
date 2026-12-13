# Deployment

## Suggested shape

- Frontend: Vercel, root directory `apps/web`.
- API: a Node host that can run `node dist/main.js` and reach PostgreSQL. Nest is not a Vercel-native server.
- Database: managed PostgreSQL 16.
- Files: S3-compatible bucket with the API credentials. Do not put the private storage directory on a public web root.
- Email: Resend, with a verified `EMAIL_FROM` domain.

## Build

```bash
npm ci
npm run db:generate
npm run db:deploy
NODE_ENV=production DEMO_SEED=false npm run db:seed
npm run build
```

`db:seed` in production creates roles, the catalogue structure and the staff account. It refuses demonstration data and it refuses the example admin password.

Set `ADMIN_EMAIL` to a mailbox you control. Set `ADMIN_PASSWORD` to a unique password before the first seed. The seed does not overwrite that password on later runs.

## Frontend environment

```text
API_INTERNAL_URL=https://api.example.com
JWT_ACCESS_SECRET=<same value as the API>
NEXT_PUBLIC_SITE_URL=https://www.example.com
NEXT_PUBLIC_GA_ID=
```

The browser calls `/api/v1`, which the Next.js server proxies to `API_INTERNAL_URL`. Access and refresh tokens are httpOnly cookies on the site origin.

## API environment

Set `NODE_ENV=production`, `WEB_ORIGIN` to the public site origin, strong JWT and MFA secrets, `STORAGE_DRIVER=s3`, and the Resend key if mail should actually send. Set `SENTRY_DSN` when you want error monitoring.

Cookies are marked `Secure` in production.

## Database backups

Take a daily logical backup from the managed database, for example:

```bash
pg_dump "$DATABASE_URL" --format=custom --file "lakshmi-$(date -u +%F).dump"
```

Keep backups outside the application server. Restore with `pg_restore` into a new database and run `npm run db:deploy` only if that database is behind the current migrations.

## After go-live

1. Sign in as the staff account and change the password.
2. Enable multi-factor authentication from a staff session (`POST /api/v1/auth/mfa/setup`, then confirm the code).
3. Enter the real company address, phone, email and WhatsApp number in Settings.
4. Replace representative gallery images with company photographs.
5. Have counsel review the legal drafts, edit them, then clear the review banner.
6. Submit the sitemap in Google Search Console. Analytics starts only after `NEXT_PUBLIC_GA_ID` is set.

## What this deployment does not do

It does not issue certificates of origin, analysis or other regulatory documents. Staff can upload files a laboratory or authority actually provided and choose who may download them.
