# DHAKA TRAFFIC V78 — economy, local roads, food stops

Cumulative overlay for existing V63+ GitHub repositories; preserves V77 corner fixes. 
- Minor non-pedestrian collisions below 8 m/s relative impact speed (28.8 km/h) cost no immediate cash; vehicle condition decreases and existing garage repair remains available. Signal pole impacts below 5 m/s cost no cash; higher ones still cost up to ৳28. Severe vehicle impacts: maximum ৳30. Safety bonuses and passenger satisfaction can still be affected.
- Pedestrian compensation: ৳30 / ৳70 / ৳150 / ৳300 (four severity tiers). Existing debts remain intact; red signal fines unchanged.
- Food prices: tobacco-free paan/water ৳10, tea/biscuit ৳18, singara/tea ৳30, rice/dal/vegetables ৳55, full meal ৳85. Stop on an amber fork/spoon bay, choose food and wait; no forced purchase. Energy and wallet checks preserved.
- Purchases: premium e-rickshaw ৳3,500, CNG ৳9,500, ride-hailing car ৳32,000. XP requirements unchanged.
- Normal rickshaw: 70–90 km/h depending on upgrade (arcade values). Turbo multiplier remains 1.35 and consumes 2.6× charge. Default soundtrack unchanged; only dhoom-01.mp3 loops during Turbo. Other four tracks are stripped from deploy output and offline manifest, not automatically deleted from existing repo.
- Charging stations every 360 game metres (formerly 120); reserve route still chooses reachable stations.
- Narrow shortcuts now connect main road, bypass and outer curved local road at 180 m intervals; matching sidewalk cutouts, turning aprons, asphalt, paint, lighting and route graph. Free-roam district names transition along curated adjacent districts every 360 m; backtracking reuses the previously visited district. Not a GPS-faithful Dhaka map.
- Added local-road storefront pool, open food counters, shelves, menu boards, tableware, and food icons using shared assets/LOD. Visuals remain original procedural models, not photo-real scanned shops.
- Test scope: Node regression suite, simulated Three.js scene and canvas, physical shortcut sweep tests, production build + offline asset verification. No live GPU or Android frame-rate measurement.
