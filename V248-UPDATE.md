# DHAKA CITY RIDER V248 — Regular music level refinement

Cumulative changed-files patch for V243 or later, including all prior V244–V247 improvements. Extract into the existing repository root and replace matching files. No new or modified music assets.

- Original regular background music receives an additional 0.80 gain multiplier (20% lower signal level than V247, about -1.94 dB).
- Existing separate Turbo music gain, volume preference, user-selected local music, horn, engine sound, street ambience and notification effects remain unchanged.
- Existing call/siren ducking, audio mute and transitions into/out of Turbo continue to apply.
- Only release metadata and audio gain logic/tests changed relative to V247. No steering, physics, economy, or city design change.
- Automated checks verify the gain values and transitions. Actual perceived loudness on a phone still requires playback testing.
