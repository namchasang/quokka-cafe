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
console.log('reach', await ev(`(()=>{const st=.35,seen=new Set(),q=[[0,18]],k=(a,b)=>Math.round(a/st)+','+Math.round(b/st);seen.add(k(0,18));while(q.length){const [x,z]=q.pop();for(const [a,b] of [[st,0],[-st,0],[0,st],[0,-st]]){const X=x+a,Z=z+b,kk=k(X,Z);if(Math.abs(X)>47||Math.abs(Z)>47||seen.has(kk))continue;if(!TRIPS.fern.K.walk(7020+X,Z)||blocked(7020+X,Z))continue;seen.add(kk);q.push([X,Z]);}}
const near=(x,z,r)=>{for(let a=-r;a<=r;a+=st)for(let b=-r;b<=r;b+=st)if(seen.has(k(x+a,z+b)))return 1;return 0;};let low=0;seen.forEach(s=>{const [a,b]=s.split(',').map(v=>v*st);if(TRIPS.fern.K.h(7020+a,b)<0)low++;});return JSON.stringify({n:seen.size,lowCells:low,west:near(-44,8.2,1),mill:near(44,8.2,1),south:near(0,44,1),fish:near(__FERN.FS.fish[0],__FERN.FS.fish[1],1),home:near(1,-18.6,1),bridge:near(26,8.9,.4)});})()`));
await tp(7020+15,9.3);await ev("S.track=null");const keyw=async(c,ms)=>{await pg.keyboard.down(c);await pg.waitForTimeout(ms);await pg.keyboard.up(c);};
for(let i=0;i<12;i++){await clr();await keyw('KeyD',4000);const p=JSON.parse(await ev("JSON.stringify([player.x-7020,player.z,groundY(player.x,player.z)])"));console.log('walk east',p.map(v=>v.toFixed(2)).join(' '));if(p[0]>36)break;}
await tp(7020+26,8.9);await ev("zm=1;updateCamera(0,true)");await pg.waitForTimeout(3000);await clr();
for(const [n,a] of [['art',[21,24,50,25.5,1,0,42]],['low',[27,10,31,26,-1.5,6,44]],['up',[24,14,8,25,7,-14,46]],['close',[26.5,10,-4,26,9.5,-16,48]],['side',[14,9,2,26,8,-15,52]]]){const d=await ev(`(()=>{const a=${JSON.stringify(a)},c=new THREE.PerspectiveCamera(a[6],16/9,.5,400);c.position.set(7020+a[0],a[1],a[2]);c.lookAt(7020+a[3],a[4],a[5]);c.updateMatrixWorld(true);renderer.setRenderTarget(null);const f=scene.fog;scene.fog=null;renderer.render(scene,c);scene.fog=f;return renderer.domElement.toDataURL('image/jpeg',.92);})()`);fs.writeFileSync(path.join(out,'v_'+n+'.jpg'),Buffer.from(d.split(',')[1],'base64'));}
console.log('rock', await ev("(()=>{const E=__FERN.FS.E,S=.625;let a=0,b=0;for(let x=8;x<44;x+=.3)for(let z=-17;z<21;z+=.3)if(E.inRock(x/S,z/S)){a++;if(TRIPS.fern.K.walk(7020+x,z)&&__FERN.C.KIT.walkAt(x,z)==null)b++;}return 'covered '+a+' walkable '+b;})()"));
console.log('targets', await ev("buildTargets().filter(t=>zoneOf(t.x)==='fern').map(t=>t.label.slice(0,28)+' '+(t.x-7020).toFixed(1)+','+t.z.toFixed(1)+' w'+(TRIPS.fern.K.walk(t.x,t.z)?1:0)).join(' | ')"));
console.log(errs.length ? errs.slice(0, 10).join('\n') : 'OK no errors'); await b.close(); srv.close();
