# DHAKA CITY RIDER — V235 CLEAR GLASS CONTROLS

Cumulative source patch from V216, including all V221–V234 changes. Extract to the existing repository root and replace matching files; retain unchanged files and folders. No reset of user progress is needed.

- Portrait driving controls have larger real button rectangles, with five primary buttons fit to the available safe width. Normal target height is 64–110 CSS px depending on viewport size, or about 79 px at 360 × 760, compared with about 60 px previously. Compact/large preferences remain supported. The controls sit 28 CSS px above the bottom safe area.
- Neutral and action-specific tints use low-alpha clear gradients (22–42% background opacity), light rims, opaque white glyphs and dark legibility shadows. Pressed controls highlight without translating or shrinking the touch target.
- Larger portrait labels and arrows, wider indicator/horn targets, and adaptive landscape layout. Repair/charge/food service actions retain their own area above the portrait pedal group (mirrored layout supported).
- CSS changes only to driving-control appearance and layout: V233 steering, progress-based difficulty and V234 mechanic animation remain unchanged.
- Tests: 641/641 passed, including responsive geometry calculations, CSS declaration checks and all prior regression tests. Production Vite build, offline cache and branding verification passed. A physical phone/browser visual test was not available; the transparent appearance and exact size should be confirmed on the actual device.
