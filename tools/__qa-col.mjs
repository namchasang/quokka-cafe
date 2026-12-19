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

await ev("document.querySelectorAll('#ibVeil,#scOv').forEach(e=>e.remove());document.body.classList.add('studio','hudOff')");
await ev("tripEnsure('col')");await pg.waitForTimeout(2000);
const CXc=7420;const views=JSON.parse(process.env.V||'[[-8,8,1.8,0],[-8,8,3.2,0],[-9,-10,1.6,0],[4,22,1.6,0],[20,24,1.8,0.6],[-24,26,1.6,0],[-38,4,1.4,0]]');
let n=0;
for(const [lx,lz,z,y,hr] of views){await tp(CXc+lx,lz);await ev('zm='+z+';yaw=yawT='+y+(hr!=null?';S.time='+hr*60:''));await pg.waitForTimeout(6000);const s=await pg.context().newCDPSession(pg);const {data}=await s.send('Page.captureScreenshot',{format:'jpeg',quality:82});fs.writeFileSync(out+'/c'+(n++)+'.jpg',Buffer.from(data,'base64'));}
console.log('errs',errs.slice(0,5));await b.close();srv.close();
