# DESIGN.md — مِحور / Mihwar DZ

## 1. Chosen Direction
**«المِحور الزجاجي الحي» (2026 Vibrant Glassmorphism & Official 69-Wilaya 3D Atlas)**

Fusing an authentic, OpenStreetMap-derived 69-wilaya 3D extruded Algeria network slab (`public/maps/wilayas-69.svg`) with frosted translucent Glassmorphism cards (`backdrop-filter: blur(14px)` + specular top edges) over vibrant midnight magenta-violet-cyan ambient gradients (`#080416` canvas, `#EC4899` / `#8B5CF6` / `#38BDF8`), Mihwar DZ pairs civic clarity with 2026 interactive depth. Every entry answers three concise questions (what it does, who it is for, how to start) and provides direct web/app links on both 1440px desktops and 390px smartphones.

---

## 2. Palette Table

| Token | Value | Role | Contrast Notes |
| --- | --- | --- | --- |
| `--surface-canvas` | `#080416` | Deep midnight royal canvas with vibrant multi-hue ambient orbs | Dark architectural depth |
| `--surface-card` | `rgba(255, 255, 255, 0.055)` | Frosted translucent glass cards + `blur(14px)` | Thin `0.14` alpha glass border |
| `--surface-card-hover` | `rgba(255, 255, 255, 0.105)` | Hover elevation with specular top rim highlight | Crisp depth transition |
| `--surface-sheet` | `rgba(16, 10, 38, 0.88)` | Frosted modal / mobile bottom sheet | High legibility |
| `--text-primary` | `#FFFFFF` | Headlines & product titles | >15:1 contrast |
| `--text-secondary` | `#E4DEF9` | Descriptions, taglines & secondary copy | >11:1 (WCAG AAA) |
| `--text-muted` | `#B8AEDB` | Unboxed metadata separators & counters | >6.2:1 (WCAG AA+) |
| `--gradient-cta` | `linear-gradient(135deg, #EC4899 0%, #8B5CF6 48%, #4F46E5 100%)` | Primary buttons, active nav & active filters | Paired with `#FFFFFF` label |
| `--accent-bright` | `#E2C6FF` | Icons, active strokes & focus highlights | High-visibility violet |
| `--status-success` | `#34D399` | "مجاني / Gratuit" semantic label | Paired with explicit text |
| `--status-error` | `#FB7185` | 404 / error state | Paired with icon & text |

---

## 3. Type Scale & Arabic Typography
- **Arabic Primary**: `IBM Plex Sans Arabic`, fallback `Tajawal`, `Noto Sans Arabic`, `system-ui`
- **French / Latin**: `Plus Jakarta Sans`, fallback `IBM Plex Sans`, `system-ui`
- **Codes & Counts**: `JetBrains Mono` with `font-variant-numeric: tabular-nums` and Western digits (`01`–`69`).
- **Scale**:
  - Hero: `clamp(1.75rem, 3.1vw, 2.65rem)`, line-height `1.3`
  - H1: `clamp(1.38rem, 2.3vw, 1.92rem)`, line-height `1.4`
  - H2: `1.18rem`, line-height `1.4`
  - Body (Arabic): `0.95rem`, line-height **`1.72`** (`1.56` in French)
  - Meta / Captions: `0.75rem`–`0.83rem`

---

## 4. Spacing, Radii & Motion
- **Spacing scale**: `4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64 px`
- **Radii**: Frosted glass tiles (`12px`–`24px`), capsule nav & toggle pills (`9999px`), and `28px` sheet radius.
- **Motion**:
  - Map entry illumination: `9ms` stagger per wilaya, settling in `320ms` (`cubic-bezier(0.16, 1, 0.3, 1)`).
  - Micro-interactions (hover lift `-translate-y-1`, icon scale, press compression `scale(0.982)`): `160ms–240ms` (`<= 300ms`).
  - Sheet spring: `260ms` `cubic-bezier(0.22, 1.08, 0.36, 1)`.
  - `prefers-reduced-motion: reduce` disables animations and transitions cleanly.

---

## 5. Map Anatomy (`<WilayaMap>`)
- **Official 69-Wilaya Administrative Boundaries**: Built from OpenStreetMap administrative polygons (`public/maps/wilayas-69.svg` & `src/data/wilayas.ts`) covering all 69 wilayas (`01`–`69`, including codes `59`–`69` from Law n° 26-06) with topological shared-arc simplification so neighboring borders align seamlessly with zero gaps.
- **3D Extruded Slab & Map-First Wilaya View**: CSS `perspective(1080px)` + `rotateX(26deg)` (`18deg` on mobile) over a subtle coordinate grid, radiating curved network arcs from Algiers to regional hubs. On the Wilayas route (`الولايات`), the quick-wilaya selector bar and interactive map always render first at the top on mobile/tablets (and sticky side-by-side on desktop) so users choose any wilaya before scrolling through apps.
- **Accessibility**: All 69 `<path>` elements are keyboard-focusable (`tabIndex={0}`, `Enter`/`Space`) with Arabic/French `aria-label` counts; hover/focus labels render in HTML outside `<svg>`; permanent searchable 69-wilaya popover, top dropdown switcher, and `"الجزائر ككل"` national reset.

---

## 6. Three Signature Visual Decisions
1. **Authentic 69-Wilaya 3D Luminous Network Slab**: Real administrative polygons extruded in violet-magenta depth with Algiers hub arcs and floating frosted Glassmorphism callouts.
2. **Vibrant Multi-Hue Glassmorphism & Cross-Device Navigation**: Frosted translucent surfaces (`blur(14px)` + specular top rim) catching pink/violet/cyan ambient light, paired with a top segmented bar on desktop/tablet and a floating thumb-zone Glassmorphism dock on mobile (`الرئيسية` / `كل التطبيقات` / `الولايات`).
3. **Map-First Regional Filtering & Three-Fact Sheet**: Immediate wilaya map + quick-switch pills at the top of the Wilayas screen, leading cleanly into direct action cards and the focused three-fact `<AppSheet>`.
