# Beit El Saad — Digital Flagship

Bilingual digital storefront and operations workspace for Beit El Saad's Egyptian artisanal lighting, blown-glass collections, bespoke commissions, and hospitality/trade inquiries.

## Technology

- React 19 + TypeScript
- Vite 8 + Tailwind CSS v4
- Cloudflare Pages for hosting and Pages Functions for the API
- Cloudflare D1 (SQLite) for orders, stock and studio requests
- Zod, Motion, Lucide, and Three.js

## Requirements

- Node 22 (or Bun) and npm
- A Cloudflare account with a Pages project and a D1 database

## Local development

```bash
npm install
npm run dev
```

The catalog lives in `src/data/seedCatalog.ts`. Orders, commissions, trade inquiries,
showroom appointments and newsletter signups are written by the Pages Functions in
`functions/` into D1; the browser never sets prices or stock.

## Quality checks and production build

```bash
npm run typecheck
npm run build
npm run preview
```

## Cloudflare deployment

1. Create the database once: `npx wrangler d1 create beit-orders`, then paste the returned
   `database_id` into `wrangler.toml`.
2. Apply the schema: `npx wrangler d1 execute beit-orders --remote --file=./schema.sql`.
3. Set the studio passcode: `npx wrangler pages secret put ADMIN_PASSCODE --project-name beit-el-saad-platform`.
4. Build and deploy: `npm run build && npx wrangler pages deploy dist --project-name beit-el-saad-platform --branch main`.

## Studio console

`/admin` is protected by the `ADMIN_PASSCODE` secret. It lists orders, commissions, trade
inquiries, showroom visits, newsletter signups and live stock, and lets the studio move an
order through its statuses. Cancelling an order returns its pieces to stock.

## Order tracking

`/account` (also `/track`) looks an order up by reference plus the email or phone used at
checkout. The API (`functions/api/orders/[orderNumber].ts`) only returns an order when the
contact matches.
