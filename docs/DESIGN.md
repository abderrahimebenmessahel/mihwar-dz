# Design source and measured contract

The sole editable visual reference is the owner-provided React export in `design/ai-studio/`. The source styles were read from `src/styles/tokens.css`, `src/index.css`, and the map and layout components. The immutable originals captured before the port are in `design/baseline/{ar,fr}/{screen}/{viewport}.png`.

## Palette and surfaces

| Token | Value | Use |
| --- | --- | --- |
| `--surface-canvas` | `#080416` | Page background |
| `--surface-plate` | `rgba(16, 10, 38, 0.72)` | Deep panels |
| `--surface-card` | `rgba(255, 255, 255, 0.055)` | Cards |
| `--surface-card-hover` | `rgba(255, 255, 255, 0.105)` | Hovered cards |
| `--surface-sheet` | `rgba(16, 10, 38, 0.88)` | Product sheet |
| `--surface-input` | `rgba(255, 255, 255, 0.065)` | Inputs |
| `--surface-overlay` | `rgba(5, 2, 16, 0.76)` | Modal backdrop |
| `--border-hairline` | `rgba(255, 255, 255, 0.14)` | Card and section rules |
| `--border-subtle` | `rgba(255, 255, 255, 0.22)` | Controls and active surfaces |
| `--border-strong` | `rgba(221, 214, 254, 0.38)` | Emphasized boundaries |
| `--border-accent` | `rgba(216, 180, 254, 0.78)` | Hover and focus boundary |
| `--text-primary` | `#FFFFFF` | Headings and primary copy |
| `--text-secondary` | `#E4DEF9` | Descriptions |
| `--text-muted` | `#B8AEDB` | Metadata and captions |
| `--accent-primary` | `#8B5CF6` | Main violet |
| `--accent-hover` | `#A855F7` | Hover violet |
| `--accent-bright` | `#E2C6FF` | Icons, labels, focus accent |
| `--accent-cyan` | `#38BDF8` | Cool ambient accent |
| `--accent-magenta` | `#EC4899` | Warm ambient accent |
| `--status-success` | `#34D399` | Explicit free status |
| `--status-warning` | `#FBBF24` | Warning status |
| `--status-error` | `#FB7185` | Error status |
| `--gradient-cta` | `#EC4899 → #8B5CF6 → #4F46E5` | Primary actions and selected navigation |

The page canvas is layered with pink, cyan, violet and indigo radial gradients and a 28px white-dot grid. Glass surfaces use a 155-degree translucent gradient, 14px backdrop blur and the card shadow. The sheet has a darker translucent fill and a larger shadow.

## Typography and dimensions

| Role | Family | Size / line height |
| --- | --- | --- |
| Arabic | IBM Plex Sans Arabic, Tajawal, Noto Sans Arabic, system sans-serif | body `0.95rem`, `1.72` |
| French | Plus Jakarta Sans, IBM Plex Sans, system sans-serif | body `0.95rem`, `1.56` |
| Codes and counts | JetBrains Mono, system monospace | tabular numerals |
| Hero | locale family | `clamp(1.75rem, 3.1vw, 2.65rem)`, `1.3` |
| H1 | locale family | `clamp(1.38rem, 2.3vw, 1.92rem)`, `1.4` |
| H2 / H3 | locale family | `1.18rem` / `0.98rem` |
| Small / extra small | locale family | `0.83rem` / `0.75rem` |

Spacing follows 4, 8, 12, 16, 20, 24, 32, 40, 48 and 64px. Surface radii are 8, 12, 18, 24 and 28px; pills use `9999px`.

## Map anatomy

The map is the original inline SVG assembled from 69 administrative paths in a `600 × 540` viewBox. Four offset silhouette copies form the dark extruded slab; the top layer has a violet gradient and bright rim. Focusable paths sit above the slab. Curved, luminous network arcs radiate from Algiers to 12 regional hubs, with beacon circles at the endpoints. The 3D plate uses CSS perspective with `rotateX(26deg) rotateZ(-2deg)`, changing to `rotateX(18deg) rotateZ(-1deg)` below 768px. All labels are HTML callouts over the SVG; they are not SVG text. A searchable 69-wilaya list is available separately.

## Motion

| Interaction | Timing |
| --- | --- |
| Wilaya reveal | 9ms per-path stagger, 320ms settle |
| Card and control hover | 160–240ms |
| Sheet entrance | 260ms |
| List entrance | 240ms, 24ms per-item stagger |
| Press scale | `0.982` |

The source uses `cubic-bezier(0.16, 1, 0.3, 1)` for settling and `cubic-bezier(0.22, 1.08, 0.36, 1)` for the sheet. `prefers-reduced-motion: reduce` disables animation and reduces transition duration to near zero.

## Baseline record

P0 captured home, wilaya, catalogue, open product sheet, empty search and 404 screens for Arabic and French at 1440×900, 768×1024 and 390×844. `scripts/capture-baseline.mjs --verify` independently recaptured and pixel-compared all 36 screens; all measured 0.00% against the untouched source export. Baselines are read-only and are committed separately from implementation changes.

## Amendment 4 repeatable gates

`design/fixtures/{apps,i18n,categories}.fixture.ts` freezes the original `b6080b9` content. `/__fixture/{ar,fr}/{screen}/` renders the production components with that content and neutralized outbound URLs. Fixture pages are noindexed and excluded from sitemap generation. Astro's French fallback may also emit noindexed `/fr/__fixture/` copies; these are excluded identically.

- A: `pnpm visual:diff` builds and compares the 36 same-content screenshots against immutable PNGs.
- B/C: `pnpm visual:contract` compares exact typography, surfaces, borders, padding, gaps, shadows and backdrop filters, then geometry within 2px and exact column counts. `pnpm visual:contract --production` checks production styles too, using the matching original web-only CTA variant.
- D: start the original export at port 3000, then `pnpm visual:production`. It compares production screenshots with original PNGs after masking text rectangles from both renders; this is informational only.

Computed contracts are write-once files. The retained first contract had incorrect generic selectors; `style-contract-v2.json` captures the corrected original components, and `web-button-contract.json` records the original ECCP web-only primary action. Both freeze scripts refuse overwrites. No baseline PNG has been modified.

For full-page capture, scripts force `content-visibility:visible` on result cards so Chromium paints offscreen descendants. This only removes offscreen paint skipping during capture; it does not change styles, layout, text or pixels already rendered. Gate A has no image/text masking. Performance tests retain runtime `content-visibility:auto`.
