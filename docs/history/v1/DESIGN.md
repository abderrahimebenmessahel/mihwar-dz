# Design measurements and outcome — 2026-12-16

Amendment 3 supersedes the earlier palette-only design. Source: the owner's 1586×992 PNG. The measured contract and five ordered crops were committed as `9d4a7ad` before component changes. Crop reconstruction matches the original RGBA pixels exactly. The source image is never used as an app background or page content.

`design/CONTRACT.json` records element boxes, three samples per surface role, type/cap-height estimates, radii, shadows, gradients and map projection. Measurements are image observations, not access to the original font or camera. `Base.astro` exposes contract colors as custom properties; `reference.css` controls homepage composition. The implementation still contains values outside the contract and does not meet the all-token requirement.

| Element | Measured intent / implementation |
| --- | --- |
| Composition | Header, hero, categories, three lower panels, footer; desktop scale 1440/1586 |
| Palette | Contract samples for page/surface/border/text/accent/glow; violet map top #3E06C3 and side #24005C |
| Type | Local Noto Sans Arabic/Noto Sans 400/700; measured title 52 source px; requested responsive factors .72/.60 are incompletely applied |
| Shape | Contract card/panel radius 20, pill 32, chip 16, border 1 source px |
| Effects | Contract shadow offset 0/12, blur 30, alpha .38; glow blur 22, alpha .45; implementation approximation is documented |
| States | 180ms transitions, zero under reduced motion; 2px accent focus outline/offset; hover in the violet family |
| Responsive | 24px gutters and stacked major sections; category grid and inconsistent text scaling remain deviations |

The homepage uses three.js + R3F extrusion only after pointer/focus interaction, rendering on demand. Its SVG poster shares the 69 real source paths and oblique matrix, with hero-only 2-unit display simplification and depth 28. SVG links remain keyboard operable above the solids; a text/list equivalent remains reachable. The directory map and source geodata keep their existing resolution and ODbL credit. Reduced motion or unavailable WebGL retains SVG. Initial page and service-worker JavaScript totals 29,177 gzip bytes; the WebGL chunk is deferred and excluded from precache.

City/coast/monument/card imagery is approximated with inline SVG. Local fonts, geographic boundaries and truthful evidence wording visibly differ from the mockup. These differences, and implementation gaps, are listed in `design/DEVIATIONS.md`.

The 12-iteration loop is exhausted: desktop 37.357%, tablet 52.818%, mobile 43.586%, versus limits 1.5%/3%/3%. WebGL/poster difference is 1.081%. This is a failed fidelity attempt, not an accepted M2 reproduction. See `design/diff/ACCEPTANCE.md` for the five largest regions and the three diff images. No v0.2.0 tag was created.

