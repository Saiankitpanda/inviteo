# inviteo — MASTER BUILD SPECIFICATION

Version 2.0 | Web-first full-stack product | Owner approval required at each milestone

## 0. Read this first — mandatory agent contract

This is the single canonical product and engineering specification for Cursor and Antigravity. Read it completely before editing any file. The original docs are retained for traceability; this file wins in any conflict. `docs/PROGRESS.md` is the mutable execution ledger, not a competing specification. Existing assets must never be deleted, renamed, regenerated or overwritten without approval. Keep the source files at the repository root; copy assets into `apps/web/public/assets/` during scaffolding, preserving relative paths. Do not reference a filesystem path in browser markup: use `/assets/...`. Never use a full reference screenshot as a rendered page. The final brand is lowercase **inviteo**; historical InviteWise and Evvia boards are inspiration only. Tagline: Bring people together. Name clearance remains a launch gate.

### Execution protocol (both agents)

1. Inspect the repository, git status, this file, progress ledger, asset manifest and installed toolchain. Do not overwrite existing work. If no application exists, scaffold a Next.js App Router TypeScript workspace in `apps/web`. Use npm unless an existing lockfile dictates otherwise. Pin dependencies and commit the lockfile. Verify current package compatibility using official documentation when necessary.
2. Identify the next approved milestone. Only M1 is authorized by this document. Before coding, write the proposed changes, affected paths, test plan and risks in `docs/PROGRESS.md`. Do not implement future milestones in advance.
3. Implement small vertical slices with typed domain models and adapters. UI must use shared components and supplied assets. Keep mock and real adapters separate; label mocks in development. Do not create fake production integrations.
4. Run actual verification commands. Define `lint`, `typecheck`, `test`, `build`, `test:e2e`, and later `test:emulator` scripts as appropriate; record exit codes and failures. Run from the correct workspace. Do not fabricate test success. Capture actual UI screenshots at 390 and 1440 pixels for review; also test 320, 360, 768, 1024 widths. Check keyboard, focus, Hindi, reduced motion and theme overrides.
5. Update progress with completed acceptance criteria, changed files, test evidence, blockers, security implications, and a short learning walkthrough. Stop at the gate. Never deploy, create billable resources, or advance milestones without explicit owner approval. Never let two agents edit the same working tree concurrently; checkpoint using Git before handing off.

### Non-negotiable scope
- Responsive web app first; native React Native only after approval of web product. Firebase backend, Google and phone OTP for hosts, English/Hindi, automatic system appearance with overrides, four switchable accent themes. Free product with ads deferred until after pilot; no ads on private invitations or RSVP flow initially.
- No expense splitting, payments, public event discovery, native app code, or production deployment in M1–M6. Do not change the stack without approval.
- M1 is local-only: functional mock flows with no live backend, no real SMS, no paid API calls. Persist local drafts and preferences; mock RSVP updates within the same browser are not proof of multi-user synchronization. M2 onward uses the Firebase emulator first.

## 1. Exact implementation instructions and acceptance gates

| Route | Required behavior in M1 |
|---|---|
| `/` | Responsive hero, logo, create CTA, working template gallery and how-it-works section; no fake pricing or testimonials. |
| `/login` | Google and phone sign-in UI with clearly labeled local demo mode; no real authentication claims. |
| `/app` | Upcoming/past events, draft cards, empty states, navigation and local create flow. |
| `/app/templates` | Eight supplied starter covers, category filtering, select template and start draft. Do not invent unavailable artwork. |
| `/app/events/new` | Template, details, styling, privacy, preview; back/next preserve data; validate required fields; save local draft; local publish creates mock URL. |
| `/app/events/[id]` | Overview, Guests, Updates, Reminders tabs; local RSVP counts and guest filters; explicitly label unimplemented backend actions. |
| `/i/[token]` | Photo/gradient-led invitation, readable details, mock RSVP with +1 and edit response; sticky mobile action; not a publicly working URL until backend. |
| `/app/settings` | Persist locale, theme and appearance; support system preference change and explicit light/dark overrides. |

Every route needs loading, empty, error and mobile states where applicable. No inert primary actions: implement local behavior or clearly disable with explanation. Use genuine translated Hindi strings; never embed event text inside cover images. Keep event cover styling independent from application accent theme. Default theme is Amethyst (purple); preserve existing colors, add Emerald/Sapphire/Ruby variants and verify contrast. Default appearance follows system. Use a solid fallback when backdrop blur is unsupported; avoid excessive layered blur on mobile. The approved brand concept informs the look, not every label or layout; this spec supersedes the screenshot's pricing tab and capitalization.

### Build and scale requirements
Initial engineering targets (not verified capacity): 10,000 registered accounts, 1,000 daily active users, load-test 500 simultaneous active sessions including guests; 99.9% availability objective and warm simple API reads p95 ≤200ms, measured separately from full page and cold starts. Suggested monthly initial infrastructure planning ceiling ₹5,000; alerts are not hard spending caps. Obtain explicit approval before provisioning paid services. Track public invitation opens, reads/writes, storage/egress, OTP, function latency and queue age. Include anonymous guests in cost models. Cache only safe public projections with a revocation strategy; never share-cache restricted, personalized or hidden location data. Limit listener scope, paginate, compress images, use random IDs, rate-limit token lookup/RSVP/OTP, and queue reminders with deduplication. Start with transactional RSVP counts; test contention on a single popular event before choosing sharded counters. Test normal load and concentrated RSVP bursts, record request rate, errors, p95, cold starts and cost estimates. No load tests against production without approval.

### Security decisions to enforce
Server checks role and ownership independently of Firestore rules. Do not use Admin SDK in client bundles. Store hashes of random invite tokens; use at least 128 bits of entropy. For idempotent publish retries, return the same event result; decide and document a secure recoverable token strategy (e.g. encrypted short-lived response record) before implementation, not plaintext token logging. Guest sessions are scoped to event/token and revoked on token rotation; restricted invites require entitlement. Rate limiting and Origin checks protect public writes. No shared cache for restricted invitations. No service credentials in git. Use separate emulator/staging/production config and fail closed. Keep existing data and privacy policy decisions explicit.

## 2. Existing detailed specifications (incorporated in full)

---

## Incorporated PRD

# Product requirements — inviteo
## 1. Vision
A consumer event space that combines beautiful invitations, easy RSVPs and collaboration before and after a gathering. India-first, English/Hindi, broad consumer audience. Free to users, supported by ads where appropriate. Web first, then React Native Android/iOS after approval.
## 2. Users and jobs
Hosts create and share an invitation without design expertise; guests understand details and respond without installing an app; co-hosts coordinate a gathering; participants share decisions and memories.
## 3. Scope and priorities
| ID | Feature | Delivery | Acceptance |
|---|---|---|---|
| P01 | Google and phone OTP host login | Core | Verified identity, session and logout |
| P02 | Event builder | Core | Draft, title, time zone, start/end, venue, cover, description, preview and publish |
| P03 | Themes | Core | Four app accent themes, independent event templates, photo/gradient/pattern/solid and emoji decoration |
| P04 | Share and RSVP | Core | Revocable URL, QR, WhatsApp share sheet, no install, going/maybe/declined and optional +1 |
| P05 | Host workspace | Core | Real-time status, counts, search, filters, edit/cancel event |
| P06 | Privacy | Core | Unlisted links or restricted invitations; address reveal policy; guest list visibility |
| P07 | Reminders | Core | Schedule, cancel, target eligible recipients; show delivery status |
| P08 | Co-hosts | Core | Owner grants/revokes limited roles |
| P09 | Calendar and maps | Core | ICS download, calendar link, directions link |
| P10 | Collaboration | Next web increment | Event polls, shared links, playlist URLs, announcements and guest messages with moderation |
| P11 | Memories | Next web increment | Shared photo album with consent, access control and reporting |
| P12 | Management | Next web increment | Duplicate, archive, soft delete/restore, past event filter |
| P13 | Preferences | Core | System/light/dark, four accent themes, Hindi/English |
| P14 | Ads | After usability validation | Non-blocking, labeled, consent-aware placements; no ads on RSVP or private event content initially |

Expense splitting, settlement and payment processing are explicitly excluded. Public event discovery is deferred; do not accidentally expose private gatherings. Twenty templates and 40+ emojis are target content inventory, not a prerequisite to first internal prototype.
## 4. Journey
Host signs in → chooses template → fills details → previews desktop/mobile → publishes → shares URL/QR → guest opens link → responds → host sees update → reminder → event collaboration/memories.
## 5. Success criteria (proposed targets, not observed metrics)
Median first invitation creation under 3 minutes in usability tests; at least 80% of test users complete RSVP unaided; zero unauthorized access in security tests; no critical accessibility defects. Track create_started, publish_succeeded, invite_opened, rsvp_succeeded and repeat_host, without collecting event names or private messages in analytics.
## 6. Approval gate
Review visual prototypes on 360px, 768px and 1440px screens. Confirm branding, navigation, event privacy and guest RSVP friction before native work. Open decisions: verified guest RSVP versus low-friction anonymous session, email provider, ads placement, exact data retention policy, legal name.


---

## Incorporated SRS

# Software requirements specification
## Actors and permissions
| Action | Owner | Co-host | Guest | Visitor |
|---|---|---|---|---|
| Create event | yes | own events | own events if authenticated | no |
| Edit event / reminders | yes | granted | no | no |
| Transfer/delete event / manage roles | yes | no | no | no |
| Read invitation | yes | yes | authorized | valid link and visibility policy |
| View guest contact details | yes | only if granted | no | no |
| RSVP | yes | yes | own record | after guest session established |
| Post/vote/upload | yes | yes | if feature enabled | no |
## Functional requirements
- FR01: Firebase Auth Google and phone OTP. Link providers only after proof of control; handle duplicate accounts, expired codes, rate limits and logout. Native Apple sign-in requirement to be reviewed before iOS release.
- FR02: Save draft; validate nonempty title (1–120 chars), description (max 2000), end after start; store UTC timestamps plus IANA zone. Support online/physical location and optional address concealment.
- FR03: Upload images with authenticated scoped path, size/type limits, server validation, thumbnails and EXIF stripping; proposed cover limit 10 MB. Reject invalid uploads.
- FR04: Publish idempotently, assign random opaque link token; allow revocation/rotation. Restricted links require identity matching or a scoped invitation token. Do not equate unlisted with private.
- FR05: Guest can open invitation on mobile/desktop without native install. Public projection excludes contacts, hidden venue and private metadata. Establish scoped guest session before RSVP. Restricted mode verifies invitation entitlement. Return explicit expired/revoked/not-found states.
- FR06: Upsert own RSVP (going/maybe/declined); pending is initial state. Optional plus-one count bounded by host settings. Transaction enforces capacity if enabled and prevents duplicate counts; retry safe. Show confirmation and allow updates until cutoff.
- FR07: Host dashboard subscribes to authorized event/guest changes; show counts including pending and separate attendee headcount from response count. Paginate guest list; filter by status and search.
- FR08: Owner invites co-host, accepts membership and revokes access; authorization checked on every privileged operation.
- FR09: Schedule reminder in event time zone; target all eligible or selected nonresponders; cancel pending jobs, retry with deduplication, distinguish queued/sent/failed. Push requires permission/device token; email requires provider and eligible consent. WhatsApp share is manual, not automated messaging.
- FR10: Provide ICS and map directions; enforce location reveal server-side.
- FR11: Polls enforce one vote per member unless configured otherwise; shared links validated; announcements and uploads have report/remove controls; members can leave. Next web increment.
- FR12: Preferences persist theme, language and notification settings. Support system setting, explicit override and readable Hindi. Soft delete/restore with proposed 30-day retention, confirm before permanent deletion.
## Nonfunctional requirements
- Security: deny-by-default Firestore/Storage rules, server-side authorization for Admin SDK, App Check where supported, throttling, input validation, no secrets in client bundle, safe link previews, CSP, redacted logs.
- Privacy: minimal PII, consent-aware analytics and ads, deletion/export flow, no indexing of unlisted invitations; noindex is not access control. Avoid sensitive details in lock-screen notifications.
- Accessibility: WCAG 2.2 AA target, 4.5:1 normal text contrast, keyboard focus, semantic labels, reduced motion and 44px touch targets.
- Performance: proposed p75 LCP ≤2.5s, INP ≤200ms, CLS ≤0.1 on supported web devices; optimize images and limit blur. Validate under real network conditions.
- Reliability: explicit loading/empty/error/offline states; offline drafts may remain local, but publication and RSVP confirmation require server acknowledgment. Backup and restore test before launch.
## Acceptance tests
1. Host creates draft, reloads, publishes once even after network retry.
2. Guest opens link at 360px, responds, revises response; dashboard updates exactly once.
3. Revoked token, unauthorized event ID, hidden address and guest contacts cannot be read via direct API.
4. Co-host loses privileges immediately after revocation; cannot delete owner event.
5. Reminder handles timezone, duplicate execution, cancellation and missing push permission.
6. Keyboard-only navigation and Hindi text at 200% zoom work without clipping.
7. Invalid/oversize media rejected; private album cannot be fetched by outsider.
8. Event cancel/restore handles guest-facing status and pending reminders.


---

## Incorporated ARCHITECTURE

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


---

## Incorporated DESIGN_SYSTEM

# Responsive web UI and glassmorphism design system
## Direction
Premium editorial invitation experience, restrained frosted glass, generous whitespace, image-led events. Do not copy Apple branding. Use opaque surfaces for dense tables/forms. Distinguish host productivity UI from emotionally expressive invitation pages. Brand remains configuration-driven.
## Tokens
| Token | Light | Dark |
|---|---|---|
| canvas | #F5F3FF | #10111D |
| text | #17152B | #F4F3FA |
| muted | #59566D | #B9B7CA |
| primary | #6D28D9 | #C4B5FD |
| primary-on | #FFFFFF | #21113D |
| glass | rgba(255,255,255,.78) | rgba(30,30,48,.86) |
| border | rgba(255,255,255,.85) | rgba(255,255,255,.16) |
| success text | #047857 | #6EE7B7 |
| maybe text | #92400E | #FCD34D |
| declined text | #B91C1C | #FDA4AF |
Accent themes: Amethyst #6D28D9, Emerald #047857, Sapphire #1D4ED8, Ruby #BE123C. Decorative lavender #E9D5FF, mint #A7F3D0, blush #FBA8C4, indigo #6366F1. Verify contrast over actual composited surfaces; these are proposed tokens, not measured compliance.
Typography Inter + Noto Sans Devanagari fallback. Display 48/56 desktop, 36/44 mobile; H1 36/44, H2 28/36, H3 20/28, body 16/24, label 14/20, caption 12/16. Spacing 4/8/12/16/24/32/48/64. Radius 8/12/16/24/full. Blur 12–20px selectively; disable expensive nested blur and provide solid fallback.
```css
.glass { background: var(--glass); border: 1px solid var(--border); border-radius: 24px; box-shadow: 0 8px 32px rgba(30,20,70,.08); }
@supports (backdrop-filter: blur(16px)) { .glass { backdrop-filter: blur(16px); } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
```
## Layout
Mobile 320–767: one column, 16px gutters, sticky RSVP respecting safe area, compact bottom host nav. Tablet 768–1279: two columns where practical, collapsible navigation. Desktop ≥1280: 12-column grid, 24px gutters, max 1440px, sidebar host navigation. All routes responsive; no separate mobile site. Test 320/360/390/768/1024/1440.
## Screen specifications
| Route | Desktop | Mobile |
|---|---|---|
| / | Glass header, editorial hero, invite preview, template gallery, how it works | stacked hero, full-width CTA, scrollable themes |
| /login | centered auth card | full width, OTP keypad friendly |
| /app | sidebar, next event hero, event cards, RSVP summary | next event + cards; bottom nav |
| /app/events | grid/list with filters | stacked cards, filter sheet |
| /app/events/new | two-pane wizard + live preview | sequential steps, sticky Next, preview tab |
| /app/events/[id] | workspace tabs Overview, Guests, Updates, Reminders, later Space | scrollable tabs, prominent Share |
| /i/[token] | photo-led invite, sticky RSVP panel, date/location/details | immersive cover, sticky RSVP, no host nav |
| /app/settings | profile, appearance, theme, language, privacy | stacked settings |
| /app/templates | filterable template gallery | horizontal category chips, two-column cards |
Guest details: show only permitted information, name entry after RSVP selection, optional +1, confirmation and change response. Host guests: search, statuses, pending, headcount, restricted contacts. Event builder: template → details → style → privacy → preview/publish; allow back without data loss. Reminder composer: audience, message, date/time, channel, delivery status. Later Space: polls, shared links, playlist, announcements, album.
## Reusable components
AppShell, GlassPanel, Button, Input, Select, Dialog, Sheet, Tabs, EventCard, TemplateCard, InviteHero, RSVPControl, GuestRow, StatusPill, StatCard, ShareDialog, ReminderComposer, LocationBlock, EmptyState, Skeleton, ErrorState, Toast, ThemeProvider, LocaleProvider. Document variants, keyboard behavior, loading/disabled/focus and error states. RSVP statuses must include text/icons, not color alone.
## Content and accessibility
English and Hindi string dictionaries; no hardcoded user-facing labels. Use actual translated copy, accessible forms and live status announcements. Cover art must be licensed or original. Keep glass backgrounds static, no autoplay audio, and no advertising inside the critical guest RSVP flow.


---

## Incorporated IMPLEMENTATION

# Full-stack execution planner
Proposed 15 focused work sessions (not a guaranteed launch date). Each milestone is independently testable; extend if tests fail. Web approval precedes native development.

| Session | Milestone | Deliverable | Learn / verify |
|---|---|---|---|
| 1 | M1 | Scaffold web, tokens, shell, locale | server vs client components; lint/build |
| 2 | M1 | Landing, templates, mobile nav | CSS breakpoints and semantic HTML |
| 3 | M1 | Builder with typed mock state and preview | forms, validation, component composition |
| 4 | M1 | Invite RSVP and host dashboard mocks | responsive testing, keyboard and Hindi |
| 5 | M2 | Emulator, Google/phone auth adapters | ID tokens, sessions, provider linking |
| 6 | M2 | Draft CRUD and scoped media | Firestore indexes, rules, storage |
| 7 | M3 | Publish, token rotation, public route | authorization, safe projections |
| 8 | M3 | Guest session and transactional RSVP | idempotency, race conditions |
| 9 | M3 | Realtime guest summary and sharing | listeners, cleanup, QR, ICS |
| 10 | M4 | Co-host, filters, venue policy | role checks and privacy |
| 11 | M4 | Reminder worker and task queue | retries, timezone, deduplication |
| 12 | M5 | Space: polls, links, announcements | membership and moderation |
| 13 | M5 | Album, archive and restore | media access, retention |
| 14 | M6 | Security, E2E, accessibility, performance | adversarial tests, budgets |
| 15 | M6 | Staging pilot and release decision | CI/CD, rollback, analytics |

## Gates
M1: owner approves actual desktop and mobile screenshots; all mock actions clearly labeled; no backend calls. M2: emulator tests prove owner isolation. M3: two browser contexts demonstrate create/share/RSVP/update, revoked token denied, retry doesn't double-count. M4: reminder retry/cancel tests and authorized recipient checks. M5: outsiders denied collaboration content. M6: real pilot, no critical defects, explicit launch approval. Ads deferred until pilot; free product model unchanged.

## Repository target
apps/web (Next.js App Router); packages/domain (Zod schemas, pure policy functions, domain types); packages/tokens; packages/i18n; functions/src (commands, tasks); firebase (rules/indexes); tests (unit, emulator, playwright); public assets copied into apps/web/public/assets during scaffold. Preserve kit at repo root. Keep server-only Firebase Admin imports out of browser. Use npm workspaces or existing repo package manager, not both.

## Interfaces and data flow
Web authenticated commands use Firebase callable functions with ID token and App Check where appropriate. Next.js route handlers serve public invite projection and guest RSVP with server-side rate limits; use shared server domain service rather than duplicating policy. Cookies for guest session: HttpOnly, Secure in production, SameSite=Lax; scope to event/token, expire and revoke on token rotation; validate Origin for mutations. Do not treat shared token as verified identity. For restricted invitations issue per-guest token and verify entitlement. Use transaction for guest record, counts and idempotency record; concurrent RSVP changes must update counts using prior state. Avoid logging invite tokens.

| Operation | Required proof | Result |
|---|---|---|
| createDraft | host ID token | draft ID/version |
| updateDraft | owner or permitted co-host + expected version | updated version or conflict |
| publishEvent | owner or granted permission, valid draft, idempotency key | opaque URL, published version |
| GET /i/[token] | valid token and entitlement where required | sanitized public view, no hidden venue |
| POST /api/invites/[token]/rsvp | scoped session + Origin + idempotency key | committed status/headcount |
| revokeInvite | owner | revoked token and invalid sessions |
| scheduleReminder | host grant + eligible audience | queued task ID |

## Test matrix
Unit: schema bounds, timezone conversion, role policy, counts delta, token expiration, locale fallback. Emulator: deny by default, outsider reads, co-host revoke, private contact access, invalid media, cross-event writes, concurrent RSVP. Playwright: create draft, refresh, publish, mobile guest RSVP, host realtime update, cancellation; test 320/390/768/1440 widths, keyboard, reduced motion, Hindi, error states. Verify real SMS/email/push only in staging with consent and controlled recipients. CI: npm ci, lint, typecheck, unit tests, emulator integration, build, E2E. Exact scripts must be defined during scaffold; do not report passing until executed.

## Environment and deployment
Create separate dev/staging/prod Firebase projects only with approval. `.env.example` contains placeholders only. Public Firebase config is not an authorization boundary; service account credentials are server-only (prefer platform identity). Keep emulator mode explicit and fail closed on missing production config. Set billing alerts and quotas; budget alerts do not cap spend. Deploy staging before production, with rollback to prior release and rules/index compatibility. Use owned HTTPS invite URLs, not discontinued Firebase Dynamic Links.

## Learning loop
For each milestone record: what I built, request sequence, data persisted, authentication/authorization boundary, one failure test, next action. Do one manual code walkthrough before asking the agent to advance.


---

## Incorporated ASSETS

# Asset inventory
All SVGs are original programmatic starter vectors, editable and resolution-independent. The logo is an implementation approximation of the generated brand concept, not a pixel-perfect trace. The reference PNG is a visual guide only; do not render it as the website. Cover artwork is abstract gradient art, not photographic event imagery. Add licensed or generated photo assets later if desired.

| Path under public/assets | Purpose |
|---|---|
| brand/icon.svg | app symbol |
| brand/favicon.svg | browser tab |
| brand/wordmark-light.svg | logo on light surfaces |
| brand/wordmark-dark.svg | logo on dark surfaces |
| covers/birthday.svg, wedding.svg, dinner.svg, house-party.svg | template backgrounds |
| covers/meetup.svg, festival.svg, graduation.svg, trip.svg | template backgrounds |
| ui/calendar.svg, check.svg, location.svg, share.svg, guests.svg | starter UI icons (inline for currentColor) |

Cover ratio 4:5; object-fit cover, apply contrast overlay, place editable event text in HTML, not baked into art. Icons 24px viewBox. Use decorative alt="" on art when surrounding text conveys content. Render brand with accessible name. Use icon SVG for prototype; generate platform-specific raster icons before native/store launch. Tokens in packages/tokens/theme.css are base light/dark styles; four accent theme overrides and contrast testing remain implementation tasks.


## 3. Asset manifest — preserve every file

All actual binaries and vectors ship alongside this Markdown in the ZIP. Relative links below resolve when extracted. Historical boards are reference-only; in particular, the old architecture board mentions discontinued Dynamic Links, which must not be implemented. The SVG logo is an implementation approximation, not a pixel-perfect trace. No new photographic art is implied.

| File (click to inspect) | Use | SHA-256 |
|---|---|---|
| [packages/tokens/theme.css](packages/tokens/theme.css) | Import CSS tokens | `bd71a81065a58be1367e63df22663147b8bedf85bfbb411f21f3b3a677a01439` |
| [public/assets/brand/favicon.svg](public/assets/brand/favicon.svg) | Runtime asset; copy unchanged into web public directory | `03c8e450db699ba56fdbea107f34c17045a5a5777c6f4129de22c27417290ce2` |
| [public/assets/brand/icon.svg](public/assets/brand/icon.svg) | Runtime asset; copy unchanged into web public directory | `03c8e450db699ba56fdbea107f34c17045a5a5777c6f4129de22c27417290ce2` |
| [public/assets/brand/wordmark-dark.svg](public/assets/brand/wordmark-dark.svg) | Runtime asset; copy unchanged into web public directory | `5d04def87e5f425258d7942814df86fb7d07902ebb0e0bb0c6a0ebf6e4531611` |
| [public/assets/brand/wordmark-light.svg](public/assets/brand/wordmark-light.svg) | Runtime asset; copy unchanged into web public directory | `fefbf040c90e5a8c7a974091831d202fea9041f5ec52d31ba1a407d6953aa983` |
| [public/assets/covers/birthday.svg](public/assets/covers/birthday.svg) | Runtime asset; copy unchanged into web public directory | `d0958a6e488face54d52315afbe11bd72d0287fb7acac24ccb283e6c1f01f06c` |
| [public/assets/covers/dinner.svg](public/assets/covers/dinner.svg) | Runtime asset; copy unchanged into web public directory | `2ba827f2569d52f82f25e122076f7ae3847f745a5f45f33be07e6ae9af40dddb` |
| [public/assets/covers/festival.svg](public/assets/covers/festival.svg) | Runtime asset; copy unchanged into web public directory | `cf4d9f215166e0e9f1952a963b623e5c2fca2ae38032c0f0c1425aca566a3e52` |
| [public/assets/covers/graduation.svg](public/assets/covers/graduation.svg) | Runtime asset; copy unchanged into web public directory | `8511b5a5eb62dbfb0ead0689e3817273f2d58586a9582e459e4c9de2b6340c27` |
| [public/assets/covers/house-party.svg](public/assets/covers/house-party.svg) | Runtime asset; copy unchanged into web public directory | `5cf15cd57d5ba8d1f1b7f96466064bfbda5e7fea017485c1b84a6cf57d8472f1` |
| [public/assets/covers/meetup.svg](public/assets/covers/meetup.svg) | Runtime asset; copy unchanged into web public directory | `963bf1dc144821265e4df77bb3d87912bbe970717f92b08406dd0b311a0e1432` |
| [public/assets/covers/trip.svg](public/assets/covers/trip.svg) | Runtime asset; copy unchanged into web public directory | `da32fdc024cc740f4b17997f492a78b2db7b191c4dd349b8c51b8b2f90126b19` |
| [public/assets/covers/wedding.svg](public/assets/covers/wedding.svg) | Runtime asset; copy unchanged into web public directory | `bbbade447725f64660f0b5fd8fd56133f21834877d02f281aee2e9c4d8866809` |
| [public/assets/ui/calendar.svg](public/assets/ui/calendar.svg) | Runtime asset; copy unchanged into web public directory | `cd84e544bdc025e2371681e03d7648ffe55c0611028aeccf7f114c77e536dfc3` |
| [public/assets/ui/check.svg](public/assets/ui/check.svg) | Runtime asset; copy unchanged into web public directory | `7deac23944dcb3b00b1871ebbc5fbfeb4278c7e0158f05a71296d3fd1c501b2a` |
| [public/assets/ui/guests.svg](public/assets/ui/guests.svg) | Runtime asset; copy unchanged into web public directory | `ba0affefb6cb4a4e85f65cbd380d7aad41c72637e2911d0df4d244a6c3bb71dd` |
| [public/assets/ui/location.svg](public/assets/ui/location.svg) | Runtime asset; copy unchanged into web public directory | `d0cee102d1ae87c7eb7bb0eb10f503b9f719db967fdad5de0bbec44132cc9aa2` |
| [public/assets/ui/share.svg](public/assets/ui/share.svg) | Runtime asset; copy unchanged into web public directory | `d0118d79b1ea956f909a2d97f9bf7017c113bbb355acb1a5a8fa13b14a7bbbec` |
| [reference/approved-direction.png](reference/approved-direction.png) | Reference only | `1e9b444a7caf54b243cf4a7d320ea02d3145e57023bf33639e6968d2d9459581` |
| [reference/archive/evvia_glassmorphism_web_experience_board.png](reference/archive/evvia_glassmorphism_web_experience_board.png) | Reference only | `1d2558130d5a937d4678fc88a558940d9050c37d9b6e7f7cd634f6414b46d880` |
| [reference/archive/evvia_web_app_product_document_board.png](reference/archive/evvia_web_app_product_document_board.png) | Reference only | `79f0d994b1ccf19b7b21c57c2303e40fc954316f657d62685b69533a0c2a1781` |
| [reference/archive/invitewise_design_system_board.png](reference/archive/invitewise_design_system_board.png) | Reference only | `1ddfc8d05891f4462023ae51c9b05a918059cc8dea6aad4dd718e9cd85a6c2b5` |
| [reference/archive/invitewise_mobile_ui_design_system_board.png](reference/archive/invitewise_mobile_ui_design_system_board.png) | Reference only | `23e9e0a1466a16503430a0b6064c072e446d26da95dd16aeab601e2b0009acdd` |
| [reference/archive/invitewise_mobile_ui_showcase_board.png](reference/archive/invitewise_mobile_ui_showcase_board.png) | Reference only | `a7f4365da8a72b6e5447f71f984f7cf9a541bdb53c5f50796d5c86c8c3f6b6a2` |
| [reference/archive/invitewise_v1_architecture_infographic.png](reference/archive/invitewise_v1_architecture_infographic.png) | Reference only | `49bc476e6c245d075979484fc1ea979b9f9dfa46c876bf4455643aafe3d9a439` |
| [reference/archive/invitewise_web_experience_design_system.png](reference/archive/invitewise_web_experience_design_system.png) | Reference only | `74eb08fdde848ef68c87bc9668702f072198c48dc86cd7ed9525aa803c38881a` |
| [reference/inviteo-brand-concept.png](reference/inviteo-brand-concept.png) | Reference only | `1e9b444a7caf54b243cf4a7d320ea02d3145e57023bf33639e6968d2d9459581` |

### Asset previews and usage

#### favicon

![favicon](public/assets/brand/favicon.svg)

#### icon

![icon](public/assets/brand/icon.svg)

#### wordmark-dark

![wordmark-dark](public/assets/brand/wordmark-dark.svg)

#### wordmark-light

![wordmark-light](public/assets/brand/wordmark-light.svg)

#### birthday

![birthday](public/assets/covers/birthday.svg)

#### dinner

![dinner](public/assets/covers/dinner.svg)

#### festival

![festival](public/assets/covers/festival.svg)

#### graduation

![graduation](public/assets/covers/graduation.svg)

#### house-party

![house-party](public/assets/covers/house-party.svg)

#### meetup

![meetup](public/assets/covers/meetup.svg)

#### trip

![trip](public/assets/covers/trip.svg)

#### wedding

![wedding](public/assets/covers/wedding.svg)

#### calendar

![calendar](public/assets/ui/calendar.svg)

#### check

![check](public/assets/ui/check.svg)

#### guests

![guests](public/assets/ui/guests.svg)

#### location

![location](public/assets/ui/location.svg)

#### share

![share](public/assets/ui/share.svg)

#### approved-direction

![approved-direction](reference/approved-direction.png)

#### evvia_glassmorphism_web_experience_board

![evvia_glassmorphism_web_experience_board](reference/archive/evvia_glassmorphism_web_experience_board.png)

#### evvia_web_app_product_document_board

![evvia_web_app_product_document_board](reference/archive/evvia_web_app_product_document_board.png)

#### invitewise_design_system_board

![invitewise_design_system_board](reference/archive/invitewise_design_system_board.png)

#### invitewise_mobile_ui_design_system_board

![invitewise_mobile_ui_design_system_board](reference/archive/invitewise_mobile_ui_design_system_board.png)

#### invitewise_mobile_ui_showcase_board

![invitewise_mobile_ui_showcase_board](reference/archive/invitewise_mobile_ui_showcase_board.png)

#### invitewise_v1_architecture_infographic

![invitewise_v1_architecture_infographic](reference/archive/invitewise_v1_architecture_infographic.png)

#### invitewise_web_experience_design_system

![invitewise_web_experience_design_system](reference/archive/invitewise_web_experience_design_system.png)

#### inviteo-brand-concept

![inviteo-brand-concept](reference/inviteo-brand-concept.png)

## 4. Paste this into Cursor or Antigravity

> Read `INVITEO_MASTER.md` in full and follow it as the canonical specification. Inspect `docs/PROGRESS.md`, existing source and all assets before changes. Preserve the asset manifest and original reference files. Implement M1 only, using the defined routes, local mock adapters, responsive glassmorphism, actual English/Hindi translations and accessibility rules. Verify with real commands, document results and show desktop/mobile screenshots. Stop for my approval. Do not provision cloud resources, deploy, add expense splitting or begin native development. Teach me the architecture and data flow of every slice.

## 5. Current state (2026-12-01)

The application is fully implemented, tested and deployed. Phases 1–10 are complete (see `docs/IMPLEMENTATION_STATUS.md`, the living ledger) and production runs at **https://www.inviteo.me** (Vercel auto-deploys from `master`; every production push requires explicit owner approval).

Shipped beyond the original M1 gate: Firebase Auth (Google + phone OTP) with local demo sessions, 20-theme invitation engine, `/app` host workspace, `/i/[token]` 3D invitation + RSVP, reminders/co-hosts/polls/rooms/albums, AI studio, greeting cards, trust & legal pages, and the glass-dock navigation with persistent active states. The `/pricing` page that briefly shipped in Phase 10 was removed by owner decision on 2026-12-01 — see the "always free" rule below. Verified: `tsc` 0 errors, `lint` 0 errors, Vitest 88/88, `next build` 34 routes, Playwright QA green locally and in production (320/390/768/1024/1440, Hindi, reduced motion, keyboard focus, timezone matrix).

The brand name remains **inviteo** (lowercase); commercial name clearance and the legal entity details are still launch gates. No payments, expense splitting, public event discovery, ads inside invites/RSVP, or native app code exists. **Always free (owner decision 2026-12-01)**: inviteo is free for hosts and guests — always. There is no pricing page, no paid plans, and no paid-plan roadmap; any future monetisation idea requires explicit owner approval and re-adding a pricing page. Firebase paid services are not provisioned.

## 6. Building on top of this spec (next-phase protocol)

1. **Read first**: `docs/IMPLEMENTATION_STATUS.md` (what is live), `docs/PRD.md` §0 and §4 (current state + roadmap), `docs/ROADMAP.md` (acceptance criteria per increment), `docs/DEVELOPMENT.md` (how to run and verify), then this file for constraints that never change (security, privacy, assets, scope exclusions).
2. **Plan in `docs/PROGRESS.md`**: proposed changes, affected paths, test plan, risks — before coding.
3. **Build in vertical slices** using the shared components (`LegalShell`, `InviteCardRenderer`, `EventPreview3D`, `GlassDock`, ui primitives), the i18n dictionaries (English + Hindi parity), and the design tokens in `packages/tokens/theme.css`. Keep `apps/web/src/` untouched; it is excluded from the TypeScript project.
4. **Preserve assets**: never delete, rename, overwrite or regenerate anything under `public/assets/` or `apps/web/public/assets/`. Reference them as `/assets/...`.
5. **Enforce the boundaries**: `verifyCaller`/`requireEventRole` on every privileged route; no `firebase-admin` in client bundles; no credentials in git; no fake pricing/testimonials; brand-only identity on all public pages.
6. **Render dates deterministically**: any date shown in server-rendered markup must use `lib/dates.ts` helpers with an explicit IANA zone — implicit local-timezone math causes hydration crashes for Indian visitors (fixed in Phase 10, do not regress).
7. **Verify before closing a phase**: `npx tsc --noEmit --project apps/web/tsconfig.json`, `npm run lint`, `npx vitest run --config apps/web/vitest.config.ts`, `npm run build`, then the Playwright QA scripts. Record exit codes and screenshots; update `docs/IMPLEMENTATION_STATUS.md` and commit.
8. **Stop at the gate**: no production deployment, billable resource, or milestone advance without explicit owner approval.
