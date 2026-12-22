# DHAKA CITY DRIVER (DCD) 🛺

Mobile-first 3D web game / PWA built with **Three.js + Vite** (+ Leaflet for the real map).
Drive a Bangladeshi battery-powered three-wheeler through Dhaka-style traffic, negotiate fares,
upgrade your rickshaw and progress to CNG and private car.

Developed by Md. Rezwanul Islam.

## V60 — Driving-only edition

The playable police mode has been retired; AI police patrols, traffic signals, emergency vehicles, fines and all driving modes remain. Upload both parts to the same repository root; all workflows are in Part 1. See the V60 section below for testing and limitations.

## Quick start

```bash
npm ci            # installs the exact versions in package-lock.json
npm run dev       # http://localhost:5173
npm run build     # production build -> dist/
npm run preview   # serve dist/ locally
```
Requires Node 18+ (the GitHub workflow uses Node 20).

## Deploy to GitHub Pages

1. Create a GitHub repository and push the **contents of this folder to the repository root**
   (`package.json`, `package-lock.json`, `index.html`, `vite.config.js`, `src/`, `public/`, `.github/workflows/` must be at the top level).
2. In the repo go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main`. `.github/workflows/deploy.yml` runs `npm ci`, `npm run build` and deploys `dist/`.
4. Open `https://<user>.github.io/<repo>/`.

`vite.config.js` uses `base: './'`, so the game works from any repository sub-path.
The earlier "Dependencies lock file is not found" error came from a missing `package-lock.json`;
it is now committed and the workflow caches against it (`cache-dependency-path: package-lock.json`).

## App icon

`scripts/icon-source.png` is your supplied neon "DHAKA TRAFFIC GAME" artwork; it is only resized (never redrawn).
`npm run icons` (needs Python + Pillow) regenerates `public/icons/*`: 192/512 PNG, maskable 192/512
(artwork at 80% on dark navy), 180 Apple touch icon (same artwork, full square), favicon 32 + `favicon.ico`, and the in-game logo.

## What is in the game

| Feature | Status |
|---|---|
| 3D battery-powered three-wheeler (blue frame, fringed floral roof, orange quilted bench, windshield, headlight, yellow springs, silver bumper) | Working (modelled from primitives, not an imported mesh) |
| Chase camera, steering/accelerate/brake/reverse/horn, keyboard + touch buttons | Working |
| Traffic (cars, buses, trucks, pedal rickshaws, motorbikes), obstacles (cones, handcarts, potholes), pedestrians, collisions, fines | Working |
| Day/night cycle, automatic clear/rain weather cycle, rain particles and wet-road material response, headlight beam | Working |
| Soft low-volume electric motor hum, reduced random horns and filtered city ambience (Web Audio, no audio files) | Working |
| Passenger rides: choose pickup/destination, passenger offer, accept / counter / reject, boarding, drive, stop in drop-off zone, paid fare + tip − fines | Working |
| Battery management (drain per metre, recharge in garage for money, battery-dead failure) | Working |
| Garage: 7 upgrades × 5 levels with real stat effects; body/seat/roof colours; 5 accessories | Working. Visible on the model: colours, accessories, headlight level, side lamps (lighting ≥3), speed stripes (speed ≥3), battery LEDs (battery ≥3), brake calipers (brakes ≥2), grip colour (steering ≥3), spring size/colour (suspension) |
| Career mode (12 missions), Challenge mode (5), Free Ride, Passenger Mission | Working |
| Difficulty Beginner → Expert (unlocked by completed rides: 0 / 3 / 10 / 25) | Working |
| Objectives (no collision, satisfaction, time, battery) | Measured from the real trip; rewards only when they pass |
| Achievements (8) | Evaluated from real stats |
| Profile, wallet (daily income + transactions), settings, pause, game over, completion screens; English/Bangla language option for main menu and game-mode selection | Working |
| Real map screen: 24 Dhaka landmarks on OpenStreetMap tiles, OSRM road route | Needs internet; falls back to a straight line + estimate |
| PWA manifest + service worker (offline cache of the game files) | Working once deployed over HTTPS |

## Honest limitations

* **The map and the 3D world are separate.** The Map screen shows real coordinates and a real OSRM route.
  The 3D drive is a *procedurally generated avenue with recurring narrow cross-street / neighbourhood-lane junctions* (illustrative scenery) whose length is scaled from the
  real estimated distance. The 3D roads do **not** follow OpenStreetMap geometry, and the route line on the map is not what you drive.
  During a ride the HUD only reports which real landmark is nearest to your progress along the straight line between the two places.
* Landmark coordinates are typed in from general knowledge (`src/data/locations.js`), not downloaded from OSM. Please verify them before relying on them.
* The driver starts at the pickup point (there is no separate "drive to the passenger" leg).
* No multiplayer; no saved-game cloud sync (progress is in `localStorage`).
* OSRM's public demo server and OSM tiles are used lightly for the map; for heavy use host your own or use a provider.
* Performance was reasoned about (shared geometry, chunk recycling, quality setting) but not benchmarked on real phones. Weather and added foliage/crowds should be checked on low-end Android devices.
* No real-device Android performance/touch test was completed for this update; see TEST-REPORT.md for the exact verification status.

## Project layout

```
index.html  vite.config.js  package.json  package-lock.json
public/      manifest.webmanifest, sw.js, favicon.ico, icons/
scripts/     make-icons.py, icon-source.png
src/main.js              app controller (screens, actions, game launch)
src/core/                state (save), audio, controls, utils
src/data/                locations (map), missions, vehicle upgrades
src/game/                rickshawModel, world, traffic, driveGame, negotiate, garageView, textures
src/ui/                  screens (HTML templates), mapScreen (Leaflet)
.github/workflows/deploy.yml
```

## Controls

Keyboard: ←/→ or A/D steer · ↑/W accelerate · Space brake · ↓/S reverse · H horn · C change camera (chase / far / side view) · Esc pause.
Touch: on-screen buttons. Drive on the **left** lanes; the oncoming lanes cost passenger satisfaction.

## License

MIT — see `LICENSE`.


## Update notes — visual and immersion pass

- Reworked pedestrians with smoother capsule-based body, limbs, face details and footwear; increased sidewalk/crossing pedestrian activity.
- Replaced the harsh sawtooth motor sound with a quiet sine-wave electric-motor hum, softened its gain and reduced distant horn frequency/volume.
- Added a repeating neighbourhood cross-street / narrow lane branching across the avenue chunks. This is procedural scenery, not a real mapped Dhaka road graph.
- Rebuilt roadside tree crowns from layered foliage clusters and visible branches for a less primitive silhouette.
- Added an automatic clear/rain weather cycle, rain particles and a wet-road roughness response.
- Added articulated traffic-police arm gestures that change with signal phase and a radio button that reports the current simulated junction condition.
- Added English/Bangla selection for the main menu, game-mode menu and settings labels. Other screens remain English in this release.

### Verification note
All JavaScript source files were checked with `node --check`. A local production build could not be completed in this environment because `npm ci` did not finish downloading/installing Vite; therefore `npm run build` is not claimed as passed. GitHub Actions remains configured to use the committed `package-lock.json` and `npm ci`.


## City detail follow-up
This update further improves procedural Dhaka street dressing: weathered apartment facades with balcony/window detail, roadside vendor stalls, parked two-wheelers, and fuller branching tree canopies. These remain real-time procedural Three.js assets; they are not photorealistic scans or a fully modelled real Dhaka district.


## Dhaka street audio update

The sound engine now uses a quieter low-frequency electric motor tone and a separate adjustable city ambience bus. The city layer schedules short, spatialized procedural events: passing-traffic swells, distant varied horns, soft crowd-murmur textures, occasional rickshaw bells and diffuse street activity. Settings now include independent overall, city ambience and motor volume sliders. This is synthesized Web Audio ambience, not field-recorded Dhaka audio; authentic recorded voices/traffic would require separately licensed audio assets.


## Dhaka City Traffic Expansion
- Added a procedural Bangladesh-style green CNG auto-rickshaw to ambient traffic.
- Increased ambient vehicle population by about 22% while retaining difficulty and quality scaling.
- Increased pedestrian crossing frequency and varied crossing pace.
- Added zebra crossing markings and curb-ramp details at generated neighbourhood cross-street junctions.
- This is still a procedural illustrative 3D city; it is not a geographically accurate 3D reconstruction of Dhaka.


## Driver View camera update

A first-person Driver View is available from the in-game camera button and Settings > Driving camera. The camera sits at the driver's eye line, follows steering direction, and uses a wider field of view for forward road visibility. Camera cycle: Chase (close) → Far chase → Side → Driver → Chase. The service-worker cache version was incremented so deployed clients fetch the updated app files.

## Dhaka street realism update (December 2026)

- Reworked pedestrian figures with more natural body proportions, layered clothing, face details, articulated arms/legs and a visible walking gait.
- Added ground-floor retail frontage modules to the procedural street chunks: glazed display bays, ribbed rolling shutters, concrete columns, coloured fascia, projecting awnings, shelves, packaged goods and warm shop lights.
- Changed roadside tree foliage clusters to faceted, irregular icosahedral forms with varied rotations/scales to reduce the repeated lollipop-like silhouette.
- These are procedural real-time 3D assets, not photogrammetry or scanned real people/buildings/trees. Appearance depends on device GPU and camera distance.

## Advanced update
See [ADVANCED-UPDATE.md](ADVANCED-UPDATE.md) for changes, validation and known limitations.

## V13 3D city update
See [CITY3D-UPDATE.md](CITY3D-UPDATE.md) for changes and verification limits.

## V14 update
See [V14-ROADPLAY.md](V14-ROADPLAY.md) for changes, limitations and manual test steps.

## V15
See [V15-ROAD-SAFETY.md](V15-ROAD-SAFETY.md) for changes and verification limits.

## V16
See [V16-LIVING-CITY.md](V16-LIVING-CITY.md) for changes and limitations.

## V17
See [V17-DRIVING.md](V17-DRIVING.md) for changes and limitations.

## V18
See [V18-JUNCTIONS.md](V18-JUNCTIONS.md) for scope and testing.

## V19
See V19-NAVIGATION.md for implemented changes and limitations.

## V21
See [V21 traffic report](V21-TRAFFIC.md).

## V22
See V22-NAVIGATION.md for scope and limitations.

See [V23 street life report](V23-STREETLIFE.md).

## V24
See [V24-PASSENGER.md](V24-PASSENGER.md) for changes and testing limitations.

## V25
See [V25-DRIVING.md](V25-DRIVING.md) for changes and limitations.

## V26
See V26-PICKUP.md for changes and limitations.

## V27
See [V27-LANE-AI.md](V27-LANE-AI.md).

## V28
See [V28-JOURNEY.md](V28-JOURNEY.md).

V29: see V29-AUDIO.md for audio changes and limitations.

See V30-CITY-TRAFFIC.md for this release.

## V31
See V31-MEDICAL.md. Extract both distribution ZIPs into the same repository root before deployment.

See V32-SAFETY-CAREER.md for the latest update and test limitations.

## V33
See V33-ROAD-EMERGENCY.md for changes and limitations.

V34: see V34-CITY-MUSIC.md.

## V35
See V35-POLICE-DUTY.md.

## V36
See V36-LIVING-GRAPHICS.md for changes and limitations.

See V37-CAREER.md for the latest changes and limitations.

See V38-STABILITY.md for changes and limitations.

## V39 release candidate
See [V39-RELEASE.md](V39-RELEASE.md) for Android build and acceptance instructions.

## V40 — Shyamoli district expansion
See [V40-SHYAMOLI.md](V40-SHYAMOLI.md) for the full list, implementation scope and deployment/test notes.
Choose Shyamoli for Free Ride and proceed along the main road to explore the new district.
Both ZIP parts belong in the same repository root. Keep both workflows; the Android debug artifact is now DHAKA-TRAFFIC-V40-debug-apk.

## V41 — Cockpit, energy stations and vehicle career
See [V41-COCKPIT-CAREER.md](V41-COCKPIT-CAREER.md). V41 contains V40 and supersedes V39. Both parts must be extracted into one repository root; keep deploy.yml and android.yml. The Android Actions debug artifact name is DHAKA-TRAFFIC-V41-debug-apk.

## V42 — Shyamoli storefront visual upgrade
See [V42-STORE-FRONT-DETAIL.md](V42-STORE-FRONT-DETAIL.md). V42 retains V41 gameplay and expands the visual detail of all 38 named Shyamoli locations. Extract both ZIPs into one repository root.

## V43 — Drop-off, cockpit hands, brick footpaths, human models and music
See [V43-DROPOFF-HANDS-STREETLIFE.md](V43-DROPOFF-HANDS-STREETLIFE.md). Extract both ZIPs into one repository root.

## V44
Cumulative city-detail and higher-speed upgrade. See [V44 release notes](V44-CITY-VISUALS-SPEED.md) for changes, verification and limitations.

## V45
Cumulative character, passenger continuity, vehicle detail, district facade, and cockpit update. See [V45 release notes](V45-URBAN-DETAIL.md).

## V46
Emergency ambulance priority, police patrols, rough connected shortcuts, denser pedestrians, additional bridges, Parliament and commercial street detail. See [V46 release notes](V46-EMERGENCY-CITY.md).

## V47
Cumulative V46 with the five user-provided Dhoom soundtrack recordings, normalized audio, rotating playlist, music ducking and original track fallback. See [V47 music notes](V47-MUSIC.md).

## V48
Original Night Drive background music restored; optional Dhoom radio, color-coded controls, hold-to-boost Turbo and enlarged chase/far instruments. See [V48 release notes](V48-RADIO-TURBO.md).

## V49
Responsive horn, pedestrian clearance, faster arcade driving, adaptive render resolution and richer traffic vehicles. See [V49 release notes](V49-TRAFFIC-RESPONSE.md).

## V50
Swept oriented contact, smooth torque and suspension, junction paint and crossing AI, adaptive traffic LOD, mesh batching and bounded vehicle recycling. See [V50 release notes](V50-PHYSICS-RENDERING.md).

## V51
Career-specific CNG and right-hand-drive private-car cockpits, animated hands, retained dual live mirrors, upgraded player/showroom rickshaw trim and exterior vehicle detailing. See [V51 release notes](V51-VEHICLE-COCKPITS.md).

## V52
World-anchored mixed-use storefronts, safer parcel layout, paved sidewalks, deodar foliage and gradual weather/wetness/daylight transitions. See [V52 release notes](V52-CITY-ATMOSPHERE.md).

## V53 — Final release candidate
Cumulative source, including V49–52. Swept pickup/drop-off contact, reserve-charge routing, unused charge refund, independent touch/keyboard holds, and offline build precaching. See [V53 release candidate](V53-RELEASE-CANDIDATE.md) for verification and deployment limitations.

## V54 — Turbo & District Navigation
See [V54-TURBO-DISTRICTS.md](V54-TURBO-DISTRICTS.md) for cumulative changes, tests, limitations and deployment.

## V55 — Smart Traffic & Side Street (development step 1 of 3)

Cumulative on V54; no separate deployment required if deploying the subsequent cumulative release.

- Replaced live AI lane-to-connector movement with sampled, arc-length curved paths on actual main/parallel/shortcut roads. Four-way junctions can now receive small vehicles making a right-spur loop and rejoining the original travel lane after cross-axis green. A small share of safe spawns also starts on the spur. Buses, trucks and ambulances remain on their existing main/bypass patterns; ambulances still use emergency logic.
- Junction entry occupancy checks, conflict yielding and projected oriented clearance for turning vehicles. Queue speed follows lead speed and spacing; overtaking now prefers adjacent lanes providing genuinely more space. This is a simulation, not a complete realistic intersection solver.
- Curved junction road surfaces follow the same coordinate logic as traffic; new cross-road markings, shortcut repair patches and side-road sidewalks with animated pedestrians. Added category-specific storefront awnings, displays, entrance detailing and varied roof silhouettes to generic city templates. Existing named landmarks remain original procedural approximations, not surveyed/photorealistic replicas.
- V54 turbo soundtrack, clean nav, career, charging, ambulance and other cumulative features retained. Service worker/Android metadata raised to V55.
- Verification: 148 automated tests passed, including five new tests for smooth trajectories, right-spur signals, queue/entry safety, actual Traffic update loop, and road mesh coordinates. Production build and offline asset checks passed. Mocked/synthetic tests do not confirm live WebGL visuals, actual traffic density/FPS, mobile controls, audio, Android APK or GitHub deployment; those remain unverified. Existing headless Chromium binary was unavailable in V54. Further multi-car intersection deadlock testing and accurate geography remain necessary.
- V55 checkpoint contains the two complete source ZIPs (99 files per ZIP); preserve relative paths and use both only if deploying this version. Planned next steps: V56 visual and navigation refinement, V57 overall stability and cumulative deployment package.

## V56 — District World & Metro (development step 2 of 3)

Cumulative on V55. Keep this as a checkpoint; the intended deployment is V57 after the next development step.

- 25 districts connected by a hand-curated, bidirectional approximate area graph. Route signs and area HUD follow the same sequence and the actual drop-off Z anchor, including branch destinations. The offline map now previews an approximate district route (not a false straight GPS route). Live in-game path still uses the procedural road network; shorter cache intervals and skipping stale initial points improve map tracing. No additional POI pins; charging guidance remains visible when needed.
- Added 17 new named district entries, with original procedural stadium, market, metro entrance, heritage, museum and terminal model types. Existing commercial facades remain. Placement is compressed and approximate; buildings are not exact real-world facades, sign artwork, or maps. Overlapping parcels are omitted automatically; not all named places appear on every ride.
- Metro sections and trains no longer vanish across the full combined district bounds. Elevated track and train share the raised elevation; support columns are skipped at junctions/bridges. Generic footbridges are suppressed near named footbridges. Long-span supports and station geometry remain simplified.
- Location references used for named entries: MRT Line 6 station list (DMTCL), Liberation War Museum contact (https://liberationwarmuseumbd.org/page/contact-us), Bangladesh Tourism Board Ahsan Manzil (https://beautifulbangladesh.gov.bd/district-destination/dhaka/landmarks/115), Bangladesh Bank contact (https://www.bb.org.bd/en/index.php/about/contact), DGHS facility registry (https://hrm.dghs.gov.bd/public/facility-registry/facilities/8/profile?tab=detailed-information), Happy Mart showroom locator. The remaining corridor layout is hand-authored rather than a measured road survey.
- V54 Turbo soundtrack, V55 traffic behavior, control and progression features retained. No extra dependencies or assets; service worker and Android release metadata are V56.
- Verification: 153 Node tests (including 5 new graph, district-geometry and metro integration tests) and production build/offline precache checks. Node tests instantiate Three.js with canvas mocks; no real WebGL frame, gameplay visual comparison, FPS, mobile touch, audio playback, Android build, or GitHub deployment verification. V57 will focus on release performance and regression validation.


## V57 — Performance & Stability (development step 3 of 3)

Deploy V57 only; V55 and V56 are included cumulatively. Both source ZIPs are required, with relative paths preserved.

- Render/update cadence follows the selected 30/60 FPS cap. The simulation divides frame time into integration steps no longer than 1/30 second (maximum 120 ms catch-up) and updates the visual scene once per scheduled frame. Background tabs and pause do not accumulate movement; the pause screen refreshes at reduced cadence. Old scenes are not rendered after a synchronous finish/fail transition.
- Dual live mirrors alternate updates instead of rendering both on the same frame; mirror cadence adapts to quality and rendering scale. Cached shadows and render-target/visibility restoration limit overhead. Driver dashboard continues to show speed, charge and hands; chase yaw uses shortest-angle smoothing, including U-turns.
- Rotation-aware swept collisions, correct world-space rewind on contact, and reverse obstacle detection. Existing normal/Turbo speed and charge balance retained.
- Distant custom district facades stream in bounded groups; static street details use instanced batching while animated people remain individual. Far pedestrian pose and traffic LOD updates are throttled independently of movement. Bus-stop, station-placement, and street visibility updates are cached. These reduce expected workload, not a measured FPS guarantee.
- V54 Turbo music, V55 branch-road traffic/shortcuts, V56 25-district approximate route network and metro improvements remain included, along with charging, career progression and passenger drop-off. No radio UI restored.
- Local verification: 157/157 Node tests; Vite production build successful; build asset checks and all 21 offline manifest entries verified. Mirrors, substeps and route streaming verified with synthetic/mock scene tests. No actual WebGL screenshot/visual comparison, FPS or long-session memory benchmark, Android/mobile touch playback, APK build or live GitHub Pages deployment was performed. Exact surveyed Dhaka geography and real storefront photography/logos are not implemented; existing original procedural models are approximations. Audio rights were not independently checked.
- Two GitHub-ready source packages contain 99 files each, excluding node_modules and dist. Extract both into the same project root, preserve hidden .github/workflows and other nested paths, upload both sets to main, and wait for the final GitHub Pages workflow after both commits. Android workflow is optional for APK builds. 


## V58 — Street Shops, Buildings & Driver Energy

Cumulative on V57. Removes the nearest Shop/POI floating HUD overlay: shop names remain on the 3D signboards, while navigation area and destination remain in the route HUD.

- Improved skyline and storefront palette: red masonry, weathered plaster, cream, blue, sage, white and glass. Flat roof materials replace distorted roof-window textures; upright, varied heights and roof widths; shadow bias adjusted and building self-shadow disabled to reduce artifacts. Distant storefront shells and panels are built before batching so they remain visible. Original procedural assets remain stylized approximations rather than exact photographed facades.
- Eleven streamed street designs: added tea/biscuit stall, Bangla rice hotel and paan/cigarette storefront alongside existing restaurants. Counter, jars, benches, kettle and food display details. Fictional rooftop ads (mobile, tea, travel, apartments) have distinct colors and artwork. Tobacco signage is decorative; only tobacco-free paan and water is offered at the paan stall, no smoking or cigarette stamina reward.
- Saved driver energy begins at 100% for a new or migrated save, separate from vehicle battery. −12 percentage points on each completed passenger trip, plus 0.035 percentage points per moving second. Below 25%, acceleration and max speed are gradually reduced to a 62% floor, so the driver can still earn money. No reset by relaunching.
- In Free Ride, after the passenger leaves, stop near the correct-direction curb at a visible food shop. Tap the food/rest button and choose a shop-appropriate item; stop during the countdown. Cancel or exit before completion without payment. The wallet deduction and energy recovery are committed together at completion, capped at 100%. Low stamina displays shop distance and direction. Passenger trips and timed challenges do not allow breaks; use Free Ride afterward.
- Fictional gameplay pricing and recovery: tobacco-free paan & water ৳15 (+9%, 4s), tea & biscuits ৳25 (+18%, 6s), singara & tea ৳40 (+28%, 8s), rice/dal/vegetables ৳75 (+50%, 12s), rice with fish/meat and vegetables ৳120 (+75%, 16s). Prices and recovery are game balance values, not real market prices or dietary advice.
- Tests: 161 automated Node tests passed, including actual DriveGame payment/cancel/recovery, migrated state normalization, shop type/price/capacity gates, geometry and far building models; previous V57 regression coverage retained. The local production build and asset verification are recorded separately by the build scripts. No live device/browser WebGL visual test, FPS benchmark, audio playback, actual APK build, or GitHub deployment. Independent full eating/walking animation not included; timed HUD break interaction is implemented.
- Deploy both V58 source packages (99 files each), preserving paths. No earlier deployments are needed.

## V59 — Signal Safety, Rest Animation & Smoother Roads
- Paired traffic signals are now on sidewalk bases at ±9.27 m lateral offset, with real swept player collision, stop, damage and a fictional ৳12–40 fine. One fine per sustained contact.
- Side-road junction asphalt uses curved, textured, UV-mapped geometry; shortcuts use the same coordinate corridor and a flush surface instead of a raised slab, with gentler roughness.
- More food storefronts, open generic tea/meal/paan stalls with benches, counters and tables. At a valid curb stop, the driver's break menu parks the vehicle. A walking character enters the shop, waits for the selected meal, pays once and returns. Driving input is locked during the break; the previous camera mode resumes after return. Cancellation before payment returns the character without cost.
- The right-side digital HUD keeps the left sightline clear, with bigger driver-energy text. The route-based current district label uses simulated location, not live GPS; free roam shows last known district and distance from that anchor.
- Lower-cost rendering: faster adaptive resolution, lower distant building detail/animation frequency, longer road geometry and navigation refresh intervals, cached shadows and reduced mirror rendering when overloaded.
- No tobacco energy benefit. Dhoom/Turbo, legacy game modes and save data remain.
- Source deployment: both parts, 99 files each. Existing V58 repo is not required.
- Tests: Node automated regression suite and Vite production build; actual device FPS, WebGL visual review and APK are not verified in this environment.

## V60 — Driving-only edition (2026-12-20)

- Playable Traffic Police game, menu, shift reports, infrastructure purchases, rank and separate police bank retired. Two old source paths now contain empty modules so uploading over an older GitHub repository replaces the obsolete implementation without needing manual deletion.
- Driving career, free ride, passenger mission, challenges, garage, driving wallet, vehicle upgrades, NPC police patrols, signal officer, ambulance and traffic fines retained. Existing driver progress remains on the same browser origin. Previous police progress is archived locally when possible, not transferred to driving cash.
- Showroom rendering capped at 30 FPS; driving still respects selected 30/60 FPS. Reduced temporary traffic/pedestrian arrays and repeated signal transforms/material writes during driving. Traffic density and visual assets are unchanged.
- Validation: 166/166 Node regression tests, Vite production build, asset and offline manifest checks passed. No Chromium executable in this environment; no interactive driving or physical-device FPS measurement. Removing the playable police mode reduces download/bundle size, but it was not running concurrently during driving, so lag-free performance is not guaranteed.
- Deployment: extract both V60 ZIPs, upload their contents to the same repository root. Part 1 includes the complete .github folder, with deploy.yml and android.yml. Existing repositories can overwrite matching files. On a new repository, wait until both parts are uploaded before judging the last workflow. Prior release documents are historical.

## V61 — Driving performance pass

Cumulative from V60, intended as an intermediate checkpoint; deployment is planned after V63.
- Detailed distant traffic subtrees are detached from rendering traversal and reattached near the driver, preserving state, wheel/light references, identity and collision dimensions. Traffic pool teardown restores detached detail before disposal.
- Ambient footpath, side-road and crossing pedestrians use a lightweight animated distance proxy with hysteresis. Near models, passengers, driver and waiting passenger gestures remain detailed. This is a visual LOD only; pedestrian safety and traffic counts are unchanged.
- Conservative longitudinal collision broad phase skips obviously separated actors before detailed swept contact. Includes randomized regression coverage.
- Lower mirror resolution under pressure or Low quality (192x96 instead of 320x160); both rear views continue to update on separate targets. This trades far mirror sharpness for less rendering work.
- Skip motion transforms of invisible metro train; stop updating dry puddles. Showroom frame timing no longer trains driving resolution scaling.
- Validation: 170/170 Node regression tests, production Vite build and offline precache/assets verification passed. The environment lacks a runnable Chromium browser; no live frame-rate, Android or visual road test completed. Improvements are structural, not a measured FPS claim.
- V61 is cumulative; no separate deployment necessary. All workflows remain in Part 1 in the split release.

## V62 — Streetscape and model visual pass (cumulative)
- Distinct background building window layouts and matching night emissive map (no glowing wall pixels).
- Distant commercial buildings retain upper facade detail with at most two extra planes per lot; LOD hysteresis prevents repeated switching near the boundary.
- Added original storefront product packing details, upper-floor curtains/grilles, textured bricks, leaf veins, shaped palm fronds and deodar foliage. More garment and shoe detailing close up.
- Car, truck, CNG and bus proxy paint stays consistent with the full model.
- All earlier rickshaw-only gameplay, controls and V61 performance optimizations retained. No third-party photographic likeness or exact logo added. Visual appearance and device FPS require physical browser/device evaluation; Node scene tests do not establish photo-realism or frame rates.
- V62 is a checkpoint for cumulative V63; no separate deployment required. Keep all .github workflows in Part 1 only.

## V63 — Cumulative deployment candidate
- Passenger seat alignment is preserved in the actual live model; CNG passengers are scaled and positioned to meet the bench, while the rickshaw keeps its original seated anchor.
- Input and torque reset when negotiating, boarding, unloading, charging, or resuming. A low battery or invalid fare cannot accept a roadside ride. Existing swept marker contact, departure animation and one-time fare/tip settlement preserved.
- Roadside charging now persists prepaid credit, battery progress and wallet in the same save. On reload, unused credit is refunded against latest saved battery once. Normal completion/cancel clears the credit. Existing saves use the same localStorage key. Battery percentages are no longer rounded when a trip finishes/exits.
- Minimap shows a nearby charging point when not on a trip; at reserve charge, routing and distance display the actual charging bay, then return to the trip destination. No extra unrelated location points. Old route signs and stale parliament anchor removed when applicable.
- Release includes V60 driving-only mode, V61 performance pass, V62 visual pass, and all earlier cumulative functionality. Models and geographic layouts remain approximate procedural representations, not exact photographs/maps.
- Both ZIP contents belong in the same repository root. Prefer one commit after extracting both archives to the same folder. GitHub web upload: upload Part 2 first and commit, then Part 1 and commit (only Part 1 contains .github/workflows/deploy.yml and android.yml). An interim workflow can start before all files are present; judge the final commit's workflow. Do not upload ZIPs themselves or extra enclosing folders. GitHub Pages source must be GitHub Actions. Android workflow is manual and optional.
- Local validation: Node scene/logic tests, production build, asset and service-worker offline manifest checks. No functional local Chromium, physical Android device, GitHub runner, or APK validation; actual FPS, app install, rendered appearance and audio require device testing.
- Keyboard auto-repeat cannot silently resume a held accelerator after a service reset; emergency nearest-vehicle lookup now uses a single pass with no per-step sort.

## V64 — Deployment correction (2026-12-21)

GitHub logs showed three obsolete assertions in tests/v60.test.js and tests/v61.test.js retained from an older upload. Upload-only updates do not remove omitted files. This release explicitly overwrites both test files: retired police modules must be inert (not physically absent); Dhoom playlist must switch with Turbo, not a separate radio. The stationary pedestrian assertion revealed a genuine zero-velocity horn issue, now fixed with a safe retreat speed while staying stationary off-road. All tests still run; no test step is disabled. The earlier partial upload also showed outdated policeDuty and vehicle LOD assertions; their current V63 replacements are included.

Upload both V64 parts over the repository root, Part 2 first, Part 1 last. Part 1 includes both workflows and all tests. Two old historical update documents are omitted from the release ZIPs to keep the 99-file limit per archive; no runtime assets are removed. Existing files of those names may remain harmlessly in the repository.

## V65 — Free steering and connected local roads
- Uses a stable world heading: no automatic straightening, no steering angle clamp, and swept road edge collision without lane snapping. Manual cross-road turns and reversing supported; U-turn assist retained.
- HUD speed/charge and status cluster returned to left. When projected signal heads overlap the cluster, the cluster fades. Cockpit gauges remain in driver view.
- Offline north-up navigation: blue heading arrow, red destination pin, green route, routed distance, next-turn prompt; route recalculation as player moves. Low battery temporarily routes to the next charging bay. Side, main, bypass and western local-road destinations use the same geometry as rendering/collision.
- Adds curved western local road with sidewalks and sparse two-way light traffic, linked at alternate four-way intersections, and retains existing T/cross junctions, mini-roundabouts and rough shortcuts. The map is a scaled procedural corridor, not a surveyed replica; district sequence is curated from approximate geographic connections (not GPS or live traffic). AI on new local road follows its own lanes; no AI turning between new outer road and bypass yet.
- V64 content retained. ZIPs use the already successful split, Part 2A then Part 2B then Part 1 (both workflows in Part 1). No dependency folders included.
- Testing uses Node automated tests and production build, including mocked scene integration (not a live WebGL browser/device). Visual overlap, actual frame rate, device-specific audio and deployment cannot be guaranteed until real gameplay.

## V66 — Connected traffic
Local light vehicles can enter and leave the western local road through compatible four-way junctions. Curved turn paths share the actual road mesh and collision corridor, with occupied connector/exit checks. Existing main/bypass traffic and emergency behavior remain intact.

## V67 — Two-way passenger service
Additional right-side and outer-local-road waiting passengers stream with the city. Pickup markers are on the appropriate curb; positive-direction rides select genuine forward destinations and orient drop-off and passenger exit on the proper side. Existing fare, tips and energy rules apply. New curb positions are recognized as safe parking.

## V68 — Route-aware navigation and charging
- Tap the minimap to switch between full trip and local-detail zoom. Offscreen pins remain in the direction of the actual destination. Remaining distance projects onto the computed route, and the rendered line is thinned at screen-pixel scale.
- At 10% charge or lower, compare candidate stations by drivable route distance instead of straight-line direction. Lock target to avoid pin flicker while approaching; taking a large detour permits selection again. Charging above 10% restores the passenger route. The existing 10% pickup lockout remains.
- All V66 and V67 updates included. This is a procedural scaled city, not live GPS or a surveyed Dhaka replica. New local road turning is limited to compatible four-way intersections, light traffic, and modeled routes. Charging bays remain on the main road. Tests use Node, real geometry and mock browser/renderer integration, not a live WebGL/mobile FPS benchmark.
- Deployment: extract all three archives into the repository root, upload Part 2A, Part 2B, then Part 1. Both workflows are in Part 1. No intermediate versions needed.

## V69–V71 — passenger call, pickup and navigation update
- V69: short Bengali questions ("এই মামা, যাবা?", "এই মামা, যাবেন?") with differentiated rate/pitch, preferred Bengali voice, distance-controlled volume and a timeout to prevent stuck soundtrack ducking. Voice is browser TTS, not actor audio. Bengali voice availability and expressiveness vary by device.
- V70: prioritize the touched green marker, choose nearby passengers on the matching curb instead of calling across parallel streets, and animate a timed raised-hand gesture when calling. Contact from either heading still starts the text negotiation.
- V71: route deviation triggers recalculation; on-route updates reuse the route for up to three seconds, with nearest-segment distance projection and heading-aware turn indicators. During a charging detour, mission progress stays unchanged.
- Existing V68 systems and soundtrack retained. The map is procedural and Dhaka-inspired, not exact geographical GIS data. Real WebGL performance, on-device voice quality, and Android APK are not validated by the automated tests.

## V72 — Driver pose correction
- Corrected the seated rickshaw driver's arms in the welcome/garage model and the third-person driving model. The hands now use a two-joint inverse-kinematics pose tied to the actual steering grips. The physical handlebar rotates around its own steering axis rather than sweeping sideways from the front wheel pivot.
- Driver-specific hand and seated leg geometry; the feet rest on the front platform, the hips retain the existing seat contact. Other passenger and pedestrian meshes retain their previous pose.
- Geometry tests check grip contact at seven steering angles and sixteen turntable orientations, the actual rotating GarageView and the shared DriveGame visual update. No live WebGL screenshot or frame-rate test was performed; real-device visuals still need checking.

### V75 visual quality & bilingual rules
See [V75-HD-PERFORMANCE.md](V75-HD-PERFORMANCE.md). Upload the contents of the cumulative patch into the repository root, retaining all existing assets and workflows. Choose Settings → Graphics quality → High on a capable PC, or Medium on lower-powered hardware; Settings → Frame rate limit and Show FPS and render resolution allow measurement rather than assuming a guaranteed frame rate.

### V76 — continuous sidewalks and brighter street lighting
See [V76-STREET-LIGHTING.md](V76-STREET-LIGHTING.md). Noon starts clear with stronger sunlight; evening lights cover side streets, shortcuts, and roundabouts. Upload this cumulative patch to the existing V63+ repository root; keep unchanged assets.

### V77 — connecting-road turn clearance
See [V77-CORNER-TURNING.md](V77-CORNER-TURNING.md). Tapered, widened junction and shortcut mouths align asphalt and collision; signals move away from the turn. Manual steering with temporary high-speed turning assistance. Upload the cumulative patch into an existing V63+ repository.

### V78 — economy, alley network and optional food stops
See [V78-ECONOMY-ALLEYS-FOOD.md](V78-ECONOMY-ALLEYS-FOOD.md). Lower cash penalties and prices, damage-based minor collisions, one turbo track, wider connected shortcut coverage, district progression and amber food bays. Upload cumulative V63+ patch into existing repository.

### V81 — connected driving, roadside workshop and rendering refinement
Cumulative V63+ patch containing V79–V81 and the previous V64–V78 changes. See [V81-CONNECTED-DRIVING.md](V81-CONNECTED-DRIVING.md). Upload into an existing V63-or-newer repository; keep existing unchanged files. No separate V79/V80 deployment required.

### V82 — selectable steering controls
Choose Arrow buttons + separate horn or Steering wheel + center horn from Settings or the in-game Pause menu. Wheel turning is analog (±120° rim rotation); releasing the rim returns to center. Existing keyboard, pedal, Turbo and indicator controls remain available. The selected steering mode persists with the save. See [V82-STEERING.md](V82-STEERING.md).

### V83 — city and HUD refinements
Bangla-first Game Rules, instant sound button, separated instrument stack, gentler steering, wider main road, side-road-only potholes, continuous sidewalk walkers, district scenery and extra street/vehicle detail. See [V83-CITY-AND-HUD.md](V83-CITY-AND-HUD.md).


### V84 — emergency recovery / economy soft-lock prevention
- Existing saves retain wallet, rides, upgrades and resources. New recovery ledger and daily login reward are persisted separately.
- Garage > Battery: partial charge at ৳0.60 per percentage point, rounded up; at 10% or less, restore to 35% through normal payment or ৳25 emergency debt.
- Garage > Workshop: condition 20% or less can recover to 40%; if unaffordable, emergency debt ৳60.
- Garage > Recovery: energy 20% or less can recover to 55%; if unaffordable, emergency debt ৳25. Normal garage meal is ৳25 for up to 35 energy points.
- One outstanding emergency debt at a time. When already indebted and unable to pay for a critical service, garage assistance provides only the minimum service after a countdown (25s battery, 35s repair, 20s meal); no cash payout. Collect after the countdown. Saved countdown can resume after reload.
- Up to 30% of future gross earnings pays the emergency debt, in addition to existing medical/traffic deductions (up to 15%, rounded). Manual payment in Wallet. New purchases and upgrades restricted until emergency debt is cleared; owned vehicles and essential services remain usable.
- First login per Dhaka calendar day credits ৳50. Pause menu can end a ride without payment and open Recovery. Passenger pickup threshold remains strictly above 10%.
- Includes V83 and earlier cumulative changes. Extract into the existing repository root; commit all files together. Do not reset saved data.

### V85 — energy-aware rides
- Roadside passenger offers preferentially choose a destination that fits the remaining charge and a small reserve; the negotiation displays the estimated in-game charge requirement.
- The estimate is conservative under ordinary driving and is not a guarantee (Turbo, detours and congestion can use more). The existing strictly-above-10% pickup rule and V84 recovery remain unchanged.
- An occupied vehicle with a reachable nearby red drop marker can finish the trip before charging instead of being directed away unnecessarily.

### V86 — two-way traffic and crossings
- New moving traffic spawns ahead or behind relative to heading after U-turns, with the same lane rules in both travel directions. Red-light violation detection covers either legal main-road direction.
- Pedestrians try to enter crosswalks only when the main-road red phase has enough time left, continue to the curb, and walk away on valid sidewalks instead of disappearing immediately. Horn and clearance checks remain enabled.
- Long-distance traffic and finished walkers are still streamed out to bound the actor budget.

### V87 — navigation
- New lightning shortcut beside the map manually routes to the nearest accessible simulated charging station; toggle again to return to the passenger destination. Finishing charging clears the manual detour.
- Map displays estimated remaining travel time and distance, using the simulated graph and congestion cost. Route rebuilds are throttled, but destination changes and genuine detours are handled promptly.

### V88 — visible economy and rendering refinements
- Drop-off receipt includes actual debt deductions and net fare retained, in addition to fare and tips. Bonus earnings remain separate. Daily income uses the Dhaka calendar day.
- Roadside charging stations have a cabinet, vents, roof and bilingual sign. The three streamed stations share resources, and those resources are disposed on leaving the drive. Fixed HUD elements are looked up once per game session.
- V85–88 are one cumulative update including V84 and preceding releases. The existing repository assets/workflows not present in the ZIP remain in place. Upload all extracted entries together; do not reset player data.
- Automated validation covers state, navigation, traffic direction, charge logic and mocked Three.js scene/HUD integration. Live WebGL, visual fidelity, actual FPS, and device-specific behavior require real-device playtesting.

### V89 — service credit, navigation, signal visibility and clarity
- Generic and district pedestrian overbridges verify stair footprints against the curved road network, connecting road aprons and diagonals. Generic stair positions follow curvature, and both types land outside the main driving lanes.
- Each simulated charging station is spaced 240 m apart (previously 360 m). Below 20% charge, map marks the nearby reachable charger; empty vehicles automatically route there. Below 20% stamina, map marks a nearby available food stop. Occupied trips continue to show their destination and emergency detours retain the red destination marker.
- In Free Ride the next actual unused, visible roadside passenger is marked and routed to after the previous ride. Food and charging are prioritized if critically low. The marker is replaced when the waiter is used or streamed away.
- Cash-short critical charging (below 20%, credit-assisted charge up to 35%) and food (below 20% energy) may use an advance. Combined emergency/service credit is capped at ৳80; existing garage assistance remains the fallback. Cash never becomes negative. Unused advance is cancelled, not refunded as cash. Existing fines/compensation are repaid from income at up to 15% gross (rounded), emergency and service credit together at up to 30%. HUD and Wallet show total outstanding; receipts show actual deductions.
- Mini-roundabout islands have animated fountain jets. Main-road approaching junction signal appears in the HUD with the synchronized actual phase and distance; physical poles remain.
- Improved clear-weather draw distance/fog and contrast, increased adaptive pixel budget (desktop medium 1.5x vs 1.25x; subject to GPU and screen limits). New saves default to 90 FPS cap; 30/60/90/120 remain selectable. Existing choices preserved. Actual refresh rate and FPS depend on hardware and browser.
- This cumulative patch includes V64–89 and is intended for an already deployed V63-or-later repository. Retain unchanged assets and existing deploy.yml. No need to install intermediate versions.
- Tests use Node and real Three.js geometry with mocked DOM/renderer; actual GPU rendering, performance, screens, Android APK and GitHub deployment require device/repository validation. Offline simulated roads are not a geographically exact Dhaka map.


### V90 — DCD official rebranding
- Approved DCD artwork is the exact source image in scripts/icon-source.png, resized without redrawing for menu, loading screen, favicon, Apple and PWA icons and Android launcher. Maskable/adaptive versions add emerald/transparent safe-area padding; the OS may mask or truncate the icon/label.
- Visible title, full app label, PWA metadata, Android app label, workflows and release version now use DHAKA CITY DRIVER / DCD.
- Preserve legacy Android application ID, WebView origin, PWA id/scope and browser localStorage key so in-place updates on the same origin preserve existing player data. APK must be signed by the same key for in-place installation. Do not clear site data or uninstall.
- Gameplay remains V89. Cumulative V63+ patch is split only for upload file limits; extract both into the same repository root and preserve unchanged files. No need to deploy intermediate versions.
- Automated tests and production build validate web assets and identity compatibility; actual Android installation/launcher and PWA refresh still require device verification.

### V91 — DCD Turbo music update
- The supplied DHOOM 4 BGM replaces audio/dhoom-01.mp3. Full track preserved, MP3 128 kbps stereo, album art removed to reduce file weight. The source file's licensing has not been independently verified; confirm rights before public distribution.
- Normal and welcome music (Night Drive) unchanged. Turbo plays only when Turbo is active, loops the single track, resumes the previous normal music when deactivated, and honors sound controls.
- Keep the V90 DCD official icon and identity. Cache bumped to V91, Android versionCode 91.
- Cumulative V63+ delivery: Part 1 contains prerequisite artwork, audio, and supporting files; Part 2 contains all .github workflows and the final code. Extract both and commit together, or upload Part 1 before Part 2. Retain unchanged repository files.

### V92 — Clear weather, emergency spacing, premium controls, squircle icon
- Automatic rain/fog/cloud cycling disabled for regular play; existing explicit historical weather rules are retained for potential later modes.
- Ambulance ambient random spawn removed. A single ambulance is scheduled after 180–300 seconds of gameplay, with retry only after a five-second wait if blocked. Police and emergency behavior are unchanged.
- Metallic vector-icon controls: pause in upper-right, camera immediately left, hazard retains a separate compact control, left/right indicators align above the full-width horn, light/sound above reverse/brake and Turbo above acceleration. Arrow and wheel layouts remain selectable.
- Rounded-square DCD artwork now preserves transparent corners in web and legacy Android launcher assets. OS launcher masks and installed PWA icon caching can still alter the visible shape; actual device verification is needed.
- V92 is an intermediate development checkpoint, not a release. V95 will include later performance/graphics stages.

### V93 — Adaptive rendering / major lag reduction (intermediate)
- Adaptive CPU/frame-time governor with recovery hysteresis, workload-aware crowd and traffic visual LOD, mirror cadence and cached shadow refresh.
- Mobile renderer caps requested frame rates at 60 FPS; desktop retains selectable ceiling up to 120 FPS. This is a ceiling, not a guaranteed actual rate.
- Less allocation in lane selection; seeded equivalence tests against previous safety and lane-selection behavior. Physics, crowd path movement and collisions are unchanged.
- V93 is an internal checkpoint for the cumulative V95 deployment; no intermediate ZIP required.

### V94 — Visual clarity and original city detail (intermediate)
- World-anchored asphalt UVs on the main corridor, side roads, junctions, shortcut links, roundabout and diagonal roads; continuous texture scale across streaming boundaries. Fine aggregate instead of repeated painted cracks on the main road.
- Sharper clear-weather distance profile (day/night still distinct), layered glass reflectance, deterministic weathered facades, shop interior depth, tree bark, tire tread and cached bus livery labels.
- Seated AI rickshaw, bicycle and motorcycle riders; helmet attached to the rider head; subtle gait counter-rotation. Player controls and collision geometry unchanged.
- V93 adaptive rendering retained; no new high-poly city assets or extra texture requests. Procedural visuals remain stylized approximations, not exact real buildings or photorealistic models.
- Intermediate checkpoint: package only with V95.

### V95 — Cumulative deployment (V92–V95)
- Retains all V92 professional control alignment, dry weather, ambulance interval and rounded launcher artwork; V93 adaptive graphics; V94 city/road/rider detail.
- Sustained visible frame stalls (three consecutive intervals at or above 250 ms) now trigger adaptive scaling instead of being discarded. Isolated hitches stay tolerated. FPS diagnostics include slow visible frames, and scene/visibility/pause transitions reset measurement.
- Eliminates remaining implicit rain fallback in world rendering. Separate Three.js vendor chunk improves cache reuse on subsequent builds; actual runtime performance depends on device.
- Both ZIPs together provide the complete current source, dependencies manifest/lock, required assets, Android project, tests and workflows. Extract both into the same repository root. Upload Part 1 then Part 2 (ideally commit together); both workflows are in Part 2. Older reports and unused alternate Turbo music are intentionally omitted; existing legacy copies need not be deleted to build. The precache build script excludes obsolete audio.
- GPU performance and visual appearance require a real browser/device playtest. Android debug APK builds in the manual GitHub workflow; no local APK certification. No independent verification of the user-supplied music license.

## V96
See [V96-UPDATE.md](V96-UPDATE.md) for the incremental update, speed tuning, HUD fixes, fountain and mobile rendering changes.

## V97
See [V97-UPDATE.md](V97-UPDATE.md) for the V96 incremental patch: lower rickshaw speed, swept pedestrian collision, easier roundabouts, separate weather/condition HUD row, and increased fares.

## V98
See [V98-UPDATE.md](V98-UPDATE.md) for slower driving, reduced drain, two camera modes with no mirrors, horn/hand adjustments, pedestrian routing and local street activities.

## V99
See [V99-UPDATE.md](V99-UPDATE.md) for bounded pavement caching, lower-poly distant crowds, more stable street activities, clearer lighting and cumulative V97-based checkpoint.

## V100
See [V100-UPDATE.md](V100-UPDATE.md) for the cumulative V97-based release, better low-cost traffic silhouettes, stable building LOD, child proportions, pedestrian yielding and WebGL context handling.

## V101 — Mobile clarity & timing
See [V101-UPDATE.md](V101-UPDATE.md). Mobile render resolution, crisp instruments, low-FPS timing and rotation improvements; base V100.

## V102 — Major render optimization
See [V102-UPDATE.md](V102-UPDATE.md) for exact changes and test scope. This full backup includes V101 and all preceding source progress. See [BACKUP-RESTORE.md](BACKUP-RESTORE.md) for restoration.
