# DHAKA CITY DRIVER — V184
**Single cumulative deployment patch**, includes V171–V179 plus V180–V184. Apply once at repository root over V170 or later with earlier required source/patches present. Overwrite matching files, retain everything else; deploy with your existing workflow. V179 need not be deployed separately.

## V180 — Map and HUD
- Fix the confirmed collision between route distance/ETA and TURN BACK/other route hints. Footer has two dedicated rows with separate route mode. Pin drawing and tap coordinates stay out of the footer.
- Original navigation, charge, food, passenger, routes and HUD controls remain.

## V181 — Pedestrian visuals
- Replace the ubiquitous simple cylinder/block people with shared contoured low-poly body, shaped head, ears, nose, facial details, hair and tapered limbs.
- Nearby pedestrians have jointed sleeves/forearms, knees/calves and feet/shoes, with coordinated opposing arm/leg gait. Distant actors retain five shared instance batches and approximate limb movement.
- Near articulation is limited to 16 actors in weak/mobile rescue mode, 26 in intermediate mobile, 42 on stronger mobile, 60 on desktop; actors outside the range or budget stay on their low-cost representation. Existing locations, walkway collision, crowd budgets and passenger logic remain.

## V182 — Roadside visuals
- Add original, shared side-wall window/plaster atlas to residential/commercial street buildings and side-road shops. The box remains a single material draw; existing frontage models and signs stay intact.
- Improve mobile market sign texture from 384×288 to 512×384, improve counter depth and add a bounded instance batch for actual round fruit/vegetable display near the player. No shop or sidewalk footprint expanded.
- Four additional bounded instance batches total (three articulation, one fresh produce); no per-person high-poly/skinned assets or external downloads.

## V183 — Lighting and CNG
- On mobile reduced-detail mode, illuminated road strips use low-cost diffuse per-pixel Phong shading instead of per-vertex Lambert for smoother headlight lighting. Other scenery retains existing adaptive Lambert path; original materials restore immediately.
- Softer streetlight/headlight falloff, road lighting positioned relative to current road width; main light pools clear flyover approaches. No extra real point lights.
- Textured CNG canopy, tinted rear window, detailed headlamp lens and rear bumper. Player headlamp intensity now follows light toggle independently of other vehicles.

## V184 — Performance and release
- Mobile rain draws/updates only 78% of original cosmetic streaks in efficient mode and 55% in rescue; full count in normal/desktop. Rain/wet-road physics are unchanged.
- V179 streaming and memory cleanup preserved; adaptive resolution, existing gameplay, orientation, economy and traffic systems unchanged.
- PWA cache/title and Android metadata updated.
- Seven new regression tests; older fixed batch/texture assertions updated to explicitly enforce new bounded counts and resolution. See release message for actual suite/build result.
- A production build and automated scene/model tests are not real GPU/mobile FPS or visual validation. Test Auto graphics on both phones, daytime/dusk/night, crowds and flyovers; verify map label layout and prolonged play.
