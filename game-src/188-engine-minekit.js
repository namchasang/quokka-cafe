// ---------- Mine Kit Engine (Paul Perth Library, lib/engines/minekit/minekit.js), embedded for the engine-built maps. Re-embed after engine changes (tools/engines-embed.py). ----------
/* Mine Kit Engine (Paul Perth Library, lib/engines/minekit/minekit.js) · Paul, 12 Dec 2026 ("Mine Kit Engine กับ Brick Town เวอร์ชันละเอียด")
   An outback mining town's working parts for any map, toon 3D like the Camp Kit, built in code (no pictures):
   - pit(x,z,{r,benches,dh,ratio,turns,road}): a terraced open pit carved as one mesh: stepped benches with sloping walls, banded rock
     (red-ochre near the top to grey at the floor), a spiral haul road cut into the benches, a rocky floor with a pond, edge berms.
   - heap(x,z,{r,h}): a flat-topped mine-waste heap with a terrace (raised into the host's ground through groundAt).
   - headframe, chimney, waterTower, plant (tanks, sheds, conveyor, stockpile), kiln (domed brick kiln, glowing at night),
     bricks (pallet stacks), office (site dongas), fuel (tanks), trucks (yellow haul trucks driving the pit road), dust (plumes).
   const K=MINEKIT_ENGINE.create({gammaOut, heightAt:(x,z)=>y});   scene.add(K.root);
   Host ground: use K.groundAt(x,z,y) inside its own heightAt so the land dips under the pit and rises into the heaps
   (build the pit and heaps BEFORE the host builds its terrain).   K.tick(dt, dark 0..1) each frame.
   K.solids: [[x,z,r],...] circles Kip cannot walk into; K.inPit(x,z) true inside a pit rim.
   gammaOut: the host has no sRGB output step (the game); colours then match the lab. Units: game units (about metres). */
(function(){'use strict';
function create(o){o=o||{};const GAMMA=!!o.gammaOut;const root=new THREE.Group();root.name='minekit';const H0=o.heightAt||(()=>0);
const L2=c=>GAMMA?c:c.convertSRGBToLinear();
const grad=(()=>{const d=new Uint8Array([96,96,96,255,176,176,176,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
const MC={};const M=(c,x)=>{const k=c+(x?JSON.stringify(x):'');if(MC[k])return MC[k];const m=new THREE.MeshToonMaterial(Object.assign({color:L2(new THREE.Color(c)),gradientMap:grad},x||{}));MC[k]=m;return m;};
const VC=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:grad});
const INK=new THREE.MeshBasicMaterial({color:0x2a1a14,side:THREE.BackSide});
function mesh(g,m,x,y,z,p){const q=new THREE.Mesh(g,m);q.position.set(x||0,y||0,z||0);q.castShadow=q.receiveShadow=true;(p||root).add(q);return q;}
function ink(g,s){g.traverse(c=>{if(c.isMesh&&!c.userData.noInk&&c.material!==INK&&!c.material.transparent&&!c.material.vertexColors){const e=new THREE.Mesh(c.geometry,INK);e.scale.setScalar(1+(s||.035));e.userData.noInk=1;e.castShadow=false;c.add(e);}});}
const B=(p,w,h,d,c,x,y,z,ry)=>{const q=mesh(new THREE.BoxGeometry(w,h,d),M(c),x,y+h/2,z,p);if(ry)q.rotation.y=ry;return q;};
const CY=(p,r1,r2,h,c,x,y,z,seg)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg||16),M(c),x,y+h/2,z,p);
const grp=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,H0(x,z),z);g.rotation.y=ry||0;root.add(g);return g;};
let seed=o.seed||17;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
const nz=(a,b)=>Math.sin(a*1.7+b*.9)*.5+Math.sin(a*.6-b*2.3)*.35+Math.sin(a*3.1+b*1.3)*.15;
const PITS=[],HEAPS=[],solids=[],anim=[];const col=new THREE.Color();
const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

// ---------- the open pit ----------
function pit(x,z,p){p=p||{};const r=p.r||16,n=p.benches||7,dh=p.dh||1.2,ratio=p.ratio||.82,turns=p.turns||2.3,RW=p.road||1.6;const y0=H0(x,z);
  const bw=r*.86/n;/* bench step inward (the last 14% is the floor) */const rate=(n*bw)/(turns*Math.PI*2);/* spiral: inward distance per radian */
  const P={x,z,r,n,dh,ratio,y0,bw,rate,RW,turns};
  const Rth=a=>r*(1+.07*Math.sin(a*3+1.3)+.04*Math.sin(a*5+.4))*(Math.abs(Math.cos(a))+ratio*Math.abs(Math.sin(a)))/(Math.abs(Math.cos(a))+Math.abs(Math.sin(a)));
  P.Rth=Rth;
  const stepped=t=>{if(t<=0)return 0;const i=Math.floor(t/bw);if(i>=n)return -n*dh;const f=(t-i*bw)/bw;return -(i+sm(Math.min(1,f/.42)))*dh;};
  // the haul road: winds in from the rim (a=0 at t=0) to the floor, cut into the benches as a steady ramp
  const roadT=s=>s*rate;/* s = angle travelled (radians, >=0) */
  const roadAt=(a,t)=>{/* distance (inward units) from the nearest road winding, and the road's own depth there */let best=1e9,ty=0;
    for(let k=0;k<=Math.ceil(turns)+1;k++){const s=a+Math.PI*2*k;if(s<0||s>turns*Math.PI*2)continue;const d=Math.abs(t-roadT(s));if(d<best){best=d;ty=-(roadT(s)/bw)*dh;}}return[best,ty];};
  const surf=(a,t)=>{let y=stepped(t);const [d,ty]=roadAt(((a%(Math.PI*2))+Math.PI*2)%(Math.PI*2),t);if(d<RW*.5+.6&&t<n*bw){const w=sm(1-(d-RW*.5)/.6);y=y*(1-w)+ty*w;}return y;};
  P.surf=(wx,wz)=>{const dx=wx-x,dz=wz-z,a=Math.atan2(dz,dx),R=Rth(a),t=R-Math.hypot(dx,dz);return y0+surf(a,t);};
  // polar grid mesh with vertex colours: ochre-red near the top, grey at the floor; wall faces darker; the road pale and dusty
  const NA=112,NT=Math.ceil(r/.32),pos=[],cl=[],idx=[];const bands=['#c25a32','#cf7a44','#b8613a','#d99a5e','#a9805e','#9d8e7c','#8f8a82','#7e7a74'].map(c=>L2(new THREE.Color(c)));
  for(let j=0;j<=NT;j++){const tt=j/NT;for(let i=0;i<=NA;i++){const a=i/NA*Math.PI*2,R=Rth(a),t=R*(1-Math.pow(1-tt,1))*.999;const rad=R-t;
      const px=Math.cos(a)*rad,pz=Math.sin(a)*rad;let y=surf(a,t);const bi=Math.min(bands.length-1,Math.floor(Math.max(0,t)/bw));
      const ib=Math.floor(Math.max(0,t)/bw),f=(t-ib*bw)/bw,wall=ib<n&&f<.42;col.copy(bands[bi]);const k=.9+nz(px*.35,pz*.35)*.12;col.multiplyScalar(wall?k*.78:k);
      if(ib>=n){col.copy(bands[bands.length-1]).multiplyScalar(.95+nz(px,pz)*.08);}
      const [d]=roadAt(a,t);if(d<RW*.5&&t<n*bw+.2){col.set(L2(new THREE.Color('#d6b48a')));col.multiplyScalar(.95+nz(px*2,pz*2)*.05);y+=.02;}
      if(j===0)y=0;pos.push(px,y,pz);cl.push(col.r,col.g,col.b);}}
  for(let j=0;j<NT;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,b=a+1,c=a+NA+1,d=c+1;idx.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));g.setIndex(idx);g.computeVertexNormals();
  const pm=mesh(g,VC,x,y0,z);pm.castShadow=false;pm.name='minePit';
  // a muddy pond on the floor, rocks on the benches, a safety berm round the rim
  {const fr=Math.max(1.2,r*.14*.7);const pd=mesh(new THREE.CircleGeometry(fr,24),M('#6f8a86',{transparent:true,opacity:.85}),x+fr*.3,y0-n*dh+.04,z,null);pd.rotation.x=-Math.PI/2;pd.castShadow=false;}
  for(let k=0;k<34;k++){const a=rnd()*Math.PI*2,t=(Math.floor(rnd()*n)+.7)*bw,R=Rth(a),[d]=roadAt(a,t);if(d<RW)continue;const rad=R-t;const s=.18+rnd()*.32;
    const q=mesh(new THREE.DodecahedronGeometry(s,0),M(['#8d6a52','#a0826a','#7a7470'][k%3]),x+Math.cos(a)*rad,y0+surf(a,t)+s*.5,z+Math.sin(a)*rad);q.rotation.set(rnd()*3,rnd()*3,0);}
  /* (no berm balls: a dotted ring read as spots from above) */
  // the haul road as a path the trucks drive (world points with y)
  const pts=[];const S=turns*Math.PI*2;for(let s=0;s<=S;s+=.05){const a=s,t=roadT(s),R=Rth(a),rad=R-t;pts.push(new THREE.Vector3(x+Math.cos(a)*rad,y0-(t/bw)*dh+.04,z+Math.sin(a)*rad));}
  {const a=0,R=Rth(0);for(let k=1;k<=8;k++)pts.unshift(new THREE.Vector3(x+Math.cos(a)*(R+k*.9)+0,H0(x+R+k*.9,z)+.04,z-k*.25));}
  P.road=new THREE.CatmullRomCurve3(pts);P.mouth=[x+Rth(0)+3,z-1];PITS.push(P);return P;}
function inPit(x,z,m){for(const P of PITS){const dx=x-P.x,dz=z-P.z,a=Math.atan2(dz,dx);if(Math.hypot(dx,dz)<P.Rth(a)+(m||0))return P;}return null;}

// ---------- waste heaps: flat tops with one terrace, raised into the host ground ----------
function heap(x,z,p){p=p||{};const Hp={x,z,r:p.r||9,h:p.h||3.6,ry:p.ry||0,sx:p.sx||1,sz:p.sz||.8};HEAPS.push(Hp);solids.push([x,z,Hp.r*.92*Math.max(Hp.sx,Hp.sz)]);return Hp;}
function heapH(Hp,x,z){const c=Math.cos(Hp.ry),s=Math.sin(Hp.ry),dx=x-Hp.x,dz=z-Hp.z,lx=(dx*c-dz*s)/Hp.sx,lz=(dx*s+dz*c)/Hp.sz;
  const d=Math.hypot(lx,lz)/Hp.r*(1+.05*nz(lx*.4,lz*.4));if(d>=1)return 0;const top=.46,ter=.7;
  if(d<top)return Hp.h;if(d<ter)return Hp.h*(.62+.38*sm(1-(d-top)/(ter-top)*1.4))*(d<top+.05?1:1);/* upper slope to the terrace */
  return Hp.h*.62*sm((1-d)/(1-ter));}
function groundAt(x,z,y){/* the host's ground with the pits dug out and the heaps added */const P=inPit(x,z,.3);if(P){const dx=x-P.x,dz=z-P.z,a=Math.atan2(dz,dx),R=P.Rth(a),dd=Math.hypot(dx,dz);
    if(dd<R-.2)return P.y0+P.surf(x,z)-P.y0-.45;/* under the pit mesh */return P.y0+(y-P.y0)*sm((dd-(R-.2))/.5);}
  for(const P of PITS){const dd=Math.hypot(x-P.x,z-P.z),R=P.r*1.12+3;if(dd<R)y=P.y0+(y-P.y0)*sm((dd-P.r*1.08)/3.2);}/* level apron round the rim */
  let hmax=0;for(const Hp of HEAPS)hmax=Math.max(hmax,heapH(Hp,x,z));return y+hmax;}

// ---------- buildings and works ----------
function headframe(x,z,p){p=p||{};const h=p.h||9,g=grp(x,z,p.ry),w=1.6,lc='#4a3426';
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const q=mesh(new THREE.BoxGeometry(.22,h,.22),M(lc),a*w*.5*.8,h/2,b*w*.5*.8,g);q.rotation.z=-a*.05;q.rotation.x=b*.05;});
  for(let k=1;k<=5;k++){const y=k*h/6,s=w*(1-k*.06);[[0,1],[0,-1],[1,0],[-1,0]].forEach(([a,b])=>{const q=mesh(new THREE.BoxGeometry(a?.1:s,.1,a?s:.1),M(lc),a*s/2,y,b*s/2,g);});
    const dg=mesh(new THREE.BoxGeometry(.07,h/6*1.2,.07),M(lc),s/2,y-h/12,0,g);dg.rotation.x=.75;}
  mesh(new THREE.CylinderGeometry(.85,.85,.16,20),M('#2c2a28'),0,h+.25,.3,g).rotation.x=Math.PI/2;mesh(new THREE.CylinderGeometry(.85,.85,.16,20),M('#2c2a28'),0,h+.25,-.3,g).rotation.x=Math.PI/2;
  const sp=mesh(new THREE.BoxGeometry(.14,h*.9,.14),M(lc),2.4,h*.45,0,g);sp.rotation.z=.32;
  const wh=B(g,3.6,2.4,2.6,'#b85a3a',4,0,0);B(g,3.9,.25,2.9,'#8f969b',4,2.4,0);B(g,.6,1.4,.06,'#3b2b22',2.2,0,1.31);
  ink(g);solids.push([x,z,1.6],[x+4*Math.cos(p.ry||0),z-4*Math.sin(p.ry||0),2.2]);return g;}
function chimney(x,z,p){p=p||{};const h=p.h||11,g=grp(x,z);CY(g,.62,.95,h,'#a64a2c',0,0,0,14);for(let k=1;k<5;k++)CY(g,.97-k*.07,.97-k*.07,.12,'#8a3a22',0,k*h/5,0,14);CY(g,.75,.75,.35,'#6f2c1a',0,h,0,14);
  ink(g);solids.push([x,z,1.1]);const sm2=puff(g,0,h+.4,0,.5);anim.push(sm2);return g;}
function waterTower(x,z,p){p=p||{};const g=grp(x,z,p.ry);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const q=mesh(new THREE.BoxGeometry(.18,5.2,.18),M('#6b5a4c'),a*.95,2.6,b*.95,g);});
  for(let y of [1.6,3.4]){[[0,1],[0,-1],[1,0],[-1,0]].forEach(([a,b])=>mesh(new THREE.BoxGeometry(a?.08:2,.08,a?2:.08),M('#6b5a4c'),a,y,b,g));}
  CY(g,1.6,1.6,1.9,'#a7b4b8',0,5.2,0,20);for(let k=0;k<6;k++)CY(g,1.62,1.62,.06,'#8d9a9e',0,5.3+k*.3,0,20);mesh(new THREE.ConeGeometry(1.75,.7,20),M('#8d9a9e'),0,7.45,0,g);
  ink(g);solids.push([x,z,1.4]);return g;}
function plant(x,z,p){p=p||{};const g=grp(x,z,p.ry);
  [[0,0],[2.7,0],[5.4,0],[8.1,0]].forEach(([a,b],i)=>{CY(g,1.15,1.15,2.6,'#e8e2d6',a,0,b,20);CY(g,1.18,1.18,.16,'#b8b0a2',a,2.6,b,20);mesh(new THREE.ConeGeometry(1.2,.4,20),M('#cfc8ba'),a,2.96,b,g);});
  B(g,5,3,3.6,'#c9ced0',2,0,4.6);B(g,5.3,.22,3.9,'#7f878c',2,3,4.6);B(g,1.2,2,.06,'#2f3a40',1,0,6.42);
  CY(g,.9,.55,3.8,'#b6bcc0',-2.6,0,4.2,14);const cv=mesh(new THREE.BoxGeometry(9,.3,.7),M('#6d747a'),-6.6,2.6,3.2,g);cv.rotation.z=.32;
  for(let k=0;k<4;k++)B(g,.12,2.2-k*.45,.12,'#4f565b',-3.4-k*1.9,0,3.2);
  const sp=mesh(new THREE.ConeGeometry(2.4,2.2,12),M('#9a6a4a'),-11,1.1,3.2,g);
  ink(g);[[0,0,1.3],[2.7,0,1.3],[5.4,0,1.3],[8.1,0,1.3],[2,4.6,3.2],[-11,3.2,2.4],[-2.6,4.2,1]].forEach(([a,b,r])=>{const c=Math.cos(p.ry||0),s=Math.sin(p.ry||0);solids.push([x+a*c+b*s,z-a*s+b*c,r]);});return g;}
function kiln(x,z,p){p=p||{};const g=grp(x,z,p.ry),r=p.r||1.7;
  mesh(new THREE.SphereGeometry(r,20,12,0,Math.PI*2,0,Math.PI/2),M('#b24a2c'),0,0,0,g);for(let k=1;k<4;k++){const q=mesh(new THREE.TorusGeometry(r*Math.cos(k*.38),.05,6,24),M('#8a3420'),0,r*Math.sin(k*.38),0,g);q.rotation.x=Math.PI/2;}
  const arch=mesh(new THREE.CylinderGeometry(.42,.42,.5,14,1,false,0,Math.PI),M('#3a2018'),0,.55,r-.12,g);arch.rotation.set(Math.PI/2,0,Math.PI/2);B(g,.84,.55,.5,'#3a2018',0,0,r-.12);
  const glow=mesh(new THREE.PlaneGeometry(.7,.85),new THREE.MeshBasicMaterial({color:L2(new THREE.Color('#ff8a3a')),transparent:true,opacity:0}),0,.45,r+.14,g);glow.castShadow=false;
  CY(g,.22,.26,1.4,'#7c3a24',r*.45,r*.75,0,10);ink(g,.03);const pf=puff(g,r*.45,r*.75+1.5,0,.35);
  anim.push(pf,{tick:(dt,dark,t)=>{glow.material.opacity=.25+dark*.6+Math.sin(t*3+x)*.08;}});solids.push([x,z,r+.15]);return g;}
function bricks(x,z,p){p=p||{};const g=grp(x,z,p.ry),cols=p.cols||4,rows=p.rows||2;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const bx=i*1.5,bz=j*1.2;B(g,1.3,.14,1,'#8a6a4a',bx,0,bz);const hh=3+((i*7+j*3)%3);for(let k=0;k<hh;k++)B(g,1.2,.24,.9,k%2?'#c0432a':'#cf5333',bx,.14+k*.25,bz);}
  ink(g,.02);solids.push([x+cols*.75-.75,z+rows*.6-.6,Math.max(cols*.8,rows*.7)]);return g;}
function office(x,z,p){p=p||{};const g=grp(x,z,p.ry);for(let k=0;k<(p.n||2);k++){B(g,4.6,1.9,2.4,'#e6e2d4',0,.3,k*2.7);B(g,4.8,.12,2.6,'#9aa3a6',0,2.2,k*2.7);B(g,.8,1.3,.06,'#4d6a7a',-1.2,.35,k*2.7+1.23);B(g,1.2,.7,.06,'#3b5868',.9,1,k*2.7+1.23);
    [[-2.1,-1],[2.1,-1],[-2.1,1],[2.1,1]].forEach(([a,b])=>B(g,.2,.3,.2,'#6b5a4c',a,0,k*2.7+b));}
  B(g,.9,.5,.9,'#6b5a4c',-1.2,0,(p.n||2)*2.7-1.3);ink(g);solids.push([x,z+((p.n||2)-1)*1.35,3]);return g;}
function fuel(x,z,p){p=p||{};const g=grp(x,z,p.ry);for(let k=0;k<2;k++){const q=mesh(new THREE.CylinderGeometry(.75,.75,3.4,16),M('#e8d23a'),k*1.7,1.05,0,g);q.rotation.z=Math.PI/2;B(g,.2,.3,1.2,'#4a4a4a',k*1.7-1.2,0,0);B(g,.2,.3,1.2,'#4a4a4a',k*1.7+1.2,0,0);}
  ink(g);solids.push([x+.85,z,2]);return g;}
// smoke / steam puffs (a loop of soft balls)
function puff(par,x,y,z,s){const L=[];for(let k=0;k<4;k++){const q=mesh(new THREE.SphereGeometry(.5,10,8),new THREE.MeshToonMaterial({color:L2(new THREE.Color('#eeeae4')),transparent:true,opacity:.6,gradientMap:grad,depthWrite:false}),x,y,z,par);q.castShadow=false;L.push(q);}
  return{tick:(dt,dark,t)=>{L.forEach((q,k)=>{const f=(t*.22+k/4)%1;q.position.set(x+f*1.4,y+f*3.2,z-f*.6);q.scale.setScalar(s*(.7+f*2.2));q.material.opacity=.6*(1-f);});}};}
function dust(x,z,p){p=p||{};const L=[];for(let k=0;k<3;k++){const q=mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshToonMaterial({color:L2(new THREE.Color('#e3c39a')),transparent:true,opacity:.3,gradientMap:grad,depthWrite:false}),x,0,z);q.castShadow=false;L.push(q);}
  const y0=p.y||H0(x,z);anim.push({tick:(dt,dark,t)=>{L.forEach((q,k)=>{const f=(t*.1+k/3)%1;q.position.set(x+f*5,y0+.6+f*6,z-f*2);q.scale.setScalar(1+f*2.6);q.material.opacity=.28*(1-f);});}});}
// haul trucks on a pit's road (they drive down, wait, drive up)
function trucks(P,n){const list=[];for(let i=0;i<(n||3);i++){const g=new THREE.Group();root.add(g);
    B(g,1.5,.55,.95,'#f2c230',-.1,.38,0);const tray=B(g,1.2,.5,1,'#e0ac1c',-.3,.88,0);B(g,.55,.55,.9,'#f2c230',.62,.38,0);B(g,.5,.28,.85,'#3a4a58',.64,.82,0);
    [[-.45,-1],[.45,-1],[-.45,1],[.45,1]].forEach(([a,b])=>{const w=mesh(new THREE.CylinderGeometry(.26,.26,.2,12),M('#2a2a2a'),a,.26,b*.5,g);w.rotation.x=Math.PI/2;});
    const ld=mesh(new THREE.SphereGeometry(.42,8,6),M('#a8643c'),-.3,1.1,0,g);ld.scale.set(1.3,.5,1);ink(g,.03);list.push({g,ld,u:i/(n||3),dir:i%2?1:-1,w:0});}
  anim.push({tick:(dt)=>{list.forEach(T=>{if(T.w>0){T.w-=dt;return;}T.u+=dt*.012*T.dir;if(T.u>1){T.u=1;T.dir=-1;T.w=2.5;}if(T.u<0){T.u=0;T.dir=1;T.w=2.5;}
    const u=Math.min(.999,Math.max(.001,T.u)),p=P.road.getPointAt(u),tg=P.road.getTangentAt(u);T.g.position.copy(p);T.g.rotation.y=Math.atan2(-tg.z,tg.x)+(T.dir>0?0:Math.PI);T.ld.visible=T.dir<0;});}});
  return list;}
let t=0;function tick(dt,dark){dt=Math.min(.1,dt||.016);t+=dt;anim.forEach(a=>a.tick(dt,dark||0,t));}
return{root,pit,heap,groundAt,inPit:(x,z)=>!!inPit(x,z,.4),headframe,chimney,waterTower,plant,kiln,bricks,office,fuel,trucks,dust,tick,solids,PITS,HEAPS};}
window.MINEKIT_ENGINE={create};})();
