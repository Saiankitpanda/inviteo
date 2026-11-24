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
