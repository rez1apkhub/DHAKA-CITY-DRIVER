# DHAKA CITY DRIVER — V196
Continuous City, Smooth Steering & Riverfront Update

## Changes
- Progressive steering attack and high-speed output damping reduce abrupt tap turns; full low-speed steering authority remains available.
- Wider separation between the local west corridor and arterial road; redundant optional diagonals reduced. Shared route, map and road geometry follow the same layout.
- Deterministic background building blocks and lightweight proxy versions of distant foreground buildings fill the urban skyline before detailed chunks become active. Eight detailed chunks are retained, with their window centered around the player. The backdrop uses bounded instanced batches, not individual expensive building objects.
- Added designed river/canal inlets and protected embankments at terminal east-side branch junctions. These are fictional game-world inlets, not geographic reproductions; existing legal road bounds remain intact.
- Added more opportunities for hospitals and universities, distinct institutional entrances and signage, market displays and pedestrian clothing/body/face refinements without increasing head triangle counts.
- Junction road surfaces use the same road material as the main carriageway, rather than a separate dark material.
- Heavily damaged vehicles have forward limp mode and a turbo cutoff below 15% condition so players can still seek repair.
- V195 feature changes and earlier cumulative updates retained. No save reset or orientation change.

## Verification
- Production Vite build passed.
- Build asset verification, precache and branding checks passed.
- 543 automated tests passed, including 5 V196 tests covering deterministic density, road bounds/river exclusions, topology, steering and actual instanced scene geometry lifecycle.
- Physical phone FPS, visual quality and play-session stability still require device testing. Procedural pedestrian improvements are stylized, not new photorealistic character assets.

## Deployment
Extract this cumulative source patch at the root of the existing DHAKA CITY DRIVER repository, overwrite matching files, commit/push and deploy once. This patch is cumulative through V195 and V196; it is not a standalone full repository. Preserve the existing files not listed in the ZIP and take a repository backup before applying. After successful deployment, reopen/refresh the PWA and confirm V196.

Suggested test: drive repeated short steering taps and full turns, compare roads/junctions in day and night, check each side-road terminus, drive continuously across several building-stream boundaries, check hospitals/markets and profile Nubia A76 and Itel Power 70.
