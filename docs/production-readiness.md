# Production Readiness — Beit El Saad

## Implemented

- Static storefront on Cloudflare Pages (`beit-el-saad-platform.pages.dev`).
- Pages Functions API with server-side pricing, stock reservation and order numbers
  (`functions/api/orders`). The browser never sends prices or totals.
- D1 storage for orders, order items, inventory and studio requests (`schema.sql`).
- Contact-gated order tracking (`GET /api/orders/:orderNumber?contact=...`).
- Studio console at `/admin`, protected by the `ADMIN_PASSCODE` Pages secret, with order
  status/payment updates and automatic restock on cancellation.
- Commission briefs, trade inquiries, showroom appointments and newsletter signups stored
  in D1 and visible in the console.
- CI (typecheck + production build) on every pull request and push to main.

## Open items for the studio

| Area | State | Needs |
|---|---|---|
| Catalog | Seed archetype pieces with indicative prices | Real SKUs, prices, lead times and photography approved by the studio |
| Payments | Cash on delivery and bank transfer | Paymob integration with signed webhooks before card payments |
| Order lookup | Rate limited only by Pages platform limits | Add a per-IP rate limit before launch traffic |
| Notifications | None | Email or WhatsApp confirmation on order and inquiry receipt |
| Inventory | D1 stock starts from the catalog quantities | Reconcile against a physical count and decide restock policy |
| Newsletter | Stored in D1 | Export to the studio's mailing tool |
| Admin access | Single shared passcode | Replace with Cloudflare Access (email one-time PIN) per staff member |
