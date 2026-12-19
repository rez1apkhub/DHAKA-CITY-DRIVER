# V46 — Emergency priority and living streets

Cumulative V45 upgrade. Extract both ZIPs into the same repository root and commit both parts. Do not commit the ZIP containers themselves. Retain both .github/workflows files. The Android workflow is optional if deploying only GitHub Pages.

## Changes
- Ambulance has dedicated emergency AI, ignores red/amber signals, attempts to change lanes and may enter a clear opposite-direction lane at a junction. It slows or stops for actual physical obstructions. Ordinary cars yield where possible and retain signal control; fixed normal red-light stop-line overshoot.
- Proximity-based synthesized alternating siren and directional stereo; sound obeys game sound and pause preferences.
- Police patrol vans with blue lights and uniformed roadside characters. Fictional nonviolent roadside theft encounter with warning, up to ৳60 loss (never more than current cash), and nearby police protection; no attack animations.
- Denser main sidewalks (6/10/14/16 pedestrians per side per 60m depending on quality) plus lively bypass sidewalks and shops, road markings, curb, pedestrian overbridges, and varied residential materials / roof and balcony details.
- Additional 6.2m-wide connectors every 180 simulated metres, marked on minimap and connected to route selection, with rough patched surfaces and reduced driving speed. AI smaller vehicles may turn through them. The procedural bypass is not a surveyed recreation of Dhaka.
- Four original motorcycle styles (sport, scooter, commuter, delivery); police van model distinct from ambulance.
- Reference-informed Parliament exterior: concrete octagonal mass, geometric circular/triangular recesses, horizontal accents, reflecting-water setting; appears on relevant Sangsad Bhaban trips/start. Stylized scaled geometry, not a photogrammetric model.
- More pharmacy, supermarket, ATM, hospital, bank, university, mall, park, bus counter, sweets and market signage/buildings. Existing V45 Shyamoli district retained.
- Updated service-worker cache, Android version and APK workflow artifact.

## Visual references and limits
Public architectural references: Bangladesh Parliament (https://www.parliament.gov.bd/) and exterior imagery reviewed through web search. Store references reviewed through search included Mithai, Tasty Treat, Lazz Pharma, Shwapno; e.g. https://bangla.bdnews24.com/business/article1807792.bdnews . Signs are authored textures based on reference colors/labels, **not downloaded original storefront photographs or exact official logo artwork**. External image bytes were not available for verified embedding; photo rights were not established. Shops, landmarks and routes are illustrative, not verified real geographic placement. Other bridges, residential shapes, motorcycles and humans are procedural models. No live GPS or real-world police data.

## Verification
Run `npm ci`, `npm test`, `npm run build`, `node scripts/verify-build.mjs`.
Test coverage includes driver scene integration with mock Canvas/renderer, ambulance driving through a red signal, normal vehicles observing red, opposite-lane decisions, proximity siren level, route connectivity, theft cash limits and scene geometry. Actual interactive WebGL rendering, audible siren perception, mobile performance and Android APK installation not verified in this environment (Chromium binary missing). Deploy both parts and test in browser on target phone/PC.
