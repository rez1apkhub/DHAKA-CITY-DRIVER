DHAKA TRAFFIC — Driver View update

Implemented:
- Added a first-person Driver View camera at the driver's eye position.
- Driver View follows vehicle steering/yaw and looks forward along the road.
- Camera button cycle is now Chase → Far → Side → Driver → Chase.
- Added Driver View (first person) to Settings > Driving camera.
- Increased service-worker cache version to dhaka-traffic-v6-driver-view.

Validation:
- Node.js syntax check: PASS for all 20 JavaScript files.
- package.json / package-lock.json / manifest JSON: PASS.
- ZIP archive integrity: checked after packaging.
- Vite production build: NOT VERIFIED because dependency installation did not complete in this environment. GitHub Actions should perform the production build on deployment.
