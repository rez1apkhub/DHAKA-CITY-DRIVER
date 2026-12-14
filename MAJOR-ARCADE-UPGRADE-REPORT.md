# DHAKA TRAFFIC — Major Arcade Upgrade

## Implemented in this source update

- Added ACES filmic tone mapping, sRGB output and quality-gated soft shadow mapping to move away from the flat, over-saturated look.
- Tuned daylight, hemisphere fill, fog and facade material response for more grounded contrast.
- Tuned the rickshaw body/roof material response to reduce the toy-like blue plastic appearance.
- Added an arcade driving layer: clean near-miss detection, score awards, combo chain, best-combo tracking and a live HUD strip.
- Added a cash bonus at trip completion based on arcade score. Near misses are only awarded for close passes without a collision.
- Existing missions, route, driver camera, cockpit, city, audio, police mode and controls are retained.

## Honest limitations

This remains a Three.js procedural game using generated geometry and canvas textures. It is not photorealistic and does not yet use scanned human/building/vehicle assets, motion-captured animation, a physically simulated rickshaw, or a full real-world Dhaka 3D map. Those require a separate asset-production and gameplay engineering phase.

## Validation

- `node --check` passed for all JavaScript source and Vite config files.
- JSON files parsed successfully.
- ZIP integrity checked after packaging.
- Vite production build was not verified because dependency installation did not finish in the available execution window (`vite` was not available locally). GitHub Actions must confirm the production build before deployment.
