// Kip's Home check (14 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-kiphome.mjs <outdir>
// __t.html?kiphome: the cottage near the café, its tap point, into the room and back out to the café.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), out = process.argv[2] || '/tmp/kiphome'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.webp') ? 'image/webp' : 'text/javascript' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); if (/kiphome/.test(t)) console.log(t); });
await pg.addInitScript(() => { try { localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?kiphome&shedfun`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
const shot = async n => { const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); };
const clr = () => ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;hideOverlays&&hideOverlays();");
await pg.waitForFunction(() => window.__t.ev("!!(window.__KIPHOME&&__KIPHOME.g)"), null, { timeout: 120000, polling: 1000 });
const h = await ev("(()=>{const H=__KIPHOME,o=IW(0,0);return {x:+H.x.toFixed(1),z:+H.z.toFixed(1),cafe:[+o.x.toFixed(1),+o.z.toFixed(1)],dist:+Math.hypot(H.x-o.x,H.z-o.z).toFixed(1)}})()");
console.log('home', JSON.stringify(h));
await ev("const d=__KIPHOME.door();player.x=d.x+.5;player.z=d.z+1.6;"); await pg.waitForTimeout(5000); await clr(); await shot('home_front');
console.log('targets', await ev("buildTargets().map(t=>t.label).filter(l=>/Home/.test(l))"));
await ev("zm=1.6"); await pg.waitForTimeout(3500); await shot('home_wide');
await ev("player.x=__KIPHOME.x;player.z=__KIPHOME.z-6;zm=2.6"); await pg.waitForTimeout(4000); await clr(); await shot('home_area');
await ev("__KIPHOME.go()"); await pg.waitForTimeout(6000); await clr();
console.log('door', await ev("(()=>{const o=[];for(const [dx,dz] of [[2.4,2.5],[3.2,2.6],[0,2.6],[2.4,1.8]]){player.x=__QSHED.CX+dx;player.z=__QSHED.CZ+dz;const t=findTarget();o.push(dx+','+dz+':'+(t&&t.label)+' walk:'+(TRIPS.qshed&&TRIPS.qshed.walk?TRIPS.qshed.walk(player.x,player.z):'?'));}player.x=__QSHED.CX+2.4;player.z=__QSHED.CZ+2.5;return o.join(' | ')})()"));
await pg.waitForTimeout(2500); await shot('door');
console.log('walkout', await ev("(()=>{player.x=__QSHED.CX+2.4;player.z=__QSHED.CZ+1.0;return 1})()")); await pg.waitForTimeout(1500);
await ev("player.z=__QSHED.CZ+2.7"); await pg.waitForTimeout(4000); console.log('after walk-out zone', await ev("zoneOf(player.x)"));
await ev("__KIPHOME.go()"); await pg.waitForTimeout(6000); await clr();
console.log('in room', await ev("[zoneOf(player.x), buildTargets().map(t=>t.label).filter(l=>/Back/.test(l))]"));
await shot('room');
await ev("__QSHED.leave()"); await pg.waitForTimeout(5000); await clr();
console.log('back', await ev("(()=>{const d=__KIPHOME.door();return [zoneOf(player.x), +Math.hypot(player.x-d.x,player.z-d.z).toFixed(2)]})()"));
await shot('back');
console.log('gp', await ev("localStorage.getItem('qc-gp')"));
console.log('errors', errs.slice(0, 8)); await b.close(); srv.close();
