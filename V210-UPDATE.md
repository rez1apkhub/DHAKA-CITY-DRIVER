# DHAKA CITY RIDER — V210
Traditional Dhaka CNG visual rebuild, cumulative on top of V203–V209.

- Replaces the CNG's electric-auto-like box body with an original green traditional CNG shell inspired by the approved DCR icon: rounded front apron, black curved canvas roof and rear, sloped windshield with wiper, wide twin headlamps, central diamond badge, exposed front wheel, curved fenders, chrome side safety lattice, mirrors and rear engine vents.
- Home, Garage, player vehicle and AI traffic use the same traditional silhouette; distance LOD has reduced geometry and compact paint batching. Shared procedural geometry and textures, no external asset downloads.
- Keeps the three wheel anchors, overall physics dimensions, driving logic, seats and save format. Existing purchased body/roof/seat/rim colors, finishes and accessories remain supported; some CNG decorations are relocated into the cabin or onto side panels to preserve the traditional silhouette. Electric rickshaw and car visuals are not redesigned.
- Existing approved DCR app icon stays unchanged.
- Deployment: extract at repository root and upload/replace the included files, keeping paths and other repository files intact. Includes earlier cumulative V203–V209 changes for the V202 baseline. No dependencies added.
- Geometry preview inspected in an offline renderer (simplified materials); actual device/WebGL visual performance still needs gameplay testing. Verify the CNG in home, garage, driving and far traffic, especially on low-end devices, before archiving as a stable backup.
