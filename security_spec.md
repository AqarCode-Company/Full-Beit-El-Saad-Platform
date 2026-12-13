# Security Specification — Beit El Saad Firestore Rules

## 1. Security invariants

1. **Default deny:** Any path not explicitly matched is denied.
2. **PII isolation:** Customer email, phone, governorate, and street address are restricted to owner-scoped user-private records and owner-scoped commerce/request documents.
3. **No self-assigned privileges:** Users cannot create or mutate admin membership records or set admin fields on their own profile.
4. **Order state constraints:** Customer-created orders must belong to the authenticated user and begin in the permitted pending states. Only admins may perform privileged order/payment transitions.
5. **Terminal state protection:** Customer updates are restricted after terminal order/request states.
6. **Audit immutability:** Audit records cannot be updated or deleted.
7. **Verified identity:** Admin authorization requires a verified Firebase identity.

## 2. Threat scenarios to verify in the Firebase Emulator Suite

The following are required negative tests, not a statement that automated tests have already run:

1. Reject shadow-field injection on user profiles, including `isAdmin: true`.
2. Reject unverified administrator identities.
3. Reject cross-user private-profile reads.
4. Reject cross-user order queries.
5. Reject customer-created orders with privileged initial statuses.
6. Reject customer changes to administrator quote fields.
7. Reject malformed or oversized document identifiers.
8. Reject forged timestamps.
9. Reject oversized order item arrays.
10. Reject non-admin product price changes.
11. Reject audit-log update and delete attempts, including by admins.
12. Reject public listing of newsletter subscriber records.

## 3. Known follow-up security work

- Replace the hard-coded bootstrap admin email with controlled admin provisioning/custom claims.
- Add automated Firestore Rules tests using `@firebase/rules-unit-testing` and the Emulator Suite.
- Move checkout price calculation and order creation to a trusted backend before treating orders or payment status as authoritative.
- Add abuse controls for public inquiry/appointment flows and define retention/deletion procedures for customer PII.
- Review Firebase API-key restrictions, authorized domains, OAuth consent configuration, and production project separation.
