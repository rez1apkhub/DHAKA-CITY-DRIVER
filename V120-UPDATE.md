# DHAKA CITY DRIVER — V120
## Stable mobile rendering and clarity patch
**Base:** deployed V119. Apply the archive contents at the existing repository root and replace matching files. Do not delete existing assets or reset progress.

### Changes
- Mobile geometry/animation detail and framebuffer resolution now use separate budgets. Distant detail is reduced first; render scale is bounded at 84–100% of the selected pixel-density target (subject to the texture-size and 3 MP safety caps). The framebuffer recovers first when load improves. Context/scene transitions and pause/resume no longer reuse stale timing windows. Desktop uses the previous adaptive renderer.
- Original mobile low/medium/high 30 FPS target retained; Ultra may target up to 60 FPS. Mobile dashboard texture upload is reduced from 2048×720 to 1024×360. Geometry/material sharing for vehicle labels, canopy roofs, potholes and contact shadows reduces repeated resource allocation. Route markers and traffic beacon materials are released when no longer needed.
- Camera-local cockpit scales proportionally on all three axes with depth compensation. Portrait dashboard moves above the stacked control zone; landscape cockpit sits low in the middle. Desktop camera policy remains unchanged.
- Right control row and utility row use constrained grid tracks; fix for clipped accelerator on large-size landscape layout. Preserve mirrored control setting, orange horn, large steering buttons and glass styling. Compact landscape map and traffic signal share an aligned column; notifications and service controls occupy distinct zones.
- Location signs placed beside the road instead of full-width overhead location banners. Workshop marker is smaller. Bus label lighting is stable. New baked, original Bangladeshi-inspired floral canopy texture replaces random overlapping circles.
- Haptics try immediately at press and fall back to release for browsers that need a completed touch; vibration preference is respected. Android wrapper declares VIBRATE permission. Actual vibration depends on browser/device support.
- Normal/turbo speed targets, economy, progress storage, passenger and route systems remain unchanged. PWA cache + verification and Android release metadata updated to V120.

### Validation
- Reconstructed the supplied V102 backup with subsequent deployed patches through V119.
- All 330 Node regression tests pass, including synthetic 30-minute sustained-load/recovery simulation, bounded render sizes, cockpit projection and vibration fallback.
- Vite production build and offline asset verifier pass.
- Chromium layout test: 36 combinations (6 viewport sizes x 3 control sizes x 2 layouts), using the actual HUD markup and stylesheet, no tested control overlap, map overlap or out-of-viewport button.
- Chromium software-WebGL smoke: Free Ride launched, chase and driver views rendered in portrait and landscape; final cockpit anchor adjusted after visual inspection and projection tests re-run. Full hardware performance, long-session thermals and vibration cannot be certified without device testing.
- No generated dist, project assets/audio, dependency changes or save reset in this patch.

### Deployment / test run
1. Extract ZIP and overlay its files on V119 at the repository root (including hidden .github directory).
2. Commit once and allow existing GitHub Pages workflow to run npm ci, npm test, npm run build and verify-build.mjs.
3. Open deployed game after successful workflow; close and reopen the installed PWA if V119 is still cached. Do not clear app storage.
4. Use Medium graphics and enable Settings > Show FPS and render resolution.
5. Drive for 20–30 minutes, switch portrait/landscape, chase/driver, test all controls, note FPS + framebuffer resolution at beginning/end and whether graphics recover.
6. Archive a full progress backup only after successful real-device validation.

### Follow-up graphics work (not in V120)
Higher-quality original human meshes, physically plausible material/lighting, richer foliage and shop streetscapes, and further pedestrian avoidance/performance profiling should follow only after long-session stability is confirmed. Commercial simulator quality is a target, not a delivered guarantee.
