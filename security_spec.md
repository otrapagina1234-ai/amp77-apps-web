# Security Specification — AMP77 Apps Catalog

## 1. Data Invariants
1. **Admin-Only Mutations**: Only verified admin (`otrapagina1234@gmail.com` with `email_verified == true` or listed in `/admins/{uid}`) may create, update, or delete `/apps/{appId}` and `/catalogMeta/{metaId}`.
2. **Public Read-Only Catalog**: `/apps/{appId}` and `/catalogMeta/{metaId}` contain zero PII and are publicly readable (`get`, `list`) so visitors on `otrapagina1234-ai.github.io` can browse apps without signing in.
3. **URL Safety**: All URL fields (`icono`, `playStore`, `videoYoutube`, `privacidad`) must either be empty `""` or strictly start with `https://` (`^https://.*`) to prevent `javascript:` / `data:` injection.
4. **Immutable Ownership & Temporal Integrity**: `createdAt` and `createdBy` must equal `request.time` and `request.auth.uid` on creation and cannot be modified on updates. `updatedAt` must always equal `request.time`.
5. **Strict Path IDs & Bounded Strings**: All document IDs must match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and every string/number field has strict type and range bounds.
6. **Admin Collection Lockdown**: `/admins/{adminId}` is never writable from the client SDK and readable only by the matching user or admin.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated `create` on `/apps/test-app` -> DENIED
2. Authenticated non-admin (`user@example.com`) `create` on `/apps/test-app` -> DENIED
3. Admin email with `email_verified: false` attempting `create` -> DENIED
4. Admin `create` with spoofed `createdBy: "other-uid"` -> DENIED
5. Admin `create` with extra ghost field `isVerified: true` -> DENIED
6. Admin `create` with `javascript:alert(1)` in `playStore` or `icono` -> DENIED
7. Admin `create` with `descripcion` > 600 chars -> DENIED
8. Admin `create` with invalid document ID `../../bad` -> DENIED
9. Admin `update` attempting to mutate `createdBy` or `createdAt` -> DENIED
10. Admin `update` with client-forged past `updatedAt` (`!= request.time`) -> DENIED
11. Unauthenticated or non-admin `delete` on `/apps/fichaje-facil` -> DENIED
12. Any user attempting `create` or `update` on `/admins/{uid}` to escalate privileges -> DENIED
