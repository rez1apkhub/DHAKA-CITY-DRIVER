# DHAKA CITY DRIVER — V129 Landscape + Runtime Optimization

V129 supersedes the V128 portrait request. This cumulative source patch includes all V120–V129 changes relative to V119 (including the V127 traffic countdown). Extract over the existing source repository and deploy once. No replacement audio, saved-game reset, new asset requirement or install identity change.

## Landscape-only mobile play
- PWA manifest now requests **landscape**, with either horizontal orientation accepted.
- Android MainActivity uses **sensorLandscape**, allowing left or right landscape grip while preventing portrait play.
- Browser tabs cannot always lock the display. Mobile portrait now shows a sideways-phone instruction, releases held controls, pauses the active ride, blocks interaction and suspends scene simulation/rendering. Rotate into landscape, then Resume. Installed/fullscreen clients request landscape when supported without forcing fullscreen.
- Keep the existing landscape touch control layout and both driving cameras; remove the previous portrait-only Pause layout override. Desktop browser play stays flexible.
- Previously installed PWAs may have cached the old manifest; refresh/reopen them after deployment. In regular browser tabs, enable device auto-rotate if necessary. The runtime guard is authoritative after new scripts load.

## Major optimization
- Replace a rebuilt 480 m mobile sidewalk corridor with ten immutable 48 m tiles. In normal sequential driving, nine tiles are reused and only the entering tile is constructed (90% less longitudinal geometry span regenerated). Seams retain the same curb topology and absolute brick UVs. Retired tiles dispose both geometries; the active tile count is bounded. Desktop/mobile Ultra keep the original full-detail streaming path.
- Rotation-independent conservative actor bounds allow the main mobile render pass to temporarily skip traffic and pedestrians wholly outside the camera frustum. No collision, traffic, pedestrian reservation, waiting-passenger visibility/query or other gameplay state is changed between frames. Full/LOD geometry remains intact. Visibility is restored even if rendering throws. Desktop/mobile Ultra are unchanged.
- Batch eligible opaque color-only paint parts of distant mobile traffic proxies using exact vertex colors/transforms, without removing triangles, changing paint, altering near-model animation or dropping bus/medicine-van sign lettering.

## Reproducible workload comparison
Run `node scripts/benchmark129.mjs medium` in V128 and V129 with the same script. Seeded world and traffic, simulated 30 FPS, landscape chase camera, 45 warm-up frames, 195 measured frames, 65 frustum samples. CPU-only mocked Canvas / Three.js traversal; no hardware WebGL. Estimated submissions include whole intersecting instance buffers.

| Mean metric | V128 | V129 | Change |
| --- | ---: | ---: | ---: |
| Visible scene traversal nodes | 3109.20 | 2260.72 | −27.3% |
| Estimated triangles submitted | 282947.60 | 266565.45 | −5.8% |
| Estimated draw submissions | 914.31 | 929.15 | +1.6% |
| Mobile sidewalk span regenerated per ordinary 48 m stream step | 480 m | 48 m | −90% |

Smaller sidewalk tiles trade some extra draw submissions for lower vertex work and less geometry rebuilding. Host CPU timing was noisy and the combined world/traffic update time did not improve consistently; these figures do not establish FPS or temperature improvement. `node scripts/benchmark129.mjs --sidewalk-only` measures isolated streaming and reports reused tiles. Sequential host timing measurements were affected by other processes. In a separate same-process paired test alternating V128 and V129 (four warmup steps, ten measured 48 m translations per version), median isolated streaming update time was 213.03 ms versus 22.53 ms (89.4% lower on this host). The absolute times are host-dependent and do not imply a phone-frame timing or FPS claim.

## Verification
- 370 automated tests passed, zero failed, including 8 new V129 tests.
- Tests verify both landscape directions, denied locking, pause/input guards, exact traffic proxy triangle counts and retained labels, conservative animated bounds, visibility restoration, sidewalk triangle/UV continuity and bounded tile recycling/disposal.
- Production Vite build succeeded; asset verification, 18 offline cache entries, branding and icons passed.
- Android APK compilation and physical device orientation/graphics testing were not performed.

## Deployment test
After deploying, verify V129. In the installed app and a browser, rotate both ways in the menu and in a ride; confirm portrait blocks play and returning to landscape permits Resume. On the Nubia A76, try Medium Graphics / 30 FPS for 20–30 minutes, especially through city junctions and multiple street-streaming boundaries. Check FPS diagnostics, labels, driver view, signal countdown, passenger pickup and long-run clarity. Keep the current safety backup until you are satisfied with the device test.
