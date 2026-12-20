// Part 2a/2b: every battle zone x Kip level, kill every foe (bosses too) through the real damage path, real store() validation.
//   node matrix.mjs [zones=all] [levels=1,3,5,...] > matrix.log
import { boot, pageHelpers } from './save-lib.mjs'; import fs from 'node:fs'; import { sqlTables, sqlKillSrc } from './save-sqlmodel.mjs'; const TAB = sqlTables();
const zones = (process.argv[2] || 'tlow,bsalt,outpost,sjar,tgorge,bflow,bdig').split(',');
const levels = (process.argv[3] || '1,3,5,8,12,18,22,26,30,34,40,44,50').split(',').map(Number);
const H = await boot(); const out = [];
for (const z of zones) for (const lv of levels) {
  const t0 = Date.now(); let { pg, errs } = await H.open({ z, lv });
  if (errs.includes('MOUNT TIMEOUT')) { await pg.close(); ({ pg, errs } = await H.open({ z, lv })); errs.push('(second try after a mount timeout)'); }
  await pg.addScriptTag({ content: pageHelpers + sqlKillSrc });
  await pg.evaluate(T => { window.__srv = []; window.__sqlState.lv = window.__BQA.data.lv; window.__rpc = (fn, a) => { const r = window.__sqlKill(T, a, window.__BQA.time * 1000 + 1e7 * window.__srv.length /* pace is not judged here: QA teleports foes */); window.__srv.push({ sp: a.p_species, lv: a.p_level, ms: a.p_fight_ms, ok: r.ok, reason: r.reason }); return Promise.resolve(r) } }, TAB);
  let r;
  try { r = await pg.evaluate(() => {
    const Q = window.__BQA, rows = [], bad = [], sp = {};
    const foes = Q.foes.slice().sort((a, b) => (a.k === 3) - (b.k === 3));
    for (const f of foes) {
      const id = f.ob?.id || (f.k === 3 ? 'weaver_spider' : ['capy_mushroom', 'leaf_boar', 'honeybee'][f.k]);
      const name = f.name || f.ob?.name || id, key = id + (f.name === 'Red Kangaroo' ? '(roo)' : '') + '|k' + f.k + (f.elite ? '|elite' : '');
      window.__ctx = key + ' Lv' + f.level; const lvl = f.level, hp = f.max;
      const k = window.__killOne(f, { sec: f.k === 3 ? 12 : 5 });
      const b = window.__check(); if (b.length) bad.push({ after: window.__ctx, b });
      const s = sp[key] ??= { name, n: 0, lv: [lvl, lvl], hp: [hp, hp], dc: new Set(), dx: new Set(), forced: 0, notKilled: 0, lvlups: 0 };
      s.n++; s.lv = [Math.min(s.lv[0], lvl), Math.max(s.lv[1], lvl)]; s.hp = [Math.min(s.hp[0], hp), Math.max(s.hp[1], hp)];
      s.dc.add(k.dc); if (!k.dl) s.dx.add(k.dx); s.lvlups += k.dl; if (k.forced) s.forced++; if (!k.killed) s.notKilled++;
    }
    for (const s of Object.values(sp)) { s.dc = [...s.dc].sort((a, b) => a - b); s.dx = [...s.dx].sort((a, b) => a - b); }
    const d = Q.data;
    return { n: foes.length, sp, bad, fails: window.__storeFails, writes: window.__writes, exits: window.__exits, toasts: window.__toasts || [], end: { lv: d.lv, xp: d.xp, coins: d.coins, bag: d.bag, ob: d.ob, tonics: d.tonics, S: window.__S.coins, Sst: window.__S.stamina }, rpc: window.__rpcCalls.length, ended: Q.ended, srv: window.__srv };
  }); } catch (e) { r = { crash: String(e.message).slice(0, 400) }; }
  const row = { z, lv, ms: Date.now() - t0, ...r, errs: errs.slice(0, 6) }; out.push(row);
  const spTxt = r.sp ? Object.entries(r.sp).map(([k, s]) => `${k} x${s.n} Lv${s.lv[0]}-${s.lv[1]} hp${s.hp[0]}-${s.hp[1]} coins${JSON.stringify(s.dc)} xp${JSON.stringify(s.dx)}${s.lvlups ? ' lvlups' + s.lvlups : ''}${s.forced ? ' forced' + s.forced : ''}${s.notKilled ? ' NOTKILLED' + s.notKilled : ''}`).join(' ; ') : '';
  console.log(`${z} Lv${lv} foes=${r.n} writes=${r.writes} storeFails=${r.fails?.length} bad=${r.bad?.length} exits=${r.exits?.length} end=${JSON.stringify(r.end)} errs=${errs.length}${r.crash ? ' CRASH ' + r.crash : ''} (${row.ms}ms)\n   ${spTxt}`);
  if (r.srv) { const rej = {}; let fast = 0; for (const k of r.srv) { if (!k.ok) rej[k.sp + ':' + k.reason] = (rej[k.sp + ':' + k.reason] || 0) + 1; } const ms = r.srv.map(k => k.ms).sort((a, b) => a - b); console.log(`   server-model: calls=${r.srv.length} rejected=${JSON.stringify(rej)} fightMs min/med/max=${ms[0]}/${ms[ms.length >> 1]}/${ms[ms.length - 1]} args-nonint=${r.srv.filter(k => !Number.isInteger(k.lv) || !Number.isInteger(k.ms)).length}`); }
  if (r.fails?.length) console.log('   FAILS', JSON.stringify(r.fails.slice(0, 3)));
  if (r.bad?.length) console.log('   BAD', JSON.stringify(r.bad.slice(0, 3)));
  if (errs.length) console.log('   ERRS', errs.slice(0, 4).join(' | '));
  await pg.close();
}
fs.writeFileSync((process.env.QA_OUT||'/tmp')+'/qa-battle-matrix-' + zones.join('_').slice(0, 40) + '.json', JSON.stringify(out, null, 1));
await H.close();
