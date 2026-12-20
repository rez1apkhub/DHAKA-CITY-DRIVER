# DHAKA TRAFFIC V51 — Vehicle & cockpit refinement

Cumulative release from V50. Intermediate deployment is not required if moving directly to the planned V53 release.

## Implemented
- Electric rickshaw: existing reference-inspired cockpit with two animated hands, live digital speed and battery display, and independent left/right rear mirrors retained. Added metallic step treads, side rails, mudguard trim and reflectors to the player's and showroom models.
- CNG: separate rounded lower body, canopy, structural pillars, safety grille, windshield, front light, rear bench, exterior mirrors; new matching driver cockpit with dashboard moulding, meter-style display and traditional bar/animated hands.
- Private car: separate right-hand-drive camera eye, three-spoke wheel, hand positions following rim, instrument cluster, vents, console, pillars. Front wheel steering and existing four-wheel rolling; live speed, battery, signals and both rear cameras.
- Added sedan/SUV exterior trims, daytime-running-light geometry, steps, mudflaps and reflectors to commercial vehicles, traditional artwork to roadside rickshaws, engine guard details to bikes.
- Existing V49/V50 horn response, physics, speed, route/traffic AI, charging, music/radio, jobs, safety and economy retained. Existing model batching and distance LOD remain in use.
- PWA cache and Android version set to 51.

## Validation
- npm test: 127 passed, 0 failed (includes mocked DOM/Canvas, constructed Three.js geometry, camera modes and DriveGame integration).
- npm run build: passed.
- node scripts/verify-build.mjs: passed, audio and required assets present.
- Not tested: real GPU/WebGL visuals, mobile touch, live FPS, Android APK build, or GitHub Pages deployment. Chromium binary missing.
- Models and artwork are original procedural interpretations, not photorealistic scanned assets; CNG meter graphic is decorative, not a separate fare instrument. Mirrors use the existing rear-scene renderer. Realistic city/lighting/weather refinement is planned for V52, gameplay/stability for V53.
