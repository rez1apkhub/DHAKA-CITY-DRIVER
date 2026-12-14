# DHAKA TRAFFIC — PBR & 3D Surface Upgrade

## What changed
- Added `src/game/pbr.js`: deterministic, cached procedural PBR data maps (normal, roughness and height/bump) for asphalt, concrete, fabric, painted surfaces, rubber and bark.
- Applied asphalt PBR detail to the main road and concrete PBR detail to ground, sidewalks and building facades.
- Applied bark PBR detail to roadside tree trunks and branches.
- Applied cloth PBR detail to human clothing and seat upholstery; skin receives subtle micro-surface detail.
- Rickshaw body now uses a clear-coated physical paint material with finer roughness response; tires use rubber surface maps.
- Traffic vehicle materials now receive shared paint/rubber PBR maps where appropriate.
- Increased human head mesh tessellation and added subtle head motion to existing pedestrian walk cycles.
- Renderer uses the modern Three.js lighting path and slightly more restrained exposure.

## Important limitations
This is a procedural PBR material and geometry upgrade, not a photogrammetry/photorealistic asset replacement. The project still does not contain licensed scanned human, vehicle or building GLB assets, nor motion-captured character animations. For a genuinely photorealistic result, the next asset phase should import optimized GLB/GLTF assets with authored 2K/1K albedo, normal, roughness and ambient-occlusion maps, plus rigged characters and animation clips. The current assets remain procedural Three.js geometry.

## Validation
- JavaScript syntax checked with `node --check` for all source modules.
- ZIP archive integrity checked.
- Vite production build could not be run in this environment because the local dependency install did not provide the Vite executable. Run `npm ci` then `npm run build` in GitHub Actions or locally before deployment.
