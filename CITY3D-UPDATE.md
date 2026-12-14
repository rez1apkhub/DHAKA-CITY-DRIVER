# V13 — 3D Immersive City update
Continues V12 Three.js source, no engine migration or save schema changes.
- Original procedural elevated metro viaduct, three-car animated train, utility poles and wires, roadside drains, rain puddles. Fixed-size recycled scenery; illustrative, not real surveyed Dhaka geography.
- Additional bus window frames, vehicle grilles, mirrors and number-plate geometry in both careers.
- Manual headlight toggle and local 3D spotlight; automatic night lights until manually overridden.
- Driving weather now controls world rain and road roughness, rather than a conflicting visual timer. Paused driving freezes world animation. Chunk recycling corrected for multiple chunks and reverse travel.
- PWA cache revision updated.

Validation: all source JS passed Node syntax checks; existing four pure gameplay tests passed. npm ci --offline could not retrieve uncached dependencies; no production build, browser rendering, mobile performance or APK verification. New 3D assets are procedural approximations, not commercial realistic models. Metro is decorative, not rideable; puddles are visual, not independent physics hazards. Existing police map remains separate; connected open world, realistic characters and full master script remain unfinished. No new external assets or licenses.
