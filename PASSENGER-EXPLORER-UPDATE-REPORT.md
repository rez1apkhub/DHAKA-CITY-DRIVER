# DHAKA TRAFFIC — Passenger Explorer & Winding Streets Update

## Implemented in this update
- Free Ride now supports roadside passenger encounters rather than being exploration-only.
- Added one roadside waiting passenger per procedural city chunk, with a raised/waving arm.
- When the rickshaw slows to walking pace and stops close to a waiting passenger, a Bangla negotiation panel appears.
- Driver call: “এই মামা, যাবেন?”; browser Bengali speech synthesis is attempted when the device provides a `bn-BD` voice.
- Driver prompt: “মামা, কই যাবেন?” Passenger destination is selected from the existing Dhaka location list and displayed as the passenger's spoken response.
- Fare uses the existing distance-based `fairFare` formula and estimated `roadKm`; player can lower/raise the offer in ৳5 steps.
- Passenger offer, counter, patience, acceptance and leaving behavior use the existing negotiation logic.
- On agreement, passenger appears in the rickshaw. The player must drive the trip distance and stop to drop off.
- Fare and a safe-driving bonus are credited to the wallet; free-ride HUD tracks passenger trips and earnings.
- Added winding neighborhood-road branches and worn asphalt patches to procedural world chunks; expanded lateral exploration range to reach the branches.
- Updated service-worker cache version to avoid loading stale files after deployment.

## How to play the new system
1. Start **Free Ride**.
2. Explore slowly and look for a person standing on the roadside with a raised/waving arm.
3. Approach the person and stop close to the footpath. Do not drive past at speed.
4. The conversation panel opens. Select the passenger's destination and tap **ভাড়া বলুন**.
5. Adjust the fare with −৳৫ / +৳৫, then tap **দরদাম করুন**. If the passenger counters, negotiate again.
6. When both sides agree, the passenger boards. Drive until the remaining-distance HUD reaches zero, then stop to complete the drop-off.
7. Fare is credited; continue exploring for another passenger.

## Validation
- JavaScript syntax: PASS for every file under `src/` using `node --check`.
- `package.json` and PWA manifest JSON validation: PASS.
- ZIP integrity: PASS using `unzip -t`.
- `npm ci` timed out; offline install also confirmed Vite is not cached in this environment.
- Vite production build: NOT RUN / NOT VERIFIED. GitHub Actions must confirm the build.
- Runtime mobile playtest: NOT performed in this environment.

## Important limitations
- The winding lanes are procedural 3D branches in the current illustrative world. This is not yet a complete connected, navigable Dhaka road graph with lane-level pathfinding.
- The current free-roam world is not georeferenced to Dhaka GPS coordinates. Passenger fare distance is an estimate using the existing Shyamoli reference and `roadKm` formula, not a live route distance from the rickshaw's exact position.
- The trip completion distance is playable in the current world, but there is not yet a turn-by-turn route navigator for each alley.
- Bengali voice output depends on a Bengali speech-synthesis voice being installed in the browser/device. The text dialogue works without it.
