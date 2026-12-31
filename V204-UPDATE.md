# DHAKA CITY RIDER (DCR) — V204
## Steering sensitivity and smoothness refinement
Cumulative overlay for an existing V202 or V203 repository. Extract at the
repository root and replace all matching files; preserve files not in the ZIP.
Upload/commit the whole patch together. No new repository or reinstall required.
V203 features are included; V203-UPDATE.md is the historical feature summary.
The approved icons, PWA identity, package ID, and save key are unchanged.

- One balanced steering response; no presets or additional selection screen.
- Slightly quicker input build-up for all four driving tiers.
- A 100ms tap has 10–30% more modeled yaw response in representative tests at
  1–10 m/s; full-lock sensitivity at 10 m/s and above remains unchanged.
- Low-speed full-lock turning radius is slightly tighter.
- Reversing the steer direction releases the old command and builds the new
  direction progressively through neutral. Release remains prompt.
- Steering state is integrated analytically across frame lengths, including
  direction changes. No new render assets, physics loops or per-frame scene work.
- New targeted steering tests supplement the existing regression suite.

This is a source patch, not a prebuilt native APK. Real-device gameplay feel and
frame pacing still need confirmation on the user's phones.
