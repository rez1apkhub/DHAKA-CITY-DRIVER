# DHAKA CITY RIDER V237 — Call / Background Resume Graphics Recovery

Apply this incremental patch over the deployed V236 repository. Extract at the repo root, replace matching files, keep all other files. Do not clear player storage. V236 fuel, controls, music, world and economy are retained.

The reported screenshots show black building textures and road/pavement surfaces after a phone call, while HUD and vehicles remain visible. This is consistent with incomplete graphics recovery, not a proven device/GPU diagnosis.

## Changes
- Central recovery gate coalesces Android native pause/resume, browser visibility, pagehide/pageshow, mobile focus and WebGL context events. Driving, clock, input, and consumption stay paused through recovery; explicit Resume continues the same game instance.
- Mobile foreground recovery creates a new WebGL renderer/context using existing startup fallbacks. Old context is disposed, canvas handlers rebound, and existing scene/material/texture/shadow resources refreshed. The original ride, vehicle, passenger and world are not recreated.
- CPU-backed 2D canvas textures for procedural roads, buildings, pavements and related texture sources reduce dependence on GPU-backed canvas contents after interruption.
- First recovered frame is rendered before gameplay resumes. Reset render/simulation timestamps and performance sampling; bounded automatic retries (3), with manual Restore Graphics in pause menu. Recovery can briefly take longer while GPU resources reupload.
- Native APK gets explicit nativeresume, with visible browser focus/manual Resume fallback. In-flight charging/refuelling remains live in the paused game (no premature settlement on background pagehide).
- No changes to player steering physics, money rules, vehicle handling, game music, world layout or names.

## Testing
Regression suite (651 tests), targeted lifecycle and texture tests, and live Three.js scene simulation using mock DOM/renderer. Verified same scene, position, elapsed time, service state and cash across paused graphics refresh. Vite production build and offline asset validation passed. Actual Android call interruption and GPU output are not reproducible in this workspace; test on the affected device.
