# DHAKA CITY DRIVER — V153 | Dhaka Road Fleet Upgrade

## Cumulative deployment
This is a source overlay containing V141–V153. Apply over the V140, V146 or V152
repository root, replacing matching files. Retain all unchanged files and assets, PWA
identity, app icon, and saved data. See V152-UPDATE.md for the preceding changes.

## Reference-inspired vehicles
- All twelve prior bus entries retained, plus six newly distinguishable bus entries:
  pink BRTC city bus, D.I.P. pink/navy, Dhaka Chaka silver/navy, yellow-blue Dhaka
  City, blue bird-motif City Service, and blue heart-motif Nagar Paribahan.
- Refreshed decorative Savar Paribahan front and green/red/blue/yellow side treatment,
  BRTC red-and-green single/decker fleet, local wave/stripe artwork and staff buses.
- All artwork is newly drawn procedurally; not photo textures, copied illustrations,
  exact manufacturer models, or official route timetables.
- White-cab/deep-blue Incepta Vaccine Ltd. refrigerated delivery truck with cooling
  unit, distinct side and rear branding; existing medicine truck and normal cargo
  remain in traffic.
- Bus body corner treatment, roof paint, glazing, fascia and signage varied; side
  window pillars and door positions clear of paint panels. Name material retained
  at both close/far detail. Branded truck cargo ribs shifted outside the main name.
- District-weighted fleet selection at spawning (Savar buses more likely around
  Shyamoli and nearby areas, pink BRTC/D.I.P. more likely around northern corridors).
  All 18 remain possible in all districts. The game uses approximate simulated
  corridors, not verified real-world routes.

## Performance protection
- Finite shared texture/material catalogue: two small 512x128 and 256x128 livery
  maps per bus design, reused by matching buses and both LOD levels.
- Compatible pooled vehicles preferentially reused in their district; unchanged
  two-vehicle-per-kind pool cap and existing traffic budget.
- Existing bus-stop movement, collision dimensions, flyover safety restrictions,
  traffic density, steering, economy and pedestrian logic retained. No new roads,
  real-time lights, extra traffic actors, external assets or downloads.
- 422/422 automated tests passed, including catalogue reachability, district
  preferences, all 18 model/LOD combinations, collision dimensions, vehicle pool
  compatibility and the refrigerated truck. Production build and offline
  precache/branding checks passed.
- Headless visual rendering could not be run because the Chromium executable was
  unavailable in this environment. Real Android/PC graphics and frame rate still
  require the player's test run; no device FPS improvement is claimed.

## Deploy
1. Extract the archive in the repository root. Replace matching paths, not the entire repository.
2. Commit once and run the existing deployment workflow. Check the page title shows V153.
3. Test Shyamoli, Uttara, Mohakhali and other districts. Check individual liveries,
   upper-deck windows, names, AI stops, nearby/far model swaps and the vaccine truck.
4. Test both driving orientations on the actual phone for sustained smoothness.
   Keep saved progress and take full backup only after successful test.
