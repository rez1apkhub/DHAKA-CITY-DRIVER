# DHAKA CITY DRIVER — V152
## Cumulative source patch for V140 or V146
This overlay includes V141–V146 as well as V147–V152, so it works over an already
deployed V140 or V146 repository. Extract the ZIP at the repository root and replace
matching paths. Keep all other source, existing audio/assets, icon, manifest identity,
package lock, and saved progress. Commit and deploy once. Do not upload the ZIP as
a single asset or delete unchanged files. This is not a complete source backup.

## V147 — vehicle visual response and customization
- Turning varies wheel travel side-to-side and retains backward/idle behavior.
- Actual brake input/deceleration illuminates rear brake lenses; caliper is mounted
  to the steering assembly rather than rotating with the tire.
- Seat seams, rear lens housing/reflectors; two additional colors and two optional
  custom trims in Garage > Customize. Existing speed, torque and steering settings
  deliberately retained so earlier touch responsiveness is not regressed.

## V148 — more varied living city
- Three new bounded procedural frontage types: city bus ticket counter, community
  clinic and books/stationery. Distinct facade details; same 72 recycled lot slots.
- Deterministic civic/commercial placement preserves the existing food/repair and
  residential locations. No new city chunks.
- Shopper browsing, queue and vendor gestures are varied within existing movement,
  pavement and shared crowd reservations.

## V149 — intelligent ground traffic
- Bus approaches the outside lane when a stop is upcoming and it is safe to change;
  if blocked, skips the stop rather than stopping across the through lane.
- Buses dwell and then continue; passing traffic returns to the outside lane only
  when safe, away from junctions. Existing emergency yield and signals take priority.
- All previously working flyover entrance/exit and ground traffic linkage retained.
  No new road graph or physical bus boarding animations were added in this stage.

## V150 — commercial dispatch
Home > Quick Jobs + Dispatch > Dispatch. All four repeatable jobs require no crash
and no red light violation; passenger missions require 85% satisfaction as well.
Base rewards below are scaled by active vehicle and performance upgrades using V146
fare rules. Debt repayment rules still apply.
- Wholesale Express: 620 playable metres, Tk 850, available to all.
- Railway Transfer: 540 m, Tk 780, 90 XP / 20 reputation.
- VIP Business Ride: 720 m, Tk 1050, 250 XP / 55 reputation and upgraded
  rickshaw/CNG/car.
- Airport Transfer: 940 m, Tk 1200, 500 XP / 40 reputation and upgraded
  rickshaw/CNG/car.
Passenger rides have a seated passenger, arrival marker and drop-off animation.
Terminal missions use simulated existing Motijheel/Uttara area checkpoints, not
new surveyed airport/station buildings. Business progress tracks successful
dispatch count, lifetime gross and one-time milestone bonus (3/8/15 jobs = Tk
250/650/1300). There is no passive-income fleet management. XP and reputation
requirements and reward amounts are initial balancing choices.

## V151 — cinematic environment, low-cost visual detail
- Original baked asphalt repair seams, facade weathering and civic frontage detail.
- Darker wet asphalt with reduced roughness and bump strength, plus one bounded
  instanced ground sheen mesh visible only in/after rain. No reflection render pass,
  no new real-time lights, no downloads. Clear weather remains normal default.
- Existing day/night visuals and Monsoon Courier event retained.

## V152 — runtime protection and release
- Scalar 4-axis oriented collision test instead of temporary vector/axis objects;
  12,000 seeded pairs checked against previous implementation.
- Cached sorted traffic-bucket supersets, filtered per query for live distance and
  removal; reused arrays and bounded pool. No reduced near-player simulation rate.
- Single actor-count pass for traffic and pedestrian spawn decisions, with spawn
  target increment after success. Same road safety and density policy.
- Cache/title, Android version metadata and build verifier aligned to V152.
- Local validation covers original regression suite plus 11 new targeted tests,
  including full scene passenger dispatch and both-direction bus stop simulation.
- Automated simulation/build is not a real device FPS, thermal or visual test.
  Visuals are procedural; no photorealistic third-party models are claimed.

## Deployment verification
Run npm test; npm run build; node scripts/verify-build.mjs.
After deployment, verify V152 in the title and reopen installed PWA if the old
service worker remains active. Test all four dispatch jobs, both flyover directions,
bus-stop behavior, vehicle customization, Monsoon Courier, and 20–30 minutes
of free driving on mobile/PC in your chosen orientation. Do not clear app storage
to update; existing local progress uses the same key. Make a full progress backup
only after satisfactory test run.

Final verification: 418/418 automated tests passed; Vite production build passed;
offline asset/precache verification passed (18 entries).
