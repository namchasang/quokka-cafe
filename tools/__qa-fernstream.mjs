// Edge gates + edge maps Look Lab check (13 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-edges.mjs <outdir> [maps=srps,bsalt,bdig] [gfx=high]
// Fresh game in __t.html?edges${process.env.Q||'&fernstream&nostartcover&startisland'}; for each edge map: drop Kip at its arrival spot, screenshot, then walk onto every gate of that map and
// check Kip lands in the gate's target zone; also walks through the main map's gate to it.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/fst', gfx = process.argv[3] || 'medium', V = JSON.parse(process.env.V || '[[0,18,1],[0,18,1.8],[-13,-18,1.2],[12,-12,1.4],[31,10,1.3],[-30,9,1.4],[3,-13.5,1],[0,40,1.5]]'); fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); if (/EDGEMAP|edges|edgemaps|CBD2|home|shed/i.test(t)) console.log(t.slice(0, 300)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(g => { try { localStorage.setItem('qc-gfx', g); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } }, gfx);
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?edges${process.env.Q||'&fernstream&nostartcover&startisland'}`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(3000);
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
const clr = () => ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast,#scOv,.scene-card,#rtipOv,#startCover,#ibVeil').forEach(e=>e.style.display='none');try{hideOverlays()}catch(e){}");
const shot = async n => { await clr(); await pg.waitForTimeout(2500); const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); };
const tp = (x, z) => ev(`(()=>{player.x=${x};player.z=${z};player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);updateCamera(0,true);})()`);
const settle = async () => { await pg.waitForTimeout(1500); for (let i = 0; i < 40 && await ev('transit'); i++) await pg.waitForTimeout(500); await pg.waitForTimeout(1500); };/* the first switch into a big old town (Fremantle) can take 6+ s on software WebGL */
await ev("AUTH.user={email_confirmed_at:1,app_metadata:{provider:'google'}};AUTH.s={};FERN.authorize(AUTH.user,true);"); await pg.waitForTimeout(500); await ev("tripEnsure('fern')"); await pg.waitForTimeout(1500);
console.log('K', await ev("!!(TRIPS.fern&&TRIPS.fern.K)"));
console.log('info', await ev("JSON.stringify({z:zoneOf(7020),fs:!!(window.__FERN&&__FERN.stream),E:!!(__FERN.FS&&__FERN.FS.E),cross:__FERN.FS.cross,br:(__FERN.FS.bridges||[]).length,ferns:__FERN.FS.ferns,fish:__FERN.FS.fish,pl:__FERN.FS.E?__FERN.FS.E.plunge.length:0})"));
await ev("S.time=660;try{applyTime&&applyTime()}catch(e){}");
for (const [x, z, zmm, tm] of V) { await tp(7020 + x, z); if (tm) await ev(`S.time=${tm}`); await ev(`zm=${zmm};updateCamera(0,true)`); await pg.waitForTimeout(1200);
  console.log(x, z, 'walk', await ev(`TRIPS.fern.K.walk(${7020 + x},${z})`), 'h', await ev(`+TRIPS.fern.K.h(${7020 + x},${z}).toFixed(2)`)); await shot('f_' + x + '_' + z); }
console.log('targets', await ev("buildTargets().filter(t=>zoneOf(t.x)==='fern').map(t=>t.label.slice(0,28)+' '+(t.x-7020).toFixed(1)+','+t.z.toFixed(1)+' w'+(TRIPS.fern.K.walk(t.x,t.z)?1:0)).join(' | ')"));
console.log(errs.length ? errs.slice(0, 10).join('\n') : 'OK no errors'); await b.close(); srv.close();
