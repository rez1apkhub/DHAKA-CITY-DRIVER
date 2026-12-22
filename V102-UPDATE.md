# DHAKA CITY DRIVER V102 — Major render optimization

Base: V101 (the user confirmed that the mobile/desktop changes seemed OK).

## What changed
- Skyline shells reuse a two-group indexed BoxGeometry instead of six separate material ranges. All original triangle indices, UV coordinates, normals and materials are preserved; only ordering by material changes. The shell goes from six potential color draw calls to two.
- Roofs, service tanks, balconies and horizontal trim are rendered using two bounded instanced buffers per building. Exact original local transforms and visibility are retained, refreshed only when a chunk is filled. A fully detailed skyline building goes from at most 21 potential color draw calls to at most 4 (not a whole-scene FPS measurement). Near detail remains intact; far secondary skyline detail is hidden only on mobile under adaptive workload pressure, with distance hysteresis. The main building shell is retained.
- Removed legacy, permanently invisible floating billboard meshes and their unused material allocations. Actual street signs and shopfronts are unchanged.
- Far streetscape models now batch eligible repeated static pieces too. The separately named upper facade panels and shell remain intact. Both template sets properly dispose their instance buffers.
- Roundabout surface geometry changes only when the actual roundabout location changes, instead of on every road-strip refresh; the initial redundant geometry clone is removed.
- Skyline instance buffers and exclusive skyline resources are disposed when exiting a ride; this is targeted cleanup, not a comprehensive leak audit.
- Streetscape detail quality is applied before the frame's streamed-lot update.
- Version/cache/Android build labels advanced to V102. V101 resolution policy, pause/rotation controls, physics, charge/fare and save identity remain unchanged.

## Validation
Tests cover exact mesh triangle/UV/normal equivalence, instanced transforms/visibility/capacity/reuse, mobile LOD hysteresis, roundabout rebuild gating, actual Three.js scene creation and recycling across both travel directions, and idempotent instance cleanup. Canvas labels use a stub in Node model tests. No real phone GPU FPS benchmarking, browser visual inspection, native APK build or GitHub deployment was performed. Actual device improvement must be checked on the same route and quality settings. Distant secondary detail may be reduced during mobile load, not near buildings.

Results: 301 passed, 0 failed. Vite production build: 108 modules; 18 offline precache entries verified, including required music and icons. Archive extraction and SHA-256 validation performed separately.
