# V77 — connecting-road turn clearance

Fixes tight corners reported after V76. Junction mouths have 4.5 m tapered asphalt extensions; narrow alleys have 3 m extensions. Main, parallel and alternating local road mouths use the same corner cross-sections for rendered asphalt, collision and pavement exclusion. Straight roads retain their existing collision rules. Signal poles move farther from the turning path, remain on the sidewalk, and real signal collisions still incur the existing fine. Median openings are enlarged and aligned at junctions and alleys. Pavement details and pedestrian placement avoid the enlarged approaches. Removed the redundant rectangular sidewalk slowdown. Holding steering at high speed near a connector gradually reduces speed to a maneuvering range; steering remains manual with unchanged straight-road top speed and reverse controls.

Tests: actual swept center-path physics along curved approaches, forward and reverse, left/right and both travel directions, shortcut and parallel road approaches; road mesh, pavement and signal positioning; speed assist and retained collision. These tests do not constitute interactive device or GPU gameplay testing.

Cumulative patch for the existing V63+ repository, carrying V75 and V76 changes and retaining all unchanged assets. No separate intermediate deployment is needed.
