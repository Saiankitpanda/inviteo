# Inviteo 2.0 — Product Requirements Document (PRD)

> **Canonical Reference**: [INVITEO_MASTER.md](../INVITEO_MASTER.md) remains the foundational specification. This PRD extends it for **Inviteo 2.0**, upgrading the existing Inviteo Next.js + Firebase application into a production-oriented, mobile-first social event invitation platform.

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
