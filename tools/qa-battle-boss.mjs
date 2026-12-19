// QA for the field battle without login: mounts game-src/brewmaster/scene.js on a fake world (no Google account needed)
// and runs one boss fight on a virtual clock (dt 1/30 s), so the time is game seconds, not frames on software GL.
//   node tools/qa-battle-boss.mjs <zone bsalt|bflow|bdig|tgorge> <kipLevel> [shot.png] [maxSeconds=400] [noheal=0]
// Writes __qa-boss.html at the repo root (listed in .git/info/exclude). Needs .qa-cache/three.min.js.
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [zone = 'bdig', lv = '44', shot = '', maxS = '400', noheal = '0', rpcMode = 'none'] = process.argv.slice(2);
// rpcMode: none (no rpc = signed out) | ok | fail (ok:false) | offline (rpc rejects) | off (?nobattleserver)
fs.writeFileSync(path.join(root, '__qa-boss.html'), `<!doctype html><meta charset=utf8><base href="../"><body style="margin:0;background:#789">
<script src=".qa-cache/three.min.js"></script><script type="module">
const THREE=window.THREE,renderer=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
renderer.setSize(960,540);document.body.append(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9ad0e8);
scene.add(new THREE.HemisphereLight(0xffffff,0x887766,1.1));const sun=new THREE.DirectionalLight(0xffffff,.9);sun.position.set(5,10,3);scene.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshLambertMaterial({color:0xb9895a}));ground.rotation.x=-Math.PI/2;scene.add(ground);
const camera=new THREE.PerspectiveCamera(45,960/540,.1,600);camera.position.set(0,14,18);camera.lookAt(0,0,0);
const player={x:0,z:0,mesh:new THREE.Object3D()};
const holder=new THREE.Group();scene.add(holder);
let live=${shot ? 'true' : 'false'};
const world={group:holder,K:{h:()=>0,x1:-70,x2:70,z1:-70,z2:70,walk:()=>true},camera,renderer,player,z:'${zone}',valid:()=>true,paused:()=>!live,
 journalOnly:false,viewOnly:false,onFoot(){},walk(){},stop(){},walking:()=>false,route:()=>false,pub(){},toast(m){(window.__toasts??=[]).push(m)}};
const state={lv:${+lv},xp:0,job:3,campaign:{quality:'Low',stock:{tea:0,beans:0}},bag:[0,0,0,0],coins:0};
window.__BQA_ON=1;${rpcMode==='off'?'window.__nobattleserver=1;':''}
const {mount}=await import('./game-src/brewmaster/scene.js?qa='+Date.now());
const host=document.createElement('div');host.id='fieldBattle';host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:55';document.body.append(host);
mount(host,THREE,new AbortController().signal,{world,trial:false,beans:0,rpc:'${rpcMode}'==='none'?undefined:(fn,a)=>{(window.__rpcCalls??=[]).push({fn,a});if('${rpcMode}'==='offline')return Promise.reject(Error('network down'));if('${rpcMode}'==='fail')return Promise.resolve({ok:false,reason:'too fast'});return Promise.resolve({ok:true,xp:96,coins:30,lv:9,levelup:false,card:null,drop:'salt_crystal'})},read:()=>JSON.stringify(state),energy:()=>100,items:()=>[],jobs:()=>[],write(){},exit(){}});
window.__go=()=>{live=true;(function r(){camera.position.set(0,9,11);camera.lookAt(0,1.6,-3);renderer.render(scene,camera);requestAnimationFrame(r)})()};window.__scene=scene;window.__cam=camera;window.__ready=1;
</script>`);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const exe = ['/opt/pw-browsers/chromium', process.env.CHROME].find(x => x && fs.existsSync(x));
const b = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
const errs = []; pg.on('pageerror', e => errs.push('pageerror: ' + e.message)); pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/Failed to load resource|GPU stall/.test(m.text())) errs.push(m.type() + ': ' + m.text()); });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__qa-boss.html`);
try { await pg.waitForFunction('window.__BQA&&window.__BQA.foes.length>0', null, { timeout: 60000 }); } catch (e) { console.log('mount failed; page errors:\n' + errs.join('\n') + '\nstate:', await pg.evaluate('JSON.stringify({ready:window.__ready,bqa:!!window.__BQA,n:window.__BQA&&window.__BQA.foes.length})')); await b.close(); process.exit(1); }
await pg.waitForTimeout(4000); // let the boss GLB arrive
const res = await pg.evaluate(async ({ maxS, noheal, shot }) => {
  const Q = window.__BQA, boss = Q.foes.find(f => f.k === 3);
  if (!boss) return { error: 'no boss in this map', foes: Q.foes.map(f => f.name || f.k) };
  const info = { boss: boss.ob?.name || 'Queen Weaver (spider)', lvBoss: boss.level, hp: boss.max, model: boss.ob?.glb ? !!boss.skel : 'builtin', others: Q.foes.length - 1 };
  for (const f of Q.foes) if (f !== boss) { f.hp = 0; f.root.visible = false; f.el.hidden = true; }
  boss.root.position.set(0, 0, -4); Q.p.set(0, 0, 0); boss.home = boss.p.clone(); boss.engaged = true;
  if (shot) { await new Promise(r => setTimeout(r, 1500)); info.model2 = boss.ob?.glb ? !!boss.skel : 'builtin'; return info; }
  const flo = Q.float(); let dodge = 0, crit = 0, hits = 0; const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { const t = n.textContent || ''; if (/DODGE/i.test(t)) dodge++; if (/CRIT/i.test(t)) crit++; if (n.classList?.contains('dmg') && !/[A-Z]{3}/.test(t)) hits++; })));
  flo && mo.observe(flo, { childList: true, subtree: true });
  const c0 = Q.data.coins, x0 = Q.data.xp, l0 = Q.data.lv, drops0 = JSON.stringify(Q.data.ob || {});
  Q.toggleHunt(); let t = 0; const dt = 1 / 30, clipSeen = new Set(); let hurt = 0, minHp = 1e9;
  while (t < +maxS && boss.hp > 0) {
    if (+noheal) { if (Q.ended) break } else { Q.hp = Q.max(); Q.energy = 100 }
    Q.p.set(0, 0, 0); if (boss.p.distanceTo(Q.p) > 6) boss.p.lerp(Q.p, .02);
    boss.engaged = true; Q.step(dt); t += dt; if (boss.skel) clipSeen.add(boss.skel.cur); minHp = Math.min(minHp, Q.hp);
  }
  return { ...info, seconds: +t.toFixed(1), killed: boss.hp <= 0, dodge, crit, hits, coins: Q.data.coins - c0, xpGain: (Q.data.lv - l0) + ':' + (Q.data.xp - x0), drops: Q.data.ob, lastKill: await new Promise(r => setTimeout(() => r(window.__lastKill ?? null), 300)), rpcCalls: window.__rpcCalls ?? [], dropsBefore: drops0, clips: [...clipSeen], minHp };
}, { maxS, noheal, shot });
if (shot) { await pg.evaluate('window.__go()'); await pg.waitForTimeout(9000); await pg.screenshot({ path: shot }); }
console.log(JSON.stringify(res, null, 1)); console.log(errs.length ? errs.slice(0, 12).join('\n') : 'no page errors');
await b.close(); srv.close();
