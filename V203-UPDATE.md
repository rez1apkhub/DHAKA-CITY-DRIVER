# DHAKA CITY RIDER (DCR) — V203
## Living City & Balanced Driving | Incremental deployment patch
**Required base:** successful V202 deployment (including all earlier patches).
This file is an overlay, not a standalone repository. Extract into repository root,
replacing matching files while preserving every unlisted file. Do not clear storage,
rename the repository or change the Android package ID. Commit once after copying
the complete patch. GitHub Pages workflow will build and update the existing app.

### Stage 1 — Smooth single steering and session variation
- Replaces live V197 steering preset selection with a single tuned response. Quick
  taps register promptly; full turns have speed-dependent limits, neutral returns
  quickly, reversal crosses neutral gradually, and pause clears steering.
- All 25 district start pools rotate between main, bypass and local roads with
  safe ground-lane checks. The last five longitudinal positions are remembered;
  the immediate previous position is avoided by at least 15 m where possible.
  Fixed authored missions retain their original starts.
- Main, bypass and local corridors now have separately varied waiting passengers
  with sidewalk and road checks, using a saved session serial. Existing pickup
  and negotiation, destinations, rating and earnings are retained.
- Once boarded, dissatisfied passengers remain until a proper destination stop
  and alighting sequence. Poor service affects tips and rating, not sudden
  passenger removal. Explicit mission failure, game exit and battery failures
  still apply.

### Stage 2 — Traffic and patrol
- Local traffic generation prioritizes the player's active corridor, supplies
  closer initial traffic, and carefully replenishes moving traffic; bounded AI,
  pools, LOD and adaptive graphics retained. We do not promise a fixed count on
  every GPU. The previous signal and queue logic remains.
- Police risk rerolls at 32 m increments in a continuous wrong-way episode;
  brief stops and junction gaps no longer erase accumulated violation distance.
  Actual recovery in the lawful lane resets the episode. Capture remains
  probabilistic, and the existing 25–45 taka fine and stopped turnaround apply.
  Visible patrols follow the current road, not just the main arterial.

### Stage 3 — City presentation
- Local residential corridor moved further from the bypass (approximately 106 m
  offset versus 83 m) using shared navigation, physics and paving geometry.
  One more row of safe instanced residential infill and corresponding far skyline;
  river lookout, river inlets and the flyover mechanism preserved.
- Open hawker-style fruit, vegetable and tea carts, variation in pedestrian body
  widths, staggered shopping/phone/social pauses and subtle arm motions using
  the existing crowd reservation and instanced rendering. No added expensive
  external rigged model or texture packs.
- CNG curved enclosed nose, canvas rear quarter, metal trim and indicators.
  New painted parts use the existing customizable body material.

### Stage 4 — Rebranding & deployment
- Approved three-vehicle emerald glassmorphism DCR icon preserved exactly in
  scripts/icon-source.png; resized PWA icons, mobile favicon, home logo and
  Android launcher derivatives use the same artwork.
- App name, launch screen, in-game home, passport page and relevant metadata:
  DHAKA CITY RIDER (DCR), V203. Existing PWA manifest ID/scope/start URL,
  applicationId, localStorage key and stored save structure retained.
- Installed browser shortcuts may cache old launcher artwork until platform update.
  Refresh/relaunch first; back up player data before considering reinstallation.
- This patch replaces only updated source/assets/tests; existing deployment
  workflow and package lock remain. No audio assets added or modified.

### Validation and device test checklist
- 557/557 automated tests passed. Vite production build, asset verification,
  offline precache (18 entries) and DCR branding checks all passed.
- Test repeat launches in Shyamoli, Gulshan, Mohammadpur, and a local-road district.
- Take short steering taps at 10, 20 and 30 km/h; hold at crawl speed; try release
  and immediate reverse direction; check both CNG and rickshaw (and private car).
- Stop at red with an unhappy passenger; verify rider remains until destination.
- Compare main road and side road traffic, then intentionally drive wrong-way
  over several blocks to see varied police results. Test normal legal driving.
- Confirm residential blocks, hawkers and people on every road, and existing rivers.
- Confirm wallet, garage, rating and progress are unchanged after update.
- Perform 20–30 minute real-device tests on Nubia A76 and Itel Power 70,
  including frame rate, load time, texture clarity and steering feel.
- No actual hardware/WebGL frame rendering or handset FPS benchmark was performed
  here. Automated geometry, simulated scene and source tests cannot establish
  tactile feel or guarantee lag-free gameplay. The city is a synthetic
  Dhaka-inspired simulation, not a real geographic reconstruction.
