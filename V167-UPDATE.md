# DHAKA CITY DRIVER — V167
## V164–V167 cumulative cross-device optimization
**Base:** deployed V163 road expansion / district variety. Overlay all files in this patch at the existing repository root; no files need deleting. Deploy once using the existing build workflow. Keep your V163 backup and existing saved progress. This patch contains code/tests/release metadata only; no media or dependency changes.

### Stages
- **V164:** Auto (recommended) becomes default for new and existing saves. Device capabilities (memory/CPU hints when exposed, WebGL texture size and pointer capability) select an initial low/medium/high scene profile. Unknown mobile hardware uses a conservative balanced start. Manual Low/Medium/High/Ultra is still available and applies at the next scene creation. The existing orientation and frame limit are retained.
- **V165:** Render-buffer size is bounded by viewport area and GPU texture capacity; adaptive pixel scale can drop to 52% of the quality cap (not 52% of the physical screen). CPU-heavy frames lower distant detail; GPU/wall-time pressure lowers framebuffer resolution. Repeated severe delays respond within five samples; recovery is slower and prioritizes sharpness. Sustained 60+ FPS pressure can select a 30 FPS ceiling for the current session, allowing quality to recover. FPS limit is a maximum, not a guaranteed FPS.
- **V166:** Reduced startup traffic priming on constrained devices, reduced distant pedestrian/vehicle/decorative draw workload, compact crowd models even on struggling PCs and manual Ultra devices, earlier facade proxies, adaptive shadow pass; full close actors, physics, pedestrian reservations and existing traffic rules remain in place. Existing live vehicles are not removed merely because the target density falls.
- **V167:** Preserve learned quality through pause, menu, camera and orientation transitions; discard inactive timing. Bound pooled vehicle meshes across kinds and dispose excess detached objects when load increases. Settings diagnostics now show actual FPS, framebuffer size, scene preset, detail and render scale, draws, triangles and texture count.

### Verification
- 451 automated tests passed in the full regression suite, then one additional compact-mobile scene integration test passed (9/9 in the final V167 targeted suite). Includes legacy driving/traffic/flyover/economy/location tests and synthetic adaptive-load/45-minute budget tests.
- Production Vite build, relative asset links, offline precache and branding checks passed.
- Live browser smoke test could not run because the local Chromium executable was missing; scene integration was tested with a simulated DOM. Physical Android/iOS devices and real long-session GPU thermals must still be tested. No universal lag-free guarantee; this adapts visuals to available resources. On very limited GPUs the 3D scene can be softer or less dense than on fast phones. HUD remains independent of the framebuffer.

### Suggested acceptance test
1. Deploy on V163; ensure page title V167, then open Settings → Graphics quality → Auto — recommended. If PWA appears old, close/reopen online to allow its new service-worker cache.
2. Test immediately after launch on both weak and strong phones, drive the same route through normal roads and flyovers in portrait/landscape, test camera and pause/resume. Enable FPS diagnostics and note FPS, render resolution, draws/triangles and texture counts.
3. Drive for 20–30 minutes; test urban density and sustained heat. Compare smoothness and controls; texture count should stabilize rather than increase without bound. Record phone model, browser, FPS and screenshots if there is an issue.
4. After satisfactory device testing, archive the full deployed repository.
