# V60 — Rickshaw Exclusive Edition

Base: supplied V59 parts 1 and 2 (deployment unverified).

- Removed playable police mode screens, launch actions, report, gameplay module, duty helper, police-only CSS and achievements. NPC traffic, police patrols and driving systems remain.
- Existing driver save fields are preserved by the existing merge mechanism; retired police bank is not transferred. New saves default to 30 FPS; existing frame-rate choices remain.
- Stationary road pedestrians can now respond to a horn when the existing clearance check permits movement. Added regression tests.
- Existing cockpit, mirror and audio systems retained; reference-specific model/dashboard redesign is deferred, not implemented in V60.
- Updated title, PWA cache, Android version and active README descriptions.

Verification: all src JavaScript files passed node --check. npm test: 100 passed, 11 test files blocked by missing Three.js (same dependency limitation on V59). npm ci offline failed because dependencies were not cached. Vite build blocked (vite unavailable). No browser/device FPS, Android build or deployment verification performed. Do not claim lag-free performance. Run npm ci, npm test, npm run build and device regression before release.
