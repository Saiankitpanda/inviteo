# INVITEO — ADSENSE READINESS, CONTENT, TRUST & SEO AUDIT

> Baseline audit performed 9 December 2026 against `master` @ `58b18b2` (clean working tree).
> This document records the state of the application before the publisher-content,
> legal-page, trust-signal, SEO and AdSense-control upgrade.

---

## 1. Existing architecture

| Aspect | Finding |
|---|---|
| Framework | **Next.js 15.1.9 (App Router)**, React 19, TypeScript 5.9, Tailwind CSS 3.4 |
| Workspace | npm workspaces (`apps/web`, `packages/domain`, `packages/i18n`, `packages/tokens`, `functions`) |
| Backend | **Firebase** — Auth (Google + phone OTP), Firestore, Storage; Firebase Admin SDK server-side only |
| Hosting | Vercel (auto-deploys `master` → https://www.inviteo.me) |
| Analytics | **Vercel Analytics** (`@vercel/analytics` 2.0.1, `<Analytics />` in root layout; `track()` available) |
| Database | Firestore collections: `users`, `events`, `events/{id}/members`, `events/{id}/guests`, `events/{id}/reminders`, `events/{id}/polls`, `events/{id}/posts`, `events/{id}/albums`, `supportTickets`, `inviteTokens` (hashed) |
| Auth | Firebase ID tokens; `verifyCaller` / `requireEventRole` on privileged routes; demo sessions only in dev/preview (fail closed on inviteo.me) |
| RSVP | Going / Maybe / Declined + plus-ones; idempotent transactional RSVP API; host guest list with search/filter |
| i18n | English + Hindi dictionaries (`lib/i18n.ts`); `<html lang>` follows locale |

### Route inventory (33 routes at baseline build)

| Group | Routes |
|---|---|
| Public marketing | `/` (client page: hero, 4 × `EventPreview3D` gallery, 3-step journey) |
| Sample/demo | `/sample` (public demo invitation, `?theme=` selector) |
| Auth | `/login` (Google + phone OTP + demo) |
| Host workspace | `/app`, `/app/calendar`, `/app/cards`, `/app/settings`, `/app/templates`, `/app/events/new`, `/app/events/[id]` (all behind `RequireAuth`) |
| Guest invitation | `/i/[token]` (3D invitation + RSVP; navbar/footer suppressed; `X-Robots-Tag: noindex`) |
| Trust/support | `/help` (FAQ), `/support` (ticket form → `POST /api/support/tickets`), `/report`, `/account/delete`, `/legal/privacy`, `/legal/terms`, `/legal/cookies`, `/legal/guidelines` |
| Admin/dev | `/admin`, `/dev/gallery` |
| APIs | `/api/*` (invitations, events CRUD/RSVP/room/polls/reminders, support tickets, OTP, AI, admin overview, users) |

### What already exists (verified)

- **Trust & legal infrastructure**: shared `LegalShell` (kicker, H1, TOC rail desktop + mobile jump chips, related-pages footer, support CTA) + `LegalSection` (anchored, glass, scroll-mt-24). Brand-only identity — no personal names.
- **Legal pages**: Privacy (13 sections), Terms (18 sections), Cookies (7 sections + real cookie table matching actual storage keys), Community Guidelines.
- **Configurable legal metadata**: `lib/legalConfig.ts` (`LEGAL_CONFIG`) with env-overridable entity name, registration, jurisdiction (India default), grievance officer, contact email (`support@inviteo.app`); `effectiveDate: '2026-11-26'`.
- **Support pipeline**: `POST /api/support/tickets` — rate-limited (10/min/IP), accepts anonymous callers, persists to Firestore `supportTickets`, categories `support | abuse | privacy | bug`, returns reference ID. `/support` form works end-to-end.
- **AdSense**: `ads.txt` (pub-6051554277615278, DIRECT), `<meta name="google-adsense-account">` + adsbygoogle script in root layout, placeholder-only `AdBanner` component (renders nothing unless `NEXT_PUBLIC_ADSENSE_CLIENT_ID` set), one placeholder usage on `/app` dashboard.
- **SEO**: root-layout metadata (metadataBase `https://www.inviteo.me`, OG, twitter, canonical, robots, Google site verification `ZNm_nHBZSkquCi20E9iP8qFZELDGvSKCDo1cdd7oLJU`), `WebSite` JSON-LD, static `sitemap.xml` + `robots.txt`, `X-Robots-Tag: noindex` on `/i/*`, Referrer-Policy `no-referrer` on `/i/*`.
- **Design system**: tokens in `packages/tokens/theme.css` (`--ink #151515`, `--paper #f5f2ea`, `--lime #d7ff00`, `--pink #ff3d9a`, muted day/night, radius 24px, `:focus-visible` 3px outline, reduced-motion global kill-switch). Fonts: Fraunces (display), Space Grotesk (kicker/labels), Inter (body). `glass` = solid + 1px border + 24px radius. `LandingSections.module.css` provides the homepage band language (`hero`, `gallery` paper band, `journey` ink band, `.bleed` full-width escape).
- **Chrome**: `Navbar` (sticky, notifications, sign-in/sign-out) + `Footer` (single-row legal links + language/mode toggles) + `GlassDock` mobile dock (hidden on `/i/*`, `/sample`, etc. via `dockVisibleOn`).
- **3D invitations**: shared `EventPreview3D` (marketing cards) and `InviteCardRenderer` (real invitations), 20-theme engine (`lib/themes.ts`), deterministic IANA-zone date rendering (`lib/dates.ts`).
- **Pricing**: **always free** (owner decision 2026-12-01). No pricing page, no paid plans. "Free" claims are supported.

### Features not yet implemented

- `/about`, `/contact`, `/privacy-policy`, `/terms`, `/cookie-policy` routes (legal content exists only under `/legal/*`).
- Marketing content sections (features grid, use cases, FAQ, planning resources, product examples) on the homepage.
- Consent management platform (no CMP configured; no cookie banner — intentionally none, per "no fake banner" rule).
- EEA advertising consent (requires Google-certified CMP / Privacy & Messaging — operator configuration).
- Email delivery for support tickets (tickets persist to Firestore; no email provider configured).
- Verified public social proof (no verified event/RSVP counts or consented testimonials available).
- Operator-reviewed legal entity details (`LEGAL_CONFIG` still shows "Pending Legal Review" placeholders).

---

## 2. Current working features (regression targets)

Homepage hero + 3D gallery + journey · Google/phone auth · demo sessions (dev only) · event builder (drafts, themes, fonts, effects, cover, Meet/Drive autofill) · publish with revocable link tokens · `/i/[token]` 3D invite + RSVP (going/maybe/declined, +1, questionnaire) · password lock + hidden-address reveal · guest list/search/filter · co-hosts · reminders (schedule/send/cancel) · event room (chat, reactions, polls, announcements, random picker) · photo albums (Drive) · calendar (.ics/Google) · QR + share (WhatsApp/copy) · notifications · help/report/support/account-delete · legal pages · Hindi locale · theme/appearance settings.

## 3. AdSense-related findings

| # | Finding | Severity |
|---|---|---|
| A1 | adsbygoogle.js loads **on every page including `/i/*` invitation/RSVP pages and `/app` dashboards** (script tag in root layout). No ad units render (no slots), but the third-party script downloads site-wide. | **Must fix** — gate the loader to ad-eligible public paths via a centralized policy. |
| A2 | `AdBanner` placeholder is mounted on the `/app` dashboard (line ~201). Dashboards must be ad-free. | **Must fix** — remove; replace with policy-gated `AdSlot` on marketing pages only. |
| A3 | `ads.txt` present and correct (`google.com, pub-6051554277615278, DIRECT, f08c47fec0942fa0`). | OK — preserve. |
| A4 | No ad slots configured (`NEXT_PUBLIC_ADSENSE_CLIENT_ID` absent from env example fill), no `NEXT_PUBLIC_ADS_ENABLED` master switch. | Add centralized `lib/ads.ts` policy + enable flag (default **off**). |
| A5 | No consent management platform configured. Vercel Analytics + AdSense are the only third-party scripts. | Document; require Google Privacy & Messaging / certified CMP before enabling EEA personalized ads. |
| A6 | Site verification meta + script are intertwined with serving behavior. | Keep `<meta name="google-adsense-account">` site-wide (verification), gate the script (serving). |

## 4. Proposed file changes

### New files

```
apps/web/lib/ads.ts                          # centralized ad policy (enabled flag, eligible paths, slot ids)
apps/web/lib/publicNav.ts                    # isPublicMarketingPath() for navbar/footer variants (unit-tested)
apps/web/lib/analytics.ts                    # privacy-safe event helper (wraps @vercel/analytics track)
apps/web/components/ads/AdSlot.tsx           # policy-gated ad unit renderer
apps/web/components/ads/AdSenseLoader.tsx    # injects adsbygoogle script only on eligible paths when enabled
apps/web/components/marketing/HomeShowcase.tsx        # current hero + gallery + journey (extracted, client)
apps/web/components/marketing/ProductIntroduction.tsx # H2 + copy + create/see-how-it-works CTAs (server)
apps/web/components/marketing/PlatformFeatures.tsx    # 8 verified feature entries (server)
apps/web/components/marketing/WhyInviteo.tsx          # "More celebrating. Less coordinating." (server)
apps/web/components/marketing/EventUseCases.tsx       # 8 use-case entries (server)
apps/web/components/marketing/ProductExamples.tsx     # 4 labelled sample invitations via EventPreview3D (server)
apps/web/components/marketing/EventPlanningResources.tsx # 4 evergreen resources (server + small client bits)
apps/web/components/marketing/CommunityProof.tsx      # renders only when verified data supplied (currently none)
apps/web/components/marketing/FrequentlyAskedQuestions.tsx # 20-question accessible FAQ (client, SSR'd content)
apps/web/components/marketing/FinalCTA.tsx            # final create CTA (server)
apps/web/components/support/ContactForm.tsx           # /contact form (client; submits to existing tickets API)
apps/web/app/about/page.tsx
apps/web/app/contact/page.tsx
apps/web/app/privacy-policy/page.tsx                  # enhanced 12-section privacy policy
apps/web/app/terms/page.tsx                           # enhanced 13-section terms
apps/web/app/cookie-policy/page.tsx                   # enhanced cookie policy w/ Google advertising disclosures
apps/web/public/images/og/inviteo-og.png              # new flat branded OG image (ImageMagick, brand tokens only)
apps/web/tests/publicNav.test.ts
apps/web/tests/ads.test.ts
```

### Modified files

```
apps/web/app/page.tsx                        # → server component; metadata; composes HomeShowcase + marketing sections
apps/web/app/layout.tsx                      # move adsbygoogle <script> out (→ AdSenseLoader); keep verification meta
apps/web/components/AppChrome.tsx            # (unchanged unless footer needs path — handled inside Footer)
apps/web/components/Navbar.tsx               # conditional public marketing links (lg+ only, public pages only)
apps/web/components/Footer.tsx               # 4-column public footer on public pages; compact legal row on /app/*
apps/web/app/legal/privacy/page.tsx          # → permanent redirect to /privacy-policy
apps/web/app/legal/terms/page.tsx            # → permanent redirect to /terms
apps/web/app/legal/cookies/page.tsx          # → permanent redirect to /cookie-policy
apps/web/app/app/page.tsx                    # remove AdBanner from dashboard
apps/web/components/AdBanner.tsx             # delete (superseded by policy-gated AdSlot)
apps/web/app/api/support/tickets/route.ts    # + 'partnership' & 'technical' categories; contact-source validation
apps/web/app/help/page.tsx                   # update legal links to new canonical paths
apps/web/app/support/page.tsx                # update legal links
apps/web/app/login/page.tsx                  # update legal links
apps/web/app/legal/guidelines/page.tsx       # update legal links
apps/web/lib/legalConfig.ts                  # effectiveDate → 2026-12-09 (static; not per-render)
apps/web/public/sitemap.xml                  # new canonical URLs; drop /login + redirected /legal/* (keep guidelines)
apps/web/public/robots.txt                   # allow new public routes
apps/web/app/globals.css                     # smooth-scroll (gated on prefers-reduced-motion)
apps/web/app/app/events/new/page.tsx         # analytics: event_creation_started (+ event_created after publish)
apps/web/components/invite/… or app/i/…      # analytics: invitation_link_copied (share-copy handler)
docs/IMPLEMENTATION_STATUS.md                # phase ledger entry
docs/PROGRESS.md                             # plan + evidence
INVITEO_AUDIT.md                             # this file
ADSENSE_READINESS_REPORT.md                  # final handoff report
```

## 5. Existing issues found during baseline testing

1. **Baseline commands all green** — `tsc --noEmit` 0 errors · `npm run lint` 0 errors (pre-existing unused-var warnings only) · Vitest **91/91 across 19 files** · `next build` clean (33 routes).
2. **Duplicate-content risk**: legal content at `/legal/*` would duplicate the new canonical `/privacy-policy`, `/terms`, `/cookie-policy` unless `/legal/*` become redirects.
3. **AdSense script loads on private surfaces** (finding A1) — policy risk for the AdSense application.
4. **Placeholder ad on the dashboard** (finding A2) — violates "no ads on dashboards".
5. **Homepage is a single client component** — new marketing copy would be bundled into JS. Fix by splitting: server page + server marketing components + minimal client islands.
6. **No og:image** for any page — none exists in the repo; a flat branded OG image is needed.
7. **Sitemap lists `/login`** and the `/legal/*` URLs; must list new canonical routes and drop redirected/functional pages.
8. **Navbar has no marketing links** and no mobile menu pattern beyond the GlassDock; marketing links must be desktop-only and conditionally rendered.
9. **Legal entity details unverified** — `LEGAL_CONFIG` placeholders remain; governing-law/entity clauses need operator review (flagged, not invented).
10. **Contact email** is `support@inviteo.app` (configured). `support@inviteo.me` / `privacy@inviteo.me` are **unverified** — not published until the operator confirms they are monitored.
11. **No genuine social proof** — no verified counts/testimonials; CommunityProof must render nothing (or labelled product examples, which exist separately).
12. **No consent solution** — cannot truthfully implement a TCF CMP here; advertising stays disabled by default and the requirement is documented for the operator.

---

## 6. Constraints honored

- Brand stays lowercase **inviteo**; always-free claims only (owner decision).
- Assets under `public/assets/` and `apps/web/public/assets/` untouched (read-only).
- `apps/web/src/` untouched (excluded from tsconfig).
- No new npm dependencies (all needed capabilities exist: lucide-react icons, @vercel/analytics, next/image is not needed — plain `<img>` + existing assets).
- No changes to DB schema; support-ticket category allowlist widened only.
- No ads on `/i/*`, RSVP flows, auth, dashboards, editor, legal/contact pages (policy-enforced in code).
- No fabricated stats, testimonials, reviews, or entity details.
