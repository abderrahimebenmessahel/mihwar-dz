# Amendment 3 — failed after 12 iterations

Canvas: 1586×992. The contract and five ordered crops were committed before component edits. At the time, reconstructing the crops produced the original RGBA pixels exactly. The harness uniformly resized that source to each viewport width, top-aligned it and padded with the sampled background. It used pixelmatch threshold 0.1, excluded antialias differences and applied no masks. The reference canvases and exact-source crops were removed from the current tree during the 2026-12-21 public-source audit; earlier Git commits still contain them.

| Viewport | Final mismatch | Required maximum | Result | Diff |
| --- | ---: | ---: | --- | --- |
| 1440×900 | 37.357% | 1.5% | Fail | [Desktop](desktop.png) |
| 768×1024 | 52.818% | 3% | Fail | [Tablet](tablet.png) |
| 390×844 | 43.586% | 3% | Fail | [Mobile](mobile.png) |

The visual loop stopped at iteration 12. No threshold was relaxed and no v0.2.0 tag was created. All 12 JSON reports are in `iterations/`; final screenshots, full-page captures and diffs were adjacent to the removed references. CI produces its own capture on each run; the committed iteration reports preserve the local development measurements.

The five largest remaining desktop regions by absolute pixel error are:

| Rank | Region | Error pixels | Region mismatch | Remaining discrepancy |
| --- | --- | ---: | ---: | --- |
| 1 | Hero | 193572 | 42.540% | City illustration, lighting, map projection/glow and title metrics differ |
| 2 | Panels | 180421 | 38.083% | Artwork, copy, density, typography and panel effects differ |
| 3 | Footer | 48366 | 34.987% | Skyline, feature typography and placement differ |
| 4 | Categories | 41603 | 29.183% | Icon depth, tile geometry, labels and arrow placement differ |
| 5 | Header | 20087 | 23.249% | Logo, language selection, icon placement and spacing differ |

All three captures recorded actual WebGL draw calls and zero browser errors. Desktop SVG-poster/WebGL mismatch is 1.081%; the [map diff](map.png) and both renders are retained. The harness uses a 3% poster guard, which is an implementation choice; the amendment did not provide a numerical poster tolerance, so this is not a claim of exact equivalence.

The required single-column responsive reflow differs structurally from the required width-resized desktop baseline. That conflict remains visible in the tablet/mobile scores; it does not explain away the desktop failure. Token coverage, text scaling, category stacking, a cross-region header correction and source/copy substitutions are disclosed in [DEVIATIONS.md](../DEVIATIONS.md). The three retained illustration/font/copy choices are not owner approval of fidelity.

Functional verification passed independently: build/typecheck, 24 unit tests, 27 browser tests, content/host/licence/runtime-release gates, Worker compilation, Lighthouse performance 94/100/100 and accessibility 100/100/100. Initial JS is 29,177 gzip bytes. Cloudflare remains unconfigured. Reproduce with `pnpm check` then `pnpm visual:diff`; the latter exits 1 while these failures remain.
