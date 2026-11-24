# Implementation roadmap and Cursor handoff
## Repository
apps/web; packages/domain (types, validators, business rules); packages/tokens; packages/i18n; functions; firebase (rules/indexes); tests; docs. Native app folder only after approval.
## Sprint sequence (proposed)
1. Foundation: initialize Next.js/TS, tokens, locale and reusable shell. Build mock landing, builder, public invite, dashboard at desktop and mobile. No Firebase needed for visual prototype. Review before backend expansion.
2. Identity + persistence: Firebase emulator, auth, draft CRUD, scoped storage, security rules and unit tests.
3. Publish + RSVP: opaque URL, safe projection, guest session, RSVP transaction, QR/share, live dashboard and E2E tests.
4. Host tools: co-host roles, guest filters, reminders, calendar/map links, privacy controls. Verify real delivery behavior.
5. Collaboration: polls, links, announcements, album and moderation; optional feature flags. Usability testing, accessibility, security, costs, deployment and consent-aware ads.
6. Native app only after web approval: reuse domain/tokens/i18n/backend; implement app links, device push, native accessibility and store compliance.
## Cursor master prompt
Read all files in docs/ before editing. Treat PRD scope as product source of truth and SRS as behavior contract; architecture and design system define implementation. Start only with Sprint 1. Inspect existing repository and report current state. Produce a short plan and implement responsive Next.js pages with typed mock data, semantic HTML, reusable components and configuration-driven brand. Use glassmorphism selectively. No expense splitting, payments, native app, or public discovery. Do not install unrelated packages or silently change stack. Run lint, typecheck and build; add tests for interactions. Report files changed, commands run, failures, screenshots if available and remaining decisions. Stop at visual approval gate; do not deploy production.
## Publishing checklist
[ ] Name clearance (domain, app stores, Indian trademark registry and relevant international markets; professional review if needed).
[ ] Privacy policy, terms, contact/support and deletion/export process.
[ ] Production Firebase project, auth domains, OTP quotas, billing alerts, rules and secrets.
[ ] Custom HTTPS domain, share previews, noindex for unlisted invites, monitoring and error reporting.
[ ] Cross-device E2E, security rules tests, backup/restore and accessibility checks.
[ ] Pilot with real hosts; measure creation and RSVP completion before ads/native release.
[ ] Separate deployment approval and production credentials.
