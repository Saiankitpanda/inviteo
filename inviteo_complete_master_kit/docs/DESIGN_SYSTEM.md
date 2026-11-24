# Responsive web UI and glassmorphism design system
## Direction
Premium editorial invitation experience, restrained frosted glass, generous whitespace, image-led events. Do not copy Apple branding. Use opaque surfaces for dense tables/forms. Distinguish host productivity UI from emotionally expressive invitation pages. Brand remains configuration-driven.
## Tokens
| Token | Light | Dark |
|---|---|---|
| canvas | #F5F3FF | #10111D |
| text | #17152B | #F4F3FA |
| muted | #59566D | #B9B7CA |
| primary | #6D28D9 | #C4B5FD |
| primary-on | #FFFFFF | #21113D |
| glass | rgba(255,255,255,.78) | rgba(30,30,48,.86) |
| border | rgba(255,255,255,.85) | rgba(255,255,255,.16) |
| success text | #047857 | #6EE7B7 |
| maybe text | #92400E | #FCD34D |
| declined text | #B91C1C | #FDA4AF |
Accent themes: Amethyst #6D28D9, Emerald #047857, Sapphire #1D4ED8, Ruby #BE123C. Decorative lavender #E9D5FF, mint #A7F3D0, blush #FBA8C4, indigo #6366F1. Verify contrast over actual composited surfaces; these are proposed tokens, not measured compliance.
Typography Inter + Noto Sans Devanagari fallback. Display 48/56 desktop, 36/44 mobile; H1 36/44, H2 28/36, H3 20/28, body 16/24, label 14/20, caption 12/16. Spacing 4/8/12/16/24/32/48/64. Radius 8/12/16/24/full. Blur 12–20px selectively; disable expensive nested blur and provide solid fallback.
```css
.glass { background: var(--glass); border: 1px solid var(--border); border-radius: 24px; box-shadow: 0 8px 32px rgba(30,20,70,.08); }
@supports (backdrop-filter: blur(16px)) { .glass { backdrop-filter: blur(16px); } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
```
## Layout
Mobile 320–767: one column, 16px gutters, sticky RSVP respecting safe area, compact bottom host nav. Tablet 768–1279: two columns where practical, collapsible navigation. Desktop ≥1280: 12-column grid, 24px gutters, max 1440px, sidebar host navigation. All routes responsive; no separate mobile site. Test 320/360/390/768/1024/1440.
## Screen specifications
| Route | Desktop | Mobile |
|---|---|---|
| / | Glass header, editorial hero, invite preview, template gallery, how it works | stacked hero, full-width CTA, scrollable themes |
| /login | centered auth card | full width, OTP keypad friendly |
| /app | sidebar, next event hero, event cards, RSVP summary | next event + cards; bottom nav |
| /app/events | grid/list with filters | stacked cards, filter sheet |
| /app/events/new | two-pane wizard + live preview | sequential steps, sticky Next, preview tab |
| /app/events/[id] | workspace tabs Overview, Guests, Updates, Reminders, later Space | scrollable tabs, prominent Share |
| /i/[token] | photo-led invite, sticky RSVP panel, date/location/details | immersive cover, sticky RSVP, no host nav |
| /app/settings | profile, appearance, theme, language, privacy | stacked settings |
| /app/templates | filterable template gallery | horizontal category chips, two-column cards |
Guest details: show only permitted information, name entry after RSVP selection, optional +1, confirmation and change response. Host guests: search, statuses, pending, headcount, restricted contacts. Event builder: template → details → style → privacy → preview/publish; allow back without data loss. Reminder composer: audience, message, date/time, channel, delivery status. Later Space: polls, shared links, playlist, announcements, album.
## Reusable components
AppShell, GlassPanel, Button, Input, Select, Dialog, Sheet, Tabs, EventCard, TemplateCard, InviteHero, RSVPControl, GuestRow, StatusPill, StatCard, ShareDialog, ReminderComposer, LocationBlock, EmptyState, Skeleton, ErrorState, Toast, ThemeProvider, LocaleProvider. Document variants, keyboard behavior, loading/disabled/focus and error states. RSVP statuses must include text/icons, not color alone.
## Content and accessibility
English and Hindi string dictionaries; no hardcoded user-facing labels. Use actual translated copy, accessible forms and live status announcements. Cover art must be licensed or original. Keep glass backgrounds static, no autoplay audio, and no advertising inside the critical guest RSVP flow.
