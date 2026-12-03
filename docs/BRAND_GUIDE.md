# inviteo — Brand Guide: Colors, Logo, Typography & Assets

> The definitive visual identity reference for inviteo. Everything in this
> document is what the shipped app actually renders — every color, font,
> logo file and asset below is referenced from real code. Read this before
> designing or building any new screen so it matches the product exactly.
>
> Companion docs: `DESIGN_SYSTEM.md` (layout rules), `DEVELOPMENT.md` (code
> map), `ASSETS.md` / `ASSET_MANIFEST.md` (immutable asset inventory),
> `lib/themes.ts` (theme engine source of truth).

---

## 1. Brand identity

| Element | Value | Where it lives |
|---|---|---|
| Name | **inviteo** — always lowercase, even at sentence start in UI | `NEXT_PUBLIC_APP_NAME` → `LEGAL_CONFIG.brandName` |
| Tagline | *Bring people together.* | `lib/i18n.ts` → `brand.tagline` (navbar, footer) |
| Voice | Warm, brief, human. "One link for the invite, the RSVPs and the chat in between." No corporate filler; Hindi mirrors the same tone. | copy across `app/` pages |
| Identity rule | **Brand-only everywhere.** No personal names, personal emails, or developer identity on any public page, legal page, or consent screen. | Enforced in `LegalShell`, legal pages, `GOOGLE_OAUTH_TRUST.md` |
| Language | English + Hindi (`en`/`hi`), full dictionary parity — new strings must be added to both | `lib/i18n.ts` |

### The logo system

| File | Use | Notes |
|---|---|---|
| `public/assets/brand/logo.png` | App symbol — navbar, invite header, phone demo | Lime envelope with a pink seal. Renders at 36px tall in the navbar and 34px on an invite. |
| `public/assets/brand/logo-mark.png` | Browser tab and Apple touch icon | The same envelope, centered in a square. |
| `public/assets/brand/wordmark-light.svg` | Wordmark for light surfaces | Reserve for future marketing use |
| `public/assets/brand/wordmark-dark.svg` | Wordmark for dark surfaces | Reserve for future marketing use |
| `public/assets/brand/icon.svg` | Earlier gradient mark | Kept on disk. The live mark is `logo.png`. |
| `public/assets/brand/favicon.svg` | Earlier browser icon | Kept on disk. The live icon is `logo-mark.png`. |

**Rules**
- The wordmark in the app UI is **typed text** ("inviteo" in Space Grotesk bold) next to `logo.png` — not the SVG wordmark files.
- Below 360px the navbar shows the icon only (fits 320px screens).
- Never delete, rename or overwrite these files (`AGENTS.md` §2). Reference as `/assets/brand/...`.

---

## 2. The color system

Two layers: **chrome tokens** (the app UI — paper/ink/lime/pink) and **invitation themes** (event cards — 32 theme configs). They are deliberately separate: event cover styling never follows the app accent.

### 2.1 Brand palette (fixed, "Experimental Pop")

Defined in `packages/tokens/theme.css`:

| Token | Hex | Role in the app |
|---|---|---|
| `--ink` | `#151515` | Primary "black": dark canvas, primary button fill on paper, dock active text |
| `--paper` | `#F5F2EA` | Warm off-white canvas (light mode), card text on ink |
| `--white` | `#FFFFFF` | Solid light surface (`--solid` light), table rows |
| `--lime` | `#D7FF00` | **Primary accent (acid lime)** — primary buttons, active dock item (the "neon" highlight), selected pills, kicker chips, phone chat outgoing bubbles |
| `--pink` | `#FF3D9A` | **Secondary accent (electric pink)** — notification dot, report kicker, links/errors, home demo notes, RSVP accents |
| `--concrete` | `#777777` | Borders and disabled/muted strokes (4.0:1 on paper) |
| `--tangerine` | `#FF764A` | Reserve accent (theme engine) |
| `--mint` | `#8CFFCB` | Reserve accent (theme engine) |
| `--blue` | `#5B6CFF` | Reserve accent (theme engine) |
| `--raised` | `#221F1C` | Card surface on the ink (dark) canvas |

### 2.2 Semantic tokens (what components actually consume)

| Token | Light | Dark | Used by |
|---|---|---|---|
| `--canvas` | `--paper` | `--ink` | Page background (body, navbar, footer) |
| `--text` | `--ink` | `--paper` | All foreground text |
| `--muted` | `#6E6E6E` | `#878787` | Secondary text, captions, hints (AA contrast on both canvases) |
| `--primary` | `--lime` | `--lime` | Primary fills. NOTE: `.text-primary`/`.border-primary` remap to text/border colors in `app/globals.css` because lime text fails contrast — use `text-ink` on lime fills |
| `--on-primary` | `--ink` | `--ink` | Text on `--primary` fills (always ink on lime) |
| `--solid` | `--white` | `--raised` | Cards, inputs, panels (`bg-surface`) |
| `--glass` | `--white` | `--raised` | The `.glass` class (cards, ToC, rails) |
| `--border` | `--concrete` | `--concrete` | Hairlines, inputs, pills |
| `--focus` | `--ink` | `--lime` | Focus outlines (3px, offset 3px) |
| `--success` | `#047857` | `#6EE7B7` | "Going" status, success states |
| `--maybe` | `#92400E` | `#FCD34D` | "Maybe" status |
| `--declined` | `#B91C1C` | `#FDA4AF` | "Declined", errors, delete |
| `--radius` | `24px` | `24px` | `.glass` / theme radius |

Tailwind aliases (use these, never hex): `bg-canvas`, `bg-surface`, `text-foreground`, `text-muted`, `border-border`, `bg-lime`, `bg-pink`, `text-ink`, `bg-ink`, `text-paper`, `text-success`, `text-declined`, `text-maybe`, `focus:ring-focus`.

### 2.3 App accent themes (legacy setting)

`ThemeContext` persists `amethyst | emerald | sapphire | ruby` (default `amethyst`). In the current Experimental Pop design these are reserved for future accent overrides — the live chrome always uses lime/pink. The historical mapping lives in `apps/web/src/app/globals.css` (excluded legacy).

### 2.4 Invitation themes (event cards)

`lib/themes.ts` is the source of truth: **24 theme configs**, each with `colors` (primary, onPrimary, muted), `defaultFont`, `defaultEffect`, `coverPath`, `buttonStyle`, and a category. 10 studio themes orbit on `/app/templates`; the full set includes `birthday-party`, `christmas-party`, `diwali-glow`, `neon-arcade`, `velvet-gala`, `beach-bonfire`, `monsoon-jazz`, `retro-polaroid`, etc. Every theme color comes from the Experimental Pop palette. A host's custom accent overrides the theme color on their invitation.

---

## 3. Typography

### 3.1 Loaded families (Google Fonts, `app/layout.tsx`)

Inter · Playfair Display · Space Grotesk · Fraunces · JetBrains Mono · Plus Jakarta Sans · Caveat · Pacifico · Fredoka · Permanent Marker · Abril Fatface · Lilita One · Bungee · Gochi Hand · Nunito (400/600/700/800). Fallback for Devanagari text: system sans.

### 3.2 UI roles

| Role | Font | Size / weight |
|---|---|---|
| Navbar wordmark | Space Grotesk | 20px / 700 |
| Display headlines (home, trust pages) | Playfair Display (`font-serif`) | 30–48px / 700, `leading-[1.08]`, tracking-tight |
| Section headings | Playfair Display | 20–28px / 700 |
| Body / forms | Inter | 14–16px / 400, `leading-relaxed` |
| Labels & captions | Inter | 12px / 600 uppercase, `tracking-wider` |
| Demo chat (phone) | Space Grotesk | 12.5px / 700 |
| Code / reference IDs | JetBrains Mono | 12px |

### 3.3 Invitation heading fonts (theme engine, 11 options)

`classic` Handwritten · `fancy` Script · `playful` Bubbly · `elegant` Marker · `editorial` Poster · `modern` Block · `spray` Spray · `doodle` Doodle · `serif-luxe` Story · `mono-studio` Mono · `clean-sans` Round — each maps to one of the loaded Google families.

### 3.4 Background effects (8)

`none` · `starfield` Stars · `orbs` Glow · `gingham` · `stripes` · `confetti` · `hearts` · `balloons` — all reduced-motion safe.

---

## 4. Shape, spacing & motion

- **Radius**: 8 (buttons) / 12 (inputs) / 16–24 (cards, `.glass` radius 24) / 999 (pills, dock).
- **Spacing scale**: 4/8/12/16/24/32/48/64. Page gutters 16px mobile → 24px desktop.
- **Touch targets**: 44×44px minimum for interactive controls (dock items, navbar, CTA buttons, preview actions, footer controls).
- **Layers**: navbar `z-80`, notification sheet `z-90`, dialogs `z-100`, dock `z-40`.
- **Motion**: FLIP card expansion 380ms; phone sway 9s; note/banner slide-ins 420–480ms; everything collapses to near-zero duration under `prefers-reduced-motion` (global rule in `theme.css` + per-component rules). No autoplay audio; backdrop blur disabled on phones (<768px) for RAM/GPU.

---

## 5. Complete asset inventory — and where each appears

All paths are relative to `apps/web/public/`. **These files are immutable** — never delete, rename, regenerate or overwrite (`AGENTS.md` §2); reference as `/assets/...`.

| Asset | Path | Where it appears in the app |
|---|---|---|
| Icon | `assets/brand/icon.svg` | Navbar (36px), phone push-notification banner (26px), browser favicon, `/login` |
| Favicon | `assets/brand/favicon.svg` | Browser tab |
| Wordmarks | `assets/brand/wordmark-light.svg` / `-dark.svg` | Reserved marketing use |
| Covers (8) | `assets/covers/{birthday,wedding,dinner,house-party,meetup,festival,graduation,trip}.svg` | Theme engine default covers; 4:5 ratio, `object-fit: cover` with contrast overlay; **event text is HTML, never baked into the art** |
| UI icons (5) | `assets/ui/{calendar,check,guests,location,share}.svg` | Starter inline icons (`currentColor`) |
| Stickers (6) | `assets/stickers/{balloon,cake,heart,note,partyhat,sparkle}.svg` | Builder sticker picker → invitation decoration |
| Social avatars (5) | `images/social/{kiara,veer,zoya,myra,ishaan}.webp` | Homepage phone chat demo (`lib/socialShowcase.ts`) |
| Covers runtime copy | `public/assets/...` (root copies) | Preserved per master asset manifest |

**How to add a new cover**: drop an SVG into `assets/covers/`, add the theme entry in `lib/themes.ts` (`id`, `name`, `category`, `colors`, `defaultFont`, `defaultEffect`, `coverPath: '/assets/covers/x.svg'`), and it becomes available to the engine, `/app/templates` and the builder.

### Emoji & decoration sets

- **Emoji pack**: 40-emoji `EMOJI_SET` in `lib/emoji.ts` — builder decoration picker, settings avatar picker (first 16, 44px buttons), invite hero decorations.
- **Invitation decorations**: max `MAX_EMOJI_DECORATIONS = 6` per event; wallpaper variants render through `EmojiWallpaper` (card3d, hero).
- **Mood reactions**: emoji reactions on RSVP and event rooms (❤️🔥 etc., timeline-driven on the demo).

---

## 6. Component design map (which token/asset each component uses)

| Component | Colors | Fonts | Assets | Notes |
|---|---|---|---|---|
| `Navbar` | canvas/text/border, pink notif dot, lime sign-in | Space Grotesk wordmark | `icon.svg` | Phone sheet panel below 640px |
| `GlassDock` | canvas, **lime active fill + ink text** (`itemActive`) | Inter 10px labels | lucide icons | Active logic: `lib/dockNav.ts` |
| `Footer` | canvas/muted, 44px controls, lime/pink mode dot | Inter 12px | — | Legal + locale/mode controls |
| `LegalShell` | `.glass` cards, lime kicker, pink "last updated" dot, ink CTA | Playfair + Inter | lucide icons | Trust pages ToC/rail |
| `EventPreview3D` | theme `--event-card-bg/fg`, white action button | theme font | cover art, emoji wallpaper | timeZone prop, 44px action |
| `InviteCardRenderer` | theme colors + auto-mood color | theme font | theme cover, stickers | The single 3D card everywhere |
| `HomeDemoAnimation` | lime outgoing bubbles, paper/ink incoming, pink/lime notes | Space Grotesk | social avatars, `icon.svg` | Phone banner at 7s, notes restack on narrow screens |
| `Button` | lime primary (ink text), ink secondary, danger | Inter | spinner | 44px min height; tactile Uiverse style |
| `Card`/`Input`/`Badge` | `.glass` / surface, focus rings | Inter | — | Form baseline |

---

## 7. Building a new screen that matches (checklist)

1. Start from `bg-canvas text-foreground`; content max-width `max-w-7xl` with 16px mobile gutters.
2. Headline: `font-serif font-bold` Playfair; body `text-muted` Inter; kickers in a `bg-lime text-ink` pill.
3. Cards: `.glass` (white/raised + concrete border, radius 24) — never hardcode white/dark hex.
4. Primary action: `Button variant="primary"` (lime/ink) or `bg-ink text-paper`; secondary: outline/concrete.
5. Use `--success/--maybe/--declined` for statuses — always with text/icons, never color alone.
6. Every interactive element ≥ 44×44px; focus ring 3px `--focus`; reduced-motion respected.
7. Strings go into `lib/i18n.ts` in **both** English and Hindi.
8. Dates via `lib/dates.ts` with an explicit IANA zone (hydration safety).
9. Assets referenced as `/assets/...`; never invent artwork that doesn't exist in the manifest.
10. Verify at 320/390/768/1024/1440 (`scripts/audit-mobile.mjs`, `scripts/qa-verify.mjs`).
