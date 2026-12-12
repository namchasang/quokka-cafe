// ---------- World map (Look Lab ?worldmap, Paul 12 Dec 2026: "ทั้ง 2 ที่") ----------
// The 3D world map from the World Map Look Lab inside the game, in two places:
//  1. the big map's "Perth map" button becomes "World map" and opens it to look around (you-are-here marker);
//  2. tapping a station or jetty ("Where to?") opens it with that line's stops as buttons on the map; tap a stop, then Go.
// Same fares, locks and Perth Pass checks as the list (openTravel); "List" still opens the old list.
// Brick Town and Brick Outpost show as "coming soon" until their map modules exist.
// It draws in its own canvas only while open (its own WebGL renderer, built on first open, stopped on close).
var WORLDMAP_LIVE=false;/* Look Lab until Paul says it goes live: open the game with ?worldmap */
if(WORLDMAP_LIVE||/[?&#]worldmap\b/.test(location.search+location.hash))(()=>{try{
const WM={open:false,built:false,mode:'view',from:null,sel:null};window.__WM=WM;
// where each game place sits on the world map
const SPOT={brk:[71,-27],island:[-42,1.5],freo:[15,17],cbd:[37,-6.5],sp:[38.5,7.6],hi:[41,2.4],vp:[42,15],air:[64,22]};
const STOP={train:{freo:[15.5,19],cbd:[37,-10.6],vp:[49,13.5],air:[62.5,19.2],brk:[70,-23.6]},
            ferry:{island:[-29.6,3.6],freo:[8.4,19.4],cbd:[36.6,.4],sp:[38.5,5.4]}};
const SOON=[['Brick Town','Mining town · end of the railway',[71,-29]],['Brick Outpost','Port · shuttle train to Brick Town',[67,-45.5]]];
const NAMES=[['Rottnest Island',[-42,1]],['Fremantle',[15,16]],['Perth CBD',[37.5,-9]],['Perth Airport',[64,24]]];

// ---------- overlay ----------
const ov=document.createElement('div');ov.id='wxOv';ov.hidden=true;
ov.innerHTML='<div id="wxCv"></div><div id="wxLb"></div>'+
  '<div id="wxTop"><b id="wxT">World map</b><span id="wxS"></span></div>'+
  '<div id="wxCard" hidden><b id="wxCn"></b><span id="wxCs"></span><div id="wxCb"></div></div>'+
  '<div id="wxBar"><button type="button" id="wxRl">⟲</button><button type="button" id="wxRr">⟳</button>'+
  '<button type="button" id="wxList">List</button><button type="button" id="wxLocal">Local map</button><button type="button" id="wxClose">Close</button></div>';
document.body.appendChild(ov);
const st=document.createElement('style');st.textContent=
 'body.wxOpen #dlg,body.wxOpen #toast,body.wxOpen .h2ban{visibility:hidden!important}#wxOv{position:fixed;inset:0;z-index:2147483000;background:transparent;touch-action:none;font-family:system-ui,-apple-system,sans-serif}#wxOv[hidden]{display:none}'+
 '#wxCv{position:absolute;inset:0;width:100%;height:100%;display:block}#wxLb{position:absolute;inset:0;pointer-events:none;overflow:hidden}'+
 '.wxL{position:absolute;transform:translate(-50%,-100%);white-space:nowrap;font:800 12.5px system-ui;color:#fff;background:rgba(22,48,74,.85);padding:3px 8px;border-radius:9px}'+
 '.wxL small{display:block;font-weight:600;font-size:10px;opacity:.85}.wxL.soon{background:rgba(255,255,255,.75);color:#3d5a73;border:2px dashed #3d5a73}'+
 '.wxS{position:absolute;transform:translate(-50%,-100%);pointer-events:auto;white-space:nowrap;font:800 12px system-ui;border:2px solid #f2b233;background:#fff;color:#1d3b57;padding:5px 9px;border-radius:12px;min-height:30px;box-shadow:0 2px 6px rgba(0,0,0,.25)}'+
 '.wxS.dim{opacity:.45;border-color:#aab}.wxS.here{background:#1d3b57;color:#ffe6a8;border-color:#1d3b57}.wxS.lock{border-color:#c9573c;color:#8a3a2a}.wxS.on{background:#f2b233}'+
 '.wxYou{position:absolute;transform:translate(-50%,-100%);font:900 12px system-ui;color:#1d3b57;background:#ffe6a8;border:2px solid #1d3b57;border-radius:12px;padding:3px 8px;pointer-events:none}'+
 '#wxTop{position:absolute;left:10px;top:calc(10px + env(safe-area-inset-top,0px));background:rgba(255,255,255,.94);border-radius:14px;padding:8px 12px;color:#1d3b57;font-size:12px;max-width:70vw}#wxTop b{display:block;font-size:15px}'+
 '#wxCard{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(70px + env(safe-area-inset-bottom,0px));background:#fff;border-radius:16px;padding:10px 14px;color:#1d3b57;box-shadow:0 4px 16px rgba(0,0,0,.25);min-width:240px;max-width:90vw;text-align:center}'+
 '#wxCard b{display:block;font-size:15px}#wxCard span{display:block;font-size:12px;margin:2px 0 8px}#wxCb{display:flex;gap:6px;justify-content:center}'+
 '#wxOv button{border:0;border-radius:12px;padding:9px 13px;min-height:40px;font:800 13px system-ui;background:#1d3b57;color:#ffe6a8}#wxOv #wxCb button.go{background:#f2b233;color:#1d3b57}'+
 '#wxBar{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom,0px));display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:96vw}';
document.head.appendChild(st);
const $w=id=>document.getElementById(id);

// ---------- scene (same build as the World Map Look Lab) ----------
let R,S,C,LB=[],YOU=null,clock,tt=0,raf=0,T={x:14,z:0},az=0,dist=150,ent=null;
function build(){WM.built=true;const V=(x,y,z)=>new THREE.Vector3(x,y,z);let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
  R=renderer;
  S=new THREE.Scene();S.background=new THREE.Color(0x9ad9e4);S.fog=new THREE.Fog(0x9ad9e4,190,360);C=new THREE.PerspectiveCamera(34,1,1,800);
  S.add(new THREE.HemisphereLight(0xfff6e0,0x6fa7b8,.55));const sun=new THREE.DirectionalLight(0xfff1d6,.75);sun.position.set(-60,90,40);sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-110,right:110,top:80,bottom:-80,near:10,far:260});sun.shadow.bias=-.0006;S.add(sun);
  // toon gradient: three soft bands
  const gtex=(()=>{const d=new Uint8Array([110,110,110,255, 190,190,190,255, 255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
  const MC={};const M=c=>MC[c]||(MC[c]=new THREE.MeshToonMaterial({color:c,gradientMap:gtex}));
  function add(geo,col,x,y,z,o={}){const m=new THREE.Mesh(geo,M(col));m.position.set(x,y,z);if(o.ry)m.rotation.y=o.ry;if(o.rx)m.rotation.x=o.rx;
    m.castShadow=o.cast!==false;m.receiveShadow=true;(o.parent||S).add(m);return m;}
  const box=(w,h,d,col,x,y,z,o)=>add(new THREE.BoxGeometry(w,h,d),col,x,y+h/2,z,o);
  const cyl=(r1,r2,h,col,x,y,z,o={})=>add(new THREE.CylinderGeometry(r1,r2,h,o.seg||14),col,x,y+h/2,z,o);
  const ball=(r,col,x,y,z,o)=>add(new THREE.SphereGeometry(r,12,10),col,x,y,z,o);
  
  // ---------- sea ----------
  const sea=new THREE.Mesh(new THREE.CircleGeometry(300,64),new THREE.MeshToonMaterial({color:0x3fb7cf,gradientMap:gtex}));
  sea.rotation.x=-Math.PI/2;sea.receiveShadow=true;S.add(sea);
  function shallows(pts,grow,col,y){const sh=new THREE.Shape(pts.map(p=>{const c=centroid(pts);const dx=p[0]-c[0],dz=p[1]-c[1],l=Math.hypot(dx,dz);return new THREE.Vector2(p[0]+dx/l*grow,-(p[1]+dz/l*grow));}));
    const m=new THREE.Mesh(new THREE.ShapeGeometry(sh,24),new THREE.MeshToonMaterial({color:col,gradientMap:gtex}));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;S.add(m);}
  function centroid(p){let x=0,z=0;p.forEach(q=>{x+=q[0];z+=q[1];});return[x/p.length,z/p.length];}
  // land slab from an outline (x,z) with a rounded bevel
  function land(pts,h,col,top){const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],-p[1])));
    const g=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:true,bevelSize:.6,bevelThickness:.5,bevelSegments:3,curveSegments:24});
    const m=new THREE.Mesh(g,[M(top),M(col)]);m.rotation.x=-Math.PI/2;m.position.y=-.5;m.castShadow=m.receiveShadow=true;S.add(m);return m;}
  const blob=(cx,cz,rx,rz,n,j)=>{const a=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2,k=1+(rnd()-.5)*j;a.push([cx+Math.cos(t)*rx*k,cz+Math.sin(t)*rz*k]);}return a;};
  function tree(x,z,y,s=1,kind){if(kind==='pine'){cyl(.12*s,.15*s,.7*s,0x7a5a3c,x,y,z);add(new THREE.ConeGeometry(.75*s,1.9*s,9),0x2f7a4c,x,y+1.5*s,z);return;}
    cyl(.1*s,.14*s,.6*s,0x7a5a3c,x,y,z);ball(.7*s,kind==='tea'?0x5f9a4e:0x3f8c55,x,y+.95*s,z,{});ball(.48*s,kind==='tea'?0x6fae58:0x4f9e62,x+.35*s,y+1.25*s,z-.2*s);}
  
  // ---------- 1. Rottnest Island ----------
  const ROT=[[-54,1],[-52,-2],[-47,-3.5],[-42,-2.8],[-38,-4],[-33,-2.5],[-30.5,0],[-31,3.5],[-34,5.5],[-39,5],[-43,6.2],[-48,5],[-52,3.8]];
  shallows(ROT,4.5,0x8fe0e3,.02);shallows(ROT,2,0xbfeee8,.04);
  land(ROT,.9,0xf3e2b8,0x8cc46a);
  [[-45,1.2,1.6],[-40.5,.4,1.2],[-49,2.2,1]].forEach(([x,z,r])=>{const m=add(new THREE.CylinderGeometry(r,r,.05,24),0xf2b4c0,x,.92,z,{cast:false});m.scale.z=.7;});
  for(let i=0;i<70;i++){const x=-52+rnd()*20,z=-2+rnd()*7;if(Math.hypot(x+33,z-2.5)<4||Math.abs(z-1)<.4)continue;
    let inLake=[[-45,1.2,1.8],[-40.5,.4,1.4],[-49,2.2,1.2]].some(([a,b,r])=>Math.hypot(x-a,(z-b)/.7)<r);if(inLake)continue;tree(x,z,.9,.55+rnd()*.35,rnd()<.4?'pine':'tea');}
  // island rail: one line, a station at each end, a little train
  const rotRail=new THREE.CatmullRomCurve3([V(-50,1,1),V(-45,1,-.6),V(-40,1,-1.5),V(-35.5,1,-.3)]);
  add(new THREE.TubeGeometry(rotRail,40,.12,6),0x6b5a4c,0,0,0,{cast:false});
  [[-50,1],[-35.5,-.3]].forEach(([x,z])=>{box(1.4,.5,.9,0xf6efe1,x,.9,z+1);box(1.6,.12,1.1,0xc9573c,x,1.4,z+1);});
  const islTrain=new THREE.Group();S.add(islTrain);box(1.1,.45,.5,0x2f6f9a,0,0,0,{parent:islTrain});box(.9,.4,.5,0xf2c14e,-1.2,0,0,{parent:islTrain});
  // café by the jetty, jetty, bus
  const cafe=new THREE.Group();cafe.position.set(-32.6,.9,3.2);S.add(cafe);
  box(2.2,1.1,1.6,0xfff4e0,0,0,0,{parent:cafe});add(new THREE.ConeGeometry(1.75,.9,4),0xe06f4f,0,1.55,0,{parent:cafe,ry:Math.PI/4});
  cyl(.5,.5,.05,0xf2b233,1.6,.4,0,{parent:cafe});cyl(.05,.05,.8,0xffffff,1.6,0,0,{parent:cafe});
  box(4,.15,.7,0xb98b5c,-29.3,.55,3.6);[0,1,2,3].forEach(i=>cyl(.08,.08,.8,0x8a6440,-30.9+i*1.1,-.2,3.95));
  box(1.2,.45,.55,0x55a7d9,-41,.92,3.2,{ry:.1});
  
  // ---------- mainland + river ----------
  const RAIL0=new THREE.CatmullRomCurve3([V(15.5,.7,19),V(21,.7,18.6),V(26,.7,15.5),V(29.5,.7,9.5),V(31.5,.7,3.5),V(33,.7,-3.5),V(36,.7,-10.6),V(40.5,.7,-10.4),V(44.5,.7,-5),V(46.5,.7,2),V(47.5,.7,9.5),V(50,.7,15.5),V(56,.7,18.5),V(62.5,.7,19.2),V(68.5,.7,15),V(72.5,.7,4),V(73.5,.7,-8),V(72.5,.7,-18),V(70,.7,-23.6)]);
  const MAIN=[[8.5,-45],[7.8,-30],[8.6,-12],[9.2,-2],[8.2,6],[8.4,15],[9.4,30],[8.8,40],[82,40],[82,-45]];
  shallows([[8.5,-60],[7,-30],[7.6,0],[7.2,15],[8,30],[7.6,60],[6,40],[6,-45]],0,0x8fe0e3,.03);
  land(MAIN,.6,0xe9d6a8,0x9ccc72);
  const river=new THREE.CatmullRomCurve3([V(6,0,12.5),V(12,0,13),V(18,0,12.2),V(24,0,9.5),V(29,0,4.5),V(34,0,2),V(39,0,1.6),V(44,0,3.5),V(50,0,7),V(58,0,11),V(70,0,14)]);
  for(let i=0;i<=160;i++){const p=river.getPoint(i/160);const wide=Math.max(0,1-Math.abs(p.x-38)/7);const r=1.5+wide*3.2;
    add(new THREE.CylinderGeometry(r,r,.06,20),0x48bdd2,p.x,.64,p.z,{cast:false});}
  function grass(x,z,w,d,col=0x8cc76a){add(new THREE.BoxGeometry(w,.06,d),col,x,.66,z,{cast:false});}
  
  // suburbs and bush on the mainland (kept off the river, towns, rail and the saved areas)
  {const busy=(x,z)=>Math.hypot(x-15,z-19)<7||Math.hypot(x-37,z-5)<9||Math.hypot(x-64,z-23)<11||Math.hypot(x-71,z+27)<12.5||Math.hypot(x-67,z+42)<5||(Math.abs(x-69)<2&&z<-24)||Math.hypot(x-42,z-15)<5.4||Math.hypot(x-38.5,z-7.6)<4.2;
   const nearRiver=(x,z)=>{for(let i=0;i<=80;i++){const q=river.getPoint(i/80);if(Math.hypot(q.x-x,q.z-z)<(Math.abs(q.x-38)<7?5.2:2.6))return true;}return false;};
   const nearRail=(x,z)=>{for(let i=0;i<=80;i++){const q=RAIL0.getPoint(i/80);if(Math.hypot(q.x-x,q.z-z)<1.6)return true;}return false;};
   for(let i=0;i<260;i++){const x=11+rnd()*68,z=-40+rnd()*76;if(busy(x,z)||nearRiver(x,z)||nearRail(x,z))continue;
     if(rnd()<.35&&Math.abs(z)<26&&x<60){const c=[0xfff1d8,0xf3e2c4,0xe8f0f4][i%3];box(.9,.6,.8,c,x,.66,z);box(1,.1,.9,[0xc9573c,0x6b8fa8,0xb98b5c][i%3],x,1.26,z);}
     else tree(x,z,.66,.55+rnd()*.4,rnd()<.5?'pine':'gum');}}
  
  // ---------- 3. Fremantle (south of the river mouth) ----------
  const _f0=S.children.length;
  grass(15,4,10,9,0xd6c79e);
  [[11,2.5,0xf0d9a8],[12.5,0.5,0xe7c590],[14.2,1.8,0xf3e5c8],[16,0.4,0xe9cf9a],[17.5,2.2,0xf0dcb0],[13,-1.6,0xe3bd86],[15.6,-1.8,0xf6ead0],[18,-0.8,0xdcb27c]].forEach(([x,z,c],i)=>{
    const h=1+((i*7)%3)*.35;box(1.5,h,1.3,c,x,.66,z);box(1.6,.18,1.4,[0xb44b3a,0x4d7b9a,0x6b8f5a][i%3],x,.66+h,z);});
  // shopping street: general store, grocery, boat and ute dealerships
  [[13,6.2,0xfff1d8,0xe0564a],[15,6.2,0xfff1d8,0x4caf6e],[17.2,6.1,0xe6f1f7,0x2f6f9a],[19.4,6.1,0xf5ead6,0xf2b233]].forEach(([x,z,c,a])=>{box(1.8,1.3,1.4,c,x,.66,z);box(1.9,.12,.5,a,x,1.5,z+.95);});
  box(1.3,.4,.6,0x2f6f9a,17.2,.66,8);box(1,.45,.55,0xd84a3a,19.4,.66,8);
  // harbour, fishing boats, seafood market, ferry terminal
  box(5,.2,1,0xb98b5c,9.3,.25,8.5,{ry:.1});box(2.2,1.1,1.5,0xd9e6ee,11,.66,9.8);box(2.3,.15,1.6,0x2a7aa8,11,1.76,9.8);
  [[7.4,10],[6.6,11.4],[8.6,11.2]].forEach(([x,z])=>{const b=new THREE.Group();b.position.set(x,.08,z);S.add(b);box(1.2,.35,.5,0xf6f1e6,0,0,0,{parent:b});box(.4,.3,.35,0x2f6f9a,.2,.35,0,{parent:b});cyl(.03,.03,1.1,0x6b5040,-.3,.35,0,{parent:b});});
  box(.6,.2,3.6,0xb98b5c,8.4,.25,4.2);box(1.6,.9,1.2,0xffffff,10.2,.66,4.4);box(1.7,.12,1.3,0xe0564a,10.2,1.56,4.4);
  
  S.children.slice(_f0).forEach(o=>{o.position.z+=15;});
  // ---------- 4. Perth CBD ----------
  grass(37,-6,12,8,0xc9d3d6);grass(32,-2.8,4,3);grass(42,-1.4,4,2.2);
  [[34,-8,6.5],[35.8,-7.2,9],[37.6,-8.4,7.5],[39.4,-7,11],[41,-8.2,6],[36.6,-5.4,5],[38.6,-5.2,8],[40.6,-5.6,5.5]].forEach(([x,z,h],i)=>{
    const c=[0x8fc3df,0xd8e8f0,0x6fa9cf,0xf0f4f6][i%4];box(1.5,h,1.5,c,x,.66,z);box(1.1,.4,1.1,0xffffff,x,.66+h,z);
    for(let k=1;k<h;k+=1.2)box(1.56,.08,1.56,0x4a7ea3,x,.66+k,z,{cast:false});});
  for(let i=0;i<10;i++)tree(30.8+rnd()*2.4,-4+rnd()*2.4,.66,.5);
  box(5,.2,1.2,0xe9e1d0,37,.62,-1.4);box(1.6,.8,1,0xffffff,37,.8,-.6);box(1.7,.12,1.1,0xe0564a,37,1.6,-.6);
  
  // ---------- 5. Perth Airport (south of the river) ----------
  const _a0=S.children.length;
  grass(64,-17,20,14,0xa7cf7c);
  add(new THREE.BoxGeometry(18,.08,1.6),0x4d5560,65,.7,-21,{cast:false,ry:.15});
  for(let i=0;i<9;i++)add(new THREE.BoxGeometry(1,.02,.15),0xffffff,57.5+i*1.9,.76,-21+(-7.5+i*1.9)*-.15,{cast:false,ry:.15});
  box(8,1.3,2,0xeaf1f6,63,.66,-14.6,{ry:.15});add(new THREE.CylinderGeometry(1.2,1.2,8,20,1,false,0,Math.PI),0x9cc7e0,63,1.96,-14.6,{rx:0,ry:.15+Math.PI/2}).rotation.z=Math.PI/2;
  cyl(.3,.4,3.2,0xf0f0f0,69,.66,-15.4);box(1.1,.6,1.1,0x6fa9cf,69,3.86,-15.4);
  function plane(x,z,ry,y=.9){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;S.add(g);
    add(new THREE.CylinderGeometry(.32,.25,3.4,10),0xffffff,0,0,0,{parent:g}).rotation.z=Math.PI/2;
    box(.9,.06,3.6,0xf4f4f4,0,-.05,0,{parent:g});box(.7,.06,1.4,0xf4f4f4,-1.5,0,0,{parent:g});box(.5,.7,.06,0x2f6f9a,-1.5,.05,0,{parent:g});return g;}
  plane(60,-16.8,.15);plane(66,-17.6,.15);S.children.slice(_a0).forEach(o=>{o.position.z+=40;});const flyer=plane(0,0,0,6);
  
  
  // ---------- 2. Brick Town (inland mining town, end of the railway; no sea to draw) ----------
  {const BX=71,BZ=-27;
   const pad=add(new THREE.CylinderGeometry(11,11.6,.12,40),0xd2774a,BX,.62,BZ,{cast:false});pad.scale.z=.85;
   const bands=[0xd9a05e,0xc98a4e,0xe2b77a,0xa8a39a,0x8c8780];
   for(let i=0;i<5;i++){const r=4.2-i*.75;add(new THREE.CylinderGeometry(r,r,.08,32),bands[i],BX+4,.66-i*.0+i*.001,BZ-1.5,{cast:false});}
   for(let i=0;i<5;i++){const r=4.2-i*.75;const m=add(new THREE.CylinderGeometry(r,r-.2,.25,32,1,true),new THREE.MeshToonMaterial({color:bands[i],gradientMap:gtex,side:THREE.BackSide}),BX+4,.55-i*.25,BZ-1.5,{cast:false});}
   add(new THREE.CircleGeometry(.6,20),0x7d7a76,BX+4,-.6,BZ-1.5,{cast:false,rx:-Math.PI/2});
   [[BX+2.2,BZ+.2],[BX+5.4,BZ-3]].forEach(([x,z])=>box(.45,.3,.3,0xf2c230,x,.72,z));
   cyl(2.2,3,1.4,0xc77a4e,BX+8,.6,BZ-7.5,{seg:22});
   for(let i=0;i<5;i++){const x=BX-8+i*1.5;box(1.2,.9+(i%3)*.3,1.1,[0xe9c99a,0xd98f6a,0xf0dfc0,0xc96b4c][i%4],x,.66,BZ+1.8);box(1.25,.1,1.15,0x8f969b,x,1.56+(i%3)*.3,BZ+1.8);}
   box(1.6,1.3,1.3,0xe8cf8e,BX-3.6,.66,BZ-.8);box(.6,1.5,.6,0xedd69a,BX-3.6,1.96,BZ-.8);add(new THREE.ConeGeometry(.5,.6,4),0xc9573c,BX-3.6,3.76,BZ-.8,{ry:Math.PI/4});
   for(let i=0;i<12;i++){const x=BX-9+rnd()*6,z=BZ-6+rnd()*5;box(.8,.5,.7,0xf1e7d2,x,.66,z);box(.85,.1,.75,[0xa7aeb3,0xb34a32][i%2],x,1.16,z);}
   [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>add(new THREE.BoxGeometry(.1,3,.1),0x4a3a30,BX-6+a*.35,2.1,BZ-7+b*.35));add(new THREE.CylinderGeometry(.35,.35,.08,14),0x2f2f2f,BX-6,3.7,BZ-7,{rx:Math.PI/2});
   cyl(.25,.35,3.6,0xa9492e,BX-2.5,.66,BZ-8.5);
   for(let k=0;k<3;k++){const x=BX+1+k*1.3,z=BZ+6;add(new THREE.SphereGeometry(.55,12,8,0,Math.PI*2,0,Math.PI/2),0xb24a2c,x,.66,z);}
   for(let i=0;i<6;i++)box(.6,.35,.4,0xc9452b,BX+1+(i%3)*.8,.66,BZ+7.6+Math.floor(i/3)*.6);
   for(let i=0;i<14;i++){const a=rnd()*6.28,r=8+rnd()*3;const x=BX+Math.cos(a)*r,z=BZ+Math.sin(a)*r*.85;if(Math.hypot(x-BX,z-BZ)>11)continue;const m=ball(.35,0x9aa58a,x,.8,z);m.scale.y=.6;}}
  
  
  // ---------- Brick Outpost: a small port on the north coast, a short shuttle line into Brick Town ----------
  {const OX=67,OZ=-44.2;
   box(7,.12,4,0xd9c8a6,OX,.62,OZ+1,{cast:false});
   box(1,.2,6,0xb98b5c,OX-1.5,.25,OZ-3.6);[0,1,2].forEach(i=>cyl(.1,.1,.8,0x8a6440,OX-1.1,-.3,OZ-1.8-i*1.8));
   box(2.4,1.2,1.6,0xc96b4c,OX+1.6,.66,OZ+1.4);box(2.6,.15,1.8,0x8f969b,OX+1.6,1.86,OZ+1.4);
   box(1.6,.9,1.2,0xffffff,OX-1.6,.66,OZ+1.6);box(1.7,.12,1.3,0xe0564a,OX-1.6,1.56,OZ+1.6);
   [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>add(new THREE.BoxGeometry(.1,2.6,.1),0xe2a53a,OX+.6+a*.3,1.9,OZ-1.2+b*.3));
   add(new THREE.BoxGeometry(3,.14,.14),0xe2a53a,OX-.4,3.25,OZ-1.2,{});
   for(let i=0;i<6;i++)box(.55,.32,.4,0xc9452b,OX+.4+(i%3)*.65,.66,OZ+.1+Math.floor(i/3)*.5);
   const bg=new THREE.Group();bg.position.set(OX-3,.06,OZ-4);S.add(bg);box(2.2,.35,1,0x5b4a3c,0,0,0,{parent:bg});for(let k=0;k<4;k++)box(.45,.3,.35,0xc9452b,-.7+k*.45,.35,0,{parent:bg});
   cyl(.35,.45,2.4,0xffffff,OX+3.2,.66,OZ-.2);cyl(.42,.42,.5,0xe0564a,OX+3.2,3.06,OZ-.2);}
  const SPUR=new THREE.CatmullRomCurve3([V(70.4,.7,-24.4),V(70.4,.7,-29),V(70.6,.7,-34),V(69.2,.7,-39),V(67.8,.7,-41.6)]);
  add(new THREE.TubeGeometry(SPUR,60,.24,6),0x7b6e64,0,.02,0,{cast:false});add(new THREE.TubeGeometry(SPUR,60,.11,6),0x3b4a5c,0,.12,0,{cast:false});
  {const p=SPUR.getPoint(1);box(2.4,.25,.8,0xe9e4da,p.x+.9,.66,p.z);box(2,.08,.85,0xf2b233,p.x+.9,1.5,p.z);}
  const shuttle={cars:[],u:0};for(let i=0;i<2;i++){const g=new THREE.Group();S.add(g);box(1.5,.65,.7,0xb8412c,0,0,0,{parent:g});box(1.52,.12,.72,0xf2e3c0,0,.45,0,{parent:g});shuttle.cars.push(g);}
  
  // ---------- railway (existing city train: Fremantle · Perth · Victoria Park · Airport Central) ----------
  const RAIL=RAIL0;const _unused=([V(15.5,.7,19),V(21,.7,18.6),V(26,.7,15.5),V(29.5,.7,9.5),V(31.5,.7,3.5),V(33,.7,-3.5),V(36,.7,-10.6),V(40.5,.7,-10.4),V(44.5,.7,-5),V(46.5,.7,2),V(47.5,.7,9.5),V(50,.7,15.5),V(56,.7,18.5),V(62.5,.7,19.2),V(68.5,.7,15),V(72.5,.7,4),V(73.5,.7,-8),V(72.5,.7,-18),V(70,.7,-23.6)]);
  add(new THREE.TubeGeometry(RAIL,240,.26,6),0x7b6e64,0,.02,0,{cast:false});
  add(new THREE.TubeGeometry(RAIL,240,.12,6),0x3b4a5c,0,.12,0,{cast:false});
  const STN=[{n:'Fremantle Station',t:0},{n:'Perth Station',t:0},{n:'Victoria Park Station',t:0,fu:1},{n:'Airport Central',t:0},{n:'Brick Town Station',t:0}];
  const near=(p)=>{let best=0,bd=1e9;for(let i=0;i<=600;i++){const q=RAIL.getPoint(i/600);const d=q.distanceTo(p);if(d<bd){bd=d;best=i/600;}}return best;};
  STN[0].t=near(V(15.5,.7,19));STN[1].t=near(V(37,.7,-10.6));STN[2].t=near(V(49,.7,13.5));STN[3].t=near(V(62.5,.7,19.2));STN[4].t=near(V(70,.7,-23.6));
  // rail bridges where the line crosses the river
  [[31,6.4,1.25],[46,3.6,1.45]].forEach(([x,z,ry])=>{box(1.4,.22,5.6,0xb8a48c,x,.62,z,{ry});[-1.8,0,1.8].forEach(k=>cyl(.14,.14,.6,0x8c7a66,x+Math.sin(ry)*k,.05,z+Math.cos(ry)*k));});
  STN.forEach(s=>{const p=RAIL.getPoint(s.t),tg=RAIL.getTangent(s.t),ry=Math.atan2(-tg.z,tg.x);
    box(3.2,.25,.9,0xe9e4da,p.x-Math.sin(ry)*.8,.66,p.z-Math.cos(ry)*.8,{ry});
    box(2.6,.08,.95,0xf2b233,p.x-Math.sin(ry)*.8,1.6,p.z-Math.cos(ry)*.8,{ry});
    [-1,1].forEach(k=>cyl(.06,.06,.7,0xffffff,p.x-Math.sin(ry)*.8+Math.cos(ry)*k,.9,p.z-Math.cos(ry)*.8-Math.sin(ry)*k));
    s.p=V(p.x,2.2,p.z);});
  // Victoria Park: open land saved for the next map module
  {const ring=new THREE.Mesh(new THREE.RingGeometry(4.6,4.9,48),new THREE.MeshBasicMaterial({color:0x3d5a73,transparent:true,opacity:.6}));ring.rotation.x=-Math.PI/2;ring.position.set(42,.72,15);S.add(ring);
   const ring2=ring.clone();ring2.geometry=new THREE.RingGeometry(3.4,3.7,48);ring2.position.set(38.5,.72,7.6);S.add(ring2);}
  // 3-car electric train
  const train={cars:[],u:0,dwell:0,dir:1,next:1};const len=RAIL.getLength();
  for(let i=0;i<3;i++){const g=new THREE.Group();S.add(g);box(1.9,.7,.75,0xf3f5f7,0,0,0,{parent:g});box(1.92,.14,.77,0xf2b233,0,.25,0,{parent:g});
    box(1.92,.12,.77,0x2f6f9a,0,.48,0,{parent:g});if(i===0)box(.2,.4,.6,0x203040,.92,.2,0,{parent:g});train.cars.push(g);}
  
  // ---------- ferries ----------
  const FER=[
    {n:'Rottnest ↔ Fremantle',pts:[[-30,4.4],[-20,9],[-8,14],[2,18],[8.4,19.4]]},
    {n:'Rottnest ↔ Brick Outpost',pts:[[-36,-3.4],[-30,-22],[-10,-48],[20,-53],[45,-52],[64,-50]]},
    {n:'Rottnest ↔ Perth CBD',pts:[[-30,4.6],[-16,10],[-3,12.4],[6,12.6],[12,13],[18,12.2],[24,9.5],[29,4.5],[33,1.8],[36.6,.4]]}];
  const yAt=(x,z)=>x>8.5?.68:.05;
  FER.forEach((f,i)=>{f.c=new THREE.CatmullRomCurve3(f.pts.map(([x,z])=>V(x,yAt(x,z),z)));
    const dash=new THREE.Line(new THREE.BufferGeometry().setFromPoints(f.c.getPoints(140).map(p=>V(p.x,p.y+.12,p.z))),new THREE.LineDashedMaterial({color:0xffffff,dashSize:.9,gapSize:.6}));
    dash.computeLineDistances();S.add(dash);
    const b=new THREE.Group();S.add(b);box(1.7,.4,.7,0xffffff,0,0,0,{parent:b});box(1.1,.38,.6,0x2f8fb7,-.1,.4,0,{parent:b});box(.8,.1,.62,0xf2b233,-.1,.78,0,{parent:b});
    f.boat=b;f.u=i*.23;f.sp=.018+i*.003;});
  
  
  const place=(o,c,u,flip)=>{const p=c.getPointAt(u),g=c.getTangentAt(u);o.position.copy(p);o.rotation.y=Math.atan2(-g.z,g.x)+(flip?Math.PI:0);};
  ent=dt=>{tt+=dt;
    FER.forEach(f=>{f.u+=f.sp*dt;const k=f.u%2,u=k<1?k:2-k;place(f.boat,f.c,Math.min(.999,Math.max(.001,u)),k>=1);f.boat.position.y+=Math.sin(tt*2+f.sp*99)*.05;});
    if(train.dwell>0)train.dwell-=dt;else{const target=STN[train.next].t;train.u+=6/len*dt*train.dir;
      if((train.dir>0&&train.u>=target)||(train.dir<0&&train.u<=target)){train.u=target;train.dwell=1.8;if(train.next===STN.length-1)train.dir=-1;else if(train.next===0)train.dir=1;train.next+=train.dir;}}
    train.cars.forEach((c,i)=>{place(c,RAIL,Math.min(.999,Math.max(.001,train.u-train.dir*i*2.05/len)),train.dir<0);c.position.y=.95;});
    {const k=(tt*.07)%2,u=Math.min(.99,Math.max(.01,k<1?k:2-k));shuttle.cars.forEach((c,i)=>{place(c,SPUR,Math.min(.99,Math.max(.01,u-(k<1?1:-1)*i*.06)),k>=1);c.position.y=.95;});}
    {const k=(tt*.08)%2,u=k<1?k:2-k;place(islTrain,rotRail,Math.min(.99,Math.max(.01,u)),k>=1);islTrain.position.y=1.15;}
    {const a=tt*.25;flyer.position.set(64+Math.cos(a)*14,7+Math.sin(tt*.5),24+Math.sin(a)*9);flyer.rotation.y=-Math.atan2(Math.cos(a)*9,Math.sin(a)*14);}};
  clock=new THREE.Clock();}

// ---------- camera: drag pans, pinch / wheel zoom, buttons turn ----------
function cam(){const pol=.95,dx=Math.sin(az)*Math.sin(pol)*dist,dz=Math.cos(az)*Math.sin(pol)*dist;C.position.set(T.x+dx,Math.cos(pol)*dist,T.z+dz);C.lookAt(T.x,0,T.z);}
{const cv=$w('wxCv'),P=new Map();let pd=0;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});if(P.size===2){const[a,b]=[...P.values()];pd=Math.hypot(a.x-b.x,a.y-b.y);}});
  cv.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;
    if(P.size===1){const k=dist/innerHeight*1.1,dx=e.clientX-o.x,dy=e.clientY-o.y;T.x-=(dx*Math.cos(az)+dy*Math.sin(az))*k;T.z-=(-dx*Math.sin(az)+dy*Math.cos(az))*k;T.x=Math.max(-60,Math.min(85,T.x));T.z=Math.max(-55,Math.min(45,T.z));}
    o.x=e.clientX;o.y=e.clientY;if(P.size===2){const[a,b]=[...P.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pd)dist=Math.max(22,Math.min(220,dist*pd/d));pd=d;}});
  const up=e=>{P.delete(e.pointerId);pd=0;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(22,Math.min(220,dist*(e.deltaY>0?1.1:.9)));},{passive:false});
  $w('wxRl').onclick=()=>{az-=Math.PI/4;};$w('wxRr').onclick=()=>{az+=Math.PI/4;};}

// ---------- labels and stop buttons ----------
function mk(cls,html,x,y,z,tap){const d=document.createElement(tap?'button':'div');if(tap){d.type='button';d.onclick=tap;}d.className=cls;d.innerHTML=html;$w('wxLb').appendChild(d);LB.push({d,p:new THREE.Vector3(x,y,z)});return d;}
function zoneNow(){try{return zoneOf(player.x);}catch(e){return null;}}
function locked(mode,z,from){const H=HUBS[mode];if(z===from)return null;
  if(mode==='ferry'&&typeof freoUnlocked==='function'&&!freoUnlocked()&&(z==='freo'||from==='island'&&z!=='island'))return 'Locked (see Quests)';
  try{if(PASS_ZONES.includes(z)&&!hasPass())return '🔒 Perth Pass';}catch(e){}return null;}
function labels(){$w('wxLb').innerHTML='';LB=[];$w('wxCard').hidden=true;WM.sel=null;
  NAMES.forEach(([n,[x,z]])=>mk('wxL',n,x,4.5,z));
  SOON.forEach(([n,s,[x,z]])=>{if(n==='Brick Town'&&HUBS.train.stops.brk){mk('wxL',n,x,4.5,z);return;}mk('wxL soon',n+'<small>'+s+' · coming soon</small>',x,4.5,z);});
  const zq=zoneNow();if(SPOT[zq]&&WM.mode==='view')mk('wxYou','📍 You are here',SPOT[zq][0],7,SPOT[zq][1]);
  if(WM.mode==='rail2'){const R2=window.__RAIL2,ST=R2.STATIONS,r=WM.r2;Object.keys(ST).forEach(k=>{const t=ST[k].town,P=STOP.train[t];if(!P)return;
      const mine=R2[r.line].ids.includes(k),here=k===r.k,cls='wxS'+(!mine?' dim':'')+(here?' here':'');
      const b=mk(cls,'🚆 '+ST[k].title+(here?' · you are here':mine?' · '+HUBS.train.fare+'c':' · other line'),P[0],2,P[1],()=>pickR2(k,b));});
    ['ferry'].forEach(mode=>{const H=HUBS[mode];Object.keys(STOP[mode]).forEach(z=>{if(!H.stops[z])return;const[x,y]=STOP[mode][z];mk('wxS dim','⛴ '+H.stops[z].n,x,2,y,null);});});return;}
  ['train','ferry'].forEach(mode=>{const H=HUBS[mode];Object.keys(STOP[mode]).forEach(z=>{if(!H.stops[z])return;const[x,y]=STOP[mode][z];
    const travel=WM.mode!=='view',mine=travel&&mode===WM.mode,here=mine&&z===WM.from,lk=mine?locked(mode,z,WM.from):null;
    const cls='wxS'+(travel&&!mine?' dim':'')+(here?' here':'')+(lk?' lock':'');
    const txt=(mode==='train'?'🚆 ':'⛴ ')+H.stops[z].n+(here?' · you are here':mine&&!lk?' · '+H.fare+'c':lk?' · '+lk:'');
    const b=mk(cls,txt,x,2,y,()=>pick(mode,z,b));b.dataset.k=mode+'|'+z;});});}
function pick(mode,z,b){const H=HUBS[mode],D=H.stops[z],card=$w('wxCard'),cb=$w('wxCb');cb.innerHTML='';card.hidden=false;
  document.querySelectorAll('#wxLb .wxS.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');
  $w('wxCn').textContent=(mode==='train'?'🚆 ':'⛴ ')+D.n;let tn='';try{tn=TOWN_NAME[z]||'';}catch(e){}
  if(WM.mode==='view'||mode!==WM.mode){$w('wxCs').textContent=tn+' · '+(mode==='train'?'Ride the city train from any station':'Catch a ferry from any jetty');
    const c=document.createElement('button');c.type='button';c.textContent='OK';c.onclick=()=>{card.hidden=true;b.classList.remove('on');};cb.append(c);return;}
  if(z===WM.from){$w('wxCs').textContent='You are here';return;}
  const lk=locked(mode,z,WM.from);$w('wxCs').textContent=tn+' · about '+H.mins+' min'+(lk?' · '+lk:'');
  if(lk==='Locked (see Quests)')return;
  const g=document.createElement('button');g.type='button';g.className='go';g.id='wxgo-'+z;g.textContent='Go · '+H.fare.toLocaleString()+'c';
  g.onclick=()=>{try{if(PASS_ZONES.includes(z)&&needPass(z))return;}catch(e){}if(!pay(H.fare))return;close();hideOverlays();hubGo(mode,z);};cb.append(g);}

function pickR2(k,b){const R2=window.__RAIL2,ST=R2.STATIONS,r=WM.r2,card=$w('wxCard'),cb=$w('wxCb');cb.innerHTML='';card.hidden=false;
  document.querySelectorAll('#wxLb .wxS.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');$w('wxCn').textContent='🚆 '+ST[k].title;
  if(k===r.k){$w('wxCs').textContent='You are here';return;}const L=R2[r.line];
  if(!L.ids.includes(k)){$w('wxCs').textContent=(R2.lineFor(r.k,k)?'':'Not on the '+L.name+'. ')+(k==='brk'?'Change at Fremantle for the Brick Town shuttle (Platform 2).':'Ride the Loop line from Fremantle.');return;}
  const n=L.ids.length,s=((L.ids.indexOf(k)-L.ids.indexOf(r.k))%n+n)%n;$w('wxCs').textContent=(ST[k].townName||'')+' · about '+(s*L.mins)+' min'+(ST[k].lock?' · '+ST[k].lock+' (you can still ride there)':'');
  const g=document.createElement('button');g.type='button';g.className='go';g.id='wxgo-'+k;g.textContent='Go · '+HUBS.train.fare.toLocaleString()+'c';
  g.onclick=()=>{const f=r.k;close();hideOverlays();R2.trip(f,k);};cb.append(g);}
// ---------- open / close ----------
function frame(){if(!WM.open)return;const dt=Math.min(.05,clock.getDelta());ent(dt);
  const w=innerWidth,h=innerHeight,cw=R.domElement.clientWidth||w,ch=R.domElement.clientHeight||h;if(Math.abs(C.aspect-cw/ch)>.001){C.aspect=cw/ch;C.updateProjectionMatrix();}
  cam();const ac=R.autoClear;R.setRenderTarget(null);R.autoClear=true;R.render(S,C);R.autoClear=ac;const v=new THREE.Vector3();
  LB.forEach(l=>{v.copy(l.p).project(C);const on=v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1.05;l.d.style.display=on?'':'none';if(on){l.d.style.left=((v.x+1)/2*w)+'px';l.d.style.top=((1-v.y)/2*h)+'px';}});
  raf=requestAnimationFrame(frame);}
function openWM(mode,from){if(!running)return;try{hideOverlays();}catch(e){}if(!WM.built)build();WM.mode=mode||'view';WM.from=from||null;WM.open=true;overlay='wx';
  const port=innerWidth<innerHeight;
  if(WM.mode==='train'||WM.mode==='rail2'){T={x:40,z:6};dist=port?120:78;}else if(WM.mode==='ferry'){T={x:4,z:8};dist=port?150:100;}
  else{const zq=zoneNow(),s=SPOT[zq];T=s?{x:s[0]*.5+7,z:s[1]*.5}:{x:14,z:0};dist=port?190:130;}az=0;
  $w('wxT').textContent=WM.mode==='view'?'World map':'Where to?';
  $w('wxS').textContent=WM.mode==='rail2'?window.__RAIL2.STATIONS[WM.r2.k].title+' · '+window.__RAIL2[WM.r2.line].name.toLowerCase()+' · tap where you want to go':WM.mode==='view'?'Drag to move · pinch to zoom · tap a station or jetty':(HUBS[WM.mode].stops[from]?HUBS[WM.mode].stops[from].n+' · '+HUBS[WM.mode].many.toLowerCase()+' · tap where you want to go':'');
  $w('wxList').hidden=WM.mode==='view';$w('wxLocal').hidden=WM.mode!=='view';
  ui.hud.hidden=true;ui.act.hidden=true;['camBtn','rideBtn','rot'].forEach(k=>{const e=document.getElementById(k);if(e)e.hidden=true;});ov.hidden=false;document.body.classList.add('wxOpen');labels();clock.getDelta();cancelAnimationFrame(raf);frame();}
function close(){document.body.classList.remove('wxOpen');WM.open=false;cancelAnimationFrame(raf);ov.hidden=true;overlay=null;}
$w('wxClose').onclick=()=>{close();hideOverlays();};
$w('wxLocal').onclick=()=>{close();hideOverlays();openMap();};
$w('wxList').onclick=()=>{const m=WM.mode,f=WM.from;close();hideOverlays();if(m==='rail2'){_r2board(WM.r2.k,WM.r2.line);return;}_openHub(m,f);};
WM.openWM=openWM;WM.close=close;

// ---------- hooks: the big map's Perth map button, and every station / jetty ----------
const _openMap=openMap;openMap=function(){_openMap.apply(this,arguments);const b=$('#mapPerth');if(b)b.textContent='World map';};
$('#mapPerth').addEventListener('click',e=>{e.stopImmediatePropagation();e.preventDefault();openWM('view');},true);
const _openHub=openHub;openHub=function(mode,from){if(transit||VISIT||overlay)return _openHub(mode,from);openWM(mode,from);};
/* train system 2: boarding a train opens the world map with that line's stations (Paul's train chat: wrap RAIL2.boardMenu) */
let _r2board=null;(function hookR2(){const R2=window.__RAIL2;if(!R2||!R2.boardMenu){setTimeout(hookR2,1000);return;}_r2board=R2.boardMenu;
  R2.boardMenu=function(k,line){if(transit||VISIT||overlay)return _r2board(k,line);WM.r2={k,line};openWM('rail2',null);};})();
console.log('worldmap lab on');
}catch(e){console.warn('worldmap',e);}})();
