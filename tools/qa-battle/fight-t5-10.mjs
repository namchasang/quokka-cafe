// Tests 5-10 for the battle scene (see the report).   node t5-10.mjs boss|death|skills|life|pause|journal|bike
import { start, mount, sleep } from './fight-lib.mjs';
const what = process.argv[2] || 'boss'; const H = await start();
const waitModels = async pg => { for (let i = 0; i < 40; i++) { const pend = await pg.evaluate(() => window.__BQA.foes.filter(f => f.ob && !f.brickModel && !f.skel).length); if (!pend) break; await sleep(500); } };
const fin = async (rec, pg, errs, net) => { rec.toasts = await pg.evaluate(() => [...new Set(window.QA.toasts)].slice(0, 10)).catch(() => 'page dead'); rec.errs = [...new Set(errs)].filter(e => !/favicon/.test(e)).map(e => e.slice(0, 400)).slice(0, 10); rec.net = [...new Set(net)].filter(e => !/favicon/.test(e)); console.log(JSON.stringify(rec)); await pg.close().catch(() => { }); };
// scan the host's shadow DOM (and pseudo elements) for anything that covers most of the viewport and paints something
const SCAN = () => { const host = document.getElementById('fieldBattle'); if (!host) return ['no host']; const out = [], W = innerWidth, Ht = innerHeight;
  const chk = (el, pseudo) => { const cs = getComputedStyle(el, pseudo || null); if (pseudo && (cs.content === 'none' || cs.content === 'normal')) return; if (cs.display === 'none' || cs.visibility === 'hidden') return; const r = el.getBoundingClientRect(); if (r.width < W * .9 || r.height < Ht * .9) return;
    const paints = [['bg', cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor], ['img', cs.backgroundImage !== 'none' && cs.backgroundImage.slice(0, 90)], ['filter', cs.filter !== 'none' && cs.filter], ['backdrop', cs.backdropFilter && cs.backdropFilter !== 'none' && cs.backdropFilter], ['shadow', cs.boxShadow !== 'none' && /inset/.test(cs.boxShadow) && cs.boxShadow.slice(0, 60)], ['mix', cs.mixBlendMode !== 'normal' && cs.mixBlendMode]].filter(a => a[1]);
    if (paints.length) out.push((el.id ? '#' + el.id : el.tagName + '.' + el.className) + (pseudo || '') + ' ' + JSON.stringify(paints) + ' pe=' + cs.pointerEvents + ' op=' + cs.opacity) };
  const walk = n => { for (const el of n.querySelectorAll('*')) { let hid = false; for (let a = el; a && a !== n; a = a.parentElement) if (a.hidden || getComputedStyle(a).display === 'none') { hid = true; break } if (hid) continue; chk(el); chk(el, '::before'); chk(el, '::after') } };
  chk(host); if (host.shadowRoot) walk(host.shadowRoot); return { hostHidden: host.hidden, hits: out } };

if (what === 'boss') {
  for (const [z, lv] of [['bsalt', 8], ['bsalt', 3], ['bflow', 34], ['bflow', 29], ['bdig', 44], ['bdig', 39], ['tgorge', 26], ['tgorge', 21]]) {
    const { pg, errs, net } = await H.page(); const rec = { test: 'boss', zone: z, lv }; const m = await mount(pg, z, { lv }); rec.mount = m.ok;
    if (m.ok === true) { await waitModels(pg);
      const r = await Promise.race([pg.evaluate(() => { const Q = window.__BQA, QA = window.QA, boss = Q.foes.find(f => f.k === 3); if (!boss) return { error: 'no boss' };
        for (const f of Q.foes) if (f !== boss) { f.hp = 0; f.root.visible = false; f.el.hidden = true; f.returnAt = Infinity }
        QA.world.player.x = boss.p.x; QA.world.player.z = boss.p.z + 5; QA.tick(1); Q.select(boss); Q.toggleHunt();
        const o = { boss: boss.name || 'Queen Weaver', bossLv: boss.level, hp: boss.max, model: boss.brickModel ? 'v2-glb(no clips)' : boss.skel ? 'skinned' : 'builtin', kinds: {}, phases: [], dmgTaken: 0, hits: 0, maxFrame: 0, clips: new Set(), far: 0 }; let ph = boss.phase, n = 0;
        while (Q.time < 420 && boss.hp > 0 && n < 14000) { n++; const before = Q.hp; const t0 = performance.now(); QA.tick(1); o.maxFrame = Math.max(o.maxFrame, performance.now() - t0);
          if (Q.hp < before) { o.dmgTaken += before - Q.hp; o.hits++ } Q.hp = Q.max(); Q.energy = Math.max(Q.energy, 60);
          if (boss.wind > 0 && boss.kind) o.kinds[boss.kind] = (o.kinds[boss.kind] || 0) + 1; if (boss.phase !== ph) { ph = boss.phase; o.phases.push([ph, +Q.time.toFixed(1)]) } if (boss.skel) o.clips.add(boss.skel.cur);
          o.far = Math.max(o.far, boss.p.distanceTo(boss.home)); if (Q.ended) break }
        o.clips = [...o.clips]; o.seconds = +Q.time.toFixed(1); o.killed = boss.hp <= 0; o.bossHpLeft = Math.round(boss.hp); o.ended = Q.ended; o.kipLv = Q.data.lv; o.coins = Q.data.coins; o.maxFrame = +o.maxFrame.toFixed(1); o.far = +o.far.toFixed(1); o.kipMax = Q.max(); o.dmgTaken = Math.round(o.dmgTaken); o.exit = QA.calls.exit; o.rpc = (QA.rpcCalls || []).length; o.bag = Q.data.bag; o.ob = Q.data.ob; return o }), new Promise(r => setTimeout(() => r({ TIMEOUT: '240 s wall' }), 240000))]);
      Object.assign(rec, r); }
    await fin(rec, pg, errs, net); }
}
if (what === 'death') {
  for (const [z, lv] of [['bdig', 1], ['tgorge', 5]]) {
    const { pg, errs, net } = await H.page(); const rec = { test: 'death', zone: z, lv }; const m = await mount(pg, z, { lv }); rec.mount = m.ok; await waitModels(pg);
    rec.fight = await pg.evaluate(() => { const Q = window.__BQA, QA = window.QA; const f = Q.foes.filter(f => f.k !== 3).sort((a, b) => a.p.distanceTo(Q.p) - b.p.distanceTo(Q.p))[0]; QA.world.player.x = f.p.x; QA.world.player.z = f.p.z + 3; QA.tick(1); Q.select(f); Q.toggleHunt(); let n = 0; const hp0 = Q.hp;
      while (!Q.ended && n < 9000) { QA.tick(1); n++ } const at = { t: +Q.time.toFixed(1), ended: Q.ended, hp: Q.hp, hp0, exit: JSON.stringify(QA.calls.exit), pub: QA.calls.pub, autoHunt: Q.autoHunt, write: QA.calls.write, savedHealth: QA.cur.lastWrite && QA.cur.lastWrite.health };
      // keep the frames running after death like the real game would until leave() is called
      const pos = Q.foes.map(f => f.p.x + f.p.z).join(); QA.tick(90); at.monstersMoveAfterDeath = pos !== Q.foes.map(f => f.p.x + f.p.z).join(); at.hpAfter3s = Q.hp; at.exitAfter = QA.calls.exit.length; at.modalHidden = document.getElementById('fieldBattle').shadowRoot.getElementById('modal')?.hidden; return at });
    // what the real game does on exit(true): leave() -> abort, remove; then the player comes back later: remount with the saved state
    rec.remount = await pg.evaluate(async ([z]) => { const QA = window.QA, st = QA.cur.lastWrite ? JSON.parse(JSON.stringify(QA.cur.lastWrite)) : null; QA.unmount(); await QA.mount(z, { state: st || {}, lv: st?.lv || 1 }); await new Promise(r => setTimeout(r, 1500)); const Q = window.__BQA; QA.tick(30); return { savedState: st && { lv: st.lv, health: st.health, coins: st.coins }, foes: Q.foes.length, hp: Q.hp, max: Q.max(), ended: Q.ended, autoHunt: Q.autoHunt } }, [z]).catch(e => 'ERR ' + e.message);
    await fin(rec, pg, errs, net); }
}
if (what === 'skills') {
  for (const job of [3, 0, 1, 2]) {
    const { pg, errs, net } = await H.page(); const rec = { test: 'skills', zone: 'tgorge', job }; const m = await mount(pg, 'tgorge', { lv: 26, job, state: { tonics: { health: 2, stamina: 2 } } }); rec.mount = m.ok; await waitModels(pg);
    rec.jobAfterMount = await pg.evaluate(() => { const Q = window.__BQA, QA = window.QA; const f = Q.foes.filter(f => f.k !== 3).sort((a, b) => a.p.distanceTo(Q.p) - b.p.distanceTo(Q.p))[0]; QA.world.player.x = f.p.x; QA.world.player.z = f.p.z + 5; QA.tick(1); Q.select(f); window.__tgt = f; f.max = f.hp = 1e6; return Q.data.job });
    const snap = () => pg.evaluate(() => { const Q = window.__BQA, f = window.__tgt; return { hp: Q.hp, en: +Q.energy.toFixed(1), fhp: Math.round(f.hp), auto: Q.autoHunt, ton: JSON.stringify(Q.data.tonics), hb: JSON.stringify(Q.data.hotbar) } });
    const press = async (key, label, pre) => { if (pre) await pg.evaluate(pre); const a = await snap(); await pg.keyboard.press(key); await pg.evaluate(() => window.QA.tick(75)); const b = await snap(); return `${label}: en ${a.en}->${b.en} foeHp-${a.fhp - b.fhp} kipHp ${a.hp}->${b.hp} auto ${a.auto}->${b.auto} ton ${a.ton}->${b.ton}` + (a.hb !== b.hb ? ' hotbar ' + a.hb + '->' + b.hb : '') };
    rec.steps = [];
    for (const k of ['1', '2', '3', '4']) for (let i = 0; i < 2; i++) rec.steps.push(await press(k, 'key' + k + ' full#' + i, '(()=>{const Q=window.__BQA;Q.energy=100;if("' + k + '"==="4")Q.hp=Math.round(Q.max()*.3)})()'));
    for (const k of ['1', '2', '3', '4']) rec.steps.push(await press(k, 'key' + k + ' EMPTY stamina', '(()=>{window.__BQA.energy=0})()'));
    rec.steps.push(await press('j', 'key J (attack)', '(()=>{window.__BQA.energy=100})()'));
    rec.steps.push(await press('Shift', 'key Shift (dodge)'));
    rec.evadeBtn = await pg.evaluate(() => { const sr = document.getElementById('fieldBattle').shadowRoot, ev = sr.getElementById('evade'); if (!ev) return 'no #evade'; const cs = getComputedStyle(ev), r = ev.getBoundingClientRect(); const before = ev.outerHTML.length + ev.className; ev.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); window.QA.tick(3); return { display: cs.display, hidden: ev.hidden, rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)], changed: before !== ev.outerHTML.length + ev.className } });
    rec.steps.push(await press('5', 'key5 health tonic (hp low)', '(()=>{const Q=window.__BQA;Q.hp=50})()'));
    rec.steps.push(await press('5', 'key5 again', '(()=>{const Q=window.__BQA;Q.hp=50})()'));
    rec.steps.push(await press('5', 'key5 EMPTY tonics', '(()=>{const Q=window.__BQA;Q.hp=50})()'));
    rec.steps.push(await press('6', 'key6 stamina tonic', '(()=>{const Q=window.__BQA;Q.energy=10})()'));
    rec.steps.push(await press('6', 'key6 full stamina', '(()=>{const Q=window.__BQA;Q.energy=100})()'));
    for (const k of ['7', '8', '9', '0']) rec.steps.push(await press(k, 'key' + k + ' empty slot'));
    rec.steps.push(await press('Space', 'Space (auto attack on)')); rec.steps.push(await press('Escape', 'Escape (cancel)'));
    rec.hotbar = await pg.evaluate(() => { const hb = document.getElementById('fieldBattle').shadowRoot.getElementById('hotbar'); return hb ? { hidden: hb.hidden, n: hb.children.length, html: [...hb.children].map(b => b.className + ':' + b.textContent).join('|') } : 'no #hotbar' });
    await fin(rec, pg, errs, net); if (job !== 3) continue; }
}
if (what === 'life') {
  const { pg, errs, net } = await H.page(); const rec = { test: 'lifecycle', cycles: [] }; const cdp = await pg.context().newCDPSession(pg);
  const listeners = async () => { const o = {}; for (const expr of ['window', 'document', 'document.body']) { const { result } = await cdp.send('Runtime.evaluate', { expression: expr }); const { listeners } = await cdp.send('DOMDebugger.getEventListeners', { objectId: result.objectId }); o[expr] = listeners.length + ':' + [...new Set(listeners.map(l => l.type))].join(',') } return o };
  const base = async () => pg.evaluate(() => ({ hosts: document.querySelectorAll('#fieldBattle').length, bodyKids: document.body.children.length, headStyles: document.head.querySelectorAll('style').length, sceneKids: window.QA.scene.children.length, iv: window.__cnt.iv.size, ivFired: window.__cnt.ivFired, rafQ: window.__cnt.rafQ.length, rafCalls: window.__cnt.rafCalls, onkey: typeof window.onkeydown + '/' + typeof window.onblur, bodyClass: document.body.className, glCtx: document.querySelectorAll('canvas').length, heap: Math.round((performance.memory?.usedJSHeapSize || 0) / 1e6) }));
  rec.before = { ...(await base()), listeners: await listeners() };
  const zs = ['tgorge', 'bsalt', 'tgorge', 'bdig', 'bflow'];
  for (let c = 0; c < 5; c++) { const z = zs[c]; const m = await mount(pg, z, { lv: 26 }); if (m.ok !== true) { rec.cycles.push({ z, mount: m.ok }); break } await sleep(c % 2 ? 2500 : 150); // odd cycles let the models load, even cycles abort while the GLBs are still loading
    const mid = await pg.evaluate(() => { const Q = window.__BQA, QA = window.QA; const f = Q.foes.filter(f => f.k !== 3).sort((a, b) => a.p.distanceTo(Q.p) - b.p.distanceTo(Q.p))[0]; QA.world.player.x = f.p.x; QA.world.player.z = f.p.z + 4; QA.tick(1); Q.toggleHunt(); for (let i = 0; i < 240; i++) { Q.hp = Q.max(); QA.tick(1) } return { foes: Q.foes.length, kids: QA.cur.holder.children.length, models: Q.foes.filter(f => f.brickModel).length, shadowKids: QA.cur.host.shadowRoot.querySelectorAll('*').length } });
    const lMid = await listeners();
    const after = await pg.evaluate(() => { const QA = window.QA, C = window.__cnt, holder = QA.cur.holder, Q = window.__BQA; const raf0 = C.rafCalls, iv0 = C.ivFired; QA.unmount(); const t0 = Q.time, pos = Q.foes.map(f => f.p.x).join(); for (let i = 0; i < 60; i++) QA.tick(1);
      let geo = 0; holder.traverse(o => { if (o.geometry) geo++ }); return { holderKidsLeft: holder.children.length, meshesLeft: geo, rafCallsAfterAbort: C.rafCalls - raf0, timeAdvancedAfterAbort: +(Q.time - t0).toFixed(2), foesMovedAfterAbort: pos !== Q.foes.map(f => f.p.x).join(), bodyClass: document.body.className } });
    await sleep(700); const b = await base(); after.ivFiredIn700msAfterAbort = b.ivFired - (await pg.evaluate(() => window.__cnt.ivFired)) ; rec.cycles.push({ z, mid, listenersMid: lMid, after, state: b, listenersAfter: await listeners() }); }
  await sleep(1200); rec.end = await base(); const iv1 = rec.end.ivFired; await sleep(1500); rec.intervalFiresIn1500msAfterAllUnmounted = (await base()).ivFired - iv1;
  await fin(rec, pg, errs, net);
}
if (what === 'pause') {
  const { pg, errs, net } = await H.page(); const rec = { test: 'pause', zone: 'tgorge' }; await mount(pg, 'tgorge', { lv: 26 }); await waitModels(pg);
  await pg.evaluate(() => { const Q = window.__BQA, QA = window.QA; const f = Q.foes.filter(f => f.k !== 3).sort((a, b) => a.p.distanceTo(Q.p) - b.p.distanceTo(Q.p))[0]; QA.world.player.x = f.p.x; QA.world.player.z = f.p.z + 3; QA.tick(1); Q.select(f); Q.toggleHunt(); for (let i = 0; i < 150; i++) QA.tick(1);
    // switch to REAL requestAnimationFrame for the pause test
    const C = window.__cnt; C.real = true; const q = C.rafQ.splice(0); for (const cb of q) window.__realRaf(cb); window.__heal = setInterval(() => { Q.hp = Q.max() }, 50) });
  await sleep(3000);
  const S = () => pg.evaluate(() => { const Q = window.__BQA; return { time: +Q.time.toFixed(2), hp: Q.hp, foes: Q.foes.map(f => [+f.p.x.toFixed(2), +f.p.z.toFixed(2), Math.round(f.hp)]), kip: [+Q.p.x.toFixed(2), +Q.p.z.toFixed(2)], hostHidden: document.getElementById('fieldBattle').hidden } });
  const a = await S(); await pg.evaluate(() => { clearInterval(window.__heal); window.QA.pausedFlag = true }); await sleep(500); const p0 = await S(); await sleep(30000); const p1 = await S();
  await pg.evaluate(() => { window.QA.pausedFlag = false }); await sleep(250); const r = await S();
  const diff = (x, y) => ({ dTime: +(y.time - x.time).toFixed(2), kipHp: x.hp + '->' + y.hp, maxFoeMove: +Math.max(...x.foes.map((f, i) => Math.hypot(f[0] - y.foes[i][0], f[1] - y.foes[i][1]))).toFixed(2), foeHpLost: x.foes.reduce((s, f, i) => s + Math.max(0, f[2] - y.foes[i][2]), 0), kipMove: +Math.hypot(x.kip[0] - y.kip[0], x.kip[1] - y.kip[1]).toFixed(2) });
  rec.running3s = { time: a.time, hostHidden: a.hostHidden }; rec.duringPause30s = { ...diff(p0, p1), hostHidden: p1.hostHidden }; rec.first250msAfterResume = { ...diff(p1, r), hostHidden: r.hostHidden };
  await fin(rec, pg, errs, net);
}
if (what === 'journal') {
  for (const [z, o] of [['island', { journalOnly: true }], ['island', { journalOnly: true, viewOnly: true }], ['fernpub', { journalOnly: true }], ['tgorge', {}], ['bsalt', {}]]) {
    const { pg, errs, net } = await H.page(); const rec = { test: 'journal/overlay', zone: z, opts: o }; const m = await mount(pg, z, { lv: 26, ...o }, false); rec.mount = m.ok; await sleep(2500);
    await pg.evaluate(() => { window.QA.tick(90) }); rec.foes = await pg.evaluate(() => window.__BQA ? window.__BQA.foes.length : 'no BQA'); rec.holderKids = await pg.evaluate(() => { let n = 0, vis = 0; window.QA.cur.holder.traverse(o => { if (o.isMesh) { n++; if (o.visible) vis++ } }); return n + ' meshes' });
    rec.heroVisible = await pg.evaluate(() => window.__BQA.hero.visible); rec.scan = await pg.evaluate(SCAN);
    rec.hudPixel = await pg.evaluate(() => { const e = document.elementFromPoint(100, 40); return e ? (e.id || e.tagName) : null });
    rec.visibleUi = await pg.evaluate(() => { const sr = document.getElementById('fieldBattle').shadowRoot; return [...sr.querySelectorAll('[id]')].filter(el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 4 && r.height > 4 && cs.visibility !== 'hidden' && cs.display !== 'none' && el.checkVisibility?.() }).map(el => el.id + '(' + Math.round(el.getBoundingClientRect().width) + 'x' + Math.round(el.getBoundingClientRect().height) + ')').slice(0, 40).join(' ') });
    await pg.evaluate(() => window.QA.render(0, 9, 12, 0, 1, 0)); await pg.screenshot({ path: `/tmp/qa-b/ui-${z}-${o.viewOnly ? 'view' : o.journalOnly ? 'journal' : 'battle'}.png` });
    await fin(rec, pg, errs, net); }
}
if (what === 'bike') {
  const { pg, errs, net } = await H.page(); const rec = { test: 'two Kips on a bike (battle side)' };
  await pg.evaluate(() => { window.__CRIT3 = { list: [] } }); await mount(pg, 'bsalt', { lv: 26, bike: true }); await sleep(1500);
  rec.result = await pg.evaluate(() => { const Q = window.__BQA, QA = window.QA; QA.world.player.bike = true; QA.tick(5); const a = { bike: QA.world.player.bike, globalCRIT3: !!window.__CRIT3, battleKipVisible: Q.hero.visible }; QA.world.player.x = 3; QA.tick(30); a.afterMoving = Q.hero.visible; a.bikeStill = QA.world.player.bike; return a });
  await fin(rec, pg, errs, net);
}
await H.close();
