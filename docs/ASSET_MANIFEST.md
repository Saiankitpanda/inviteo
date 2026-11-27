# Asset manifest (Inviteo V2)

| File | Purpose | Occasion | Provenance | Notes |
|---|---|---|---|---|
| `apps/web/public/assets/brand/icon.svg` | Primary symbol | Brand | Existing | Untouched original |
| `apps/web/public/assets/brand/wordmark-light.svg` | Light wordmark | Brand | Existing | Untouched original |
| `apps/web/public/assets/brand/wordmark-dark.svg` | Dark wordmark | Brand | Existing | Untouched original |
| `apps/web/public/assets/brand/favicon.svg` | Favicon | Brand | Existing | Untouched original |
| `apps/web/public/assets/brand/v2/inviteo-symbol.svg` | V2 symbol copy | Brand | Derived from icon.svg | Additive path |
| `apps/web/public/assets/brand/v2/inviteo-wordmark.svg` | V2 wordmark | Brand | Derived from wordmark-light | Additive |
| `apps/web/public/assets/brand/v2/inviteo-wordmark-dark.svg` | V2 dark wordmark | Brand | Derived from wordmark-dark | Additive |
| `apps/web/public/assets/brand/v2/favicon.svg` | V2 favicon path | Brand | Derived | Additive |
| `apps/web/public/assets/brand/v2/inviteo-monochrome.svg` | Mono mark | Brand | Derived from icon | Additive |
| `apps/web/public/assets/covers/*.svg` | Event covers | Occasions | Existing | Untouched |
| `apps/web/public/assets/media/group-chat-demo.mp4` | Landing product demo master | Product | Provided chat animation | Full-quality fallback |
| `apps/web/public/assets/media/group-chat-demo-720.mp4` | Landing product demo (web) | Product | Re-encoded from master | Default on ≤4GB / mobile (~2.4MB) |
| `apps/web/public/assets/media/group-chat-demo-poster.jpg` | Demo poster for instant paint | Product | Frame extract from master | Preloaded in layout |
| `apps/web/public/assets/previews/*.png` | Carousel invitation posters | Product | Generated local previews | Optional / legacy |

Landing uses EventPreview3D carousels (lazy-mounted) + adaptive SiteAtmosphere.
