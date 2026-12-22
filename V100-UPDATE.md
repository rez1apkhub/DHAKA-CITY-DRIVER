# DHAKA CITY DRIVER — V100 cumulative update
Based on V99. This release includes V98, V99 and V100 changes, and overlays the previously deployed V97 source repository. Keep all files not included in this patch. Extract/upload at the repository root (including hidden .github workflows). Existing save key, app ID, icon and player progression are unchanged.

## V100 changes
- Low-cost traffic silhouettes distinguish trucks (cab/cargo), buses (windows, color stripes/double-decker), CNG (three wheels), cars, bikes and rickshaws. Existing near vehicle models, speed caps and physical bounds remain intact. Repeated proxy parts are instanced and disposed with the traffic mesh.
- Child activity actors have distinct head proportions and no adult beard. More architectural entrance canopies, vertical fins and storefront framing, with additional pavement surface scuffs. These are original stylized procedural visuals, not photorealistic scans.
- Static lot transforms are frozen within movable slots. Each slot holds a bounded pair of near/far clones for its current variant, reusing them during LOD switches instead of allocating a new clone on each transition. The old variant is released. This trades some bounded memory for less allocation churn.
- Main, side and branch walking NPCs test their proposed motion against the rotated player vehicle footprint, including when the player is stopped. They wait instead of entering the footprint; an actor already overlapping may walk outward. Existing player swept-pedestrian/traffic collision and fines remain. Boarding, stationary figures and scripted shop animations are not comprehensively governed by this check.
- WebGL context lost suspends the rendered simulation and resets the render governor/timing on restore. Browser-driver failures that cannot restore a context may still require reopening. This is a mitigation, not proof of the cause of the reported screen glitch.
- No new external dependencies, image/music files or changes to balance and upgrade progression.

## Retained V98–V99 changes
See V98-UPDATE.md and V99-UPDATE.md. Includes 28 km/h normal base rickshaw, softer steering, decreased battery drain, auto-rickshaw-style synthesized horn, Chase and Driver views only (mirrors removed), safer pavement walking, reduced backpacks, shops and playground activity, lighting and lightweight distant crowd proxies.

## Deployment and validation scope
GitHub Pages source patch only; no APK built locally. Full automated tests and production build checked as recorded below. Live browser could not launch because the installed chromium command points to a missing executable. No real mobile/PC FPS, visual, sound or gameplay verification is claimed.

- Automated test suite: 292 passed, 0 failed. Production Vite build succeeded (106 modules). Offline precache references (18 entries) and branding/icon files verified.
