// Shed furniture + watering can check (14 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-shedfun.mjs <outdir>
// __t.html?shedfun&watercan: water a farm bed (shot mid-pour), then in the shed: bed, sofa, fridge, range -> list tap points, sit, fridge menu, sleep.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), out = process.argv[2] || '/tmp/shedfun'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.webp') ? 'image/webp' : 'text/javascript' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); if (/watercan|shed fun/.test(t)) console.log(t); });
await pg.addInitScript(() => { try { localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?shedfun&watercan`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForFunction(() => window.__t.ev("PLOTS.length>=20&&!!__FARM.HUT"), null, { timeout: 120000, polling: 1000 });
const shot = async n => { const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); };
const clr = () => pg.evaluate(() => window.__t.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;hideOverlays&&hideOverlays();"));
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
/* farm: plant bed 0 and water it */
for (let i = 0; i < 4 && (await ev("zoneOf(player.x)")) !== 'farm'; i++) { await ev("__FARM.went=1;__FARM.enter()"); await pg.waitForTimeout(9000); }
await ev("S.plots[0]={k:Object.keys(CROPS).find(k=>k!=='fish'),g:1,w:false};refreshPlots();player.x=PLOTS[0].x+.3;player.z=PLOTS[0].z+1.5;"); await pg.waitForTimeout(3000); await clr();
await ev("zm=.55"); await pg.waitForTimeout(2000);
await pg.waitForFunction(() => window.__t.ev("zoneOf(player.x)==='farm'"), null, { timeout: 60000, polling: 1000 }); await pg.waitForTimeout(4000);
console.log('dbg', await ev("(()=>{waterPlot(0);const c=scene.getObjectByName('kip-watercan');const a=ANIME.list.find(q=>q.id==='kip');const w=new THREE.Vector3();c.getWorldPosition(w);const v=w.clone().project(camera);return JSON.stringify({p:[player.x,player.z],mesh:player.mesh.position.toArray(),root:a&&[a.C.root.visible,a.C.root.position.toArray(),a.C.root.parent&&a.C.root.parent.type],can:[c.visible,c.parent.type,w.toArray(),v.toArray()],cam:camera.position.toArray()})})()")); await pg.waitForTimeout(2000);
for (const [n, ms] of [['water_tip', 350], ['water_pour', 750]]) { await ev("waterPlot(0)"); await pg.waitForTimeout(ms);
  const sp = await ev("(()=>{const c=scene.getObjectByName('kip-watercan');const v=new THREE.Vector3();c.getWorldPosition(v);v.project(camera);return {x:(v.x+1)/2*innerWidth,y:(1-v.y)/2*innerHeight};})()");
  const s2 = await pg.context().newCDPSession(pg); const { data } = await s2.send('Page.captureScreenshot', { format: 'png', clip: { x: Math.max(0, sp.x - 200), y: Math.max(0, sp.y - 150), width: 400, height: 300, scale: 2 } }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); console.log(n, JSON.stringify(sp), await ev("(()=>{const c=scene.getObjectByName('kip-watercan');const b=new THREE.Box3().setFromObject(c);let n=0;c.traverse(o=>{if(o.isMesh)n++;});return JSON.stringify({vis:c.visible,n,min:b.min.toArray().map(v=>+v.toFixed(2)),max:b.max.toArray().map(v=>+v.toFixed(2)),kip:player.mesh.position.toArray().map(v=>+v.toFixed(2))});})()")); await shot(n + '_full'); await pg.waitForTimeout(1600); } console.log('can', await ev("(()=>{const c=scene.getObjectByName('kip-watercan');return c?[c.visible,c.position.x.toFixed(1),c.position.y.toFixed(2),c.position.z.toFixed(1),player.x.toFixed(1),player.z.toFixed(1)]:null})()")); await pg.waitForTimeout(1400);
console.log('water busy after', await ev("__WCAN.busy"), 'wet', await ev("S.plots[0].w"));
/* shed */
await ev("__QSHED.enter()"); await pg.waitForTimeout(6000); await clr();
await ev(`(()=>{S.cafeOwn=Object.assign(S.cafeOwn||{},{ttbed:1,sofa:1,kfridge:1,kstove:1,kcoffee:1});S.cafeInv=Object.assign(S.cafeInv||{},{ttbed:1,sofa:1,kfridge:1,kstove:1,kcoffee:1});S.coins=5000;
  __QSHED.openEd();[['ttbed',-2.8,-1.6,0],['sofa',1.4,.6,0],['kfridge',2.9,-2.5,0],['kstove',1.8,-2.5,0],['kcoffee',.4,-2.5,0]].forEach(([k,x,z,r])=>{__QSHED.pick(k);const D=__QSHED.ED.draft;D.d.x=x;D.d.z=z;D.d.r=r;__QSHED.commit();});__QSHED.closeEd();})()`);
await pg.waitForTimeout(2000);
console.log('targets', await ev("buildTargets().map(t=>t.label).filter(l=>/Sleep|nap|Sit|fridge|range|flat white/.test(l))"));
await ev("S.stamina=40;const it=__QSHED.items.find(i=>i.d.k==='sofa');__QSHED.FUN.sitOn(it)"); await pg.waitForTimeout(3500); await shot('sit_sofa'); await ev('__QSHED.SITYAW=Math.PI'); await pg.waitForTimeout(1500); await shot('sit_sofa_pi');
console.log('sitting', await ev("!!__QSHED.FUN.sit"), 'stamina', await ev("Math.round(S.stamina)"));
await ev("__QSHED.FUN.standUp()"); await ev("__QSHED.FUN.fridge()"); await pg.waitForTimeout(1200); await shot('fridge_menu');
await ev("document.getElementById('go-sf1').click()"); await pg.waitForTimeout(500); console.log('after lemonade', await ev("[Math.round(S.stamina),S.shedEat.fridge]"));
await clr(); await ev("S.plots.forEach((p,i)=>{});__QSHED.FUN.cook()"); await pg.waitForTimeout(1000); await shot('cook_menu'); await clr();
await ev("S.time=1290;S.stamina=20;const it=__QSHED.items.find(i=>i.d.k==='ttbed');__QSHED.FUN.sleepBed(it)"); await pg.waitForTimeout(2500); await shot('sleeping');
console.log('sleeping', await ev("[!!__QSHED.FUN.sleeping, Math.round(S.time), getComputedStyle(document.getElementById('qsSkip')).display]"));
await ev("document.getElementById('qsSkip').click()"); await pg.waitForTimeout(2500);
console.log('after sleep', await ev("[Math.round(S.time),Math.round(S.stamina),S.day]"));
await shot('after_sleep');
console.log('errors', errs.slice(0, 8)); await b.close(); srv.close();
