# DHAKA CITY DRIVER — V99: Smooth Motion & Living Streets
Cumulative development checkpoint, based on V98 and intended to be deployed with the next release. The archive overlays V97, including all V98 modifications. Keep unlisted files and existing player saves.

- Main and bypass pedestrians share a bounded cache of conservative, intersected pavement cross-sections. Obstacle checking still uses current world coordinates. Lateral movement is limited, crossings are respected, and blocked pedestrians wait briefly before reversing instead of jittering.
- Branch pedestrians use the same cached pavement checks. Invalid initial locations are skipped until a valid pavement position is reached. This does not implement full destination-based urban pathfinding, and culling/reassignment remains possible outside the active area.
- Nearby activity actors retain their assigned destination even when another shop becomes nearer. Assignment is refreshed at four times per second, capped at three children per recreation lot and two adults per other lot. Pose LOD based on distance and resolution; detailed nearby character meshes retained. Different child running paths, striped market awnings.
- Distant pedestrian proxy geometry uses low polygon spheres and cylinders instead of detailed parts. Traffic safety/physics and the player model are not reduced by this change.
- Evening/dawn fill light increased moderately; less cloud dimming in clear weather. Weather color objects reused. Side street lights select two nearest lamps in one pass without sorting/allocation. No new textures or assets.
- V98 speed, battery, horn, two-camera arrangement, no live mirrors, collision and economy retained. Existing mobile adaptive FPS/resolution governor remains active.
- Limitations: no physical device FPS/visual or playtest, no full-scale photorealistic city or independent NPC schedules. Cached pavement checks sample multiple cross sections, not a continuous exact geometry proof. No claim of a verified device-level glitch fix or FPS increase.

## Verification
- 288/288 tests pass, including four new V99 tests.
- Representative far pedestrian geometry: 2,096 triangles in V98 vs 496 in V99 (~76% fewer), as measured in Node; this is a mesh-complexity comparison, not a frame-rate measurement.
- Vite build and offline precache verification (18 entries), DCD branding and icons pass.
