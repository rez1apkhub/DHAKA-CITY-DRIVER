# DHAKA CITY DRIVER — V134 Portrait Default & Adaptive Mobile Optimization

## Deployment
Cumulative source overlay from V119 through V134, including V133 City Link Flyover, all prior traffic/navigation/traffic-signal and performance work. Extract over the repository root, preserving relative paths. Back up deployed source and saved progress first. Commit/deploy once; no intermediate patches needed. Build with `npm ci`, `npm test`, `npm run build`, and `node scripts/verify-build.mjs`. The PWA service-worker cache and Android versionCode are V134, with original install identity and save key retained.

## Display changes
- Portrait is default for new or existing saves with no orientation preference. Existing wallet, energy, condition, career, sound, graphics and control settings are not reset.
- Settings and the pause screen offer Portrait, Landscape (either landscape direction), and Auto rotate. Desktop remains flexible.
- Native WebView uses the selected orientation; installed browsers request a lock where supported. Standard browsers may require physical rotation. A mismatched orientation guard releases all inputs and pauses a live drive; its “Use current orientation” and “Auto rotate” buttons provide a fallback when the browser refuses lock. Auto-mode rotation also releases controls and pauses an active ride before resuming.
- Optional Toggle fullscreen in Settings uses supported browser/Android mechanisms. Regular browsers and OS settings may still limit immersive display; no promise that system bars disappear on every device.
- In wide viewports (at least 680 CSS px), home and garage panels occupy the right 54%, and the real 3D showroom view is fitted to the remaining space on the left. In portrait the original stacked arrangement remains. Garage tabs wrap into a 3-column grid. Charge, Food and Passenger finder controls retain their original actions and accessible labels, with icon and abbreviation on separate lines.

## Major mobile workload changes
- Non-Ultra mobile: separate portrait and landscape framebuffer caps, plus conservative geometry detail in landscape, hysteresis-based resolution recovery and a .90 CSS-pixel floor except when a hardware/area cap requires lower resolution. The HUD remains at normal CSS/native layout scale. Medium quality starts at up to 1.22x DPR portrait and 1.08x landscape. The change intentionally trades some 3D scene pixel density for lower fill work.
- Cap the wide landscape horizontal camera view for mobile non-Ultra to reduce peripheral rendering. Portrait and desktop camera field of view are unchanged; cockpit positioning uses the actual field of view.
- Before rendering, conservatively reject wholly off-camera static props and immutable active streetscape variants using a rotation-independent bound. Cache the bound per building variant, not the recycled slot. Restore visibility even when rendering throws; physics, navigation, loading and pickup/dropoff remain independent of the temporary render mask.
- Stop live showroom scene updates and rendering underneath opaque menu pages such as Settings, Wallet and Missions; retain the actual menu/garage showroom. Settings displays last driving render diagnostics when available.
- Ultra retains the V133 framebuffer and camera policy for devices where visual quality is preferred. Avoid it on weak devices. Previous LOD, sidewalk tile streaming, batching and flight-layer code remain intact. No new 3D assets, download dependencies or music.

## Repeatable comparison
Run `node scripts/benchmark134.mjs`. Same seeded simulated city and traffic, 27 matched camera samples per orientation, Medium quality, 844×390/390×844 CSS viewport, DPR 2.5. The same V133-scale world state is used for both measurements to isolate the static-cull and camera changes. Counts are CPU-only Three.js traversal estimates, not hardware GPU timings or claimed phone FPS. Draw estimates count the whole intersecting instance buffer.

| Metric | V133 portrait | V134 portrait | V133 landscape | V134 landscape |
|---|---:|---:|---:|---:|
| Initial WebGL pixels | 725872 | 489922 | 725872 | 383932 |
| Mean visible traversal nodes | 1962.67 | 1906.85 | 2458.81 | 2314.11 |
| Mean estimated draws | 639.19 | 639.19 | 1088.70 | 1010.41 |
| Mean estimated triangles | 152505.26 | 152505.26 | 281008.07 | 251507.33 |

Landscape estimated initial framebuffer pixels are 47.1% lower, triangles 10.5% lower, draws 7.2% lower, visible traversal nodes 5.9% lower; portrait framebuffer pixels are 32.5% lower. Upper-mode frustum and workload changes should not be interpreted as equivalent FPS increases.

## Verification
- 385 automated tests passed without failures, including 8 new V134 tests.
- Verified save migration, orientation choice/lock/fallback, mobile pixel budgets, FOV, budget recovery, wide showroom fit, idle menu policy and static culling/restore.
- Production Vite build, 18 offline precache entries, asset and branding verification succeeded.
- Actual browser/WebGL screenshot verification and physical Android gameplay/fullscreen/orientation tests were not possible here (local Chromium executable unavailable). No Android APK was compiled or deployed. Earlier city scenery fixes (metro pillar placement, detailed scenery/lighting) are deliberately deferred until this stability patch is tested; pilot flyover retained.

## Phone test
1. After deployment verify browser title V134 (refresh/reopen if cached). Portrait should be default with current progress intact.
2. Set Graphics Medium and frame limit 30. Enable Show FPS and render resolution. Start Free Ride and play several minutes in the same route/time-of-day.
3. Pause, select Landscape, rotate if needed, then Resume. Compare FPS, response, image clarity and heat against portrait without restarting the trip. If browser refuses to rotate, use fallback Auto rotate or current orientation. Return to Portrait if landscape remains slow.
4. Test menu and garage in both orientations and switch driver/chase cameras. Confirm HUD labels, controls and new flyover remain available.
5. Run 20–30 minutes on Nubia A76 for sustained lag or blur. Keep the previous safety backup until satisfied.
