# V62 — City rendering optimization

Based on V61. Cached static metro station transforms, skipped dry-weather puddle work, cached wet puddle placement by road cell, reused visual signal pole data and updated static transforms and lamp colors only on change. NPC traffic, physics, audio and cockpit retained. No new dashboard or city assets.

Validation: all src JavaScript syntax checks passed; 101 of 112 Node tests passed, 11 failed with missing dependencies. Production build blocked by missing Vite. No browser/device FPS measurement or deployment.

## V63 release candidate
Dashboard readout clamps invalid values, adds a metallic display surround and electric drive label; reverse gear indication responds at standstill. Cache, HTML and Android build identifiers updated to V63. No new 3D assets. Both ZIPs are required; extract into a clean directory preserving paths (including .github), then replace old repository source. Run npm ci, npm test, npm run build, node scripts/verify-build.mjs before deployment. Device FPS, visual fidelity and audio licensing remain unverified.
