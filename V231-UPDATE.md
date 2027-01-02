# DHAKA CITY RIDER — V231 PORTRAIT CABIN & PREMIUM PACKAGES

## Deploy
This is cumulative over V216 through V230. Extract into the existing repository root and replace matching files. Keep all directories, unchanged files, app ID and save data. Do not upload any intermediate patches separately.

## Portrait driver camera
- Dedicated portrait headliner, painted upper windshield frame, reinforced side pillars and rear-view mirror. Roof/header is visible farther below the top edge than the landscape profile, leaving the central driving sightline clear.
- All four vehicle tiers use the aspect-aware frame. Landscape keeps its existing width and general layout. Reuses four cabin draw calls and material instances; no extra mirror rendering or lighting. Geometry switches only on aspect-profile changes.
- No changes to steering, driver energy, camera chase, saved progress, normal fares or fleet income.

## Premium extra-income packages
Examples of gross fictional in-game payment for CNG (same 1.20× maximum for private car; lower base for standard rickshaw):
- Quick Jobs: Bazaar 390; Shop 570; Food parcel 780.
- Dispatch: Wholesale 1,260; Railway 1,440; VIP 1,980; Airport 2,400.
- City Events, total including successful completion bonus: Sunrise 1,965; Monsoon 3,490; Night 4,360; Campus 3,475; Medical 3,465.
- A City Event is a 2–3 consecutive-leg package. The menu prominently displays the full package quote, current leg payout, completion bonus and already earned amount when applicable. Each successful leg pays its own reward. Award the 15% capped-at-600 completion bonus only after the final successful leg. The result total includes the completion bonus and reflects debt deductions separately.
- Same shared 5 local passenger rides first, 3 extra-job/challenge starts per active Game Day, 10 minutes of active-play cooldown between sessions. Added one City Event package per Game Day (including failed/abandoned attempts), without waiting between its legs. A chain already underway may finish across a Game Day rollover and consumes that day's event allowance if continued/completed. Existing dispatch XP/reputation/vehicle and objective gates remain. No collision/no traffic violation required; passenger dispatch still needs 85% satisfaction.
- These are gross in-game currency figures; service debts may reduce net cash. Regular passenger fares and previously earned money are unchanged.

## Verification
622 automated tests passed, including camera ray/projection coverage across seven aspect ratios and four FOVs, four vehicle classes, all package quotes/settlements, daily cap, saved state, abandonment, and rollover. Production build and offline asset verification passed. Physical handset visual/long-run performance has not been tested; portrait readability and camera view should be confirmed on the user's device.
