// QA agent A shared harness: mounts game-src/brewmaster/scene.js on a fake world, with a FAITHFUL COPY of part 039 store()
// (game-src/039-bag-inventory-and-outfits.js lines 185-212 at HEAD 214b56b) wired as write(), and the mount state built like lines 252-254.
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
export const root = new URL('../..', import.meta.url).pathname.replace(/\/$/,'');
export function writeHarness() {
  fs.writeFileSync(path.join(root, '__qa-a.html'), `<!doctype html><meta charset=utf8><base href="../"><body style="margin:0;background:#789">
<script src=".qa-cache/three.min.js"></script><script type="module">
const Q0=new URLSearchParams(location.search),zone=Q0.get('z')||'tlow',lv=+(Q0.get('lv')||1),xp0=+(Q0.get('xp')||0),half=+(Q0.get('half')||40);
const cfg=JSON.parse(Q0.get('cfg')||'{}');
const THREE=window.THREE,renderer=new THREE.WebGLRenderer({antialias:false});renderer.setSize(480,270);document.body.append(renderer.domElement);
const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(45,16/9,.1,600);camera.position.set(0,14,18);camera.lookAt(0,0,0);
const player={x:0,z:0,mesh:new THREE.Object3D()};const holder=new THREE.Group();scene.add(holder);
const world={group:holder,K:{h:()=>0,x1:-half,x2:half,z1:-half,z2:half,walk:()=>true},camera,renderer,player,z:zone,valid:()=>true,paused:()=>true,
 journalOnly:!!cfg.journalOnly,viewOnly:false,onFoot(){},walk(){},stop(){},walking:()=>false,route:()=>false,pub(){},toast(m){(window.__toasts??=[]).push(m)}};
// ---- fake cafe save S (what part 039 reads) ----
const S=window.__S={coins:cfg.coins??100,stamina:cfg.stamina??100,stock:{tea:cfg.tea??2,beans:cfg.beans??5},
  fernRun:cfg.fresh?undefined:{lv,xp:xp0,job:3,campaign:{},...(cfg.run||{})}};
const keys=['fernCaps','fernLeaves','fernHoney','fernSilk'];
const fails=window.__storeFails=[];window.__writes=0;window.__exits=[];
let slotJSON=JSON.stringify(S);const save=()=>{slotJSON=JSON.stringify(S)},readSlot=()=>JSON.parse(slotJSON);
// ---- copy of part 039 lines 185-212 (current() is always true here; slot = JSON round trip) ----
    const resources=()=>[S.coins,...keys.map((k,i)=>S.fernRun?.bag?.[i]??0),S.stock.tea??0,S.stock.beans??0];
    let balance=resources();
    function store(data,energy){
      const now=resources();
      const state=structuredClone(data),{tea,beans}=state.campaign.stock;
      if(Number.isFinite(state.coins))state.coins=Math.round(state.coins);
      const snapshot=[state.coins,...state.bag,tea,beans];
      if(Number.isFinite(state.xp))state.xp=Math.max(0,Math.round(state.xp));
      const next=snapshot.map((v,i)=>{const n=now[i]+v-balance[i];return Number.isFinite(n)?Math.round(n):n});
      const sta=cfg.journalOnly?S.stamina:energy;
      state.bag=next.slice(1,5);
      const why=next.length!==7||next.some(n=>!Number.isSafeInteger(n)||n<0)?'items '+JSON.stringify(next):
        !Number.isInteger(state.lv)||state.lv<1||state.lv>50?'level '+state.lv:!Number.isSafeInteger(state.xp)||state.xp<0?'xp '+state.xp:
        !Number.isFinite(energy)||energy<0||energy>100?'stamina '+energy:'';
      if(why){window.__lastStoreError=why;throw Error('Invalid battle result ('+why.split(' ')[0]+')');}
      delete state.coins;delete state.campaign.stock;
      const before={coins:S.coins,stock:S.stock,fernRun:S.fernRun,stamina:S.stamina};
      Object.assign(S,{coins:next[0],stock:{...S.stock,tea:next[5],beans:next[6]},fernRun:state,stamina:sta});
      save();
      const stored=readSlot();
      if(!stored||stored.coins!==S.coins||stored.stamina!==sta||
         JSON.stringify(stored.fernRun)!==JSON.stringify(state)||
         stored.stock?.tea!==next[5]||stored.stock?.beans!==next[6]){
        Object.assign(S,before);throw Error('Save failed');
      }
      balance=snapshot;
    }
// ---- end of copy ----
function write(d,energy){window.__writes++;try{store(d,energy)}catch(e){fails.push({msg:e.message,why:window.__lastStoreError,energy,ctx:window.__ctx||'',lv:d.lv,xp:d.xp,coins:d.coins,bag:d.bag&&d.bag.slice(),stock:d.campaign&&d.campaign.stock&&{...d.campaign.stock},S:{coins:S.coins,stock:S.stock,stamina:S.stamina}});throw e}}
// mount state like part 039 lines 252-254
const state=structuredClone(S.fernRun||{lv:1,xp:0,campaign:{}});
state.bag=balance.slice(1,5);state.coins=balance[0];state.campaign.stock={tea:balance[5],beans:balance[6]};state.campaign.quality??='Low';
window.__BQA_ON=1;if(cfg.noserver)window.__nobattleserver=1;
window.__rpcCalls=[];window.__rpc=null; // null = signed out, like part 039: Promise.reject(Error('signed out'))
const {mount}=await import('./game-src/brewmaster/scene.js?qa='+Date.now());
const host=document.createElement('div');host.id='fieldBattle';host.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:55';document.body.append(host);
window.__game=mount(host,THREE,new AbortController().signal,{world,trial:false,beans:0,
  rpc:(fn,a)=>{window.__rpcCalls.push({fn,a:{...a}});return window.__rpc?window.__rpc(fn,a):Promise.reject(Error('signed out'))},
  read:()=>JSON.stringify(state),energy:()=>S.stamina??100,items:()=>[],jobs:()=>[],write,exit:(defeat,err)=>{window.__exits.push({defeat:!!defeat,err:err?String(err.message||err):null})}});
window.__world=world;window.__ready=1;
</script>`);
}
export function cleanup() { try { fs.unlinkSync(path.join(root, '__qa-a.html')); } catch (e) { } }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
export async function boot() {
  writeHarness();
  const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const base = `http://127.0.0.1:${srv.address().port}/__qa-a.html`;
  async function open(q) {
    const pg = await b.newPage({ viewport: { width: 480, height: 270 } }); const errs = [];
    pg.on('pageerror', e => errs.push('pageerror: ' + e.message));
    pg.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/Failed to load resource|GPU stall|WebGL|GL Driver|deprecat/i.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
    const qs = Object.entries(q).map(([k, v]) => k + '=' + encodeURIComponent(typeof v === 'object' ? JSON.stringify(v) : v)).join('&');
    await pg.goto(base + '?' + qs, { timeout: 180000 });
    const wantFoes = !(q.cfg && q.cfg.journalOnly);
    try { await pg.waitForFunction(wantFoes ? 'window.__BQA&&window.__BQA.foes.length>0' : 'window.__BQA', null, { timeout: 180000 }); }
    catch (e) { errs.push('MOUNT TIMEOUT'); }
    return { pg, errs };
  }
  return { b, srv, open, close: async () => { await b.close(); srv.close(); cleanup(); } };
}
// runs in the page: kill one foe through the real damage path. Returns what happened.
export const pageHelpers = `
window.__killOne=function(f,opt){opt=opt||{};const Q=window.__BQA,dt=1/30;const d0={c:Q.data.coins,x:Q.data.xp,l:Q.data.lv};
  f.root.position.set(0,0,-3);f.home=f.root.position.clone();Q.p.set(0,0,0);window.__world.player.x=0;window.__world.player.z=0;
  Q.select(f);if(!Q.autoHunt)Q.toggleHunt();let t=0,forced=false;const lim=opt.sec||6;
  while(f.hp>0&&t<lim+5){Q.hp=Q.max();if(!opt.keepEnergy)Q.energy=100;Q.p.set(0,0,0);if(f.p.distanceTo(Q.p)>5)f.root.position.set(0,0,-3);f.engaged=true;if(Q.paused)Q.paused=false;
    if(t>=lim&&!forced){forced=true;if(f.hp>1)f.hp=1}
    Q.step(dt);t+=dt}
  return {killed:f.hp<=0,forced,sec:+t.toFixed(2),dc:Q.data.coins-d0.c,dx:Q.data.xp-d0.x,dl:Q.data.lv-d0.l,ended:Q.ended};};
window.__check=function(){const d=window.__BQA.data,bad=[];const I=v=>Number.isSafeInteger(v)&&v>=0;
  if(!I(d.coins))bad.push('coins '+d.coins);if(!Array.isArray(d.bag)||d.bag.length!==4||!d.bag.every(I))bad.push('bag '+JSON.stringify(d.bag));
  if(!I(d.campaign?.stock?.tea)||!I(d.campaign?.stock?.beans))bad.push('stock '+JSON.stringify(d.campaign?.stock));
  if(!Number.isInteger(d.lv)||d.lv<1||d.lv>50)bad.push('lv '+d.lv);if(!I(d.xp))bad.push('xp '+d.xp);
  const en=window.__BQA.energy;if(!Number.isFinite(en)||en<0||en>100)bad.push('energy '+en);
  for(const [k,v] of Object.entries(d.ob||{}))if(!I(v))bad.push('ob.'+k+' '+v);for(const [k,v] of Object.entries(d.tonics||{}))if(!I(v))bad.push('tonics.'+k+' '+v);
  if(!Number.isFinite(d.brewXP))bad.push('brewXP '+d.brewXP);return bad};
`;
