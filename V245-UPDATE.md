# DHAKA CITY RIDER V245 — Vehicle silhouette and flyover wheel contact

Cumulative patch for V243 or V244. Extract into the existing repository root and replace matching paths. V244 marker-contact and traffic-flow fixes are included. This patch contains changed source, version metadata, tests and release notes only; existing assets, saved progression and audio are preserved.

## Vehicle models
- Motorcycles and bicycles retain recognizable open wheels, frames and rider silhouettes at distance. Far two-wheelers use a single merged vertex-colored render mesh rather than a box placeholder.
- Sedan and SUV models share consistent body, cabin and wheel geometry and paint between near and far levels of detail. Close models retain finer details. Existing LOD hysteresis prevents frequent switching.
- Flyover pose follows the actual rendered road surface and wheel positions, including grade transitions and changes in heading. Player and AI use the same wheel-contact fitting for bridge segments; ground steering and driving physics are unchanged.

## Validation
- Complete automated test suite: 665 passed, zero failed.
- Production build, offline precache and branding validation passed.
- Regression coverage includes bike/bicycle silhouettes, car body/cabin consistency, actual player CNG/car and AI wheel anchors on all three flyovers in both directions, including angled headings and slope transitions.
- Mobile gameplay and GPU frame-time verification remain pending. No physical phone test was performed.
