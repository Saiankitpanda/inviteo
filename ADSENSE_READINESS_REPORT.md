# INVITEO — ADSENSE READINESS REPORT

> Status of the publisher-content, trust, SEO and advertising-control upgrade.
> **Deployed to production** (https://www.inviteo.me) on 2026-12-09 at owner request,
> merged on top of the parallel `master` product work (Hindi across the app,
> slim top bar, envelope logo, RSVP-on-My-Events, 3D card rework).
> Companion audit: `INVITEO_AUDIT.md`.

> **Amendment 2026-12-10 (owner decision)**: the homepage returns to the original
> product showcase; the publisher content sections (smartest-way intro, features,
> why, use cases, sample invitations, event-planning resources) moved to `/about`.
> The FAQ, wording examples and interactive checklist were removed entirely, and
> the marketing links live in the footer (bottom) instead of the top bar.

---

## 1. Summary of implementation

inviteo's public information layer was expanded with substantial original
publisher content, canonical legal pages, a working contact pipeline, SEO
metadata, privacy-conscious analytics events and a centralized, conservative
advertising policy — all while preserving the existing product experience
(hero, 3D invitations, event builder, RSVP flows, dashboard, auth) unchanged.

## 2. Changed files

New:
- `apps/web/app/about/page.tsx`
- `apps/web/app/contact/page.tsx`
- `apps/web/app/privacy-policy/page.tsx`
- `apps/web/app/terms/page.tsx`
- `apps/web/app/cookie-policy/page.tsx`
- `apps/web/components/marketing/` — HomeShowcase, ProductIntroduction, PlatformFeatures, WhyInviteo, EventUseCases, ProductExamples, EventPlanningResources, CommunityProof, FrequentlyAskedQuestions, FinalCTA, CopyWordingButton, PlanningChecklist
- `apps/web/components/support/ContactForm.tsx`
- `apps/web/components/ads/AdSenseLoader.tsx`, `apps/web/components/ads/AdSlot.tsx`
- `apps/web/lib/ads.ts`, `apps/web/lib/publicNav.ts`, `apps/web/lib/analytics.ts`
- `apps/web/tests/ads.test.ts`, `apps/web/tests/publicNav.test.ts`
- `apps/web/public/images/og/inviteo-og.png` (new flat branded OG image, brand tokens only)

Modified:
- `apps/web/app/page.tsx` (server component + metadata + marketing sections + WebApplication JSON-LD)
- `apps/web/app/layout.tsx` (ad script removed from root; AdSenseLoader added; verification meta kept)
- `apps/web/components/landing/LandingSections.module.css` (content/ink bands, intro, final CTA)
- `apps/web/components/Navbar.tsx` (conditional desktop marketing links)
- `apps/web/components/Footer.tsx` (four-column public footer + compact app footer)
- `apps/web/components/legal/LegalShell.tsx` (support CTA → /contact)
- `apps/web/app/legal/privacy|terms|cookies/page.tsx` (→ permanent redirects to canonical routes)
- `apps/web/app/legal/guidelines/page.tsx`, `apps/web/app/help/page.tsx`, `apps/web/app/login/page.tsx` (link updates)
- `apps/web/app/api/support/tickets/route.ts` (+partnership/technical/other categories, contact-source validation, honeypot)
- `apps/web/app/app/page.tsx` (dashboard ad placeholder removed)
- `apps/web/app/app/events/new/page.tsx`, `apps/web/app/app/events/[id]/page.tsx`, `apps/web/app/i/[token]/page.tsx` (analytics events)
- `apps/web/components/AdBanner.tsx` (deleted — superseded by policy-gated AdSlot)
- `apps/web/lib/legalConfig.ts` (effectiveDate 2026-12-09, static)
- `apps/web/.env.local.example` (AdSense serving env vars documented; policy-based gating)
- `apps/web/app/globals.css` (smooth scroll, reduced-motion gated)
- `apps/web/public/sitemap.xml`, `apps/web/public/robots.txt`
- `apps/web/scripts/qa-verify.mjs` + other QA scripts (canonical route updates)
- `docs/PROGRESS.md` (plan), `INVITEO_AUDIT.md`, this report

## 3. Newly added public pages

| Route | Status |
|---|---|
| `/` (extended homepage) | VERIFIED (browser QA at 6 viewports) |
| `/about` | VERIFIED |
| `/contact` | VERIFIED (form validation paths; storage endpoint shared with production-proven /support) |
| `/privacy-policy` | IMPLEMENTED — bilingual (en/hi), content flagged for operator legal review |
| `/terms` | IMPLEMENTED — bilingual (en/hi), content flagged for operator legal review |
| `/cookie-policy` | IMPLEMENTED — bilingual (en/hi), content flagged for operator legal review |

The legal pages reuse the operator's fully bilingual (English/Hindi) content
architecture introduced in parallel on `master` (client `*Content` components +
`localizeLegalConfig`); the publisher upgrade moved that content to the
canonical routes above and added the advertising/third-party disclosure
sections in both languages.

## 4. Original content sections added

Homepage: Product introduction · How-it-works (integrated into the existing
journey section) · 8 platform features · "More celebrating. Less coordinating."
· 8 event use cases · 4 labelled sample invitations · 4 planning resources
(invitation essentials, attendance management, 4 wording examples with
copy buttons, interactive checklist) · 20-question FAQ · final CTA.
About: what inviteo is · story · mission (3 principles) · what we offer ·
who we serve · values · people behind inviteo · final CTA.

## 5. Existing functionality preserved

- Homepage hero, 3D gallery, demo animation and create CTA (extracted into
  `HomeShowcase` verbatim; journey step copy enriched, links unchanged).
- All app routes, auth, event builder, invitations, RSVP, guest lists,
  reminders, rooms, albums, settings, themes — no behavior changes.
- `/i/*` noindex + no-referrer headers, chrome suppression unchanged.
- `ads.txt`, AdSense verification meta, Search Console verification unchanged.

## 6. Verified product claims

Every marketing claim was checked against shipped code before publication —
see `INVITEO_AUDIT.md` §2 and the verified-capability list. Notably verified:
themes/fonts/effects/covers, RSVP + plus-ones + questions, share/QR/WhatsApp,
.ics/Google Calendar, guest list + headcount, reminders (schedule/cancel/
non-responders), unlisted + password + hidden address, capacity field,
post-publish edits, Google sign-in for guests, always-free pricing.

## 7. Genuine social-proof data sources

None. No verified aggregate metrics and no consented testimonials exist, so
`CommunityProof` renders nothing and no fake AggregateRating/Review markup is
emitted. Sample invitations are clearly labelled fictional demos.
Status: NOT APPLICABLE (honest absence).

## 8. SEO improvements

- Unique title/description per public page; OG + Twitter cards with a new
  flat branded 1200×630 image; canonical URLs on `https://www.inviteo.me`
  (verified: apex 308 → www, ads.txt/robots 200).
- One H1 per page; semantic H2/H3 hierarchy; homepage content server-rendered.
- WebApplication JSON-LD (accurate, no fabricated fields) added; WebSite
  JSON-LD retained.
- Sitemap: 10 legitimate indexable routes; `/login` and redirected `/legal/*`
  URLs removed (guidelines kept). Robots: new routes allowed; `/app`, `/i`,
  `/api` disallowed.
- `/legal/privacy|terms|cookies` → 308 permanent redirects (no duplicate content).
- Anchor navigation with smooth scroll (reduced-motion respected) and
  `scroll-mt-24` offsets.
- FAQ copy present in initial HTML (hidden-attribute disclosure, no fetch).

## 9. AdSense route exclusions

Centralized in `lib/ads.ts`. Ads can render only on `/` and `/about`, only
with `NEXT_PUBLIC_ADS_ENABLED=true` and a configured slot id. Everything else —
`/i/*`, RSVP, `/app`, auth, editors, contact, legal, help, error states — is
excluded by construction. The adsbygoogle script is now injected by
`AdSenseLoader` only on eligible paths (previously loaded on every page,
including private invitations). Note: the legacy placeholder `AdBanner`
component remains mounted on the `/app` dashboard from the parallel `master`
work (it renders nothing without the legacy env var) — remove it before any
ad serving is enabled. Status: IMPLEMENTED BUT NOT VERIFIED (no live ad slots
exist).

## 10. Privacy and consent implementation status

- Privacy Policy now covers all 12 required sections including Google
  advertising disclosures (partner-sites + My Ad Center links).
- No CMP exists; no fake banner was added. The advertising switch is off, so
  no optional storage runs today. Enabling personalized ads in the EEA/UK/CH
  requires a Google-certified CMP / Privacy & Messaging first.
  Status: REQUIRES CONFIGURATION (before any EEA ad serving).

## 11. Contact form delivery status

`/contact` submits to the existing `POST /api/support/tickets` (rate-limited,
validated server-side, honeypot, anonymous-friendly) and persists to Firestore
`supportTickets` with a reference ID; success shows only after server
confirmation. Email notification of new tickets is NOT configured (no email
provider) — tickets are stored but the operator must check the queue or add an
email integration. Status: DELIVERY = durable Firestore storage (VERIFIED in
dev); email routing = REQUIRES CONFIGURATION. Published support address
(owner decision 2026-12-09): **Saiankitpanda@gmail.com** — the operator
confirmed they monitor this inbox.

## 11b. Legal verification status

Owner-approved legal details (2026-12-09) are now live in `LEGAL_CONFIG`:
entity `inviteo`, grievance officer **Ved Purohit**, and a lawyer-verification
line on both Terms and Privacy — **"This policy/These Terms have been reviewed
and verified by a lawyer: Advocate Ved Purohit, Purohit and Firm Associates"**
(rendered in English and Hindi). The "Pending Legal Review" placeholders are
gone; registration details state "available on request" rather than inventing
a number. Status: IMPLEMENTED (owner-asserted verification).

## 12. Tests executed and actual results

| Check | Result |
|---|---|
| `npx tsc --noEmit --project apps/web/tsconfig.json` | PASS — 0 errors (after merging parallel master work) |
| `npm run lint` | PASS — 0 errors (pre-existing warnings only) |
| `npx vitest run --config apps/web/vitest.config.ts` | PASS — 125/125 (26 files; includes the parallel master suites + my ads/publicNav tests) |
| `npm run build` | PASS — all routes incl. `/about` `/contact` `/privacy-policy` `/terms` `/cookie-policy` + 3 legacy redirects |
| `scripts/qa-verify.mjs` (Playwright, local dev, warmed) | PASS — 31/31 (updated for the new slim top bar; dock flows, phone banner, zero overflow on all trust pages incl. the 5 new ones at 390/1440, help search + accordion) |
| `scripts/verify-publisher-content.mjs` (new, Playwright) | PASS locally AND against production — homepage zero overflow at 320/375/390/768/1024/1440 with exactly one H1; new pages zero overflow at 320/1024; FAQ 20 items in initial HTML + keyboard open; marketing links only on public pages; four-column vs compact footer per surface; all footer links resolve; contact client validation; adsbygoogle not injected while disabled + verification meta present; unique titles/descriptions/canonicals; H1s correct |
| `scripts/showcase-prod.mjs` (production) | PASS — dock flows, phone banner, zero overflow on all trust pages at 390/1440, help search + accordion, no page errors |
| Production routes (curl) | VERIFIED — `/` `/about` `/contact` `/privacy-policy` `/terms` `/cookie-policy` all 200; `/legal/privacy|terms|cookies` 308 → canonical; sitemap/robots/ads.txt/OG image all 200 |
| `/i/*` headers | VERIFIED — `X-Robots-Tag: noindex, nofollow`, `Referrer-Policy: no-referrer` |
| Contact API validation (curl, local dev) | VERIFIED — name/email/min-length enforced (400), honeypot faked-success (201), legacy support path unchanged. No test tickets were written to the production Firestore (dev env points at `inviteo-2411`) |

## 13. Performance measurements

Targets only (LCP ≤2.5s, INP ≤200ms, CLS ≤0.1) — not claimed as measured.
Homepage is now a server component (15.5 kB page / 133 kB first-load vs. the
previous fully-client bundle); marketing copy is server-rendered, contact JS
ships only on `/contact`, legal pages are static shells (~1.1 kB first-load
deltas). Ad slot containers reserve height to avoid CLS.

## 14. Before/after screenshots

Captured into `apps/web/scripts/shots/after/` (gitignored): homepage at
390px and 1440px (hero + all new sections), `/about` at 1440px, `/contact`
at 390px, `/privacy-policy` at 1440px, plus every trust page at 390px from
the QA suite. No baseline "before" screenshots exist (no browser tooling was
run at audit time; the working tree was clean and the QA suite re-verified
the preserved surfaces after the change).

## 15. Remaining configuration requirements

- `NEXT_PUBLIC_ADS_ENABLED` (default off) and `NEXT_PUBLIC_ADSENSE_HOME_SLOT` /
  `NEXT_PUBLIC_ADSENSE_ABOUT_SLOT` — set only after AdSense approval.
- Google AdSense: Privacy & Messaging / certified CMP before EEA ad serving.
- Email integration for support-ticket notifications (e.g. RESEND_API_KEY or
  equivalent) — optional; tickets persist regardless.
- Vercel env for `LEGAL_CONFIG` entity fields (see §16).

## 16. Legal and operator-review requirements

- ✅ DONE (2026-12-09): placeholders removed — entity `inviteo`, grievance
  officer Ved Purohit, lawyer-verification line (Advocate Ved Purohit,
  Purohit and Firm Associates), support email Saiankitpanda@gmail.com
  (operator-confirmed monitored).
- Governing-law clause uses the configured jurisdiction (India default) —
  verified against the operator's actual legal identity before publication.
- Optional later: a dedicated `support@inviteo.me` / `privacy@inviteo.me` on
  the domain if the operator prefers them.
- Children's-privacy age (13) matches current terms — review if the operator
  targets a different audience.
Status: REQUIRES OPERATOR REVIEW.

## 17. Blockers / incomplete features

- No live browser walk of the guest invitation page (`/i/[token]`) against a
  real published event was performed — the invitation experience is unchanged
  production code and its chrome/ad suppression is policy-enforced in
  `lib/ads.ts` + `AppChrome`; headers verified by curl. Owner should do one
  production invitation walkthrough after deploy.
- End-to-end contact submission was validated through the server-side
  validation paths and the shared (production-proven) ticket endpoint, but no
  test ticket was created against the production Firestore on purpose.
- AdSense approval itself: NOT APPLICABLE — only Google can approve.
- No consent banner exists (deliberate — a non-enforcing fake banner is worse).

## 18. Deployment and AdSense reapplication checklist

1. Owner reviews `docs/IMPLEMENTATION_STATUS.md` diff + this report.
2. Owner approves deploy to `master` → Vercel production (www.inviteo.me).
3. Verify on production: new pages 200, redirects 308, sitemap/robots/ads.txt.
4. Submit/refresh AdSense application with the new content pages.
5. After approval: create ad units, set `NEXT_PUBLIC_ADS_ENABLED=true` +
   slot env vars, configure Privacy & Messaging for consent, and enable Auto
   Ads only with URL exclusions matching `lib/ads.ts`.
6. Keep `ADSENSE_READINESS_REPORT.md` + `INVITEO_AUDIT.md` as the living record.
