# DHAKA CITY DRIVER — V175
## V173–V175 cumulative mobile optimization
Base: V172 (includes V171 smooth steering and V172 extra income reward changes for a V170 base).
Apply all files to the repository root, replacing matching files. Do not delete existing game assets or reset saved progress.

### V173 — Adaptive performance
- GPU renderer is an optional initial capability hint; RAM alone does not determine the graphics budget. Unknown GPUs are governed by measured active frames.
- Sustained poor frame pacing now activates Efficient and Rescue tiers rapidly. The governor reduces scene workload before using emergency pixel scaling; extreme overload can settle at a 20 FPS ceiling, with automatic recovery when headroom returns.
- Normal-profile graphics retain the V168 display-aware resolution policy. Weak hardware uses a bounded pixel budget, so low-powered devices can still trade some clarity for playability. HUD remains CSS-resolution independent.
- Stable mobile budget calibration is local, separate from older V168 calibration; no emergency blur is restored on restart. Nothing is uploaded.

### V174 — Skyline submission and scene overhead
- On mobile, 64 original skyline descriptors feed fixed-capacity, shared facade/roof/trim instance buffers. Up to 10 facade/material groups at two draws each plus two detail draws replace dozens of individual building/detail submissions. This is a structural submission upper bound, not a measured game-wide GPU FPS result.
- Existing geometry, facade textures, district placement, height profiles, and road geometry are preserved. Instance counts and transforms update when recycled chunks or visibility change. Original gameplay descriptors remain authoritative.

### V175 — Efficient city life, traffic and shading
- Reduce duplicate fully articulated legacy pedestrians on mobile while retaining all-district instanced crowd and shop systems, collision and pickup behavior. Rescue uses smaller distant crowd/shop and traffic budgets, earlier vehicle proxy detail and tighter distant decorative range; busy roads have fewer visible distant actors only when overloaded.
- Efficient/Rescue use lighter opaque-scene lighting with original texture maps, color and emissive settings, without adding textures. Full materials return outside the render operation; original materials and maps are not destroyed by the lightweight cache.
- Bound physics catch-up cost: efficient/rescue steps remain at or below ~40/50 ms, preserve elapsed simulation time up to the existing 250 ms frame bound, and retain physics/contact processing. Existing V171 control behavior and V172 economy rules remain.
- Desktop keeps its existing performance governor and scene detail policy. All previous locations, flyovers, navigation, rides, fleet and saved progress retained.

### Verification
- Existing automated suite: 487 passing tests.
- New performance regression suite: seven tests covering GPU hints, rapid overload handling/recovery, resolution, learned calibration, skyline transform/capacity/disposal, lightweight material restoration, crowd coverage, time accounting, and scene recycling.
- Production Vite build, offline asset precache, branding and manifest verification.
- Actual Android GPU FPS, latency, temperature and long-duration behavior remain unverified. Local headless Chromium executable was unavailable; no claim of real GPU smoke testing or universal lag-free performance is made.

### Recommended device test (same release on both phones)
1. Keep Graphics = Auto. Settings → Rendering performance → Show FPS and render resolution.
2. On the itel Power 70 and the known smoother phone, select the same district, clear daytime weather and Free Ride. Observe startup and acceleration/turning for 3 minutes. Record actual FPS, Render resolution, detail %, draw count, and texture count shown in the status.
3. Drive on a flyover, roundabout and local road. Confirm traffic, pedestrians, shops and map targets remain usable and steering remains smooth.
4. Continue 10–15 minutes. Compare clarity and draw/texture counts; record a screenshot of the on-screen performance indicator if persistent lag occurs.
5. If only one phone remains slow, send its status screenshot; tune against measurements rather than RAM or model name.
