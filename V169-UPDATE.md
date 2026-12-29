# DHAKA CITY DRIVER — V169

All-district crowd and roadside bazaar patch. Apply over the deployed V168 (Display-Aware Auto Clarity), or a repository containing all earlier cumulative updates. This is a source patch, not a standalone full source backup or APK.

## Changes
- Supplemental walking pedestrians on both sidewalks of the main, parallel and local roads. Prioritize the player's current road and use fixed world-cell identities during streaming.
- District-specific original street stalls: tea, groceries, fruit, food, pharmacy, clothes, vegetables and bakery. Bangla/English signs use shared textures. Site fitting rejects road, sidewalk, junction and occupied static footprints; stalls enter the existing pedestrian obstacle grid.
- Shared crowd flow reservations, obstacle avoidance and nearby pedestrian contact integration. Existing passenger pickup/drop-off and traffic/economy/flyover behavior are retained.
- Device-adaptive bounded supplemental pools: compact mobile 66 pedestrians / 42 stalls, balanced mobile 90 / 56, stronger mobile 120 / 70; desktop 162 / 90. These are caps, not guarantees for visible camera counts. Up to 18 additional instanced draw batches, shared mesh resources, staggered distant walking updates, and reduced range of costly legacy articulated crowds. V168 Auto Clarity remains intact.
- Corrected bypass sidewalk positions for the widened road. Updated title, cache and Android version metadata.

## Deploy
Extract into the existing repository root, replacing matching files and adding new files. Commit and deploy using the existing workflow. Allow the new service worker to activate (close and reopen old tabs if needed). No save reset or graphics-setting change is required.

## Test status
Targeted scene and logic tests cover all 25 selectable starts, both sides of the active road, obstacle-aware stall fitting, bounded pools and pedestrian contact integration. In a simulated balanced mobile render-scale scene, all 25 locations had 74–87 active supplemental walkers and 56 supplemental stalls across the nearby streamed area. These are scene object counts, not onscreen counts or a measured phone FPS. Actual WebGL/thermal performance and visual quality still require a device test, particularly on low-end phones and long sessions.

Final verification: 466/466 automated tests passed; Vite production build, asset verification, offline precache (18 entries) and branding/icon checks passed.
