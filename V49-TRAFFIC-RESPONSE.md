# DHAKA TRAFFIC V49 — responsive traffic and smoother driving

Cumulative release from V48. Both ZIP parts must be extracted into the same repository root.

## Changes
- Directional horn request reaches traffic ahead within 28 simulated metres. Slow cars may change to a clear adjacent same-direction lane; emergency vehicles, active turns, junction approaches and blocked lanes remain protected. Red signals still apply to ordinary traffic. Pedestrians already in the road prefer the nearest clear curb, walk faster when honked at, and can retreat if the intended direction stays blocked. No teleporting pedestrians. New crossing population capped to prevent accumulation; sidewalk crowd remains.
- Arcade base e-rickshaw 82 km/h, full speed upgrades 102 km/h; CNG 110 and private car 130 km/h. Existing Turbo multiplies the cap by 1.35 and acceleration by 1.5, consuming 2.6x charge. Increased acceleration and braking. These are simulated values, not real-world recommended speeds.
- Adaptive render resolution (63–100% of chosen graphics profile); routes recalculated on movement or every half second, map still updates live; distant sidewalk animations throttled, distant wheels skip rotation updates; mirror rendering cadence adjusted; smoother camera shake and traffic steering.
- Original procedural van-style emergency ambulance with stripe, bilingual markings, lightbar, glazing and body details. Four motorcycle silhouettes (sport, scooter, commuter, delivery), pedal and electric rickshaws, more traffic CNG and rickshaw variety. No licensed manufacturer models or photographic vehicle meshes.
- V48 original background soundtrack, radio tracks, turbo UI, all earlier progression, city, maps, pickups and charging retained.
- Existing emergency red-signal bypass and siren retained; emergency vehicles still respect physical obstacles.

## Validation
- Node test suite (including actual Three.js scene construction with mocked DOM/canvas), production Vite build and bundled asset checks.
- No real WebGL/mobile device FPS or visual verification: installed Chromium wrapper lacks executable. Android APK build and live GitHub deployment are not tested here. Rendering improvements are implemented, not a measured FPS guarantee.
- Audio assets retained from source; rights for supplied radio music were not independently verified.
