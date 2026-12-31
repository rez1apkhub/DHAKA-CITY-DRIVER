# DHAKA CITY DRIVER — V202
Living Dhaka: Ultimate Simulation Upgrade — cumulative V197–V202

## V197 — Opening screen, progressive steering and startup
- Live active-vehicle showroom (existing player model and customization) has reserved, unobstructed space; responsive translucent glass-style menu; active vehicle, charge and condition visible. Existing logo, install option, menu features and settings preserved.
- Default Soft steering uses smoother finite-time attack (approximately 0.9–1.3 seconds), fast release, and a graduated speed-dependent yaw reduction. Balanced and Responsive presets provided in Settings. Full low-speed turn authority remains; actual trajectory uses the simulation timestep.
- Mission-setup idle texture warmup, staged city chunk creation with actual progress milestones, and first GPU draw behind the loader. Fewer initial traffic actors on mobile, then normal target density resumes. Double launches blocked.
## V198 — Residential city
- Local corridor moved from around −59m to −83m to create larger residential blocks. Optional diagonal frequency reduced from 360m to 720m. Core arterial, bypass and local access routes preserved; graph, render and road collision use shared geometry.
- Added district-dependent, deterministic apartment infill between roads, checked against carriageway footprint; no additional individual building draw objects (existing instance batches reused). Dense skyline and stylized river inlets from V196 retained.
## V199 — Session variation
- Safe randomized starts within all 25 virtual districts. Avoid the last stored starting point by ≥15m when suitable. Fixed authored challenge/contract routes retain precise start geometry.
- Seeded variation of waiting-passenger locations, stable while the chunk is loaded; avoid branch openings. Existing destination selection and district/time demand system retained. Rush-hour fare premium.
## V200 — Earnings, events and rider reputation
- Quick Jobs, Dispatch and City Events increase rewards: at least 1.5×, 2× and 2.35× reference local fare (rounded), with existing job rewards also used as a baseline. Current ordinary ride constraints and vehicle fare scaling preserved.
- City Events contain 2–3 sequential legs; ONE eligibility reservation per session. Next legs do not require additional cooldown. Completion bonus 8% capped at ৳180. Abandon/fail ends session and ordinary cooldown applies. Sessions valid within the active Game Day; interrupted active legs are terminated on reload to avoid repeat payouts.
- Local passenger profile requirements now affect satisfaction bonus and 1–5 star rating. Recent 20 ratings determine average and rank. Higher ratings increase willingness to negotiate. Profile and receipt show ratings; low rating for abandoning a boarded passenger. New VIP, hospital and urgent profiles.
## V201 — Probabilistic traffic police
- Wrong-way detection based on actual longitudinal travel, road and lane; excludes junction crossings, diagonals, roundabouts, flyovers. One random threshold per wrong-way episode, with risk rising by distance and previous catches. No absolute lane lock. Red signal crossed from either main-road direction is recorded; wrong-way red crossings increase arrest risk.
- Visible seeded patrol and a reused enforcement officer. When caught, traffic police gestures, a fine of ৳25–45 is charged (unpaid amount becomes traffic debt), vehicle brakes automatically and turns around on the same lane to face its lawful direction. Correct-lane red-light fine remains ৳50.
## V202 — Performance and presentation
- Bounded cache of verified residential sites, fewer initial mobile traffic spawns, shared instanced building materials, slightly stronger road light floor, existing adaptive graphics and camera protections retained, officer and scene resources disposed at exit. Occasional temporarily slowed existing traffic car adds a road incident without adding extra vehicles.
- No change to PWA identity, saved data reset, orientation preference or branding.
- This is a fictional procedural Dhaka-inspired game, not a geographical reconstruction. Existing road network and stylized buildings/characters retained; no new photorealistic models, full geographic map, or guaranteed FPS claims.

## Automated verification
- 551/551 tests pass, including 8 new tests for steering, safe infill, all 25 district spawn variations, rating, multi-leg events, police handling, home menu, and actual staged 3D scene construction using a mocked DOM.
- Vite production build, build asset verification, PWA offline precache and branding checks pass.
- Physical WebGL display, keyboard/touch feel, actual mobile load times and FPS have not been independently measured on Nubia A76 or Itel Power 70. Mobile/PC real-device road test required before declaring stable.

## Apply and deploy
Extract this ZIP into the root of the existing DCD source repository and replace matching files (do not delete unlisted files). Includes V195 cumulative contents, V196 modifications, and all V197–V202 modifications. Commit/push/deploy once. Back up deployed source and the player's game data first. Refresh the installed PWA; verify the current title is V202. This is a cumulative source patch, not a standalone complete repository.

Test order after deployment: vehicle preview & settings → load into the same selected area three times → short steering taps / sustained low-speed turns → residential side roads and river areas → local ride rating/tips → event session eligibility and consecutive legs → legal and wrong-way scenarios → long-session FPS, graphics and memory.
