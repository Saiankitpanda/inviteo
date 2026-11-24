# Architecture and engineering decisions
## Stack
Next.js + TypeScript + Tailwind CSS; Firebase Auth, Firestore, Storage, Cloud Functions, Cloud Tasks/Scheduler, FCM; App Check; optional analytics with consent; Firebase-compatible hosting (evaluate App Hosting for SSR). React Native later. Use separate dev/staging/prod projects and Emulator Suite for tests. Firebase Dynamic Links is not part of this architecture: use owned HTTPS URLs and later Android App Links/iOS Universal Links.
```mermaid
flowchart TD
 W[Responsive Next.js web] --> A[Firebase Auth]
 M[Future React Native] --> A
 W --> R[Invite API / public projection]
 W --> F[Firestore SDK + security rules]
 M --> F
 W --> S[Scoped Storage uploads]
 M --> S
 W --> C[Cloud Functions / authorized commands]
 M --> C
 R --> D[(Firestore)]
 F --> D
 C --> D
 C --> S
 C --> Q[Cloud Tasks / Scheduler]
 Q --> N[Reminder worker]
 N --> P[FCM / email provider]
 C --> L[Redacted operational logs]
```
Auth issues identity tokens; it is not an in-line proxy for every database request. Direct SDK access is allowed only by rules. Privileged functions verify identity, role and payload independently. Public invitation API validates token and returns safe projection; never send full event document to public browser.
## Data model
| Path | Important fields |
|---|---|
| users/{uid} | displayName, locale, appearance, theme, createdAt |
| events/{id} | ownerUid, title, description, status, startAt, endAt, timeZone, venue, visibility, templateId, coverPath, version |
| events/{id}/members/{uid} | role, permissions, status |
| events/{id}/guests/{guestId} | identityRef, displayName, status, plusOnes, updatedAt, invitationRef |
| events/{id}/privateContacts/{guestId} | contact fields restricted to authorized host |
| inviteTokens/{tokenHash} | eventId, guestScope, expiresAt, revokedAt |
| events/{id}/reminders/{id} | scheduledAt, audience, status, idempotencyKey |
| events/{id}/polls/{id}/votes/{memberId} | selection, updatedAt |
| events/{id}/posts/{id} | authorId, kind, text, moderationStatus |
| events/{id}/albums/{id}/photos/{photoId} | storagePath, uploaderId, moderationStatus |
| users/{uid}/devices/{id} | pushToken, permission, lastSeen |
| templates/{id} | theme tokens, cover asset, version, enabled |
| users/{uid}/eventRefs/{eventId} | role, status, sortable date; maintained by trusted commands |

Use random IDs, server timestamps, collection indexes for event status/date and RSVP status. Avoid unbounded arrays. Keep sensitive fields in separate documents because rules do not provide field-level redaction on reads. Store invite token hashes, not raw tokens. Derive counts with transactions initially; reconcile asynchronously if needed. Guest session is a scoped server credential (or Firebase anonymous identity linked to invitation), not proof of verified identity.
## Command contracts (proposed)
| Command | Input | Output |
|---|---|---|
| createDraft | idempotencyKey, title | eventId, version |
| publishEvent | eventId, expectedVersion, key | inviteUrl, status |
| getInvite | opaqueToken | safe invitation projection |
| submitRSVP | token/session, status, plusOnes, key | confirmed status |
| manageCoHost | eventId, target, role | membership status |
| scheduleReminder | eventId, scheduledAt, audience, key | reminderId, status |
| revokeInvite | eventId, tokenId | revoked status |
Use consistent error codes UNAUTHENTICATED, FORBIDDEN, INVALID_ARGUMENT, CONFLICT, RATE_LIMITED and NOT_FOUND. Rate limit token lookup and RSVP. Redact tokens in logs; use Referrer-Policy no-referrer on invite pages and avoid third-party trackers there.
## RSVP sequence
```mermaid
sequenceDiagram
 participant G as Guest browser
 participant API as Invite API
 participant DB as Firestore
 participant H as Host dashboard
 G->>API: Open opaque invitation URL
 API->>DB: Validate token and permissions
 API-->>G: Safe projection and scoped session
 G->>API: Submit RSVP with idempotency key
 API->>DB: Transaction guest record and count
 DB-->>API: Commit
 API-->>G: Confirmed response
 DB-->>H: Authorized real-time snapshot
```
## Deployment and cost controls
CI lint/typecheck/unit/emulator tests/build; staging E2E before production. Budget alerts, quotas, image compression, pagination, bounded listeners, reminder task deduplication and logs retention. Firebase paid services/SMS may require billing; estimate costs after usage assumptions. No payment or expense service in v1.
