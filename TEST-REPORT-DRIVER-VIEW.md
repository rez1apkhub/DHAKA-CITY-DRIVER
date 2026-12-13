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

## Street realism update
- Human models: proportioned torso/head, facial features, clothing layers, articulated arms and legs.
- Pedestrians: arm/leg swing and body bob animation while crossing.
- Buildings/shops: ground-floor shop fronts with glass display bays, rolling shutters, concrete frames, fascia, awnings, shelves, goods and shop lighting.
- Trees: faceted irregular foliage clusters instead of uniform smooth spheres.
- Visual implementation is procedural Three.js geometry; no claim of photorealistic scanned assets.
