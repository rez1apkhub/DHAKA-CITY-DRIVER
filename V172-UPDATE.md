# DHAKA CITY DRIVER — V172 | Balanced Extra Income Boost

**Deployment base:** V170 or V171. This cumulative patch includes the V171 smooth-steering correction as well as the V172 economy adjustment. Extract into the repository root, replace matching source files, and use the normal deployment workflow once. Preserve existing saves and settings.

## New reward amounts
Side-job payout increases from 55% to 72% of the original job reward (about 30.9% more before rounding). The existing vehicle multiplier is still capped at 1.35×, and amounts still round to the nearest ৳5. This applies to Quick Jobs, City Events, Commercial Dispatch, and Challenges.

Examples (standard rickshaw, no upgrades; gross in-game cash):
| Job | V171 | V172 |
|---|---:|---:|
| Bazaar delivery | 85 | 110 |
| Food parcel delivery | 165 | 215 |
| Monsoon Courier | 315 | 415 |
| Night City Delivery | 370 | 485 |
| Wholesale Express | 470 | 610 |
| Expert Gauntlet | 495 | 650 |

With an eligible private car, Airport Transfer increases from ৳890 to ৳1,165. Unlock prerequisites still apply. Actual wallet credit may be reduced by existing debts. Challenge list cards now show the same vehicle-adjusted reward as the challenge brief and completion result.

## Intentionally unchanged
- Five personally completed paid local passenger rides per Game Day before extra jobs unlock.
- Shared three-start limit per Game Day across Quick Jobs, City Events, Dispatch and Challenges.
- Ten minutes of active play cooldown after each attempt, even if cancelled or failed, with saved progress.
- All existing objectives, vehicle/XP/reputation gates, debt deductions, 60-minute active Game Day, regular passenger fares and tips, and fleet AI commission rules.
- Safe ride bonus, dispatch milestones, vehicle prices, existing save format, graphics and gameplay features.

The .72 factor was selected as a moderate increase while retaining the original base reward as an upper bound even at the existing vehicle multiplier cap for every current side job.

## Verification
Four focused V172 tests verify the payout formula for all current side jobs/vehicle tiers, challenge and contract UI consistency, actual successful and failed delivery settlement, and persistence of the original limits after reloading. Run the standard production build and full regression suite. Device acceptance: check unlocked job amounts, successfully finish a delivery, then check wallet, cooldown, and the remaining daily attempts. Test the included V171 steering adjustment if not deployed previously.

Final verification: 487/487 automated tests passed, including 4 new V172 tests and 6 V171 steering tests. Vite production build, build asset/branding/offline icon checks, and offline precache verification (18 entries) passed. Actual physical-device play acceptance remains pending.
