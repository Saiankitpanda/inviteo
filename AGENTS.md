# inviteo Agent Instructions

1. **Canonical Specs**: Read [INVITEO_MASTER.md](INVITEO_MASTER.md) and [docs/IMPLEMENTATION_STATUS.md](docs/IMPLEMENTATION_STATUS.md) before making changes. Follow [docs/PROGRESS.md](docs/PROGRESS.md) for historical M1–M6 context.
2. **Preserve Assets**: Never delete, rename, or overwrite existing assets in `public/assets/` or `apps/web/public/assets/`. Reference them via `/assets/...`.
3. **Architecture Boundaries**:
   - Active Next.js App Router code lives in `apps/web/app/`, `apps/web/components/`, and `apps/web/lib/` (`apps/web/src/` is excluded in `tsconfig.json`).
   - Never import `firebase-admin` in client components.
   - All privileged API routes must use `verifyCaller` / `requireEventRole` from `apps/web/lib/server/auth.ts`.
   - Never hardcode credentials or commit `.env.local` / `*-firebase-adminsdk-*.json`.
4. **Mobile-First Standard**: Target **390px** viewport first, supporting **320px** through **1440px** desktop, with `prefers-reduced-motion` support and WCAG 2.2 AA contrast.
5. **Incremental Delivery & Verification**:
   - Follow the next-phase execution protocol in `INVITEO_MASTER.md` §6 and the roadmap in `docs/ROADMAP.md`; `docs/IMPLEMENTATION_STATUS.md` is the living ledger (Phases 1–10 complete).
   - Keep the application runnable at all times.
   - Run `npx tsc --noEmit --project apps/web/tsconfig.json`, `npm run lint`, `npx vitest run --config apps/web/vitest.config.ts`, and `npm run build` before closing each phase.
   - Update `docs/IMPLEMENTATION_STATUS.md` at the end of every phase.
