# DHAKA CITY DRIVER — V171: Smooth Steering

**Deployment base: V170.** This focused source patch corrects the sudden turn on a brief Left/Right press. No other feature redesign, graphics setting, economy change, or save reset is included.

## Steering correction

- Digital Left/Right input progressively builds steering effort rather than approaching full effort almost immediately.
- A soft nonlinear response provides tiny corrections from quick taps, growing into the full turn during a sustained press. Full effort takes approximately 0.34–0.42 seconds at low speed depending on the vehicle; slightly longer at higher speeds.
- High-speed yaw is bounded more gently while low-speed full steering is retained. Reverse direction, existing steering upgrades and grip calculations are preserved.
- Switching direction goes through neutral. Releasing either button quickly returns steering effort to zero, retaining the heading the player actually steered to. Pause clears held input and steering state.
- Steering effort is integrated over each simulation timestep, with no new graphics workload, texture or draw call. This applies to rickshaw, premium rickshaw, CNG and private car controls.

## Deploy and device acceptance

Extract into the V170 repository root, overwrite the listed files and add the new files. Use the normal deployment workflow once. If V170 is not yet applied, apply it before this patch. The service worker cache is now v171. Keep existing game data and settings.

Test a quick tap, a half-second hold, multiple alternate taps, and button release around low-speed road junctions, then at normal/turbo speed and on flyovers. Confirm smooth small corrections without sacrificing the ability to take a full corner. Verify that no turn continues after pausing and resuming. Try the CNG and private car too.

## Verification

The six V171 automated tests include the actual DriveGame touch-input path, release and pause, low- and high-speed tap calculations, left/right symmetry, time subdivision, sustained turning authority and reverse steering. In a fixed-speed simulation at 10.8 km/h, a 100 ms rickshaw tap plus release changes heading by approximately 1.3° instead of 15.6° under the old response. This is a numerical test, not a real-phone measurement. Actual driving feel and FPS on physical devices still require acceptance testing.

Final checks: 483/483 automated tests passed (including 6 new V171 tests); production Vite build, asset verification, offline precache verification (18 entries), and branding/offline icons passed.
