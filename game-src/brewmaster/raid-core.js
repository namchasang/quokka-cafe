// Raid Boss engine, pure logic (WO-9 step 1, 21 Dec 2026). No THREE, no DOM: the game view (raid.js) and the headless
// sim (tools/qa-raid.mjs) both drive it. Arena-local coordinates (0,0 = arena centre, +z = south / towards the camera).
// Balance lives in data/raid-*.json; this file only knows shapes, phases, allies and the rules.
// Rules (design doc claude/quokka-cafe-raid-dungeon.md 5b-7): every boss attack puts a marker on the ground first; phases at HP gates;
// soft enrage; boss HP x (1 + partyHp per extra member); down = revived by an ally in 5 s (Coral once instantly), 2 downs per player, then
// out (allies until the next phase; Kip out = the raid is lost); practice stops after phase 2 with no reward.

import { insideWide, wideWaves } from './raid-wide.js?w2';/* arena-wide skills, Look Lab ?raidwide: used only by attacks with `wide` */

export function createRaidCore(D, opt = {}) {
  const rand = opt.rand || Math.random;
  const A = D.attacks, R = D.arena.r, AI = D.boss_ai;
  const allyIds = (opt.allies || []).filter(id => D.allies[id]).slice(0, 2);
  const party = 1 + allyIds.length;
  const maxHp = Math.round(D.baseHp * (D.hpMul || 1) * (1 + D.partyHp * (party - 1)));
  const lob = D.arena.lobby;
  const M = []; // members
  const kip = { id: 'kip', name: 'Kip', role: 'kip', ally: false, x: lob[0], z: lob[1] - 1, hp: 1, down: false, downs: 0, out: false, cocoon: 0, slow: 1, ch: null, evade: null, dodge: opt.kipBot ? opt.kipBot.dodge : 0, speed: D.kip.dodgeSpeed };
  M.push(kip);
  allyIds.forEach((id, i) => { const a = D.allies[id]; M.push({ id, name: a.name, role: a.role, ally: true, def: a, x: lob[0] + (i ? 1.6 : -1.6), z: lob[1], hp: 1, down: false, downs: 0, out: false, cocoon: 0, slow: 1, ch: null, evade: null, dodge: a.dodge, speed: a.speed, healT: 2, revived: false, atkT: 0 }); });
  const boss = { x: 0, z: -6, hp: maxHp, max: maxHp, phase: 1, air: false, shield: 0, shieldMax: 0, shieldT: 0, busy: 1.5, rot: 0, aggro: 'kip', tauntT: 2, cds: {}, cur: null, moving: false, slam: null };
  const st = { t: 0, started: false, result: null, markers: [], adds: [], patches: [], anchors: D.patches.anchors.map(([x, z]) => ({ x, z, cut: false })), patchT: 0, broodT: 0, events: [], nid: 1,
    phaseAt: [0], downs: 0, dmgBy: { kip: 0 }, coralRevive: !!allyIds.includes('coral'), queue: [] };
  allyIds.forEach(id => st.dmgBy[id] = 0);
  const ev = (type, o = {}) => st.events.push({ type, t: st.t, ...o });
  const alive = m => !m.down && !m.out;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const enr = () => st.t < D.enrage.at ? 1 : 1 + D.enrage.add * (1 + Math.floor((st.t - D.enrage.at) / D.enrage.every));
  const ph = () => D.phases[boss.phase - 1];
  const spd = () => (ph().speed || 1) * enr();

  // ---------- shapes ----------
  function inside(mk, x, z) {
    if (mk.wide) return insideWide(mk, x, z);
    if (mk.shape === 'circle') return Math.hypot(x - mk.x, z - mk.z) <= mk.r;
    if (mk.shape === 'cone') { const dx = x - mk.x, dz = z - mk.z, d = Math.hypot(dx, dz); if (d > mk.range) return false; if (d < .6) return true; const c = (dx * mk.dx + dz * mk.dz) / d; return c >= Math.cos(mk.deg * Math.PI / 360); }
    if (mk.shape === 'line') return inLine(mk.x, mk.z, mk.dx, mk.dz, mk.len, mk.w, x, z);
    if (mk.shape === 'lines') return mk.dirs.some(([dx, dz]) => inLine(mk.x, mk.z, dx, dz, mk.len, mk.w, x, z));
    if (mk.shape === 'rain') return mk.pts.some(([px, pz]) => Math.hypot(x - px, z - pz) <= mk.r);
    return false;
  }
  function inLine(ox, oz, dx, dz, len, w, x, z) { const vx = x - ox, vz = z - oz, t = vx * dx + vz * dz; if (t < -.4 || t > len) return false; return Math.abs(vx * dz - vz * dx) <= w / 2; }
  const inArena = (x, z) => Math.hypot(x, z) <= R - .6;
  const danger = (x, z) => st.markers.some(mk => mk.harm && !mk.hold && inside(mk, x, z));
  const wideOn = () => st.markers.some(mk => mk.wide);
  const near = (x, z) => danger(x, z) || danger(x + .6, z) || danger(x - .6, z) || danger(x, z + .6) || danger(x, z - .6);
  // nearest safe spot (outside every live marker, inside the arena)
  function safeSpot(m) {
    let best = null, bd = 1e9;
    const W = wideOn(), far = W ? 17 : 9;
    for (let ring = 1.2; ring <= far; ring += 1.2) for (let k = 0; k < 16; k++) {
      const a = k / 16 * 6.2832 + ring, x = m.x + Math.cos(a) * ring, z = m.z + Math.sin(a) * ring;
      if (!inArena(x, z) || (W ? near(x, z) : danger(x, z))) continue;
      const d = ring + (boss.air ? 0 : Math.max(0, 2.5 - Math.hypot(x - boss.x, z - boss.z)) * 2);
      if (d < bd) { bd = d; best = { x, z }; }
    }
    return best;
  }
  function targetOf(kind) {
    const live = M.filter(m => alive(m));
    if (!live.length) return null;
    if (kind === 'aggro') { const a = M.find(m => m.id === boss.aggro && alive(m)); return a || live.reduce((p, c) => dist(c, boss) < dist(p, boss) ? c : p); }
    if (kind === 'far') return live.reduce((p, c) => dist(c, boss) > dist(p, boss) ? c : p);
    return live[Math.floor(rand() * live.length)];
  }

  // ---------- markers ----------
  function addMarker(key, a, o) {
    const mk = { id: st.nid++, key, label: a.label, shape: a.shape, harm: true, tele: a.tele / spd(), t: a.tele / spd(), dmg: a.dmg * enr() * (ph().dmg || 1), ...o };
    st.markers.push(mk);
    if (!mk.hold) react(mk);
    ev('marker', { id: mk.id, key, shape: mk.shape });
    return mk;
  }
  function react(mk) {
    // each member reacts once: dodge roll for allies (and the sim's Kip bot)
    for (const m of M) {
      if (!alive(m) || m.cocoon > 0) continue;
      if (m.id === 'kip' && !opt.kipBot) continue;
      if (!inside(mk, m.x, m.z) && !(mk.shape === 'lines')) continue;
      if (rand() < m.dodge) { const s = safeSpot(m); if (s) m.evade = { x: s.x, z: s.z, until: mk.t + .1, mk: mk.id }; }
      else m.stay = Math.max(m.stay || 0, mk.t + .05); // a missed dodge: stands still until the hit
    }
  }
  // arena-wide skill: the boss walks to the middle, then a chain of marks; the next one wakes up when the one before it goes off
  function castWide(key) {
    const a = A[key], f = Math.min(1.35, spd()), W = wideWaves(a, R, rand); if (a.burn) { st.patches.length = 0; st.patchT = D.patches.every; } let t = 0, first = null, prev = null;
    W.forEach((w, i) => { t += (i ? a.gap : a.tele) / f; const mk = addMarker(key, a, { ...w, x: 0, z: 0, wide: 1, wave: i, waves: W.length, t, tele: t, hold: i > 0 }); if (prev) prev.next = mk.id; else first = mk; prev = mk; });
    boss.cur = { key, mk: first.id }; boss.busy = t + AI.recover; ev('cast', { key, label: a.label }); ev('wide', { key, first: W[0].zones && W[0].zones[0][0] === 0 ? 'in' : 'out' });
  }
  function bossAttack(key) {
    const a = A[key]; boss.cds[key] = st.t + (a.cd || 6) / spd();
    if (a.wide) { boss.goC = key; boss.busy = 9; boss.cur = null; return; }
    if (a.summon) { summon(a.summon); boss.busy = 1.2; ev('cast', { key, label: a.label }); return; }
    if (a.air) { boss.air = true; boss.cur = { key, wave: 0, next: 0 }; ev('air', { label: a.label }); boss.busy = a.waves * a.gap + .4; return; }
    const tgt = targetOf(a.target || 'aggro'); if (!tgt) return;
    let dx = tgt.x - boss.x, dz = tgt.z - boss.z, d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    boss.rot = Math.atan2(dx, dz);
    let mk;
    if (a.shape === 'cone') mk = addMarker(key, a, { x: boss.x, z: boss.z, dx, dz, range: a.range, deg: a.deg });
    else if (a.shape === 'line') mk = addMarker(key, a, { x: boss.x, z: boss.z, dx, dz, len: a.len, w: a.w, move: !!a.move });
    else if (a.shape === 'circle') mk = addMarker(key, a, { x: tgt.x, z: tgt.z, r: a.r, cocoon: a.cocoon || 0 });
    else if (a.shape === 'lines') { const dirs = []; const base = rand() * 6.2832; for (let i = 0; i < a.n; i++) { const t = base + i / a.n * 6.2832; dirs.push([Math.sin(t), Math.cos(t)]); } mk = addMarker(key, a, { x: boss.x, z: boss.z, dirs, len: a.len, w: a.w, pull: true }); }
    boss.cur = { key, mk: mk.id }; boss.busy = mk.t + AI.recover; ev('cast', { key, label: a.label });
  }
  let wake = null;
  function resolve(mk) {
    mk.harm = false;
    if (mk.next) { const n = st.markers.find(q => q.id === mk.next); if (n) { n.hold = false; n.tele = Math.max(.1, n.t); if (boss.cur) boss.cur.mk = n.id; wake = n; } }
    ev('impact',{key:mk.key});
    const hitList = [];
    for (const m of M) { if (!alive(m)) continue; if (inside(mk, m.x, m.z)) hitList.push(m); }
    for (const m of hitList) {
      if (m.id === 'kip' && opt.kipInv && opt.kipInv()) { ev('dodge', { who: 'kip' }); continue; }
      hurt(m, mk.dmg, mk.key);
      if (mk.cocoon && alive(m)) { m.cocoon = mk.cocoon; m.ch = null; ev('cocoon', { who: m.id }); }
      if (mk.pull && alive(m)) { const d = dist(m, boss) || 1; m.x = boss.x + (m.x - boss.x) / d * 1.8; m.z = boss.z + (m.z - boss.z) / d * 1.8; m.evade = null; ev('pull', { who: m.id }); }
    }
    if (mk.move) { boss.x = mk.x + mk.dx * Math.min(mk.len - 1, R); boss.z = mk.z + mk.dz * Math.min(mk.len - 1, R); clampBoss(); ev('dash', {}); }
    if (mk.key === 'slam') { boss.x = mk.x; boss.z = mk.z; clampBoss(); boss.air = false; ev('land', {}); }
    ev('resolve', { id: mk.id, key: mk.key, hits: hitList.map(m => m.id) });
    if (wake) { const n = wake; wake = null; if (!st.result) react(n); }
  }
  function clampBoss() { const d = Math.hypot(boss.x, boss.z); if (d > R - 2) { boss.x *= (R - 2) / d; boss.z *= (R - 2) / d; } }
  function hurt(m, pct, key) {
    let n = pct * (m.def ? m.def.taken || 1 : 1);
    if (m.id === 'kip' && opt.kipMit) n *= opt.kipMit();
    if(m.id==='kip'&&opt.block)n=opt.block(n);
    m.hp = Math.max(0, m.hp - n); ev('hit', { who: m.id, pct: n, key });
    if (m.hp <= 0) goDown(m);
  }
  function goDown(m) {
    m.down = true; m.downs++; st.downs++; m.cocoon = 0; m.evade = null; m.ch = null; m.downT = 0;
    if (m.downs > D.down.maxDowns) { m.out = true; m.down = false; ev('out', { who: m.id }); if (m.id === 'kip') return lose('kip'); }
    else ev('down', { who: m.id, left: D.down.maxDowns - m.downs + 1 });
    if (!M.some(alive)) lose('wipe');
  }
  function revive(m, hp) { m.down = false; m.out = false; m.hp = hp; m.cocoon = 0; ev('revive', { who: m.id }); }
  function summon(n) { for (let i = 0; i < n; i++) { const a = rand() * 6.2832, r = 3 + rand() * 3; st.adds.push({ id: 'a' + st.nid++, x: boss.x + Math.cos(a) * r, z: boss.z + Math.sin(a) * r, hp: D.adds.hp, max: D.adds.hp, cd: .8 + rand(), alive: true }); } ev('summon', { n }); }

  // ---------- phases ----------
  function checkPhase() {
    const f = boss.hp / boss.max; let n = 1;
    D.phases.forEach(p => { if (f <= p.at + 1e-9) n = p.n; });
    if (n > boss.phase) {
      if (opt.practice && n > (D.practicePhases || 2)) return finish(false, true);
      while (boss.phase < n) { boss.phase++; st.phaseAt[boss.phase - 1] = st.t; ev('phase', { n: boss.phase, name: ph().name }); }
      // allies that were out come back at the next phase
      for (const m of M) if (m.out && m.id !== 'kip') { m.out = false; m.downs = D.down.maxDowns; revive(m, D.down.reviveHp); }
      if (ph().shield) { boss.shieldMax = boss.shield = Math.round(boss.max * D.shield.pct); boss.shieldT = D.shield.time; ev('shield', { hp: boss.shield, time: D.shield.time }); }
      if (ph().brood) st.broodT = 3;
      boss.busy = Math.max(boss.busy, 1.2);
    }
  }
  function finish(win, practice) {
    if (st.result) return;
    st.result = { win, practice: !!opt.practice, time: +st.t.toFixed(1), downs: st.downs, party, maxHp, phase: boss.phase, phaseTimes: phaseTimes(), dmgBy: { ...st.dmgBy }, why: practice ? 'practice' : win ? 'win' : 'lost' };
    st.markers.forEach(mk => mk.harm = false); st.markers.length = 0;
    ev(practice ? 'practice' : win ? 'win' : 'lose', {});
  }
  function lose(why) { if (st.result) return; finish(false); st.result.why = why; }
  function phaseTimes() { const out = []; for (let i = 0; i < st.phaseAt.length; i++) { if (st.phaseAt[i] == null) continue; const end = st.phaseAt[i + 1] != null ? st.phaseAt[i + 1] : st.t; out.push(+(end - st.phaseAt[i]).toFixed(1)); } return out; }

  // ---------- threat (aggro): damage x threat multiplier; the tank's Shield Roar jumps to the top and forces the boss for a while ----------
  const TH = D.threat || { tank: 5, heal: .5, roarEvery: 12, roarFor: 6, roarOver: 1.3, roarAdd: 300 };
  st.threat = {}; M.forEach(m => st.threat[m.id] = 0);
  function addThreat(id, n) { const m = M.find(q => q.id === id); if (!m) return; st.threat[id] = (st.threat[id] || 0) + n * (m.role === 'tank' ? TH.tank : 1); }
  function topThreat() { let best = null, bv = -1; for (const m of M) { if (!alive(m)) continue; const v = st.threat[m.id] || 0; if (v > bv) { bv = v; best = m; } } return best; }
  function roar(m) { const hi = Math.max(0, ...M.filter(q => q !== m).map(q => st.threat[q.id] || 0)); st.threat[m.id] = Math.max(st.threat[m.id] || 0, hi * TH.roarOver + TH.roarAdd); boss.aggro = m.id; boss.tauntEnd = st.t + TH.roarFor; ev('taunt', { who: m.id, skill: 'Shield Roar' }); }
  // ---------- damage in ----------
  function dmgBoss(n, src = 'kip') {
    if (st.result || !st.started || n <= 0) return 0;
    if (boss.air) { ev('immune', { src }); return 0; }
    let left = n;
    if (boss.shield > 0) { const s = Math.min(boss.shield, left); boss.shield -= s; left -= s; if (boss.shield <= 0) { boss.shieldT = 0; ev('shieldBreak', {}); } }
    boss.hp = Math.max(0, boss.hp - left); st.dmgBy[src] = (st.dmgBy[src] || 0) + n; addThreat(src, n);
    if(opt.practice&&boss.hp<=0){finish(false,true);return n}
    if (boss.hp <= 0) { finish(true); return n; }
    checkPhase(); return n;
  }
  function dmgAdd(id, n, src = 'kip') { const a = st.adds.find(x => x.id === id && x.alive); if (!a) return; a.hp -= n; st.dmgBy[src] = (st.dmgBy[src] || 0) + n; if (a.hp <= 0) { a.alive = false; ev('addDie', { id }); } }

  // ---------- members ----------
  function moveTo(m, x, z, dt, sp) { const dx = x - m.x, dz = z - m.z, d = Math.hypot(dx, dz); if (d < .05) return true; const s = Math.min(d, (sp || m.speed) * (m.slow == null ? 1 : m.slow) * dt); m.x += dx / d * s; m.z += dz / d * s; const r = Math.hypot(m.x, m.z); if (r > R - .6) { m.x *= (R - .6) / r; m.z *= (R - .6) / r; } return d <= s + .05; }
  function patchSlow(m) { let f = 1; for (const p of st.patches) { const r = Math.hypot(m.x, m.z); if (r <= p.r && r >= p.r - D.patches.w) f = Math.min(f, D.patches.slow); } m.slow = f; }
  function allyThink(m, dt) {
    if (m.cocoon > 0 || m.down || m.out) return;
    if (m.stay > 0) { m.stay -= dt; return; }
    if (m.evade) { if (moveTo(m, m.evade.x, m.evade.z, dt) || st.t > 1e9) m.evade = null; return; }
    // channel (revive / free / cut) in progress
    if (m.ch) { const tg = m.ch; if (tg.kind === 'cut') { const an = st.anchors[tg.i]; if (an.cut) { m.ch = null; return; } if (dist(m, an) > 1.8) { moveTo(m, an.x, an.z, dt); return; } } else { const o = M.find(q => q.id === tg.who); if (!o || (tg.kind === 'revive' && !o.down) || (tg.kind === 'free' && !(o.cocoon > 0))) { m.ch = null; return; } if (dist(m, o) > 1.6) { moveTo(m, o.x, o.z, dt); return; } }
      tg.t -= dt; if (tg.t <= 0) { const o = M.find(q => q.id === tg.who); if (tg.kind === 'revive') revive(o, D.down.reviveHp); else if (tg.kind === 'free') { o.cocoon = 0; ev('free', { who: o.id, by: m.id }); } else if (tg.kind === 'cut') cutAnchor(tg.i, m.id); m.ch = null; } return; }
    const still = wideOn(); /* arena-wide skill: stay in the safe place, no helping or walking back in until it is over */
    // help others first
    const downed = !still && M.find(o => o.down && !o.claimed && o !== m);
    if (downed) {
      if (m.id === 'coral' && st.coralRevive) { st.coralRevive = false; revive(downed, D.down.reviveHp); ev('coralRevive', { who: downed.id }); return; }
      downed.claimed = m.id; m.ch = { kind: 'revive', who: downed.id, t: D.down.revive }; return;
    }
    const caught = !still && M.find(o => o.cocoon > 0 && !o.claimedC && o !== m);
    if (caught) { caught.claimedC = m.id; m.ch = { kind: 'free', who: caught.id, t: D.cocoon.free }; return; }
    if (!still && m.id === 'quill' && st.patches.length >= 2) { const i = st.anchors.findIndex(a => !a.cut); if (i >= 0) { m.ch = { kind: 'cut', i, t: D.patches.cut }; return; } }
    // healer
    if (m.def.heal) { m.healT -= dt; if (m.healT <= 0) { const low = M.filter(alive).reduce((p, c) => c.hp < p.hp ? c : p); if (low && low.hp < .9) { low.hp = Math.min(1, low.hp + m.def.heal); ev('heal', { who: low.id, by: m.id, pct: m.def.heal }); st.threat[m.id] = (st.threat[m.id] || 0) + TH.heal * m.def.heal * 1000; } m.healT = m.def.healEvery; } }
    // tank taunt
    if (m.role === 'tank') { boss.tauntT -= dt; if (boss.tauntT <= 0 && !boss.air) { roar(m); boss.tauntT = TH.roarEvery; } }
    // position by role, then attack
    const tgtAdd = m.role === 'ranger' ? st.adds.find(a => a.alive) : null;
    const T = tgtAdd || boss;
    const want = m.def.range, d = Math.hypot(m.x - T.x, m.z - T.z);
    if (still) { /* hold */ }
    else if (m.role === 'healer') { const kp = kip; const ang = Math.atan2(kp.x - boss.x, kp.z - boss.z) + .6; const tx = boss.x + Math.sin(ang) * want, tz = boss.z + Math.cos(ang) * want; if (!danger(tx, tz)) moveTo(m, tx, tz, dt); }
    else if (d > want) moveTo(m, T.x, T.z, dt);
    else if (m.role === 'tank' && !boss.air) { /* hold the front */ }
    if (Math.hypot(m.x - T.x, m.z - T.z) <= want + .6) {
      const n = m.def.dps * dt;
      if (tgtAdd) dmgAdd(tgtAdd.id, n, m.id); else if (!boss.air) { const done = dmgBoss(n, m.id); if (done) m.hit = (m.hit || 0) + n; }
    }
  }
  function cutAnchor(i, by) { const an = st.anchors[i]; if (!an || an.cut) return; an.cut = true; st.patches.shift(); ev('cut', { i, by }); }

  // ---------- Kip (game: moved by the player; sim: a bot) ----------
  function kipBot(dt) {
    if (!alive(kip) || kip.cocoon > 0) return 0;
    if (kip.stay > 0) { kip.stay -= dt; return 1; }
    if (kip.evade) { if (moveTo(kip, kip.evade.x, kip.evade.z, dt)) kip.evade = null; return .3; }
    if (wideOn()) return dist(kip, boss) < 9 ? 1 : .6;
    // like a player would: help a downed ally up when nobody else is on it (uses kipAct, the same path as the game's tap point)
    if (!kip.ch) { const o = M.find(q => q.down && !q.claimed && q !== kip); if (o) { if (dist(kip, o) > 2) { moveTo(kip, o.x, o.z, dt); return 0; } o.claimed = 'kip'; kipAct('revive', o.id); } }
    if (kip.ch) return 0;
    // stay ~6 from the boss, out of danger
    const d = dist(kip, boss); if (!boss.air && (d > 7 || d < 4)) { const a = Math.atan2(kip.x - boss.x, kip.z - boss.z); moveTo(kip, boss.x + Math.sin(a) * 5.5, boss.z + Math.cos(a) * 5.5, dt); return .5; }
    return 1;
  }
  // Kip's own actions in the game (tap points): free a cocooned ally, help a downed ally up, cut a web anchor
  function kipAct(kind, ref) {
    if (!alive(kip) || kip.cocoon > 0) return false;
    if (kind === 'cut') { const an = st.anchors[ref]; if (!an || an.cut || st.patches.length === 0) return false; kip.ch = { kind, i: ref, t: D.patches.cut }; return true; }
    const o = M.find(q => q.id === ref); if (!o) return false;
    if (kind === 'free' && o.cocoon > 0) { kip.ch = { kind, who: ref, t: D.cocoon.free }; return true; }
    if (kind === 'revive' && o.down) { kip.ch = { kind, who: ref, t: D.down.revive }; return true; }
    return false;
  }
  function kipChannel(dt) {
    const c = kip.ch; if (!c) return; if (!alive(kip) || kip.cocoon > 0) { kip.ch = null; return; }
    const at = c.kind === 'cut' ? st.anchors[c.i] : M.find(q => q.id === c.who);
    if (!at || dist(kip, at) > 2.4) { kip.ch = null; ev('chStop', {}); return; }
    c.t -= dt; if (c.t > 0) return;
    if (c.kind === 'cut') cutAnchor(c.i, 'kip'); else if (c.kind === 'free') { at.cocoon = 0; ev('free', { who: at.id, by: 'kip' }); } else revive(at, D.down.reviveHp);
    kip.ch = null;
  }

  // ---------- main step ----------
  function step(dt, inp = {}) {
    if (st.result || !st.started) return;
    st.t += dt;
    if (inp.kip) { kip.x = inp.kip.x; kip.z = inp.kip.z; }
    if (inp.kipHp != null && alive(kip)) kip.hp = inp.kipHp;
    let kipUp = 1;
    if (opt.kipBot) kipUp = kipBot(dt);
    // Kip's damage in the sim (the game sends real hits through dmgBoss / dmgAdd)
    // the bot's own Latte heal (the game uses Kip's real skill and tonics): when low, on its cooldown
    if (opt.kipBot && alive(kip) && D.kip.selfHeal) { kip.shT = (kip.shT || 0) - dt; if (kip.shT <= 0 && kip.hp < .55) { kip.hp = Math.min(1, kip.hp + D.kip.selfHeal); kip.shT = D.kip.selfHealEvery; ev('heal', { who: 'kip', by: 'kip', pct: D.kip.selfHeal }); } }
    if (opt.kipBot && alive(kip) && kip.cocoon <= 0) { const add = st.adds.find(a => a.alive && dist(a, kip) < 9); const n = D.kip.dps * (opt.kipBot.dpsMul || 1) * kipUp * dt; if (add) dmgAdd(add.id, n, 'kip'); else dmgBoss(n, 'kip'); }
    if (st.result) return;
    kipChannel(dt);
    for (const m of M) {
      if (m.cocoon > 0) { m.cocoon -= dt; if (m.cocoon <= 0) { m.cocoon = 0; ev('free', { who: m.id, by: 'time' }); } }
      if (m.down) { m.downT += dt; }
      // a claim holds only while the helper is still channelling on this member (a helper that went down or got cocooned lets go)
      const helping = k => M.some(o => o.ch && o.ch.kind === k && o.ch.who === m.id && alive(o) && !(o.cocoon > 0));
      if (!m.down || !helping('revive')) m.claimed = null; if (!(m.cocoon > 0) || !helping('free')) m.claimedC = null;
      patchSlow(m);
    }
    for (const m of M) if (m.ally) allyThink(m, dt);
    if (st.result) return;
    // markers
    for (const mk of st.markers.slice()) { mk.t -= dt; if (mk.t <= 0) { resolve(mk); st.markers.splice(st.markers.indexOf(mk), 1); if (st.result) return; } }
    // adds
    for (const a of st.adds) {
      if (!a.alive) continue;
      const tg = M.filter(alive).reduce((p, c) => !p || dist(c, a) < dist(p, a) ? c : p, null); if (!tg) break;
      if (dist(a, tg) > 1.1) moveTo(a, tg.x, tg.z, dt, D.adds.speed * enr());
      a.cd -= dt; if (a.cd <= 0 && dist(a, tg) < 1.6) { const b = D.adds.bite; a.cd = b.cd; addMarker('bite', { ...b, label: 'Bite' }, { x: tg.x, z: tg.z, r: b.r, owner: a.id }); }
    }
    st.adds = st.adds.filter(a => a.alive || st.t - (a.deadT || (a.deadT = st.t)) < .1);
    // phase extras
    const P = ph();
    if (P.patches) { st.patchT -= dt; if (st.patchT <= 0) { st.patchT = D.patches.every / enr(); const r = (st.patches.length ? st.patches[st.patches.length - 1].r - D.patches.step : D.patches.r0); if (r > 5) { st.patches.push({ r }); ev('patch', { r }); } } }
    if (P.brood) { st.broodT -= dt; if (st.broodT <= 0) { st.broodT = P.brood; summon(2); } }
    if (boss.shieldT > 0) { boss.shieldT -= dt; if (boss.shieldT <= 0 && boss.shield > 0) { ev('pulse', {}); for (const m of M) if (alive(m)) hurt(m, D.shield.pulse, 'pulse'); boss.shield = 0; if (st.result) return; } }
    if (st.t > (boss.tauntEnd || 0)) { const tt = topThreat(); if (tt && tt.id !== boss.aggro) { boss.aggro = tt.id; ev('aggro', { who: tt.id }); } }
    bossThink(dt);
  }
  function bossThink(dt) {
    boss.moving = false;
    if (boss.goC) { const d = Math.hypot(boss.x, boss.z), s = AI.speed * 4 * dt; if (d <= s + .05) { boss.x = 0; boss.z = 0; const k = boss.goC; boss.goC = null; castWide(k); } else { boss.rot = Math.atan2(-boss.x, -boss.z); boss.x -= boss.x / d * s; boss.z -= boss.z / d * s; boss.moving = true; } return; }
    if (boss.air) { // silk bomb waves, then the slam
      const c = boss.cur, a = A[c.key]; c.next -= dt;
      if (c.wave < a.waves && c.next <= 0) { const pts = []; for (let i = 0; i < a.n; i++) { const live = M.filter(alive); const m = live.length && rand() < .55 ? live[Math.floor(rand() * live.length)] : null; const ang = rand() * 6.2832, rr = Math.sqrt(rand()) * (R - 2); pts.push(m ? [m.x + (rand() - .5) * 2, m.z + (rand() - .5) * 2] : [Math.cos(ang) * rr, Math.sin(ang) * rr]); } addMarker('bombs', a, { pts, r: a.r }); c.wave++; c.next = a.gap / spd(); }
      if (c.wave >= a.waves && c.next <= 0 && !boss.slam) { const tg = targetOf('far'); const s = A[a.then]; if (tg) { const mk = addMarker(a.then, s, { x: tg.x, z: tg.z, r: s.r }); boss.slam = mk.id; boss.slamX = tg.x; boss.slamZ = tg.z; } else boss.air = false; }
      if (boss.slam && !st.markers.some(m => m.id === boss.slam)) { boss.slam = null; boss.air = false; boss.cur = null; boss.busy = .9; }
      return;
    }
    boss.busy -= dt;
    const tg = targetOf('aggro');
    if (tg) { const d = dist(boss, tg); if (boss.busy <= 0 || !boss.cur) { if (d > AI.keep + .5 && boss.busy > -.01) { } } if (boss.busy > 0 && boss.cur && st.markers.some(m => m.id === boss.cur.mk)) return; if (d > AI.keep) { const dx = tg.x - boss.x, dz = tg.z - boss.z; boss.x += dx / d * Math.min(d - AI.keep, AI.speed * spd() * dt); boss.z += dz / d * Math.min(d - AI.keep, AI.speed * spd() * dt); boss.rot = Math.atan2(dx, dz); boss.moving = true; clampBoss(); } }
    if (boss.busy > 0) return;
    // pick the next attack of this phase whose cooldown is ready (in list order, rotating)
    const list = ph().attacks; boss.ix = boss.ix || 0;
    for (let k = 0; k < list.length; k++) {
      const key = list[(boss.ix + k) % list.length], a = A[key];
      if ((boss.cds[key] || 0) > st.t) continue;
      if (a.near && tg && dist(boss, tg) > a.near) continue;
      if (key === 'brood' && st.adds.filter(x => x.alive).length >= 4) continue;
      boss.ix = (boss.ix + k + 1) % list.length; bossAttack(key); return;
    }
    boss.busy = .2;
  }
  function begin() { if (st.started) return; st.started = true; st.phaseAt[0] = 0; ev('begin', { maxHp, party }); }
  const api = { D, M, kip, boss, st, party, maxHp, step, begin, dmgBoss, dmgAdd, kipAct, inside, alive,
    get result() { return st.result; },
    kipLocked: () => kip.down || kip.out || kip.cocoon > 0,
    kipMove: () => (kip.down || kip.out || kip.cocoon > 0 || kip.ch) ? 0 : kip.slow,
    drain: () => st.events.splice(0) };
  return api;
}
