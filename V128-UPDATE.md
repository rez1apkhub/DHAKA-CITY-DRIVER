# DCD V128 – Mobile portrait-only mode

- The PWA manifest requests portrait-primary; Android's MainActivity requests portrait orientation.
- Removed the ROTATE button from the driving HUD. The narrow portrait HUD uses the freed space for a wider Pause button while preserving the existing thumb controls.
- Ordinary browser tabs do not guarantee orientation locking. A mobile browser that becomes landscape displays an upright-phone notice, releases held controls, pauses the active ride, blocks interaction, and suspends the scene's simulation/rendering. After returning to portrait, explicitly Resume the ride. Previously paused rides remain paused.
- Standalone/fullscreen mobile clients request a portrait lock only when supported. Unsupported or denied requests are handled without forcing fullscreen.
- Desktop browser play and keyboard controls remain available; the installed PWA and Android wrapper request portrait. Existing game identity and saved progress remain unchanged.
- Includes all prior V120–V127 cumulative changes (performance work and synchronized traffic signal countdown). 

## Deployment and verification
Overlay the ZIP's files onto the existing project root and use the usual deployment workflow. Rebuild/redeploy the web app; rebuild the Android wrapper if used. Already-installed PWAs can take time to refresh manifest orientation metadata. The runtime guard still works after new scripts load.
Check portrait and landscape rotation from both menu and active ride on mobile, verify the held accelerator releases and the game requires Resume, verify mobile install and existing saved progress, and verify desktop driving remains usable. Native Android and physical-device browser rotation have not been tested in this environment.

## Automated verification
- 364 automated tests passed; 0 failed.
- Production Vite build succeeded.
- Build asset verification, offline precache (18 entries), branding and icons passed.
