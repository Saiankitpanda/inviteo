# inviteo — Cursor Master Prompt (copy-paste)

> **How to use**: copy everything below the line into Cursor (or any coding
> agent). It tells the agent the app already exists, is deployed, and exactly
> how to run it end-to-end, verify every screen, fix anything broken, and
> deploy — then show you screenshots of every screen.

---

You are working on **inviteo** — a production Next.js 15 + Firebase event-invitation
app (mobile-first, English/Hindi). It is **already built and live** at
https://www.inviteo.me. Your job is to make sure it is fully functional
end-to-end, run it, verify every screen, and show me screenshots of everything.

## 1. Read these first (in order)

1. `INVITEO_MASTER.md` — the canonical spec. §5 = current state, §6 = execution protocol.
2. `docs/IMPLEMENTATION_STATUS.md` — the living ledger of what is shipped.
3. `docs/DEVELOPMENT.md` — how to run, build, verify and deploy.
4. `docs/BRAND_GUIDE.md` — colors, logo, fonts and assets (match this design).
5. `docs/ROADMAP.md` — only if I ask you to build a new increment (R1–R9).

## 2. Non-negotiable rules

- Never delete/rename/overwrite anything in `public/assets/` or
  `apps/web/public/assets/`; reference as `/assets/...`.
- Never import `firebase-admin` into client components. Privileged APIs must
  use `verifyCaller` / `requireEventRole` from `apps/web/lib/server/auth.ts`.
- Never commit `.env.local` or service-account keys.
- No fake pricing/testimonials, no payments/settlement features, no personal
  names or personal emails on any public page — brand-only.
- Mobile-first 390px (support 320–1440), WCAG 2.2 AA, 44px touch targets,
  `prefers-reduced-motion` support.
- Any date shown in server-rendered markup must use `lib/dates.ts` with an
  explicit IANA zone (implicit local-timezone math crashes hydration for
  Indian visitors — already fixed once, do not regress).
- New UI strings go into `lib/i18n.ts` in **both** English and Hindi.

## 3. Run the app locally

```bash
npm ci
# optional demo backend (recommended for host flows):
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true npm run dev
# on localhost you are auto-signed-in as a demo host — no Google login needed
```

If the emulator suite is slow, `npm run dev:web` alone works; host workspace
routes then auto-sign you in as a developer demo host.

## 4. Verify the whole app end-to-end (screen cycle)

Walk every screen below at **390px (phone)** and **1440px (desktop)**, and also
spot-check 320px. For each screen confirm: loads without console/page errors,
no horizontal scroll, content not clipped, buttons ≥44px, and the main action
on the screen actually works (click it).

| # | Screen | Route | Must work |
|---|---|---|---|
| 1 | Landing | `/` | Hero + phone chat demo plays (push-notification banner appears ~7s), 4 invite cards open their sample, journey links work, dock Home is lime-highlighted |
| 2 | Sign in | `/login` | Google + phone OTP forms render; signed-out dock keeps its neon highlight |
| 3 | Sample event | `/sample` | Theme preset cards select, details modal opens, RSVP controls respond, emoji wallpaper buttons toggle |
| 4 | My Events | `/app` | Dashboard loads, tabs switch, empty state or event cards render |
| 5 | Theme Studio | `/app/templates` | Filter pills filter, orbit cards rotate, Preview → `/sample?theme=…`, Use → builder |
| 6 | Event builder | `/app/events/new` | Create flow: title/date/venue form, theme + font + effect pickers, live 3D preview updates, Save as Draft, Publish produces an invite link |
| 7 | Event workspace | `/app/events/[id]` | Overview/Guests/Updates/Space tabs, guest add/search/filters, co-hosts, reminders |
| 8 | Invitation (guest) | `/i/[token]` (or `/sample`) | 3D card expands on tap, RSVP Going/Maybe/Declined, +1s, questions, ICS + Google Calendar, share/QR |
| 9 | Calendar | `/app/calendar` | Month grid renders, days with events marked |
| 10 | Greeting cards | `/app/cards` | Card studio loads |
| 11 | Settings | `/app/settings` | Profile fields, avatar emoji grid (44px buttons), appearance, language EN/HI switches and persists |
| 12 | Help | `/help` | FAQ search filters, accordions open/close, quick-action cards link correctly |
| 13 | Support | `/support` | Ticket form validates, submits with a reference ID |
| 14 | Report | `/report` | Reason chips, validation, truthful-report checkbox, reference ID on submit |
| 15 | Pricing | `/pricing` | Free/Pro/Teams cards, comparison table scrolls on phones, FAQ accordions |
| 16 | Legal | `/legal/privacy` `/legal/terms` `/legal/cookies` `/legal/guidelines` | Full content, mobile jump rail, desktop sticky ToC, related links |

## 5. Run the verification battery (all must pass)

```bash
npx tsc --noEmit --project apps/web/tsconfig.json
npm run lint
npx vitest run --config apps/web/vitest.config.ts
npm run build
```

Then browser QA (start the dev server first):

```bash
node apps/web/scripts/audit-mobile.mjs   # 320/390 overflow + touch-target audit
node apps/web/scripts/qa-verify.mjs      # 31 browser checks (notif panel, dock, pages)
node apps/web/scripts/verify-tz.mjs      # hydration timezone matrix (Kolkata/Dubai/UTC/NY)
```

If anything fails, fix it using the conventions in §2, re-run until green, and
record what you changed in `docs/IMPLEMENTATION_STATUS.md`.

## 6. Show me everything

After the checks pass, capture **screenshots of every screen from the table
above at 390px and 1440px** into `apps/web/scripts/shots/screen-cycle/`
(gitignored) using Playwright, and print a list of the file paths with a
one-line description of what each shows. Also capture the signed-out dock on
`/login` and the phone notification banner mid-animation on `/`.

## 7. Deploy (only when I explicitly approve)

```bash
git add -A && git commit -m "…" && git push origin master
# Vercel auto-deploys master to https://www.inviteo.me
vercel ls                                # watch the build reach Ready
node apps/web/scripts/showcase-prod.mjs  # production QA + screenshots
```

Never deploy, provision paid Firebase services, or start new milestones
without my explicit approval.

## 8. If I ask for a new feature

Use `docs/ROADMAP.md` (R1–R9), follow `INVITEO_MASTER.md` §6, and write the
proposal (changes, affected paths, test plan, risks) into `docs/PROGRESS.md`
before coding.
