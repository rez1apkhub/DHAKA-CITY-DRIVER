# DHAKA CITY DRIVER — V179
Four-stage cumulative performance update. Includes V171–V175, plus V176–V179.
Apply once at repository root (overwrite matching files). Base: V170 or newer, with prior required source/patches already present. Do not delete other repository files. Deploy using the existing workflow.

## V176 — World streaming / geometry
- Mobile non-Ultra road strip recenter interval: 48m → 96m; 600m strips still cover at least 252m on either side of the player. Wire coverage expanded to offset the larger interval. Desktop and mobile Ultra retain the 48m road interval.
- Reuse compatible geometry attributes and index buffers across procedural road, road paint, junction, diagonal and wiring updates; replace incompatible topology normally.
- Cache accurate obstacle bounds for immutable objects; retain full traversal for dynamic objects.

## V177 — Pedestrian processing
- Reuse bounded reservation buckets and records (512 of each maximum).
- Allocation-free scalar obstacle intersection for the common single-cell sweep; preserve multi-cell deduplication and collision checks. Existing crowd and market generation retained.

## V178 — Navigation
- Prepare immutable route suffix lengths and turn guidance once per route calculation.
- Reuse progress calculations and avoid repeated intermediate route/extent allocations. Preserve flyover-aware progress and steering directions.

## V179 — Long-session resource protection
- Share identical static bus stop and bazaar sign textures within each world, without lowering their resolution.
- Dispose obsolete passengers and detached actors, clean up diagonal geometry with the world.
- Release derived lightweight materials on source material disposal; avoid temporary material-array allocations and restore original materials after rendering.
- Update PWA cache version, build branding and Android version metadata.

## Validation
See release message for actual full test and production build results. The new tests cover road streaming, buffer reuse, cached exact obstacle bounds, collision equivalence (2,000 deterministic sweeps), crowd pool limits, route calculations, and material cleanup.
Real Android/mobile GPU FPS, thermal behavior and long-session stability remain unverified. No universal lag-free guarantee. Test on itel Power 70 and other devices with Auto graphics; also check clarity, flyovers, crowds and night driving over 20–30 minutes.
