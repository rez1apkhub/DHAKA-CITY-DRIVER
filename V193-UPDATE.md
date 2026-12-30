# DHAKA CITY DRIVER — V193 | Road Visibility & Camera Stability

## Deployment
Cumulative source patch including V186–V192 progress already contained in the V192 patch. Extract into the existing game repository root; overwrite matching sources and commit once. Keep original assets and all unchanged project files. The release title, service worker cache and Android version have been advanced to V193. Do not deploy the preceding V192 patch separately.

## Corrections
- Main road, junctions, bypass/local roads, shortcut connectors and flyover surfaces retain a moderate neutral minimum emissive lighting level even in shadow, evening and lightweight renderer modes. Mobile uses the existing baked aggregate asphalt texture without the extra derivative-based bump texture, reducing shader work and possible driver-specific shading failures. Desktop retains bump shading.
- Fog-only visibility floor increased from 75 m to 105 m without changing rain visibility, grip, or player-selected weather. Weather and day/night lighting remain active.
- Chase camera checks the short player-to-camera segment against nearby oriented vehicle proxies, static obstacle height proxies and flyover deck height; it retracts promptly and recovers smoothly. Only a vehicle that would obstruct the camera at a very short distance is temporarily hidden during the render, with visibility restored even after render errors or while paused. Driver camera has an inside-vehicle fallback. Physics are not altered by the render guard. Static bounds are proxies, not a complete mesh raycast.
- Rear AI braking and position limits reduce contacts with a stopped car; a bounded local overlap rollback covers newly introduced vehicle contacts on turns, lane changes and ramp merges, while allowing pre-existing contact to separate. Stationary repeated collision damage for the same contact is suppressed; original genuine crash damage, economy, repair prices, and routine wear rules are unchanged.
- Portrait HUD reserves a separate map/finder column; rear-traffic warning is a separate compact line and critical vehicle condition is highlighted.
- Reuse the lamp pool transform object, limit camera checks to nearby traffic, use a bounded local safety query rather than full-scene collision checks, and dispose lightweight material variants on WebGL context restoration. No new rendering pass or dynamic light added.

## Validation
Existing V192 suite: 520 tests passed on the initial V193 implementation, followed by five new targeted V193 regression tests and a final relevant regression pass. Production Vite build and offline precache verification passed. Mobile device GPU, sustained gameplay, and actual Android APK build remain to be tested on the user's devices. The visual corrections mitigate the screenshot symptoms; the exact hardware-specific black-road cause was not reproduced.
