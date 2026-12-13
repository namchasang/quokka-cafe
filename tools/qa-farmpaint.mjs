// Farm storybook look (Look Lab ?farmpaint): node tools/qa-farmpaint.mjs <out> [query]   shots at 10:00, 18:00 and 0:00
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/fpaint', Q = process.argv[3] || 'farm&farmpaint'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'high'); localStorage.setItem('qc-radio-tip', '1'); if (!/farmpaint/.test(location.search)) localStorage.removeItem('qc-farmpaint'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?${Q}`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForFunction(() => window.__t.ev("PLOTS.length>=20"), null, { timeout: 120000, polling: 1000 });
await pg.waitForTimeout(4000);
for (let i = 0; i < 6; i++) { await pg.evaluate(() => window.__t.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;overlay=null;__FARM.went=1;if(zoneOf(player.x)!=='farm')__FARM.enter()")); await pg.waitForTimeout(6000); if (await pg.evaluate(() => window.__t.ev("zoneOf(player.x)==='farm'&&zoneOf(camTarget.x)==='farm'"))) break; }
await pg.waitForTimeout(6000);
await pg.evaluate(() => window.__t.ev(`(()=>{const K=Object.keys(CROPS).filter(k=>!CROPS[k].noPlant);for(let i=0;i<14;i++)S.plots[i]={k:K[i%K.length],g:CROPS[K[i%K.length]].stages?CROPS[K[i%K.length]].stages-1:2,w:true};refreshPlots();})()`));
const shot = async n => { const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); };
for (const [n, t] of [['day', 600], ['dusk', 1110], ['night', 0]]) { await pg.evaluate(t => window.__t.ev(`S.time=${t};applyTime();if(zoneOf(player.x)!=='farm')__FARM.enter();dlgQ=[];ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast').forEach(e=>e.style.display='none')`), t); await pg.waitForTimeout(3500); await shot(n); }
console.log(JSON.stringify({ errs: errs.slice(0, 6) })); await b.close(); srv.close();
