# DHAKA CITY DRIVER — V194 | Vehicle Customization & Decoration Studio

## Deploy
This is a cumulative source patch based on V193, retaining the previous V186–V193 changes. Extract at the existing repository root, overwrite matching files, commit and deploy once. Do not remove the unchanged project files or assets. V193 need not be deployed separately. PWA title, cache revision and Android version are V194.

## Fixed customization
- The earlier CNG and private-car showroom model used an empty apply function; driving models did not apply the saved customization. Both now use the same personal-material customization path.
- Clone only the player's paint, canopy, upholstery, trim, and wheel-rim materials; preserve the ordinary AI vehicle shared materials. The CNG player artwork has a transparent rather than baked green background, so the selected body paint shows through its original decorative lettering.
- A true factory reset is available for each applicable visual category. Garage selections are applied immediately to the rotating preview and used when starting a new ride.
- Save independent equipped customization for the electric-rickshaw family, CNG, and each purchased private car. Cosmetic purchase ownership remains shared across compatible vehicles: once purchased, switching or re-equipping is free. Legacy active-CNG global paint and saved options are migrated once. Keep old purchases, wallet, fleet, upgrades, rides and save key. The old repeated reset of a blue/orange combination has been removed. Fleet card tint reflects each car's selected paint.

## Studio
Eight compact garage tabs: Paint, Seats, Canopy, Finish, Trim, Rims, Graphics, Decor. 16 selectable body colours plus factory paint; expanded seat and canopy swatches for three-wheelers; gloss, matte, metallic and satin finishes; bright silver/gold/black/bronze trim; chrome/black/gold/pearl rims; twin sport stripes, red-and-green stripes, folk diamonds and golden pinstripe. Existing accessories retained and compatible CNG options implemented. Added LED side skirt, amber roof markers, rear reflector strip and decorative bumper guard. Private cars show only applicable categories, not unimplemented interior/canopy options. LED effects use emissive materials, not new dynamic lights. All geometry and textures are original procedural assets.

## Performance and verification
Cosmetic meshes are added only to the selected player's model, created lazily and reused; no extra traffic actors or render passes. Existing economy and driving physics are unchanged. Six V194 targeted tests passed, including legacy save migration, actual CNG paint/seat/canopy/rims material changes and AI isolation, garage preview, toggle/reuse, each private car's independent save, and an actual CNG DriveGame initialization and movement test. Real device GPU performance and rendered appearance have not been visually verified on the user's handset; mobile playtesting remains necessary.
