# DHAKA TRAFFIC V52 — City environment & atmospheric refinement

Cumulative update from V51. Prior V49–51 work is included. No intermediate deployment required before V53.

## Implemented
- Eight original Dhaka-inspired mixed-use building types, Bangla/English signs, stocked storefronts, window textures, roof parapets/tanks, balconies, vents and AC units. Dual-sided fronts on central blocks serve the main avenue and parallel road. Named Shyamoli institutions and parliament remain in their reserved areas.
- World-anchored streamed parcels, conservative clearance from both road corridors, missing lots at junctions and roundabouts. Removed conflicting repeated generic storefront layers, pushed skyline behind street-level architecture. Near detail and simplified far lots based on graphics settings.
- Brick sidewalk bump relief, two instanced layers for paving strips and drainage grates, deodar branches and foliage cards, high-quality tree shadows, slightly increased sidewalk density on medium/high/ultra.
- Asphalt material extends to the parallel road. Existing V50 lane lines, crossings, worn patches and connected navigation remain.
- Moving procedural clouds and matching directional daylight; gradually changing rain, fog distance, daylight intensity and wet road roughness. Animated rain streaks, persistent wet surfaces that dry after the rain stops, fading puddles and instanced warm light pools at streetlights after dark.
- Existing V51 tier-specific cockpits, traffic AI, horn response, audio, missions and economy retained.
- PWA cache and Android version updated to 52.

## Checks
- 132 automated tests (127 previous + 5 new) cover lot placement and persistence, reserved areas, bounded recycling, wetness/drying and light transitions, actual World construction, material changes, paving and foliage geometry.
- Production build and asset verification.
- Tests use mocked DOM/Canvas; real WebGL screenshots, lighting quality, physical-device FPS, APK build and GitHub deployment are not verified. No usable local Chromium executable.
- Generic buildings and storefront artwork are procedural interpretations, not site-accurate photo scans or official logos. Shyamoli and Parliament models remain stylized. Night lighting uses textured ground glows, not ray-traced light/reflections. Traffic/crowd density remains quality-dependent.
- Final gameplay/stability pass planned for V53.
