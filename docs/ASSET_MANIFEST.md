# Inviteo 2.0 — Asset Manifest

> **Rule**: Preserve all existing assets in `public/assets/` and `apps/web/public/assets/`. Never delete, rename, or overwrite original starter files without explicit owner approval. Always reference web assets using `/assets/...` paths.

---

## 1. Brand Assets (`apps/web/public/assets/brand/`)

| Asset Path | Purpose | Format |
|---|---|---|
| `/assets/brand/logo.png` | Live app symbol: lime envelope, pink seal | PNG |
| `/assets/brand/logo-mark.png` | Live browser and Apple touch icon | PNG |
| `/assets/brand/icon.svg` | Earlier app symbol, kept on disk | SVG |
| `/assets/brand/favicon.svg` | Earlier browser icon, kept on disk | SVG |
| `/assets/brand/wordmark-light.svg` | Lowercase `inviteo` wordmark for light surfaces | SVG |
| `/assets/brand/wordmark-dark.svg` | Lowercase `inviteo` wordmark for dark surfaces | SVG |

---

## 2. Starter Event Covers (`apps/web/public/assets/covers/`)

All starter covers are original 4:5 abstract gradient SVGs. Text is never baked into cover artwork; event titles render as accessible HTML over a contrast-checked scrim.

| Asset Path | Theme / Category |
|---|---|
| `/assets/covers/birthday.svg` | Birthday celebration |
| `/assets/covers/wedding.svg` | Wedding / reception |
| `/assets/covers/dinner.svg` | Dinner party |
| `/assets/covers/house-party.svg` | House party |
| `/assets/covers/meetup.svg` | Community meetup |
| `/assets/covers/festival.svg` | Festival / cultural night |
| `/assets/covers/graduation.svg` | Graduation milestone |
| `/assets/covers/trip.svg` | Group trip / getaway |

---

## 3. UI Icons (`apps/web/public/assets/ui/`)

24px viewBox inline-ready SVGs (`currentColor`):
- `/assets/ui/calendar.svg`
- `/assets/ui/check.svg`
- `/assets/ui/guests.svg`
- `/assets/ui/location.svg`
- `/assets/ui/share.svg`

---

## 4. Stickers (`apps/web/public/assets/stickers/`)

Original decorative SVG stickers used in event builder & invitation hero:
- `/assets/stickers/balloon.svg`
- `/assets/stickers/cake.svg`
- `/assets/stickers/heart.svg`
- `/assets/stickers/note.svg`
- `/assets/stickers/partyhat.svg`
- `/assets/stickers/sparkle.svg`

---

## 5. Reference Boards (`reference/` — Non-Runtime)
Reference PNGs in `reference/` and `reference/archive/` are design inspiration only and must never be rendered as application pages.
