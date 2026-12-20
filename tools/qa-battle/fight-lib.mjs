// QA agent B harness library. Read-only on the repo except the untracked __qa-b.html at the repo root.
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
export const root = new URL('../..', import.meta.url).pathname.replace(/\/$/,'');
const HTML = `<!doctype html><meta charset=utf8><base href="../"><body style="margin:0;background:#789">
<div id="fakeHud" style="position:fixed;left:10px;top:10px;width:200px;height:60px;background:#fff5df;z-index:40">HUD</div>
<script src=".qa-cache/three.min.js"></script><script>
// ---- instrumentation (before the module loads) ----
(()=>{const C=window.__cnt={iv:new Set(),ivFired:0,to:0,rafQ:[],rafCalls:0,vt:performance.now(),real:false};
 const si=window.setInterval,ci=window.clearInterval,rr=window.requestAnimationFrame.bind(window);
 window.setInterval=function(f,ms,...a){const id=si(function(){C.ivFired++;return f.apply(this,arguments)},ms,...a);C.iv.add(id);return id};
 window.clearInterval=function(id){C.iv.delete(id);return ci(id)};
 window.__realRaf=rr;
 window.requestAnimationFrame=function(cb){C.rafCalls++;if(C.real)return rr(cb);C.rafQ.push(cb);return C.rafCalls};
})();
</script><script type="module">
const THREE=window.THREE,renderer=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
renderer.setSize(960,540);document.body.append(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9ad0e8);
scene.add(new THREE.HemisphereLight(0xffffff,0x887766,1.1));const sun=new THREE.DirectionalLight(0xffffff,.9);sun.position.set(5,10,3);scene.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshLambertMaterial({color:0xb9895a}));ground.rotation.x=-Math.PI/2;scene.add(ground);
const camera=new THREE.PerspectiveCamera(45,960/540,.1,600);camera.position.set(0,14,18);camera.lookAt(0,0,0);
const QA=window.QA={THREE,scene,camera,renderer,sessions:[],log:[],toasts:[],calls:{walk:0,route:0,stop:0,pub:0,exit:[],write:0,onFoot:0,walking:0}};
QA.render=(x,y,z,lx,ly,lz)=>{camera.position.set(x,y,z);camera.lookAt(lx,ly,lz);renderer.render(scene,camera)};
// advance the virtual clock by n frames of ms each; runs queued rAF callbacks (scene.js frame) like a browser would
QA.tick=(n=1,ms=1000/30)=>{const C=window.__cnt;for(let i=0;i<n;i++){C.vt+=ms;QA.moveWorld(ms/1000);const q=C.rafQ.splice(0);for(const cb of q)cb(C.vt)}};
QA.moveWorld=dt=>{const w=QA.world;if(!w||!w._goal||QA.pausedFlag)return;const pl=w.player,dx=w._goal.x-pl.x,dz=w._goal.z-pl.z,d=Math.hypot(dx,dz),st=(QA.speed||3.4)*dt;
 if(d<=st){pl.x=w._goal.x;pl.z=w._goal.z;w._goal=null}else{pl.x+=dx/d*st;pl.z+=dz/d*st}};
QA.mount=async(zone,o={})=>{
 const half=o.half||50,player={x:o.px||0,z:o.pz||0,mesh:new THREE.Object3D(),bike:!!o.bike};
 const holder=new THREE.Group();scene.add(holder);const ac=new AbortController();
 QA.pausedFlag=false;QA.walkMode=o.walkMode||'ok';
 const world={group:holder,K:{h:()=>0,x1:-half,x2:half,z1:-half,z2:half,walk:o.kwalk||((x,z)=>Math.abs(x)<=half&&Math.abs(z)<=half)},camera,renderer,player,z:zone,valid:()=>!QA.invalid,
  paused:()=>!!QA.pausedFlag,shore:o.shore||undefined,journalOnly:!!o.journalOnly,viewOnly:!!o.viewOnly,_goal:null,
  onFoot(v){QA.calls.onFoot++;if(v&&player.bike){player.bike=false}},
  walk(p){QA.calls.walk++;const m=QA.walkMode;if(m==='none')return;if(m==='flaky'&&Math.random()<.5)return;world._goal={x:p.x,z:p.z}},
  stop(){QA.calls.stop++;world._goal=null},walking(){QA.calls.walking++;return !!world._goal},
  route(){QA.calls.route++;return QA.walkMode==='none'?false:!!world._goal},
  pub(){QA.calls.pub++},toast(m){QA.toasts.push(String(m))}};
 QA.world=world;
 const state={lv:o.lv||1,xp:0,job:o.job??3,campaign:{quality:'Low',stock:{tea:0,beans:0}},bag:[0,0,0,0],coins:0,...(o.state||{})};
 window.__BQA_ON=1;delete window.__BQA;
 const {mount}=await import('./game-src/brewmaster/scene.js?qab=1');
 const host=document.createElement('div');host.id='fieldBattle';host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:55';document.body.append(host);
 const sess={zone,ac,host,holder,world,state};QA.sessions.push(sess);QA.cur=sess;
 sess.api=mount(host,THREE,ac.signal,{world,trial:!!o.trial,beans:0,rpc:o.rpc==='none'?undefined:o.rpc==='reject'?()=>Promise.reject(Error('signed out')):(fn,a)=>{(QA.rpcCalls??=[]).push(fn);return Promise.resolve({ok:true,xp:10,coins:3,lv:state.lv,levelup:false,card:null,drop:null})},read:()=>JSON.stringify(state),energy:()=>o.energy??100,items:()=>[],jobs:()=>[],
  write(d,e){QA.calls.write++;sess.lastWrite=d},exit(...a){QA.calls.exit.push(a.map(x=>x instanceof Error?'Error:'+x.message:x))}});
 return !!window.__BQA};
// like the real game's leave(): abort, remove host, remove the group
QA.unmount=()=>{const s=QA.cur;if(!s)return;try{s.api?.flush?.()}catch(e){QA.log.push('flush threw '+e.message)}s.ac.abort();s.host.remove();scene.remove(s.holder);QA.cur=null;QA.world=null};
QA.foes=()=>window.__BQA.foes.map((f,i)=>({i,name:f.name||(f.ob&&f.ob.name)||['Capy Mushroom','Leaf Boar','Honeybee','Queen Weaver'][f.k],k:f.k,lv:f.level,hp:f.hp,max:f.max,x:+f.p.x.toFixed(2),z:+f.p.z.toFixed(2),y:+f.p.y.toFixed(2),
  elite:!!f.elite,boss:f.k===3,glb:f.ob&&f.ob.glb||null,brick:!!f.brickModel,roo:!!f.roo,skel:!!f.skel,engaged:!!f.engaged,vis:f.root.visible,scale:+f.root.scale.x.toFixed(2)}));
QA.bbox=f=>{const b=new THREE.Box3().setFromObject(f.root);return [b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].map(v=>+v.toFixed(2))};
window.__ready=1;
</script>`;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
export async function start() {
  fs.writeFileSync(path.join(root, '__qa-b.html'), HTML);
  const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const url = `http://127.0.0.1:${srv.address().port}/__qa-b.html`;
  async function page() {
    const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
    const errs = [], net = [];
    pg.on('pageerror', e => errs.push('pageerror: ' + e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ').replace(/http:\/\/127[^/]+/g, '').slice(0, 260)));
    pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver Message/.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 300) + (/Failed to load/.test(m.text()) ? ' <' + (m.location()?.url || '').replace(/http:\/\/127[^/]+/, '') + '>' : '')); });
    pg.on('requestfailed', r => net.push('FAILED ' + r.url().replace(/http:\/\/127[^/]+/, '') + ' ' + (r.failure()?.errorText || '')));
    pg.on('response', r => { if (r.status() >= 400) net.push(r.status() + ' ' + r.url().replace(/http:\/\/127[^/]+/, '')); });
    await pg.goto(url, { timeout: 180000 }); await pg.waitForFunction('window.__ready', null, { timeout: 180000 });
    return { pg, errs, net };
  }
  return { b, srv, page, close: async () => { await b.close(); srv.close(); } };
}
// mount and wait for foes (or just BQA when none expected)
export async function mount(pg, zone, o = {}, expectFoes = true) {
  const ok = await pg.evaluate(([z, o]) => window.QA.mount(z, o).then(v => v, e => 'ERR ' + e.message), [zone, o]);
  if (ok !== true) return { ok };
  if (expectFoes) { try { await pg.waitForFunction('window.__BQA&&window.__BQA.foes.length>0', null, { timeout: 180000 }); } catch (e) { return { ok: 'no foes after 180 s' }; } }
  return { ok: true };
}
export const sleep = ms => new Promise(r => setTimeout(r, ms));
