# DHAKA CITY DRIVER — V170 Cinematic City & Explorer

**Deployment base:** V169 All-District Crowd & Bazaar. This is a cumulative single-deploy source patch covering the improvements below. It does not contain the complete repository, APK, generated dist, or node_modules.

## 1. Cinematic atmosphere
- Updated one-pass sky shader with a softly layered, moving cloud texture, warm dawn/dusk horizon, sun disc and differentiated overcast atmosphere.
- Existing day-night cycle, stars, moon, wet roads, headlights and streetlights retained. Corrected sky sun elevation independently from directional shadow lighting.
- Free Ride / Passenger Career setup now offers Clear, Cloudy, Monsoon and Fog. Clear remains the default; weather is not forced to cycle. Actual existing grip and visibility settings apply.

## 2. District-specific architecture
- Residential neighborhoods favor low-rise terrace/balcony silhouettes and varied plaster/brick colors.
- Modern and commercial areas favor glass, roof crowns and variable tall-building heights. The shared curtain-wall texture has broad reflective glazing and matching emissive-window coordinates.
- Civic, transit, market, heritage and mixed profiles have their own façade palettes.
- Free driving changes district scene layout at the actual simulated boundary, with hysteresis to avoid flicker when maneuvering near the boundary. The 25 authored locations remain synthetic game coordinates, not real-world GPS.

## 3. Market and night-life visuals
- All eight V169 stall types have larger original Bangla/English storefront designs, striped canopies, recessed shelving, type-specific product displays, physical roof fascias and night emissive material.
- Existing obstacle-tested footprints, sidewalk placement, collision system and adaptive crowd counts remain in place.
- Same maximum 18 supplemental street-life instance batches. Mobile uses a 384×288 storefront texture per type, desktop 512×384. No additional scene lights for shops.

## 4. City Passport and Explorer
- Available from Home and Game Modes. Five tours cover all 25 districts: Old Dhaka, Market Mile, Residential Trail, Capital Lights and Northern Boulevard. Tours begin at different times, Market Mile in monsoon and Residential Trail under cloudy skies.
- Collect a district stamp after driving at least 30 simulated metres in that district. Checkpoints advance in order; tour progress is saved, can resume, and completed tours can be replayed.
- Passport tracks districts, completed tours and best distance without recorded collisions/traffic violations. Idle time and teleports do not count.
- These are collectibles, not extra money / career XP. Local rides, fair fares, existing Game Day limits and fleet commission remain the main economy. Old saves migrate under the same save key.

## 5. Navigation and performance
- Blue Explorer route when free and available; charging, urgent food, existing passenger destinations and explicit pickup selection take priority. A direction hint on the existing map uses the cached route and player's heading.
- Cloud noise is baked into a small periodic 128×128 texture instead of multiple per-pixel hash calculations. No postprocessing pass.
- Only changed supplemental walker poses rewrite their instanced transforms; unchanged slots retain their matrices. Existing 18-batch cap and adaptive density remain intact.
- Mobile 3D rain remains; removed the redundant full-screen animated CSS rain layer on mobile. V168 automatic display-aware clarity is not changed.

## Deploy and test
Extract this archive into the root of the V169 source repository; overwrite changed files and add the new files. Commit and deploy once with the existing deployment workflow. Do not delete save data or reset graphics settings. The PWA cache changes to v170. Allow the updated service worker to activate.

Recommended device acceptance test:
1. Start at Shyamoli and Gulshan, drive onto local roads and compare district façades, pedestrians and stalls.
2. Start at evening/night and compare shop/sign lighting; try explicit Monsoon and Fog from setup.
3. Open City Passport, start Market Mile, follow blue route, collect a checkpoint, quit and reopen. Verify continued progress; low battery should show charging navigation ahead of the tour.
4. Drive 15–30 minutes and compare clear text, steady FPS, memory and touch response in your preferred orientation, including a lower-end phone.
5. Verify existing passenger fares, garage, charging, flyovers and AI fleet business.

## Verification and limitations
Automated logic, integration, scene-object and build checks were performed. A native/mobile WebGL render and measured real-device FPS are not verified here; a local Chromium smoke run could not start because its executable was absent. The final visual result and shader execution therefore need device/browser acceptance testing. This release is an incremental major upgrade within the existing procedural WebGL game, not a completed AAA-grade asset remake.

Final release verification: 477/477 automated tests passed (including 11 V170 tests); production Vite build, asset verification, offline precache (18 entries), and branding/icon checks passed.
