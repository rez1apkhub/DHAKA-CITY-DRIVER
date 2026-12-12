# DHAKA TRAFFIC GAME

Unity 2022.3 LTS (2022.3.50f1) · Android · 3D Dhaka open-world simulation (Rickshaw Driver + Traffic Police careers).

## Status (honest)
Only **Phase 1 foundation** exists: project structure, app icon, Splash → Main Menu → Career Selection, Bangla/English switch, save system (JSON + backup), Android settings, CI workflow.
**Not built yet:** all gameplay (rickshaw driving, passengers, police signals, AI traffic, Dhaka map, weather, audio, garage, missions…), 3D models/animations, Bangla font asset.
**Not verified:** this project has NOT been opened in Unity and no APK has been built.

## Open
1. Unity Hub → Add → select this folder (install 2022.3.50f1 + Android Build Support).
2. On first open, `Dhaka` menu runs automatically: applies app icon + Android settings. If scenes are missing run **Dhaka → Generate Phase 1 Scenes**.
3. File → Build Settings → Android → Build.

## App icon
`Assets/Art/Icons/AppIcon.png` (1024², legacy + round), `AppIcon_Foreground/Background.png` (432², adaptive). Applied by `Assets/Editor/ProjectBootstrap.cs`.

## GitHub
`git init && git add . && git commit -m "init" && git remote add origin <url> && git push -u origin main`
CI (`.github/workflows/android-build.yml`) needs repo secrets `UNITY_LICENSE`, `UNITY_EMAIL`, `UNITY_PASSWORD` (never commit them).

## Known issues
- Bangla text needs a Bangla-capable TextMeshPro font asset (e.g. Noto Sans Bengali, OFL) + shaping support; default font will not render it correctly.
- Package ID `com.dhakatraffic.game` is a placeholder; change if needed.
