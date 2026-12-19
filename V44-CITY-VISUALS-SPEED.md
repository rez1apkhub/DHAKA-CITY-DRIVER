# V44 — City visuals and faster driving

Cumulative source release based on V43, with original visual assets and a faster arcade driving model. V43 does not need to be deployed first.

## Driving
- Rickshaw maximum speed 70–85 km/h by upgrade level, premium rickshaw 85, CNG 90, private car 115. These are game balancing values, not safe real-world speeds.
- Stronger acceleration and braking; speed-sensitive steering and swept collision sampling.
- Compressed simulated journey distances (220 game metres per real-world kilometre, bounded to 280–1500 m).
- Existing charging, passengers, dropoff/tips, dashboard, mirrors, careers and traffic are retained.

## Visuals
- Procedural asphalt with grain, patches, tyre marks and cracks; painted median/curb surfaces, drainage grates, utility wires, poles and denser shopfronts.
- Shop windows, simulated reflective glass, facade detail, railings, signage and brick pavements.
- More natural tree silhouettes and batched textured foliage, decorative rickshaw panels and hood, car cabin and bus details, contact shadows.
- Metro pillar, rail, station and train detailing, procedural sky, day/night lighting and directional shadows on selected objects.
- Four quality profiles: Low, Medium, High, Ultra. Higher settings increase foliage density, rendering resolution and shadow resolution. Real-time performance depends on device.

## Verification and known limits
- npm test: 96 passed, 0 failed (includes scene construction with mocked DOM/renderer).
- npm run build: successful; build verification script successful.
- No actual WebGL screenshot or browser gameplay test: Chromium executable was missing in the environment. No Android build/device or live GitHub deployment was performed.
- Visuals remain procedural 3D, not photographic models; real-time GPU shader compilation, frame rate, collision behaviour during sustained play, and visual superiority to the supplied comparison screenshots remain unverified. Glass reflections are simulated, not ray traced; shadow coverage is selective. Shop/metro details are artistic interpretations, not surveyed geographic replicas.
- No copied game assets or soundtrack from the comparison game.
- Two ZIPs are complementary. Extract both into the same folder; upload their contents to the existing repository, preserving folders and dotfiles, then allow GitHub Pages deployment to finish. Do not upload the ZIP files themselves.
