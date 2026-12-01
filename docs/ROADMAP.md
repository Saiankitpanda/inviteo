# inviteo — Roadmap (build on top)

Prioritised, independently shippable increments on top of the current live app.
Each row lists acceptance criteria; every increment must pass the standard
verification loop (`tsc`, `lint`, `vitest`, `build`, Playwright QA) and requires
explicit owner approval before a production deploy. See
`INVITEO_MASTER.md` §6 for the execution protocol and `IMPLEMENTATION_STATUS.md`
for the current baseline.

---

## R1 — Legal & launch hygiene (do first)

**Why**: removes "pending legal review" placeholders and shows a professional
Google consent screen instead of the owner's developer identity.

- Set the env vars on Vercel: `NEXT_PUBLIC_LEGAL_ENTITY_NAME`,
  `NEXT_PUBLIC_LEGAL_REGISTRATION`, `NEXT_PUBLIC_GRIEVANCE_OFFICER`,
  `NEXT_PUBLIC_SUPPORT_EMAIL` (keep it on the inviteo domain), optional
  `NEXT_PUBLIC_LEGAL_JURISDICTION`.
- Follow `GOOGLE_OAUTH_VERIFICATION.md`: submit the OAuth consent screen for
  verification and **Publish** it to Production as inviteo (basic scopes only).
- Verify: `/legal/terms`, `/legal/privacy` show real entity details; the Google
  sign-in screen shows "inviteo", not a personal account; no page renders a
  personal name or personal email.

## R2 — Waitlist, capacity & guest approval

**Why**: hosts with limited seats need automatic enforcement.

- Builder: capacity + waitlist toggle, approval-mode toggle, max plus-ones.
- RSVP: transactional capacity check (FR06); when full, offer waitlist join;
  approval mode marks RSVP `pending` until host approves.
- Host: approve/reject queue, headcount splits (confirmed vs waitlisted).
- Tests: two guests racing the last seat produce exactly one going; waitlist
  ordering; approvals counted once (idempotent).

## R3 — Registries, gift links & costs display

**Why**: weddings and occasions need registry links and cost transparency —
display only, never payments (excluded by master spec).

- Builder: registry/external links list with labels; per-guest cost field
  (optional, informational) and UPI handle display.
- Invite: "Registry & gifts" section; costs rendered clearly; disclaimer that
  inviteo never processes payments.
- Tests: links sanitised (`normalizeExternalUrl`), hidden venue rules unaffected.

## R4 — Memories: first-class photo albums

**Why**: post-event retention; the album API exists but the UX is thin.

- Album upload flow polish: drag-and-drop, progress, retries, 8 MB/image cap,
  raster-only whitelist, EXIF stripping.
- Consent & moderation: uploader consent checkbox, report/remove controls for
  host + participants.
- Performance: thumbnails + lazy loading; p95 read targets per master spec.
- Tests: non-image and oversize uploads rejected; outsider cannot read album
  (deny-by-default rules); removal removes doc + object.

## R5 — Collaboration v2 (event rooms)

**Why**: keeps group planning inside inviteo.

- Announcements pinning; polls v2 (multi-choice with limits, close manually);
  guest messaging with host moderation and block/report parity.
- Moderation actions audited; notifications feed gains room events.
- Tests: one vote per member unless configured; revoked co-host loses
  moderation instantly; blocked user cannot post.

## R6 — Ads & analytics (post-pilot, consent-aware)

**Why**: revenue without degrading the core product.

- Consent-aware analytics events only (create_started, publish_succeeded,
  invite_opened, rsvp_succeeded, repeat_host) — never event names or message
  content.
- Labelled, non-blocking ad placements on marketing surfaces only; hard rule:
  zero ads on `/i/*` and the RSVP flow (P14).
- Cost telemetry per master spec (reads/writes, storage/egress, OTP, function
  latency, queue age); budget alerts, not hard caps.

## R7 — Host pro features (free, like everything else)

**Why**: power-user features for heavy hosts. inviteo is free for hosts and
guests — always (owner decision 2026-12-01: the `/pricing` page was removed
and there are no paid plans).

- Vanity invite links (owned HTTPS URLs, reserved namespace, moderation).
- RSVP analytics dashboard (opens, responses over time, funnel).
- Priority support queue flag.
- Decision: no monetisation, no billing provider. If paid plans are ever
  reconsidered they require explicit owner approval and a re-added pricing
  page — nothing ships with invented prices.

## R8 — React Native app (after web approval)

**Why**: app-store presence. Per master spec: web product approval first.

- Shared domain packages (`@inviteo/domain`, `@inviteo/i18n`) consumed by the
  app; Firebase Auth + owned HTTPS invite URLs (no Dynamic Links).
- Apple sign-in decision reviewed before iOS release.
- Gate: owner approves web product; design review at 360/768/1440 before code.

## R9 — Ops hardening & scale

**Why**: confidence beyond the pilot.

- CI on push: `npm ci` → lint → typecheck → unit → emulator integration →
  build → E2E (Playwright at 320/390/768/1024/1440, keyboard, Hindi,
  reduced motion, timezone matrix).
- Load test plan (only against staging, never production without approval):
  normal load + concentrated RSVP bursts; record request rate, errors, p95,
  cold starts, cost estimates.
- Error tracking with redacted logs (no invitation tokens in logs).

---

## Standing rules (from the master spec)

- No expense splitting/payments, public event discovery, or fake pricing.
- Guests never see hidden venues, contact details or private metadata until
  entitled; unlisted ≠ private; `noindex` is not access control.
- Every privileged route verifies the caller server-side; secrets never enter
  git or client bundles; assets under `public/assets/` are immutable.
- Dates in server-rendered markup always use `lib/dates.ts` with an explicit
  IANA zone (hydration safety for Indian visitors).
