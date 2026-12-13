# System Architecture — Beit El Saad Digital Flagship

## 1. Current application shape

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide, Motion, and Three.js.
- **Identity and data:** Firebase Authentication (Google popup) and Cloud Firestore accessed directly by the browser SDK.
- **Validation:** Zod schemas in the frontend and Firestore Security Rules for document-level authorization and shape validation.
- **Localization:** English (LTR) and Arabic (RTL); EGP is the primary price currency with USD/EUR display conversions.
- **Catalog governance:** `/docs/research/` records brand research and separates confirmed brand facts from indicative catalog archetypes.

## 2. Implemented storefront domains

1. **D2C storefront:** editorial home, shop and collection browsing, product details, search, quick view, cart, and wishlist.
2. **Bespoke and trade:** bespoke commission and hospitality/trade inquiry flows.
3. **Commerce UI:** Egypt delivery zones, fragile packing calculations, COD/bank-transfer options, and a Paymob configuration flag.
4. **Customer account:** Google sign-in, private delivery details, wishlist, and customer-owned order/request views.
5. **Admin console:** catalog, order, quote, appointment, settings, and audit-log screens guarded in the UI and by Firestore rules.

## 3. Trust boundaries and production constraints

- The browser is an untrusted client. Firestore Rules are the authorization boundary for direct client operations; UI checks are not security controls.
- Checkout currently writes order documents from the browser. Totals and item summaries are calculated client-side. Before accepting real payments or treating orders as financially authoritative, move order creation and price calculation to a trusted server/Cloud Function that reloads product prices and shipping policy.
- The Paymob flag controls UI visibility only. No verified payment-intent creation, signed callback/webhook, reconciliation, or refund backend is included in this repository.
- The bootstrap administrator email is currently hard-coded in both application data and Firestore Rules. Replace it with a controlled admin-provisioning process/custom claims before broad production rollout.
- Firestore Rules must be tested in the Firebase Emulator Suite. The presence of rules and a written threat model is not evidence that the scenarios have been executed.
- This repository currently contains a Vite SPA and Firebase client integration; it does not contain a deployed backend service or verified production deployment configuration.

## 4. Deployment

Firebase Hosting can serve the Vite `dist/` output and rewrite application routes to `index.html`. Firestore Rules can be deployed from `firestore.rules`. Configure Firebase project selection and environment-specific web configuration in the deployment environment; never commit service-account credentials.
