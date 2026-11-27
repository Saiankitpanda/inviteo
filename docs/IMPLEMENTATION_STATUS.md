# Inviteo 2.0 — Implementation Status Ledger

> Updated at the end of every implementation phase. See [INVITEO_MASTER.md](../INVITEO_MASTER.md) and [PROGRESS.md](./PROGRESS.md) for historical M1–M6 baseline details.

---

## Phase Overview

| Phase | Name | Status | Summary |
|---|---|---|---|
| **Phase 1** | Repository audit and documentation | ✅ **COMPLETED** | Audited existing Next.js 15 + Firebase codebase; created/updated all 9 `docs/*.md` files and root `AGENTS.md`. |
| **Phase 2** | Design system and core event builder | ✅ **COMPLETED** | 20-theme engine (`themes.ts`), 6 fonts, 6 background effects, random theme generator, `ImageCropperModal`, shared `InviteCardRenderer`, and looping reduced-motion-safe `HomeDemoAnimation`. |
| **Phase 3** | Database, authentication and event APIs | ✅ **COMPLETED** | Scrypt password hashing & HMAC unlock cookies (`password.ts`), `/api/invitations/[token]/unlock`, `rateLimit.ts`, custom questionnaires, and registry links. |
| **Phase 4** | Invitations and guest RSVP flow | ✅ **COMPLETED** | Password unlock gate, shared Theme Engine hero, emoji RSVP mood reactions, custom questionnaire inputs, `.ics` + Google Calendar quick-add. |
| **Phase 5** | Dashboard, privacy, support and legal routes | ✅ **COMPLETED** | Configurable `legalConfig.ts`, `/legal/terms`, `/legal/privacy`, `/legal/cookies`, `/legal/guidelines`, `/help`, `/support`, `/report`, `/account/delete`, `/admin`, and persisted `/api/support/tickets` + `/api/users/delete-account` + `/api/admin/overview`. |
| **Phase 6** | AI, cards, reminders and date polls | ✅ **COMPLETED** | Provider-independent AI service (`lib/ai/service.ts`), `POST /api/ai/suggest`, async `POST /api/ai/poster` job queue, AI Studio Assistant in `/app/events/new` (never auto-publishes), and `/app/cards` Greeting Cards Studio. |
| **Phase 7** | Social rooms, random picker and mutual matching | ✅ **COMPLETED** | Event Room chat, reactions, report/block & host moderation (`/api/events/[eventId]/room`), Random Guest & Team Picker (`EventRoomPanel.tsx`), and adult-only 18+ opt-in mutual Crush & Roses (`/api/events/[eventId]/crush`). |
| **Phase 8** | Security, accessibility and performance testing | ✅ **COMPLETED** | `tsc --noEmit`, `eslint`, `vitest` (15/15 unit tests passing across `validation.test.ts` + `inviteo2.test.ts`), and `next build` (29 routes compiled cleanly). |

---

## Final Verification Results (Post-V4)
- `npx tsc --noEmit --project apps/web/tsconfig.json`: **Passed (0 errors)**
- `npm run lint`: **Passed (0 errors; pre-existing warnings only)**
- `npx vitest run --config apps/web/vitest.config.ts apps/web/tests/validation.test.ts apps/web/tests/inviteo2.test.ts apps/web/tests/rsvp.test.tsx`: **Passed (18/18 tests across 3 files)**
- `npm run build`: **Passed (33 static/dynamic routes compiled cleanly)**
- **V4 Compact 3D Cards & Multi-Viewport Playwright QA (`320px`, `390px`, `768px`, `1440px`)**: `0px` horizontal overflow and zero runtime JS errors across `/dev/gallery`, `/`, and `/app/events/new`.

> **Note**: Browser was not launched per owner instruction ("I will say open then do else do not"). Live Firestore integration tests (`integration.test.ts`) require starting the Firebase Emulator Suite (`npm run emulators`).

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
- Google “unsafe / unverified” signup: app requests only default non-sensitive scopes; login links Privacy/Terms; owner must **Publish OAuth consent as inviteo (Production)** — see `docs/GOOGLE_OAUTH_VERIFICATION.md` (project `inviteo-2411`, host `inviteo-gules.vercel.app`).
- Google signup redirect repair: `/__/auth` proxy kept for future custom authDomain; login uses registered `inviteo-2411.firebaseapp.com` authDomain (avoids redirect_uri_mismatch); basic scopes only; Drive/Calendar OAuth popup-only.
