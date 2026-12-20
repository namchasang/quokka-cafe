// Adventurer pacing QA (Paul, 20 Dec 2026): how long levelling takes per map, and how the four bosses go
// with Auto Attack alone versus a player who walks out of the red circles. Virtual clock (30 fps), no login.
//   node tools/qa-battle/adv-time.mjs grind <zone> <kipLv> [seconds=180]
//   node tools/qa-battle/adv-time.mjs boss  <zone> <kipLv> auto|dodge [maxSeconds=300]   (DELAY=0.5 = dodge starts 0.5 s after the warning)
// Prints one JSON line. Kip has no gear and no tonics; Auto Attack picks targets, the scene's own skills fire.
import { start, mount, sleep } from './fight-lib.mjs';
const [mode = 'grind', zone = 'tlow', lvS = '1', a4 = '', a5 = ''] = process.argv.slice(2);
const DELAY = +(process.env.DELAY || 0), lv = +lvS, H = await start(), { pg, errs } = await H.page();
const SHORE = { fleigh: { x: 0, z: -10, r: 8, name: 'Galecrest Ray', lv: 35 }, fsouth: { x: 0, z: -10, r: 10, name: 'Coral Regent', lv: 40 } };
const m = await mount(pg, zone, { lv, half: 50, shore: mode === 'boss' ? SHORE[zone] : undefined });
if (m.ok !== true) { console.log(JSON.stringify({ mode, zone, lv, error: m.ok, errs })); await H.close(); process.exit(1); }
for (let i = 0; i < 30; i++) { const pend = await pg.evaluate(() => window.__BQA.foes.filter(f => f.ob && f.ob.glb && !f.skel).length); if (!pend) break; await sleep(500); }
const res = await pg.evaluate(async ([mode, lv, a4, a5, DELAY]) => {
  const Q = window.__BQA, QA = window.QA, D = Q.data, need = l => Math.round((60 + 10 * l + .4 * l * l) * (1 + l / 5) * (1 + Math.max(0, l - 26) / 24));
  const boss = Q.foes.find(f => f.k === 3);
  let xp = 0, kills = 0, t = 0, death = null, minHp = 1, hurt = 0, last = Q.hp;
  const keepLv = () => { if (D.lv !== lv) { xp += need(lv) - pxp + D.xp; } else xp += D.xp - pxp; D.lv = lv; D.xp = 0; pxp = 0; };
  let pxp = D.xp;
  const dead = () => Q.foes.filter(f => f.hp <= 0).length;
  if (mode === 'grind') {
    if (boss) { boss.hp = 0; boss.root.visible = false; boss.el.hidden = true; boss.returnAt = 1e9; }
    const secs = +(a4 || 180); Q.toggleHunt(); let prevDead = dead();
    for (let i = 0; i < secs * 30; i++) {
      QA.tick(1); t += 1 / 30; keepLv();
      if (Q.hp < last) hurt += last - Q.hp; last = Q.hp; minHp = Math.min(minHp, Q.hp / Q.max());
      const dn = dead(); if (dn > prevDead) kills += dn - prevDead; prevDead = dn;
      if (boss && boss.hp > 0) { boss.hp = 0; boss.root.visible = false; }
      if (Q.ended) { death = +t.toFixed(1); break; }
      if (i % 300 === 0) await new Promise(r => setTimeout(r, 0));
    }
    return { xpPerMin: +(xp / t * 60).toFixed(1), killsPerMin: +(kills / t * 60).toFixed(2), xp, kills, secs: +t.toFixed(0), death, minHpPct: Math.round(minHp * 100), dmgTakenPerMin: Math.round(hurt / t * 60), maxHp: Q.max(), needThisLv: need(lv), minsPerLevel: xp ? +((need(lv) / (xp / t)) / 60).toFixed(1) : null, monsterLv: [...new Set(Q.foes.filter(f => f.k !== 3).map(f => f.level))].sort((a, b) => a - b) };
  }
  // boss
  if (!boss) return { error: 'no boss here' };
  for (const f of Q.foes) if (f !== boss) { f.hp = 0; f.root.visible = false; f.el.hidden = true; f.returnAt = 1e9; }
  const W = QA.world, walk0 = W.walk.bind(W); let dodging = false, dodges = 0, threatT = 0;
  W.walk = p => { if (!dodging) walk0(p); };
  W.player.x = boss.p.x + 6; W.player.z = boss.p.z; boss.engaged = true;
  Q.toggleHunt(); const maxS = +(a5 || 300); let phaseAt = [];
  for (let i = 0; i < maxS * 30 && boss.hp > 0; i++) {
    if (a4 === 'dodge') {
      const threat = boss.wind > 0 || boss.rush > 0;
      threatT = threat ? threatT + 1 / 30 : 0;
      if (threat && threatT >= DELAY) {
        const dx = W.player.x - boss.p.x, dz = W.player.z - boss.p.z, d = Math.hypot(dx, dz) || 1;
        if (!dodging) dodges++; dodging = true;
        const far = (boss.ob?.rx || 1) * 7 + 4; // well outside the bigger rings
        W._goal = { x: boss.p.x + dx / d * far + dz / d * 3, z: boss.p.z + dz / d * far - dx / d * 3 };
      } else dodging = false;
    }
    QA.tick(1); t += 1 / 30;
    if (Q.hp < last) hurt += last - Q.hp; last = Q.hp; minHp = Math.min(minHp, Q.hp / Q.max());
    const ph = boss.phase ?? null; if (ph != null && !phaseAt[ph]) phaseAt[ph] = +t.toFixed(0);
    if (Q.ended) { death = +t.toFixed(1); break; }
    if (i % 300 === 0) await new Promise(r => setTimeout(r, 0));
  }
  return { boss: boss.ob?.name || 'Queen Weaver', bossLv: boss.level, bossHp: boss.max, win: boss.hp <= 0 && !death, secs: +t.toFixed(1), death, bossHpLeftPct: Math.round(Math.max(0, boss.hp) / boss.max * 100), minHpPct: Math.round(minHp * 100), dmgTaken: Math.round(hurt), maxHp: Q.max(), dodges, phaseAt };
}, [mode, lv, a4, a5, DELAY]);
console.log(JSON.stringify({ mode, zone, lv, style: mode === 'boss' ? a4 + (DELAY ? '+' + DELAY + 's' : '') : undefined, ...res, errs: [...new Set(errs)].slice(0, 3) }));
await H.close();
