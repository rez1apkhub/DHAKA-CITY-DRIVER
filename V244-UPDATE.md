# DHAKA CITY RIDER V244 — Marker Contact & Traffic Flow Hotfix

Apply on top of V243. Extract into the existing repository root and replace matching paths. This patch only ships changed source, metadata and tests; it preserves existing game assets, saved progression, controls, and music.

## Touch-first behaviour
- Green passenger marker: swept footprint contact opens fare negotiation immediately, at any driving speed; the player stops in place. No parking bay, heading gate or low-speed gate. The normal boarding animation starts after fare agreement.
- Food, workshop and gas/charge: the same exact rule applies at a visible marker. Below 30% opens the appropriate selection dialogue immediately; 30% or higher shows one optional roadside action without automatic braking. Full resource offers no service. The optional action remains available briefly (up to 9 seconds while within 13 game metres).
- Selection/consent precedes parking. The requested service, food walk or gas/charge process begins only after the existing checked parking manoeuvre completes. No fee is deducted by opening or dismissing a menu. A temporary moving obstacle triggers bounded automatic parking retry with cancel; an impossible approach has a clear retry/reposition message. A parked player may choose more service without re-parking.
- All marker ribbons follow the actual sampled longitudinal road curvature and local road centre, keeping a clear margin inside both edges. Charging pads use gold instead of passenger green; marker contact shares the rendered width and length.
- Food/workshop still remain available when the driver is free of a passenger; fuel remains available during a ride, preserving prior ride rules. The existing sub-10% passenger pickup reserve also remains.
- AI vehicles abandon blocked lane changes rather than repeatedly stop with clear forward space. At active turns, physical next-step contact remains the hard stop and forward proximity causes cautious creep, not an unnecessary permanent stop. Legal signals, queue spacing, swept collision and safe merge checks remain intact.

## Validation
Source tests include actual DriveGame passenger contact, service dialogue-before-parking, completion, and cancellation; all three service thresholds, repeated contact suppression, curved marker geometry, and car/auto/bike/bicycle blocked-lane recovery. Mobile device testing is still required after deployment.
