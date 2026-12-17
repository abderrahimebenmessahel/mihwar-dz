# Design reference

The owner's existing `reference.png` was inspected on 2026-12-16. Do not replace it.
The original path remains ignored by Git. Amendment 3 explicitly requires measured crops and visual diffs: five ordered crops in `regions/` reconstruct the original RGBA pixels exactly, so CI does not depend on the local original. These fixtures are not app assets and are not relicensed as project artwork.

The measured contract was committed before component changes. See `../DESIGN.md`, `DEVIATIONS.md` and `diff/ACCEPTANCE.md`: all three fidelity thresholds failed after 12 iterations, so v0.2.0 remains blocked.
