# DHAKA CITY RIDER — V249
Focused upgrade: visible CNG/electric-auto side mirrors, wider driver view and reduced repeated CPU/texture work.

- Repositioned and enlarged both detailed exterior mirrors on the CNG and electric auto. Both sides now have an arm, housing and glass surface.
- Camera-local mirror panels are projected inside portrait and landscape screens, with correct image-plane proportions. They show simplified rear road and actual nearby rear AI traffic (same surface level), not a pixel-perfect rendered 3D reflection. No extra world render pass.
- Aspect-aware fixed driver field of view: about 70° horizontal at 9:16 and 126° at 16:9; steady under normal acceleration and Turbo. Narrower windshield pillars, visible roof/header, FOV-aware instrument and handlebar pose. Chase camera unchanged.
- Staggered mirror refresh (one side per interval after initialization); stationary images do not re-upload; reduced cadence under performance pressure. Two small canvas surfaces, no reflection render targets.
- Static service-bay pedestrian reservation samples computed only when the active fixed bay set changes; identical clearance geometry reused each frame.
- No steering, collision dimensions, fare, economy, traffic rules or audio volume changes relative to V248.
- Tests cover camera projection, actual model mirrors, rear traffic update scheduling, and the actual DriveGame camera integration; physical phone frame rate and device-specific HUD visibility still need live playtesting.

This cumulative update is intended for an existing V243-or-newer repository. Extract into the repository root, overwrite matching files, and deploy once. Existing game audio files are not included or changed.
