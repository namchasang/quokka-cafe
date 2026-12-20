// respawn + report-once test and the 8 s offline retry. node tests2.mjs > tests2.log
import { boot, pageHelpers } from './save-lib.mjs'; import { sqlTables, sqlKillSrc } from './save-sqlmodel.mjs';
const H = await boot(); const TAB = sqlTables();
{ const { pg, errs } = await H.open({ z: 'tgorge', lv: 22 }); await pg.addScriptTag({ content: pageHelpers + sqlKillSrc });
  await pg.evaluate(T => { const Q = window.__BQA; window.__f = Q.foes.find(f => f.k !== 3); window.__rpc = (fn, a) => { const r = window.__sqlKill(T, a, Q.time * 1000); (window.__rep ??= []).push(a.p_species + ' ms=' + a.p_fight_ms + ' -> ' + (r.ok ? 'ok' : r.reason)); return Promise.resolve(r) } }, TAB);
  const out = [];
  for (let i = 1; i <= 3; i++) {
    const k = await pg.evaluate(() => { const Q = window.__BQA, f = window.__f, c0 = window.__rpcCalls.length, co = Q.data.coins, x = Q.data.xp; const k = window.__killOne(f); const r = { hpBefore: k.sec > 0, localCoins: Q.data.coins - co, localXp: Q.data.xp - x, rpcCalls: window.__rpcCalls.length - c0, reported: f.__reported, t0: +(f.t0 ?? -1).toFixed(2), time: +Q.time.toFixed(1) };
      for (let j = 0; j < 300; j++) { Q.hp = Q.max(); Q.step(1 / 30) } window.__world.paused = () => false; return r; });
    await pg.waitForTimeout(700); // real frames: frame() -> refresh() respawns the monster (returnAt = time + 8)
    k.respawned = await pg.evaluate(() => { window.__world.paused = () => true; return window.__f.hp > 0 });
    out.push('kill ' + i + ': ' + JSON.stringify(k));
  }
  console.log('## respawn test (tgorge Lv22, same Fern monster killed 3 times, server model answers)\n' + out.join('\n') + '\nserver model saw: ' + JSON.stringify(await pg.evaluate('window.__rep')));
  console.log('errors', errs.filter(x => !/qc_battle_kill failed/.test(x))); await pg.close(); }
{ const { pg, errs } = await H.open({ z: 'bflow', lv: 30 }); await pg.addScriptTag({ content: pageHelpers });
  await pg.evaluate(() => { window.__rpc = () => Promise.reject(new TypeError('Failed to fetch')); window.__killOne(window.__BQA.foes.find(f => f.k !== 3 && f.hp > 0)); });
  await pg.waitForTimeout(9500);
  console.log('## offline: calls for one kill after 9.5 s real time: ' + JSON.stringify(await pg.evaluate(() => window.__rpcCalls.map(x => x.a.p_species + ' kid=' + x.a.p_kill_id + ' ms=' + x.a.p_fight_ms + ' lv=' + x.a.p_level))) + ' lastKill=' + JSON.stringify(await pg.evaluate('window.__lastKill')));
  await pg.close(); }
await H.close();
