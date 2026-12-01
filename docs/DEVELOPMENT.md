# inviteo — Development Quickstart

Everything you need to run, change, verify and deploy inviteo on top of the
current shipped codebase (Phases 1–10, live at https://www.inviteo.me).

## 1. Prerequisites

- Node.js (repo uses npm workspaces; lockfile committed — use `npm ci`)
- Firebase CLI (`npm run firebase` proxies to it) — only for the emulator suite
- Playwright Chromium (`npx playwright install chromium`) — for QA scripts
- Optional: Vercel CLI for deployment inspection (`vercel ls`)

## 2. Setup

```bash
npm ci
cp .env.example .env.local        # then fill in real Firebase keys or leave demo defaults
```

- `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true` (or `NEXT_PUBLIC_USE_FIREBASE_EMULATORS`)
  enables the emulator backend and local demo host/guest sessions.
- On `localhost`, developer access auto-signs in as a demo host — you never need
  a real Google account to develop. Production (`www.inviteo.me`) never allows
  demo accounts past the host workspace gate.
- Never commit `.env.local` or any `*-firebase-adminsdk-*.json`.

## 3. Daily commands

From the repo root:

| Command | What it does |
|---|---|
| `npm run dev` | Web + Firebase emulators (auth/firestore/storage) together |
| `npm run dev:web` | Web only on http://localhost:3000 |
| `npm run build` | Production build (34 routes) |
| `npm run lint` / `npm run typecheck` | ESLint / `tsc --noEmit` |
| `npm run test:unit` | Domain + web unit tests (88 passing across 18 files) |
| `npm run test:emulator` | Integration tests against the emulator suite |
| `npm run test:e2e` | Playwright E2E |

The per-phase verification loop (required before closing any change):

```bash
npx tsc --noEmit --project apps/web/tsconfig.json
npm run lint
npx vitest run --config apps/web/vitest.config.ts
npm run build
```

## 4. QA scripts (Playwright, dev-only)

All live in `apps/web/scripts/`, screenshots go to `apps/web/scripts/shots/` (gitignored).

| Script | Purpose |
|---|---|
| `qa-verify.mjs` | 31 checks: notification panel fit (320/390), dock highlight flows, phone banner, zero overflow on all trust pages at 390/1440, help search + accordions. Run against the local dev server. |
| `showcase-prod.mjs` | Same suite against `https://www.inviteo.me` + showcase screenshots. |
| `verify-tz.mjs` | Hydration/timezone matrix (Kolkata/Dubai/UTC/New_York) against a local production build. |
| `invite-screenshots.mjs` / `invite-verify.mjs` | Invitation-journey capture/verification (needs emulator flag + a `.inviteo-local` preview record). |

## 5. Where things live

```
apps/web/
  app/                      # Active App Router (src/ is excluded — never edit it)
    page.tsx                # Landing: hero, phone chat demo, gallery, journey
    pricing/  help/  report/  support/   # Trust & marketing pages
    legal/{privacy,terms,cookies,guidelines}/  # Full policy pages (LegalShell)
    login/                  # Google + phone OTP
    app/                    # Host workspace (RequireAuth-gated)
      events/new/           # Event builder + live preview
      events/[id]/          # Event workspace (Overview/Guests/Updates/Space)
      templates/  calendar/  cards/  settings/
    i/[token]/              # Public 3D invitation + RSVP (AppChrome-suppressed)
    api/                    # Route handlers (verifyCaller/requireEventRole on privileged routes)
  components/
    Navbar.tsx              # Top chrome + phone-style notification panel
    Footer.tsx  AppChrome.tsx
    navigation/GlassDock.tsx  # Floating dock (active logic in lib/dockNav.ts — unit-tested)
    HomeDemoAnimation.tsx   # Phone chat demo + push-notification preview
    InviteCardRenderer.tsx  # Shared 3D invite card (all surfaces)
    events/EventPreview3D.tsx  # Shared 3D preview card (timeZone prop)
    legal/LegalShell.tsx  LegalSection.tsx  # Trust-page shell
    ui/  invite/  themes/  rsvp/  feedback/  background/  auth/
  lib/
    dates.ts                # Deterministic date formatting (hydration safety)
    dockNav.ts              # Pure dock active-state logic (unit-tested)
    i18n.ts                 # English/Hindi dictionaries (add keys to BOTH)
    legalConfig.ts          # Entity/contact config via env vars
    context/                # AuthContext, ThemeContext
    server/auth.ts          # verifyCaller / requireEventRole
    firebase/               # client.ts + admin.ts (server-only)
  tests/                    # Vitest suites (dockNav, dates, authGate, rsvp, …)
  scripts/                  # QA scripts above
packages/
  domain/  i18n/  tokens/   # Shared types/schemas, dictionaries, theme.css
firebase/                   # firestore.rules, indexes, storage.rules, emulator-data
```

## 6. Conventions that keep the app healthy

- **Mobile-first 390px** (320–1440), WCAG 2.2 AA, 44px touch targets,
  `prefers-reduced-motion` support everywhere.
- **i18n**: user-facing strings live in `lib/i18n.ts` — add English **and**
  Hindi keys together. `dict` typing enforces parity.
- **Design tokens**: colours come from `packages/tokens/theme.css`
  (paper/ink/lime/pink/concrete); use the Tailwind aliases (`bg-lime`,
  `text-ink`, `glass`, …). Never hardcode brand colours in components.
- **Dates**: any date rendered in server markup MUST use `lib/dates.ts` with an
  explicit IANA zone. Implicit local-timezone math (raw `getDate()` /
  `toLocaleString()` without `timeZone`) crashes hydration for Indian visitors.
- **Auth**: privileged APIs call `verifyCaller` / `requireEventRole`; never
  import `firebase-admin` into client components; never trust client-supplied
  `ownerId`/role fields.
- **Assets**: `public/assets/**` and `apps/web/public/assets/**` are immutable —
  reference as `/assets/...`, never delete/rename/overwrite.
- **Server components**: export `metadata` from the page (or its `layout.tsx`);
  client pages get metadata via a tiny `layout.tsx` (see `app/help/layout.tsx`).

## 7. Deploying

Production deploys require explicit owner approval:

```bash
git add -A && git commit -m "feat: …" && git push origin master
```

Vercel auto-builds and aliases `master` to https://www.inviteo.me. Verify with:

```bash
vercel ls                                  # watch the build reach Ready
node apps/web/scripts/showcase-prod.mjs    # production QA + screenshots
```

Rollback: `vercel rollback` or redeploy the previous Git commit.

## 8. Troubleshooting

| Symptom | Fix |
|---|---|
| Homepage throws React #418 / hydration errors | A date is rendered with implicit local timezone — use `lib/dates.ts`. |
| Dev server 404s after running `npm run build` | The build clobbered `.next`. Restart the dev server (kill the process holding port 3000/3001 first: `fuser -k 3000/tcp`). |
| Bell/notifications missing locally | You need a session: `NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true` and a `inviteo-demo-session` entry in localStorage, or sign in. |
| Dock hides on `/login` | Expected: developer environments auto-sign-in; the signed-out `/login` dock state is covered by `tests/dockNav.test.ts`. |
| Screenshots/QA time out on `networkidle` | The animated homepage never idles — use `waitUntil: 'load'` + fixed waits (see existing scripts). |
