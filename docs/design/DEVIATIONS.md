# Amendment 3 deviations

## Measurement
- Canvas: 1586 × 992; measurements use source pixels. Desktop scale: 1440 / 1586. Sharp reports PNG encoding, 3 channels, sRGB, no alpha. The image-tool attachment label was not reliable format metadata.
- Box extents and glyph cap heights are image observations, not original design/source metadata. Font family, optical blur, lighting and 3D camera cannot be uniquely recovered from one image. Noto Sans Arabic and Noto Sans remain local; contract face ID 1 denotes these existing faces.
- Numeric geometry/tokens are in CONTRACT.json. Semantic keys, region identifiers and the explicitly requested HEX strings are the only nonnumeric values. Three source pixels are recorded for each of six surface roles; raster antialiasing makes individual samples nonuniform.
- The reference is desktop-only. The required single-column, 24px-gutter tablet/mobile layout cannot be a pixel match to a uniformly resized desktop image. The harness compares against exactly that requested baseline anyway, without reflowing or masking the baseline. A failed score remains a failed score.

## Content and imagery
- The image's claim “رابط رسمي مؤكد” and fixed 14 December review date cannot certify all entries: evidence levels remain distinct and human review dates are null. Existing truthful copy occupies that slot. Government facts outrank reproducing an unsupported verification claim.
- The housing, Chifa and unemployment card illustrations/labels are reproducible as SVG, but unsupported service claims cannot be invented. Preparation-journey links occupy unsupported transaction destinations; their existing limited-scope copy remains. Deviations are recorded individually with the implementation.
- City/night-sky, coast, monument, and card illustrations are reconstructed as inline SVG approximations of the pictured subjects. No stock photos or replacement icon library is used. The reference itself is never served as page content or a background.
- Mandatory independent-site notice, offline caveat and ODbL credits remain in the footer, below the reference's feature row; the mockup lacks these required disclosures.

## Derived states
- Hover uses the next violet step in the contract; focus is a 2px accent outline with 2px offset; transitions use 180ms and become 0ms for reduced motion. No initial animation is inferred from a still image.
- No per-wilaya text labels are visible in the reference. Names remain accessible link labels; the single marker is positioned in the measured slot. The 69 real boundaries are retained rather than tracing the mockup's inaccurate districts.

## Implementation observations
- Iterations 1–3 used an early WebGL scene. Iterations 4–5 incorrectly reported readiness before a visible draw; screenshot inspection exposed the missing map. Iterations 6–7 explicitly use fallback, and 8 onward confirm real draw calls. All iteration JSON is retained; the image files contain the final capture. These are failed attempts, not accepted renders.
- The hero's final geographic poster simplifies source coordinates at a 2-unit display threshold; the directory map and downloadable geodata retain their existing resolution. Both hero renderers consume the same simplified paths and oblique matrix. Side depth is 28 units; no administrative boundary is invented.
- Three.js/R3F is loaded after pointer/focus interaction, not during initial paint or reduced motion. Shared SVG outlines remain above the WebGL solids for keyboard focus; ring occlusion and photographic lighting still differ from the reference.
- Each iteration targets the largest desktop absolute-error region. Changing section height necessarily shifts later regions; responsive reflow also shifts the baseline crop boundaries. Header wrapping/order received a separate functional correction before the final capture because tablet navigation overlapped the heading and mobile links were clipped. This is a deviation from the strict one-region-only loop.
- The card substitutions are: housing registration → moving preparation; Chifa application → evidenced El Hanaa space; unemployment allowance → activity preparation. Birth extraction retains its existing evidence limitations. No unpublished transaction is implied.
- CSS still includes values not wired to CONTRACT.json and some typography does not follow one uniform responsive factor. These are unresolved fidelity failures, not accepted compliance.
- At 768 and 390, content reflows with 24px gutters. Category items remain a grid rather than individually stacking; this and the source-resize baseline conflict prevent passing the responsive fidelity target.
- Upstream @react-three/fiber 9.8.2 omits LICENSE from its npm package. The MIT notice is retained verbatim in vendor/licences from the upstream v9.8.2 tag and copied into the distribution.

## Final disposition
The twelfth capture has no browser errors, but desktop/tablet/mobile mismatch remains 37.357%/52.818%/43.586%. WebGL/poster mismatch is 1.081%. The loop stopped at its cap; no visual deviation is claimed as owner-approved and no v0.2.0 tag is created. The illustration/font/copy decisions are retained in the attempted implementation for the reasons above; they do not make it an accepted reproduction. See `diff/ACCEPTANCE.md`.
