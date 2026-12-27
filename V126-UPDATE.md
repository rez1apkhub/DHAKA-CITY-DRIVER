# DHAKA CITY DRIVER — V126 Major Runtime Optimization

This cumulative source patch includes V120–V126 changes relative to V119. Extract it over the existing project repository and deploy once. Keep unchanged assets and existing player saves. No new or replacement audio is included.

## Main changes
- Mobile roadside pedestrians, stationary vendors/officers and waiting passengers switch to compact, three-draw distance proxies. The nearby detailed characters, articulated walking, passenger pickup and collision handling remain in place. The proxy preserves its existing silhouette and colors; bounded shared geometry caches avoid recreating identical batches.
- Distant pedestrians perform staggered swept movement updates, while people within 32 m retain normal update cadence. Every skipped visible walker must have a valid crowd reservation; the actual movement retains the existing swept collision checks.
- Metro track and pillar geometry is instanced into two corridor batches using exact per-instance colors, dimensions, poses and shadow flags. Pillar exclusion at bridges remains authoritative.
- Mobile district buildings, shop lots and plain roadside props combine color-only opaque geometries into instance-color batches, maintaining their original colors/material parameters and preserving textured signage and transparent meshes.
- Small roadside decorations and waiting-passenger meshes beyond 120 m may be skipped during mobile rendering only. Simulation visibility, pickup and map discovery are unchanged; visibility is restored even if rendering throws.
- Separate mobile road marking, sidewalk and paving streaming phases reduce simultaneous geometry rebuilds; the mobile non-Ultra sidewalk mesh spans 480 m instead of 600 m, without changing sidewalk topology or the drivable road.
- Normal near-30-FPS timing jitter no longer needlessly doubles mobile simulation passes. Elapsed time is retained, with a small 1.75 ms step tolerance and bounded swept physics. Desktop and mobile Ultra use the original step policy.
- Avoid invisible point lights in daylight, stream custom route facades one per mobile frame, and reduce unneeded clock-visual updates. Near gameplay and existing driving speed targets are retained.
- The optional FPS diagnostic now shows actual renderer draw calls and rendered triangle counts; settings retain geometry/texture counters.
- Release metadata, service worker cache and build verification updated to V126.

## Reproducible comparison
Run `node scripts/benchmark126.mjs medium` in V125 and V126 with the same script. Deterministic seeded Shyamoli driving scene with traffic, mobile detail scale 0.74, chase camera, simulated 33.33 ms frames and 9.2 m/s travel. 45 warm-up frames and 195 measured frames; camera-frustum counts sampled every third measured frame (65 samples). Mock Canvas and Three.js scene traversal only. There is no physical GPU render or phone FPS measurement. The triangle estimate includes the entire submitted instanced mesh when its bounding volume intersects the frustum; actual GPU results vary by device and view.

| Mean metric unless noted | V125 | V126 | Reduction |
| --- | ---: | ---: | ---: |
| Estimated camera-visible submissions/frame | 2528.37 | 914.31 | 63.8% |
| Estimated camera-visible triangles/frame | 514599.66 | 282947.60 | 45.0% |
| World + traffic CPU update (ms) | 9.48 | 4.23 | 55.4% |
| World + traffic p95 CPU update (ms) | 14.83 | 7.94 | 46.5% |
| Scene matrix CPU update (ms) | 5.64 | 2.16 | 61.7% |

Timing is host-dependent, and these figures cannot establish a real phone's FPS. Color-batching and distance detail changes, not a blanket resolution reduction, are the primary rendering improvements.

## Verification
- 354 automated tests passed; zero failed.
- Production Vite build succeeded.
- Build verification: asset references, branding, PWA icons, and 18 offline cache entries passed.
- V126 tests verify step timing, near vs. distant walking, proxy animation and identity, metro instance transforms/colors/clearance, exact static color batching and render-only visibility restoration.
- Existing desktop gameplay integration and procedural scene regressions passed. Actual WebGL rendering/visual inspection on a physical mobile device was not performed.

## Test after deployment
1. Verify V126 appears, reopen the installed game or browser, and leave save data intact.
2. On Nubia A76 (4 GB), choose Medium Graphics and target 30 FPS initially. Enable the FPS diagnostic.
3. Drive for 20–30 minutes through Shyamoli and busy junctions, including both chase and driver cameras; test passenger approach, reverse and steering.
4. Compare FPS, draws and triangles shortly after startup and after a long run. Note any reproducible stutter while streaming new streets. Send a screenshot of the diagnostic during the lag and say which camera/graphics mode is active.
5. Make a full progress safety backup only after the device test is satisfactory.
