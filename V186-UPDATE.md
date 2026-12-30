# DHAKA CITY DRIVER — V186
## V185: Smooth steering
- Finite-time eased steering command, integrated over the simulation timestep.
- Gentle taps, progressive hold to full lock, smooth return to centre and neutral-crossing reversal.
- Continuous speed-dependent gain for CNG/private car and a soft high-speed yaw limiter. Low-speed turning authority remains unchanged.
- All speed limits, touch buttons, haptics, garage upgrades and saved data are preserved.

## V186: Streetscape visual refinement
- All eight market storefront designs now have distinct product motifs, layered awnings, high-contrast Bangla/English signboards and shaded display shelves.
- Shared torso texture adds fabric folds, collar, buttons and pocket; a shared awning texture adds material folds. Each is 128x128 pixels, and both reuse the existing instanced mesh batches.
- Side-wall atlas adds deeper window recesses, glass reflections, curtains, AC detail and plaster variation, without changing atlas size or geometry.
- Asphalt gets subtle baked repairs and wear, without adding decals or changing road geometry.
- Existing adaptive clarity and performance profiles, traffic/crowd caps, and streaming distances are unchanged. No extra street-life draw batches: 22 before and after.
- The version label and service worker cache are bumped to V186. No save schema change.

## Apply
Use the cumulative patch on the V184 repository. Extract ZIP contents into repository root, overwrite same-named files, then commit and deploy once using the existing workflow. Do not delete existing assets or files. The V184 full progress backup is a separate archival ZIP, not the V186 deployment patch.

## Verification
- 512/512 automated tests passed, including new steering and visual tests.
- Production Vite build, offline precache and build-asset verification passed.
- Mobile physical-device performance and in-game feel still need the owner's test run. No claim of measured FPS improvement on physical devices.
