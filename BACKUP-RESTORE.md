# DHAKA CITY DRIVER V102 — Complete progress backup
Created 22 December 2026 (Dhaka time). Single archive; no earlier patch required.

## Contents
- Full current V102 source: src/, public/ (all archived game assets and source audio), index.html, package.json and package-lock.json, Vite config, scripts, tests and historical release documentation.
- Hidden .github/workflows/ and .gitignore, Android project source, and verified static production build in dist/.
- SHA256SUMS.txt lists SHA-256 digests for every included file except the manifest itself.

The archive omits node_modules (reinstall from the lockfile), .git history, SDK/build caches and player-specific browser/Android save data. This is a source/asset progress backup, not an export of a player's cash, rides or garage. No APK/signing key is included. Archive retained unused historical audio assets; the runtime production build excludes unused turbo tracks.

## Restore
1. Extract everything into a new empty directory, including hidden files. Do not extract into an unrelated repo.
2. With Node.js 20 and npm, run `npm ci`, then `npm test` and `npm run build`.
3. Run `node scripts/verify-build.mjs`. Start `npm run preview` for local testing. The included dist/ can also be served directly using an HTTP static server, e.g. `python -m http.server 8080 --directory dist`.
4. To restore GitHub source, commit the extracted source and hidden .github/ files at repository root in a single commit; omit dist/ and node_modules/ (both gitignored). Build/deploy uses the existing Pages workflow. No V101 patch is needed. This full archive has more than 100 files; do not upload them all via a single GitHub website file-upload operation. Prefer Git or GitHub Desktop.
5. For a fresh site/origin, existing browser save data is separate. Keep the old game's origin and browser storage intact if retaining its player state.

For integrity on Linux/macOS: `sha256sum -c SHA256SUMS.txt` (macOS also supports `shasum -a 256 -c SHA256SUMS.txt`).
