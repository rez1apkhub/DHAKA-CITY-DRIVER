# DHAKA CITY DRIVER — V156–V160 cumulative upgrade

Deploy this ZIP by extracting it into the existing repository root and replacing matching files. It includes the V155 cumulative patch and all V156–V160 changes. Keep a copy of the currently deployed repository. This patch is code/source, not an APK.

## V156 balanced economy
- Quick Jobs, City Events, Commercial Dispatch and Challenges use a shared limit of three **starts** per active Game Day, require five personally completed paid local passenger rides first, and carry a 10-minute active-playing cooldown after each attempt (including cancellation/failure). Starting also records a cooldown so reloading cannot bypass an attempt.
- Side-job payout uses 55% of original base reward, with vehicle scaling capped at 1.35×. Local fare multipliers remain unchanged (1, 1.25, 1.60, 2.10); story mission objective bonuses are first-completion-only. The original local fare and tips are still paid on replay.
- A single ৳150 Game Day bonus for five safe local rides replaces the calendar-date login and daily goal bonuses. Existing streak/achievement/dispatch milestone rewards remain.
- Private car cost: ৳23,000 (previously ৳32,000), same first-car XP requirement.

## V157–158 ownership and active Game Day
- Legacy private car ownership migrates to one personal car without a purchase. Existing wallet, XP, reputation, upgrades, and other career progress remain. Where old saves lacked a local-trip counter, a conservative estimate uses saved ride count minus dispatch completions and known challenges; exact historical local-only count was not recorded.
- Buy distinct cars, reserve one to drive personally, switch cars, assign/park AI vehicles, service fleet cars, and sell parked non-personal vehicles. Sell at a depreciated price; unpaid work on sold cars is forfeited. Individual car condition and charge follow the selected vehicle. Non-car condition/charge retain the prior shared behavior.
- One Game Day is 3,600 seconds of credited foreground driving physics, preserved in saves. Safe stationary red-signal waits count up to 30 seconds per approach and 180 seconds per Game Day. No credit from idle parking, menu, pause, calls/dialogs, repair, charging, rest or offline time. Clock is saved during play and on existing page lifecycle events.

## V159–160 AI business and Garage
- Five fleet levels (1, 2, 4, 6, 10 cars) unlocked by local rides, career XP and reputation; one car is always reserved for personal use.
- One full AI car duty earns fictional gross ৳1,800 less driver wage ৳600, fuel ৳400 and maintenance allowance ৳150, net before cap ৳650. Partial duty is prorated by active time. Vehicles wear during AI duties, stop working below 35% condition and need servicing.
- To preserve the core driving loop, earn AI commission only after at least five local passenger rides in that Game Day. All cars' combined net commission is capped at 50% of the player's own local fare and tip revenue, shared proportionally. Excess is not carried over. Existing debt deductions still apply.
- AI vehicles occasionally replace normal car spawns and use normal traffic AI, fixed paint and sedan/SUV geometry; at most one marked fleet car is visible at once, not an extra high-cost traffic simulation. Financial duty is simulated from the active game timer, not determined by each rendered AI passenger trip.
- My Fleet screen is accessible from Home and Garage. It provides individual ownership/AI controls, day progress, service state, fleet tiers and up to ten retained settlement records (latest seven shown). The day counter also appears in HUD stats. Bilingual Game Rules updated.
- V155 flyover/stability, bus fleet, existing controls and approved game branding are retained. No new music or external assets.

## Verification and deployment
Run npm ci, npm test, npm run build, and node scripts/verify-build.mjs. Verify title and offline cache are V160.
After deployment, test existing save migration, 5 paid local rides, one side job, cooldown after fail/quit, acquiring and switching multiple cars, and a full 60-minute credited day (pause/reload partway). Check wallet and statement, and confirm subsequent reload does not repeat payment.
Node tests simulate the full clock and actual driving callbacks; a real 60-minute run on the user's physical mobile device has not been measured. Actual mobile FPS and visual layout need field verification.
