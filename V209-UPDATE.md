# DHAKA CITY RIDER (DCR) — V209
## V205–V209: five-stage city and career refinement
This is a cumulative source overlay for a successfully deployed V202, V203,
or V204 repository. Extract to the repository root, replacing matching files
and retaining every unlisted file. Commit/upload the complete overlay together.
V203 and V204 release notes are included for historical reference. The PWA ID,
Android application ID, approved icon, existing saved progress, economy locks,
and V204 single calibrated steering remain unchanged.

### V205 — Driver career and new event routes
- Passenger service feedback identifies unsafe driving, comfort, punctuality,
  vehicle condition or excessive fare when relevant. The existing rating and
  bonus rules remain authoritative.
- Sustained gentle driving can recover at most 10 satisfaction points, never
  above the initial negotiated satisfaction; waiting, violations and crashes
  cannot farm the bonus. Existing passenger boarding/drop-off behavior remains.
- Profile shows a bounded persisted history of the last 12 completed passenger
  trips, with satisfaction, rating, duration, net payout and tips/bonus displayed.
  Old saves start with an empty history; historical amounts are not fabricated.
- Two new 3-leg City Events: Campus Supply Circuit and Medical Supply Run,
  using the existing simulated district checkpoints. Existing eligibility,
  shared three-start limit, five-local-ride requirement and inter-session
  cooldown still apply; no additional income exploit is introduced.

### V206 — Traffic queue and rush-hour flow
- More visible corridor-focused spawning during morning/evening/market rush
  using the existing actor budget; no increase in global traffic cap.
- Progressive following speed, heavier bus/truck acceleration and hard
  bumper-clearance cap on ground main/local road queue movement.
- Existing flyover merger code, emergency routes, police, signal phases and
  AI collision safeguards are retained.

### V207 — Street activities
- Fitted stalls become local activity targets for passing pedestrians. Selected
  actors pause naturally near actual same-side shops, face the stall and use
  existing hand gestures, then resume their collision-reserved paths.
- Each actor has a cooldown and remembered last shop; no teleport or new
  skeletal models. Existing mobile crowd limits are unchanged.

### V208 — District-specific skyline and night clarity
- Commercial/modern, market/heritage and residential/civic areas have different
  background facade and height mixes, with rooftop tanks, terraces and crowns
  in existing instanced batches. Buildings and river exclusion footprints
  remain deterministic across streaming windows.
- Slightly stronger ambient nighttime lighting for clearer road-side detail,
  without new realtime lights or post-processing.

### V209 — Runtime work reduction
- Reuse traffic collision snapshots instead of allocating/spreading full
  mutable actor objects on each step. Collision dimensions, heading and
  swept-contact checks are preserved.
- Cache immutable roadside shop bounds across streaming grid refreshes,
  avoid copying nine transform values on cache hits, and avoid repeated
  nearest-road geometry calculations. No reduction of resolution, no extra
  rendering passes, and no change to current adaptive graphics policy.

Development verification: automated regression suite and production build
are run in the workspace. Actual Android/PWA gameplay, sustained frame pacing
on Itel Power 70, subjective visual quality and network deployment must be
verified on the real target devices. No claim of guaranteed lag-free gameplay.
