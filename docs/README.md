# inviteo — developer documentation

**Brand**: inviteo (lowercase) — *Bring people together.*
**Status**: Phases 1–10 shipped · live at https://www.inviteo.me · 2026-12-01

> The written specifications supersede earlier generated mockups. Web first; native development requires explicit design approval. No payments/expense splitting in v1. No personal identity on any public page.

## Read this first

| Document | What it is for |
|---|---|
| [CURSOR_MASTER_PROMPT.md](../CURSOR_MASTER_PROMPT.md) | **Copy-paste prompt for Cursor/agents** — runs, verifies and shows the whole app end-to-end. |
| [INVITEO_MASTER.md](../INVITEO_MASTER.md) | **Canonical master spec** — wins in any conflict. §6 defines the next-phase execution protocol. |
| [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md) | **The living ledger** — every phase, what shipped, verification evidence, what's deployed. Read before any change. |
| [PRD.md](./PRD.md) | Product requirements — §0 = current shipped state, §4 = roadmap to build on. |
| [BRAND_GUIDE.md](./BRAND_GUIDE.md) | **Complete visual identity**: colors (every token + usage), logo system, typography, shapes/motion, full asset inventory, component design map, build-a-screen checklist. |
| [ROADMAP.md](./ROADMAP.md) | Prioritised next increments (R1–R9) with acceptance criteria and gates. |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | Developer quickstart: run, build, verify, deploy; component and route map. |

## Specifications (by concern)

| Document | Covers |
|---|---|
| [SRS.md](./SRS.md) | Actors, permissions matrix, functional (FR01–FR12) & non-functional requirements, acceptance tests. |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Topology, monorepo map, server-authorization boundary, public invite projection, Phase 9–10 additions. |
| [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) | Glassmorphism tokens, typography, spacing, layout rules, screen specs, reusable components. |
| [DATABASE.md](./DATABASE.md) | Firestore data model, indexes, rules. |
| [API_CONTRACTS.md](./API_CONTRACTS.md) | API routes, command contracts, error codes. |
| [SECURITY.md](./SECURITY.md) | Security decisions, threat handling, secrets policy. |
| [TEST_PLAN.md](./TEST_PLAN.md) | Unit/emulator/E2E matrix and QA scripts. |
| [BUILD_PLAN.md](./BUILD_PLAN.md) | Repository targets, sprint sequence, publishing checklist. |
| [IMPLEMENTATION.md](./IMPLEMENTATION.md) | Full-stack execution planner and gates (M1–M6 baseline). |

## Operational & launch docs

| Document | Covers |
|---|---|
| [GOOGLE_OAUTH_VERIFICATION.md](./GOOGLE_OAUTH_VERIFICATION.md) | Publishing the Google consent screen as **inviteo** (Production) — launch gate R1. |
| [GOOGLE_OAUTH_TRUST.md](./GOOGLE_OAUTH_TRUST.md) | Keeping the owner's personal developer identity out of the consent screen. |
| [GOOGLE_SEARCH_SETUP.md](./GOOGLE_SEARCH_SETUP.md) | Search Console verification. |
| [CUSTOM_DOMAIN_SETUP.md](./CUSTOM_DOMAIN_SETUP.md) | www.inviteo.me / custom-domain configuration. |
| [API_COSTS_AND_ADS.md](./API_COSTS_AND_ADS.md) | Cost controls and the ads policy (no ads inside invites/RSVP). |
| [ASSETS.md](./ASSETS.md) / [ASSET_MANIFEST.md](./ASSET_MANIFEST.md) | Asset inventory — **never delete, rename or overwrite** anything under `public/assets/`. |

## Historical

| Document | Covers |
|---|---|
| [PROGRESS.md](./PROGRESS.md) | Historical M1–M6 execution ledger (frozen; superseded by `IMPLEMENTATION_STATUS.md`). |
| [LEARNING.md](./LEARNING.md) | Learning walkthroughs from earlier milestones. |
| [CRUD_SOLID_AUDIT.md](./CRUD_SOLID_AUDIT.md), [LAYOUT_FRICTION_NOTES.md](./LAYOUT_FRICTION_NOTES.md) | Earlier audits and notes. |
| [verification/](./verification/) | Historical screenshots from earlier phases. |
