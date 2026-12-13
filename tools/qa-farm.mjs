// Quokka Farm + Garden Engine check (13 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-farm.mjs <outdir> [gfx=high]
// Starts a fresh game in __t.html?farm, puts a crop past bed 20 (old-save migration), walks Kip into the farm, then fills the beds
// with every CROPS kind at every stage (S.plots[i]={k,g,w:true}; refreshPlots()) and screenshots the farm camera and close-ups.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/farm', gfx = process.argv[3] || 'high'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); if (/FARM/.test(t)) console.log(t); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(g => { try { localStorage.setItem('qc-gfx', g); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } }, gfx);
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?${process.env.FARMQ||"farm"}`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForFunction(() => window.__t.ev("!!(__FARM.oldGarden!==undefined&&PLOTS.length>=20)"), null, { timeout: 120000, polling: 1000 });
/* an old save with a crop past bed 20 and the first beds full */
const mig = await pg.evaluate(() => window.__t.ev(`(()=>{while(S.plots.length<24)S.plots.push(null);for(let i=0;i<20;i++)S.plots[i]={k:'basil',g:0};S.plots[22]={k:'pump',g:1,w:true};
  __FARM.migrate();refreshPlots();return {beds:PLOTS.filter(p=>p.x<1e4).length,pump:S.plots.findIndex(p=>p&&p.k==='pump'),n:S.plots.filter(Boolean).length,migrated:__FARM.migrated||0};})()`));
console.log('migration', JSON.stringify(mig));
await pg.evaluate(() => window.__t.ev("__FARM.went=1;__FARM.enter()")); await pg.waitForTimeout(12000);
const keys = await pg.evaluate(() => window.__t.ev("Object.keys(CROPS).filter(k=>!CROPS[k].noPlant)"));
const shot = async n => { const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); };
const clr = () => pg.evaluate(() => window.__t.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast').forEach(e=>e.style.display='none')"));
const fill = async list => { await clr(); await pg.evaluate(l => window.__t.ev(`(()=>{const L=${JSON.stringify(l)};for(let i=0;i<PLOTS.length;i++)S.plots[i]=null;L.forEach((c,i)=>{const C=CROPS[c[0]];S.plots[i]={k:c[0],g:c[1]===2?C.days:c[1]===1?Math.max(1,C.days-1):0,w:true};});refreshPlots();})()`), list); await pg.waitForTimeout(5000); };
/* the farm camera with ready crops everywhere (compare with Paul's painting) */
await fill(Array.from({ length: 20 }, (_, i) => [keys[i % keys.length], 2])); await pg.waitForTimeout(4000); await shot('farm_view');
const cams = process.argv[4] ? JSON.parse(process.argv[4]) : [];
for (let i = 0; i < cams.length; i++) { await pg.evaluate(c => window.__t.ev(`__FARM.CAM.off.set(${c[0]});__FARM.CAM.look.set(${c[1]});__FARM.CAM.tz=${c[2]||0};`), cams[i]); await pg.waitForTimeout(2500); await shot('cam' + i); }
if (cams.length) { console.log('cams done'); await b.close(); srv.close(); process.exit(0); }
await pg.evaluate(() => window.__t.ev("zm=.75")); await pg.waitForTimeout(3000); await shot('farm_view_zoomin');
await pg.evaluate(() => window.__t.ev("zm=1.5")); await pg.waitForTimeout(3000); await shot('farm_view_zoomout');
await pg.evaluate(() => window.__t.ev("zm=1")); await pg.setViewportSize({ width: 390, height: 844 }); await pg.waitForTimeout(4000); await clr(); await shot('farm_phone'); await pg.setViewportSize({ width: 1280, height: 720 });
/* every kind at every stage: 4 kinds a page, 3 stages each, seen from a low close camera */
const list = []; keys.forEach(k => [0, 1, 2].forEach(s => list.push([k, s])));
for (let p = 0; p * 18 < list.length; p++) { await fill(list.slice(p * 18, p * 18 + 18)); await shot('stages_' + p); }
/* harvest bounce and watering */
await clr(); const hv = await pg.evaluate(() => window.__t.ev("(()=>{try{harvest(2);return 'ok';}catch(e){return String(e);}})()")); await pg.waitForTimeout(200); await shot('harvest_pop');
console.log(JSON.stringify({ keys: keys.length, harvest: hv, errs: errs.slice(0, 8) })); await b.close(); srv.close();
