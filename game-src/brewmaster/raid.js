// Raid Boss, the game view (WO-9 step 1, 21 Dec 2026). Imported by scene.js; it runs only in the Silk Arena map ('silkarena')
// when the game part 188-raid-look-lab set globalThis.__RAIDCFG = {id, allies, practice}. The rules live in raid-core.js and the
// numbers in data/raid-<boss>.json; this file draws them: ground markers before every hit, the boss, spiderlings, the two NPC
// allies (job-quest Anime models), web patches, cocoons, a raid HUD (boss bar, party frames, phase banner) and the result card.
// Kip fights with his own Brewmaster skills: his hits land on the boss entity like any monster, and the view hands the HP
// difference to the engine every frame. Nothing is saved or rewarded here (step 2 adds the server record).
import { createRaidCore } from './raid-core.js?w2';
import {widen,createWideFx,WIDE_TEXT} from './raid-wide.js?w2';/* arena-wide skills + raid camera, Look Lab ?raidwide (part 188-raidcam) */
import {grove} from './sylvara.js?w6';
import {tune,soundscape} from './silk-rules.js?s2';
const FILES = { silkarena: 'raid-weaver.json' };
const dataCache = {};
function loadData(id) {
  if (!dataCache[id]) dataCache[id] = fetch(new URL('./data/' + FILES[id] + '?syl3', import.meta.url)).then(r => { if (!r.ok) throw Error('raid data ' + r.status); return r.json(); });
  return dataCache[id];
}

export function createRaid(ctx) {
  const { T, world, p } = ctx, scene = ctx.scene, doc = globalThis.document;
  const cfg = globalThis.__RAIDCFG || {};
  const CX = ctx.CX, CZ = 0;
  let D = null, core = null, boss = null, adds = new Map(), pool = [], allies = new Map(), markers = new Map(), patchMesh = [], anchorRings = [], cocoons = new Map();
  let countdown = 5, dead = false, lastBossHp = 0, hud = null, resultShown = false, kipLying = false, bannerT = 0, hinted = false, failed = null;
  const audio=soundscape(), mode=cfg.mode||'Normal';
  let forest, resultTimer, cooldown=0, wide=null;
  const G = new T.Group(); G.name = 'raidView'; scene.add(G);
  const W = (x, z) => ({ x: CX + x, z: CZ + z });
  let gyLast = 0; const gy = (x, z) => { let h; try { h = world.K.h(x, z); } catch (e) { h = null; } if (!Number.isFinite(h)) h = gyLast; else gyLast = h; return h; };

  // ---------- materials and marker meshes ----------
  const fillM = () => new T.MeshBasicMaterial({ color: 0xff3b24, transparent: true, opacity: .22, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const edgeM = () => new T.MeshBasicMaterial({ color: 0xffd8a8, transparent: true, opacity: .9, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 });
  function fitGround(geo, ox, oz, lift) { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) + ox, z = a.getZ(i) + oz; a.setY(i, gy(x, z) + lift); } a.needsUpdate = true; geo.computeBoundingSphere(); }
  function flat(geo) { geo.rotateX(-Math.PI / 2); return geo; }
  function circleGeo(r, inner = 0) { return flat(inner ? new T.RingGeometry(inner, r, 48, 1) : new T.CircleGeometry(r, 40)); }
  function sectorGeo(r, deg, dx, dz) { const a0 = Math.atan2(dx, dz); const g = new T.BufferGeometry(); const pts = [0, 0, 0]; const n = 28; for (let i = 0; i <= n; i++) { const a = a0 - deg / 2 * Math.PI / 180 + i / n * deg * Math.PI / 180; pts.push(Math.sin(a) * r, 0, Math.cos(a) * r); } const idx = []; for (let i = 1; i <= n; i++) idx.push(0, i, i + 1); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setIndex(idx); return g; }
  function stripGeo(dx, dz, len, w, seg = 16) { const g = new T.BufferGeometry(), pts = [], idx = []; const nx = dz, nz = -dx; for (let i = 0; i <= seg; i++) { const t = -.4 + (len + .4) * i / seg; pts.push(dx * t + nx * w / 2, 0, dz * t + nz * w / 2, dx * t - nx * w / 2, 0, dz * t - nz * w / 2); if (i < seg) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); g.setIndex(idx); return g; }
  function markerMesh(mk) {
    const grp = new T.Group(); const at = W(mk.x, mk.z); const fill = fillM(), edge = edgeM(); const parts = [];
    const add = (geo, mat, ox, oz, lift) => { fitGround(geo, at.x + ox, at.z + oz, lift); const m = new T.Mesh(geo, mat); m.position.set(at.x + ox, 0, at.z + oz); m.renderOrder = 6; m.__pxSkip = 1; grp.add(m); parts.push(m); return m; };
    if (mk.shape === 'circle') { add(circleGeo(mk.r), fill, 0, 0, .1); add(circleGeo(mk.r, mk.r - .14), edge, 0, 0, .11); }
    else if (mk.shape === 'cone') { add(sectorGeo(mk.range, mk.deg, mk.dx, mk.dz), fill, 0, 0, .1); }
    else if (mk.shape === 'line') { add(stripGeo(mk.dx, mk.dz, mk.len, mk.w), fill, 0, 0, .1); add(stripGeo(mk.dx, mk.dz, mk.len, .1), edge, 0, 0, .11); }
    else if (mk.shape === 'lines') mk.dirs.forEach(([dx, dz]) => { add(stripGeo(dx, dz, mk.len, mk.w), fill, 0, 0, .1); add(stripGeo(dx, dz, mk.len, .08), edge, 0, 0, .11); });
    else if (mk.shape === 'rain') mk.pts.forEach(([px, pz]) => { add(circleGeo(mk.r), fill, px - mk.x, pz - mk.z, .1); add(circleGeo(mk.r, mk.r - .12), edge, px - mk.x, pz - mk.z, .11); });
    // the inner fill grows from the middle as the hit comes (a growing disc for circles and rain, a brighter fill for the rest)
    const grow = []; if (mk.shape === 'circle') grow.push(add(circleGeo(mk.r), fillM(), 0, 0, .12)); if (mk.shape === 'rain') mk.pts.forEach(([px, pz]) => grow.push(add(circleGeo(mk.r), fillM(), px - mk.x, pz - mk.z, .12)));
    grow.forEach(m => { m.material.opacity = .45; m.scale.set(.01, 1, .01); });
    G.add(grp); return { grp, fill, edge, grow, mk };
  }
  function dropMesh(o) { G.remove(o.grp); o.grp.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.dispose(); } }); }

  // ---------- allies (job-quest Anime models) ----------
  function allyModel(id) {
    try {
      const AC = globalThis.ANIME_CHARS, NPC = globalThis.__JOBQ && globalThis.__JOBQ.NPC && globalThis.__JOBQ.NPC[id];
      if (!AC || !NPC) return null;
      const sp = JSON.parse(JSON.stringify(AC.CAST[NPC.cast] || AC.CAST.bob)); if (NPC.patch) NPC.patch(sp);
      const A = AC.create(sp, { gammaOut: true }); A.root.traverse(q => { q.__pxSkip = 1; if (q.isMesh) q.castShadow = true; });
      A.root.scale.setScalar(1.4 * .95 / (sp.h || 1.6)); G.add(A.root); return A;
    } catch (e) { console.warn('[raid] ally model', id, e); return null; }
  }
  function cocoonMesh() { const m = new T.Mesh(new T.SphereGeometry(.62, 14, 10), new T.MeshLambertMaterial({ color: 0xf4f1ea, transparent: true, opacity: .88 })); m.scale.set(1, 1.55, 1); m.__pxSkip = 1; G.add(m); return m; }

  // ---------- HUD ----------
  const css = doc.createElement('style'); css.textContent =
    '#raidHud{position:fixed;inset:0;pointer-events:none;z-index:58;font:600 13px/1.25 Kanit,system-ui,sans-serif;color:#3b2a1c}' +
    '#raidHud .rb{position:absolute;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);width:min(560px,62vw);background:rgba(255,250,240,.9);border:2px solid #7a2418;border-radius:12px;padding:5px 10px 7px;box-shadow:0 3px 0 #5a3d2b}' +
    '#raidHud .rb b{font:800 15px Kanit,system-ui,sans-serif;color:#7a2418}#raidHud .rb span{float:right;font-size:12px;color:#6b5238}' +
    '#raidHud .bar{height:11px;border-radius:6px;background:#e8d9bf;overflow:hidden;position:relative;margin-top:3px;border:1px solid #b99a72}#raidHud .bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#ff7a5a,#c8341f)}' +
    '#raidHud .bar em{position:absolute;left:0;top:0;bottom:0;background:repeating-linear-gradient(45deg,#e8f6ff,#e8f6ff 4px,#9fd4ff 4px,#9fd4ff 8px);opacity:.95}' +
    '#raidHud .ticks{position:absolute;inset:0}#raidHud .ticks u{position:absolute;top:0;bottom:0;width:2px;background:#5a3d2b88}' +
    '#raidHud .pf{position:absolute;left:max(8px,env(safe-area-inset-left));top:120px;display:flex;flex-direction:column;gap:5px;width:170px}' +
    '#raidHud .pm{background:rgba(255,250,240,.88);border:2px solid #8a5a32;border-radius:10px;padding:3px 7px 5px}#raidHud .pm b{font:800 12.5px Kanit,system-ui,sans-serif}#raidHud .pm small{float:right;font-size:11px;color:#7a5a3a}' +
    '#raidHud .pm .bar{height:7px}#raidHud .pm .bar i{background:linear-gradient(#8fe07a,#3e9a3a)}#raidHud .pm.dn{opacity:.6;filter:grayscale(.6)}' +
    '#raidHud .bn{position:absolute;left:50%;top:30%;transform:translate(-50%,-50%);font:900 30px/1.1 Kanit,system-ui,sans-serif;color:#fff6e0;text-shadow:0 3px 0 #7a2418,0 0 12px #000a;text-align:center;transition:opacity .4s;white-space:nowrap}' +
    '#raidHud .bn small{display:block;font:700 16px Kanit,system-ui,sans-serif;color:#ffe7b0}' +
    '#raidHud .tag{position:absolute;transform:translate(-50%,-100%);text-align:center;white-space:nowrap;font:800 11px Kanit,system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000}' +
    '#raidHud .tag i{display:block;width:44px;height:5px;margin:2px auto 0;border-radius:3px;background:#0006;overflow:hidden}#raidHud .tag i b{display:block;height:100%;background:#7ae06a}' +
    'body.raidOn #h2quest,body.raidOn #h2track,body.raidOn #h2tr,body.raidOn #h2time,body.raidOn #h2wx,body.raidOn #h2ring .n{display:none!important}body.raidOn #rot#rot{top:max(4px,env(safe-area-inset-top,0px))!important;bottom:auto!important}'+
    '#raidCard{position:fixed;inset:0;z-index:2147480001;display:flex;align-items:center;justify-content:center;background:rgba(20,14,8,.5);font:600 14px/1.35 Kanit,system-ui,sans-serif;color:#3b2a1c}' +
    '#raidCard .c{width:min(440px,92vw);background:linear-gradient(#fffaf0,#f6e8cc);border:3px solid #8a5a32;border-radius:18px;box-shadow:0 8px 0 #5a3d2b;padding:14px 16px;text-align:center}' +
    '#raidCard h3{margin:0 0 4px;font:900 26px Kanit,system-ui,sans-serif;color:#7a2418}#raidCard p{margin:4px 0}#raidCard .rw{display:flex;gap:8px;justify-content:center;margin-top:12px}' +
    '#raidCard button{font:800 14px Kanit,system-ui,sans-serif;border-radius:10px;border:2px solid #5a3d2b;padding:8px 14px;cursor:pointer;background:#ffcf6b;color:#3b2a1c}#raidCard button.g{background:#fffaf0}';
  css.textContent+='#raidHud .rb{background:linear-gradient(115deg,#101e31f5,#39254bf5);border:1px solid #e9be85;box-shadow:0 6px 22px #100c22aa;color:#ffdfa9}#raidHud .rb b,#raidHud .rb span{color:#fff1cf}#raidHud .rb .bar i{background:linear-gradient(90deg,#933376,#eb6b91,#ffbe85)}#raidHud .silkCast{display:block;text-align:center;color:#acffe1;font:bold 13px system-ui}#raidHud .silkAct{pointer-events:auto;position:absolute;bottom:22%;left:50%;transform:translateX(-50%);padding:12px;background:#163337;color:#ffe2a6;border:1px solid #e4bb78;border-radius:16px}#raidHud .music{left:auto;right:12px;transform:none;bottom:46%}';
  doc.head.appendChild(css);
  doc.body.classList.add('raidOn'); hud = doc.createElement('div'); hud.id = 'raidHud'; hud.innerHTML = '<div class="rb" hidden><b></b><span></span><div class="bar"><i></i><em></em><div class="ticks"></div></div></div><div class="pf"></div><div class="bn"></div><div class="tags"></div>'; doc.body.appendChild(hud);
  const $h = s => hud.querySelector(s);
  $h('.rb').insertAdjacentHTML('beforeend','<strong class="silkCast"></strong>');
  hud.insertAdjacentHTML('beforeend','<button class="silkAct" hidden></button><button class="silkAct music">♫ Off</button>');
  const assist=$h('.silkAct'),music=$h('.music');
  music.onclick=()=>{if(music.textContent==='♫ On'){audio.close();music.textContent='♫ Off'}else if(audio.enable())music.textContent='♫ On'};
  function promptAction(){
   const k=core.kip,near=m=>Math.hypot(k.x-m.x,k.z-m.z)<2.35;
   const friend=core.M.find(m=>m!==k&&(m.down||m.cocoon>0)&&near(m));
   const anchor=core.st.patches.length?core.st.anchors.findIndex(a=>!a.cut&&near(a)):-1;
   assist.hidden=!!core.result||core.kipLocked()||(!friend&&anchor<0&&!k.ch);
   if(assist.hidden)return;
   const kind=friend?(friend.down?'revive':'free'):'cut';
   assist.textContent=k.ch?k.ch.kind+' · '+k.ch.t.toFixed(1)+'s':friend?kind+' '+friend.name:'Cut silk';
   assist.onclick=()=>{if(!k.ch)core.kipAct(kind,friend?friend.id:anchor)}
  }
  function banner(text, sub, secs = 2.2) { const b = $h('.bn'); b.innerHTML = text + (sub ? '<small>' + sub + '</small>' : ''); b.style.opacity = 1; bannerT = secs; }

  // ---------- start ----------
  async function start() {
    try { D = await loadData(cfg.id || 'silkarena'); } catch (e) { failed = e; console.warn('[raid]', e); banner('Raid data missing', 'Back to the pub and try again', 6); return; }
    if (dead) return;
    D=tune(D,mode);const RC=globalThis.__RAIDCAM,lab=!!(RC&&RC.on);if(lab)D=widen(D);forest=grove(T,G,CX,gy,lab?RC:null);if(lab)wide=createWideFx(T,G,CX,gy,D.arena.r);
    const lob = D.arena.lobby;
    core = createRaidCore(D, { allies: cfg.allies || [], practice: !!cfg.practice, block:ctx.block,kipInv: () => ctx.inv(), kipMit: () => ctx.mit() });
    // the boss waits in the middle; Kip and the team in the lobby
    boss = ctx.spawnBoss(W(core.boss.x, core.boss.z), D);
    if(boss.g)boss.g.visible=false;
    boss.hp = boss.max = core.boss.max; lastBossHp = boss.hp; boss.raidMul = D.kip.hitMul || 1;
    core.M.forEach(m => { if (!m.ally) return; const A = allyModel(m.id); allies.set(m.id, { A, m, tag: null }); });
    try { const pl = world.player; pl.x = CX + lob[0]; pl.z = CZ + lob[1]; } catch (e) { }
    // anchors and the arena edge ring of the fight
    (D.patches.anchors || []).forEach(([x, z]) => { const r = new T.Mesh(circleGeo(1.2, .95), new T.MeshBasicMaterial({ color: 0xbfe9ff, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); fitGround(r.geometry, CX + x, CZ + z, .12); r.position.set(CX + x, 0, CZ + z); r.__pxSkip = 1; G.add(r); anchorRings.push(r); });
    const ticks = $h('.ticks'); ticks.innerHTML = D.phases.slice(1).map(p => '<u style="left:' + (p.at * 100) + '%"></u>').join('');
    $h('.rb').hidden = false; $h('.rb b').textContent = D.boss + ' · Lv ' + D.lv + (cfg.practice ? ' · Practice' : '');
    banner(D.name, (cfg.practice ? 'Practice: phases 1-2, no reward · ' : '') + 'Get ready', 2.5);
    countdown = 2.5;
    if (!cfg.practice) try { globalThis.__RAIDLOOT && globalThis.__RAIDLOOT.start({ raid: cfg.id || 'silkarena', mode, job: ctx.job(), party: core.M.length }); } catch (e) { }
  }
  start();

  // ---------- per frame ----------
  // Shield Roar ring: a gold ring bursting out from Mudge
  const fx = [];
  function roarFx(at) { const m = new T.Mesh(circleGeo(1, .82), new T.MeshBasicMaterial({ color: 0xffd25a, transparent: true, opacity: .9, depthWrite: false, side: T.DoubleSide })); m.position.set(at.x, gy(at.x, at.z) + .15, at.z); m.renderOrder = 7; m.__pxSkip = 1; G.add(m); fx.push({ m, t: 0 }); }
  function fxTick(dt) { for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; const k = f.t / .8; f.m.scale.set(1 + k * 5, 1, 1 + k * 5); f.m.material.opacity = .9 * (1 - k); if (k >= 1) { G.remove(f.m); f.m.geometry.dispose(); f.m.material.dispose(); fx.splice(i, 1); } } }
  function tick(dt) {
    if (dead) return;
    fxTick(dt);
    if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $h('.bn').style.opacity = 0; }
    if (!core) return;
    const b=core.boss,cast=core.st.markers.find(m=>m.id===b.cur?.mk)||core.st.markers.find(m=>m.key!=='bite');
    forest.tick(dt,b,boss.p,cast,core.result?.win);
    if(!core.result)audio.tick(b.phase);
    cooldown-=dt;
    $h('.silkCast').textContent=b.shield>0?'BREAK  '+Math.ceil(b.shield)+' · '+b.shieldT.toFixed(1)+'s':cast?cast.label+' · '+cast.t.toFixed(1)+'s':'';
    promptAction();
    if (!core.st.started) {
      /* Paul, 23 Dec 2026: the boss waits until Kip lands the first hit (damage or a drained HP bar); no countdown */
      countdown -= dt; if (countdown <= 0 && !hinted) { hinted = true; banner('Attack when you are ready', 'She waits for your first hit', 3.2); }
      if (!(boss && boss.hp < lastBossHp)) { placeAllies(0); drawHud(); return; }
      core.begin(); banner('Fight!', 'Watch the red marks on the ground', 1.6);
    }
    // Kip's real hits on the boss and spiderlings, since the last frame
    if (boss && !core.result) { const d = lastBossHp - boss.hp; if (d > 0) { const took = core.dmgBoss(d, 'kip'); if (!took && core.boss.air) ctx.dmgTag?.(boss.p, 'immune'); } }
    for (const [id, e] of adds) { const a = core.st.adds.find(x => x.id === id); if (a && a.alive && e.__last != null) { const d = e.__last - e.hp; if (d > 0) core.dmgAdd(id, d, 'kip'); } }
    const pl = world.player, kx = pl.x - CX, kz = pl.z - CZ;
    const before = { x: kx, z: kz };
    const kipMax = ctx.max(); const hpIn = core.alive(core.kip) ? Math.max(0, ctx.getHp()) / kipMax : null;
    core.step(dt, { kip: { x: kx, z: kz }, kipHp: hpIn });
    // write the engine's answers back
    const k = core.kip;
    if (Math.hypot(k.x - before.x, k.z - before.z) > .05) { pl.x = CX + k.x; pl.z = CZ + k.z; }
    ctx.setHp(core.alive(k) ? Math.max(1, Math.round(k.hp * kipMax)) : 0);
    if (boss) { boss.hp = Math.max(core.result && core.result.win ? 0 : 1, Math.round(core.boss.hp)); lastBossHp = boss.hp; boss.p.x = CX + core.boss.x; boss.p.z = CZ + core.boss.z; ctx.ground(boss.p); boss.root.rotation.y = core.boss.rot; boss.p.y += core.boss.air ? 5.2 : 0; boss.root.visible = !core.result || !core.result.win; }
    syncAdds(); events(); drawMarkers(dt); placeAllies(dt); drawPatches(); kipPose(); drawHud();
    if (core.result && !resultShown) { resultShown = true; for (const [, o] of markers) dropMesh(o); markers.clear(); core.st.adds.forEach(a => a.alive = false); syncAdds(); resultTimer=setTimeout(showResult, 1400); }
  }
  function syncAdds() {
    for (const a of core.st.adds) {
      let e = adds.get(a.id);
      if (!e && a.alive) { e = pool.pop() || ctx.spawnAdd(W(a.x, a.z)); e.root.visible = true; e.el.hidden = false; e.hp = e.max = a.max; e.__raidAdd = a.id; adds.set(a.id, e); }
      if (!e) continue;
      if (!a.alive) { e.hp = 0; e.root.visible = false; e.el.hidden = true; adds.delete(a.id); pool.push(e); continue; }
      e.p.x = CX + a.x; e.p.z = CZ + a.z; ctx.ground(e.p); e.hp = Math.max(1, Math.round(a.hp)); e.__last = e.hp;
    }
    for (const [id, e] of adds) if (!core.st.adds.some(a => a.id === id)) { e.hp = 0; e.root.visible = false; e.el.hidden = true; adds.delete(id); pool.push(e); }
  }
  function drawMarkers(dt) {
    if (wide) wide.tick(dt, core.st.markers.filter(m => m.wide));
    const live = new Set(core.st.markers.map(m => m.id));
    for (const mk of core.st.markers) { if (mk.wide) continue; let o = markers.get(mk.id); if (!o) { o = markerMesh(mk); markers.set(mk.id, o); } const f = 1 - Math.max(0, mk.t) / mk.tele; o.fill.opacity = .18 + .32 * f; o.grow.forEach(m => m.scale.set(Math.max(.01, f), 1, Math.max(.01, f))); o.edge.opacity = .55 + .45 * Math.abs(Math.sin(performance.now() / 90)); }
    for (const [id, o] of markers) if (!live.has(id)) { dropMesh(o); markers.delete(id); }
    // the boss animates its wind-up while its marker is out
    if (boss) { const cur = core.boss.cur && core.st.markers.find(m => m.id === core.boss.cur.mk); const KIND = { stab: 'fan', spit: 'web', dash: 'rush', weblines: 'sweep', weblines2: 'sweep', cocoon: 'web', slam: 'web', cross: 'sweep', petals: 'sweep', nova: 'sweep' }; boss.forward = boss.forward || new T.Vector3(); boss.forward.set(Math.sin(core.boss.rot), 0, Math.cos(core.boss.rot)); boss.origin = boss.p; /* the monster VFX reads these during a wind-up */
      if (cur) { const cx = cur.shape === 'circle' ? cur.x : cur.shape === 'line' ? cur.x + cur.dx * Math.min(cur.len, 8) : core.boss.x, cz = cur.shape === 'circle' ? cur.z : cur.shape === 'line' ? cur.z + cur.dz * Math.min(cur.len, 8) : core.boss.z; boss.center = boss.center || new T.Vector3(); boss.center.set(CX + cx, gy(CX + cx, CZ + cz), CZ + cz); }
      if (cur) { boss.kind = KIND[cur.key] || 'fan'; boss.duration = cur.tele; boss.wind = Math.max(.001, cur.t); } else { boss.wind = 0; } boss.rmove = core.boss.moving; }
  }
  function placeAllies(dt) {
    for (const [id, o] of allies) {
      const m = o.m, at = W(m.x, m.z);
      if (o.A) { const r = o.A.root, px = r.position.x, pz = r.position.z; r.position.set(at.x, gy(at.x, at.z), at.z); const mv = Math.hypot(at.x - px, at.z - pz) > .01; if (mv) r.rotation.y = Math.atan2(at.x - px, at.z - pz); else if (boss && core.st.started) r.rotation.y = Math.atan2(boss.p.x - at.x, boss.p.z - at.z);
        r.rotation.z = m.down || m.out ? 1.45 : 0; r.position.y += m.down || m.out ? .25 : 0; try { o.A.update(dt, mv && !m.down ? 1.6 : 0); } catch (e) { } }
      let c = cocoons.get(id); if (m.cocoon > 0) { if (!c) { c = cocoonMesh(); cocoons.set(id, c); } c.visible = true; c.position.set(at.x, gy(at.x, at.z) + .9, at.z); } else if (c) c.visible = false;
    }
    let c = cocoons.get('kip'); if (core.kip.cocoon > 0) { if (!c) { c = cocoonMesh(); cocoons.set('kip', c); } c.visible = true; c.position.set(p.x, p.y + .9, p.z); } else if (c) c.visible = false;
  }
  let patchN = -1;
  function drawPatches() {
    if (core.st.patches.length !== patchN) { patchN = core.st.patches.length; patchMesh.forEach(m => { G.remove(m); m.geometry.dispose(); m.material.dispose(); }); patchMesh = [];
      core.st.patches.forEach(pt => { const g = circleGeo(pt.r, pt.r - D.patches.w); fitGround(g, CX, CZ, .06); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0xf1ecff, transparent: true, opacity: .42, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.position.set(CX, 0, CZ); m.__pxSkip = 1; G.add(m); patchMesh.push(m); }); }
    const on = core.st.patches.length > 0; core.st.anchors.forEach((a, i) => { const r = anchorRings[i]; if (r) r.material.opacity = on && !a.cut ? .55 + .35 * Math.sin(performance.now() / 200) : 0; });
  }
  function kipPose() {
    const k = core.kip, lie = k.down || k.out;
    if (lie !== kipLying) { kipLying = lie; try { ctx.kip.setExp(lie ? 'shy' : 'normal'); } catch (e) { } }
    ctx.hero.rotation.z = lie ? 1.45 : 0;
  }
  const NAME = { kip: 'Kip', mudge: 'Mudge', quill: 'Quill', coral: 'Coral' };
  function events() {
    for (const e of core.drain()) {
      const who = e.who && NAME[e.who] || '';
      if(e.type==='impact'&&wide&&WIDE_TEXT[e.key]&&globalThis.__RAIDCAM)globalThis.__RAIDCAM.shake=.35;
      if(e.type==='impact'&&e.key!=='bite'&&cooldown<=0){forest.burst();audio.cue('impact');cooldown=.14}
      if(e.type==='phase'||e.type==='cast')audio.cue(e.type);
      const at = e.who === 'kip' ? p : e.who && allies.get(e.who) && allies.get(e.who).A ? allies.get(e.who).A.root.position : null;
      if (e.type === 'hit' && e.who === 'kip') { ctx.dmgPop(p, Math.round(e.pct * ctx.max()), { hurt: 1 }); ctx.hurtFx(); }
      else if (e.type === 'hit' && at) ctx.dmgPop(at, Math.round(e.pct * 100), { hurt: 1 });
      else if (e.type === 'heal' && at) ctx.dmgPop(at, Math.round(e.pct * (e.who === 'kip' ? ctx.max() : 100)), { heal: 1 });
      else if (e.type === 'dodge' && at) ctx.dmgTag?.(at, 'dodge');
      else if (e.type === 'phase') banner('Phase ' + e.n + ' · ' + e.name, e.n === 2 ? 'Web lines pull you in · cut friends out of cocoons' : e.n === 3 ? 'Silk bombs from above · cut a web anchor to clear the floor' : 'Break the egg-sac shield before the Brood Cry!', 2.8);
      else if (e.type === 'shield') banner('Brood Cry!', 'Break the shield in ' + e.time + ' s', 2.4);
      else if (e.type === 'shieldBreak') banner('Shield broken!', '', 1.6);
      else if (e.type === 'pulse') banner('Brood Cry', 'The shield held…', 1.8);
      else if (e.type === 'down') banner(who + ' is down!', e.who === 'kip' ? 'A friend will help you up · ' + e.left + ' left' : 'Help them up: stand by them and tap', 1.8);
      else if (e.type === 'out') banner(who + ' is out', e.who === 'kip' ? '' : 'Back at the next phase', 1.8);
      else if (e.type === 'revive' && at) ctx.popup(at, who + ' is back up!', '#9dffcb');
      else if (e.type === 'coralRevive') banner('Tide Call!', 'Coral brings ' + (NAME[e.who] || '') + ' back', 1.6);
      else if (e.type === 'taunt') { banner('🛡️ ' + who + ': ' + (e.skill || 'Taunt') + '!', 'The Queen must fight ' + who + ' for ' + (D.threat ? D.threat.roarFor : 6) + ' s', 1.4); if (at) { ctx.popup(at, 'Shield Roar!', '#ffe08a'); roarFx(at); } }
      else if (e.type === 'aggro' && e.who === 'kip') banner('The Queen turns on Kip!', 'Too much damage drew her eye · Mudge will roar her back', 1.6);
      else if (e.type === 'cocoon' && at) ctx.popup(at, 'Cocooned!', '#f4f1ea');
      else if (e.type === 'free' && at) ctx.popup(at, 'Free!', '#bfe9ff');
      else if (e.type === 'cut') banner('Web anchor cut', 'The sticky floor pulls back', 1.4);
      else if (e.type === 'air') banner('The Queen climbs the web', 'Silk bombs! Keep moving', 1.8);
      else if (e.type === 'summon') ctx.popup(boss.p, 'Spiderlings!', '#ffd2f0');
      else if (e.type === 'wide') { const w = WIDE_TEXT[e.key], x = Array.isArray(w) ? w : w[e.first]; banner(x[0], x[1], 2.6); }
      else if (e.type === 'cast' && boss) ctx.popup(boss.p, e.label, '#ffe7b0');
    }
  }
  function frameHtml(m) { const st = m.out ? 'out' : m.down ? 'down' : m.cocoon > 0 ? 'cocoon' : ''; const role = m.id === 'kip' ? '☕' : D.allies[m.id].icon; return '<div class="pm' + (st === 'down' || st === 'out' ? ' dn' : '') + '"><b>' + role + ' ' + NAME[m.id] + (core.boss.aggro === m.id && !st ? ' 🎯' : '') + '</b><small>' + (st || Math.round(m.hp * 100) + '%') + '</small><div class="bar"><i style="width:' + Math.round(m.hp * 100) + '%"></i></div></div>'; }
  // the party list always starts just under the round minimap, whatever the screen or HUD size
  let layAt = 0;
  function layout() { const now = performance.now(); if (now < layAt) return; layAt = now + 400; const r = doc.getElementById('h2ring'), b = r && r.getBoundingClientRect(); if (b && b.height) { const t = Math.round(b.bottom + 12) + 'px', e = $h('.pf'); if (e.style.top !== t) e.style.top = t; } }
  /* Minimap of the fight (Paul, 23 Dec 2026: 'Minimap ให้เปนแผนที่ในฉาก raid'): drawn by part 188-map2 in the HUD ring while a raid runs.
     The whole floor fits; up = where the camera looks, so left on the map is left on the screen. face = Kip's heading (rotation.y). */
  function mini(x, S, yaw, face) {
    if (!core) return false;
    const c = S / 2, AR = D.arena.r, u = c * .88 / AR, st = core.st, b = core.boss, live = !core.result;
    const disc = (px, pz, r) => { x.moveTo(px + r, pz); x.arc(px, pz, r, 0, 6.2832); };
    const strip = (px, pz, dx, dz, len, w) => { const nx = -dz * w / 2, nz = dx * w / 2; x.moveTo(px + nx, pz + nz); x.lineTo(px + dx * len + nx, pz + dz * len + nz); x.lineTo(px + dx * len - nx, pz + dz * len - nz); x.lineTo(px - nx, pz - nz); x.closePath(); };
    x.save(); x.clearRect(0, 0, S, S); x.beginPath(); x.arc(c, c, c, 0, 6.2832); x.clip(); x.fillStyle = '#93ad55'; x.fillRect(0, 0, S, S);
    x.translate(c, c); x.scale(u, u); x.rotate(yaw);
    x.beginPath(); disc(0, 0, AR); x.fillStyle = '#1f3038'; x.fill(); x.lineWidth = .5; x.strokeStyle = '#d8b66a'; x.stroke();
    x.save(); x.beginPath(); disc(0, 0, AR); x.clip();
    x.strokeStyle = 'rgba(150,225,205,.35)'; x.lineWidth = .28; x.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; x.moveTo(-Math.sin(a) * AR, -Math.cos(a) * AR); x.lineTo(Math.sin(a) * AR, Math.cos(a) * AR); } disc(0, 0, AR * .36); disc(0, 0, AR * .7); x.stroke();
    for (const q of st.patches) { x.beginPath(); disc(0, 0, q.r - D.patches.w / 2); x.lineWidth = D.patches.w; x.strokeStyle = 'rgba(241,236,255,.35)'; x.stroke(); }
    if (live) for (const m of st.markers) {
      x.fillStyle = m.hold ? 'rgba(255,170,90,.3)' : 'rgba(255,74,48,.88)'; x.beginPath();
      if (m.shape === 'circle') disc(m.x, m.z, m.r);
      else if (m.shape === 'cone') { const a = Math.atan2(m.dz, m.dx), h = m.deg * Math.PI / 360; x.moveTo(m.x, m.z); x.arc(m.x, m.z, m.range, a - h, a + h); x.closePath(); }
      else if (m.shape === 'line') strip(m.x, m.z, m.dx, m.dz, m.len, m.w);
      else if (m.shape === 'lines') m.dirs.forEach(([dx, dz]) => strip(m.x, m.z, dx, dz, m.len, m.w));
      else if (m.shape === 'rain') m.pts.forEach(([px, pz]) => disc(px, pz, m.r));
      else if (m.shape === 'cross') { const s = Math.sin(m.a), k = Math.cos(m.a), L = AR * 2; strip(-s * AR, -k * AR, s, k, L, m.w); strip(-k * AR, s * AR, k, -s, L, m.w); }
      else if (m.shape === 'zones') for (const [p0, p1] of m.zones) { x.moveTo(p1, 0); x.arc(0, 0, p1, 0, 6.2832); if (p0 > 0) { x.moveTo(p0, 0); x.arc(0, 0, p0, 0, 6.2832, true); } }
      x.fill();
    }
    x.restore();
    const dot = (px, pz, r, f, line = '#fff') => { x.beginPath(); disc(px, pz, r); x.fillStyle = f; x.fill(); x.lineWidth = .5; x.strokeStyle = line; x.stroke(); };
    for (const a of st.anchors) if (!a.cut) dot(a.x, a.z, 1, '#e9f6ff', '#6f8f9a');
    for (const a of st.adds) if (a.alive) dot(a.x, a.z, .95, '#ff8a6a', '#5a1a14');
    if (live || !core.result.win) dot(b.x, b.z, 2.7, b.shield > 0 ? '#8fd4ff' : '#a04be0');
    const COL = { mudge: '#e0a53a', quill: '#5fb85a', coral: '#4aa8e0' };
    for (const m of core.M) if (m.ally) dot(m.x, m.z, 1.75, m.down || m.out ? '#77716a' : COL[m.id] || '#ddd', m.down ? '#ff4a3a' : '#fff');
    /* Kip: a white-edged orange arrow, on top */
    x.translate(world.player.x - CX, world.player.z - CZ); x.rotate(-face); x.beginPath(); x.moveTo(0, 3.1); x.lineTo(2.2, -2.2); x.lineTo(0, -1.1); x.lineTo(-2.2, -2.2); x.closePath(); x.lineJoin = 'round'; x.lineWidth = 1.3; x.strokeStyle = '#fff'; x.stroke(); x.fillStyle = '#ff8a1f'; x.fill();
    x.restore(); return true;
  }
  function drawHud() {
    if (!core) return;
    const b = core.boss; $h('.rb span').textContent = core.st.started ? 'Phase ' + b.phase + ' · ' + D.phases[b.phase - 1].name + ' · ' + fmt(core.st.t) + (core.st.t > D.enrage.at ? ' · ENRAGED' : '') : 'Attack to begin';
    layout();
    $h('.rb .bar i').style.width = (100 * b.hp / b.max) + '%'; $h('.rb .bar em').style.width = b.shield > 0 ? (100 * b.shield / b.max * 4) + '%' : '0';
    const html = core.M.map(frameHtml).join(''); const pf = $h('.pf'); if (pf.__h !== html) { pf.__h = html; pf.innerHTML = html; }
    // name + HP over each ally
    const tags = $h('.tags'); for (const [id, o] of allies) { if (!o.A) continue; if (!o.tag) { o.tag = doc.createElement('div'); o.tag.className = 'tag'; tags.appendChild(o.tag); } const m = o.m; const h = D.allies[id].icon + '<i><b style="width:' + Math.round(m.hp * 100) + '%"></b></i>'; if (o.tag.__h !== h) { o.tag.__h = h; o.tag.innerHTML = h; } try { ctx.place(o.tag, o.A.root.position, 2.1); } catch (e) { } }
  }
  const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function showResult() {
    if (dead) return; const r = core.result; const card = doc.createElement('div'); card.id = 'raidCard';
    const title = r.why === "practice" ? 'Practice done' : r.win ? 'Sylvara defeated!' : r.why === 'kip' ? 'Kip is out' : 'The team falls back';
    if(r.win)audio.cue('win');
    const sub=r.practice?(r.why==='practice'?'Practice complete · no loot':'Practice ended · no loot'):r.win?'<span class="loot"><span>Saving your rewards…</span></span>':'Nothing lost. Try another formation.';
    card.innerHTML = '<div class="c"><h3>' + title + '</h3><p>' + sub + '</p><p>Time ' + fmt(r.time) + ' · downs ' + r.downs + ' · party ' + r.party + '</p><p style="font-size:12px;color:#7a5a3a">Phase times: ' + r.phaseTimes.map((t, i) => (i + 1) + ': ' + fmt(t)).join(' · ') + '</p>' +
      '<div class="rw"><button class="g" data-x="pub">🍺 Back to the pub</button><button data-x="again">⚔️ Try again</button></div></div>';
    doc.body.appendChild(card);
    if (!r.practice) lootLine(r, card);
    card.querySelector('[data-x=pub]').onclick = () => { card.remove(); try { globalThis.__RAID && globalThis.__RAID.toPub && globalThis.__RAID.toPub(); } catch (e) { } };
    card.querySelector('[data-x=again]').onclick = () => { card.remove(); restart(); };
    globalThis.__RAIDRESULT = r;
  }
  /* rewards come from the server (part 188-raidloot): each piece is its own text node so the page translator can match it */
  function lootLine(r, card) {
    const LT = globalThis.__RAIDLOOT; const put = a => { const el = card.querySelector('.loot'); if (!el) return; el.innerHTML = ''; a.forEach((t, i) => { if (i) el.append(' · '); const s = doc.createElement('span'); s.textContent = t; el.append(s); }); };
    if (!LT) { put(['Rewards could not be saved this time']); return; }
    LT.finish(r).then(o => {
      if (!r.win) return; const L = o.loot;
      if (o.state !== 'ok' || !L) { put([{ cap: 'You have had today’s 3 rewards. Come back tomorrow!', signin: 'Sign in with Google to receive raid rewards', level: 'Raid rewards need Lv 30 on your account', boss: 'Beat Queen Weaver at Valley Bridge first to receive raid rewards', retry: 'No connection. Your rewards will be sent again soon' }[o.state] || 'Rewards could not be saved this time']); return; }
      put(['Raid rewards', 'Moon silk × ' + L.silk, 'Raid tokens × ' + L.token, 'Coins × ' + L.coins].concat(L.gear ? ['★★★ ' + L.gear.name] : [], L.card ? ['Queen Weaver card'] : []));
      if (L.card) try { const c = globalThis.__CARDREVEAL; if (c && c.on) { c.show('weaver_spider', 'Queen Weaver', L.card); const f = doc.getElementById('crfx'); if (f) f.style.zIndex = 2147480010; } } catch (e) { }
    });
  }
  function clear() {
    clearTimeout(resultTimer);wide?.dispose();wide=null;forest?.dispose();forest=null;audio.close();music.textContent='♫ Off';assist.hidden=true;
    for (const [, o] of markers) dropMesh(o); markers.clear();
    patchMesh.forEach(m => { G.remove(m); m.geometry.dispose(); m.material.dispose(); }); patchMesh = []; patchN = -1;
    anchorRings.forEach(r => { G.remove(r); r.geometry.dispose(); r.material.dispose(); }); anchorRings = [];
    for (const [, e] of adds) { e.hp = 0; e.root.visible = false; e.el.hidden = true; pool.push(e); } adds.clear();
    for (const [, o] of allies) { if (o.A) { G.remove(o.A.root); } if (o.tag) o.tag.remove(); } allies.clear();
    for (const [, c] of cocoons) { G.remove(c); c.geometry.dispose(); c.material.dispose(); } cocoons.clear();
    if (boss) { boss.hp = 0; boss.root.visible = false; boss.el.hidden = true; ctx.dropBoss(boss); boss = null; }
    ctx.hero.rotation.z = 0; kipLying = false;
  }
  function restart() { clear();ctx.setHp(ctx.max()); core = null; resultShown = false; globalThis.__RAIDRESULT = null; start(); }
  function dispose() { if (dead) return; dead = true; try { clear(); } catch (e) { } scene.remove(G); hud.remove(); css.remove(); doc.body.classList.remove('raidOn'); doc.getElementById('raidCard')?.remove(); if (globalThis.__RAIDRUN === api) globalThis.__RAIDRUN = null; }
  // the boss (and spiderlings) die only through the engine
  function lethal(e) { if (e === boss) { const d = lastBossHp - e.hp; if (d > 0) core && core.dmgBoss(d, 'kip'); e.hp = Math.max(1, Math.round(core ? core.boss.hp : 1)); lastBossHp = e.hp; } else if (e.__raidAdd) { core && core.dmgAdd(e.__raidAdd, e.__last || e.max, 'kip'); } }
  const api = {
    tick, lethal, dispose, restart, mini: (x, S, yaw) => mini(x, S, yaw, ctx.hero.rotation.y),
    get core() { return core; }, get failed() { return failed; },
    kipLocked:()=>!core||!!core.result||core.kipLocked()||!!core.kip.ch,
    kipMove: () => !core || !core.st.started || core.result ? 1 : core.kipMove(),
    act: (kind, ref) => !!core && core.kipAct(kind, ref),
    owns: e => e === boss || !!e.__raidAdd || pool.includes(e)
  };
  globalThis.__RAIDRUN = api;
  return api;
}
