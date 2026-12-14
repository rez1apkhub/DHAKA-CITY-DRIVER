# DHAKA TRAFFIC – Driver Cockpit & Commercial City Update

## Changes in this update

### Driver View
- Added a camera-mounted first-person cockpit assembly with a visible steering handlebar, rubber grips, brake levers, dashboard housing, instrument dials and a small illuminated display.
- The cockpit handlebar responds to steering input.
- Moved the first-person eye point slightly back and down to give a more natural driver's perspective.
- Hides the driver body and windscreen mesh only while Driver View is active, preventing the driver's head and tinted glass from obstructing the road. The windscreen returns in the other camera modes.

### Rickshaw appearance
- Reduced windscreen opacity and roughness for clearer glass in exterior camera modes.
- Removed the green front hanging fringe above the windscreen. Side fringe and roof decoration remain.

### Dhaka commercial streets
- Added varied storefront identity/signage for pharmacy, bank, shopping mall, Dhaka bazar, supermarket and mobile/electronics shops.
- Added differentiated mall glazing, pharmacy cross and bank ATM frontage details.
- Enhanced sidewalk hawker stalls with produce displays, fruit/vegetable colours, a vendor character and a weighing scale.

## Validation
- `node --check src/game/driveGame.js` — PASS
- `node --check src/game/rickshawModel.js` — PASS
- `node --check src/game/world.js` — PASS
- ZIP archive integrity — checked after packaging.
- Vite production build — NOT VERIFIED in this environment because dependency installation did not complete before timeout (`vite` executable unavailable). Run `npm ci` and `npm run build` in GitHub Actions before relying on deployment.

## Deployment
Replace the previous repository files with the extracted project contents, commit to `main`, then verify the GitHub Actions build and Pages deployment. Clear the mobile browser's cached site data or perform a hard refresh after deployment.
