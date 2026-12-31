# DHAKA CITY RIDER — V216
## Five-stage cumulative upgrade (V212 through V216)
**Required baseline:** V211 successfully deployed. Apply this ZIP once by extracting its files at the repository root, preserving paths and replacing matching files. This is the incremental cumulative patch for the five new stages, not the complete repository. Keep all other files, assets, save data, and the existing app icon. Do not deploy V212–V215 separately.

- **V212 — Larger urban blocks.** Main-to-parallel road centerline separation: 29 → 55 synthetic metres. Parallel-to-local nominal separation: 77 → 103 metres. Local road center moved to -158. Road geometry, traffic turns, pickups, lights, left-hand navigation, minimap and parking use the shared positions. New deterministic residential parcels, markets, hospitals, universities, shopping malls, government-office building types and marked playing fields fill much of the inter-road land. Building locations stay independent of quality tier. Existing rivers/flyovers and main road width retained. Longitudinal junction cadence remains unchanged.
- **V213 — Street life.** Individual heights, body widths, head proportions, clothes lengths, pace, and roles. Purposeful journeys with task breaks, shop visits and obstacle dwell. Nearby characters can hold shopping bags, cups or phones; existing swept obstacle and crowd reservation remain active. More open-front market stalls, canopy posts and handcart wheels; readable bilingual signs. Older legacy pedestrian models remain in the world.
- **V214 — Drive momentum.** Replace stacked steering-triggered deceleration with one progressive speed envelope. Light taps do not impose an extra speed cap; deliberate fast turns near a junction gently reduce speed. Retain the V211 steering response, explicit brake, physical collision, damage limit, reverse and roundabout safety constraints.
- **V215 — Traditional CNG details.** Retain V210/V211 shell, size, wheels, paint customization and compact model; add rubber door and canopy details, subtle side pinstripe and rear protector/reflectors to the detailed model.
- **V216 — Green city and rendering.** Additional persistent roadside trees use batched trunks and one canopy batch with reduced geometry on weaker/mobile quality; no shift in positions when graphics detail changes. Facilities share a single sign atlas and draw. Bounded parcel/tree caches, stable streamed sites and fixed geometry capacities. Trunk/building footprints enter the nearby obstacle grid. Existing adaptive render calibration and resolution protection retained across devices; no particular phone model is hardcoded.

## Recommended acceptance test
1. Start in multiple locations, travel from the main avenue to parallel and local roads. Observe the wider built-up blocks, road markings, map directions, branch streets, river ends, and traffic.
2. Accelerate normally; tap/hold steering and compare momentum. Check safe braking at sharp turns, roundabouts and real collisions; safe police behavior.
3. Stop near markets and observe a few characters for 20–30 seconds. Verify their purposeful breaks, collision clearance and diverse appearance.
4. Inspect traditional CNG in home, garage, driver and chase view; change paint and verify it carries over.
5. Drive for 15–30 minutes on different devices and graphics profiles; check clarity, frame pacing, scene persistence and traffic. A real device FPS benchmark has not been performed here; buildings and pedestrian designs remain optimized stylized 3D, not photorealistic replicas.

The generated city uses fictional game coordinates and district-inspired scenery, not a surveyed reconstruction of Dhaka. Production web build and automated regression validation are recorded in the release message.

Validation: 584/584 automated tests passed; Vite production build passed; build-assets, offline precache, branding and icon verification passed.
