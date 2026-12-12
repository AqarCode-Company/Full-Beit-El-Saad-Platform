# System Architecture — Beit El Saad Digital Flagship

## 1. Runtime Architecture (Active Live Deployment)
- **Frontend:** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + Lucide Icons + Motion, served on port `3000` with full bilingual localization (`EN` LTR / `AR` RTL) and multi-currency display (`EGP` primary, `USD`/`EUR` toggle).
- **Database & Auth:** Firebase Firestore (Enterprise Edition) and Firebase Authentication (Google Sign-In popup + role-based access control via `firestore.rules` and verified admin privilege checks).
- **Schema & Validation:** Shared `zod` contracts synchronized with `firebase-blueprint.json` and `firestore.rules`.
- **Static Research & Catalog Governance:** `/docs/research/` documents verified brand facts and explicitly separates unverified catalog archetypes from confirmed brand facts.

## 2. Storefront & B2B Domains
1. **D2C Storefront:** Editorial Homepage, Shop with multi-dimensional filtering (Category, Collection, Availability, Price, Search, Sort), Product Detail view with image zoom, finishes, technical specs, fragile handling disclosure, and dual purchase modes (`Add to Bag` vs. `Request Bespoke Quote`).
2. **Bespoke & Hospitality / Trade:** Dedicated Bespoke Commission Builder and B2B Hospitality/Architect Inquiry Portal backed by Firestore `/bespokeRequests` and `/b2bInquiries` with live status tracking.
3. **Commerce & Order Management:** Cart Drawer, Egypt-governorate Checkout (Cairo/Giza, Alexandria/Delta, North Coast/Sahel, Upper Egypt/Red Sea) with fragile glass crating fee rules, COD / Bank Transfer / configurable Paymob gateway readiness, Customer Account, Wishlist, and Order Tracking.
4. **Admin Operations Console:** Restricted to verified admins (`isAdmin()`), providing live KPIs, Catalog CRUD & indicative archetype seeding, Order status/payment reconciliation, Bespoke & B2B quote pricing workflow, Storefront Settings, and immutable Audit Logs.
