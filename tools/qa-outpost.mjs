// Brick Outpost Look Lab check (13 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-outpost.mjs <outdir> [gfx=high]
// Fresh game in __t.html?outpost, drop Kip at the halt, screenshot the halt, the jetty, the wharf + crane, the lighthouse; test both ways out.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/outpost', gfx = process.argv[3] || 'high'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); if (/OUTPOST|outpost/.test(t)) console.log(t.slice(0, 300)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(g => { try { localStorage.setItem('qc-gfx', g); } catch (e) { } }, gfx);
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?outpost`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(3000);
await pg.evaluate(() => window.__t.ev("__OUTPOST.went=1;__OUTPOST.enter()")); await pg.waitForTimeout(14000);
const shot = async n => { await pg.evaluate(() => window.__t.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast,#scOv,.scene-card,#rtipOv').forEach(e=>e.style.display='none');try{hideOverlays()}catch(e){}")); await pg.waitForTimeout(2500);
  const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); };
const go = (x, z) => pg.evaluate(([x, z]) => window.__t.ev(`player.x=__OUTPOST.CX+${x};player.z=${z};player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);updateCamera(0,true);`), [x, z]);
const info = await pg.evaluate(() => window.__t.ev("JSON.stringify({zone:zoneOf(player.x),x:player.x,z:player.z,built:TRIPS.outpost.built,sea:!!__OUTPOST.SEA,I:!!__OUTPOST.I,reg:__WORLD.state('outpost'),chk:__WORLD.check(),walkJetty:TRIPS.outpost.K.walk(__OUTPOST.CX-4,-30),walkSea:TRIPS.outpost.K.walk(__OUTPOST.CX+40,-40),tg:buildTargets().map(t=>t.label).filter(l=>/Ferry|Shuttle|barge|Light/.test(l))})"));
console.log(info);
await shot('halt');
for (const [n, x, z, zm] of [['jetty', -4, -22, 1.6], ['wharf', 14, -4, 1.6], ['lighthouse', -36, -26, 1.8], ['overview', 0, -6, 2.4]]) { await go(x, z); await pg.evaluate(v => window.__t.ev('zm=' + v), zm); await shot(n); }
await pg.evaluate(() => window.__t.ev('zm=1')); await pg.setViewportSize({ width: 390, height: 844 }); await go(0, 6); await shot('phone');
const r = await pg.evaluate(() => window.__t.ev("(()=>{try{__OUTPOST.ferry();const n=document.querySelectorAll('#chList > *').length;hideOverlays();return n}catch(e){return String(e)}})()"));
console.log('ferry card items', r, 'errs', JSON.stringify(errs.slice(0, 8))); await b.close(); srv.close();
