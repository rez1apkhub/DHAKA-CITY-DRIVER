# DHAKA CITY RIDER — V232 MEGA CITY & STEERING

## Deploy
Cumulative patch for V216 and subsequent releases through V231. Extract/archive locally and upload the contents to the existing repository root, preserving the folder structure. Replace files with matching paths, keep all unchanged files, application ID and existing saved progress. Only one GitHub deployment is needed. No intermediate patch is necessary.

## Phase 1 — Steering and turbo handling
- Replaces the live steering input path with timestamped digital input segments, including short taps, held input, release and opposite-direction corrections. Exact time-integrated response with a minimum 20 ms tap preserves quick touches even between frames.
- One optimized default control with individual rickshaw, premium rickshaw, CNG and private-car response profiles. Progressive speed-aware turning authority, faster counter-steer, no road-position-dependent manual steering gain, and soft neutral-only heading stabilization.
- No steering-only junction throttle cap; progressive braking is reserved for predicted near-term barrier or traffic contact. Collision checking and traffic enforcement remain active, so turbo still requires suitable speed and steering.

## Phase 2 — Larger urban blocks and varied routes
- Main-to-parallel spacing 68 → 82 synthetic metres; parallel-to-local nominal spacing 120 → 140 metres. Stronger local road curvature, staggered optional links with distinct gaps, fewer redundant intersections, and selected winding diagonal connections. Main signal junctions and logical district order remain for mission compatibility.
- Shared road footprint, pavement, road markings, drive boundaries, minimap, route planning and traffic crossing logic are updated together. The city is a synthetic simulation, not a GIS replica of real Dhaka.

## Phase 3 — Occupied side streets and neighborhoods
- New deterministic compact infill blocks and cross-street storefront facades behind the sidewalk; dozens of additional street-facing buildings and interior residences in each active neighborhood window. Existing civic landmarks, greenery and main road details retained.
- Both sides of the transverse roads now receive their own locality-appropriate retail stalls and pedestrians, instead of relying on the three longitudinal roads. Tea, grocery, fresh produce, pharmacy, food and other existing shop types use their correct frontage direction. Walkers have destination-oriented sidewalk paths, shopping/chat/phone pauses and safe collision/reservation checks.
- New parcel positions remain deterministic when revisiting or streaming the area. Minimap shows neighborhood building footprints.

## Phase 4 — Traffic and mobile performance
- AI can traverse the widened connectors; entry/exit checks avoid blocking a distant crossing and serialize conflicting turns. New turn choice per approaching junction avoids permanent straight-only behavior.
- Preserves mobile adaptive budgets; shares existing instanced shop and pedestrian geometry, rather than adding a new render batch for every person or shop. New building facade/trim draws remain instanced; parcel caches are bounded; expensive steering prediction is rate-limited.
- V231 portrait cabin and premium packages, previous earnings limitations, garage, progress and existing gameplay remain included.

## Phase 5 — Verification
- 629/629 automated tests: input timestamp/turn response at 20, 30, 60 and 120 FPS plus irregular intervals; per-vehicle response and collision prediction; routes and AI on legal connectors; extra parcels across all 25 districts, non-overlap and road clearance; actual Three.js scene object creation, pedestrian motion and both-side shop placement in low mobile-budget situations. Existing regression suite also passed.
- Production Vite build and offline precache/branding checks: PASS.
- Not tested on a physical phone or real WebGL renderer in this environment. The scene tests use actual Three.js objects with a simulated canvas; they do not prove visual quality, real-world FPS or long-session device stability. Verify steering feel, turbo maneuvering, portrait/landscape views, and at least 25–30 minutes of play on the deployed device.
