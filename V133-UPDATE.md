# DHAKA CITY DRIVER — V130–V133 pilot flyover cumulative update

## Deployment scope
This is a cumulative source overlay for the V119 repository and all intermediate
V120–V129 overlays. It preserves landscape mode, the synchronized traffic countdown,
and prior mobile scene/texture/crowd optimizations. It does not replace the full
repository or alter saved-player identity, existing audio assets, or game credits.
Back up the current deployed source first. Extract the ZIP over the existing
repository root, preserving relative paths, and commit/deploy once. Do not upload
the ZIP itself as the web root. Build using `npm ci`, `npm test`,
`npm run build`, and `node scripts/verify-build.mjs`. The service-worker
cache name and Android versionCode are advanced to 133.

## Four development stages
- **V130: Pilot flyover geometry.** City Link Flyover is a synthetic 180 m
  two-way link west of the main road, with a 7.1 m total deck, tapered approaches,
  a 7 m crest, concrete soffit and barriers, lane markings and instanced supports.
  Its terminal junctions are at simulated Z = -120 and -300. The main road,
  metro alignment and parallel road remain unchanged. The existing shortcut
  at Z = -255 passes beneath the deck, with approximately 4.96 m minimum
  modeled clearance. This is an arcade driving design, not a surveyed or
  engineering-approved depiction of an actual Dhaka flyover.
- **V131: Drivable separate road layer.** Player may transition between ground
  and bridge only at level junction ends; non-level edges block side escapes.
  Vehicles and both camera modes follow the deck elevation and grade.
  Swept oriented collisions distinguish vertical clearance; nearby ground
  vehicles do not cause false midspan bridge collisions. Ground pickup,
  drop-off, rest, repair, charging and U-turn are not permitted on the deck.
- **V132: Traffic and navigation.** Existing-size traffic pool includes light
  vehicles using the bridge, following same-lane headway and yielding at
  the exit junction. Entry and exit use existing arc-length junction-turn
  logic; ground traffic retains its existing road path. Routes use the deck
  only through the endpoints and measure 3D distance; a player on the deck
  is routed to an exit rather than directly to a ground destination.
- **V133: Readability and bounded rendering.** Blue bridge path and F marks
  on minimap, bilingual entrance signs, compact approach/distance/height
  indicator, and automatic off-distance visibility. Only one static pilot
  structure is built, with five batched surface/marking meshes, one instanced
  pier mesh, two signs and two posts. No extra dynamic lights or downloaded
  models. Earlier V129 runtime optimizations remain enabled.

## Verification
- 377 automated tests passed, zero failures (7 new flyover tests).
- Tests exercise profile/clearance, supports, both player directions, both
  AI entry/exit directions, vertical collision separation, route connectivity,
  original ground path, geometry resource release, and existing regressions.
- Production Vite build passed. Relative bundled assets, 18 precache entries,
  offline icons and branding verified.
- Physical Android device FPS, graphics temperature/long-run clarity, and
  manual steering have not been measured. The attempted local WebGL smoke test
  could not launch because the browser executable was absent. Android APK compilation and real
  deployment have not been performed. A smooth phone experience is a test
  target, not a guaranteed FPS improvement.

## Suggested deployment test
1. Clear/reload the old service worker if V133 title does not appear. Start
   Free Ride (for example Shyamoli) and drive forward from spawn toward the
   first main junction (~120 simulated meters). Look for the blue F route
   and the entrance sign. Enter the west-side junction, align with the blue
   bridge corridor and drive along its ramp, staying between the rails.
2. Drive through the bridge and turn onto the main/parallel road at the
   exit; also test the reverse direction. Switch between chase and driver view.
3. Take the old ground shortcut (Z = -255 in the pilot section) and verify
   that the view stays below and oncoming bridge vehicles do not collide with
   the rickshaw. Check that the bridge and ground routes are distinguishable.
4. Try a passenger journey with the destination on the ground; confirm that
   navigation leads to an exit and pickup/dropoff are not possible midspan.
5. On Nubia A76 start with Medium quality, 30 FPS, landscape. Test 20–30
   minutes and report any FPS drops, thermal throttling, clipped geometry,
   physical steering difficulty or blur. Keep the old backup until satisfied.
