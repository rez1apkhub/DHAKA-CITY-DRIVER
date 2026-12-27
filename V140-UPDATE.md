# DHAKA CITY DRIVER — V140
Cumulative V136→V140 source overlay for the V135 source repository (also applicable on V136).
No intermediate deployments are required. Extract at the repository root, replacing
matching paths, commit to your existing repository and deploy once. Do not delete
other base source files. This ZIP is a source patch, not a complete repository or backup.

## V137 — denser, bounded traffic
- Traffic target multiplier: 2.20 → 2.95, about 34% higher before workload caps.
- On mobile, upper cap 24 → 34 (27 when the adaptive scale is below 0.78);
  desktop target cap 52. Service vehicles are still independently scheduled.
- Local traffic broad-phase limits headway/lane/turn checks to nearby actors;
  player continuous collision and speed control retain normal physics timing.
- Staggered visibility-aware vehicle LOD and wheel updates.

## V138 — wider flyovers
- All three centered, connected flyovers: deck 6.1 → 7.4 m; lanes at ±1.8 m.
- Ground-side lanes at ±5.25 and ±8 m, protected by actual vehicle width.
- Updated approaches, markings, route guide, lane change and emergency/turn AI.
- Existing road layer transitions and 7 m deck elevation retained.

## V139 — roadside neighborhoods
- Four types of original residential buildings: terraced, brick, courtyard and apartment.
- Grocery, street food carts and fruit/vegetable stalls, together with established
  markets, shops, civic buildings, playgrounds and service points.
- Deterministic mixed blocks on both sides; protected tea and repair locations.
- 72 recycled slots retained. Detailed nearby models and cheaper distant templates.
- Food cart participates in the existing tea/snack economy; no new currencies or assets.
  Geometry is procedural, not surveyed architecture or photorealistic buildings.

## V140 — rendering and navigation
- Map base alpha 0.43; route/pins remain opaque, roads semitransparent.
- Offscreen mobile vehicles leave the rendering tree while keeping AI/collision state.
- Reusable dynamic pedestrian obstacle overlay; no per-frame copy of unchanged static grid.
- Cache version, title, Android metadata and verification aligned at V140.
- Manifest included for safe overlay; existing adaptive orientation retained.

## Validation
- The initial complete regression suite passed 393/393 after the four stages.
- The final focused suite (V41, V52, V124 and V137–140) passed 23/23 after
  the last scenery/food-bay refinements. Six tests specifically cover V137–140.
- Production Vite build and offline precache verification performed locally.
- Mobile and PC WebGL frame-rate / thermal / visual gameplay still need device testing.
  Do not treat synthetic candidate-count savings as a measured FPS increase.

Recommended deployment smoke test: drive for 20–30 minutes on your Nubia A76,
compare day/night and both orientations, cross all three flyovers in both directions,
check curb traffic and emergency vehicle passage, click map charge/food/passenger
markers and test a food stop at the marked parking bay. Back up only once satisfied.
