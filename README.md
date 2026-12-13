# Lakshmi Enterprises

Premium public website and B2B trading platform for quartz and industrial minerals.

The public site presents the company. The buyer portal, supplier portal and admin dashboard run the enquiry-to-delivery workflow on PostgreSQL. Chemical values are stored per batch. The catalogue does not invent a purity, a certificate, an address or a phone number.

## Applications

- Public website: home, about, products, quality, industries, sourcing, gallery, contact, quote request and draft legal pages.
- Buyer portal: registration, RFQs, quotations, orders and documents.
- Supplier portal: registration, material listings, assigned RFQs, offers, purchase orders and dispatch updates.
- Admin dashboard: approvals, catalogue, inventory, RFQ matching, quotations, orders, shipments, CRM, reports, staff and settings.

## Stack

Next.js, React, TypeScript and Tailwind on the frontend. NestJS, Prisma and PostgreSQL on the API. Passwords are hashed with bcrypt. Sessions use httpOnly cookies. Staff can enable TOTP. Files stay in private storage unless they are public catalogue images.

## Run locally

1. Copy `.env.example` to `.env` and replace the three secrets.
2. Start PostgreSQL: `npm run db:up`. The container publishes port 5433 so it can run beside another PostgreSQL already using 5432.
3. Install dependencies: `npm install`
4. Generate the client and migrate: `npm run db:generate` then `npm run db:migrate`
5. Seed roles, catalogue and, in development, labelled demonstration accounts: `npm run db:seed`
6. Start both apps: `npm run dev`

The site is at http://localhost:3000 and the API at http://localhost:4000. Swagger is at http://localhost:4000/api/docs.

Development admin, when you use the example environment:

- Email: `admin@lakshmi.local`
- Password: the value of `ADMIN_PASSWORD`

Demonstration buyer and supplier accounts are created only when `DEMO_SEED=true`. They are marked in the database and in the portals. Their chemistry is not published on the public product pages. Set `DEMO_SEED=false` before any production seed.

## Tests

```bash
npm test
npm run test:e2e
```

The end-to-end test needs the migrated database and the seeded admin account. It registers a new buyer and supplier, then walks one glossy-quartz enquiry through offer, quotation, sales order, stock reservation and delivery.

## Integrations left to your credentials

Email (Resend), S3-compatible storage, WhatsApp Business, Sentry and Google Analytics start working when the variables in `.env.example` are set. Until then, email is written to `apps/api/logs/emails.log`, files stay on the API disk, and analytics is not loaded.

## Documents

- [Environment variables](docs/ENVIRONMENT.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Admin guide](docs/ADMIN_GUIDE.md)
