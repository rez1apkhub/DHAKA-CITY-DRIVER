# Advanced Gameplay Update — source milestone
Original Three.js/Vite project retained. No Unity migration.

## Implemented in source
- Four rotating weather states (45 simulation seconds each), randomized initial state; rain overlay, reduced visibility and braking grip.
- Passenger weight reduces acceleration and braking; persistent vehicle condition declines on impacts and potholes, reduces speed and acceleration; paid workshop repair.
- Separate police bank (new starting balance 500); old combined wallet retained as driver balance because historical allocation is ambiguous. Police salary, infrastructure and police achievements use police bank.
- Driver rank based on rides, perfect rides and earnings; menu displays both balances.
- Roadside passenger fixes: forward destination progress, stopping near marker, completed rather than boarded count, per-trip satisfaction and no double deduction of fines. Existing free ride retains unlimited battery by design.
- Save migration preserves dynamic dictionaries (missions, challenges, achievements, daily income). Original storage key retained.
- Existing assets, deployment workflow and original reports retained as historical documents.

## Validation
Run `node --test tests/*.test.js` (4 tests passed) and `node --check` on source JS (passed). Dependency install attempted both offline and online; packages unavailable in cache and registry DNS failed. Vite build, browser rendering, touch input and Android installation were NOT verified. No APK or built dist is included.

## Run
Node 20 recommended. Extract ZIP, open terminal in project root, run `npm ci`, then `npm run dev`. For production run `npm run build` and `npm run preview`. GitHub Pages workflow is retained; enable Pages source GitHub Actions. Existing browser saves persist only on same origin. Back up existing localStorage before upgrading.

## Remaining master-script gaps
Real geographic interconnected open world, shared police/driver world, commercial-grade models, full localization/recorded voices, advanced radio/emergency AI, HUD editor, native APK and device testing remain incomplete. This is an incremental source update, not the final game.
