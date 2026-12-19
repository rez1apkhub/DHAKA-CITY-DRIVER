# V47 — Dhoom soundtrack
Cumulative V46 release, all five user-supplied MP3s incorporated. Install both archive parts at repository root. The source files remain unchanged in the user's uploaded originals.

## Music
Tracks play in order, then repeat the playlist. Settings: next track, restart Dhoom playlist, or switch to the previous original Night Drive. Local audio override remains available. The game attempts music on menu load, then retries on interaction if browser autoplay policies prevent it. Music continues from menu to drive, has its own volume and obeys mute / visibility state. Passenger speech and nearby emergency siren temporarily duck music.

The five supplied tracks were converted to 128 kbps, 44.1 kHz stereo MP3, using loudness normalization (target -16 LUFS), low-frequency cleanup, 0.45 second fade-in and 0.8 second fade-out. Attached cover art and malformed lyrics metadata removed. Full source durations retained (approx. 7 minutes 28 seconds combined). No melody or tempo changes. Offline audio cache supports range requests for playback.

## Source and licensing
The recordings are supplied by the user; filenames describe several as non-copyright, but public GitHub distribution rights for the recordings and the underlying compositions have not been independently verified. Confirm suitable permission before public deployment. Night Drive remains available as the original soundtrack alternative.

## Verification
107/107 automated tests passed, including playlist wraparound, mode selection, ducking and all V46 regression tests. Production Vite build and asset check passed. All five processed files independently decoded without errors using FFmpeg. No live browser audio audition, Android playback or actual autoplay verification (Chromium executable unavailable).
