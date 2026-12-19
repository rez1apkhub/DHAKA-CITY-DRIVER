# DHAKA TRAFFIC V45 — Urban detail and character continuity

Cumulative release based on V44, preserving the previously delivered gameplay and speed balance. Original procedural 3D models, not copied game assets or photographic scans.

## People and passenger journey
- Six character wardrobe archetypes: shirt, kurta, salwar, hijab, office, polo, plus a uniform variant.
- More defined skin tones, facial silhouette, hair, brows, eyes, ears, neck, collar, clothing, shoes, articulated elbows, knees and feet.
- Smooth sidewalk pacing with slowed turnaround, gait pose, head/body movement and distance-controlled facial detail.
- Static geometry is combined per joint/material and reused across characters. Ultra sidewalk crowd count increased to 12 per side per chunk.
- Roadside passengers retain the same character identity when boarding, sitting and leaving. Seated character is replaced for rickshaw/CNG; private-car passenger remains represented by the existing interior placeholder and is visible during boarding/dropoff.
- Revised boarding and exit gait; not full inverse-kinematic or motion-capture animation.

## Vehicle and streetscape
- Rounded main bus, truck and CNG body geometry; improved front/rear glazing, grilles, mirrors, wipers, truck container ribs, CNG grille, body strips, bicycle/motorbike detail, decorative rickshaw trim.
- Original fictional-number Bengali-styled vehicle plates with matching front/rear plate style.
- Separate vehicle brake and lane/turn indicator emissive lights driven by AI traffic state.
- Add shop thresholds, shutters, electrical meters, vents, exterior AC units, bus-counter seating and restaurant details to Shyamoli models while retaining district layout and all earlier landmarks.
- New 3D dashboard housing, speed band and 320x160 independent rear mirror targets with quality-based update intervals. Existing dashboard controls and hand animation remain.
- V44 game speed, fares, fines, charging, destination markers, navigation and vehicle career remain in place.

## Verification
- 99 Node tests passed, zero failed, including mock DOM scene integration and tests for shared character identity, gait, visibility LOD, geometry and lights.
- Production Vite build and static asset verification passed.
- Chromium executable is missing; actual WebGL rendering, visual comparison, animation appearance, framerate, audio and Android device/build remain unverified. Node tests cannot confirm GPU rendering or photographic realism.
- Shops remain artistic approximations, not surveyed locations or exact original logos. No claim to exceed the comparison game or reproduce the reference dashboard pixel-for-pixel.
- Deployment not performed. Upload both extracted ZIP contents at the same repository root, including hidden .github files, then check GitHub Actions.
