# DHAKA CITY DRIVER V101 — Mobile clarity & timing
Source patch overlays V100 (included in the next V104 cumulative release). Keep existing repository files and player save data.

## Changes
- Mobile DPR caps raised (medium 1.75, high 2, ultra 2.35), adaptive scale floor 0.76, capped to 3 million drawing-buffer pixels and device texture size. Desktop resolution policy unchanged. Anti-aliasing enabled for non-low quality on mobile; may raise GPU load. Selected sign textures have limited resolution increase; no global HD texture doubling.
- Driver view retains 3D physical dashboard and hands, with proportional mobile cockpit sizing and un-tonemapped digital texture, plus independent HTML speed/battery readouts that remain sharp even under reduced WebGL scale. The minimap backing canvas is 300×300 on mobile, retaining 150 logical drawing units.
- Mobile-only responsive HUD, compact portrait action grid, safer energy label layout and repositioned service notices. Landscape has compact instruments and controls. Existing desktop HUD stays unchanged.
- Mobile frame elapsed time retains up to 250 ms instead of 120 ms, divided into maximum 1/30-second collision simulation substeps. Long stalls/background gaps still discard excess elapsed time to avoid teleporting and overload. Top speed, steering, battery/energy, condition and fare rules remain unchanged. In the reported screenshot 15% condition gives a 53.25% speed factor, so compare equal vehicle condition and energy on PC vs mobile.
- Rotate button beside camera/pause group on mobile: requests orientation lock (fullscreen when needed), toggles based on actual viewport, releases held controls. Browser may prevent screen-orientation lock; fallback explicitly asks player to enable system auto-rotate and physically rotate. The PWA retains normal system orientation at launch (portrait when held upright; no forced portrait lock on unsupported browsers). No reset of ride on layout resize.
- Release version and PWA cache updated; save key and app identity unchanged.

## Validation
Targeted tests cover bounded resolution and desktop equality, elapsed-time conservation from 5–90 FPS with bounded substeps, proportional cockpit layout, rotate API success and fallback. Automated source/build validation does not establish measured mobile FPS, actual orientation-lock support, pixel-perfect layout or real-device rendering. Native APK not compiled locally.

Results: 296 passed, 0 failed. Production build (107 modules), 18 offline precache entries, app identity and icons verified.
