# V76 — continuous sidewalks and brighter street lighting

- Replaces disjoint main and side pavement strips with a single streamed, brick-textured surface and curb mesh. Road-band subtraction preserves side-road junctions, shortcut entrances and roundabout openings.
- Adds staggered streetlight poles to parallel/local roads, cross streets, shortcuts and roundabouts. Lamp locations are checked to be on pavement. Instanced lamp meshes and additive pools are supplemented by two nearby non-shadow-casting point lights.
- Warm streetlight ramp starts before evening, remains active overnight and fades near dawn. Brighter noon directional light, sky and ambient fill; noon starts clear, with existing dynamic weather retained.
- Retains V75 bilingual rules, rendering options and earlier cumulative gameplay. V76 is a patch for an existing V63 or later repository, not a standalone game. Existing assets, music and deployment workflow must remain.
- Tests check geometric road clearance, light placement, daylight and evening transitions. Browser/GPU visual quality and actual device FPS must still be checked on the deployed site.
