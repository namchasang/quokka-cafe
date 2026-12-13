// Timber Town Look Lab check (13 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-timber.mjs <outdir=/tmp/timber> [gfx=high] [shots=1]
// Fresh game in __t.html?timber: builds Valley Bridge (tgorge), Mill Lake (tlow) and Timber Town (timber); screenshots each map (arrival,
// spots, wide, night); walks every gate both ways (Jarrah Forest -> Valley Bridge -> Mill Lake -> Timber Town); walks the bridge deck;
// plays the five furniture quests with the mini-games auto-won (TIMBER.autoWin) and checks each Deco Kit piece lands in S.cafeOwn/S.cafeInv;
// checks the daily order board; prints errors.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/timber', gfx = process.argv[3] || 'high', SHOTS = (process.argv[4] || '1') !== '0'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); if (/timber|Timber|EDGEMAP built t/.test(t)) console.log(t.slice(0, 200)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(g => { try { localStorage.setItem('qc-gfx', g); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } }, gfx);
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?timber`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;__EDGES.went=1;"); });
await pg.waitForTimeout(3000);
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
const clr = () => ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast,#scOv,.scene-card,#rtipOv').forEach(e=>e.style.display='none');try{hideOverlays()}catch(e){}");
const shot = async n => { if (!SHOTS) return; await clr(); await pg.waitForTimeout(2500); const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); };
const tp = (x, z) => ev(`(()=>{player.x=${x};player.z=${z};player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);updateCamera(0,true);})()`);
const R = { on: await ev('JSON.stringify({timber:__TIMBER.on,edges:__EDGES.on,url:location.search})') };
const MAPS = { tgorge: [[0, 10, 'bridge'], [-12, 22, 'lookout'], [0, -30, 'north']], tlow: [[-4, 10, 'jetty'], [8, -12, 'mill'], [24, 12, 'yard']], timber: [[0, 2, 'square'], [0, 20, 'lane'], [14, 22, 'bakery'], [-16, 6, 'inn']] };
for (const k of Object.keys(MAPS)) {
  await ev(`tripEnsure('${k}')`); await pg.waitForTimeout(1500);
  const [ax, az] = JSON.parse(await ev(`JSON.stringify(TRIPS['${k}'].K.arrive)`)); await tp(ax, az); await pg.waitForTimeout(6000); await shot(k + '_arrive');
  const cx = await ev(`TRIPS['${k}'].x1+(TRIPS['${k}'].x2-TRIPS['${k}'].x1)/2`);
  const info = JSON.parse(await ev(`JSON.stringify({zone:zoneOf(player.x),y:+player.mesh.position.y.toFixed(2),walk:TRIPS['${k}'].K.walk(player.x,player.z),tg:buildTargets().map(t=>t.label).slice(-10),calls:renderer.info.render.calls,tris:renderer.info.render.triangles})`));
  for (const [x, z, n] of MAPS[k]) { await tp(cx + x, z); await ev('zm=1.3'); await pg.waitForTimeout(3500); await shot(k + '_' + n); }
  await tp(ax, az - 6); await ev('zm=1.9'); await pg.waitForTimeout(3500); await shot(k + '_wide'); await ev('zm=1');
  info.gates = [];
  for (const g of JSON.parse(await ev(`JSON.stringify(__EDGES.gates.filter(g=>g.k==='${k}').map(g=>({id:g.id,to:g.to,at:__EDGES.place(g)})))`))) {
    if (!g.at) { info.gates.push(g.id + ': no spot'); continue; }
    await ev(`__EDGES.gates.forEach(g=>g.armed=true)`); await tp(g.at[0], g.at[1]); await pg.waitForTimeout(5000);
    const z = await ev('zoneOf(player.x)'); info.gates.push(g.id + ' -> ' + z + (z === g.to ? ' ok' : ' FAIL'));
    const back = JSON.parse(await ev(`JSON.stringify(__EDGES.place(__EDGES.gates.find(x=>x.id==='${g.to}>${k}')))`));
    if (back) { await ev(`__EDGES.gates.forEach(g=>g.armed=true)`); await tp(back[0], back[1]); await pg.waitForTimeout(5000); const z2 = await ev('zoneOf(player.x)'); info.gates.push(g.to + '>' + k + ' -> ' + z2 + (z2 === k ? ' ok' : ' FAIL')); }
  }
  R[k] = info;
}
/* the bridge: sample the deck end to end (walkable, height), and the gorge beside it (not walkable) */
R.bridge = JSON.parse(await ev(`(()=>{const K=TRIPS.tgorge.K,cx=5550,o=[];for(let z=18;z>=-20;z-=2)o.push([z,K.walk(cx,z)?1:0,+K.h(cx,z).toFixed(2),K.walk(cx+6,z)?1:0]);return JSON.stringify(o);})()`));
/* night in Timber Town */
await tp(5870, 12); await ev('S.time=1290;try{updateLight&&updateLight()}catch(e){}'); await ev('zm=1.6'); await pg.waitForTimeout(5000); await shot('timber_night'); await ev('S.time=600;zm=1');
/* morning mist on Mill Lake */
await tp(5710 - 4, 18); await ev('S.time=450'); await ev('zm=1.6'); await pg.waitForTimeout(4000); await shot('tlow_mist'); await ev('S.time=600;zm=1');
/* the five furniture quests, mini-games auto-won */
const Q = await ev(`(()=>{const T=__TIMBER,A=T.QA,log=[];T.autoWin=true;const clr=()=>{dlgQ=[];dlgDone=null;ui.dlg.hidden=true;};const st=id=>T.step(id);
  const go=(k)=>{A.to(k);};A.give(60);
  go('timber');A.talk('alder');clr();log.push('chest '+st('tt_chest'));buildTargets();log.push('chest '+st('tt_chest'));A.bench();clr();A.talk('alder');clr();log.push('chest '+st('tt_chest'));
  A.talk('bramble');clr();buildTargets();A.bench();clr();A.talk('bramble');clr();log.push('table '+st('tt_table'));
  go('tlow');A.talk('fennick');clr();buildTargets();const end=buildTargets().find(t=>/Soak/.test(t.label));if(end)end.act();
  return JSON.stringify(log);})()`);
/* the soak fade ends on a timer: wait for it (slow frames on software WebGL can hold it back) */
await pg.waitForFunction(() => window.__t.ev("__TIMBER.step('tt_rocker')") !== 2, null, { timeout: 20000, polling: 500 }).catch(() => {});
const Q2 = await ev(`(()=>{const T=__TIMBER,A=T.QA,log=[];const clr=()=>{dlgQ=[];dlgDone=null;ui.dlg.hidden=true;};const st=id=>T.step(id);log.push('rocker '+st('tt_rocker'));
  A.to('timber');A.steam();clr();A.bench();clr();A.to('tlow');A.talk('fennick');clr();log.push('rocker '+st('tt_rocker'));
  A.to('timber');A.talk('nell');clr();const P=buildTargets().filter(t=>/Nell’s plates/.test(t.label));P.forEach(p=>p.act());clr();buildTargets();A.bench();clr();A.talk('nell');clr();log.push('dresser '+st('tt_dresser'));
  A.talk('alder');clr();buildTargets();A.bench();clr();A.talk('alder');clr();log.push('bed '+st('tt_bed'));
  log.push('own '+['ttchest','tttable','ttrocker','ttdresser','ttbed'].map(k=>k+':'+(S.cafeOwn&&S.cafeOwn[k]?1:0)+'/'+((S.cafeInv||{})[k]||0)).join(' '));
  /* order board */const o=T.order();A.board();clr();A.chop(5);clr();A.to('tlow');A.chop(0);clr();A.chop(1);clr();A.to('timber');A.board();clr();log.push('order '+JSON.stringify(T.order()));
  log.push('sq targets '+['tt_chest','tt_bed'].map(id=>JSON.stringify(sqTarget(id))).join(' | '));T.autoWin=false;return JSON.stringify(log);})()`);
/* the ten extra furniture quests (MORE), in order */
const Q3 = await ev(`(()=>{const T=__TIMBER,A=T.QA,log=[];T.autoWin=true;const clr=()=>{dlgQ=[];dlgDone=null;ui.dlg.hidden=true;};const st=id=>T.step(id);
  const Z=g=>g==='fennick'||g==='chip'?'tlow':'timber';
  T.MORE.forEach(m=>{A.give(20);A.to(Z(m.giver));A.talk(m.giver);clr();buildTargets();A.to('timber');if(m.steam){A.steam();clr();}A.bench();clr();A.to(Z(m.giver));A.talk(m.giver);clr();
    log.push(m.id+' '+st(m.id)+'/'+T.QS[m.id].steps.length+' '+(S.cafeOwn[m.k]?'own':'NO'));});T.autoWin=false;return JSON.stringify(log);})()`);
R.quests = JSON.parse(Q).concat(JSON.parse(Q2)).concat(JSON.parse(Q3));
/* a real mini-game round: open, tap a few times, see it render */
await tp(5870 + 7.4, -2.8); await ev(`__TIMBER.beat({icon:'🪚',title:'Saw planks',hint:'QA',n:6,need:4,gap:.7},()=>{})`); await pg.waitForTimeout(1600); await shot('minigame');
await ev("document.getElementById('ttMG')&&document.getElementById('ttMG').remove();overlay=null");
/* the shed shows the pieces unlocked */
R.shed = await ev(`(()=>{try{tripEnsure('qshed');}catch(e){}return JSON.stringify(Object.keys(S.cafeInv||{}).filter(k=>/^tt/.test(k)));})()`);
R.world = JSON.parse(await ev('JSON.stringify(__WORLD.check())'));
console.log(JSON.stringify(R, null, 1)); console.log('errs', JSON.stringify(errs.slice(0, 10))); await b.close(); srv.close();
