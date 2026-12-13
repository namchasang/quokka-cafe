// Edge gates + edge maps Look Lab check (13 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-edges.mjs <outdir> [maps=srps,bsalt,bdig] [gfx=high]
// Fresh game in __t.html?edges; for each edge map: drop Kip at its arrival spot, screenshot, then walk onto every gate of that map and
// check Kip lands in the gate's target zone; also walks through the main map's gate to it.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/edges', maps = (process.argv[3] || 'srps,bsalt,bdig').split(','), gfx = process.argv[4] || 'high'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); if (/EDGEMAP|edges|edgemaps|CBD2/.test(t)) console.log(t.slice(0, 300)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(g => { try { localStorage.setItem('qc-gfx', g); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } }, gfx);
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?edges`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(3000);
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
const clr = () => ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast,#scOv,.scene-card,#rtipOv').forEach(e=>e.style.display='none');try{hideOverlays()}catch(e){}");
const shot = async n => { await clr(); await pg.waitForTimeout(2500); const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); };
const tp = (x, z) => ev(`(()=>{player.x=${x};player.z=${z};player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);updateCamera(0,true);})()`);
const settle = async () => { await pg.waitForTimeout(1500); for (let i = 0; i < 40 && await ev('transit'); i++) await pg.waitForTimeout(500); await pg.waitForTimeout(1500); };/* the first switch into a big old town (Fremantle) can take 6+ s on software WebGL */
const report = {};
for (const k of maps) {
  await ev(`tripEnsure('${k}')`); await pg.waitForTimeout(1500);
  const a = await ev(`JSON.stringify(TRIPS['${k}'].K.arrive)`); const [ax, az] = JSON.parse(a); await tp(ax, az); await pg.waitForTimeout(6000); await shot(k + '_arrive');
  const info = JSON.parse(await ev(`JSON.stringify({zone:zoneOf(player.x),walk:TRIPS['${k}'].K.walk(player.x,player.z),tg:buildTargets().map(t=>t.label).slice(-8)})`));
  /* each gate of this map: place, walk onto it, see where Kip ends up */
  const gates = JSON.parse(await ev(`JSON.stringify(__EDGES.gates.filter(g=>g.k==='${k}').map(g=>({id:g.id,to:g.to,at:__EDGES.place(g)})))`));
  info.gates = [];
  for (const g of gates) { if (!g.at) { info.gates.push(g.id + ': no spot'); continue; }
    await clr(); await ev(`__EDGES.gates.forEach(g=>g.armed=true)`); await tp(g.at[0], g.at[1]); await settle();
    const z = await ev('zoneOf(player.x)'); info.gates.push(g.id + ' -> ' + z + (z === g.to ? ' ok' : ' FAIL'));
    await shot(k + '_via_' + g.to);
    /* and back through the peer gate */
    const back = JSON.parse(await ev(`JSON.stringify(__EDGES.place(__EDGES.gates.find(x=>x.id==='${g.to}>${k}')))`));
    if (back) { await clr(); await ev(`__EDGES.gates.forEach(g=>g.armed=true)`); await tp(back[0], back[1]); await settle(); const z2 = await ev('zoneOf(player.x)'); info.gates.push(g.to + '>' + k + ' -> ' + z2 + (z2 === k ? ' ok' : ' FAIL')); }
    else info.gates.push(g.to + '>' + k + ': no spot'); }
  report[k] = info;
  const SPOT = { srps: [[0, -4, 'bridge'], [26, 22, 'camp']], bsalt: [[0, -2, 'lake'], [-26, 22, 'club']], bdig: [[0, -6, 'hut'], [-16, -6, 'shaft']], fharb: [[-8, -10, 'pens'], [10, 29, 'market'], [-10, 29, 'yard'], [2, 38, 'chippy']], fsouth: [[-8, 6, 'tower'], [10, -9, 'kiosk'], [-10, -9, 'castle'], [20, 4, 'park']], fmkt: [[0, 4, 'cart'], [0, -4, 'stalls']], cbd2: [[0, -1, 'terrace'], [28, 0, 'bell'], [-40, -8, 'park'], [20, 9, 'river']], sjar: [[-14, 0, 'hollow']], sdam: [[-10, 2, 'deck']], sscarp: [[-4, 6, 'lookout']], bflow: [[-4, -8, 'rock']], fleigh: [[10, 6, 'beach']], fmole: [[-34, 2, 'light']], cnb: [[0, -12, 'market']], cep: [[4, -24, 'cove']], ckp: [[8, 25, 'lookout'], [-16, -28, 'walk']] }[k] || [];
  for (const [x, z, n] of SPOT) { const cx = await ev(`TRIPS['${k}'].x1+(TRIPS['${k}'].x2-TRIPS['${k}'].x1)/2`); await tp(cx + x, z); await ev('zm=1.4'); await pg.waitForTimeout(3500); await shot(k + '_' + n); }
  await tp(ax, az); await ev('zm=1.8'); await pg.waitForTimeout(3000); await shot(k + '_wide'); await ev('zm=1');
}
report.check = JSON.parse(await ev('JSON.stringify(__WORLD.check())'));
console.log(JSON.stringify(report, null, 1)); console.log('errs', JSON.stringify(errs.slice(0, 8))); await b.close(); srv.close();
