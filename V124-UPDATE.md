# DHAKA CITY DRIVER — V124
## V120–V124 cumulative performance, graphics and handling patch

**Compatible base:** V119 (the patch includes every V120 source change) or V120. Apply archive contents at the existing repository root; allow matching files to be replaced, including the hidden .github directory. Do not remove assets or clear saved game data. No deployment is needed for V121–V123 individually.

### Development stages
**V121 — Advanced performance efficiency**
- Hidden street lots detach their scene subtrees while retaining the bounded, reusable near/far template cache. Returning to a visible lot restores the same cached object.
- Metro station signs share a single texture, material and plane; metro sub-mesh transforms are static while their streamed parent groups remain mobile. Station-owned resources and instanced buffers are explicitly released.
- Opaque scenery is rendered before the sky to permit depth rejection; mobile under pressure uses two cloud-noise octaves rather than three. Mobile garage preview frame rate is capped at 30 FPS; desktop remains unchanged.
- Preserves the V120 separate detail and pixel-density budgets; no added resolution-reduction policy.

**V122 — Original vehicle and cockpit refinement**
- Player rickshaw: rounded padded driver and passenger seat geometry, rounded roof layers, floral canopy, tread texture shared across three tires.
- Both driver hands retain articulated fingers with a flatter palm, tapered forearm and sleeve cuffs. Digital meter gains a restrained display gradient and tier-specific speed-band scale.
- The existing bus and Incepta medicine-transport name textures also survive the distant vehicle proxy switch; no new textures for proxies. Current vehicle handling and customization data remain compatible.

**V123 — City and environment visual refinement**
- Road aggregate and gentle weathering, layered foliage highlights, and facade glazing/reveal details baked into existing textures (no extra scene draw calls for these changes).
- Generic city signs and Shyamoli signs have clearer high-contrast text; generic printed signs use tone-mapping-independent materials with night dimming. Facades still respond to lighting.
- Slightly more neutral daylight palette; existing weather, fog and day/night cycle stay intact.

**V124 — Living city and steering response**
- Shared spatial reservations across ordinary main-road, side-road and junction sidewalk walkers. Previously visible walkers reserve positions first; segment checks prevent close pass-through, and walkers yield or take a tested lateral step rather than immediately disappearing. New entrants only appear at valid unoccupied pavement positions. Junction crowd draw range is bounded on mobile.
- Slight increase in rickshaw/premium steering response and low-speed turning gain while retaining turn-radius caps, road/obstacle collision and brake/acceleration rules.
- Held controls released when the page is hidden or closed, preventing stuck acceleration/steering after backgrounding. Existing arrows, haptics, orange horn, map and glass controls remain.
- PWA cache, title, build verifier and Android metadata updated to V124. No change to saved data schema, existing 30/35 km/h base rickshaw speed settings, economy or progress.

### Verification and limits
- All Node tests, including new geometry/texture, cache, contrast, steering lifecycle, obstacle and shared crowd tests, plus existing V120 synthetic 30-minute adaptive clarity and integration tests.
- A streamed-world Three.js test drives the scene through 36 sampled positions with ordinary sidewalk walkers and branch pedestrians, checks pairwise separation and detached culled lots. This is a simulation test using mock Canvas/DOM, not a device graphics benchmark.
- Production Vite build and offline asset verifier checked. Build does not regenerate or replace user-provided music.
- Final graphics/FPS, mobile GPU thermals, real vibration and sustained 20–30 minute visual clarity must be tested on the deployed device. No promise of commercial-simulator fidelity or a specific FPS; crossing traffic pedestrians, waiters and scripted activity actors retain their existing separate behaviors.

### Deployment / test
1. Extract this one ZIP directly over the V119 or V120 repo. Include hidden files. Existing assets, dependencies and storage stay in place.
2. Commit once and allow the existing GitHub Pages workflow to test, build and verify. Open deployed V124, closing/reopening the PWA if it still displays the old version. Do not clear app storage.
3. Use Medium graphics, enable the existing FPS/resolution display. Record initial and final readings after 20–30 minutes. Test mobile portrait + landscape, chase/driver, left/right turns, bus/shop names, pedestrians, charge/passenger/food map, turbo, brake, and page background/resume. Verify the save remains intact.
4. Take a full progress backup only after your test run is satisfactory.
