# V19 incremental navigation update
- Shared world-coordinate projection, automatic zoom to include the active destination, heading arrow, traffic and corridor route trace. Not GPS or a geographic map; distance is straight-line game metres.
- Live cockpit speed canvas, separate left/right/hazard controls above steering, beveled CSS controls. Existing map opacity retained.
- Prototype timed traffic light ahead and AI approach braking. No cross-traffic phase coordination or player penalties. Visual and driving tests pending.
- Connected road graph, AI turning, roundabouts, alternate routes and graph-based rerouting are NOT implemented. V18 branches remain limited.
- 22 Node tests passed, source syntax checked. npm ci --offline failed (Vite not cached); production build and browser/device tests not run.
