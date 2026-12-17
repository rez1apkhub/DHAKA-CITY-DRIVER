# V39 release candidate source

Web build remains unverified locally: Vite is not installed. 80 existing Node logic tests passed. Android is a WebView wrapper of the same Vite build, not Unity or a native 3D engine. No APK has been built or tested here.

Upload both ZIP contents into the same repository root. Wait for Pages deployment to succeed. In GitHub Actions choose Build Android RC APK, Run workflow, main. After success download the DHAKA-TRAFFIC-V39-debug-apk artifact and extract app-debug.apk. Debug signing is for testing, not store release. Android and browser saves are separate; existing browser storage key is unchanged. Android assets are bundled; external map tiles and speech availability may require connectivity or device support.

Release acceptance: verify boot, both careers, pickup and drop-off, battery depletion/recharge, collision/debt, police emergency, audio, all camera and control layouts, pause/resume, save/reload, offline restart, Android installation and frame rate on actual devices. Do not mark final until passed. Shared open world, full realistic graphics, dynamic road events and Unity migration remain incomplete.
