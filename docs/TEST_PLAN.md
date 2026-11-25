# Inviteo 2.0 — Test & Quality Assurance Plan

---

## 1. Automated Test Layers

| Layer | Command | Scope |
|---|---|---|
| **Typecheck** | `npx tsc --noEmit --project apps/web/tsconfig.json` | Strict TypeScript across `apps/web` and `@inviteo/domain` |
| **Lint** | `npm run lint` | ESLint 9 + `eslint-config-next` (`apps/web/eslint.config.mjs`) |
| **Unit Tests** | `npx vitest run --config apps/web/vitest.config.ts` | Zod schemas, domain policies, URL/Drive/Spotify validators, phone normalization |
| **Domain Tests** | `npm run test -w @inviteo/domain` | Schema bounds, template contracts, policy functions |
| **Build** | `npm run build` | Next.js 15 production bundle compilation |
| **Emulator Integration** | `npm run test:emulator` | Firestore rules, owner isolation, transactional RSVP, idempotency |
| **E2E (Playwright)** | `npm run test:e2e` | Full browser flows at `320px`, `390px`, `768px`, `1440px` |

---

## 2. Inviteo 2.0 Quality Gates (End-to-End Scenarios)

Every milestone must keep the application runnable and pass these end-to-end checks before completion:

1. **Host Auth & Event Creation**: Host signs in, creates an event, selects a theme from the 20-theme studio, configures font & background effect, and publishes idempotently.
2. **Share & Mobile Guest Access**: Host copies/shares `/i/[token]`; guest opens link at **390px** (and **320px**) without installing an app.
3. **Guest RSVP & Host Sync**: Guest submits RSVP (with emoji/GIF, +1s, questionnaire answers); host dashboard reflects updated headcount and response without double-counting on retry.
4. **Calendar Export**: Guest exports `.ics` file or opens Google Calendar link with accurate timezone.
5. **Privacy & Password Protection**: Unauthenticated/wrong-password requests to password-protected or restricted events are denied by the server (`401`/`403`); hidden venue addresses remain withheld until RSVP.
6. **Support Tickets**: Submitting a support ticket or abuse report persists to Firestore and returns a ticket reference.
7. **Accessibility & Motion**:
   - Full keyboard navigation (`Tab`, `Enter`, `Escape`) with visible focus rings.
   - `prefers-reduced-motion: reduce` disables homepage and confetti animations.
   - English (`en`) and Hindi (`hi`) render cleanly without text clipping at mobile widths.
