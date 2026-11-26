# Inviteo — Friction, Errors & Layout Discussion Notes

> Captured 2026-11-26 after platform-feature-polish PR.  
> Purpose: inventory pain points **before** we redesign layout. Discuss priorities together, then plan the next pass.

PR context: https://github.com/Saiankitpanda/inviteo/pull/1 (CI quality ✅)

---

## How to use this doc
1. Review the **Top discussion topics** together.
2. Mark each item Keep / Fix-now / Later / Drop.
3. Only then sketch layout changes (homepage → create → manage → guest RSVP).

---

## Top discussion topics (layout & product)

| # | Topic | Why it matters |
|---|---|---|
| A | **Create-event form is too long** | `/app/events/new` is ~1300 lines / many cards. Hosts must scroll past theme, fonts, effects, venue, guide, music, cost, privacy, questionnaires before publish. Feels heavy for a “under 3 minutes” claim. |
| B | **Manage-event is a mega-page** | `/app/events/[id]` is ~2260 lines with 5 tabs packed into one file. Overview / Guests / Invite / Space / Reminders compete; mobile tab strip will feel crowded. |
| C | **Guest invite page is dense** | `/i/[token]` stacks hero, guide, host, reminder, RSVP, comments, playlist, album. First viewport clarity for RSVP is easy to lose. |
| D | **Homepage story vs product UI** | Marketing iMessage demo is polished; once inside `/app` the visual language becomes denser cards, tables, and alerts — brand continuity break. |
| E | **Feature completeness vs polish** | Many features exist (co-host link, reminders, contacts, effects) but several are partially wired or use `alert()` instead of inline feedback. |

---

## Confirmed bugs / broken wiring

| Severity | Location | Issue |
|---|---|---|
| **High** | Manage → Reminders `handleExecuteReminderWorker` | UI sends `PATCH` with `{ reminderId }`, but API only handles `POST` + `action: 'deliver_now'` + `jobId`. **Execute Delivery Worker does not work.** |
| **High** | Co-host invite link | Minting link works (`create_invite_link`), but opening `?cohostInvite=` does **not** run accept flow / join UI. Link is copy-only today. |
| **Medium** | Reminder “push” channel | Host can check Push, but there is no web-push subscription / FCM wiring — queues a job that cannot truly push. |
| **Medium** | Duplicate app trees | `apps/web/app/**` (active) vs `apps/web/src/app/**` (legacy/excluded). Risk of editing the wrong file or confusing future agents. |
| **Medium** | Dashboard “upcoming” filter | Past published events can still appear under Upcoming if `status` isn’t draft/archived and date logic isn’t exclusive enough (past tab vs upcoming overlap edge cases). |
| **Low** | Many `alert()` / `confirm()` calls (~39 in app routes) | Blocks UI, inaccessible on some mobile browsers, inconsistent with the rest of the design system. |

---

## UX friction & inconvenience (by surface)

### Homepage `/`
- Three CTAs (Create / Sample / Templates) compete; Sample may confuse first-time hosts.
- iMessage demo is illustrative only — no bridge CTA into “create this invite”.
- Theme gallery still separate from create flow (jump to `/app/templates` then again to create).

### Login `/login`
- Demo / Google / phone paths can feel unclear about what is real vs local.
- Failure modes historically needed special-case copy when Google provider not enabled.

### Dashboard `/app`
- Grid of 3D cards is visually nice but **hard to scan** name/status/RSVP counts vs a list view.
- Tabs (Upcoming / Drafts / Past / Archived) + search on one row — tight on 320–390px.
- Ad banner at bottom may feel out of place while product is still free/pilot.

### Create `/app/events/new`
- **Everything on one page** — Theme Studio + details + guest guide + decorations + privacy + live preview.
- Visual effect tiles animate (good) but picker + live preview + sticky preview can overwhelm mobile.
- Local draft vs account save still uses `alert()` when title missing.
- Decorations / Drive / questionnaires feel like “advanced” but sit in the main path.
- Category typing when picking themes can mismatch `EventCategory` vs theme category strings.

### Manage `/app/events/[id]`
- Guest table is wide (many columns) → horizontal scroll on mobile; edit form appears only after Pencil.
- Invite tab mixes link copy, contacts, WhatsApp, co-host promote — jobs overlap with Overview co-host card.
- Space tab: announcements, polls, music, Drive, photos, comments — **six jobs in one tab**.
- Reminder UI promises email + web notification; delivery is still “local worker” / queued, not real mail.
- Host feedback is mostly `alert()` success/error.

### Guest invite `/i/[token]`
- Long scroll before / after RSVP; comments and collaboration can distract from primary RSVP.
- Directional RSVP is distinctive but may need clearer affordance for first-time guests.
- Password unlock / restricted flows add friction if copy isn’t crystal clear.
- Calendar (.ics + Google) exists — good; make sure it’s near confirmation, not buried.

### Templates / Theme Studio
- Templates page + create Theme Studio overlap conceptually.
- “Curated Themes” vs old “20+” messaging cleaned, but inventory still large for first choice.

---

## Accessibility & mobile layout risks
- Wide guest table and dense form grids below 390px.
- `alert()` / native dialogs are poor for screen readers and in-app continuity.
- Motion effects on invite cards need continued `prefers-reduced-motion` respect (mostly present).
- Sticky / floating CTAs (FAB history, sticky preview) can collide with mobile browser chrome.
- Touch targets generally aim for 44px but not audited uniformly on manage tabs.

---

## Suggested discussion agenda (next session)

1. **Primary journeys to redesign first?**  
   Recommend: Create (A) → Guest RSVP first viewport (C) → Manage Guests/Invite (B).
2. **Create flow shape:** wizard steps vs single scroll with progressive disclosure?
3. **Manage IA:** keep tabs but slim each; or split routes (`/guests`, `/space`, `/reminders`)?
4. **Guest page:** what belongs above the fold (brand, date, RSVP only)?
5. **Ship blockers to fix before layout work:** reminder PATCH bug, co-host accept flow.
6. **Visual system:** keep current Amethyst product chrome, or align `/app` closer to homepage/marketing?

---

## Proposed next-pass buckets (after we agree)

| Bucket | Scope | Depends on discussion |
|---|---|---|
| P0 bugs | Reminder deliver API mismatch; co-host invite accept UI | No |
| P1 create IA | Stepper or collapsible sections; essentials first | Topic A |
| P1 guest first viewport | RSVP clarity; comments/album below fold | Topic C |
| P2 manage IA | Slim tabs / routes; replace alerts with toasts | Topic B |
| P2 feedback system | Shared toast/inline error component | Cross-cutting |
| P3 cleanup | Remove or quarantine `apps/web/src` dead tree | Tech debt |

---

## Out of scope for this note
- New feature invention (payments, discovery, native apps).
- Pixel redesign of marketing brand without agreed direction.
- Re-attaching reference screenshots — please re-upload when ready so layout discussion can map 1:1.
