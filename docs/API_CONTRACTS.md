# Inviteo 2.0 — API Contracts

> **Auth Convention**: Protected routes require `Authorization: Bearer <Firebase_ID_Token>` verified via `verifyCaller()` (`apps/web/lib/server/auth.ts`). Demo tokens are rejected in production (`FIREBASE_USE_EMULATOR !== 'true'`).  
> **Error Format**: `{ success: false, code: 'UNAUTHENTICATED' | 'FORBIDDEN' | 'INVALID_ARGUMENT' | 'CONFLICT' | 'RATE_LIMITED' | 'NOT_FOUND', error: string }`.

---

## 1. Existing Implemented Endpoints

### Events & Host Management
| Method & Path | Auth / Role | Purpose |
|---|---|---|
| `GET /api/events` | Verified Caller | List events owned by or co-hosted by the caller |
| `POST /api/events` | Verified Caller | Create a new draft or published event (supports `dressCode`, `foodSituation`, `parkingInfo`, `accommodationInfo`, `description`, `location`, `costPerPerson`, `paymentHandle`, `musicUrl`, `rsvpSettings`) |
| `GET /api/events/[eventId]` | `co-host` or `owner` | Fetch full host event view, members, and summary |
| `PATCH /api/events/[eventId]` | `co-host` or `owner` | Update event details, guide sections, theme, or settings |
| `DELETE /api/events/[eventId]` | `owner` | Delete event (soft-delete/permanent) |
| `POST /api/events/[eventId]/publish` | `owner` or `co-host` | Publish event idempotently & return `/i/[token]` |
| `POST /api/events/[eventId]/archive` | `owner` | Archive or restore event |
| `GET / POST / PATCH / DELETE /api/events/[eventId]/guests` | `co-host` or `owner` | List guests, invite-out pending contacts, mark paid, or update approval/status |
| `GET / POST / DELETE /api/events/[eventId]/members` | `owner` (`GET` also `co-host`) | List, add (phone-first or email), or revoke co-hosts |
| `GET / POST / DELETE /api/events/[eventId]/reminders` | `co-host` or `owner` | List, schedule, or cancel reminder jobs |
| `GET / POST /api/events/[eventId]/announcements` | `co-host` or `owner` | Event announcements |
| `GET / POST /api/events/[eventId]/polls` | `co-host` or `owner` (vote: guest) | Create polls & cast votes |
| `GET / POST / DELETE /api/events/[eventId]/links` | `co-host` or `owner` | Shared playlist / activity / registry links |
| `GET / POST / DELETE /api/events/[eventId]/photos` | `co-host` or `owner` (guest upload if enabled) | Upload raster images (≤8 MB) or list album |
| `GET /api/events/[eventId]/photos/[photoId]/file` | Link-scoped | Stream stored photo binary |

### Public Invitations & Guest RSVP
| Method & Path | Auth / Role | Purpose |
|---|---|---|
| `GET /api/invitations/[token]` | Public (opaque token) | Return sanitized public event projection; strips private guest contacts and hides `venueAddress`/`onlineUrl` if `hideUntilRsvp` is true |
| `POST /api/invitations/[token]/rsvp` | Public + Origin/Rate-limit | Idempotent transactional RSVP (`going`/`maybe`/`declined`, `plusOnes`, `plusOneNames`, `upiId`, `avatarEmoji`, `notes`) |
| `DELETE /api/invitations/[token]/rsvp` | Scoped guest / caller | Cancel RSVP and rebalance headcounts transactionally |
| `GET / POST /api/invitations/[token]/comments` | Public / Guest | Read and post guest comments |

### Users, Notifications & OTP
| Method & Path | Auth / Role | Purpose |
|---|---|---|
| `POST /api/users/upsert` | Verified Caller | Sync user profile, locale, appearance, accentTheme |
| `GET /api/notifications` | Verified Caller | Host activity feed (RSVPs, photos, announcements) |
| `POST /api/otp/send`, `POST /api/otp/verify` | Public (rate-limited) | MSG91 India SMS OTP flow |

---

## 2. Planned Inviteo 2.0 Endpoints (Phases 3–7)

| Method & Path | Phase | Purpose |
|---|---|---|
| `POST /api/invitations/[token]/unlock` | Phase 3 | Verify event password against `passwordHash` and issue scoped HttpOnly guest access cookie |
| `POST /api/support/tickets` | Phase 5 | Persist support ticket / abuse report in `supportTickets` |
| `POST /api/users/delete-account` | Phase 5 | Authenticated user account & PII deletion request |
| `POST /api/ai/suggest` | Phase 6 | Natural language → structured JSON event/theme/questionnaire suggestions (rate-limited) |
| `POST /api/ai/poster` | Phase 6 | Enqueue async poster generation job (`aiJobs/{jobId}`) |
| `GET / POST /api/events/[eventId]/room/messages` | Phase 7 | Authenticated event room chat, reactions, reporting, and blocking |
| `POST /api/events/[eventId]/crush` | Phase 7 | Adult-only opt-in mutual Crush & Roses matching (blind until mutual) |
| `GET /api/admin/overview` | Phase 5/7 | Internal administration dashboard metrics & moderation queue (admin claim required) |
