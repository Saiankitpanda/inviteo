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
