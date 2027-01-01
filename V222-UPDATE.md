# DHAKA CITY RIDER — V222
Cumulative V217–V222 patch **over deployed V216**. Extract the files into the existing repository root, preserving paths. Commit/upload once. No deletion or separate V221 deployment is needed. The existing app identity and save keys remain unchanged.

## Included V217–V221
- V217: compact traditional CNG model, shortened shell and matching wheel/driver/passenger, paint and traffic proxy alignment.
- V218: fixed-distance smooth chase camera; only actual sightline obstructions are temporarily hidden; first-person canopy frame, roof and mirror detail.
- V219: progressive turbo steering and curb-risk handling without abrupt speed loss during normal turns.
- V220: improved building facade color and emission across lighting/weather/compact materials; night visibility.
- V221: organic branching and textured multi-cluster tree canopies, low-detail instancing, civic sign buffer reuse.

## V222 — Long-session stability
- Mobile graphics governor uses sustained active-frame pressure rather than individual streaming stalls. Reduces detail/frame target before framebuffer resolution; display-aware minimum clarity, bounded emergency mode, recovery after headroom returns, and transient emergency calibration is not persisted.
- Complete symmetric 684m metro track corridor with station/train footprint checks; train recycles beyond the normal clear-weather horizon. Main/bypass/local road strips span 720m, and overhead wire coverage is symmetric. The corridor remains instanced with bounded scene allocations.
- Reuse equal-topology water/shortcut geometry buffers rather than disposing and recreating GPU buffers on each stream boundary; clear previous scene render lists at scene switches and reset calibration after WebGL restoration.
- Prioritize existing ground-traffic budget on the currently driven road ahead. Recycle only distant non-service actors; preserve compact traffic silhouettes farther ahead. No larger AI target cap.
- Existing FPS diagnostics also report geometry count. No change to fare, damage, repair, progress, player balance or saved vehicle ownership.

## Verification
597 automated tests passed, including new 30-minute-equivalent synthetic frame timing across three hardware profiles, sustained CPU/GPU pressure and recovery, unusual viewport bounds, 16.2km forward/reverse metro/road coverage, repeated river streaming and grounded traffic budget checks. Production Vite build, assets and offline precache verified. Existing V221 model geometric inspection found complete CNG length 2.169 versus 2.571 previous model units (15.6% shorter).
These are source-level/headless and build checks, not physical-device GPU benchmarks. Real 25–30 minute Android gameplay, frame pacing, steering and visual assessment remain necessary; minimum clarity deliberately trades some rescue-mode performance headroom for less blur. Mirror glass is static tint, not a live camera.
