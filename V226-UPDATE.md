# DHAKA CITY RIDER — V226 FINAL CUMULATIVE PATCH

Deployment base: V216 through V223 (inclusive). This includes V217–V226 changes; no separate V221, V222 or V223 upload is needed. Extract to the existing GitHub repository ROOT, preserving every directory and replacing matching files. Commit the contents once, then wait for GitHub Pages deployment to complete. Existing app identity, package ID, icon, career/save keys, graphics features and game economics remain intact. Do not delete the existing repository or clear saved game data.

## Previous cumulative changes
- V217–V222: compact CNG shell, chase/cockpit fixes, turbo handling, facade and vegetation detail, full road/metro corridor, adaptive clarity and long-session stability. Included for compatibility with players who skipped intermediate patches.
- V223: original progressive steering, vehicle-specific response, brief taps, fast counter-steer, continuous normal/boost steering authority, accurate CNG collider, bounded hazard preview. See V223-UPDATE.md.

## Additional stages
### V224 — touch control reliability
- Track physical pointer ownership independently for each held button. Intentional thumb slides directly between the steering arrows transfer only that steering pointer; independent accel/brake/turbo fingers remain active. No additional steering mode.
- Canceled/lost pointers cannot replay a short tap. A pointer-up outside the HUD clears its previous owner even if capture failed. Pause, navigation, game teardown and releaseAll clear held controls, pending taps and pointer capture. Detach per-game input handlers on disposal.
- Ignore movement input while paused, negotiating, charging/servicing, during police stops and while loading. Keyboard pause remains accessible within a session.

### V225 — steadier chase camera
- Follow the smoothed absolute vehicle heading, not a separately changing road-relative yaw. Fixed 9.5-unit chase radius stays independent of traffic and speed. Actual post-shake sightline drives temporary render-only obstruction removal.
- Avoid snap on redundant resize events. Camera switches/orientation changes and intentional photo-mode framing still update normally.

### V226 — responsiveness and safe CPU optimizations
- Show speed and boost state on each rendered frame, independent of the slower route/minimap update; avoid unnecessary repeated DOM writes. Boost availability reflects condition and police-stop state as well as charge and braking.
- Steering hazard preview precomputes actor velocities once and uses conservative bounding circles before exact oriented overlap. General collision SAT also avoids repeated trigonometry on provably separated actors. Exact oriented checks and swept collision behavior remain for potential contact. There is no reduced collision fidelity or collision immunity.
- Do not change existing steering sensitivity, torque, fuel, speed caps, income, graphics resolution, or player progression merely to improve performance. Camera smoothing and intentional slide-to-steer are the only new control/visual behaviors.

## Verification
- Automated regression tests include all V223 steering cases and eight new checks: cancellation, capture loss, independent multi-touch slide, inactive input rejection, 1,000 control attach/cancel/dispose repetitions, keyboard gating, world-angle smoothing, 20,000 randomized rotated/elevated collision comparisons, and fast HUD updates.
- 613/613 automated tests passed; production Vite build, asset validation, offline precache and app branding checks passed. This is a source patch, not a phone-tested APK. Physical device tests should prioritize normal and turbo steering, rapid left/right taps/slides, camera on sharp turns and under bridges, and a 25–30 minute play session.
