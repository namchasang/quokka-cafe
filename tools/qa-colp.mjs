// Collision + frame QA (15 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-colp.mjs <outdir>  (vehicle/prop hits, walking into the food truck, bus braking, shadow update rate)
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = '/home/claude/quokka-cafe', out = process.argv[2] || '/tmp/colp'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((r, s) => { let p = path.join(root, decodeURIComponent(r.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.webp') ? 'image/webp' : p.endsWith('.json') ? 'application/json' : p.endsWith('.mp3') ? 'audio/mpeg' : 'text/javascript' }); s.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = [];
pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (/COLP|anime folk/.test(m.text())) console.log(m.text()); });
await pg.addInitScript(() => { try { localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?pnew=1${process.argv[3] || ''}`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 400000, polling: 2000 });
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
const shot = async n => { const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); };
await pg.evaluate(() => { const T = window.__t; T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(6000);
const R = {};
R.loaded = await ev("!!window.__COLP&&!!__COLP.hit&&__COLP.shadowT");
// shadow throttle: count shadow renders vs frames
R.shadow = await ev(`new Promise(res=>{let f=0,s=0;const o=renderer.shadowMap.render;renderer.shadowMap.render=function(){if(renderer.shadowMap.autoUpdate||renderer.shadowMap.needsUpdate)s++;return o.apply(this,arguments);};const t0=performance.now();(function c(){f++;if(f<40)requestAnimationFrame(c);else{renderer.shadowMap.render=o;res({frames:f,shadowRenders:s});}})();})`);
// props baseline
R.props = await ev(`(()=>{const P=__COLP.props();__COLP.hit(0,0,.3);const P2=__COLP.props();return P2.map(p=>({x:+p[0].toFixed(1),z:+p[1].toFixed(1),r:p[2],baseBlocked:blocked(p[0],p[1]),hit:__COLP.hit(p[0],p[1],.2)}));})()`);
// vehicles
R.veh = await ev(`(()=>{const V=IBMAP.I.E.veh.all;return V.map(v=>{const m=IBMAP.toGame(v.g.position.x,v.g.position.z);return {k:v.g.name,mode:v.mode,x:+m[0].toFixed(1),z:+m[1].toFixed(1),hitC:__COLP.hit(m[0],m[1],.3),L:v.L,W:v.W,ry:+v.g.rotation.y.toFixed(2)};});})()`);
// walk test against the parked food truck: calibrate keys then walk into it
const truck = await ev(`(()=>{const v=IBMAP.I.E.veh.all.find(v=>v.g.name==='veh:foodtruck');const m=IBMAP.toGame(v.g.position.x,v.g.position.z);const ry=v.g.rotation.y;const K=IBMAP.K;/* local x axis in map -> game */const ax=[Math.cos(ry),-Math.sin(ry)];const g2=IBMAP.toGame(v.g.position.x+ax[0],v.g.position.z+ax[1]);return {x:m[0],z:m[1],ax:[g2[0]-m[0],g2[1]-m[1]],L:v.L/K};})()`);
R.truck = truck;
// stand 3 units beyond the truck's nose along its axis, walk towards it
const walk = async (from, towards, label) => {
  await ev(`player.x=${from[0]};player.z=${from[1]};player.bike=false;`);
  const key = await ev(`(()=>{const out={};for(const k of ['w','a','s','d']){const x0=player.x,z0=player.z;keys.add(k);for(let i=0;i<6;i++)updatePlayer(.05);keys.delete(k);out[k]=[player.x-x0,player.z-z0];player.x=x0;player.z=z0;}return out;})()`);
  // choose key whose delta points most to the target
  const dir = [towards[0] - from[0], towards[1] - from[1]]; let best = null, bs = -9;
  for (const [k, d] of Object.entries(key)) { const sc = (d[0] * dir[0] + d[1] * dir[1]) / (Math.hypot(...d) * Math.hypot(...dir) + 1e-9); if (sc > bs) { bs = sc; best = k; } }
  const r = await ev(`(()=>{keys.add('${best}');for(let i=0;i<120;i++)updatePlayer(.05);keys.delete('${best}');return {x:player.x,z:player.z,hit:__COLP.hit(player.x,player.z,.3),inBlocked:blocked(player.x,player.z)};})()`);
  console.log(label, 'key', best, 'cos', bs.toFixed(2), JSON.stringify(r)); return r;
};
const L = truck.L, ax = truck.ax, n = Math.hypot(...ax), u = [ax[0] / n, ax[1] / n];
R.walkNose = await walk([truck.x + u[0] * (L / 2 + 3), truck.z + u[1] * (L / 2 + 3)], [truck.x, truck.z], 'truck-nose');
R.walkSide = await walk([truck.x - u[1] * 3, truck.z + u[0] * 3], [truck.x, truck.z], 'truck-side');
await ev(`player.x=${truck.x + u[0] * (L / 2 + 1.2)};player.z=${truck.z + u[1] * (L / 2 + 1.2)};zm=2.4`); await pg.waitForTimeout(5000); await shot('truck');
// bus braking: put Kip on the bus road ahead
R.bus = await ev(`(()=>{const v=IBMAP.I.E.veh.all.find(v=>v.g.name==='veh:islandbus'&&v.mode==='drive');if(!v)return 'no bus';const ry=v.g.rotation.y,f=[Math.cos(ry),-Math.sin(ry)];const g=IBMAP.toGame(v.g.position.x+f[0]*9,v.g.position.z+f[1]*9);player.x=g[0];player.z=g[1];window.__bus=v;return {sp:v.sp,mode:v.mode,gx:g[0],gz:g[1]};})()`);
await pg.waitForTimeout(45000);
R.bus2 = await ev(`(()=>{const v=window.__bus;const m=IBMAP.toMap(player.x,player.z);return {sp:+v.sp.toFixed(2),dist:+Math.hypot(v.g.position.x-m[0],v.g.position.z-m[1]).toFixed(1)};})()`);
// folk cache
R.folk = await ev(`(()=>{const A=window.__ANIME;return {live:A.folk.size};})()`);
R.errs = errs.slice(0, 6);
console.log(JSON.stringify(R)); fs.writeFileSync(path.join(out, 'r.json'), JSON.stringify(R, null, 1));
await b.close(); srv.close();
