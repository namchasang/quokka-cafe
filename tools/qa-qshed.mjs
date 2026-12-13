// Quokka Shed check (13 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-qshed.mjs <outdir>
// New game in __t.html?shedroom: decorate the room with a few pieces, then the outside look, and screenshot both.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), out = process.argv[2] || '/tmp/qshed'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : 'text/javascript' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); if (/QSHED|FARM/.test(t)) console.log(t); });
await pg.addInitScript(() => { try { localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?shedroom`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForFunction(() => window.__t.ev("PLOTS.length>=20&&!!__FARM.HUT"), null, { timeout: 120000, polling: 1000 });
const shot = async n => { const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); };
const clr = () => pg.evaluate(() => window.__t.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"));
/* farm with the shed and Kupt */
await pg.evaluate(() => window.__t.ev("__FARM.went=1;__FARM.enter()")); await pg.waitForTimeout(10000);
await pg.evaluate(() => window.__t.ev("player.x=__FARM.CX+__QSHED.HX+1.5;player.z=__FARM.CZ+__QSHED.HZ+3.2;__FARM.ct=null;")); await pg.waitForTimeout(4000); await clr(); await shot('farm_shed');
/* the outside look: buy and switch on a few pieces */
await pg.evaluate(() => window.__t.ev("S.coins=5000;__QSHED.openExt();S.shedOwn={tile:1,shut:1,verandah:1,picket:1,lattice:1,flowers:1,cross:1};__QSHED.setLook({wall:'#cfe0c8',roof:'#c8604a',roofType:'tile',shutters:'#3a5a8a',win:'cross',porch:'verandah',fence:'picket',lattice:true,flowers:true})"));
await pg.waitForTimeout(4000); await shot('shed_outside_panel');
await pg.evaluate(() => window.__t.ev("__QSHED.closeExt()")); await pg.waitForTimeout(2500); await shot('shed_outside');
/* inside: place pieces */
await pg.evaluate(() => window.__t.ev("__QSHED.enter()")); await pg.waitForTimeout(6000); await clr();
const r = await pg.evaluate(() => window.__t.ev(`(()=>{S.cafeOwn=Object.assign(S.cafeOwn||{},{armchair:1,bookcase:1,flamp:1,pottable:1,plantstand:1,ttbed:1,ttdresser:1});S.cafeInv=Object.assign(S.cafeInv||{},{ttbed:1,ttdresser:1});
  __QSHED.openEd();const P=[['rug',0,.2,0],['ttbed',-2.8,-1.6,0],['bookcase',1.6,-2.6,0],['armchair',1.5,.3,-0.6],['flamp',2.6,-.3,0],['ttdresser',-.6,-2.6,0],['pottable',-3.2,1.2,Math.PI/2],['plantstand',3.3,1.6,0]];
  const res=[];P.forEach(([k,x,z,r])=>{__QSHED.pick(k);const D=__QSHED.ED.draft;D.d.x=x;D.d.z=z;D.d.r=r;__QSHED.commit();res.push(k+':'+(__QSHED.ED.draft?'blocked':'ok'));});return {res,n:S.shedDeco.length,coins:S.coins};})()`));
console.log('placed', JSON.stringify(r)); await pg.waitForTimeout(3000); await shot('room_editor');
/* press and hold the armchair, drag it, let go: it should move */
const sp = await pg.evaluate(() => window.__t.ev(`(()=>{const it=__QSHED.items.find(i=>i.d.k==='armchair');const v=new THREE.Vector3();it.g.getWorldPosition(v);v.y+=.4;v.project(camera);const r=renderer.domElement.getBoundingClientRect();return {x:r.left+(v.x+1)/2*r.width,y:r.top+(1-v.y)/2*r.height,d:[it.d.x,it.d.z]};})()`));
await pg.mouse.move(sp.x, sp.y); await pg.mouse.down(); await pg.waitForTimeout(400); await pg.mouse.move(sp.x - 120, sp.y + 60, { steps: 6 }); await pg.mouse.up(); await pg.waitForTimeout(800);
const after = await pg.evaluate(() => window.__t.ev("(()=>{const it=__QSHED.items.find(i=>i.d.k==='armchair');return [it.d.x,it.d.z];})()"));
console.log('drag', JSON.stringify({ before: sp.d, after }));
await pg.evaluate(() => window.__t.ev("__QSHED.closeEd()")); await pg.waitForTimeout(2500); await shot('room');
console.log('act button', await pg.evaluate(() => window.__t.ev("[ui.act.hidden, ui.actLbl.textContent]")));
await pg.evaluate(() => window.__t.ev("rotateCam(1)")); await pg.waitForTimeout(2500); await shot('room_turned');
await pg.evaluate(() => window.__t.ev("__QSHED.leave()")); await pg.waitForTimeout(4000); await clr();
await pg.evaluate(() => window.__t.ev("__QSHED.talk()")); await pg.waitForTimeout(1500); await shot('kupt_menu');
console.log(JSON.stringify({ zone: await pg.evaluate(() => window.__t.ev("zoneOf(player.x)")), errs: errs.slice(0, 8) })); await b.close(); srv.close();
