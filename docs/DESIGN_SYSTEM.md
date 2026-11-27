# Inviteo 2.0 — Design System Specification

---

## 1. Visual Direction

- **Style**: Editorial glassmorphism, high-contrast typography, generous whitespace, image/gradient-led invitation cards.
- **Host vs. Guest Separation**:
  - **Host Workspace (`/app/*`)**: Clean, structured productivity surfaces with opaque form controls and clear status indicators.
  - **Guest Invitation (`/i/[token]`)**: Expressive, full-bleed themed canvas driven by the Theme Engine, with a sticky mobile RSVP bar.
- **Mobile-First Breakpoints**:
  - Primary target: **390px** (iPhone 14/15/Android standard).
  - Minimum supported: **320px** (zero horizontal overflow).
  - Tablet: **768px** (`md`), **1024px** (`lg`).
  - Desktop: **1280px–1440px** (`xl`, `max-w-7xl`).

---

## 2. Core Tokens (`packages/tokens/theme.css`)

Experimental Pop app chrome. Day Mode is Warm Paper. After Hours is Ink. Lime stays a fill in both modes. These are not inverses of each other.

| Token                 | Day Mode        | After Hours          | Usage                                                     |
| --------------------- | --------------- | -------------------- | --------------------------------------------------------- |
| `--canvas`            | `#F5F2EA` paper | `#151515` ink        | App background                                            |
| `--text`              | `#151515` ink   | `#F5F2EA` paper      | Primary text                                              |
| `--muted`             | `#6E6E6E`       | `#878787`            | Secondary text. `#777777` fails 4.5:1 on both backgrounds |
| `--primary`           | `#D7FF00` lime  | `#D7FF00` lime       | Primary fill only                                         |
| `--on-primary`        | `#151515` ink   | `#151515` ink        | Text on lime                                              |
| `--solid` / `--glass` | `#FFFFFF`       | `#221F1C` raised ink | Opaque cards. No blur                                     |
| `--border`            | `#777777`       | `#777777`            | Hairline. Passes 3:1 on paper, white, and ink             |
| `--focus`             | `#151515`       | `#D7FF00`            | 3px focus ring                                            |
| `--pink`              | `#FF3D9A`       | `#FF3D9A`            | Sticker fill with ink text. Not body text on paper        |
| `--success`           | `#047857`       | `#6ee7b7`            | Going / confirmed                                         |
| `--maybe`             | `#92400e`       | `#fcd34d`            | Maybe / waitlist                                          |
| `--declined`          | `#b91c1c`       | `#fda4af`            | Declined / error                                          |

Footer and settings colour control: **Day** and **After Hours**. The light/dark toggle still sets the same appearance. Invitation themes keep their own palettes.

---

## 3. Inviteo 2.0 Theme Engine (Phase 2)

Every invitation theme is a single typed configuration object (`InviteThemeConfig`) consumed by both the Event Builder preview and `/i/[token]`:

```ts
export interface InviteThemeConfig {
  id: string;
  name: string;
  category: 'celebration' | 'minimal' | 'editorial' | 'nightlife' | 'cultural' | 'outdoor';
  colors: {
    canvas: string;
    surface: string;
    text: string;
    muted: string;
    primary: string;
    onPrimary: string;
    border: string;
  };
  typography: {
    displayFont: string;
    bodyFont: string;
  };
  coverPath: string;
  defaultEffect: BackgroundEffectId;
  buttonStyle: 'pill' | 'rounded' | 'sharp' | 'glass';
  isDark: boolean;
}
```

- **20 Selectable Themes**: Extending the 8 existing covers (`birthday`, `wedding`, `dinner`, `house-party`, `meetup`, `festival`, `graduation`, `trip`) with 12 additional curated theme configurations (e.g., `midnight-disco`, `chai-evening`, `rooftop-sunset`, `minimal-ink`, `neon-arcade`, `garden-brunch`, `diwali-glow`, `monsoon-jazz`, `retro-polaroid`, `velvet-gala`, `beach-bonfire`, `studio-loft`).
- **Font Selector**: 6 curated font pairings (e.g., Inter, Playfair Display, Space Grotesk,Fraunces, Plus Jakarta Sans, JetBrains Mono) with `Noto Sans Devanagari` fallback for Hindi.
- **Background Effects Selector**: `none`, `aurora-glow`, `subtle-grain`, `starfield`, `floating-orbs`, `confetti-shimmer` — all respecting `prefers-reduced-motion: reduce`.
- **Random Theme Generator**: One-tap shuffle across theme + font + background effect.

---

## 4. Accessibility & Motion Rules

- **Touch Targets**: Minimum `44px × 44px` on all interactive controls, especially mobile sticky RSVP bars and bottom sheets.
- **Focus**: `outline: 3px solid var(--focus); outline-offset: 3px;` via `:focus-visible`. Day uses ink. After Hours uses lime, which clears the ink canvas.
- **Reduced Motion**: Global `@media (prefers-reduced-motion: reduce)` disables animations/transitions; homepage illustrative animation pauses when off-screen via `IntersectionObserver`.
- **No Color-Only Status**: All RSVP pills (`Going`, `Maybe`, `Declined`, `Waitlist`) render both icon/emoji and text label.

---

## 5. Approved Uiverse V3 Components

1. **Directional RSVP Controller V3** (`components/rsvp/DirectionalRsvp.tsx` + `.module.css`) — _From Uiverse.io by GreyD097 (MIT)_. 200px circular metallic enclosure, 155px recessed handle, 102px mechanical button, 85px inner surface, four 8px raised dots, amber illuminated chevrons (`#e3a560`), 250ms 3D tilt, bounded `≥44px` hit targets, UP=`going`, LEFT=`declined`, RIGHT=`maybe`, DOWN=`Confirm RSVP`.
2. **WashingMachine + FeedbackState** (`components/feedback/WashingMachine.tsx` + `FeedbackState.tsx`) — _From Uiverse.io by Shoh2008 (MIT)_. 120×150px animated washing machine for active loading; `.paused` state for empty/network-error/404 with real retry & navigation actions.
3. **AnimatedFace** (`components/feedback/AnimatedFace.tsx` + `.module.css`) — _From Uiverse.io by preet_7613 (MIT)_. `viewBox="0 0 320 380"` expressive SVG face for password-protected, restricted, or expired invitations.
4. **EventPreview3D** (`components/events/EventPreview3D.tsx` + `.module.css`) — _From Uiverse.io by Smit-Prajapati (MIT)_. Compact V4 spec: `180–220px` desktop / `144–168px` mobile, `1000px` perspective, resting tilt `rotateY(-9deg) rotateX(5deg)`, `rotate3d(.5,1,0,30deg)` hover, compact depth hierarchy (`25px`/`15px`/`10px` + `40px` date badge), semantic `<Link>` action, used across Homepage, Host Dashboard, Calendar, and Event Editor mini preview.
5. **GlassDock** (`components/navigation/GlassDock.tsx` + `.module.css`) — _From Uiverse.io by mymiamo (MIT)_. 520px max-width floating dock for `/` and `/app/*` (Home, Events, Themes, Create, Calendar, Profile), opaque surface, lime selected pill, `aria-current="page"`, and safe-area support.

## 6. Homepage feature-card refinement (owner request, 2026-11-26)

Keep the four Curated Design Themes cards unchanged. Replace the three flat How It Works panels with the shared EventPreview3D component using its optional featureStep variant. Preserve the titles and descriptions, patterned white frame, 1000px perspective, raised badge, resting tilt, 30° hover and reduced-motion behavior. Use STEP 01–03 badges instead of fictional dates; show full descriptions and real links to the editor, sample RSVP and host workspace. Compact feature variant max width 260px desktop / 240px mobile; one column below md, three above. Do not delete or modify cover and sticker assets. No change to event cards, RSVP, database or auth.

## 7. Homepage conversation vignette (owner request, 2026-11-26)

Replace the iMessage-like product-script simulation with an original warm-paper group conversation titled The Saturday Club. Natural short messages, compact avatar initials, timestamps, lightweight typing dots, one actual shared EventPreview3D invitation (Rooftop Supper, raised date badge, hover/focus depth, link to /sample) and later fictional reactions/calendar activity; explicit demo label. Use a fixed-height scrollable transcript, visible progress and replay/previous/play/pause/next controls. Pause offscreen, on pointer interaction and keyboard focus, with manual navigation for reduced motion. No real messaging or backend writes. Preserve existing themes and feature cards.

## 8. Transparent floating homepage conversation (latest owner direction)

Supersedes the enclosed chat panel in section 7: no enclosing background, border, chat window, scrolling transcript or fixed overlay. Use a full-width bounded three-column scene: two natural friend messages at each side near safe page edges, persistent compact EventPreview3D centrally, raised date badge and sample link. Mobile uses two message columns above and below the central invitation. Scene transitions stop on scroll, offscreen, hidden tab, hover and reduced motion; manual controls remain. Nothing covers content outside the section. Clearly label demo. Preserve the curated themes and three 3D feature cards.
