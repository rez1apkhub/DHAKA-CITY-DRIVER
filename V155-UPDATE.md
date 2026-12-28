# DHAKA CITY DRIVER — V155 cumulative stability patch

This cumulative update builds on the V153 Dhaka bus fleet, V147–V152 and V141–V146 changes. It is intended for the existing DCD repository containing V140 or later. Extract contents at the repository root (not into a new subdirectory), replace matching files, and deploy once. Retain your previous successful repository/ZIP backup.

## V154 — three-wheelers
- Eight new original, locally inspired CNG and electric auto-rickshaw designs, with matching three-wheel distant proxies, stable paint and artwork, windscreens, canopies, seating and fitted driver grip.
- Player and garage CNG use the same classic model; the home/garage driver faces the handlebar.
- The previously requested CNG/auto reference images were not available to inspect during this patch, so the design is not claimed to be an exact photo match.
- Existing V153 buses and medicine/cold-chain vans retained.

## V155 — flyover traffic and long-session scenery
- A shuffled six-kind bridge fleet avoids consecutive repeats in the dedicated feeder, across all three bridges.
- While driving, feeder vehicles originate on the approach road, rather than being generated partway through the bridge. Existing bridge actors retain model, paint and identity. Initial traffic may still be seeded before play.
- Flyover exits use a clear alternative ground lane when possible, without bypassing red signals or collision checks. Legitimate traffic waits remain possible.
- Stable slot recycling retains overlapping world chunks, roadside shop sets, shortcuts, footbridges and branch sidewalks. Only outgoing slots are recycled. Obstacle indexing follows updated world positions, and traffic cleanup releases retained LOD resources. Existing traffic count and collision limits are preserved.
- Version markers updated to V155 and service worker cache revision advanced.

## Deployment verification
Run `npm ci`, `npm test`, `npm run build` and `node scripts/verify-build.mjs` if building locally. After deployment refresh/update the installed PWA; check the game title shows V155. Test both directions of all three flyovers, the rotating CNG, and a 30–45 minute continuous drive on the target mobile device. Real-device FPS, GPU memory and screenshot comparison are not certified by the JavaScript tests. Report any remaining visual anomalies with the location, device, elapsed time and screenshot.
