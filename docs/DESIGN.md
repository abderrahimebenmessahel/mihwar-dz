# Design extraction — 2026-12-16

Source: the owner's existing `docs/design/reference.png`, 1586 × 992. This image was
read, not regenerated. The following palette values are visual approximations;
no claim is made that they were sampled pixel-for-pixel.

| Token | Reference direction | Intended M2 use |
| --- | --- | --- |
| background | Near-black indigo, approximately #08031f | Page canvas |
| surface | Indigo-violet, approximately #1b1046 | Navigation, cards |
| primary | Saturated violet, approximately #8c35f5 | Calls to action, selected category |
| highlight | Lavender, approximately #d6a8ff | Headline emphasis, outline icons |
| foreground | Near-white, approximately #fbf8ff | Text |
| secondary | Pale lavender, approximately #d6cce8 | Descriptions |
| success | Mint/cyan, approximately #60efd0 | Verified evidence indicators only |
| radius | 18–26 px cards, pill buttons | Cards and search |
| shadow | Restrained violet glow | Focused feature card; never text contrast |

The reference has RTL navigation, a right-aligned two-line heading, a wide search
bar, a horizontal category strip, lower service cards, a wilaya selector and a
left-side reassurance panel. Its map is visibly extruded; WebGL is optional, not
required. The default implementation should remain a geographic SVG with real
focusable links and an always-available list, avoiding a fabricated 69-region shape.

Typography: locally packaged Noto Sans Arabic and Noto Sans, weights 400/700.
Planned type scale: 14, 16, 20, 24, 36, 52 px with responsive clamping and generous
Arabic line height. M0 currently uses 16 px base, 22 px sections and 29–54 px titles.

Motion: no animation in M0. M2 micro-interactions must stay below 300 ms and disappear
under prefers-reduced-motion. Decorative glow must not carry information. Text over
imagery requires a solid scrim. Do not copy reference claims about verification,
unemployment allowance or offline availability before those features and sources exist.

Current neutral tokens live in `src/styles/global.css`; they deliberately do not claim
M2 visual completion. The reference city photos and decorative 3D assets are not
extracted or redistributed because their licences are unverified.
