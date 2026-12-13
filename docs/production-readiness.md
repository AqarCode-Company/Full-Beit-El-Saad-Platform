# Production Readiness — Beit El Saad

This document separates repository configuration from integrations that still require Firebase-console setup, business decisions, or trusted backend work.

## Implemented in this repository

- Vite production build output at `dist/`.
- TypeScript validation as part of the production build.
- Firebase Hosting SPA rewrite and baseline response headers.
- Firestore Rules deployment path via `firebase.json`.
- Environment overrides for public Firebase Web SDK configuration.
- GitHub Actions CI for dependency installation, lint/rules validation, typecheck, and production build.
- PII-conscious Firestore error logging.

## Release blockers

| Area | Current state | Required before production |
|---|---|---|
| Checkout integrity | Browser writes orders; prices/totals are client-derived | Trusted Cloud Function/API recalculates price, shipping, stock, and total from authoritative catalog |
| Payments | COD/bank transfer UI; Paymob is only a feature flag | Payment provider integration, signed webhooks, idempotency, reconciliation, refunds, and test/live credential separation |
| Admin access | Hard-coded bootstrap email plus admin documents | Provision admins through trusted process/custom claims; remove hard-coded identity |
| Firestore security | Rules exist; no emulator test suite in repo | Automated allow/deny tests for every protected collection and abuse case |
| Data lifecycle | Customer PII stored in Firestore | Privacy notice, retention/deletion workflow, export process, backup and restore drill |
| Catalog | Seed archetypes are present | Confirm business-approved products, prices, availability, images, and delivery rules |
| Operations | No verified monitoring/alerting configuration | Error monitoring, uptime checks, audit review, budget alerts, and incident ownership |

## Required Firebase project setup

- Enable Google provider in Firebase Authentication.
- Add exact production and staging domains to authorized domains.
- Restrict the Firebase Web API key by allowed website referrers and required APIs.
- Deploy Firestore Rules from this repository.
- Verify Firestore database ID and region.
- Configure backup/point-in-time recovery according to the business RPO/RTO.
- Use separate Firebase projects for development, staging, and production where feasible.
- Never put service-account JSON, private keys, payment secrets, or webhook secrets in Vite variables or the browser bundle.

## CI workflow

The GitHub Actions workflow runs on pull requests and pushes to `main`. It installs from the committed Bun lockfile, validates Firestore Rules with ESLint, runs TypeScript checking, and creates a production Vite build. It does not deploy or prove that external Firebase services are configured.

## Deployment

After the release blockers are closed and the Firebase project is verified:

```bash
bun install --frozen-lockfile
bun run typecheck
bun run lint
bun run build
firebase deploy --only hosting,firestore:rules
```

Do not enable the Paymob checkout option until the server-side payment flow and webhook verification are implemented and tested.
