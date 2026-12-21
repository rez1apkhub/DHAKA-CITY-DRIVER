# V73–V75 cumulative update
Base: V72 driver pose repair; package can be overlaid on V63 or later cumulative installations.
- V73: Welcome-page Game Rules / খেলার নিয়ম, independent Bengali and English tabs, seven topics covering controls, pickups, drop-off, safety, charging, driver energy and career.
- V74: Desktop-only higher-resolution asphalt, facade, storefront, licence plate, sign and selected upholstery textures, more fine road aggregate, window highlighting, mipmap and hardware-bounded texture filtering. Smoother round character surfaces and AI vehicle wheels. Original procedural graphics, not scanned or photographic models.
- V75: Desktop antialiasing, quality-based supersampling even on DPR1, adaptive rendering pixel budget, single drawing-buffer resize, 30/60/90/120 FPS caps, optional measured FPS and internal canvas resolution indicator, batching of repeated wheels without losing wheel animation or collision data. Mobile retains original texture dimensions to limit memory use. Existing default 60 FPS remains; 90/120 are selectable caps, not promised throughput.
- PWA cache v75 and Android version metadata updated. No audio/assets re-upload needed if the V63+ installation is complete.

## Validation
203 automated tests passed (rules, resolution calculations, frame meter, batching and all previous regression tests). Vite production build and offline precache verification passed. Real WebGL/GPU visual and frame-rate benchmark unavailable: installed Chromium launcher points at a missing executable. No Android install or GitHub Pages remote deployment performed. Graphics remain stylized procedural; texture and mesh detail increases cannot guarantee FPS improvement on all GPUs, especially at Ultra. If lag persists, use Medium/60 FPS and enable the FPS indicator.
