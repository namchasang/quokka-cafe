# Battle regression tests (QA run of 19 Dec 2026)

Run these before pushing any change to `game-src/brewmaster/`, part 039 `store()` or `supabase/qc_battle.sql`.
They mount `scene.js` on a fake world with a virtual clock (no login, no real server). Each writes a scratch page
`__qa-a.html` / `__qa-b.html` at the repo root: delete it afterwards, never commit it. Needs `.qa-cache/three.min.js`.

| Command (from the repo root) | What it proves |
|---|---|
| `node tools/qa-battle/save-matrix.mjs [zones] [levels]` | every kill passes the save checks of part 039 (a copy lives in `save-lib.mjs`: keep it in step with `store()`), and the kill report fits `qc_battle.sql` (species rows, levels, fight time) |
| `node tools/qa-battle/save-tests2.mjs` | a respawned monster is reported again; an offline retry sends the same payload |
| `node tools/qa-battle/save-tests3.mjs` | a wallet with part-coins still saves; the journal-only session leaves café stamina alone |
| `node tools/qa-battle/fight-t34-wander-soak.mjs wander` | every non-boss monster wanders |
| `node tools/qa-battle/fight-t34-wander-soak.mjs soak <zones> auto 90 ok\|none\|flaky` | Auto Attack hunts without getting stuck; with `none` it must stop by itself (unreachable targets) |
| `node tools/qa-battle/fight-t5-10.mjs boss\|death\|skills\|life\|pause\|journal\|bike` | bosses, defeat, skills and hotbar, remount, pause, journal mounts, and the battle Kip hidden while riding |
| `node tools/qa-battle/adv-time.mjs grind <zone> <kipLv> [secs]` / `boss <zone> <kipLv> auto\|dodge [maxSecs]` (env `DELAY=0.5`) | pacing: XP per minute on a map with Auto Attack, and a boss fight with Auto Attack or a bot that walks out of the red circles (optionally late) |

Expected today: 0 store failures, 0 page errors, only bosses 'too fast' in the matrix (the test forces their HP after 12 s).
The real-game checks (Kip count per map and state, real save path with a faked account) are described on the team board, 19-20 Dec 2026.
