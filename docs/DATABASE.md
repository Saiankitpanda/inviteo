# Inviteo 2.0 — Database Schema & Data Model

> **Engine**: Cloud Firestore (with emulator support for local dev/testing and production `inviteo-2411`).  
> **Rules**: `firebase/firestore.rules` (deny-by-default; privileged writes routed through Next.js API routes using Firebase Admin SDK).

---

## 1. Existing Collections & Subcollections (Verified)

### `users/{uid}`
| Field | Type | Description |
|---|---|---|
| `uid` | `string` | Firebase Auth UID |
| `displayName` | `string \| null` | Host/user display name |
| `email` | `string \| null` | Optional email |
| `phoneNumber` | `string \| null` | Primary phone number (E.164 or normalized) |
| `photoURL` | `string \| null` | Profile photo URL |
| `avatarEmoji` | `string` | Selected avatar emoji |
| `bio` | `string` | Short host bio |
| `locale` | `'en' \| 'hi'` | Preferred UI language |
| `appearance` | `'system' \| 'light' \| 'dark'` | Theme appearance mode |
| `accentTheme` | `'amethyst' \| 'emerald' \| 'sapphire' \| 'ruby'` | App UI accent |
| `createdAt`, `updatedAt` | `ISO8601 string` | Timestamps |

### `events/{eventId}`
| Field | Type | Description |
|---|---|---|
| `id` | `string` | Document ID |
| `ownerId` | `string` | Creator UID |
| `title` | `string` | 1–120 chars |
| `description` | `string` | Event description (max 2000 chars) |
| `category`, `templateId` | `string` | Theme/template identifier |
| `coverPath` | `string` | Cover asset path or uploaded image URL |
| `themeConfig` *(2.0)* | `object` | `{ themeId, fontId, effectId, accentColor }` |
| `startAt`, `endAt`, `timeZone` | `string` | ISO timestamps + IANA timezone |
| `location` | `object` | `{ name, address, isOnline, onlineUrl, hideUntilRsvp, mapsUrlOverride }` |
| `guide` *(implemented)* | `object / fields` | `dressCode`, `foodSituation`, `parkingInfo`, `accommodationInfo` |
| `visibility` | `'public' \| 'unlisted' \| 'private' \| 'restricted'` | Access policy |
| `passwordHash` *(2.0)* | `string \| null` | Scrypt/Argon2/PBKDF2 salted hash for password-protected events |
| `status` | `'draft' \| 'published' \| 'cancelled' \| 'archived'` | Lifecycle state |
| `rsvpSettings` | `object` | `{ allowPlusOnes, maxPlusOnesPerGuest, capacity, waitlistEnabled, rsvpDeadline, requireApproval }` |
| `invitationToken` | `string` | 128-bit opaque random hex token |
| `stats` | `object` | `{ views, goingCount, maybeCount, declinedCount, pendingCount, waitlistCount, totalHeadcount }` |
| `version` | `number` | Optimistic concurrency version |

### `events/{eventId}/members/{memberId}`
- Stores `owner` and `co-host` roles (`userId`, `phoneNumber`, `email`, `displayName`, `role`, `permissions`, `addedAt`).
- Supports phone-first co-host invitation and automatic `userId` linking upon sign-in.

### `events/{eventId}/guests/{guestId}`
- Stores RSVP records (`displayName`, `email`, `phoneNumber`, `status`: `going | maybe | declined | pending | waitlist`, `approvalStatus`: `approved | pending | rejected`, `plusOnes`, `plusOneNames`, `emojiReaction`, `gifUrl`, `questionnaireAnswers`, `notes`, `upiId`, `paid`, `avatarEmoji`, `idempotencyKey`, `respondedAt`, `updatedAt`).

### `events/{eventId}/polls/{pollId}` & `votes/{voteId}`
- Event space polls and date polls (`type`: `'general' | 'date'`, `question`, `options`, `allowMultiple`).

### `events/{eventId}/announcements/{announcementId}`, `links/{linkId}`, `photos/{photoId}`, `comments/{commentId}`
- Collaborative event space subcollections.

### `invitations/{token}`
- Opaque token index mapping `token -> eventId` (plus `revokedAt` / `expiresAt` support).

### `reminderJobs/{jobId}`
- Scheduled and delivered reminder jobs (`eventId`, `subject`, `message`, `channel`, `audience`, `scheduledAt`, `status`, `deliveryCount`).

---

## 2. Inviteo 2.0 New Collections (Planned in Phases 3–7)

| Collection Path | Purpose | Key Fields |
|---|---|---|
| `events/{eventId}/questionnaires/{qId}` | Custom RSVP questions | `prompt`, `type` (`text \| select \| multiselect`), `options`, `required`, `order` |
| `events/{eventId}/rsvpIdempotency/{key}` | Atomic RSVP deduplication | `guestId`, `status`, `plusOnes`, `committedAt` |
| `events/{eventId}/messages/{msgId}` | Event room guest chat (Phase 7) | `senderUid`, `senderName`, `text`, `reactions`, `moderationStatus`, `createdAt` |
| `events/{eventId}/reports/{reportId}` | Abuse/content reports | `reporterUid`, `targetType`, `targetId`, `reason`, `status`, `createdAt` |
| `events/{eventId}/crushMatches/{entryId}` | Adult-only opt-in mutual matching (Phase 7) | `senderUidHash`, `targetGuestId`, `kind` (`crush \| rose`), `matchedAt` (never exposed to host) |
| `supportTickets/{ticketId}` | Persisted help/support & abuse tickets | `uid`, `email`, `category`, `subject`, `message`, `status`, `createdAt`, `updatedAt` |
| `aiJobs/{jobId}` | Async AI poster & suggestion jobs | `uid`, `eventId`, `prompt`, `status`, `result`, `budgetUsed`, `createdAt` |
| `rateLimits/{bucketKey}` | Sliding-window / fixed-window rate limits | `count`, `resetAt` |

---

## 3. Indexing & Transaction Rules
- **Atomic RSVP Transactions**: All RSVP submissions/updates/cancellations run inside `adminDb.runTransaction()` to enforce `capacity`, `waitlist`, `idempotencyKey`, and `stats` deltas atomically.
- **Data Segregation**: Host-only contact info (`phoneNumber`, `email`, `upiId`, `privateNotes`) is stripped from public projections (`/api/invitations/[token]`).
