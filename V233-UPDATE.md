# DHAKA CITY RIDER — V233 PROGRESSIVE STEERING & CAREER DEFAULT

## Deploy
This patch is cumulative from V216 through V232. Extract into the existing repository root, preserve paths, replace matching files and keep unchanged repository files. App ID, local save key, prior city design, economy, and existing progress remain unchanged. One deployment only.

## Steering correction — direct response to the V232 player report
V232 used an overly fast exponential CNG attack (52 ms time constant), letting an ordinary brief press turn much too sharply. V233 uses bounded progressive wheel travel with distinct vehicle profiles, not another full-lock sensitivity increase. Initial effort rises from zero to full progressively over 265 ms for CNG (285 ms electric rickshaw, 300 ms premium rickshaw, 325 ms private car). A short tap only uses a small part of that travel; held input can still reach full turning authority. Release unwinds quickly and opposite input crosses zero before building new steering effort. User-facing steering remains one fixed optimized system; no additional selection mode.

Measured manual-heading example with stock CNG, constant 28.8 km/h, clear conditions, no surrounding traffic, including steering release:
- 50 ms tap: 0.32° (previously 2.19°)
- 100 ms tap: 1.29° (previously 4.73°)
- 200 ms press: 5.16° (previously 10.16°)
- 500 ms hold: 21.12° (previously 26.76°)
- 1 s hold: 46.79° (previously 54.46°)
At 72 km/h a 100 ms CNG tap produces about 0.66° and sustained full input retains high-speed turning authority. These are deterministic model measurements, not promises of exact angles on live roads; speed, grip, upgrade level, curvature and real collision constraints affect the actual vehicle path. Timestamped pointer/key input and exact elapsed-time integration are consistent across tested FPS; stale input cannot replay a long turn. Neutral road-heading assistance returns gradually after release, not while the driver manually turns. Genuine near-term collision risks still receive progressive braking.

## Default difficulty from existing progress
Uses the original ride unlock thresholds: Beginner 0–2 completed passenger rides; Intermediate 3–9; Advanced 10–24; Expert 25+. New Free Ride / Passenger Mission setup opens with the highest unlocked difficulty, including existing saved players. A player may manually choose any lower unlocked level for that session; the next new setup recommends the highest unlocked level again. Retry uses the same chosen configuration. Fixed career missions, challenges, tours, and extra-income events retain their designed difficulty, objectives and rewards. No ride-count or XP changes, no saved progress reset.

## Verification
The regression suite includes actual DriveGame.stepFrame with timestamped left/right inputs at normal and boosted speed, angle bounds, variable FPS (20/30/60/120 and irregular frames), direction symmetry, progressive hold/release, high-speed curb recovery, stale input checks, difficulty unlock thresholds, and visible setup selection. Results: 636/636 automated tests passed. Production Vite build, offline cache identity, branding and asset verification passed. Physical mobile/WebGL device tests are not available here; verify the steering feel on the deployed phone, especially very brief taps, longer turns, turbo and the saved-progress difficulty default.
