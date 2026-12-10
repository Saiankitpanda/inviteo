# Execution Progress & Milestone Ledger

> **Frozen historical ledger.** This document records the original M1–M6
> execution (Stages 1–7 below). Current work lives in
> [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md) (Phases 1–10, shipped
> and deployed). For what to build next, see
> [ROADMAP.md](./ROADMAP.md), [PRD.md](./PRD.md) §0/§4 and
> [INVITEO_MASTER.md](../INVITEO_MASTER.md) §6.

## In progress: Auto Google Meet + Auto Drive folder on the event manage page (owner-directed: "auto add gmeet link and drive link at the online meet and photos")

### Proposed changes
- EDIT `apps/web/components/MeetLinkField.tsx` — add a **Generate Google Meet link** button (click-time Calendar consent via `requestGoogleScopedAccessToken`, same pattern as the create page). The component already receives `title`/`startAt` for this.
- EDIT `apps/web/app/app/events/[id]/page.tsx`:
  - Overview tab: new **Meeting link** card shown for online events (paste field + Generate Google Meet + Save link → `PATCH location.onlineUrl`).
  - Event Space → Photos → "Google Drive Shared Album" card: new **Auto-create Drive folder** button (click-time Drive consent → creates shared "{title} — Photos" folder, fills the box and saves immediately via the existing `driveAlbumUrl` PATCH).
  - Refactor `handleSaveDriveAlbum` into a reusable `persistDriveAlbum(url)` helper; add busy/note states; update the on-demand help steps to mention the auto button (EN + HI).
- No backend changes: `PATCH /api/events/[eventId]` already accepts `location.onlineUrl` and `driveAlbumUrl`; `updateEventSchema` deep-merges `location`.

### Result — ✅ DONE (2026-12-10)
- `npx tsc --noEmit --project apps/web/tsconfig.json` → **0 errors**; `npm run lint` → **0 errors** (pre-existing warnings only); `npx vitest run --config apps/web/vitest.config.ts` → **125/125**; `npm run build` → **clean, 61 routes**.
- Note: two earlier `npm run build` attempts failed with `PageNotFoundError: Cannot find module for page` because a `next dev` server from a concurrent session shared the same `.next` directory; the build passed after that server stopped (verified in the main tree and in an isolated copy).
- Browser check against a local dev server (`scripts/shots-manage-links.mjs`): published an online demo event via `POST /api/events`, then verified both sections render on `/app/events/[id]` at 1280px and 390px — "Meeting link" card (Generate Google Meet link + Save link) and "Google Drive Shared Album" card (Auto-create Drive folder). Screenshots in `apps/web/scripts/shots/after/manage-*.png` (gitignored). No Google API calls were exercised (headless run); the generate handlers reuse the production create-page path.

## Status Overview
All stages (Foundation, Authentication, Event Creation, Invitations & RSVP, Event Dashboard, Event Space & Collaboration, Reminders & Notifications) are implemented, backed by genuine live Firebase Emulators (Firestore, Auth, Storage) and verified with automated test suites and browser screenshots.

| Stage | Focus Area | Status | Evidence |
|---|---|---|---|
| Stage 1 | Foundation & Project Setup | ✅ COMPLETED | Configured Next.js 15, Tailwind, `@inviteo/domain`, `@inviteo/i18n`, tokens. |
| Stage 2 | Identity & Authentication | ✅ COMPLETED | Firebase client/admin auth, local demo logins for host & guest, profile sync in Firestore. |
| Stage 3 | Event Creation Studio | ✅ COMPLETED | Split-screen desktop / responsive mobile studio, draft persistence, cover selection, live preview. |
| Stage 4 | Public Invitations & RSVP | ✅ COMPLETED | Opaque token lookup (`/i/[token]`), ICS calendar export, live QR pass, transactional RSVP update. |
| Stage 5 | Host Event Dashboard | ✅ COMPLETED | Live Firestore aggregation, attendee headcount, filterable guest lists, search. |
| Stage 6 | Collaborative Event Space | ✅ COMPLETED | Host announcements, interactive polls with real-time voting, shared links, role permissions. |
| Stage 7 | Reminders & Notifications | ✅ COMPLETED | Scheduled reminder job queuing, deterministic local delivery worker with recipient calculation. |
| Verification | Automated QA & Screenshots | ✅ COMPLETED | Vitest integration tests passing against live emulator; Playwright screenshots captured at 375px, 768px, 1440px. |

## Verification Screenshots Captured
Screenshots generated automatically via Playwright Chromium headless engine under `docs/verification/`:
- `home-1440px.png`, `home-768px.png`, `home-375px.png`
- `templates-1440px.png`, `templates-768px.png`, `templates-375px.png`
- `create-1440px.png`, `create-768px.png`, `create-375px.png`
- `login-1440px.png`, `login-768px.png`, `login-375px.png`
- `invite-1440px.png`

## In progress: Event Space — Music & Photo Album (owner-directed: "music n images")

Owner request received at ~00:44 local. Maps to PRD P10 (shared links incl. playlist URLs) and P11 (shared photo album). No changes to `packages/domain` (being refactored by the concurrent master session); photo types live in the app layer.

### Proposed changes
- NEW `apps/web/app/api/events/[eventId]/photos/route.ts` — GET list; POST multipart image upload (image/* only, ≤8 MB) to Storage emulator path `events/{eventId}/photos/{photoId}` + Firestore `photos` subcollection doc; DELETE by id (doc + object).
- NEW `apps/web/app/api/events/[eventId]/photos/[photoId]/file/route.ts` — streams the stored photo so guests can view album without auth.
- EDIT `apps/web/app/api/events/[eventId]/links/route.ts` — add DELETE by link id.
- EDIT `apps/web/app/app/events/[id]/page.tsx` — Space tab gains Music & Playlist card (add/listen/remove) and Photo Album card (upload/grid/remove).
- EDIT `apps/web/app/i/[token]/page.tsx` — invite gains Event Playlist and Photo Album sections.
- EDIT `apps/web/lib/i18n.ts` — en/hi strings for the above.

### Test plan
- curl: link CRUD; photo upload (valid PNG), reject non-image and >8 MB; photo list; file stream; deletes.
- Playwright walkthrough (desktop 1440 + mobile 375): add playlist, upload photos in Space; invite shows playlist + album; Hindi render.
- Typecheck: diff against pre-existing 122 errors — new files must add zero.
- Evidence + screenshots recorded below; checkpoint commit after green.

### Risks
- Concurrent master session may resume mid-work; working fast, committing a clean checkpoint.
- Emulator-only file streaming; guest album access is link-scoped (unlisted invite) like the rest of the invite.

### Evidence (completed)
- **API (15/15 green, curl against live emulators):** playlist POST/GET/DELETE; photo POST (multipart PNG) / GET / file-stream (byte-identical, `image/png`) / DELETE (doc + object); non-image `text/plain` rejected; `image/svg+xml` rejected (raster whitelist); 9 MB upload rejected (8 MB cap); missing photo 404; missing `photoId` 400.
- **UI (Playwright, live server):** Space tab renders Music & Playlist card (2 playlists) + Photo Album (4 photos); uploading through the real file input grew the album to 5; invite page shows Event Playlist + Photo Album (5 images streamed via `/api/.../file`); Hindi (`कार्यक्रम प्लेलिस्ट`, `फोटो एल्बम`, `सुनें`) renders; mobile 375px album renders.
- **Typecheck:** apps/web errors back to the pre-existing 122 baseline — the new routes/pages add **zero** errors.
- **Screenshots:** `/tmp/opencode/music-images/` — `space-music-album.png`, `space-after-ui-upload.png`, `invite-playlist-album.png`, `invite-hindi-album.png`, `invite-mobile-album.png`.
- Notes: `next lint` unavailable (ESLint not installed in `apps/web` — pre-existing, not introduced here). `tsconfig.tsbuildinfo` churn left out of the commit.

## Batch 2: owner-directed "emoji/stickers, Drive album, maps, co-hosts, auto-reminders, free color, publish toggles, activities, support, profiles, guest uploads, Google autofill"

### What was built (commit follows)
- **Emoji & sticker pack**: `apps/web/lib/emoji.ts` (40 emoji set, 6 original sticker SVGs in `public/assets/stickers/` + runtime copies), builder decoration picker + invite hero rendering.
- **Drive-linked album**: builder field (pre-fills from `NEXT_PUBLIC_GOOGLE_DRIVE_FOLDER_URL`), invite shows "Open Photo Album (Google Drive)" when set; in-app album remains the fallback.
- **Google Maps location**: invite derives `mapsUrl` from venue (or host `mapsUrlOverride` from autofill), "Open in Google Maps" button; venue phone/website buttons when present.
- **Co-hosts**: `members` API (GET/POST/DELETE, owner protected), workspace Overview card, owner role seeded by EventService.
- **Auto-drafted reminders**: subject/message prefilled from event details, channel select (email / in-app), in-app deliveries surface as a "Host update" banner on the invite.
- **Free color**: custom `accentColor` (color input + 4 presets) applied to the invitation via CSS var.
- **Publish toggles**: `showPlaylist` / `showPhotos` on the invitation.
- **Activities links**: Space composer with category select + one-tap suggestions; all non-playlist links appear on the invite ("Activities & Links").
- **Support**: "Contact host" mailto from the host profile.
- **Profiles**: host card on invite (avatar emoji, bio, events hosted, contact), guest avatar emoji in RSVP (shown in guest list + confirmation), settings bio + avatar. Profile writes moved to server route (`/api/users/upsert`) because demo sessions have no Firebase Auth and rules deny client writes; demo session now persists across refresh (localStorage).
- **Guest photo upload**: guests can add photos to the album from the invite.

### Evidence
- **API (curl):** members CRUD incl. owner-protection; RSVP `avatarEmoji` persisted; profile upsert/GET; links normalization (`activity` → domain enum `other`).
- **Playwright (live emulators):** builder decorations + custom color publish (accent applied as `--primary` on invite); autofill fallback note; host card (name/bio/avatar/events hosted); guest RSVP avatar + guest album upload; co-host add/remove UI; activity link end-to-end on invite; auto-drafted reminder + in-app "Host update" banner; Hindi rendering; mobile invite.
- **Typecheck:** apps/web at the pre-existing 122-error baseline — zero new errors.
- **Screenshots:** `/tmp/opencode/batch2/` (builder, invite host profile, guest upload, co-hosts, links, reminder channel, final invite, mobile).
- **Notes:** Google Places autofill calls the API only when `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is set; without it a maps search link is attached automatically (owner adds credentials later). Firestore rules unchanged (server routes use Admin SDK).

## Batch 3: owner-directed "online/offline + cost/UPI, +1 names, comments & cancel RSVP, contact invite-out, notifications, confetti, font size, Live badge" + API/ads research

### What was built
- **Online/offline events**: builder toggle + meeting link; invite shows "Join online".
- **Cost per person + UPI**: builder cost field (the concurrent session also added its own `paymentHandle`/`performers`/`musicUrl` fields — both coexist); guest enters UPI ID when accepting; host guest-list shows ₹cost × headcount, UPI ID and a Mark-paid toggle (`PATCH /api/events/[id]/guests`).
- **+1 names**: RSVP collects names; guest list + invite-out show them.
- **Comment + cancel RSVP**: notes flow through; `DELETE /api/invitations/[token]/rsvp` removes the record and rebalances stats transactionally.
- **Location reveal on accept**: hidden address/meet link returns in the RSVP response and renders after confirm.
- **Contact invite-out**: new "Invite & Share" tab — host adds contacts (pending "Invited" status), sends via WhatsApp (`wa.me`) or email (`mailto`) with prefilled RSVP link; responses tracked in the guest list.
- **Notifications**: bell in the navbar with a host activity feed (`/api/notifications` — RSVPs, photos, announcements, 30s poll).
- **Confetti**: theme-based full-screen confetti on invite open + RSVP success (concurrent session authored the launcher; invite page maps accent → theme, reduced-motion guarded).
- **Font size**: S/M/L control on the invite (scales root rem, persisted).
- **Appealing status**: "🎉 Live" / "✏️ Draft" badges; dashboard cards deep-link straight to the guest list (`?tab=guests`).
- **Research**: `docs/API_COSTS_AND_ADS.md` — WhatsApp/Firebase/SMS/Places/Splitwise/Drive pricing (Nov 2026) + detailed ad-placement plan (ads deferred until pilot per master spec).

### Concurrent-session note (important)
The other agent session has been editing this same tree in parallel (AGENTS.md forbids this — owner action required). During batch 3 it rewrote `lib/services/eventService.ts`, `app/events/new`, `app/api/invitations/[token]`, `lib/confetti.ts`, `login`, and added a `comments/` API. I merged my features back into their versions where overwritten and made my routes resilient (event extras written directly to the event doc; avatar/UPI persisted post-RSVP; invite-out and cancel implemented inline without depending on the refactored service). Their uncommitted files (`packages/domain/src/index.ts`, `firebase.json`, `eventService.ts`, `confetti.ts`) are left for them to commit.

### Evidence
- **API (curl):** guests invite-out (pending record with phone), RSVP UPI/+1 names persist, paid PATCH, notifications feed.
- **Playwright (live emulators):** builder decorations + cost publish; projection (emoji/sticker/cost/host); RSVP UPI + +1 names; guest list (row, +1 names, UPI, ₹cost, Mark paid → ✓ Paid); invite-out contact with WhatsApp link data; Hindi; mobile; confetti canvas on RSVP; font-scale root change.
- **Typecheck:** 109 errors at check time (the concurrent session is actively reducing the pre-existing baseline), zero new errors from this batch.
- **Dev-server repair:** stale `.next` chunk 404s after the concurrent restarts were fixed by a clean rebuild (`.next` removed, server restarted).

## Owner-directed: every invite card becomes the shared 3D one (2026-11-29)
Scope: `InviteCardRenderer.tsx` + `InviteCardRenderer.module.css` only — the shared card for `/i/[token]`, `/sample`, `/app/cards` and the editor live preview. It now matches the `EventPreview3D` treatment: 1000px perspective, resting `rotateY(-9deg) rotateX(5deg)`, layered `translateZ` depth (cover 12px / content 22px / badges 30px), `rotate3d` hover flip (30deg for compact cards, 18deg for full-size) and focus-within states. Corner pills moved out of the cover's overflow-hidden so they float at full depth; cover corners clipped by a dedicated frame class. The later owner direction to drop the card outline is preserved (no border re-added). Risks: projected tilt overflow on ≤640px — mitigated with a reduced resting tilt; reduced-motion keeps the flat fallback. Verified locally: `tsc --noEmit` 0 errors, `npm run lint` 0 errors, Vitest 18/18, `npm run build` 33 routes clean. Pushed to `master` and deployed to Vercel production (https://www.inviteo.me/).

## Owner-directed homepage 3D feature-card refinement (2026-11-26)
Scope: apps/web/app/page.tsx, EventPreview3D.tsx and scoped CSS; preserve upper curated theme previews and all other routes. Risks: long marketing copy and 3D projected card edges on narrow viewports; address with full-copy feature variant and single-column mobile layout. Test plan: inspect three feature links and step badges, run lint/typecheck/unit/build, and check 320/390/768/1440px hover/focus/reduced motion on a local server. Full execution blocked by unavailable authenticated clone/dependencies; source review only. No deployment.

## Owner-directed natural conversation redesign (2026-11-26)
Scope: homepage HomeDemoAnimation, scoped CSS module, design and status docs. Replace artificial product-speak with a fictional friend-group conversation. Use the existing compact EventPreview3D for one shared invite. Risks: narrow viewports, auto-scroll, animation while interacting; contain scrolling, pause on hover/focus/offscreen and respect reduced motion. Verify source and known /sample route; run lint/typecheck/unit/build and viewport screenshots in authenticated checkout before merging/deploying. No backend changes.

## Owner-directed transparent homepage scene
Scope: HomeDemoAnimation.tsx and CSS, documentation; no enclosing panel, no fixed overlay or scroll hijack. Keep a persistent centered 3D invite and edge-aligned messages; pause auto advancement while scrolling and out of view. Test 320/390/768/1440 widths, reduced motion, keyboard controls, card interaction and scroll stopping. Source-level review only; local build remains blocked by authenticated checkout/dependencies.

---

## Planned: Publisher content, trust & SEO upgrade (AdSense readiness) — 2026-12-09

> Pre-implementation plan per INVITEO_MASTER.md §6. Audit evidence in `INVITEO_AUDIT.md`.

### Proposed changes
- **Homepage** (`apps/web/app/page.tsx` → server component + metadata): preserve hero/gallery/journey by extracting them into a client `HomeShowcase`; append below the showcase: ProductIntroduction, How-It-Works (integrated into the existing journey section, `#how-it-works`), PlatformFeatures (`#features`, 8 verified features), WhyInviteo, EventUseCases (`#use-cases`, 8 use cases), ProductExamples (4 labelled sample invitations on existing `EventPreview3D`), EventPlanningResources (4 evergreen resources), CommunityProof (renders nothing without verified data), FAQ (`#faq`, 20 questions, content in initial HTML), FinalCTA. One H1 preserved.
- **New routes**: `/about`, `/contact` (form → existing `/api/support/tickets`), `/privacy-policy`, `/terms`, `/cookie-policy` (enhanced from `/legal/*`, which become permanent redirects to avoid duplicate content). `/legal/guidelines` stays.
- **Navigation/footer**: Navbar gains conditional desktop marketing links (Features / How It Works / Use Cases / About / Contact, public pages only, lg+); Footer becomes a 4-column public footer on public pages and keeps the compact legal row on `/app/*`.
- **SEO**: per-page metadata (title/description/OG/Twitter/canonical), new flat branded OG image, `WebApplication` JSON-LD, static sitemap + robots update, smooth anchor scrolling gated on reduced-motion.
- **Ads**: centralized `lib/ads.ts` policy (default off; eligible = reviewed public content pages only), `AdSlot` + `AdSenseLoader` (script only on eligible paths), remove dashboard `AdBanner`, keep `ads.txt` + verification meta.
- **Analytics**: privacy-safe `lib/analytics.ts` (Vercel `track`) for public_landing_view, create_event_clicked, event_creation_started, event_created, invitation_link_copied, faq_opened, contact_submitted — no PII/event content.
- **Support API**: widen category allowlist (`partnership`, `technical`), contact-source validation.

### Test plan
`npx tsc --noEmit --project apps/web/tsconfig.json` · `npm run lint` · `npx vitest run --config apps/web/vitest.config.ts` · `npm run build` · Playwright QA (`scripts/qa-verify.mjs`) against a local dev server, plus direct-load checks of every new route at 320/390/768/1024/1440.

### Risks & mitigations
- Homepage split into server page + client showcase could disturb hero hydration → keep extracted JSX byte-identical; verify with QA script.
- `/legal/*` → new routes redirects could break existing links → update every internal link (help/support/login/guidelines/Footer/LegalShell related lists) and keep 308 permanent redirects.
- Adding marketing links to the shared Navbar could crowd 320–1024px → render only ≥lg and only on public paths (`lib/publicNav.ts`, unit-tested).
- Content claims must match real functionality → every feature/FAQ answer audited against code (verified list in the audit).
