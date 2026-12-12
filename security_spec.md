# Security Specification — Beit El Saad Firestore Rules

## 1. Data Invariants
1. **Default Deny:** Any path not explicitly matched is denied for all reads and writes.
2. **PII Isolation:** Customer email, phone, governorate, and street addresses live strictly inside `/users/{userId}/private/info` and inside owner-scoped `/orders/{orderId}`, `/bespokeRequests/{requestId}`, `/b2bInquiries/{inquiryId}` — never readable by other customers.
3. **No Self-Assigned Privileges:** Users cannot create or mutate `/admins/{uid}` or set admin fields on `/users/{userId}`.
4. **No Client-Forged Order Status or Totals Bypass:** New orders must start in `orderStatus == 'pending_confirmation'`, `paymentStatus in ['pending', 'awaiting_transfer']`, `userId == request.auth.uid`, and `createdAt == request.time`. Only admins can transition order status or payment status.
5. **Terminal State Protection:** Cancelled or delivered orders and declined/completed bespoke requests cannot be mutated by non-admin users.
6. **Immutable Audit Trail:** `/auditLogs/{logId}` can only be created and read by admins; updates and deletes are strictly forbidden.
7. **Anti-Spoof Admin Verification:** Admin email checks strictly enforce `request.auth.token.email_verified == true`.

## 2. "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Shadow Field Injection on User Profile:** `{ uid, displayName, preferredLocale, isAdmin: true, createdAt, updatedAt }` -> blocked by `keys().hasOnly(...)`.
2. **Unverified Admin Email Spoof:** Auth token with `{ email: 'cw.mahmoudhakam@gmail.com', email_verified: false }` trying to write `/products/p1` -> blocked by `email_verified == true`.
3. **Cross-Tenant PII Read:** User B reading `/users/userA/private/info` -> blocked by `isOwner(userId)`.
4. **Cross-Tenant Order Query Scraping:** User B listing `/orders` without `where('userId', '==', uid)` -> blocked by `resource.data.userId == request.auth.uid`.
5. **Order Status Shortcutting:** Customer creating an order with `orderStatus: 'delivered'` or `paymentStatus: 'paid'` -> blocked by initial-state check in `create`.
6. **Customer Approving Own Bespoke Quote:** Customer updating `/bespokeRequests/req1` to change `adminQuoteEgp` -> blocked by `affectedKeys().hasOnly(...)`.
7. **ID Poisoning:** Creating `/orders/<1500-char-id>` -> blocked by `isValidId(orderId)`.
8. **Timestamp Forgery:** Creating `/orders/ord1` with backdated `createdAt` -> blocked by `createdAt == request.time`.
9. **Array Flooding:** Creating `/orders/ord1` with `itemSummaries` of size 250 -> blocked by `itemSummaries.size() <= 50`.
10. **Non-Admin Product Price Tampering:** Customer updating `/products/p1` `priceEgp: 1` -> blocked by `isAdmin()`.
11. **Audit Log Deletion:** Even an admin trying to delete `/auditLogs/log1` -> blocked by `allow update, delete: if false;`.
12. **Newsletter Email Scraping:** Non-admin listing `/newsletterSubscribers` -> blocked by `allow read: if isAdmin();`.
