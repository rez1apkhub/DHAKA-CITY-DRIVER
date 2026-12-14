# DHAKA TRAFFIC — Living Dhaka Sidewalk Update

## Changes
- Added two procedurally generated sidewalk pedestrians to each streamed city chunk (16 pedestrians across the active 8-chunk world).
- Added subtle articulated walking cycles (arms/legs/torso) and gentle pacing along the sidewalk.
- Pedestrians stay on the sidewalks, rather than being added to the drivable lanes; existing road-crossing pedestrian AI remains unchanged.
- Preserved existing Driver View camera fix, traffic, missions, shops, kiosks, weather, map, and deployment workflow.

## Validation
- `node --check` passed for every JavaScript file under `src/`.
- `package.json` and `public/manifest.webmanifest` JSON validation passed.
- ZIP archive integrity checked after packaging.
- Vite production build was not run: `npm ci --no-audit --no-fund` exceeded the available execution time, so dependencies were not available.

## Notes
This is a procedural 3D sidewalk-life enhancement, not photorealistic scanned human assets. Please verify the production build in GitHub Actions after uploading.
