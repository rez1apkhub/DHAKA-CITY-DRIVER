# DHAKA TRAFFIC V41 — Cockpit, charging and career
Cumulative update on V39 and the saved V40 Shyamoli source. Both ZIPs are required; extract into the same repository root (do not upload ZIPs themselves). Preserve the .github folder. Commit both parts before running Actions or re-run the deployment once both are present.

## Implemented
- Rebuilt original 3D cockpit following the user-supplied 26537.jpg reference: black rounded digital panel, cyan speed, battery icon/percentage, D/R and indicator state, floral handlebar, hand grips, two rear-view mirror cameras with independent mirrored render targets. Mirror rates limited to 10 Hz / about 5–6 Hz low quality. HUD horn and steering buttons have dimensional styling; pedals metallic. Side view removed, old saved Side setting migrates to Driver.
- Green/white electric rickshaw default profile, lime roof, white lower panels and yellow passenger handles. Existing customization retained except legacy blue/orange defaults migrate to new colors.
- Expanded green pickup mark triggers upon touching it without needing a precise stop; speed set to zero and player placed at curb. Roadside bargaining stays text-based, no in-trip spoken conversations.
- Battery pickups locked at 10% or below. Roadside charging stations every 120 simulated metres, visible on mini-map; approach left curb, stop, select +25% or full. Cash-capped ৳1 per percentage point; battery increases over 0.3 seconds per point, cable and progress. Garage remains fallback. Low-charge navigation aims toward upcoming station. Same energy model shared by all game vehicles.
- Reduced fictional medical fines to ৳50/100/250/500; signal offence ৳50, income debt repayment 15%; minor bump warnings. Base speed 50 km/h, maximum electric speed upgrade 65 km/h, compressed route distances 350–1800 m. Actual duration varies with congestion.
- U-turn button at junction while stopped after checking for nearby traffic; animated turn, reverses driving direction. Existing destinations remain along forward corridor; turn back if required. Existing navigation uses procedural corridor, not surveyed city.
- Career XP, purchase/select upgraded electric rickshaw (৳5,000, 500 XP), CNG (৳15,000, 1,500 XP), private car (৳50,000, 3,000 XP); car ride-request acceptance interface with simulated fare, no real ride-hailing service. CNG/car use existing simplified 3D chassis and shared electric energy/cockpit UI.
- 38 named Shyamoli landmarks/shops including additional Shyamoli bus counter, updated Cineplex signage, Fulkoli Sweets, pharmacies, GETCO office frontage, ATM booths and security guards, park, ASA University, CKD hospital and footbridge. All sites approximate scenery, not exact GIS positions.
- Traffic density target increased 1.22→1.65 multiplier; cyclist, double-deck BRTC, Incepta, Incepta Vaccine, Beximco, SQUARE and office bus text liveries; car colors and previous truck/CNG/bike traffic retained. More roadside pedestrians, varied skins, existing walking animation. Junction police gesture synced to signal with occasional whistle, not independent traffic control.
- Original Night Drive music and existing city ambience retained. No Dhoom recording distributed.

## Limits
Dashboard is a working interpretation, NOT pixel-identical to the reference; no screenshot substituted for a live dashboard. Low-poly assets, no verified official logos or scanned facades, no physical GPS map, limited U-turn navigation/AI, no separate CNG fuel system, no vehicle-specific car interior; no guarantee of actual driving time or frame rate. User-requested names are text liveries, not official brand endorsement. No Android APK build/signing or physical device / actual WebGL visual test in this environment.

## Verification
- Node regression and integration suite: 91 passed, 0 failed. Tests cover revised fines, pickup, Shyamoli clearance, charging economics/threshold/placement, career transactions, top speeds, real Three.js cockpit geometry, and DriveGame scene/charging/U-turn/camera changes with mocked DOM/Canvas and mirror renderer.
- npm run build: successful; scripts/verify-build.mjs: successful.
- No Chromium browser binary installed, so actual WebGL screenshots and device FPS were not obtained. The mock renderer verifies render-target routing, not rasterized mirror imagery.
- Tree foliage now uses instancing, with two canopy forms and quality-dependent density; actual mobile performance still needs measurement.
