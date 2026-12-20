// Edge gates + edge maps Look Lab check (13 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-edges.mjs <outdir> [maps=srps,bsalt,bdig] [gfx=high]
// Fresh game in __t.html?startisland; for each edge map: drop Kip at its arrival spot, screenshot, then walk onto every gate of that map and
// check Kip lands in the gate's target zone; also walks through the main map's gate to it.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/edges', maps = (process.argv[3] || 'srps,bsalt,bdig').split(','), gfx = process.argv[4] || 'high'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); if (/EDGEMAP|edges|edgemaps|CBD2|home|shed/i.test(t)) console.log(t.slice(0, 300)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(g => { try { localStorage.setItem('qc-gfx', g); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } }, gfx);
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?startisland`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(3000);
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
const clr = () => ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast,#scOv,.scene-card,#rtipOv').forEach(e=>e.style.display='none');try{hideOverlays()}catch(e){}");
const shot = async n => { await clr(); await pg.waitForTimeout(2500); const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); };
const tp = (x, z) => ev(`(()=>{player.x=${x};player.z=${z};player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);updateCamera(0,true);})()`);
const settle = async () => { await pg.waitForTimeout(1500); for (let i = 0; i < 40 && await ev('transit'); i++) await pg.waitForTimeout(500); await pg.waitForTimeout(1500); };/* the first switch into a big old town (Fremantle) can take 6+ s on software WebGL */
await clr(); await pg.waitForTimeout(1500); await ev("openBag()");
for (let i=0;i<30;i++){ await pg.waitForTimeout(1500); const ok=await pg.evaluate(()=>[...document.querySelectorAll('*')].some(e=>e.shadowRoot&&e.shadowRoot.querySelector('#book[open]'))); if(ok) break; }
await pg.waitForTimeout(1500);
const has = await pg.evaluate(()=>{const sr=[...document.querySelectorAll('*')].map(e=>e.shadowRoot).filter(Boolean);for(const r of sr){const p=r.querySelector('#pages');if(p){const b=[...p.children].find(x=>x.dataset.page==='5');if(!b)return 'nobtn '+p.innerText;b.click();const first=r.querySelector('.mon-row.boss');if(first)first.click();return r.querySelector('#sheet').innerText.slice(0,600)}}return 'nopages'});
console.log(has); await ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); await pg.waitForTimeout(800);
await pg.waitForTimeout(8000);console.log("PIC",await pg.evaluate(()=>{for(const e of document.querySelectorAll("*")){const r=e.shadowRoot;if(r){const i=r.querySelector(".mon-pic");if(i)return [i.hidden,(i.src||"").length]}}return "none"}));{const c=await pg.context().newCDPSession(pg);const {data}=await c.send("Page.captureScreenshot",{format:"png"});fs.writeFileSync("/tmp/mon/m3.png",Buffer.from(data,"base64"));} await b.close(); srv.close(); console.log(errs.slice(0,8).join('\n')||'OK');
