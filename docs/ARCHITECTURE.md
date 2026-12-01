# Inviteo 2.0 — System Architecture

---

## 1. High-Level Topology

Inviteo 2.0 uses a **hybrid Next.js App Router + Firebase** architecture optimized for Vercel serverless hosting (free/hobby tier compatible) and Firebase Spark/Blaze services:

```mermaid
flowchart TD
  Browser["Mobile / Desktop Browser (320px–1440px)"] --> NextApp["Next.js 15 App Router (apps/web)"]
  NextApp -->|"Client SDK (Auth)"| FAuth["Firebase Authentication"]
  NextApp -->|"Server API Routes + Admin SDK"| AuthGuard["verifyCaller / requireEventRole"]
  AuthGuard -->|"Firestore Admin"| Firestore["Cloud Firestore"]
  AuthGuard -->|"Storage / Signed URLs"| Storage["Firebase Storage / Google Drive"]
  NextApp -->|"Async Jobs (Phase 6)"| JobQueue["AI & Reminder Job Queue"]
  NextApp -->|"Shared Packages"| Domain["@inviteo/domain (Zod + Types)"]
  NextApp -->|"Shared Packages"| I18n["@inviteo/i18n (en / hi)"]
  NextApp -->|"Shared Tokens"| Tokens["packages/tokens (CSS Variables)"]
```

---

## 2. Monorepo Structure

| Path | Role | Notes |
|---|---|---|
| `apps/web/app/` | **Active** Next.js 15 App Router pages & API routes | Configured in `apps/web/tsconfig.json` (`src/` is excluded) |
| `apps/web/components/` | Shared UI primitives (`Button`, `Card`, `Input`, `Badge`, `Navbar`, `Footer`) | Mobile-first responsive components |
| `apps/web/lib/` | Client & server helpers (`firebase/admin.ts`, `server/auth.ts`, `services/eventService.ts`, `authFetch.ts`, `emoji.ts`, `confetti.ts`, `url.ts`, `phone.ts`) | Server-only Admin SDK never bundled in client |
| `packages/domain/` | Shared TypeScript types, Zod schemas, policy functions | Transpiled via `next.config.mjs` `transpilePackages` |
| `packages/tokens/` | Base light/dark CSS variables & glassmorphism classes | `theme.css` |
| `packages/i18n/` | English (`en.json`) & Hindi (`hi.json`) translation dictionaries | Used across host & guest flows |
| `firebase/` | `firestore.rules`, `firestore.indexes.json`, `storage.rules` | Deny-by-default security rules |

> **Audit Finding**: `apps/web/src/` contains an earlier scaffold and is explicitly excluded in `apps/web/tsconfig.json`. All active development targets `apps/web/app/`, `apps/web/components/`, and `apps/web/lib/`.

---

## 3. Architectural Boundaries & Patterns

### 3.1 Server-Side Authorization Boundary
- Browser clients authenticate with Firebase Auth and attach `Authorization: Bearer <ID_TOKEN>` via `authFetch()` (`apps/web/lib/authFetch.ts`).
- Every host mutation and private read calls `verifyCaller(req)` and `requireEventRole(req, eventId, minRole)` (`apps/web/lib/server/auth.ts`).
- Client-supplied `ownerId` or `role` headers are never trusted in production; demo UID headers are strictly gated behind `isDemoModeEnabled()`.

### 3.2 Public Invitation Projection
- `/api/invitations/[token]` returns a sanitized projection of the event.
- Hidden venue addresses (`location.hideUntilRsvp`) and online meeting links are withheld until the guest has an active `going` RSVP or is an authorized host/co-host.
- Private/password-protected events require server-side password verification before returning event details.

### 3.3 Shared Theme Engine
- Both the Event Builder live preview (`/app/events/new`, `/app/events/[id]`) and the Guest Invitation page (`/i/[token]`) consume the same Theme Engine configuration and renderer component, guaranteeing 1:1 visual parity without duplicating 20 page implementations.

### 3.4 Provider-Independent AI Service (Phase 6)
- Abstract `AIProvider` interface in `apps/web/lib/ai/` accepts natural-language prompts and returns Zod-validated structured JSON (`title`, `description`, `themeId`, `questionnaire`, `activities`, `reminders`).
- Poster generation runs asynchronously via a job queue with per-user rate limits, generation budgets, and deterministic non-AI fallbacks.

---

## 4. Phase 9–10 Additions (current)

### 4.1 Shared 3D invitation system
- `InviteCardRenderer` (`components/InviteCardRenderer.tsx`) is the single 3D
  card behind `/i/[token]`, `/sample`, `/app/cards` and the builder preview:
  1000px perspective, layered `translateZ` depth, `rotate3d` hover flip,
  reduced-motion fallback. The invite page expands the same card in place via a
  FLIP transition (`lib/flip.ts`) — no duplicate render, no route change.

### 4.2 Deterministic dates (`lib/dates.ts`)
- All server-rendered dates format in an explicit IANA zone
  (`badgeMonth`/`badgeDay`/`formatEventWhen`/`clientTimeZone`). Components
  accept a `timeZone` prop (`EventPreview3D`) or read `data.timeZone`
  (`InviteCardRenderer`). Rationale: implicit local-timezone math makes Vercel's
  UTC prerender disagree with Indian browsers and crashes hydration (fixed in
  Phase 10; unit-tested).

### 4.3 Navigation state (`lib/dockNav.ts`)
- Pure, unit-tested functions (`normalizePath`, `activeDockItem`,
  `dockVisibleOn`) drive the glass dock's persistent neon active state across
  `/`, `/app/**` and `/login` — including the signed-out case that previously
  hid the dock entirely.

### 4.4 Trust pages (`components/legal/`)
- `LegalShell` + `LegalSection` render Help, Report, Support, Pricing and all
  legal pages from one editorial system: mobile jump-rail, sticky desktop ToC,
  related-pages footer, brand-only identity. Client pages ship metadata via
  `layout.tsx`.

### 4.5 Notification UX
- The navbar notification panel is a full-width fixed sheet on phones and an
  anchored `w-80` dropdown on desktop; rows are phone-style (icon, text, event,
  relative time). The homepage phone demo renders a realistic push-notification
  banner inside the device mockup (`HomeDemoAnimation`), timeline-driven and
  reduced-motion safe.

### 4.6 QA harness (`apps/web/scripts/`)
- `qa-verify.mjs` (local), `showcase-prod.mjs` (production) and `verify-tz.mjs`
  (timezone matrix) encode the acceptance checks as executable Playwright
  scripts; screenshots land in `scripts/shots/` (gitignored).
