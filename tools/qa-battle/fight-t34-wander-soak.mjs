// Test 3 (wander, Kip parked far away, 90 game s) and test 4 (auto-attack soak) through the real frame() on a virtual clock.
//   node t34-wander-soak.mjs wander [zones] [lv]
//   node t34-wander-soak.mjs soak [zones] [lv|auto] [seconds=300] [walkMode ok|none|flaky] [heal=1]
import { start, mount, sleep } from './fight-lib.mjs'; import fs from 'node:fs';
const [mode = 'wander', zs = 'tlow,bsalt,outpost,sjar,tgorge,bflow,bdig', lvArg = 'auto', secs = '300', walkMode = 'ok', heal = '1'] = process.argv.slice(2);
const ZLV = { tlow: 5, bsalt: 8, outpost: 13, sjar: 18, tgorge: 26, bflow: 34, bdig: 44 };
const H = await start(); const out = [];
const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r('__TIMEOUT__'), ms))]);
for (const z of zs.split(',')) {
  const lv = lvArg === 'auto' ? ZLV[z] : +lvArg; const { pg, errs, net } = await H.page();
  const m = await mount(pg, z, { lv, walkMode }); const rec = { test: mode, zone: z, lv, walkMode, mount: m.ok };
  if (m.ok === true) {
    for (let i = 0; i < 40; i++) { const pend = await pg.evaluate(() => window.__BQA.foes.filter(f => f.ob && !f.brickModel && !f.skel).length); if (!pend) break; await sleep(500); }
    if (mode === 'wander') {
      const r = await withTimeout(pg.evaluate(() => { const Q = window.__BQA, W = window.QA.world; W.player.x = 300; W.player.z = 300;
        const tr = Q.foes.map(f => ({ name: f.name || 'fern' + f.k, k: f.k, boss: f.k === 3, elite: !!f.elite, hx: f.home.x, hz: f.home.z, x0: f.p.x, z0: f.p.z, lx: f.p.x, lz: f.p.z, path: 0, minx: f.p.x, maxx: f.p.x, minz: f.p.z, maxz: f.p.z, far: 0, oob: 0, yMin: f.p.y, yMax: f.p.y, rotCh: 0, r0: f.root.rotation.y }));
        for (let t = 0; t < 2700; t++) { window.QA.tick(1); Q.foes.forEach((f, i) => { const a = tr[i], d = Math.hypot(f.p.x - a.lx, f.p.z - a.lz); a.path += d; a.lx = f.p.x; a.lz = f.p.z; a.minx = Math.min(a.minx, f.p.x); a.maxx = Math.max(a.maxx, f.p.x); a.minz = Math.min(a.minz, f.p.z); a.maxz = Math.max(a.maxz, f.p.z); a.far = Math.max(a.far, Math.hypot(f.p.x - a.hx, f.p.z - a.hz)); if (Math.abs(f.p.x) > 50 || Math.abs(f.p.z) > 50) a.oob++; a.yMin = Math.min(a.yMin, f.p.y); a.yMax = Math.max(a.yMax, f.p.y); if (f.root.rotation.y !== a.r0) { a.rotCh++; a.r0 = f.root.rotation.y } }) }
        return { time: Q.time, tr } }), 170000);
      if (r === '__TIMEOUT__') rec.result = 'TIMEOUT 170 s';
      else { const g = {}; for (const a of r.tr) { const k = a.name + (a.boss ? ' [boss]' : '') + (a.elite ? ' [elite]' : ''); const s = g[k] ??= { n: 0, moved: 0, still: 0, path: [], far: 0, oob: 0, box: 0 }; s.n++; a.path > .5 ? s.moved++ : s.still++; s.path.push(+a.path.toFixed(1)); s.far = Math.max(s.far, +a.far.toFixed(2)); s.oob += a.oob ? 1 : 0; s.box = Math.max(s.box, +(Math.max(a.maxx - a.minx, a.maxz - a.minz)).toFixed(1)); }
        rec.gameTime = +r.time.toFixed(1); rec.species = Object.fromEntries(Object.entries(g).map(([k, s]) => [k, `n=${s.n} moved=${s.moved} still=${s.still} path(min/med/max)=${Math.min(...s.path)}/${s.path.sort((a, b) => a - b)[s.path.length >> 1]}/${Math.max(...s.path)} maxFromHome=${s.far} biggestBox=${s.box} leftBounds=${s.oob}`])); }
    } else {
      const chunks = Math.ceil(+secs * 30 / 300); let agg = { kills: 0, maxTick: 0, over250: 0, stuck: [], walkCalls: 0, deaths: 0, respawnSeen: 0, minHp: 1e9, ticks: 0, slow: [] }, frozen = null;
      await pg.evaluate(() => { const Q = window.__BQA; window.__S = { alive: new Map(Q.foes.map(f => [f, f.hp > 0])), sum: 0, lastProg: 0, lastDmgT: 0, walk0: 0 }; Q.toggleHunt(); });
      for (let c = 0; c < chunks; c++) {
        const r = await withTimeout(pg.evaluate(([heal, c]) => { const Q = window.__BQA, S = window.__S, QA = window.QA, o = { kills: 0, maxTick: 0, over250: 0, stuck: null, minHp: 1e9, ended: false, slow: [] };
          for (let i = 0; i < 300; i++) {
            if (+heal) { Q.hp = Q.max(); Q.energy = 100 }
            const t0 = performance.now(); QA.tick(1); const ms = performance.now() - t0; if (ms > o.maxTick) o.maxTick = ms; if (ms > 250) { o.over250++; o.slow.push({ t: +Q.time.toFixed(1), ms: Math.round(ms) }) }
            let sum = 0, living = 0; for (const f of Q.foes) { const al = f.hp > 0; if (S.alive.get(f) && !al) o.kills++; S.alive.set(f, al); if (al) { sum += f.hp; living++ } }
            if (sum < S.sum || o.kills) S.lastProg = Q.time; S.sum = sum; o.minHp = Math.min(o.minHp, Q.hp);
            if (living && Q.time - S.lastProg > 30 && !o.stuck) { const fo = Q.foes.filter(f => f.hp > 0).sort((a, b) => a.p.distanceTo(Q.p) - b.p.distanceTo(Q.p))[0]; o.stuck = { t: +Q.time.toFixed(1), living, kip: [+Q.p.x.toFixed(1), +Q.p.z.toFixed(1)], nearest: +fo.p.distanceTo(Q.p).toFixed(1), goal: QA.world._goal, autoHunt: Q.autoHunt, hp: Q.hp }; S.lastProg = Q.time }
            if (Q.ended) { o.ended = true; break }
          }
          o.time = +Q.time.toFixed(1); o.walk = QA.calls.walk; o.route = QA.calls.route; o.stop = QA.calls.stop; o.living = Q.foes.filter(f => f.hp > 0).length; o.kip = [+Q.p.x.toFixed(1), +Q.p.z.toFixed(1)]; o.autoHunt = Q.autoHunt; o.exit = QA.calls.exit; o.lv = Q.data.lv; return o }, [heal, c]), 60000);
        if (r === '__TIMEOUT__') { frozen = { chunk: c, note: 'a chunk of 300 frames did not return in 60 s' }; break; }
        agg.kills += r.kills; agg.maxTick = Math.max(agg.maxTick, r.maxTick); agg.over250 += r.over250; if (r.stuck) agg.stuck.push(r.stuck); agg.minHp = Math.min(agg.minHp, r.minHp); agg.last = r; agg.slow.push(...r.slow);
        if (r.ended) { agg.ended = r.time; break; }
      }
      rec.frozen = frozen; const L = agg.last || {}; rec.gameTime = L.time; rec.kills = agg.kills; rec.killsPerMin = L.time ? +(agg.kills / (L.time / 60)).toFixed(1) : 0; rec.maxFrameMs = +agg.maxTick.toFixed(1); rec.framesOver250ms = agg.over250; rec.slow = agg.slow.slice(0, 6); rec.stuck = agg.stuck.slice(0, 5); rec.stuckCount = agg.stuck.length;
      rec.walkCalls = L.walk; rec.routeCalls = L.route; rec.stopCalls = L.stop; rec.walkCallsPerGameSec = L.time ? +(L.walk / L.time).toFixed(2) : 0; rec.livingAtEnd = L.living; rec.kipAtEnd = L.kip; rec.autoHuntAtEnd = L.autoHunt; rec.kipLvEnd = L.lv; rec.ended = agg.ended ?? false; rec.exit = L.exit; rec.minHp = agg.minHp;
    }
  }
  rec.toasts = await pg.evaluate(() => [...new Set(window.QA.toasts)].slice(0, 12)).catch(() => 'page dead');
  rec.errs = [...new Set(errs)].slice(0, 10); rec.errCount = errs.length; rec.net = [...new Set(net)];
  out.push(rec); console.log(JSON.stringify(rec)); await pg.close().catch(() => { });
}
fs.appendFileSync((process.env.QA_OUT||'/tmp')+'/qa-battle-soak.jsonl', out.map(r => JSON.stringify(r)).join('\n') + '\n'); await H.close();
