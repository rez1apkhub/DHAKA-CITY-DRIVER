# V48 — Radio, Turbo & Driving HUD
Cumulative V47 source (including V46). Extract and upload both Parts to the same repository root.

- The prior exciting original Night Drive music is default in menu and gameplay. Dhoom's five user-supplied tracks remain separately available through the in-drive RADIO control. It starts off. Radio ON replaces the background track rather than mixing two songs; OFF restores prior soundtrack. Next track is visible while radio is on; playlist auto-advances and loops. Leaving the driving session closes radio. The existing master sound preference and volume still apply. Original soundtrack toggle and local custom file support are retained in Settings.
- Hold the light-orange TURBO button above ACCEL (or Shift on keyboard). Turbo drives forward even without holding ACCEL. Arcade tuning: +35% maximum speed, +50% acceleration, 2.6x energy consumption at equal speed (actual consumption varies with speed, vehicle/load and battery upgrades). With 70 km/h base the nominal boosted cap is 94.5 km/h; 85 km/h fully upgraded rickshaw becomes 114.75 km/h, subject to condition and gameplay limits. Turbo only works with >10% charge, in a live driving state, forward/nonnegative speed, no braking or reverse request, not on rough shortcut sections. Release returns to normal limit with gradual deceleration. Brake overrides Turbo. Existing pickup/charging restrictions remain.
- Red brake, yellow reverse, green accelerator, light-orange Turbo with active/available status. Default layout right-hand drive controls; existing mirrored setting is respected.
- Chase and far camera have enlarged left-side speed and charge instruments with battery meter, low battery warning and boosted speed highlight. Driver view continues to use its existing cockpit instruments.
- New V48 cache and Android release number.

## Testing
110 automated tests passed, including the actual DriveGame update step (mock DOM and renderer) for Turbo acceleration and consumption, brake precedence, low charge lockout and camera HUD visibility, plus audio playlist mode and regression tests. Production web build and asset checks passed. Both ZIPs verified. Browser executable is unavailable; live WebGL layout, device touch feel, audible playback and mobile/Android performance were not personally verified. Browser autoplay may need a tap. User-provided Dhoom audio remains subject to the user's public-distribution rights verification; file names alone do not establish permission.

This is a focused controls and audio update, not the previously discussed wider graphics overhaul.
