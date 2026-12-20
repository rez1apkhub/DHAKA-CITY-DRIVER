# V50 — Driving physics, traffic realism and rendering
Cumulative source from V49, including all prior music, radio, turbo, passenger, charging, career progression, district and emergency features.

- Accelerator torque ramps gradually; brake priority, coasting, reverse and Turbo preserve existing arcade cap. Responsive damping provides body pitch and roll. Upgraded car's four wheels now all rotate.
- Swept oriented collision in world coordinates checks both moving participants. Curved-road offset and actor heading are accounted for. Normal traffic sees a parked vehicle as an obstacle when their footprints approach; no arbitrary parked immunity in collision detection. Low-speed touch stops movement; existing collision fine and passenger treatment rules remain. Collision is still approximate, not a full rigid-body simulator.
- Streaming world-space lane edges, dashed lines, yellow median, directional arrows, stop bars, zebra crossings and asphalt patches. Crossings are aligned at junctions; road crossing pedestrians wait for red main-road phase at the curb, then use V49 clearance logic. Honking continues to work with existing safe-space checks.
- Distance-based simplified vehicle models (with hysteresis, full close-up model restored). Ambulances and police keep full detail. Static repeated meshes are instanced by geometry/material, while individual beacons, signal lamps, wheels and people stay separate. Shadow atlas refresh limited; fractional render cadence and adaptive resolution. Recycle up to two vehicles per kind to reduce repeated construction.
- The road corridor is still illustrative procedural geometry, not a real-world digital twin; graphics are not photorealistic. Actual WebGL screenshots and FPS measurements unavailable (Chromium executable missing). Android APK build and live GitHub Pages deployment have not been run in this environment. Original user-supplied radio audio rights not independently verified.

Both ZIPs are required; extract into a single repository root. No node_modules or generated dist files included.

Structural LOD sample (visible mesh nodes, not measured FPS): car 53→6, bus 60→6, CNG 58→7, rickshaw 56→8, bike 42→4. Exact counts vary by model variant.
