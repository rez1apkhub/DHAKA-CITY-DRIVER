# DHAKA TRAFFIC — Launch Fix

## Root cause
The game scene failed during `new DriveGame(...)` while constructing `World`. In `World.makeChunk()`, the roadside waiter record used `{ side }`, but `side` was block-scoped inside earlier loops and was not defined at the waiter creation point. This throws `ReferenceError: side is not defined` for every game launch. Since the garage preview remains the active render scene, the user sees only the rickshaw rotating on its turntable.

## Fixes
- Store the actual waiter-side value with `side: waiterSide`.
- Wrap game construction in a launch error handler so a future startup exception is shown on-screen rather than silently leaving the rotating garage preview.
- Bump the service-worker cache name to `dhaka-traffic-v10-launch-fix` so the updated app shell/cache is activated.

## Validation
- `node --check` passed for every JavaScript file under `src/`.
- `package.json` and `public/manifest.webmanifest` are valid JSON.
- ZIP integrity check passed.
- `npm ci` timed out in this environment; therefore `npm run build` and browser playtest could not be completed here.
