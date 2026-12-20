# DHAKA TRAFFIC — V54 Turbo & District Navigation
Date: 20 December 2026. Cumulative update from V53.

## Changes
- Removed the visible radio toggle, next-track controls and radio status. Holding the Turbo button (or Shift) plays the five previously supplied Dhoom-style tracks only while the actual boost is active; normal music resumes when released, blocked, paused or exited. Settings still control music/volume. Media playback and seek behavior remain browser-dependent.
- Added a supported driver's cushion, pedestal and backrest in the original rickshaw model shared by the rotating garage/home model and road vehicle. Adjusted driver and passenger model height and CNG seat support.
- Increased the quality-scaled traffic target from 1.65 to 2.20 times the base (about 33%); increased spawn attempts and normal spawn frequency. Existing collision clearance and emergency rules retained. Actual active counts depend on safe spawn spaces.
- Simplified in-game minimap: player, destination, route and road geometry; removed traffic, landmark, pickup and other extraneous dots. An emergency charge point remains when battery is low. Home map displays only selected origin/destination and the connecting route, with the existing geographic basemap when available.
- Added deterministic trip endpoints on main roads, parallel connector roads (accessible through T/four-way junctions), and right spurs of four-way junctions. Route endpoint, painted bay, braking-based contact and progress share actual road-local coordinates. Challenge destinations remain on the main road. AI does not yet use every new spur.
- Added 22 district entries (some shared names between adjacent districts), including Farmgate Foot Over-Bridge, Ananda Cinema Hall, Lazz Pharma, Farmgate Police Box, Dhanmondi Police Station, Dhaka City College, Dhaka New Market, Eden Women College, Nilkhet Book Market, Bashundhara City, TCB Bhaban, Square Hospital, Karwan Bazar, University of Dhaka, Salimullah Muslim Hall and Bangladesh Medical University. Shyamoli district retained. Real names are referenced; the meshes and signboards are original procedural approximations, not photographs, official logos, measured building plans, or verified exact geospatial replicas. District facades appear along relevant route windows and can be omitted if overlapping.

## Verification
- 143 automated tests passed, 0 failed; four new tests cover music switching, multiple road endpoints and wrong-road rejection, district placement, seat geometry and density scaling.
- Production build passed (83 modules); build asset check and offline precache verification passed (21 entries).
- Attempted Chromium browser smoke test could not launch: Chromium executable was missing. Actual WebGL visuals, sound playback, mobile FPS, touch controls, APK build and live GitHub Pages deployment not verified. The road network is game-scale, not GPS-accurate Dhaka. No claim of exact real buildings or independently verified rights to redistributed user-supplied tracks.
- No APK is supplied. Android workflow remains optional; existing V53 and prior game features are preserved in the source.

## Deployment
Extract both V54 parts into the same directory, preserving file paths. Upload the contents to your existing GitHub repository root, not the ZIPs. Both workflows may coexist. Wait for final GitHub Pages workflow success; refresh online to update service-worker cache. You can skip separate older version deployments.
