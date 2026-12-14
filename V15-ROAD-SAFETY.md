# V15 Road Physics & Navigation
- Road surface, sidewalk and AI use the same lateral coordinates. Fixed texture repeat.
- Building front placement includes a conservative curvature clearance; storefronts and stalls moved outward. Player road-edge constraint prevents driving into buildings, with impact response. Decorative non-driveable branches removed rather than pretending they are navigable.
- Road preview shows upcoming bends, player and nearby vehicles; rear traffic warning; blinking left/right/hazard lamps and control.
- Horn uses continuous filtered dual-tone synthesis while held, fades on release, pause, exit or mission end. Not a recorded horn.
- Existing start selection and roadside passenger flow retained. This is still a winding corridor, not a connected six-district map. Road-edge restriction deliberately prevents off-road exploration; no general building mesh collision system.
- Tests: 10 Node logic tests passed, including sampled building clearance, road edge and navigation math. JS syntax checked. Offline npm ci failed (Vite not cached); no browser rendering, audio listening, Android or production build verified. UI layout and visual placement need live verification.
