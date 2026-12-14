# Winding Dhaka World & Driver View Update

This update is based on the Passenger Explorer source archive, preserving its roadside passenger pickup, fare negotiation and drop-off gameplay.

## Implemented
- Replaced the straight cross-street and single alternating alley with two S-bending neighbourhood road branches per world chunk.
- Added worn asphalt patches and rough road seams along the winding branches.
- Opened median gaps at the branch mouths and widened the steering boundary so the player can actually turn into the side roads.
- Added roadside direction boards naming Dhaka areas (Shyamoli, Kallyanpur, Mirpur 10, Mohammadpur, Agargaon, Dhanmondi).
- Added a regulatory no-entry sign, a roadside traffic constable with reflective vest and a stop barrier.
- Added a visible DHAKA BAZAAR sign beside the existing fruit/vegetable kiosks and shopfronts.
- Replaced the red destination gantry with a green illuminated destination beacon and destination name board; roadside passenger trips now receive the same beacon.
- Added visible forearms and hands resting on both handlebar grips in Driver View, and moved that camera back toward the driver's seat.
- Pulled the chase camera farther behind and slightly higher to show more of the rickshaw and road.
- Increased the frequency and presence of synthesized crowd, passing-traffic, distant-horn and rickshaw-bell ambience; strengthened the player horn.
- Bumped the service-worker cache key so deployed browsers request the updated assets.

## Scope and limitations
- The main avenue remains a straight arterial road; the newly driveable S-bending neighbourhood branches provide the winding-road and alley variation. A fully connected multi-street road graph and lane-aware AI routing is a larger separate change.
- The constable is a roadside 3D scene character with a stop gesture, not yet an interactive police AI that dynamically directs vehicles or issues fines.
- The bazaar is a procedural low-poly street market made from stalls, shopfronts, produce and a signboard; it is not photorealistic scanned content.
- City ambience is synthesized locally with Web Audio, not recorded street audio or intelligible Bengali crowd conversations.
