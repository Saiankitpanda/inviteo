# Inviteo 2.0 — Implementation Status Ledger

> Updated at the end of every implementation phase. See [INVITEO_MASTER.md](../INVITEO_MASTER.md) and [PROGRESS.md](./PROGRESS.md) for historical M1–M6 baseline details.

---

## Permanent event delete + draft delete — 2026-12-10

- **Owner request**: add an option to delete drafts and to permanently delete old events when the host wants.
- **New `DELETE /api/events/[eventId]`**: owner-only (`requireEventRole(req, eventId, 'owner')`). Deletes the event document, every known subcollection (guests, privateContacts, members, reminders, polls, announcements, links, photos, room, crush — batched in chunks of 450) and the stored photo objects in Firebase Storage (best-effort, so one failing cleanup never blocks the deletion). Local-store events delete through the new `localDeleteEvent` (event + invitations + guests). `EventService.deleteEvent` added.
- **Manage page** (`/app/events/[id]`): a red **Delete event** action next to Archive/Cancel, owner-only (hidden for co-hosts), with a bilingual confirm — "Delete this event permanently? Guests lose access and photos, messages and responses are removed. This cannot be undone." → deletes and returns to My Events.
- **My Events** (`/app`): each owner's event card menu now has **Delete event** (same confirm, then reload). Local device drafts already had Delete draft — kept.
- **i18n**: `dashboard.deleteEvent` + `dashboard.deleteEventConfirm` in English and Hindi.
- **Verification**: `tsc --noEmit` **0 errors**; `npm run lint` **0 errors**; Vitest **129/129**; `npm run build` clean (**61 routes**). API-level delete verified against the local dev server with curl: host delete → `200 {success:true}`, event disappears from the list; guest → `403`, no auth → `401`, re-delete of a deleted event → `403` (fail-closed, existence not leaked).
- **Deployed to production (owner-approved 2026-12-10)** — commit `645888d` on `master`; Vercel auto-deploy. Post-deploy: `DELETE /api/events/…` without auth returns `401` (route live), pages `200`, manage-page chunk contains the new delete code.

---

## Google consent moves to sign-up for hosts (one popup, then silent) — 2026-12-10

- **Owner request**: "why not add this pop at once at the sign up rather than 2 different ones" — the Drive/Calendar consent should happen once at the beginning, not when generating Meet/Drive.
- **Change**: host Google sign-in now requests **Drive + Calendar in the same single consent** as name/email (`googleLoginConsent(true)`, `buildInviteoGoogleProvider(hint, true)`, `requestGoogleLoginAccessToken(true)`). The sign-in access token (popup, redirect return, or GIS card) is cached as the workspace token, so **Generate Google Meet and Auto-create Drive folder never open a popup again** for that host — they reuse the saved grant (with silent renewal on expiry).
- **Guests unchanged**: sign-in from an invite (`next=/i/…`) keeps the basic `openid email profile` scopes only — RSVP guests never see the extended consent or the unverified-app warning. The tap-time combined consent remains as the fallback for phone/email accounts and hosts who signed in before this change.
- **Files**: `lib/googleOAuth.ts` (consent/provider/login-token parameterised with `includeWorkspace`), `lib/context/AuthContext.tsx` (host/guest detection from `?next=`, provider scopes, credential-token caching on popup + redirect return).
- **Verification**: `tsc --noEmit` **0 errors**; `npm run lint` **0 errors**; Vitest **129/129** (new test: host consent includes Drive+Calendar in one scope, guest provider stays basic); `npm run build` clean (**61 routes**).
- **Deployed to production (owner-approved 2026-12-10)** — commit `186aa06` on `master`; Vercel auto-deploy.

---

## One Google consent for Meet + Drive (no repeated popups) — 2026-12-10

- **Owner request**: "why cannot there be one consent in the beginning and it does not pop up again and again" — make Meet/Drive generation smooth with a single consent.
- **Change** (`lib/googleOAuth.ts`): new `WORKSPACE_SCOPES` (Drive `drive.file` + Calendar `calendar.events` in ONE scope string). `requestGoogleScopedAccessToken` now (1) returns the saved token immediately when cached, (2) requests the combined scopes silently, and (3) only if Google requires interaction opens ONE consent window granting BOTH scopes — so tapping "Generate Google Meet" and "Auto-create Drive folder" can never show two separate consents. The returned `expires_in` is used for the cache TTL (previously a hardcoded 50 min and the cache was never even read by this path).
- **Smooth afterwards**: `getGoogleAccessToken` (used by `createGoogleMeetLink` / `createSharedPhotoAlbumFolder`) now falls back to the same combined silent/consent flow instead of throwing "paste a link"; new `warmGoogleWorkspaceToken()` silently pre-fetches the token on the create page and the manage page so the Generate buttons resolve instantly for returning hosts — it never opens consent on its own (silent-only), consent always waits for an explicit tap.
- **Unchanged by design**: Google **sign-in** still asks only for name/email — guests who only RSVP never see Drive/Calendar scopes or the unverified-app screen; the warning appears only in the single workspace consent a host approves once.
- **Verification**: `tsc --noEmit` **0 errors**; `npm run lint` **0 errors**; Vitest **128/128** (3 new tests: combined-scope request + cached reuse with zero further calls, single consent retry, silent-only warm-up; the old "never ask Google" test updated to the new contract); `npm run build` clean (**61 routes**).
- **Deployed to production (owner-approved 2026-12-10)** — commit `45f3a3c` on `master`; Vercel auto-deploy.

---

## Auto Meet & Auto Drive on the manage page — 2026-12-10

- **Owner request**: hosts should be able to *automatically* add a Google Meet link at the online-meeting spot and a Drive link at the photos spot — not just paste them.
- **Meeting link** (`components/MeetLinkField.tsx` + `/app/events/[id]` Overview): online events now show a **Meeting link** card at the top of Overview — paste a link, or tap **Generate Google Meet link** to auto-create a `meet.google.com` URL (Calendar event with conference data, saved via `PATCH location.onlineUrl`), then **Save link**. The same generate button now also lives inside the Edit Event form's meeting-link field.
- **Photos** (`/app/events/[id]` Event Space → Photos): the "Google Drive Shared Album" card gains an **Auto-create Drive folder** button — creates a shared "{title} — Photos" folder anyone-with-link can upload into, fills the box, and saves it to the event in one tap (next to the existing manual "Open Google Drive" steps; help text updated in EN + HI).
- **Google consent stays click-time**: sign-in still asks only for name/email; Drive/Calendar permission is requested only when one of the two buttons is tapped (same pattern as the create page, avoiding the unverified-app warning at sign-in).
- **Verification**: `tsc --noEmit` **0 errors**; `npm run lint` **0 errors** (pre-existing warnings only); Vitest **125/125**; `npm run build` clean (**61 routes**). Browser check on a local dev server: published an online demo event and verified both sections render at 1280px and 390px (screenshots in `apps/web/scripts/shots/after/manage-*.png`, gitignored). The live Google API round-trips were not exercised headlessly; the handlers reuse the production create-page generate path (`requestGoogleScopedAccessToken` → `createGoogleMeetLinkWithToken` / `createSharedPhotoAlbumFolderWithToken`).
- **Deployed to production (owner-approved 2026-12-10)** — committed as `28213e6` and pushed to `master`; Vercel auto-deployed. Post-deploy checks: `/`, `/about`, `/app/events/new` and assets all `200`; the live `/app/events/[id]` JS chunk contains "Generate Google Meet link", "Auto-create Drive folder" and the Hindi labels ("मीटिंग लिंक"). The signed-in end-to-end tap-to-generate round-trip (real Google OAuth) still needs a manual check by the owner on production.

---

## Phase 11 — Publisher content, trust, SEO & AdSense readiness — 2026-12-09

> Full audit: `INVITEO_AUDIT.md`. Handoff: `ADSENSE_READINESS_REPORT.md`. Deployed to production (owner-requested) — 2026-12-09.

- **New public routes**: `/about`, `/contact` (form → existing `POST /api/support/tickets` with contact-source validation + honeypot), `/privacy-policy` (bilingual privacy policy incl. Google advertising disclosures + third-party services), `/terms` (bilingual terms), `/cookie-policy` (bilingual cookie table + advertising disclosures). `/legal/privacy`, `/legal/terms`, `/legal/cookies` are now **308 permanent redirects** to the canonical routes (no duplicate content); `/legal/guidelines` stays.
- **Homepage extended** (below the preserved hero/gallery/journey showcase): ProductIntroduction, PlatformFeatures (`#features`), WhyInviteo, EventUseCases (`#use-cases`), ProductExamples (4 labelled fictional sample invitations on `EventPreview3D`), EventPlanningResources (4 evergreen resources + copy buttons + client-side checklist), CommunityProof (renders nothing — no verified metrics/testimonials), 20-question FAQ (`#faq`, copy in initial HTML, accessible disclosure), FinalCTA. The existing journey section is now the mandated `#how-it-works` (same visual language, mandated step copy, English + Hindi). Exactly one H1 preserved. Homepage split into a **server component** (metadata + WebApplication JSON-LD) + client `HomeShowcase`; marketing copy is server-rendered, interactive islands are client-only.
- **Navigation**: Navbar shows marketing links (Features / How It Works / Use Cases / About / Contact) on public pages only, lg+ (unit-tested `lib/publicNav.ts`); Footer is a four-column publisher footer on public pages and the compact legal row inside `/app`; smooth anchor scrolling gated on reduced motion; `scroll-mt-24` offsets.
- **SEO**: unique title/description/canonical/OG/Twitter per public page; new flat branded OG image (`public/images/og/inviteo-og.png`); sitemap lists 10 indexable routes (dropped `/login` and redirected legal URLs); robots allows the new public routes; canonical host verified `www.inviteo.me` (apex 308 → www).
- **Ads**: centralized `lib/ads.ts` policy (default off; eligible = `/`, `/about` only, with configured slots); `AdSenseLoader` injects the adsbygoogle script only on eligible paths (previously loaded site-wide incl. `/i/*`); verification meta + `ads.txt` preserved. Auto-ads URL exclusions and a Google-certified CMP are documented as operator requirements before any EEA ad serving.
- **Analytics**: privacy-safe `lib/analytics.ts` (Vercel `track`) fires `public_landing_view`, `create_event_clicked` (hero), `event_creation_started`, `event_created`, `invitation_link_copied` (invite + manage), `faq_opened`, `contact_submitted`. No PII, tokens, event names or message content.
- **Contact pipeline**: `/contact` validates client + server side (name/email required, message ≥20 chars, max lengths, honeypot); success shown only after the server persists the ticket; support API allowlist widened with `partnership | technical | other`. Email routing still needs an operator-configured provider (tickets persist to Firestore regardless). Published support address (owner decision 2026-12-09): **Saiankitpanda@gmail.com**.
- **Legal**: `LEGAL_CONFIG.effectiveDate` → `2026-12-09` (static); operator-approved values (2026-12-09): entity `inviteo`, grievance officer **Ved Purohit**, lawyer verification line **Advocate Ved Purohit, Purohit and Firm Associates** (shown on Terms + Privacy in English and Hindi); registration details available on request; env-overridable.
- **Verification**: `tsc --noEmit` **0 errors**; `npm run lint` **0 errors** (pre-existing warnings only); Vitest **102/102 across 21 files** (+11 new: `ads`, `publicNav`); `npm run build` clean (**41 routes** incl. 5 new pages + 3 redirects). Playwright `qa-verify.mjs` **31/31** (updated to the canonical routes) and new `scripts/verify-publisher-content.mjs` **ALL PASS** — zero horizontal overflow at 320/375/390/768/1024/1440, one H1, FAQ keyboard + initial-HTML, nav/footer variants per surface, footer links resolve, contact validation, ads script gating, unique metadata. Contact API validation paths verified via curl against the local dev server (no test tickets written to production). Screenshots in `apps/web/scripts/shots/after/` (gitignored).

---

## Homepage back to original; publisher content moved to About — 2026-12-10

- **Owner decision**: the homepage returns to the original product showcase only (hero, invitation gallery, three-step journey with `#how-it-works`). The publisher content sections now live on `/about`: "The Smartest Way to Invite People to Your Events", Features (`/about#features`), "More celebrating. Less coordinating.", Use Cases (`/about#use-cases`), Sample invitations, and "Event planning, the practical way".
- **Removed entirely** (owner decision): the 20-question homepage FAQ, the invitation-wording examples and copy buttons, the interactive event-preparation checklist, and the standalone final-CTA band (`FinalCTA`, `FrequentlyAskedQuestions`, `CopyWordingButton`, `PlanningChecklist` deleted; `faq_opened` analytics event removed; cookie policy no longer lists `inviteo_planning_checklist`).
- **Navigation**: the marketing links (Features / How It Works / Use Cases / About / Contact) are no longer in the top navbar — they live in the four-column footer (bottom). Footer hrefs updated for the moved sections (`/about#features`, `/about#use-cases`; How It Works stays `/#how-it-works`).
- **Contact page**: the removed `/#faq` link now points only at the Help Centre.
- **Verification**: `tsc` 0 · `lint` 0 · Vitest 125/125 · build clean; `verify-publisher-content.mjs` updated for the new placement (homepage = showcase only, sections on /about, no top-bar marketing links, footer keeps all five links).

---

## Auto Google Meet & Drive photo-folder generation — 2026-12-10

- **Owner request**: hosts can auto-add a Google Meet link and auto-create a shared Drive photo-upload folder from the event builder again.
- **How it works**: `lib/googleOAuth.ts` gains `requestGoogleScopedAccessToken(scope)` — a click-time GIS token-client consent for `calendar.events` / `drive.file` (silent first, consent fallback, token cached). Sign-in still asks Google only for basic scopes; the extended-scope consent appears only when the host taps **Generate Google Meet** (online events, Essentials) or **Generate upload link** (Decorations & photos). Links land directly in the field; the photo folder is created, shared "anyone with link can write" (link-only), and the album is switched on.
- **Note**: until the Google OAuth consent screen is verified/published (see `docs/GOOGLE_OAUTH_VERIFICATION.md`), Google may show its "hasn't verified this app" notice during that first consent.
- **Verified in browser (dev)**: both buttons render and trigger the Google consent popup (headless closed it with "Popup window closed"); Meet/Drive API helpers unchanged from the previously shipped implementation. Screenshots: `apps/web/scripts/shots/after/{meet,drive}-generate-button.png`.

---

## Accepted RSVPs on Events and Calendar — 2026-12-04
- Going or Maybe writes an attending record for that account. My Events lists it under Upcoming when the start time is still ahead, and the calendar marks the same day. A decline is removed from both.

## Envelope logo — 2026-12-04
- The lime envelope with the pink seal is the logo in the top bar, on invite headers, in the homepage phone notification, and in the browser icon. The older brand SVGs stay in the asset folders.

## Profile page, photo, and top bar — 2026-12-04
- The profile page heading is Profile. The emoji avatar picker, Appearance card, and Language card are gone from that page. A photo upload crops to a square and saves on the profile. Footer language and light/dark stay where they are.
- The signed-in top bar shows Settings and Sign out. My Events and the notification bell are gone from that bar. The bottom dock is unchanged.
- The envelope logo landed in the following section.

## Guest list, invite page, and RSVP on My Events — 2026-12-03
- Host guest list is two groups, Going and Maybe. Declined guests stay off that list. The Reminders tab is gone; the reminder form lives on Overview. The share block is titled Invite. Email is required, phone stays optional, and the grey invite URL, Preview & RSVP, and Track Responses list are gone.
- The public invite keeps the full card and drops the duplicate Event details, Location, Your host, About this event, and Guests columns. Get directions sits on the card under the address. The response form drops avatar and mood, adds a comment, and the separate comments block and event-room chat are gone. The page chrome uses paper, ink, lime, and electric pink.
- When the host hides the address until RSVP, the public invite and maps link stay hidden until the guest answers Going or Maybe. That answer also puts the event on their My Events upcoming list and on the calendar.

---

## Google unverified warning — 2026-12-03
- Sign-in asks Google only for name and email, and does not reuse an older Drive or Calendar grant.
- Creating an event no longer opens Google for Meet or Drive. Hosts paste those links. That is the screen that said “Google hasn’t verified this app”.

## Homepage steps grid and footer gap — 2026-12-02
- **Misaligned grid**: on wide screens the "Create → Share → Celebrate" steps started at the viewport edge while the heading was centred (80px apart at 1440px). `.steps { margin: 0 }` overrode the `margin-inline: auto` from `.bleed > *`; it is now `margin: 0 auto`, so heading and steps share the same left edge at every width.
- **Blank gap above the footer**: `<main>` kept `pb-32` and the footer `mt-16` below the full-bleed dark band (about 190px of paper colour). `AppChrome` now drops the bottom padding on `/` and passes `flush` to `Footer` (no top margin), so the footer starts where the band ends. Other pages are unchanged; the footer's own `pb-36` still clears the dock.
- **Verification**: measured at 1440, 1024, 390 and 320px (steps x equals heading x; footer top equals band bottom; no horizontal overflow); tsc, lint, Vitest and build green.

---

## Event room: real guests in the picker, chat polish — 2026-12-02
- **Picker bug**: the Random Guest & Team Picker on `/i/[token]` fell back to a hardcoded mock list (Alex, Priya, Kabir, Meera) because the panel was never given guest names. It now loads the event's guests who RSVP'd Going or Maybe from the new `GET /api/events/[eventId]/room/guests` (sign-in required, display names only, deduplicated, max 100). With fewer than 2 such guests the button is disabled and the panel says "Need at least 2 RSVP'd guests to shuffle teams." (Hindi included).
- **Chat**: the counter reads "1 message" / "N messages". The message input now spans the full width (the `Input` wrapper is `w-full`, so the old `flex-1` / `sm:w-36` classes never sized the field); the name field and Send button sit above and below it.
- **Verification**: browser check at 390px against the local emulator (real guests Kabir and Riya only, 1 message → 2 messages, 300px input) plus 1-guest and 0-guest empty states; tsc, lint, Vitest and build green.

---

## Hindi across the whole app — 2026-12-02
- **Why**: switching to Hindi only changed the nav, dock and a few dashboard strings. The homepage ("Create → Share → Celebrate"), create flow, event page, shared invite, themes, calendar, login and help pages stayed English.
- **How**: `useAppTheme()` now also returns `tr(en, hi)` and `dateLocale` (`hi-IN` / `en-IN`). Every page and component wraps its visible text, placeholders, `aria-label`s, errors and confirm/alert text in `tr(...)`, with the English left exactly as it was. Stored and API values (categories, RSVP statuses, theme ids) stay English; only the displayed label is translated.
- **New Hindi content**: `lib/themesHi.ts` (theme, category, font and effect names), Hindi variants in `lib/socialShowcase.ts` (homepage demo chat), Hindi FAQs on `/help`, full Hindi legal pages (`app/legal/*/…Content.tsx` client components keep the English `metadata` in each `page.tsx`), `localizeLegalConfig`, and `localizeMonthBadge` for the date badge on 3D cards.
- **Left in English on purpose**: the host's own event content, brand and product names (inviteo, Google, WhatsApp, Spotify), RSVP, API error text, sample-event copy, and the month/day badge on the full invite card (kept English for timezone safety).
- **Verification**: tsc 0 errors, lint 0 errors, Vitest green, build clean. A headless-Chrome scan with the locale set to Hindi on 16 routes plus the create flow, event page and shared invite found only data and brand names in Latin script.

---

## Notifications, profile save, and 3D cards — 2026-12-02
- **Bell dot**: the pink dot shows only while a notification is unseen. Opening the panel marks the current items as seen (per user, in `localStorage`, keyed by id and timestamp), so a new RSVP or update shows the dot again.
- **Profile**: Settings edits a local draft. Nothing is written until **Save profile** is pressed. `updateProfileData` now throws when the save fails.
- **3D cards**: `EventPreview3D` and the theme orbit card are tilted again with a painted pastel surface underneath. They no longer use `preserve-3d` or child `translateZ`, which were the cause of the missing backgrounds in Safari and Chrome. The shared-invite cover and title offset now use the same fixed height.
- **Deployed** — pushed to `master` for the production deploy at owner request.

## Create-flow previews, calendar, collaborators — 2026-12-01
- **3D surfaces**: Theme Studio cards and `EventPreview3D` keep their tilt and paint one solid pastel fill, with the pattern only on the top strip. White card outlines, `preserve-3d`, and child `translateZ` are gone so Safari and Chrome keep the background. The full invite on the create page is measured without a transform so a parent scale cannot hide it.
- **Calendar**: Days before today are struck through on `/app/calendar` and in the create-page date picker. A past start date cannot be published.
- **Collaborators**: Review & publish can add a co-host by a phone number checked with OTP (`checkOnly`, no sign-in token) or by email. Members are saved after the event is created.
- **Shared invite**: `/i/[token]` opens on “{name} sent you an invite” plus the 3D card. Open reveals the existing full invite and RSVP.
- **Deployed** — pushed to `master` with the notifications and profile work above.

---

## Pricing removed — inviteo is always free — 2026-12-01
- **Owner decision**: remove all pricing from the website. inviteo is free for hosts and guests — always. No paid plans, no paid-plan roadmap.
- **Removed**: `/pricing` page (`app/pricing/page.tsx` + `layout.tsx`), the navbar Pricing link (and its `Tag` icon import), the footer Pricing link, the Help Centre related-page link to `/pricing`, and `nav.pricing` from the English/Hindi dictionaries.
- **Messaging**: footer now reads "inviteo — Bring people together. Always free."; the Help Centre gains an "Is inviteo really free?" FAQ at the top of the hosts category.
- **QA scripts updated** to drop `/pricing` routes, screenshots and accordion checks: `audit-mobile.mjs`, `qa-verify.mjs`, `showcase-prod.mjs`, `screen-cycle.mjs`, `final-shots.mjs`, `which-page-418.mjs`.
- **Docs updated**: `INVITEO_MASTER.md` §5 (always-free rule), `PRD.md` (live-area table + R7 no longer a monetisation surface), `ROADMAP.md` R7, `ARCHITECTURE.md` §4.4, `DEVELOPMENT.md` §5.
- **Verification**: `tsc --noEmit` 0 errors (stale `.next/types/app/pricing` artifacts cleared); `npm run lint` 0 errors (pre-existing warnings only); Vitest **91/91 across 19 files**; `npm run build` clean — **33 routes**, `/pricing` gone from the route map.
- **Deployed to production (owner-requested)** — 2026-12-01.

---

## Phone-wide mobile polish & brand guide — 2026-12-01
- **Full-phone audit** (`scripts/audit-mobile.mjs`): automated 320px/390px checks across 11 routes for horizontal overflow, clipped elements, small touch targets and fixed-element collisions. Before: 22 issues — the navbar overflowed +5px on **every** 320px page; after: **zero horizontal overflow on every route at both widths** (remaining flags are intentional scrollable/absolute content: the pricing comparison table, theme filter pills, orbit cards, decorative orbs).
- **Navbar fit**: below 360px the navbar shows the icon-only brand with tighter gutters, so Home/My Events/Sign In all fit 320px screens.
- **44px touch targets**: `EventPreview3D` Preview actions, sample-page emoji wallpaper + details buttons, settings avatar emoji grid, footer language/mode controls and footer legal links (min 32px text-link hit areas) all upgraded.
- **Verification**: `tsc` 0 · `lint` 0 · Vitest 88/88 · build clean · QA 31/31 · timezone matrix clean · production QA 24/24 after deploy.
- **Brand guide**: new `docs/BRAND_GUIDE.md` — complete visual identity: brand rules, logo system, every color token with hex + usage + contrast notes, typography (15 loaded families, UI roles, 11 invitation fonts), shape/motion rules, full asset inventory mapped to components, 24-theme engine summary, and a build-a-screen checklist.

---

## Phase 10 — Trust pages, mobile notification & dock fixes — 2026-12-01
- **Mobile notification overlap (fixed)**: the bell dropdown was anchored `right-0` to the bell inside the navbar, so on 320–390px viewports it overflowed the left edge by 50–65px (measured pre-change). It is now a full-width panel pinned under the header on phones (`fixed inset-x-3 top-[4.25rem]`, `sm:` back to anchored `w-80`), with Escape-to-close, focus return, `aria-controls`/`aria-expanded`, a close button, and phone-style rows (app icon, text, event title, relative time, unread dot). Time parsing handles both ISO strings and Firestore `{_seconds}` objects.
- **Phone notification preview (new)**: the homepage demo phone now shows a realistic iOS-style push banner — inviteo icon, "Myra replied Going 🎉", event line — that slides in at the 7s mark of the showcase timeline and dismisses; reduced motion renders it statically and instantly. Timeline end extended 7800→10800ms (`lib/socialShowcase.ts`).
- **Homepage note overlap (fixed)**: the floating demo notes (lime/pink stickers) were absolutely stacked at fixed tops under 520px containers and could overlap each other and the phone. They now live in a `.notes` wrapper — absolute floats beside the phone on desktop (`display: contents`), a natural stacked column above the phone on narrow screens. Zero-overlap verified at 320/390.
- **Dock neon highlight (fixed)**: on production, tapping any dock item while signed out dropped users onto `/login` where the dock vanished entirely — the lime highlight appeared to "reset to Home". The dock now also renders on `/login` (with the Sign-in item highlighted), active matching is extracted into pure, unit-tested `lib/dockNav.ts` (normalises trailing slashes/query/hash, 12 new tests), and hydration can no longer flash a wrong active item (`mounted` gate). Kept hidden on `/i/*`, `/sample` and other pages.
- **Trust pages rebuilt** on a shared `LegalShell` + `LegalSection` system (paper/ink/lime design tokens, mobile jump-rail, sticky desktop table of contents, related-pages footer, support CTA, brand-only identity — no personal names anywhere):
  - `/help` — live FAQ search across 4 categories, working accordions (expand/collapse all), quick-action cards, 18 product-accurate FAQs, metadata via `layout.tsx`.
  - `/report` — reason chips, link validation, truthful-report confirmation, per-field errors, reference-ID success state, "what we do" and emergency rails.
  - `/support` — category cards, per-field validation, reference-ID success state, "what happens next" rail.
  - `/legal/privacy`, `/legal/terms`, `/legal/cookies`, `/legal/guidelines` — full industry-standard content (13/18/7/10 sections), a real cookie table matching the app's actual storage keys, India-first jurisdiction via configurable `LEGAL_CONFIG.jurisdiction`, honest "pending legal review" placeholders for entity details.
- **Pricing page (new)** `/pricing` — honest "Free today, fair tomorrow": Free plan (available now, ₹0), Pro & Teams cards clearly marked Coming soon with planned features, Free-vs-Pro comparison table, FAQ accordions, working CTAs. No invented prices. Linked from the top navbar (desktop) and the footer; the homepage itself stays free of pricing claims per the master spec.
- **i18n**: `nav.pricing` added to English and Hindi dictionaries.
- **Verification**: `tsc --noEmit` 0 errors; `npm run lint` 0 errors (pre-existing warnings only); Vitest **79/79 across 17 files** (12 new `dockNav` tests); `npm run build` clean (34 routes, incl. `/pricing`). Browser QA via `scripts/qa-verify.mjs`: **31/31 checks** — notification panel fits 320/390 with Escape close; dock highlight follows Home→Events→Home and survives the /login redirect; banner appears at 7s and under reduced motion; notes never overlap the phone; zero horizontal overflow on all 8 new/rebuilt pages at 390px and 1440px; help search + accordions and pricing accordions work. Screenshots in `apps/web/scripts/shots/after/` (gitignored).
- **Known limitation**: the signed-out `/login` dock state cannot be exercised in a local browser (developer environments auto-sign-in by design, `login/page.tsx` L146–148); that path is covered by unit tests and was the measured production failure mode.
- **Deployed to production (owner-approved)** — 2026-12-01: pushed to `master` → Vercel production → https://www.inviteo.me/. Post-deploy QA: 24/24 production checks passed (`scripts/showcase-prod.mjs`), including the signed-out dock fix, live phone notification banner, all new pages at 390/1440 with zero overflow, working help search + accordions.
- **Post-deploy fix — hydration crash (#418)**: production prerender (UTC container) rendered the dinner-card date badge as "Dec 20" while browsers east of UTC+4 (all of India) computed "Dec 21" via local-timezone `getDate()`/`toLocaleString`, crashing React hydration on `/`. Fixed with `lib/dates.ts` (explicit IANA-zone formatting: `badgeMonth`/`badgeDay`/`formatEventWhen`/`clientTimeZone`), applied to `EventPreview3D` (new `timeZone` prop; builder passes the host's zone, `/sample` + `/i/[token]` pass event zones) and `InviteCardRenderer`. 9 new unit tests (88/88 total); verified clean in Kolkata/Dubai/UTC/New_York browsers locally and against production. Redeployed — production homepage now hydrates cleanly in every timezone.
- **Not deployed before owner approval** — both production pushes were owner-requested.

---

## Phase 9 — Premium 3D invitation experience redesign — 2026-11-29
- **What**: Redesigned the *experience around* the existing 3D invitation on `/i/[token]` — the card itself is untouched (same shared `InviteCardRenderer`, same Uiverse components, same theme engine).
- **Journey**: open link → original 3D card centred on a minimal hero (Inviteo logo + share only) → tap/click → the *same* card expands in place via a FLIP transition (380ms, `lib/flip.ts`) → naturally scrollable event page → RSVP → confirmation. No modal, no route change, no duplicate card.
- **Reused components**: `InviteCardRenderer` (unchanged renderer; only hover-timing refined: 180ms in / 450ms gentle return), `DirectionalRsvp` (GreyD097 Uiverse switch, preserved), `EmojiWallpaper`, `EventRoomPanel`, `Input`. Host controls (Manage) appear contextually only.
- **Removed from the public guest page**: duplicate "Premium Hero Card" (second invitation render), Preview-Invite-Look modal, text-size controls, marketing nav — the global `Navbar`/`Footer` are now suppressed on `/i/*` via `AppChrome` (GlassDock already self-hid). Sample/creator flows untouched.
- **New**: theme-derived page surroundings (canvas/surface/text/accent tokens from the event's theme config), Sections A–F (info, location, host, about, guests, actions), persistent mobile RSVP bar (`InviteRsvpBar`, safe-area aware, never preselects Going), invitation-shaped loading skeleton (`InvitationSkeleton`), themed lock/error/sign-in states with retry, toast + screen-reader status announcements, keyboard-accessible expansion (Enter/Space, `aria-expanded`), `prefers-reduced-motion` respected everywhere.
- **Preserved**: existing invitation IDs/URLs, RSVP API + optimistic counts, auth gate (documented conflict — see below), password lock, reveal-address rules, playlist suggestion, photo album upload, comments, event room, QR entry pass, confetti.
- **Documented conflicts** (kept existing behaviour per spec §27): (1) guests must Firebase-sign-in before previewing — an existing product decision so accounts appear in the Firebase console; the prompt's "no auth to view" would require a product decision reversal. (2) The API strips `hostEmail` server-side, so the public Contact-host action renders only if the backend ever exposes it.
- **Tests**: new `tests/inviteExperience.test.tsx` (FLIP math, skeleton, RSVP bar states) — 9 tests; full suite 49/49 passing. `tsc --noEmit` 0 errors; `npm run lint` clean (pre-existing warnings only); `npm run build` clean (33 routes incl. `/i/[token]` 31.4 kB).
- **Screenshots**: dev-only `scripts/invite-screenshots.mjs` (mobile 390 + desktop 1440: collapsed → expanded → RSVP → collapse, plus `/sample` regression). Run with `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true` and a `.inviteo-local` preview record; no production data or RSVP writes are involved.
- **Not deployed** — owner review requested before production.

---

## Phase Overview

| Phase | Name | Status | Summary |
|---|---|---|---|
| **Phase 1** | Repository audit and documentation | ✅ **COMPLETED** | Audited existing Next.js 15 + Firebase codebase; created/updated all 9 `docs/*.md` files and root `AGENTS.md`. |
| **Phase 10** | Trust pages, mobile notification & dock fixes | ✅ **COMPLETED** | Fixed mobile notification overflow + phone-style notif preview on the homepage phone; dock neon highlight now persists (visible on `/login`, pure tested `dockNav`); rebuilt Help/Report/Support/Privacy/Terms/Cookies/Guidelines on a shared legal shell; new honest `/pricing` page. |
| **Phase 2** | Design system and core event builder | ✅ **COMPLETED** | 20-theme engine (`themes.ts`), 6 fonts, 6 background effects, random theme generator, `ImageCropperModal`, shared `InviteCardRenderer`, and looping reduced-motion-safe `HomeDemoAnimation`. |
| **Phase 3** | Database, authentication and event APIs | ✅ **COMPLETED** | Scrypt password hashing & HMAC unlock cookies (`password.ts`), `/api/invitations/[token]/unlock`, `rateLimit.ts`, custom questionnaires, and registry links. |
| **Phase 4** | Invitations and guest RSVP flow | ✅ **COMPLETED** | Password unlock gate, shared Theme Engine hero, emoji RSVP mood reactions, custom questionnaire inputs, `.ics` + Google Calendar quick-add. |
| **Phase 5** | Dashboard, privacy, support and legal routes | ✅ **COMPLETED** | Configurable `legalConfig.ts`, `/legal/terms`, `/legal/privacy`, `/legal/cookies`, `/legal/guidelines`, `/help`, `/support`, `/report`, `/account/delete`, `/admin`, and persisted `/api/support/tickets` + `/api/users/delete-account` + `/api/admin/overview`. |
| **Phase 6** | AI, cards, reminders and date polls | ✅ **COMPLETED** | Provider-independent AI service (`lib/ai/service.ts`), `POST /api/ai/suggest`, async `POST /api/ai/poster` job queue, AI Studio Assistant in `/app/events/new` (never auto-publishes), and `/app/cards` Greeting Cards Studio. |
| **Phase 7** | Social rooms, random picker and mutual matching | ✅ **COMPLETED** | Event Room chat, reactions, report/block & host moderation (`/api/events/[eventId]/room`), Random Guest & Team Picker (`EventRoomPanel.tsx`), and adult-only 18+ opt-in mutual Crush & Roses (`/api/events/[eventId]/crush`). |
| **Phase 8** | Security, accessibility and performance testing | ✅ **COMPLETED** | `tsc --noEmit`, `eslint`, `vitest` (15/15 unit tests passing across `validation.test.ts` + `inviteo2.test.ts`), and `next build` (29 routes compiled cleanly). |

---

## Phase 9 — Premium 3D invitation experience redesign — 2026-11-29
- **What**: Redesigned the *experience around* the existing 3D invitation on `/i/[token]` — the card itself is reused unchanged (shared `InviteCardRenderer`, same Uiverse components, same theme engine).
- **Journey**: open link → original 3D card centred on a minimal hero (Inviteo logo + share only) → tap/click → the *same* card expands in place via a FLIP transition (380ms, `lib/flip.ts`) → naturally scrollable event page → RSVP → confirmation. No modal, no route change, no duplicate card.
- **Reused components**: `InviteCardRenderer` (only hover-timing refined: 180ms in / 450ms gentle return), `DirectionalRsvp` (GreyD097 Uiverse switch, preserved), `EmojiWallpaper`, `EventRoomPanel`, `Input`. Host controls (Manage) appear contextually only.
- **Removed from the public guest page**: duplicate "Premium Hero Card" (second invitation render), Preview-Invite-Look modal, text-size controls, marketing nav — the global `Navbar`/`Footer` are suppressed on `/i/*` via `AppChrome` (GlassDock already self-hid). Sample/creator flows untouched.
- **New**: theme-derived page surroundings (canvas/surface/text/accent tokens from the event's theme config), Sections A–F (info, location, host, about, guests, actions), persistent mobile RSVP bar (`InviteRsvpBar`, safe-area aware, never preselects Going), invitation-shaped loading skeleton (`InvitationSkeleton`), themed lock/error/sign-in states with retry, toast + screen-reader status announcements, keyboard-accessible expansion (Enter/Space, `aria-expanded`), `prefers-reduced-motion` respected everywhere.
- **Preserved**: existing invitation IDs/URLs, RSVP API + optimistic counts, auth gate (documented conflict — see below), password lock, reveal-address rules, playlist suggestion, photo album upload, comments, event room, QR entry pass, confetti.
- **Documented conflicts** (kept existing behaviour per spec §27): (1) guests must Firebase-sign-in before previewing — an existing product decision so accounts appear in the Firebase console; relaxing it needs a product decision. (2) The API strips `hostEmail` server-side, so the public Contact-host action renders only if the backend ever exposes it.
- **Tests**: new `tests/inviteExperience.test.tsx` (FLIP math, skeleton, RSVP bar states) — 9 tests; full suite 56/56 passing across 13 files. `tsc --noEmit` 0 errors; `npm run lint` clean (pre-existing warnings only); `npm run build` clean (33 routes incl. `/i/[token]`).
- **Browser verification**: `scripts/invite-verify.mjs` — 44/44 layout checks across 320/390/1440 (single card node before/after expansion, expansion widens the card, details reachable by scroll, bottom RSVP bar pinned + hidden on desktop, two-column desktop layout, centred hero restored on collapse, zero horizontal overflow, `/sample` regression). `scripts/invite-screenshots.mjs` captures the full journey in `apps/web/scripts/shots/` (gitignored). Both run against `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true` + a `.inviteo-local` preview record; no production writes.
- **Known limitation**: end-to-end RSVP submission was not exercised in this environment — `submitRSVP` requires real Firestore (no local-store fallback) and the local service account cannot reach Firestore here. The RSVP path is unchanged production code; UI states are unit-tested. Owner to verify RSVP persistence locally/in preview.
- **Not deployed** — owner review requested before production.

---

## Final Verification Results (Post-V4)
- `npx tsc --noEmit --project apps/web/tsconfig.json`: **Passed (0 errors)**
- `npm run lint`: **Passed (0 errors; pre-existing warnings only)**
- `npx vitest run --config apps/web/vitest.config.ts apps/web/tests/validation.test.ts apps/web/tests/inviteo2.test.ts apps/web/tests/rsvp.test.tsx`: **Passed (18/18 tests across 3 files)**
- `npm run build`: **Passed (33 static/dynamic routes compiled cleanly)**
- **V4 Compact 3D Cards & Multi-Viewport Playwright QA (`320px`, `390px`, `768px`, `1440px`)**: `0px` horizontal overflow and zero runtime JS errors across `/dev/gallery`, `/`, and `/app/events/new`.

> **Note**: Browser was not launched per owner instruction ("I will say open then do else do not"). Live Firestore integration tests (`integration.test.ts`) require starting the Firebase Emulator Suite (`npm run emulators`).

## All invite cards unified on the shared 3D treatment — 2026-11-29
- `InviteCardRenderer` — the shared card behind the public invite (`/i/[token]`), `/sample` (inline + details modal), `/app/cards` greeting studio, and the editor live preview — now uses the same 3D language as `EventPreview3D`: 1000px perspective, resting `rotateY(-9deg) rotateX(5deg)`, layered `translateZ` depth (cover 12px → content card 22px → corner badges 30px), and a `rotate3d` hover flip (30deg on compact cards, 18deg full-size). Corner pills moved out of the cover's clipping context so they float at full depth; the dropped card outline (owner direction) stays dropped.
- Every invite card in the app is now the shared 3D treatment; theme colors, fonts, background effects, covers, stickers and children (RSVP, Manage, ICS) are unchanged. Reduced-motion fallback and ≤640px tilt containment preserved.
- Verification: `npx tsc --noEmit` **0 errors**, `npm run lint` **0 errors** (pre-existing warnings only), Vitest **18/18**, `npm run build` **33 routes compiled cleanly**. Pushed to `master`; Vercel production deploy: https://www.inviteo.me/.

## Homepage feature-card refinement — 2026-11-26
- Scope: the lower three homepage feature cards now reuse EventPreview3D via an optional featureStep variant. The four curated previews and other component behavior are unchanged.
- Full marketing descriptions, step badges, existing real routes, responsive layout and 44px feature CTA targets; no asset or backend changes.
- Verification: source-level checks and route inspection performed. Full lint/typecheck/Vitest/build and browser viewport screenshots remain unverified: authenticated Git clone was unavailable in this environment, so project dependencies could not be installed or run. Do not treat earlier V4 results as verification of this change. No deployment requested.

## Homepage natural conversation and 3D invitation attachment — 2026-11-26
- Refined HomeDemoAnimation and added scoped CSS module. Reuses EventPreview3D; existing lower 3D feature-card change preserved. Demo copy and activity clearly illustrative, links to known sample route only. No API/auth/asset changes.
- Source-level verification of rendering paths, timers and route; full lint/typecheck/Vitest/build and actual browser screenshots remain pending (no authenticated local checkout or installed project dependencies). No deployment.

## Transparent edge conversation — 2026-11-26
- Replaced enclosed HomeDemoAnimation panel with transparent responsive grid surrounding the same shared 3D invitation; added three natural scenes and scroll/visibility pause logic. Docs updated; no changes to backend or other components.
- Source-level review only. Full lint/typecheck/Vitest/build and viewport/browser verification pending authenticated local checkout and dependencies. No deployment.

## Platform feature polish — 2026-11-26
- Homepage: Apple iMessage-style vertical chat demo (add person → send invite link with 3D card), removed “20+ Themes” marketing, added under-3-minutes create cue, theme cards use cover images.
- Event builder: regrouped details/guide fields, visual font + animated effect pickers, custom cover drives live 3D preview; removed duplicate Theme Studio block.
- Host tools: edit guest details from contacts, co-host invite-via-link, multi-channel reminders (email + web notification + push) with Google Calendar quick-add, guest comments on host Space tab, cross-platform share actions.
- Invite cards: motion-safe moving aurora/orbs/starfield/shimmer effects.
- Verification: `tsc --noEmit`, `npm run lint` (pre-existing warnings only), Vitest 18/18, `npm run build`.

## Mobile 3D, Google auth, cache & RAM — 2026-11-27
- EventPreview3D: stronger phone-visible tilt + coarse-pointer idle float (3D no longer hover-only).
- Auth: Google is primary login CTA; mobile uses `signInWithRedirect`; popup blocked falls back to redirect; profile/notifications session cache.
- Navbar: emoji 🚪 sign-out confirmation dialog; Sign in deep-links `/login?google=1`; lighter navbar blur on phones; slower notif poll on coarse pointers.
- GlassDock Profile becomes Sign in (Google) when logged out.
- Cache headers for `/assets` + `/_next/static`; optional `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` for Search Console.
- Mobile CSS: disable heavy backdrop-blur under 768px to reduce RAM/GPU.
- Google OAuth trust: `docs/GOOGLE_OAUTH_VERIFICATION.md` — brand consent screen as inviteo, publish to Production, optional custom auth domain so sign-up does not surface the owner’s personal developer identity / “unsafe” interstitial.
- Google sign-in reliability (2026-11-27): COOP `same-origin-allow-popups`; Auth init with `browserPopupRedirectResolver` + indexedDB persistence; popup first (iOS/in-app → redirect); no false “did not finish” on cancel; login shows **Signed in with Google / Google account verified for inviteo**.
- Google “unsafe / unverified” signup: app requests only default non-sensitive scopes; login links Privacy/Terms; owner must **Publish OAuth consent as inviteo (Production)** — see `docs/GOOGLE_OAUTH_VERIFICATION.md` (project `inviteo-2411`, production host `https://www.inviteo.me`).
- Google signup redirect repair: `/__/auth` proxy kept for future custom authDomain; login uses registered `inviteo-2411.firebaseapp.com` authDomain (avoids redirect_uri_mismatch); basic scopes only; Drive/Calendar OAuth popup-only.
- Safari, Firefox, and iPhone Google signup: those browsers open Google Identity Services on `www.inviteo.me` (“continue to inviteo.me”) and finish with `signInWithCredential`. They no longer sit on “Opening Google…” while Google shows `inviteo-2411.firebaseapp.com`. Chrome still uses the Firebase popup. `www.inviteo.me/__/auth/handler` is not an authorized redirect URI, so authDomain stays on the Firebase host.
- Signup return: Safari, Firefox, and iPhone use the Google “Sign in to inviteo.me” card (ID token). The session is stored in localStorage on www.inviteo.me. If Firebase rejects the token, `/api/auth/google` verifies it and returns a custom token. A signed-in account leaves `/login` for the app instead of showing the signup form again.
- Signup bounce: the app waits while Firebase already has a user, then loads `/app` from that saved session. A Google attempt that comes back signed out shows an error on the signup screen.

## Autofill / effects / publish fixes — 2026-11-26
- Autofill: single active suggestion field (no stacked duplicate dropdowns), deduped results, mousedown-safe selection.
- Effects: particles render across the full Cover Studio stage (not cover-only).
- Save/Preview/Publish: Firestore emulator timeout + local `.inviteo-local` store fallback so create/publish/invite preview work without Java emulators; Preview invite opens `/i/[token]`.
- Invitation GET skips hanging Firestore host/reminder lookups for local-store events.

## Guest list / contacts / Drive / Google auth — 2026-11-26
- Guest List tab: empty state, inline add form, **Import from contacts** (Contacts Picker), Google Drive album card.
- Guests / events APIs: Firestore timeout + local-store CRUD so guest list works without emulators.
- Login: **Sign up with Google** label in signup mode; Google popup already wired.
- Verification: `tsc --noEmit` passed.

## Vercel invitation fix — 2026-11-26
- Stop writing `.inviteo-local` under `/var/task` (read-only on Vercel); memory-only if ever needed; local store **off** on Vercel.
- Admin SDK never uses Firestore emulator on serverless; invitation create/get use real Firestore with longer cold-start timeout.
- Drive: **Generate upload link** creates a shared Drive folder guests can upload into.

## Signup + auto Drive — 2026-11-26
- Login: Google signup primary; clearer auth errors; popup→redirect fallback.
- Google signup requests Drive scope and auto-creates a shared photo folder (`defaultDriveAlbumUrl` on user profile).
- Create event prefills Drive album from that profile default.

## My Events stability + calendar — 2026-11-27
- Events list no longer clears on auth race / Firestore timeout; session cache + partial responses.
- Shared `useMyEvents` for dashboard + calendar; calendar marks event days with titles.
- Default dashboard tab **All** so drafts/new creates stay visible.

## Auth gates for host publish + guest preview — 2026-11-27
- Host workspace (`/app/**`) wrapped in `RequireAuth`; create/publish API rejects demo callers on Vercel.
- Guests must Firebase-sign-in before previewing `/i/[token]` (login `?next=` returns them to the invite).
- RSVP + contribute APIs require `verifyCaller` and store `userId` / `createdByUid` so Auth users + Firestore `users` / `events` / `guests` show in Firebase Console.
- Guest invite UI can suggest Spotify playlists when the host left music editable; host phone/email stay stripped from public projection.

## Auto Google Meet links — 2026-11-27
- `lib/googleMeet.ts` creates a Calendar event with Hangouts Meet via OAuth `calendar.events` scope.
- Create + manage: **Generate Google Meet** button; publishing an online event with an empty link auto-creates Meet.
- Google signup/Drive consent also requests Calendar so Meet can reuse granted scopes when possible.

## Theme Spotify + Vercel build fix — 2026-11-27
- Spotify recommendations are theme-aware (`themeId` + theme mood + category); **Auto-generate from theme** + auto-apply on publish when empty.
- `/login` wrapped in `Suspense` for `useSearchParams` so Next.js production build (Vercel) succeeds.
- Hosts still must sign in to publish; guests must sign in to preview; Drive/Meet auto-generate remain on publish.

## Theme Studio orbit — 2026-11-28
- `/app/templates` shows 10 occasion themes as invitation miniatures on a pausing orbit. Filters, Preview (`/sample?theme=`) and Use Theme (`/app/events/new?template=` or the builder `onSelectTheme`) stay in place.
- The other 10 theme records stay in the engine. Every theme colour now comes from the Experimental Pop palette.
- Reduced motion keeps the arc still and moves it with the arrows. Narrow screens use a smaller ring and hide the back cards.
- The ring parks under the top bar when the page scrolls, so the invitations no longer cover the logo or Sign Out. The studio bands run the full width of the page.
- Filters are All, Celebration, Meal, Cultural, Nightlife, Outdoor, Minimal and Night-in. Celebration holds Birthday Party, Welcome Home Party and Christmas Party, and those three also appear in All. Sleepover and game night are night-in. Supper and brunch are meals.
- Create keeps the tilted guest card, with its cover and hue. The small 3D card above it is gone. A predefined theme is optional to change. Font samples all read "event".
- Create an event opens as Quick invite or Full setup. Acid lime is the primary accent (selected controls, progress, Done, Publish). Electric pink stays secondary (links, errors, and a theme's own RSVP colour).
- The live card opens as the Sleepover cover with the Poster heading. Date, venue and description stay in Nunito. Description is on both Quick and Full.
- Theme is Custom or Predefined. Custom opens with pastel accent colours, a palette and a hex field, then Gradient or Solid, the heading font, background effect and a photo. Predefined locks those to the chosen theme. The card does not print the theme name. Effects on the cover are Stars, Glow, Gingham, Stripes, paper confetti, hearts and balloons.
- Publishing creates a shared Google Drive folder and a Google Meet link when those fields are empty. Choosing a place fills the Google location, address and Maps link. In-person invites keep the venue and also show the meeting link.
- Developer preview and local runs sign in as a developer host without Google signup, and those sessions can create, publish and RSVP. inviteo.me and Vercel production still require a real account.
- Create and edit use a built-in date and time picker (one month, 15-minute steps, no date library) and a Generate Meet link button. The button asks Google Calendar for a real `meet.google.com` URL and shows that URL. The day grid is mounted only while the picker is open.

## One-time Google OAuth + Manage + faster redirects — 2026-11-27
- Shared `lib/googleOAuth.ts`: Drive+Calendar scopes once; session token cache; no forced `consent`/`select_account` on every generate.
- Login redirects with `router.replace` immediately; Drive album creation runs in background after sign-in.
- Invite page shows **Manage** for hosts/co-hosts (`canManage` from auth); opens `/app/events/[id]?edit=1` with edit form open.
- Manage page loads event first (then extras) for lower-RAM devices.
- OAuth branding / hide personal email: see `docs/GOOGLE_OAUTH_TRUST.md` (Cloud Console consent screen).

## End-to-end fix pass — 2026-11-28
- Demo sessions survive reload. Firebase `onAuthStateChanged(null)` no longer clears a local emulator session.
- Demo login returns to `?next=` (the invitation), not always `/app`.
- `verifyCaller` fails closed: emulator demo tokens require a known uid (`demo-host-1`, `demo-guest-1`, or `phone_` + digits). A missing token is not a host. Event lists and creates use the caller uid only. Notifications require the caller. Admin is the verified Firebase email `saiankitpanda21@gmail.com`, plus any addresses in `INVITEO_ADMIN_EMAILS`. Demo mode is not an admin grant.
- Reminder “Send now” uses `POST { action: "deliver_now", jobId }` and shows success or the error.
- Local drafts appear on My Events (All and Drafts). The invite hero refreshes its attending count and names Going or Maybe. New events store the theme name instead of the Birthday default. Delete draft removes a saved draft from this device, on the create screen and on My Events.
- Drive, Meet, and Calendar share one Google permission. A saved token is reused, then Google is asked silently, and a consent window opens only when Google requires it. Publishing an in-person invite does not ask for Meet. Add to Google Calendar and the .ics file do not require another inviteo sign-in. Signing out clears that Google connection.
- Publish lists the missing essentials. Hindi covers the dashboard, settings, and dock, and `<html lang>` follows the locale. Appearance is one control. The dock follows light/dark, keeps 44px targets, and no longer clips Calendar. Sponsored placeholders stay hidden until an ad client exists. Pending guests are not offered co-host. Support asks for a name. Reports can be filed again.

## Remaining host, guest, and account flows — 2026-11-28
- Poll votes use `POST { action: "vote", optionIds }` and return the updated poll.
- The host photo album upload is on the event space. Guest search filters the guest table. Archived and cancelled events use their own badges, and Cancel event sets `cancelled` on the public invite.
- A hidden address stays hidden after Not Going. The entry QR shows for Going. The attending line uses total headcount, including plus-ones.
- Phone OTP shows the server message beside the form. On the local emulator, with no SMS provider, the code is `123456`. A correct code signs the phone in with a Firebase custom token, so later API calls use a real ID token. Production SMS still needs `MSG91_AUTH_KEY` and `MSG91_TEMPLATE_ID`.
- Online events can Generate Google Meet from the signed-in Google account. The sample page selects the requested theme. The invite text-size row wraps, and the calendar link sits under its card.

## Google Search Console verification token — 2026-11-28
- Production HTML now always emits the full Search Console token `ZNm_nHBZSkquCi20E9iP8qFZELDGvSKCDo1cdd7oLJU`.
- A truncated Vercel env value can no longer override it. DNS TXT for a Domain property is the same string with the `google-site-verification=` prefix.

## Phone pass — 2026-12-03
- Theme Studio on a phone keeps the ring still and shows a full-width Use button for the card in front. The in-card Use chips no longer sit invisible under a fingertip.
- The My Events search field, footer links, help jumps, sample emoji add, and the full-setup switch are 44px touch targets.
- A focused field scrolls clear of the bottom dock. Dock labels stay on one line. Calendar and date days use the full phone width.

## Phone event cards — 2026-12-03
- My Events on a phone shows one full-width card at a time, with the title, place, and Manage button readable above the dock. Filters stay on one scrolling row so the first card starts higher.

## Phone create preview — 2026-12-03
- On a phone, the create page no longer pins a short two-column preview. 3D invite and Full invite are separate full-width views, and the page scrolls in one layer.
- Larger full invite covers the screen with the close button fixed above the card, and the card scrolls underneath it.
- Desktop still shows both previews; each card is laid out at a readable width and scaled as a whole, so words are not broken one letter per line.

## Event time zone, preview modal, announcements and polls on the invite — 2026-12-02
- Editing an event no longer resets its time zone, theme, category, capacity, plus-ones or visibility. `updateEventSchema` is an explicit all-optional object with no defaults (Zod 4 applied `.default()` values through `.partial()`), and `mergeEventUpdate` deep-merges `location` and `rsvpSettings`.
- The create preview and the host edit form send the browser's IANA time zone. The invite page uses the stored zone; events saved earlier as `UTC` are shown in the viewer's zone because the original zone cannot be recovered.
- The full-invite preview modal clears the sticky header, so Close Preview is no longer clipped.
- Custom decoration input accepts emoji only (`lib/emojiToken.ts`), on create, on PATCH, and when rendering saved events, so text such as "abc" no longer repeats over the cover.
- Host announcements and polls now show on `/i/[token]` (new `GET`/`POST /api/invitations/[token]/updates`; honours the password unlock). Signed-in guests vote once per option set; results appear after voting or when a poll is closed.
- Event announcement and poll routes now require a co-host or owner for GET, create and delete, and take the author or voter from the verified caller.

## Modals, sample page, owner row and landing polish — 2026-12-03
- Event Details (sample), Full invitation preview (create) and the cover cropper now sit at `z-[110]`, above the sticky header (`z-[80]`). The card scrolls inside the dialog with the close button pinned, and Escape closes all three (`lib/hooks/useEscapeKey.ts`).
- Custom emoji input validates with `Intl.Segmenter` (`lib/emojiToken.ts`): every grapheme must be an emoji, so "abc" is rejected with an inline message on `/sample` and on create. Pasting several emoji adds each one.
- The four sample invites have their own dates (Dec 19, Dec 26, Jan 9, Jan 16 IST); the 1:00 AM / Dec 13 placeholder is gone and the calendar link matches the card.
- Guide pills choose dark or white ink by WCAG contrast against the pill colour (`lib/contrast.ts`). The sample details modal no longer repeats the same guide list under the pills.
- Owner row under Co-hosts shows the owner's name, email and phone: `GET /members` fills them from the Firebase account (or the signed-in owner) when the stored member has none.
- Invite & Share tab uses the full content width. Theme orbit "Use" links show on the front and hovered card and are only clickable there, so a neighbouring card's Preview no longer steals the click.
- Home "A few ways an invite can look" band follows dark mode.

## Invite card text takes its colour from the theme palette — 2026-12-03
- `cardPalette` (`lib/contrast.ts`) picks the title, host line, icons and guide chips from each theme's own primary and badge colours, and only uses a vivid accent when it already clears its contrast floor (3:1 for the large title, 4.5:1 for small text).
- Dark nightlife and sunset cards no longer set the title in off-white: Midnight Disco is hot pink with a lime host line and lime-on-olive chips; Rooftop Sunset is coral throughout. Light cards whose accent is neon on white (lime, mint) keep ink text, with the accent shown as a soft tinted chip.
- Checked against all 23 themes. Guide chips are a 16% tint of the badge colour, not a solid highlighter, and the chip text is never the unreadable white-on-lime combination.

## 3D preview colours readable in day and dark — 2026-12-03
- `previewCardColors` keeps the small 3D preview a light card with ink that clears 4.5:1, so the same card can be read on a day page and a dark page.
- A near-black theme accent was turning the preview gray with cream text (the Sangeet card). That preview now uses the theme badge colour, peach for Ivory & Ink, with dark text.
- Home, sample, create, host manage, the guest invite, My Events and Calendar pass the theme badge through.

## Theme cards use the 3D preview shape — 2026-12-03
- Theme cards draw the same cover effect as the create-invite preview: sparkle rings, glow, gingham, stripes, confetti, hearts, and balloons. The footer keeps the Light/Dark control and no longer has a separate Day / After Hours button.
- Preview on a theme card opens that theme in Create with its colour, font, and background effect. Invite text is black. The themes-page card, the create-page 3D preview, and the full invite use that same pastel, effect, and display font. The date badge stays above the cover effect.
- Each theme has its own colour and one of the cover effects (stars, glow, gingham, stripes, confetti, hearts, balloons). Choosing that theme, or pressing Preview, shows the same effect and colour in Create.
- My Events shows every draft, upcoming, past, and archived invite as the same 3D preview used on Create, with that invite's colour, effect, font, date, and guest count. The draft notice is a charcoal row with that preview. Navigation stays the bottom dock on every page.
- Create offers the same 13 themes as Theme Studio. Create, Calendar, Profile, and My Events use the Theme Studio heading.
- A published event's Overview holds the RSVP counts and the invite link. The guest list shows Going and Maybe, with each guest's preferences behind a button. Comments, announcements, polls, music, photos, and reminders each open as their own panel.
- The top bar is that same pastel with a white pattern from the invite background effects (stripes, gingham, confetti, hearts, balloons, orbs, aurora, grain, starfield, shimmer). `none` uses the stripe pattern.
- Home, sample, create, host manage, the guest invite, My Events and Calendar pass the theme effect through. Cover photos no longer replace the solid preview colour.
