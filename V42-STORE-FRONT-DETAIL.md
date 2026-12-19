# DHAKA TRAFFIC V42 — Realistic Shyamoli visual upgrade

Cumulative source based on deployed V41. No change to gameplay mechanics, existing route selection, vehicle ownership, passenger system, charging or fines.

## Changes
- The 38 named Shyamoli locations are retained. Over 15 shop-type-specific locally generated display textures show sweets, medicine packages, groceries, clothes, electronics, spectacles, furniture, restaurant tables, cinema posters, bank/ticket/parcel counters and landmark lobbies.
- Physical glazing, mullions, metal door handles, recessed steps, canopies, soffits, valances and shop displays (sweets cases, medicine shelves, screens and merchandise) add depth to the 3D street.
- Individual sign colors and bilingual sign text; facade textures show masonry, layered glazing, reflections, floor strips and air conditioning. Glass-fronted office/mall/tower, university piers and hospital covered entrance/ramp are distinct rather than plain blocks.
- ATM booths have a machine with display, keypad, cash slot, glass enclosure and security guard. Park has textured-looking lawns, path tiling, planters, flowering plants, benches and varied tree foliage. Footbridge has a covered roof and support trusses, with retained stairs and road clearance.
- Day/night emissive window interiors. Reused textures, batched opaque static boxes and foliage, retained quality-based visibility and no added remote resources.

## Verification
92 automated tests pass, including actual Three.js scene construction with mocked Canvas, entrance/frontage dimensions, bridge clearance, caching, lighting, signs, ATM security guards and existing V41 functionality. Production build and build asset verification performed. Actual visual WebGL preview, frame rate and physical Android device verification unavailable in this environment.

The assets are original procedural models and textures, not verified photographs of real storefronts or official trademark logos. They are more detailed game scenery, not a literal street survey or photorealistic reproduction.

## Deployment
Extract both archive parts to one folder, upload and overwrite in the same existing GitHub repository, including both workflows. Android versionCode 42, versionName 1.0-rc42. Service worker cache updated. No APK build attempted here.
