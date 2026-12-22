# DHAKA CITY DRIVER — V98: Driving comfort & living streets

Incremental source patch for V97. Extract at the existing repository root, overwrite matching files, and preserve directory names including both .github workflows. No existing asset or player save deletion is required.

- Base rickshaw speed 28 km/h (V97: 42), full speed upgrade 38 (57), premium rickshaw 40 (59). Turbo stays 25% above normal cap. Steering response and acceleration reduced; actual speed also depends on damage, terrain, energy and load. CNG/car speed caps unchanged, but share the softer acceleration/steering coefficients.
- Battery coefficient .012 → .0065 (around 46% lower at identical normalized speed and load), with a corresponding range forecast adjustment. A reachable occupied ride can finish before charging; low-charge pickup policy remains intact.
- Exactly Chase and Driver camera choices; migrate old Far preference to Chase. No mirror meshes, targets or additional rear render pass. Corrected modeled dashboard hand/arm orientation and depth settings. Reduced impact shake; adaptive render resolution changes before the next frame instead of after drawing.
- Small-vehicle horn is a higher-pitched synthesized auto-rickshaw-style sound, not a recorded horn.
- Reused pavement and obstacle geometry for safer sidewalk NPC movement (main, side and branch paths). Backpack frequency reduced; shopping bags and briefcases are available. Existing swept pedestrian collision remains active; new visible activity actors participate. Invalid paths may hide actors rather than allow clipping. Waiting passenger and decorative figure paths are not comprehensively collision-routed.
- New stylized local market, pitha cart, fruit and flower stalls, school, playground and community sports ground. Lightweight reusable near-player activity actors include smaller children at play, office/student walking, shopping/medicine gestures and seated dining. These are context-based animations, not fully independent daily schedules or detailed real-world buildings. Simplified far scenery and fixed activity pool limit added render cost.
- Glitch mitigation addresses a plausible resize and camera shake cause, but does not establish that all glitches are fixed. Actual hand appearance, horn sound, clarity/FPS and device performance need live playtesting.

## Deployment
This is a patch, not a complete replacement game. Keep all V97 files that are not included in this ZIP. No new external dependencies or downloaded textures.

## Verification
- Full Node regression suite: 284/284 passed, including five V98 tests and mock-renderer driving integration.
- Vite production build, offline precache (18 entries), DCD branding/icon verification passed.
- No live WebGL browser or physical Android/PC playtest; the simulated renderer cannot verify pixel artifacts or measured FPS.
