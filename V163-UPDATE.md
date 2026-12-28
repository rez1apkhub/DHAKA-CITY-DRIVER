# DHAKA CITY DRIVER — V161–V163 | Road Expansion, CNG Control & District Variety

## Deploy once
This cumulative source patch requires the working **V160** repository. Extract at the repository root and replace matching files (retain the relative paths). Keep a copy of the deployed source and player save first. This ZIP is not a standalone game or an APK. All three stages are included; deploy only once. Existing V160 economy rules, AI fleet, garage, saved data format and game branding are retained.

### V161: road expansion
All measurements are synthetic game metres, not real-world road measurements.

| Element | V160 | V163 |
| --- | ---: | ---: |
| Main road | 20 m | 22 m |
| Each flyover deck | 7.4 m | 9 m |
| Roundabout outer diameter | 19 m | 25 m |
| Parallel road | 8 m | 10.4 m |
| Local road | 7.6 m | 10.2 m |
| Cross-road junction | 12 m | 15 m |
| Shortcut connector | 6.2 m | 8.4 m |
| Diagonal straight section | 5.9 m | 7.6 m |

Road meshes, surface collision, turning aprons, sidewalk exclusions, traffic lanes, flyover lane clearance, signal positions, overbridge supports, curb furniture and minimap use the revised widths. The three existing flyovers are preserved. Road curvature varies smoothly across the procedural city; no discontinuous scene jumps are introduced.

### V162: CNG control
Normal open-road speed rating is retained. The new CNG-only contextual cap applies around bends, turns, approaches and tight routes, with progressive engine braking and improved steering response and brakes. Typical limits: local road about 35 km/h, parallel road about 38 km/h, flyover about 50 km/h, roundabout about 18 km/h (all can be lower with steering, conditions, or the existing controls). Manual steering remains in control, including reverse. The other vehicle classes keep their existing speed profiles; the common roundabout cap is revised for the wider circle.

### V163: district-based starting areas
All 25 selectable Dhaka places now have individually authored, stable starting coordinates with different distance to junctions, upcoming curvature, and roadside mixes. Free Ride and roadside passenger mode start on the district's designated main, parallel or residential/local road; fixed trips and challenges begin on a through lane at the selected origin. The initial camera, streamed world, traffic, landmark and navigation geometry use the same spawn. City types include residential, modern, commercial, market, civic, transit, mixed and heritage. Existing reusable templates and skyline height variation provide distinct city scenes without increasing the active lot budget.

Examples: Mohammadpur starts on a residential local road; Mirpur 10 on a transit parallel road; Gulshan 1 on a modern avenue; Karwan Bazar on a market parallel road; Motijheel on a commercial avenue. Layouts are fictional Dhaka-inspired procedural geometry, not an accurate real geographic street network. Existing trip distances, fare, mission and destination logic are retained; destination markers are still computed relative to trip origin.

### Verification
- 443/443 Node tests passed, including both layers of all three flyovers, new widths, AI roundabout routes, all 25 legal selectable spawns, distinct profiles, actual Three.js scene construction at nonzero locations (mock DOM), and CNG context braking in the game simulation.
- Vite production build passed. Build asset, offline precache and branding checks passed.
- Actual mobile WebGL rendering, touch feel, FPS, prolonged play and physical device testing remain to be verified by the player. No claim of measured mobile FPS improvement.

### Suggested validation after deployment
1. Confirm the page title V163 and refresh/reopen the installed PWA to pick up the new cache.
2. Start separately in Shyamoli, Mohammadpur, Mirpur 10, Gulshan 1, Karwan Bazar and Motijheel; compare initial roads and buildings.
3. Drive CNG through the wider roundabout, both directions of a flyover, side streets, and narrow connectors. Verify smooth manual turning and no clipping at the curb.
4. Complete a local passenger ride, confirm pickup and drop-off, charging and food stop interaction, and ensure V160 fleet data and economy remained intact.
5. Run 20–30 minutes on the usual mobile device and check scene clarity, traffic motion and sustained performance.
