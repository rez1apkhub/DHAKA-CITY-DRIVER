# DHAKA TRAFFIC V81 — cumulative V79–V81 update

## V79: connected streets
- Added angled alley connections from bypass to local roads every synthetic 180m segment, with flared entries, matching asphalt, pavement exclusion, route graph and minimap.
- Expanded AI narrow connector turning between local and bypass roads; tight connectors avoid large buses/trucks/emergency vehicles for ordinary AI turns. Diagonal roads are player/navigation routes; autonomous AI routing through every diagonal is not yet implemented.
- Updated lane marking gaps at diagonal entrances.
- Procedural Dhaka-inspired world, not a geographically exact GPS replica.

## V80: vehicle handling and roadside service
- Distinct steering rates, turning radius limit, acceleration/brake and suspension response by vehicle tier. Steering remains free; normal speed and turbo settings from V78 retained.
- Blue wrench markers at fixed roadside workshops (main and local). In free roam, without passenger, stop in a marker while damaged; choose +25% or full, if affordable. Cost 3 in-game taka per condition point (rounded up). Service time increases with damage; mechanic animation and countdown. Successful service settles wallet and condition together; cancelling before completion costs nothing.
- Minor accidents still cause wear instead of cash deductions. Existing food/charging balance retained.
- Vehicle damage is simulated as a condition percentage, not physical deformation.

## V81: rendering
- Added roadside grates, manhole covers, alley lane markings and facade details (vents, drain pipes, lighting fixtures), with batched geometry.
- Adaptive far crowd animation and shadow refresh when resolution governor signals load. Existing selectable FPS, quality and live mirrors retained.
- This is procedural 3D refinement, not licensed photographic replicas. Actual FPS, visual quality on physical devices and real-world map accuracy are not certified.

## Release verification
Run npm test, npm run build and node scripts/verify-build.mjs. Includes new diagonal navigation and sidewalk tests, AI narrow-turn tests, repair quote/atomic transaction and real DriveGame mock integration, vehicle handling/riding surface tests. Browser WebGL visual/device testing not performed in this environment.
