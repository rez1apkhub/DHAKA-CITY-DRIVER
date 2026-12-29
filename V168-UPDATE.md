# DHAKA CITY DRIVER — V168 | Display-Aware Auto Clarity

**Deploy over V167.** Extract the archive into the existing repository root and overwrite included files. No file deletion, new dependencies, media, saved-progress changes, or separate deployment steps. Existing manual graphics choices remain selected; select Settings → Graphics quality → Auto — recommended once to enable the corrected automatic mode.

## Correction
- V167 combined mesh quality and render-buffer quality; 4 GB alone selected compact/low, with aggressive pixel scaling. V168 no longer treats 4 GB alone as weak hardware and decouples auto drawing-buffer resolution from scene complexity.
- On app launch and viewport changes, detect browser-reported CSS viewport, device pixel ratio and screen dimensions; estimate available display pixels. Respect actual WebGL texture, renderbuffer and viewport limits and tier-specific pixel budget. Auto starts at the highest resolution within that initial budget. Screen metrics alone do not measure GPU performance.
- Rendering starts at full initial pixel scale, independently of world detail. It reduces scene detail and, if needed, a high frame-rate target before reducing pixel resolution. Normal adaptation preserves at least the smaller of the target and one CSS pixel per pixel, and at least 78% of the initial target ratio. Only continued severe overload after reaching the normal limit allows temporary performance fallback. Recovery prioritizes sharpness.
- When active gameplay reaches stable frame pacing, store a bounded per-display calibration locally; it can be reused on future openings for up to seven days. Never seed startup from emergency resolution. Portrait and landscape share the display profile, recalculating their actual drawing-buffer dimensions. A changed display or DPR recalibrates.
- FPS diagnostics show actual render size and estimated native viewport size. Existing Low/Medium/High/Ultra controls remain available.

## Example (synthetic calculation, not a phone benchmark)
For a 360×800 CSS viewport at DPR 2, 4 GB RAM, eight logical cores and a 4096+ texture limit, V167 Auto starts at approximately 288×640. V168 balanced Auto starts around 684×1520 (depending on GPU limits and prior stable calibration). Actual device performance and display dimensions vary.

## Verification
- All 462 automated tests passed, including ten new V168 device classification, rendering limit, clarity-floor, frame pacing, emergency recovery, calibration, and pipeline tests.
- Production Vite build and offline precache, branding and asset validation passed.
- Physical phone FPS and visual quality remain to be verified by the user. No live browser smoke test was completed in this workspace. Browser display size is an estimate and no setting guarantees sharp native resolution at a stable FPS on every device.

## Test after deploy
1. Check V168 and keep existing progress. Since the previous workaround was High, switch to Auto once (existing manual selections are intentionally preserved).
2. Start the same route with Auto, compare first-scene sharpness with High, and test for 10–20 minutes.
3. If helpful, enable Show FPS and render resolution in Settings and capture diagnostics on any blurred frame. Close and reopen after a stable run to verify calibration persistence. Test a lower-capability phone when available.
