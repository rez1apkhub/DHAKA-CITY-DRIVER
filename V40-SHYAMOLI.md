# DHAKA TRAFFIC V40 — Shyamoli district expansion

## Included
- All 33 user-supplied retail/commercial names. See `src/data/shyamoli.js` for the complete bilingual list.
- Shyamoli Foot Overbridge (deck, supports, railings and steps), Shyamoli Park (fence, entrance, path, trees, benches), ASA University Bangladesh, and CKD Kidney & Urology Hospital.
- District-specific storefronts, custom signs, varied heights, glass facades, upper-floor windows, mall and cinema frontage, ATMs, pharmacy counters, and retail displays.
- Deterministic placement in a compact, approximately 300–350 m game corridor. All 37 POIs are unique within the district, placed beyond the roadway, avoiding junctions and bypass roundabouts. Generic overlapping facades and props are suppressed, with a nearby-place HUD label and selected facility dots on the live mini-map.
- District appears for Shyamoli Free Ride starts, ride/challenge starts or destinations, and routes whose approximate intermediate locations include Shyamoli. In the existing one-dimensional procedural free-ride model, the district can be re-anchored when a later ride reaches Shyamoli again.
- Metro sections/train are suppressed in the district area to keep the bridge/set buildings clear. Static facade boxes are batched by material using instances; models are culled by distance.

## How to check
1. Select Shyamoli as your starting point in Free Ride. Drive straight along the main road (roughly 330 m of game distance, varying due to generated intersections).
2. Observe the bilingual boards, storefronts, footbridge clearance, park, the cinema/two shopping complexes, ASA University and CKD Hospital.
3. Try a ride ending at Shyamoli; the district is placed on the approach to the destination. Try a route unrelated to Shyamoli; it should not display this district.
4. Check driver/chase/far views, mini-map POIs, junctions, and traffic. Reload once after deployment to receive the new service-worker version.

## Deployment
Extract both ZIPs and upload their contents to the existing repository root, preserving paths.
Keep both .github/workflows/deploy.yml and .github/workflows/android.yml. After both parts have been committed, wait for Pages deployment. For Android, run Build Android RC APK in Actions; after a successful run download DHAKA-TRAFFIC-V40-debug-apk (debug-signed). Do not treat it as a Play Store release.

## Validation and limits
- 86 Node tests passed (80 inherited + six new district/model tests), including deterministic placement, unique names, sidewalk/bypass/branch clearance district selection, actual Three.js geometry construction/road clearance, instancing and disposal (Canvas label drawing stubbed). All JS/MJS source files passed Node syntax checks.
- The existing game still uses a procedural road corridor, not a street-level GPS/OSM 3D reconstruction. Building designs, exact order, side of road, and relative coordinates are illustrative, not a survey of real shops or official branding. The supplied ambiguous Bangla name “ব্র্যাংক ব্যাংক” is retained (English line: Bank). No claim of current operation or exact real-world storefront appearance is made.
- Production Vite build and build-asset verification passed. Live WebGL rendering was not tested because the local Chromium executable could not launch. Android APK compilation/installation and actual-device performance remain unverified. Run the GitHub workflows and perform the on-device checks above before calling V40 fully validated.
