# DHAKA TRAFFIC V53 — cumulative release candidate
Date: 19 December 2026.

## This release
- Pickup and drop-off now use swept road-local zone contact and vehicle footprint. Pickup remains restricted to the safe curb, forward heading and battery above 10%. Brake/slow-stop gates still protect drop-off; fare and safe-driving tip settle once after exit animation.
- Charging pads accept easier body overlap at low speed. Navigation retains a red ride destination while displaying a separate green charging target and route at reserve charge. Station selection keeps a bay within six metres rather than skipping a full station interval. Interrupted charging refunds unused prepaid credit on managed exit, saves delivered charge and does not count the refund as fare earnings. Charging HUD shows remaining time.
- Navigation caches projected route points and uses the actual marked bay as endpoint. Connector links support paths from inside a junction/shortcut. Removed discarded gantries from world marker registry. Map remains a synthetic road network, not surveyed Dhaka GPS geography.
- Keyboard and touch actions now allow independent simultaneous holds; pointer release does not cancel a key still held. Repeat camera/pause toggles are suppressed. Battery/condition are saved when page becomes hidden.
- Production build generates an offline asset manifest; service worker precaches app shell, bundled scripts/styles, icons, and all six audio files. Scoped cache cleanup avoids other projects; byte range playback supported. Offline works only after successful online installation, subject to browser cache/storage limits.
- Android version 53 and artifact name updated. All prior cumulative V49 traffic response, V50 physics and rendering, V51 vehicles/cockpits and V52 city/atmosphere updates are included. Earlier radio, turbo, career, emergency, Shyamoli and other features remain.

## Verification
- 139 automated tests passed, 0 failed (including simulated service worker, actual DriveGame with mocked DOM/canvas/renderer, marker geometry, control latching, navigation, charging and refund).
- Vite production build passed, 81 modules transformed.
- Build asset verification passed; 21 offline entries verified, including app shell alias.
- Browser/WebGL rendering, visual fidelity, actual frame rates, real PWA installation/offline behavior, actual Android APK and live GitHub deployment not tested here. Tests use synthetic/mocked inputs.
- Visuals are original stylized procedural assets, not photorealistic scans, verified exact storefront/logo reproductions, or a clone of another game. Vehicle dashboards resemble the reference concept, not a pixel-exact recreation. Full geographic accuracy, realistic human models, and long-session/device performance require further testing. Speech/audio startup depends on browser user-gesture policies; supplied radio tracks' redistribution rights are not independently verified. Unexpected process termination may prevent refund callback from running.
- This is a release candidate, not a claim of bug-free or production-certified software.

## Deployment
Extract both V53 ZIPs into the SAME folder, preserving paths. Upload their contents (not the ZIPs or containing folders) to the existing repository root. Keep both .github/workflows/deploy.yml and android.yml. Prefer a single commit containing all files; if using web upload in two commits, wait for the final commit's Pages workflow to succeed. In Settings > Pages, use GitHub Actions. You can skip V49–52 uploads. Android APK is optional: run Build Android RC APK manually and download the debug artifact if successful; no release signing is configured. After deployment, refresh online so V53 can install its cache.
