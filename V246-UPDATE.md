# DHAKA CITY RIDER V246 — Fixed roadside services, previous regular audio, realistic auto-rickshaw

## Deploy once
Cumulative changed-files patch for V243, V244 or V245. Extract the archive into the existing repository root and replace matching paths. It includes both earlier V244 and V245 fixes; do not separately deploy them. Existing assets, audio files, save schema, icon, and steering response are retained. This is a patch, not a standalone game.

## Fixed roadside services
- Service bay sites are reserved against a station's original map identity and cached during streaming, not attached to the moving player. Curved pullouts run along the street edge outside the traffic lanes. The pedestrian pavement and tactile path bypass the parking surface.
- Candidate sites avoid intersections, overlapping sites, static obstacles, and other roads. A site without a suitable accessible pocket is not advertised as a usable service bay.
- Marker contact opens the appropriate menu below 30%; the optional compact action remains available above that threshold. Passenger contact opens fare negotiation directly without requiring a service bay.
- After confirmation, the vehicle approaches the assigned parking area automatically. Service starts after arrival, without charging before parking. If traffic or a pedestrian actually blocks the swept path, it waits for a safe gap and can be cancelled.
- Completion presents a localized, large notification and Return to road action. Acceleration also requests a safe merge. Same-direction AI traffic yields to a pending merge when appropriate. Pedestrians using the diverted pavement no longer count as obstacles merely because they are beside the bay.
- Fuel, charging, meal, repair and passenger rules from the previous releases remain in place.

## Vehicle visuals and sound
- Player electric auto-rickshaw has a reshaped lower body, battery compartment, shaped roof, passenger side panels and boarding steps, rails, rear decoration, weather curtain, windshield frame, wiper, mirrors, fenders and mud flaps. The same model is used in the garage and driving. Steering input code, wheel anchors and articulated hand grips are unchanged.
- Regular background music uses the original existing Night Drive resource; automatic multi-song rotation is disabled and the track resets at a new stage. Turbo uses its existing separate soundtrack reference, then the original regular track resumes at its previous playback position. No new audio files are supplied by this patch. User-selected local audio and volume preferences remain respected.
- Includes previous marker sweep, traffic recovery, distance-consistent car/bicycle/motorcycle shapes, and actual flyover wheel-contact fitting.

## Validation
- Full automated suite: 669 passed, zero failed, including actual mocked DriveGame integration, fixed bay geometry/stability, swept vehicle/pedestrian clearance, audio state transitions and auto-rickshaw wheel/hand anchors.
- Production Vite build, offline precache, and branding asset verification passed.
- No physical Android test, real-world long play session, or listening test was performed. Actual appearance, audio preference, and mobile performance still require user gameplay testing.
