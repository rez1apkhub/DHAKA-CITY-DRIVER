# DHAKA CITY DRIVER — V96
Apply this incremental source patch over a fully deployed V95 repository. Extract at repository root; upload files maintaining their relative paths. Both GitHub workflow files are included. The prior save key and Android app ID remain unchanged. No audio replacement.

- Removed decorative, non-collidable parked bicycle placeholder matching the reported cyan two-wheel object. Actual traffic bikes remain.
- Arcade speed: base rickshaw 58 km/h, 73 fully upgraded; premium 75, CNG 92, car 110. Turbo +25% speed, +30% acceleration; still uses extra battery. Current condition and energy can lower actual speed.
- Video-camera view icon; labeled hazard (both indicators) and charging station navigation toggle.
- Touch workload: high traffic count capped at 36 normal target; distant vehicles and pedestrians use shorter render ranges, not removed from physical collision simulation. Shorter detailed facade range. Frame target adapts from 60 to 30 FPS under load; desktop ceiling unchanged. All retained close streets and physics remain. A sustained 60 FPS on a specific phone is not guaranteed.
- Roundabout stone fountain with animated coloured water arcs, ripple rings and flowers; distant animation culled, no new dynamic lights.
- Real-device GPU/frame measurement and visual inspection are still needed. Source-based identification of the cyan object is an inference, not a reproduced phone screenshot.
