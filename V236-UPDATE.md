# DHAKA CITY RIDER — V236 FUEL, ROAD AI & TOUCH SAFETY

Cumulative source deployment overlay from V216. Includes all runtime, configuration, public assets and build changes through V236. Extract into the existing repository root and replace matching files. Retain other files. The archive keeps previously existing updated tests plus the latest steering and V236 tests; intermediate release notes and new historical test files are omitted to fit GitHub's browser upload limit. Existing player saves, wallet, unlocked vehicles and progress remain compatible.

## Changes
- Wallet disclaimer follows the selected Bengali/English language.
- CNG mode shows GAS, CNG stations, refuelling with a hose, a distinct dashboard fuel gauge, different consumption/refill timing, and separate persisted gas reserve; existing CNG level is migrated without topping up. Other vehicle energy behavior and prices are preserved.
- CNG driver-view upper lining and pillars are partially translucent. Cabin silhouette and portrait/landscape geometry are retained.
- Faster vehicles are eligible to yield to a horn, including for a moment after release; lateral movement and clearance checks remain safe. No forced unsafe lane change when a lane is occupied or a junction is too close.
- Existing steering physics retained. Touch/pen arrows use a 45 ms intent guard and cancel inadvertent off-button brushing. Keyboard, accelerator, brake and other controls remain immediate.
- Pedestrian heading, blocked waiting, lateral preference, reversal cooldowns and idle pose handling reduce repeated pivoting and shaking without removing collision checks.
- New original music: Dhaka Cruise (normal), City Motion and Dhaka Rush (turbo). Normal and turbo playlists rotate automatically and resume their previous position when switching. Previous Night Drive remains available; old turbo tracks are not included in the deployed build.
- V235 translucent large buttons, V234 mechanic animation and V233 steering and progress-based difficulty preserved.

## Verification
Full workspace regression suite: 647/647 passed. V236 checks cover touch intent, gas persistence, cabin geometry/materials, safe horn lane choice, pedestrian idle motion and wallet localization. Production web build and offline asset verification performed separately. Physical Android steering/visual appearance and music listening on a device have not been verified. Gas percentage is a normalized simulation quantity, not a real-world volume/pressure measurement. A 45 ms guard intentionally filters very short taps.
