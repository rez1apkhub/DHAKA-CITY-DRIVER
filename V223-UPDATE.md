# DHAKA CITY RIDER — V223 Precision Steering Upgrade
Patch over deployed V222. Extract all files into the existing repository root, preserving their folder paths; upload and commit once. Existing saved career, money, vehicles, preferences, V222 graphics, controls layout and gameplay remain intact.

## Steering redesign
- The active game now uses an original, single automatic steering controller for all four tiers. CNG has the quickest turn-in; e-rickshaw and private-car profiles retain their own steering geometry, response and return characteristics. No new steering mode is required.
- Time-integrated progressive input, rapid counter-steer, prompt neutral return, independent brake/turbo touch and one short pulse if a complete steering tap occurred between physics frames.
- Normal/boost share one continuous steering-yaw envelope. Removed stacked V203/V97/V219 high-speed yaw attenuation from active driving. Turn authority is based on vehicle radius, speed, simulated grip and upgrades; controlled high-speed arc, not an instant lateral jump.
- Midpoint motion integration, small bounded road-curvature compensation on aligned corridor driving, neutral heading damping that yields to deliberate input. No lane-centre snapping, autopilot, collision immunity or automatic junction turns.
- Short steering-aware hazard preview only during active high-speed turns. Progressively eases speed when the predicted driver-controlled path would actually hit a curb or a same-level vehicle; clear ordinary turns preserve the existing base speed envelope.
- Correct front-wheel yaw on CNG and car, speed-sensitive wheel deflection and cockpit steering animation using the end-of-step input. CNG collision length reduced to 2.35 synthetic metres from 2.6 player/2.7 traffic to better match the previously compacted 2.169-unit model, with a small margin; original visuals unchanged.

## Verification
605/605 automated tests passed, including eight new steering tests and an updated existing live steering regression. Production Vite build, assets, branding and offline precache verification passed.
- 20/30/60/120Hz time-integrated tap tests; symmetric response, reversal, release, safety bounds for four tiers, short-tap and simultaneous-button checks.
- CNG 100ms input at 43.2 km/h: simulated steering effort ended at approximately 0.64 instead of 0.25 in older tuning.
- 72 km/h simulated counter-steer at two road bends: older tuning contacted the curb; updated control cleared both.
- At 43.2, 57.6 and 72 km/h, scripted manual left/counter-steer passed the same moving actor without road-edge or swept contact where the old controller contacted the actor. Headless live DriveGame CNG boost/curb counter-steering and pause reset were also checked.
These are deterministic headless tests, not a physical handset gameplay test or proof that collisions are impossible. The preview trades limited imminent-risk deceleration for reaction time; players still need to steer/brake for the available space. No claim to the exact implementation or steering coefficients of any other game.

## Public design references
Forza Motorsport Advanced Wheel Tuning (independent input/dynamics layers): https://support.forza.net/hc/en-us/articles/21423900676371-Forza-Motorsport-Advanced-Wheel-Tuning
F1 22 Control Calibration (linearity, deadzone, saturation): https://www.ea.com/able/resources/f1-22/steam/calibration
Baper Rasta public controls (arrows and boost): https://baperrasta.com/en
