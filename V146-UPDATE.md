# DHAKA CITY DRIVER — V146
## Cumulative V141–V146 source patch (base: deployed V140)
Extract at the existing V140 GitHub repository root and replace matching paths.
Keep all other V140 files, including original audio/assets and the package lock.
Commit once and deploy once. This is not a full repository or backup.

### V141 — moving flyover traffic
- Flyover entrance/exit admission uses swept merging path and vehicle dimensions,
  not the entire junction. Ground traffic at portals stops farther from the merge,
  with matching stop markings and red-light enforcement.
- Bridge traffic starts with varied vehicle models and is replenished outside the
  player's immediate view when there is capacity. Real blocking vehicles and
  red signals still require a safe wait. Tests cover all bridges and both directions.

### V142 — Quick Jobs
Home > Quick Jobs: Bazaar delivery (97 m, Tk 150), Shop restock (177 m, Tk 225),
Food parcel delivery (240 m, Tk 300), before upgrade multipliers.
Start straight into driving, follow the map, stop at the marked destination.
No negotiation required. Delivery needs zero collisions and red light violations;
successful completion grants reward and 45 XP. Cargo visible on rickshaw/CNG.
Existing debt repayment rules still apply to income.

### V143 — vehicle earnings
Standard passenger fare and delivery reward scale by active vehicle:
rickshaw 1.00x, premium rickshaw 1.25x, CNG 1.60x, car 2.10x.
Performance upgrades add up to 20% on top, with rounding to Tk 5.
The Garage vehicle list shows the live fare multiplier. Existing balancing and
unlock requirements are otherwise retained.

### V144 — City Events and daily goals
Home > City Events: Sunrise Market Run (260 m, Tk 400), Monsoon Courier
(360 m, Tk 575), Night City Delivery (460 m, Tk 675), before multipliers.
Rain is explicitly enabled for the monsoon event, not random in ordinary rides.
Daily safe-trip goals: 2 / 4 / 6 clean rides or deliveries for Tk 150 / 250 / 400
respectively (Tk 800 total), once per milestone per Dhaka calendar day.

### V145 — visual atmosphere
Original procedural night sky with stars and moon, revised dawn/dusk lighting,
slim bridge fixtures, lamp heads and rail reflectors. No extra real lights,
shadow passes or downloaded models. The bridge remains at ten static mesh draws
and existing scenery is retained.

### V146 — runtime protection
Recycle traffic broad-phase bucket arrays; stagger the initial mobile traffic
population and later spawns. Defer bridge exit path checks until the merge is
imminent. Precompute rain position/phase and throttle particle buffer updates
to 18 Hz mobile / 30 Hz desktop. No rain update work in clear weather.
Cache/title and Android version metadata aligned to V146. Existing install
identity and save key retained.

### Verification
Run npm test; npm run build; node scripts/verify-build.mjs.
Device-specific WebGL FPS, thermal behaviour, visual quality and traffic behaviour
require a real mobile/PC gameplay smoke test. Test on Nubia A76 before backup.
Test checklist: cross each flyover both ways and watch traffic clear after signals;
finish each delivery and City Event; compare job/ride fares across vehicles;
verify daily bonuses and save/reopen; drive 20–30 minutes in each desired orientation.

Final local validation: 407/407 automated tests passed, Vite production build
passed, and offline precache/assets/manifest verification passed (18 entries).
