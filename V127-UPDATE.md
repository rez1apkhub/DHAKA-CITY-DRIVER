# DHAKA CITY DRIVER — V127 Traffic Signal Countdown

## Changes
- Digital countdown beneath the mini-map and above the existing roadside 3D traffic signal lights.
- Displays the number of whole seconds remaining in the current phase, in matching red/amber/green, plus the upcoming junction distance in the HUD.
- The countdown is derived from the same simulation clock and 44-second coordinated cycle used by AI traffic, lamps, and red-light violation checks. Main-road green (18s), amber (3s), and red (23s) are unchanged.
- Cross-axis countdown logic handles its continuous red phase across the cycle boundary, including the staggered timing of different junctions.
- Visible on the relevant approaching main-road junction; the roadside panel is distance-limited (100 m on mobile, 150 m on desktop).
- One baked atlas per driving scene; each panel changes only its UV coordinates and material color when the integer second or phase changes. No per-second canvas redraw or texture allocation; the atlas is disposed when leaving the game.
- HUD updates from the rendering loop independently of slower map refreshes; simulation pause freezes the countdown.
- Builds on all V126 runtime optimizations. No audio or save-format changes.

## Deployment
This cumulative source patch includes V120–V127 changes relative to V119. Extract over the existing source repository and deploy once, retaining unchanged game assets and saved progress.
Test red/amber/green transitions using both camera modes, in portrait and landscape, especially waiting at a red signal and pausing/resuming. Automated tests use simulated Canvas/scene data; physical device WebGL rendering must still be checked.

## Verification
- 359 automated tests passed, 0 failed.
- Production Vite build succeeded.
- Build asset verification, offline precache (18 entries), branding and icons passed.
