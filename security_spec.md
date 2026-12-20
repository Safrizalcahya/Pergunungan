# Security Specification — Jejak Puncak

## 1. Data Invariants
1. Zero PII in public collections: `catalog_settings`, `mountains`, and `mountains/{mountainId}/slots` contain no emails, phones, or addresses.
2. Verified owner-only mutations: All `create`, `update`, and `delete` operations require `request.auth != null && request.auth.token.email_verified == true` and owner/admin identity matching the bootstrapped owner email (`safrizal.cahya@adm.dinus.ac.id`) or an `admins/{uid}` marker document.
3. Relational Master Gate: Every `PhotoSlot` under `/mountains/{mountainId}/slots/{slotId}` must reference an existing parent mountain via `exists()` and match `incoming().mountainId == mountainId`.
4. Immutable ownership & temporal integrity: `ownerId`, `id`, and `createdAt` cannot change on update. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
5. Strict size & key enforcement: No shadow fields (`hasOnly`), bounded arrays (`weatherTags.size() <= 6`), bounded strings (no raw base64 blobs stored inside Firestore documents; `imageUrl.size() <= 600`), and `isValidId()` on all single-doc paths.
6. Explicit list query filtering: `allow list` on `mountains` and `slots` explicitly checks `resource.data.isPublic == true`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated create on `/mountains/evil`
2. Unverified email spoof with `email: 'safrizal.cahya@adm.dinus.ac.id'`, `email_verified: false`
3. Shadow field injection on `/mountains/bismo` (`{ isVerified: true }`)
4. Owner UID spoofing (`ownerId: 'other-user-uid'` on create)
5. Mutating immutable `createdAt` or `ownerId` on update
6. Injecting 1KB string into document ID `/mountains/aaa...`
7. Storing raw base64 image > 600 chars inside `imageUrl`
8. Unbounded `weatherTags` array (`size() == 20`)
9. Orphaned `PhotoSlot` pointing to non-existent `/mountains/ghost/slots/s1`
10. Mismatched `mountainId` inside `PhotoSlot` payload vs URL path
11. Client-spoofed `updatedAt` timestamp not equal to `request.time`
12. Non-admin reading `/admins/{otherUid}` or listing `/admins`
