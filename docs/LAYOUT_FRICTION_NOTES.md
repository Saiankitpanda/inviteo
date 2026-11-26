# Inviteo — Friction, Errors & Layout Discussion Notes

> Captured 2026-11-26 after platform-feature-polish PR.  
> Purpose: inventory pain points **before** we redesign layout. Discuss priorities together, then plan the next pass.

PR context: https://github.com/Saiankitpanda/inviteo/pull/1 (CI quality ✅)

Audit sources:
- [Audit API and tech debt](bc-b44c01dc-0cb8-5258-af81-97da6bb3c57a)
- [Audit guest RSVP friction](bc-15c4b54b-ba6e-53d9-8d19-1811aa5252bb)
- [Audit host UX friction](bc-1181c948-ad46-5ff3-8de3-3e9d1ad6f7b3)

---

## How to use this doc
1. Review the **Top discussion topics** together.
2. Mark each item Keep / Fix-now / Later / Drop.
3. Only then sketch layout changes (homepage → create → manage → guest RSVP).

---

## Top discussion topics (layout & product)

| # | Topic | Why it matters |
|---|---|---|
| A | **Create-event form is too long** | `/app/events/new` is ~1300 lines / many cards. Hosts scroll past theme, fonts, effects, venue, guide, music, cost, privacy, questionnaires before publish. Undercuts “under 3 minutes.” |
| B | **Manage-event is a mega-page** | `/app/events/[id]` ~2260 lines, 5 tabs. Mobile tab strip crowded; Overview / Guests / Invite / Space / Reminders compete. |
| C | **Guest invite first viewport** | Dual heroes + long stack bury RSVP; no sticky mobile CTA (spec expects one). Dual confirm paths (dial + Submit) confuse. |
| D | **Homepage story vs product UI** | Marketing iMessage demo is polished; `/app` becomes dense cards, tables, and `alert()`s. |
| E | **Features look live but aren’t** | Co-host link, reminder worker, Event Room for guests, performers/payment fields — several are incomplete or silently dropped. |

---

## Confirmed bugs / broken wiring

| Severity | Location | Issue |
|---|---|---|
| **Critical** | Manage → Reminders deliver | UI `PATCH` + `{ reminderId }` vs API `POST` `{ action: 'deliver_now', jobId }`; response shape also wrong. Dead button. |
| **Critical** | Co-host invite link | Mint works; invitee cannot accept (no UI, owner-gated POST, no manage access, `userId: null`). |
| **Critical** | Password-locked invites | Locked payload still returns `invitation.id`; comments/links/photos/room APIs ungated → unlock can be bypassed. |
| **Critical** | Online hide-until-RSVP | Client ignores `revealedOnlineUrl` — meeting link often never appears after confirm. |
| **High** | Maps + hide-until-RSVP | `mapsUrl` built from real address even when address is stripped — venue leak. |
| **High** | Manage missing event | `if (loading \|\| !event)` never exits spinner on 404/401 — infinite loading. |
| **High** | Create performers / payment | Collected in form but stripped by Zod/API — never persisted. |
| **High** | Guest RSVP persistence | Confirmed state is memory-only; refresh loses confirmation and re-hides address. |
| **High** | `.ics` export | Omits `DTEND`/`DURATION` — broken/zero-length events in many calendars. |
| **High** | Dashboard Upcoming | All non-draft/non-archived events; past published stay in Upcoming. |
| **Medium** | Guest cancel RSVP | “Cancel” POSTs `declined` instead of DELETE — cancel ≈ decline. |
| **Medium** | Local draft save | Omits theme/cover/RSVP/password/questionnaire fields. |
| **Medium** | Empty start date on publish | Silently defaults to +7 days with no warning. |
| **Medium** | Invite font scale | Writes `documentElement.fontSize` + localStorage — leaks site-wide after leave. |
| **Medium** | Guest `PATCH` gaps | No host status/plusOnes correction; email change doesn’t migrate doc id. |
| **Medium** | Reminder push / delivery | No FCM/web-push; `deliver_now` only flips status. |
| **Medium** | Duplicate `apps/web/src` tree | Legacy `/api/invites` vs active `/api/invitations`. |
| **Low** | ~39 `alert()` / `confirm()` in app routes | Hostile on mobile; not design-system aligned. |

---

## Security / auth gaps

| Severity | Location | Issue |
|---|---|---|
| **High** | `/api/notifications` | No `verifyCaller`; scrape any `userId` feed. |
| **High** | announcements / polls / links | Missing `requireEventRole` on several paths. |
| **High** | `/api/users/upsert` | Arbitrary `uid` via Admin SDK. |
| **High** | Invite RSVP `DELETE` | Token + any `guestId` deletes guest. |
| **High** | Invitation tokens | Plaintext store/return; spec prefers hashes. |
| **High** | Locked invite secondary APIs | Comments/links/photos/room not unlock-gated. |
| **Medium** | Reminder jobId | Not bound to `eventId` on delete/deliver. |
| **Medium** | Public projection | May expose `hostEmail` / `hostPhone`. |
| **Medium** | Demo auth fallback | Missing Bearer → `demo-host-1` if flags on in deploy. |
| **Medium** | Host routes unauthenticated | Dashboard/create have no sign-in gate; late 401 only. |

---

## UX friction by surface

### Homepage `/`
- Three CTAs dilute primary Create.
- How-it-works step 3 → `/app` dumps logged-out users into empty/failing dashboard.
- Brand weaker in hero than nav (per brand-first guideline).

### Login `/login`
- Ignores AuthContext loading → flash of sign-in when already signed in.
- Demo vs real Google/phone clarity; OTP inputs missing `inputMode`.

### Dashboard `/app`
- Fetch failure looks like empty state.
- Cards omit cover images (unlike homepage/create).
- Tabs + search cramped at 320–390px.
- Navbar “My Events” + GlassDock “Events” duplicate; Calendar dock-only.

### Create `/app/events/new`
- No stepper / progressive disclosure.
- Dual sticky previews (3D + full card) redundant on short screens.
- Suggestion dropdowns lack outside-click/Escape dismiss.
- Theme category vs event `category` drift.
- AI Studio Assistant documented historically but absent from UI.

### Manage `/app/events/[id]`
- No top-level Publish for drafts (buried in Edit).
- Guest filters omit Pending.
- Reminder “Deterministic Local Worker” is eng jargon.
- Edit CTA uses Eye icon.
- Space: announcements/polls/music/Drive/photos/comments — six jobs.
- Wide guest table → horizontal scroll on mobile.

### Guest invite `/i/[token]`
- **Dual hero** (`InviteCardRenderer` + Premium Hero) duplicates title/date/location.
- **No sticky mobile RSVP CTA** (spec gap).
- **Dual confirm** (dial Down + bottom Submit); dial can fire before details filled.
- Event Room shown to anonymous guests but POST needs auth — dead-end CTA.
- Calendar CTAs gated on `themeConfig.themeId`; missing until after confirm sometimes.
- Comments name/message row crushes at ~320–390px.
- Directional dial: <380px stack order breaks mental model; 34px arrow targets.
- Incomplete guest UI for `registryUrl` / `rsvpDeadline` / `requireApproval`.
- QR labeled “Event Entry Pass” but encodes invite URL only.
- Sample RSVP oversells (no name validation / calendar / comments parity).

### Nav / dock / chrome
- GlassDock 6 items + labels tight at 390px; competes with `pb-28` footer.
- Notification panel `w-80` can overflow on 320px; missing `aria-expanded`.

---

## Accessibility & mobile layout risks
- Sticky RSVP missing; long guest page under mobile chrome.
- Dial keyboard handler on non-focusable group; arrow targets < 44px.
- Invite modals lack Escape / focus trap / consistent `role="dialog"`.
- `alert()` / native dialogs poor for screen readers.
- Motion mostly respects `prefers-reduced-motion` — keep that in redesigns.

---

## Suggested discussion agenda (next session)

1. **P0 order:** security+guest privacy (locked invites, maps leak) vs layout first?
2. **Create shape:** wizard steps vs single scroll with progressive disclosure?
3. **Guest first viewport:** brand + date + one RSVP only? Sticky CTA?
4. **Manage IA:** slim tabs vs split routes (`/guests`, `/space`, `/reminders`)?
5. **Ship blockers:** reminder deliver, co-host accept, performers persist, infinite loading.
6. **Visual system:** keep Amethyst product chrome or align `/app` to homepage?

---

## Proposed next-pass buckets (after we agree)

| Bucket | Scope | Depends on discussion |
|---|---|---|
| P0 bugs | Reminder deliver; co-host accept; manage infinite load; performers/payment persist; upcoming filter; ICS DTEND; online reveal | No |
| P0 security / privacy | Unlock gating; maps leak; notifications/Space/upsert auth; RSVP DELETE; demo-auth guard | Pilot readiness |
| P1 guest RSVP IA | Single hero; sticky CTA; one confirm path; session restore; calendar always available | Topic C |
| P1 create IA | Stepper / essentials-first; warn on missing date; complete local draft | Topic A |
| P2 manage IA | Slim tabs/routes; toast feedback; draft Publish; Pending filter | Topic B |
| P2 feedback system | Shared toast/inline errors; remove `alert()` | Cross-cutting |
| P3 cleanup | Quarantine `apps/web/src`; token hashing; Room auth UX; sample parity | Tech debt |

---

## Out of scope for this note
- New feature invention (payments, discovery, native apps).
- Pixel redesign of marketing brand without agreed direction.
- Re-attaching reference screenshots — please re-upload when ready so layout discussion can map 1:1.
