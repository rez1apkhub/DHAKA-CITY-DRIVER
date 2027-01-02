# DHAKA CITY RIDER V243 — Curbside Services & Daily Driving
## Single cumulative deployment from V236
This ZIP includes the undeployed V237 call/resume graphics recovery plus all six subsequent development stages. Extract the ZIP into the existing repository and replace matching paths. Keep every other file. Commit all extracted files together, run the usual GitHub Pages workflow, and verify that the game shows V243. Do not uninstall or clear browser/app saved data. The patch is not a standalone full repository.

## V238 — Curb approach and service infrastructure
- Passenger, food, workshop and fuel markers are moved toward the outside curb. Service parking uses a separate painted bay beyond the carriageway, not a stationary car in the traffic lane.
- Workshop density increases by reusing ordinary commercial sites without displacing protected food categories or residential/civic landmarks. A fourth map finder, FIX, routes to a nearby workshop and displays selectable repair pins.
- Passenger waiting position is separated from the painted approach marker.

## V239 — Automated parking & service flow
- Choose a meal, repair, or refill at a reached service marker. A short checked manoeuvre parks the vehicle; existing animated service and purchase operations start only after parking. Passenger contact uses the same process before bargaining.
- Parking checks road envelopes, static obstacles and moving traffic. At entry or exit the car waits for a clear gap; Cancel parking returns along a checked path. Accelerator/reverse requests a safe forward merge after service. Press accelerator again once merged.
- Vehicle position is not clamped back to the carriageway while parked. Walkers avoid the active parked vehicle. Charging and gas retain their distinct labels; existing cash, loan and service settlement rules are retained.
- Below 30% energy, reaching a food marker at suitable approach speed automatically parks and opens the menu. At 30% or above it remains an optional small action without interrupting a moving driver.
- If a particular parking space is blocked, slow down and wait or choose the next marked stop; unsafe sidestep or wrong-lane turning is not automatic.

## V240 — Traffic flow and overtaking
- Ordinary CNG, car, bus, truck and electric-rickshaw cruise targets are increased while maintaining queues, traffic signals, stops and emergency behavior.
- Faster followers can prompt safe lane yielding even without a horn; horns still request yielding when a same-direction lane is clear. Overtaking remains in legal same-direction lanes only, with no exemption from wrong-way fines.

## V241 — Driver view
- Wider driver camera (base vertical FOV 80 degrees versus 72; mobile landscape horizontal frustum cap 110 versus 100).
- Compact left/right mirror displays show actual nearby rear vehicle positions and silhouettes at approximately 6–7 updates/second. They are deliberately schematic, not photorealistic reflections. No extra 3D scene render passes or reflection cameras.
- Parking, refuelling, repair and meal animations temporarily select chase presentation; the selected camera returns afterward.

## V242 — Energy, soundtrack and pause
- Moving driver stamina drain reduced from 0.035 to 0.020 percentage points/second (about 43% reduction); per-ride fatigue from 12 to 5 percentage points. Stopped vehicle still does not incur moving-driver fatigue.
- Five original normal tracks rotate, with starting track varied by session. Two new instrumental tracks are generated specifically for the game: Dhaka Daylight and Evening Streets. The existing user-supplied Dhoom file (audio/dhoom-01.mp3, unchanged) is the only Turbo soundtrack, looped during active Turbo and the normal song resumes from its earlier playback position. Other old Dhoom tracks remain excluded from the deployed build. Public distribution rights for supplied music are not independently verified.
- More compact pause card, landscape two-column option, driving controls and service/dialog controls hidden during pause.

## V243 — Stabilization and validation
- All V237 graphics-recovery changes remain included. Save schema and application identity unchanged. Existing steering calibration unchanged.
- 657/657 automated tests passed, including actual Three.js scene simulation (mock DOM/renderer) for parking, passenger dialog, food, repair, fuel, cancellation and merge clearance. Vite production build and offline cache validation passed.
- Physical Android GPU rendering, call interruptions, real device FPS, subjective camera feel and traffic pacing still require beta playtesting. The mirror display intentionally trades full optical fidelity for performance.
