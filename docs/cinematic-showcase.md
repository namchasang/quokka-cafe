# Cinematic showcase (15 Dec 2026)
Open the game with `?cine` (remembered; `?nocine` clears). Press **C** for the panel, **Esc** to stop and restore.
Routes move the REAL game camera (game x/z, mirrored automatically on Rottnest) and record the real canvas to WebM (no audio).
Code: `lib/cinematic/191-cinematic-camera.js` (module), `game-src/191-cinematic-loader.js` (routes), one line in part 069 `updateCamera()`.
Without `?cine` nothing loads and the hook does nothing.
Status: rottnest, theShedExterior, theShedInterior, fremantleTrain, followKip IMPLEMENTED; theShedDecorating, vehicleDriving, fishing, timbertown PARTIAL (disabled); toadtrip NOT IMPLEMENTED (no such feature in the code).
Test: `python3 tools/qa-hooks.py && node tools/qa-cine.mjs <scripts>`.
