# DHAKA CITY RIDER V247 — Remove potholes and stop unintended lateral displacement

Cumulative changed-files patch from V243, also deployable over V244, V245 or V246. Extract to repository root and replace matching files. Existing assets, saved progress, vehicle visuals and audio stay intact. Includes prior V244–V246 changes.

## Road surface
- Removed random pothole generation at initial traffic population and during live driving for every difficulty. The legacy spawning method is a harmless no-op.
- Removes any old non-solid hazard actors from the scene and physics before AI or collision processing. No pothole-triggered speed loss, damage, passenger discomfort or warning.
- Existing traffic lights, real collision rules and road boundaries remain active.

## Steering
- Manual button attack, centre return, turn rate, vehicle-specific response, turbo steering and input guard retain V233 tuning.
- Neutral driving uses road curvature feed-forward and bounded heading damping while aligned on a longitudinal road. No lane-centre attraction, teleport or destination-based automatic steering. The same driver-selected lateral offset is retained on winding approaches, including at low speed.
- Deliberate junction turns and roundabout navigation still require steering. Small corrections settle progressively; the game does not rotate the car while stopped.
- Traffic contact no longer displaces the player's car sideways. The previous overlap resolver could displace it by 1.2 m in one tick. It now retains the previous safe pose on overlap, stops movement and permits a deliberate retreat from contact.

## Validation
- New automated coverage: no pothole spawn or residual damage, neutral lane-offset preservation across vehicle types, speeds, directions and street types, manual input symmetry, stationary AI side-contact and recovery.
- Full regression suite and production build/offline verification performed. Actual phone gameplay has not been tested.
