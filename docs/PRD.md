# Inviteo 2.0 — Product Requirements Document (PRD)

> **Canonical Reference**: [INVITEO_MASTER.md](../INVITEO_MASTER.md) remains the foundational specification. This PRD extends it for **Inviteo 2.0**, upgrading the existing Inviteo Next.js + Firebase application into a production-oriented, mobile-first social event invitation platform.
>
> **Status line**: All "Inviteo 2.0" gaps listed in §2.2 are now **shipped and live** (see §0 below). The live record of every phase is [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md).

---

## 0. Current State — shipped and live today (Phases 1–10)

**Production**: https://www.inviteo.me · deploy via `git push` to `master` (Vercel auto-deploys) · owner approval required before each production push.

| Area | What is live |
|---|---|
| **Landing** | Editorial glassmorphism homepage, iMessage-style group-chat demo on a 3D phone with a phone-style push-notification preview, 4 curated 3D invite cards, create→share→celebrate journey. |
| **Auth** | Google (primary) + phone OTP, local demo hosts/guests on emulator/preview, sign-out dialog, session persistence across reloads and Safari/Firefox/iPhone. |
| **Event builder** | `/app/events/new` — Quick/Full setup, 20-theme engine + 6 fonts + animated background effects, custom covers with cropping, emoji/sticker packs, Google Places autofill, Meet/Drive/Calendar generation, date & time picker, live 3D preview, publish idempotency. |
| **Themes** | `/app/templates` — pausing 3D orbit of 10 studio themes with filters, Preview and Use actions. |
| **Invitations** | `/i/[token]` — 3D card that expands in place (FLIP), password unlock, hidden-venue reveal, RSVP with +1s and questionnaires, QR entry pass, ICS + Google Calendar, WhatsApp/native share, playlist suggestions, photo album, comments, event room, confetti. |
| **Host workspace** | `/app` + `/app/events/[id]` — dashboards, guests with filters/search, co-hosts, reminders (email/web/push), polls, announcements, shared links, random pickers, adult-only mutual Crush & Roses. |
| **Trust & legal** | `/help` (live FAQ search + accordions), `/support` and `/report` (persisted tickets with reference IDs), `/legal/privacy`, `/legal/terms`, `/legal/cookies`, `/legal/guidelines` on a shared `LegalShell`, `/account/delete`, `/admin`. Brand-only identity — no personal names on any public page. |
| **Always free** | No pricing page, no paid plans. inviteo is free for hosts and guests — always (owner decision 2026-12-01; the former `/pricing` page was removed). |
| **Chrome & UX** | Glass dock with persistent neon active state (incl. `/login`), phone-friendly notification panel, English/Hindi, system/light/dark, reduced-motion support, timezone-deterministic date rendering (`lib/dates.ts`) so prerendered pages never hydrate-crash. |
| **Backend** | Firebase Auth + Firestore + Storage with emulator support, `verifyCaller`/`requireEventRole` on privileged routes, scrypt password hashing + HMAC unlock cookies, rate limiting, notification feed, AI suggestions/poster queue, reminder jobs. |

**Verified**: `tsc` 0 errors · `lint` 0 errors · Vitest **91/91 across 19 files** · `next build` 33 routes clean · Playwright QA scripts (`apps/web/scripts/qa-verify.mjs`, `showcase-prod.mjs`) pass locally and against production.

---

## 1. Product Vision & Identity

- **Brand**: **inviteo** (always lowercase in UI wordmarks).
- **Tagline**: *Bring people together.*
- **Visual Identity**: Original editorial glassmorphism, generous whitespace, high-contrast typography (`Inter` + `Noto Sans Devanagari`), and image/gradient-led event passes. No Partiful branding or proprietary assets.
- **Target Viewports**: Mobile-first **390px** primary design target, supporting **320px** compact phones through **1440px** desktop displays.
- **Languages**: English (`en`) and Hindi (`hi`) with full UI dictionary parity.

---

## 2. Current Baseline vs. Inviteo 2.0 Target State

### 2.1 Existing Implemented Functionality (Verified in Repo)
- **Auth**: Firebase Auth client/admin integration (`apps/web/lib/context/AuthContext.tsx`, `apps/web/lib/server/auth.ts`), Google/Email/Phone OTP routes (`/api/otp/send`, `/api/otp/verify`), demo login gated to emulator mode.
- **Host Dashboard & Builder**: `/app`, `/app/templates`, `/app/events/new`, `/app/events/[id]` with split/mobile wizard, dress code, food & drinks, parking, accommodation, description, cost/UPI handle, online meeting toggle, and Google Places autofill.
- **Guest Invitation & RSVP**: `/i/[token]` with opaque 128-bit tokens, ICS export, QR pass, transactional RSVP (`going`/`maybe`/`declined` + `+1` names + UPI ID), Google Drive album link, Spotify embed, and comments.
- **Collaboration & Reminders**: Polls, announcements, shared links, photo album API (`/api/events/[eventId]/photos`), co-host phone/email role linking (`/api/events/[eventId]/members`), and reminder job queuing (`/api/events/[eventId]/reminders`).

### 2.2 Inviteo 2.0 Gaps & Upgrade Priorities
1. **Homepage Illustrative Animation**: Looping, reduced-motion-safe demonstration conversation showing friends planning, Inviteo AI designing, invite card, RSVP, calendar confirmation, and active event room (explicitly labeled as a demonstration).
2. **Unified Theme Engine (20 Themes)**: Upgrade from 4 app accent themes + 8 SVG covers to 20 reusable theme configuration objects with color tokens, typography/font selector, background effects selector, button styles, contrast requirements, and random theme generator—shared identically between editor preview and `/i/[token]`.
3. **Custom Image Upload & Cropping**: Client-side cropper + secure server-validated upload flow.
4. **Enhanced Event Builder & Guest Flow**: Draft autosave, emoji & GIF RSVP selection, custom questionnaires, event privacy & password protection (hashed passwords), capacity waitlist, guest approval workflow, registry/external links, and date polling.
5. **Greeting Cards & AI Studio**: Provider-independent AI service returning validated structured JSON (titles, descriptions, styles, themes, questionnaires, activity ideas, reminders) with async poster job queue, rate limits, budgets, and non-AI fallback—never auto-publishing without host confirmation.
6. **Social Rooms (Post-RSVP Stabilization)**: Authenticated guest chat, polls, reactions, moderation, reporting, blocking, random guest/team picker, and adult-only opt-in mutual Crush & Roses (never exposing unmatched senders or private picks to hosts).
7. **Legal, Support & Admin**: Configurable routes for Terms, Privacy, Cookies, Community Guidelines, Help Centre, Support tickets (persisted), Report Abuse, Account Deletion, and an internal Administration Dashboard.

---

## 3. Core User Journeys & Acceptance Criteria

### 3.1 Host Creation & Publishing
1. Host signs in via Google, Email, or Phone OTP.
2. Host opens `/app/events/new`, optionally uses AI Studio or Random Theme Generator, picks from 20 themes, font, and background effect.
3. Host sets title, date/time/timezone, venue (physical/online + optional hide-until-RSVP), description, dress code, food, parking, accommodation, capacity/waitlist, guest approval, custom questionnaire, and optional password.
4. Draft autosaves locally/server-side; preview uses the exact same Theme Engine component as `/i/[token]`.
5. Host publishes idempotently, receives an opaque invitation URL (`/i/[token]`), and shares via native share, Contact Picker (with explicit consent), WhatsApp, or QR.

### 3.2 Guest RSVP & Calendar
1. Guest opens `/i/[token]` on mobile browser (390px) without installing any app.
2. If password-protected or restricted, server enforces access before returning private details.
3. Guest responds with Going/Maybe/Declined, emoji/GIF reaction, optional +1 names, and answers custom host questionnaire.
4. Capacity & waitlist are enforced atomically in Firestore transactions; idempotency key prevents double-counting.
5. Guest adds event to calendar via ICS download or Google Calendar link.

### 3.3 Support, Legal & Moderation
- Users can submit persisted support tickets and abuse reports.
- Legal pages keep unverified company registration details configurable via environment/config constants.

---

## 4. Roadmap — build on top of the current app

Prioritised increments the owner can commission next. Each is independently shippable; gates follow the execution protocol in `INVITEO_MASTER.md`. Full acceptance detail lives in [ROADMAP.md](./ROADMAP.md).

| # | Increment | Value | Depends on |
|---|---|---|---|
| R1 | **Legal & launch hygiene** — real entity name/registration/grievance officer via env vars, Google OAuth consent published to Production as inviteo, custom auth domain | Removes "pending legal review" placeholders; professional OAuth consent screen | none (manual Google Cloud steps) |
| R2 | **Waitlist, capacity & guest approval** | Bigger events, oversubscribed parties | FR06 transactions (already speced) |
| R3 | **Registries, gift links & costs display** (no payments/settlements) | Weddings & occasions monetise invites themselves | event model already carries cost/UPI fields |
| R4 | **Memories: first-class photo albums** (upload flow polish, consent, moderation) | Post-event retention | existing album API + Storage rules |
| R5 | **Collaboration v2** — polls v2, announcements pinning, guest messaging with moderation | Keeps groups inside inviteo | existing room APIs |
| R6 | **Ads & analytics** — consent-aware, labelled placements only on marketing surfaces (never on invites/RSVP) | Revenue after pilot validation | P14 spec + privacy review |
| R7 | **Host pro features** — vanity invite links, RSVP analytics, priority support | Power-user features for heavy hosts — free, like everything else | none (no monetisation) |
| R8 | **React Native app** (Android/iOS) | App-store presence | web approval first (per master spec) |
| R9 | **Ops hardening** — CI (lint/typecheck/unit/build/E2E), Firebase emulator test suite in CI, load testing, error tracking | Confidence to scale past pilot | `TEST_PLAN.md` |

**Current engineering north stars** (from `INVITEO_MASTER.md` §Build): 10k accounts / 1k DAU, warm public reads p95 ≤ 200 ms, 99.9% availability objective, ₹5,000/month infra planning ceiling, no billable services without owner approval.
