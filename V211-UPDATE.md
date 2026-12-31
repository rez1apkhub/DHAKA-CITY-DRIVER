# DHAKA CITY RIDER — V211
Traditional CNG (V210) + legal-lane navigation, fair traffic enforcement and fine steering refinement.
Cumulative from V202; all V203–V210 improvements are included.

## Traffic guidance
- Live navigation, passenger pickups/drop-offs, food, charging and tours use a direction-aware left-hand lane graph for main, parallel, and residential roads. Route changes across carriageways occur at real junctions or permitted connectors; roundabout arcs and flyover entrances/exits follow legal traffic flow. Original map colors/pin interactions are retained.
- The minimap shows directional chevrons; repeated road arrows are added to the existing batched marking geometry (no new draw call). A wrong-lane advisory provides a safe-turn cue.
- Signal HUD distance now measures the actual painted stop line; reversing, lateral moves, and ambiguous crossings cannot count as a forward red-light offence.

## Police fairness
- Correct-lane driving, intersections, wide approach ramps, roundabouts, diagonal connectors, and ordinary reverse/parking manoeuvres do not count as wrong-way violations.
- An ambiguous lane offset, a brief lane change, or stopping at a red light cannot independently trigger a police stop. Genuine wrong-way driving must first prompt a warning, continue for at least 18 m and 2.25 seconds on clear longitudinal roadway, and encounter a risk-based patrol check. Small existing fine scale retained (৳25–45).
- The officer waits for a safe gap in traffic before stopping the vehicle; the car brakes progressively. If the gap becomes unsafe before the turnaround, the vehicle is released with a safe-turn instruction rather than forced across lanes.
- A completed recovery resets the encounter; the police system is not removed.

## Steering and compatibility
- Slightly faster initial attack and more small-input response; full-lock yaw rate, high-speed limits, brake/reverse handling and release smoothing stay unchanged. Same system for all vehicle types/devices. V210 traditional CNG model, approved icon and saved purchases remain.
- No new downloads, dependencies or device-specific presets; route search uses sparse directed edges and builds dense geometry only for the selected path.

## Deployment
Extract at the repository root and upload/replace contents with paths intact. This cumulative patch includes V203–V211, including the V210 traditional CNG, so the user does not need to deploy V210 separately. Keep other repository files. The original save key, PWA identity and app icon are unchanged.
- Automated route/physics/steering regressions and production build are checked before packaging. Actual mobile drive testing is still required, especially a pickup and return trip across districts and a deliberate wrong-way episode.
