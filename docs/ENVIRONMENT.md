# Environment

Copy `.env.example` to `.env`. Do not commit `.env`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string. Local Docker publishes host port 5433 |
| `API_PORT` | API listen port, default 4000 |
| `WEB_ORIGIN` | Browser origin allowed to call the API |
| `API_INTERNAL_URL` | URL the Next.js server uses to reach the API |
| `JWT_ACCESS_SECRET` | Signs access tokens. Use a long random value |
| `JWT_REFRESH_SECRET` | Reserved for refresh-token signing material |
| `MFA_ENCRYPTION_KEY` | Encrypts staff TOTP secrets at rest |
| `JWT_ACCESS_TTL` | Access token lifetime, default `15m` |
| `JWT_REFRESH_TTL` | Refresh session lifetime, default `7d` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | First staff account, created once by the seed |
| `DEMO_SEED` | `true` only in development. Refused when `NODE_ENV=production` |
| `RESEND_API_KEY` / `EMAIL_FROM` | Outbound email. Blank logs messages instead of sending |
| `ENQUIRY_TO_EMAIL` | Inbox for public quote and contact forms (web app, no database). Blank uses the company email. Set with `RESEND_API_KEY` and `EMAIL_FROM` in `apps/web/.env.local` or the Vercel project. In production, enquiries are refused if `RESEND_API_KEY` is missing |
| `STORAGE_DRIVER` | `local` or `s3` |
| `S3_ENDPOINT` / `S3_REGION` / `S3_BUCKET` / `S3_ACCESS_KEY` / `S3_SECRET_KEY` | S3-compatible storage |
| `WHATSAPP_TOKEN` / `WHATSAPP_PHONE_NUMBER_ID` | WhatsApp Business Cloud API. The public WhatsApp button uses the number saved in company settings and does not need these |
| `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN` | Error monitoring. Leave blank to disable |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 measurement ID. Leave blank to disable |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL used for SEO |

Company address, phone, WhatsApp number, email and map are not environment variables. Enter them in Admin → Settings after a person at the company confirms them. Empty values stay unpublished.

Legal pages ship as drafts with a review banner. Turn that banner off in settings only after counsel has approved the text.
