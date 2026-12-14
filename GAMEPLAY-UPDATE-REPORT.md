# DHAKA TRAFFIC – Driving Gameplay Update

## Implemented
- Reworked the horn into a clearer layered two-tone sound and made the game resume a suspended Web Audio context when the horn is pressed. The horn remains available on touch and keyboard (H).
- Cleared the driver camera sightline by hiding the duplicate front steering/wheel assembly in first-person mode; the camera-mounted handlebar and hands remain visible.
- Avoided spawning roadside hazards directly in the player's current lane during initial and subsequent traffic population. Hazards remain in adjacent lanes.
- Added proximity-based roadside passenger detection in Free Ride. A waiting passenger waves, the HUD prompts the player to slow beside them, and a slow approach automatically stops the rickshaw and opens destination/fare negotiation.
- Replaced the straight main road surface, median, and sidewalks with a shared curved centerline containing broad bends and tighter S-curves. Player, traffic, scenery chunks, markers, crossings, and camera follow the same centerline.
- Restored near-miss scoring: close, non-contact vehicle passes award points once per vehicle; the HUD shows the running score and the trip result records points and near-miss count.
- Updated the service-worker cache version to force the new files to be fetched after deployment.

## Validation
- `node --check` passed for all JavaScript files under `src/`.
- `package.json` and `public/manifest.webmanifest` parse as valid JSON.
- All relative JavaScript imports resolve to existing project files.
- ZIP integrity checked after packaging.
- `npm ci` could not complete within the available 120-second window; offline installation also failed because the Vite package was not cached. Therefore a Vite production build and browser/mobile runtime playtest were not completed.

## Deployment
Extract this ZIP and replace the repository files at the repository root, then commit and deploy. After deployment, hard-refresh the site (Ctrl+Shift+R); if installed as a PWA, close it fully and reopen so the updated service worker can activate.
