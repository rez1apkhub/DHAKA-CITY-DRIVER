# DHAKA CITY DRIVER — V195 | Living City & Driver League

## Deployment
Cumulative source patch, based on V194 and preserving all files from its
cumulative patch. Extract into the existing repository root, overwrite the
matching files, commit and deploy once. Do not delete existing assets or user
save data. PWA cache and Android version identifiers are now V195.

## 1. Cinematic city atmosphere
- Refined procedural blue zenith, warm sunrise/sunset horizon, low cumulus
  and high cirrus appearance, directional cloud shading and filtered sun glow.
- Glass facades have baked sky/rooftop reflection gradients and more varied
  glazing. Existing night emissive textures and legibility safeguards remain.
- No post-processing pass, additional geometry, reflection camera, texture
  resolution increase, or new persistent light. One cloud texture lookup in
  economy mode and two in higher quality modes, as before.

## 2. Changing weather
In Free Ride / roadside passenger setup, select Weather > Changing. Clear,
cloudy, monsoon rain, clearing skies and fog cycle on active simulation time.
Grip transitions over 14 active seconds. The existing weather visual
interpolation handles clouds, precipitation, mist and lingering wet roads.
Fixed presets remain available; clear is still the default. Pausing freezes
the cycle.

## 3. Photo mode
Pause a normal driving session and select Cinematic Photo Mode. Orbit,
zoom, raise/lower the camera, reset the view, and Save photo. The live
world and driving/economy clock remain paused. The gameplay HUD is hidden,
and the exported PNG contains the rendered 3D scene only. The camera uses
the existing traffic/static/deck occlusion safeguards. Back exits to the
pause menu, and the selected chase/driver view is restored.
Browser download support is required for PNG export; photo mode does not
increase the renderer resolution or add a continuous render pass.

## 4. Driver League
A home-screen board tracks active Game Day achievements: at least four
settled local passenger rides, three clean rides with satisfaction of 85%
or greater and no collisions/violations, and three distinct destinations.
Completing the objectives awards one medal and +60 career XP per Game Day.
Medals and total league XP persist across reloads. Ranks: Rookie, Road
Professional (3 medals), City Elite (10), Dhaka Legend (20).
No added cash, side-job reward inflation, fleet commission increase or
passive/wall-clock progress. Existing driving physics, route generation,
customization and income rules remain in place.

## Device testing
The seven V195 tests cover league persistence and daily limits, weather timing
and grip, camera bounds, paused real DriveGame viewpoint switching and
shader lookup budget. Production build and offline precache verification
pass. Full regression suite: 538/538 passed. Headless Chromium executable was unavailable in the workspace, so
actual shader appearance, screenshot download and on-device sustained FPS
must be checked after deployment. Test on both Nubia A76 and Itel Power 70.
