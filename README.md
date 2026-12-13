# Beit El Saad — Digital Flagship

Bilingual digital storefront and operations workspace for Beit El Saad's Egyptian artisanal lighting, blown-glass collections, bespoke commissions, and hospitality/trade inquiries.

## Technology

- React 19 + TypeScript
- Vite 8 + Tailwind CSS v4
- Firebase Authentication (Google sign-in)
- Cloud Firestore + Firestore Security Rules
- Zod, Motion, Lucide, and Three.js

## Requirements

- Bun (lockfile: `bun.lock`)
- A Firebase project with Authentication (Google provider) and Cloud Firestore enabled

## Local development

```bash
bun install --frozen-lockfile
cp .env.example .env.local
bun run dev
```

The app currently falls back to the public web configuration in `firebase-applet-config.json` when the optional `VITE_FIREBASE_*` variables are empty. For separate development, staging, and production Firebase projects, provide the corresponding values through the environment.

## Quality checks and production build

```bash
bun run typecheck
bun run lint
bun run build
bun run preview
```

The build runs TypeScript validation before Vite creates `dist/`. Generated output, dependencies, local environment files, and logs are not source files and must not be committed.

## Firebase deployment

1. Install the Firebase CLI in your environment.
2. Select the intended Firebase project with `firebase use --add` (do not assume the AI Studio project is the production project).
3. Confirm Google Authentication, Firestore, authorized domains, API-key restrictions, and Firestore Rules in that project.
4. Build and deploy:

```bash
bun run build
firebase deploy --only hosting,firestore:rules
```

Firebase Hosting is configured to serve `dist/` and rewrite client-side routes to `index.html`. Firestore Rules are sourced from `firestore.rules`.

## Repository structure

```text
docs/
  architecture/
  research/
src/
  components/
  context/
  data/
  i18n/
  pages/
  types/
  utils/
firestore.rules
firebase.json
firebase-applet-config.json
```

## Important production limitations

- The current checkout creates Firestore orders directly from the browser; order totals and item summaries are client-calculated. Implement trusted server-side order creation and price verification before processing real payments.
- Paymob is only represented by a settings flag/UI option; a payment backend, signed webhook, reconciliation, and refund flow are not present.
- Admin bootstrap currently includes a hard-coded email allowlist. Replace it with controlled provisioning/custom claims before broad rollout.
- Firestore Rules threat scenarios are documented, but automated Emulator Suite security tests are not yet configured.
- Verify real product/catalog data, delivery rates, legal policies, privacy/retention, backups, monitoring, and production Firebase configuration with the business owner.

See [system architecture](docs/architecture/system-architecture.md), [security specification](security_spec.md), and [production readiness](docs/production-readiness.md).
