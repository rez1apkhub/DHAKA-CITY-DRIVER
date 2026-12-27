# DHAKA CITY DRIVER — V125 Major Optimization

This cumulative source patch includes the V120–V125 changes relative to V119. Apply the whole archive over the existing repository, retaining all unchanged files, and deploy once. It contains no replacement music or audio assets. No change to the save format, driving speed targets or PWA identity is intended.

## V125 changes
- Scene-aware matrix updates: skip invisible subtrees during rendering and reuse unchanged static scenery transforms. Update streamed chunk, building and metro transforms explicitly when they move. Explicit gameplay world-position queries still work normally.
- Roadside prop geometry/material reuse and opaque-mesh instancing. Preserve box dimensions, UVs, colors and geometry detail. No additional intentional reduction in render resolution.
- Cache static pedestrian obstacle grids until the relevant streamed scenery changes; reuse the crowd spatial reservation object and avoid unnecessary allocations.
- Release owned traffic and detached LOD resources on retirement; dispose remaining world/garage resources when leaving the game; preserve process-wide shared assets.
- Optional FPS display includes actual renderer draw-call count; settings diagnostics include geometry and texture counts.
- Updated release metadata, service worker cache version, build verification and regressions.

## Reproducible benchmark
`node scripts/benchmark125.mjs medium` uses a seeded procedural world, mocked Canvas, 20 warm-up frames plus 70 measured frames; same script on V124 and V125. CPU scene simulation only, no WebGL hardware rendering or physical phone measurement. Counts are mean per frame; mesh submissions count all visible hierarchy meshes, not actual camera-frustum/GPU draw calls.

| Metric | V124 | V125 | Reduction |
| --- | ---: | ---: | ---: |
| Matrix visits | 15,265.214 | 3,535.757 | 76.8% |
| Local matrix compositions | 14,605.957 | 3,442.343 | 76.4% |
| Visible distinct geometries | 1,180.114 | 426.971 | 63.8% |
| Visible distinct materials | 1,018.014 | 446.114 | 56.2% |
| Visible mesh submissions | 5,068.4 | 4,699.114 | 7.3% |
| Mean matrix update (ms, host CPU) | 11.347 | 2.469 | 78.2% |
| Mean world update (ms, host CPU) | 10.308 | 6.905 | 33.0% |

## Verification
- `npm test`: 347 passed, 0 failed.
- `npm run build`: production build succeeded.
- `node scripts/verify-build.mjs`: bundled asset references, offline precache (18 entries), branding and icons passed.
- Real device long-session FPS, graphics clarity and temperature still require a play test; no guarantee of a specific FPS from the CPU-only benchmark.

## Post-deployment checklist
- Keep your existing saved game; don't reset site data. Reopen PWA after updating and verify V125.
- On the Nubia A76, start in Medium and play 20–30 minutes, including busy junctions, passenger runs, switching driver/chase view and returning to the home screen and back into the game.
- Enable FPS diagnostics; compare FPS, draw calls, geometry and texture counts near the start and after a long drive. Look for sustained blur, stutter or an unexplained rising resource count.
- Check dashboard/road signs, steering, pedestrians and metro pillars for regressions. Archive a full backup after confirming satisfactory results.
