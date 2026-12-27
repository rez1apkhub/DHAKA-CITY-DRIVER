# DHAKA CITY DRIVER — V136
## Flyover alignment, steering and pedestrian upgrade
Base: user's complete V135 GitHub source export (8d91e86d5741960247d8a6d5e8db22fdc44ec39f). Source overlay only; keep all existing assets, saves and repository files. Back up V135 before extraction. Extract at repository root, retain folder paths, commit and deploy once. The unchanged PWA manifest is included deliberately to preserve orientation "any" and the existing application identity. Android versionCode is 136, HTML title and service worker cache are V136.

### Flyovers
- Replaced the old laterally offset single pilot with three 180m, two-way, centered decks: City Link (-300 to -120), South Link (-840 to -660) and North Link (240 to 420). These are synthetic game coordinates, not surveyed Dhaka structures.
- The deck follows the actual main-road curve, with continuous 7m crest, smooth ramps, central supports, reflective approach markings, parapets, and ground-side separation under the midspan.
- The raised deck and flat portals use one shared profile for position, navigation, AI, cameras, grade, collision and minimap. Both travel directions retain the prior layer transition logic.
- Ground traffic remains on the outer main-road lanes; inner deck lanes are reserved. Median/paint in the bridge corridor is cleared. Nearby roadside light/utility poles and cable segments are suppressed at the approaches. Existing sidewalks remain outside the roadway. Pedestrian overbridges are relocated outside the three flyover corridors.
- To retain the metro while clearing the road flyover, the procedural metro line, trains and station height are raised 6.5m. Central metro legs are disabled over flyovers and replaced by instanced overhead portal supports outside the carriageway, away from entry/exit.
- New flyovers use the existing capped traffic pool and streamed static geometry. No new per-flyover real lights or additional traffic-pool allocation.

### Driving and street life
- Faster left/right response and reversal, stronger low-speed steering, smooth speed-dependent turning limit, stronger rickshaw acceleration/braking through the existing torque model. Existing speed caps, speed upgrades, Turbo, economy and touch controls are retained.
- Sidewalk walkers and crossings share spatial reservations with waiting passengers and other activity actors. Swept collision checks include actual streamed roadside object bounds, conservative shop footprints, shelter/stair/pole positions and nearby oriented vehicle footprints. No all-city pairwise obstacle scan.
- Walking animation now follows distance traveled and actual movement heading, with gradual stop/start gait, counter-swing, knee flex and subtle body variation using shared procedural geometry. Distant LOD remains active. This is not a replacement with photorealistic scanned humans.
- PC and mobile use collapsible stats, with essential speed/charge/energy visible. Compact translucent notification/route text leaves more view of the road. Restored retail frontage formerly reserved for the offset flyover.
- The existing V135 renderer recovery, PWA identity, adaptive portrait/landscape choice, and player save format remain unchanged.

### Verification and deployment
Run `npm ci`, `npm test`, `npm run build`, then `node scripts/verify-build.mjs`.
Final regression suite: 393 tests passed, 0 failed. Production Vite build and build-asset verification passed; all 18 precache entries and branding/icons verified. The V136 tests exercise all three deck centerlines, forward/reverse player travel, AI transit, route exits, raised metro supports, bridge streaming disposal, steering and pedestrian sweeps. Historical geometry and version assertions were updated only where the intended V136 contract changes; other regression tests remain.
Actual phone FPS, GPU rendering, touch-device feel, long-play heat, and remaining visual/intersection clipping require hands-on testing. A local Chromium launch was attempted but the installed executable is missing; no actual WebGL render or Android APK build was verified. No deployment has been performed.

### Suggested test after deployment
1. Confirm the V136 title/installed PWA update. Start free ride at Shyamoli in previously comfortable orientation/quality.
2. Starting near Z=0, drive toward the first marked City Link entrance (approximately 120 simulated metres along the avenue). Use the F marker and signs, align with the inner lane near the flat portal. Climb, crest, descend and exit to the ground. Repeat in reverse and with driver/chase cameras.
3. Continue in the same direction to the South Link corridor (-660 to -840), or reverse toward the North Link (240 to 420). Check that the approach is clear while ground traffic travels on the outside lanes.
4. Test slow lane changes, right-angle turning, holding left/right, reversing, accelerator, brake, Turbo and pickups. On the deck, verify no ground pickup/charge/rest is offered.
5. Observe walkers near stalls, poles, shops, waiting passengers, crossing traffic and parked vehicles. Note any visible overlap and whether the NPC waits or yields naturally.
6. Play for 20–30 minutes on the target phone, check FPS, clarity, temperature and steering. Try Medium/30 FPS initially; compare portrait and landscape with the same settings. Retain the V135 backup until satisfied.
