# Cinematic showcase (15 Dec 2026)
Open the game with `?cine` (remembered; `?nocine` clears). Press **C** for the panel, **Esc** to stop and restore.
Routes move the REAL game camera (game x/z, mirrored automatically on Rottnest) and record the real canvas to WebM (no audio).
Code: `lib/cinematic/191-cinematic-camera.js` (module), `game-src/191-cinematic-loader.js` (routes), one line in part 069 `updateCamera()`.
Without `?cine` nothing loads and the hook does nothing.
- `roadtrip` (IMPLEMENTED): Fremantle Station forecourt, Coast Road, Lancelin, Pinnacles (opens the three road maps for the run, Kip drives his car through the gates)
- `studio` (IMPLEMENTED): Outfit studio, tries the island, barista, daytrip, camp and brick sets then back to everyday (passive shots: the studio draws its own camera)
Test: `python3 tools/qa-hooks.py && node tools/qa-cine.mjs <scripts>`.
