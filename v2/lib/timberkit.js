/* Timber Kit Engine (Paul Perth Library, lib/engines/timberkit/timberkit.js) · Paul, 13 Dec 2026: 'ทำ map ใหม่โดยใช้ modular model
   ฉากนี้ได้แรงบันดาลใจจากเมือง Conques ของ France' + the Timber Town brief (log houses, sawmill with a water wheel, Woodwork Hall,
   log yard, arched timber bridge, lanterns, chimneys with smoke, warm windows at night).
   A modular kit for a mountain timber village, toon 3D, built in code (no pictures). Every building is put together from modules:
     plinth (stone, sunk into a slope) · ground floor (stone | log | plaster) · upper floors (half-timber | log | plaster | stone),
     each jettied out over the one below · roof (gable | hip) in lauze slate or mossy shingles, steep · dormers · chimney (smoke) ·
     corner turret with a cone roof · balcony gallery · shutters · flower boxes · door with a stone arch or timber frame.
   Bigger pieces: hall (an abbey-like hall: nave, aisles, transept, crossing tower, two front towers with spires, apse), mill (a
   sawmill with a turning water wheel, flume and saw bench), trestle (a long bridge on stone piers and timber braces over a gorge),
   arch (an arched timber footbridge), wall (terrace retaining walls), steps, logs (log piles), lantern, fence, well, stall, bench,
   barrel, crate, cart, boat (rowboat), raft, sign.
   Everything static is merged per material and layer, so a whole village costs a few draw calls (phones). Materials: toon with
   painted textures and per-piece tints (vertex colours).
   const K=TIMBERKIT.create({gammaOut, heightAt:(x,z)=>y, quality:0|1|2, seed});
   K.house({x,z,rot,w,d,floors,base,upper,roof,roofMat,pitch,jetty,chimney,dormers,turret,balcony,shutters,flowers,stone,plaster,beam,moss,y})
   K.cabin({...}) K.hall({...}) K.mill({...}) K.trestle({x,z1,z2,y,w}) K.arch({x1,z1,x2,z2,y,h,w}) K.wall(pts,{h,y0})  ...
   const root=K.finish();  scene.add(root);         K.tick(dt,{dark 0..1, wind 0..1, camera})
   K.solids [[x1,z1,x2,z2]...] footprints to block walking · K.walks [fn(x,z)->y|null] walkable decks (bridges)
   K.smokes [[x,y,z]...] · K.setLayer(name,on) layers: walls, beams, roofs, windows, lanterns, smoke, flowers, props · K.layers
   Units: game units (a storey about 2.8). Local frame of a building: +x along its width, +z out of its front; rot turns it. */
(function(){'use strict';
function create(o){o=o||{};const o0=o;const GAMMA=!!o.gammaOut,Q=o.quality==null?2:o.quality,HA=o.heightAt||(()=>0);
const ENC=()=>GAMMA?THREE.LinearEncoding:THREE.sRGBEncoding,L2=c=>GAMMA?c:c.convertSRGBToLinear(),col=c=>L2(new THREE.Color(c));
let seed=o.seed||7;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};const pick=a=>a[(rnd()*a.length)|0];
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const grad=(()=>{const d=new Uint8Array([120,120,120,255,190,190,190,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
/* ---------------- painted textures ---------------- */
const TS=Q===0?128:256;
function cv(draw,w,h){const c=document.createElement('canvas');c.width=w||TS;c.height=h||TS;draw(c.getContext('2d'),c.width,c.height);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=ENC();t.anisotropy=4;return t;}
const R0=(s)=>{let q=s;return()=>{q=(q*16807)%2147483647;return(q-1)/2147483646;};};
const TX={
  stone:cv((g,W,H)=>{const r=R0(11);g.fillStyle='#8a7d68';g.fillRect(0,0,W,H);/* rubble courses of warm schist and limestone, dark mortar */
    let y=0;while(y<H){const rh=H*(.07+r()*.05);let x=-r()*W*.1;while(x<W){const sw=W*(.08+r()*.12),t=r();g.fillStyle=['#c9b48a','#b8a07a','#d6c49c','#a8957a','#bfae90','#9c8c74'][(t*6)|0];
        g.beginPath();g.roundRect?g.roundRect(x+2,y+2,sw-4,rh-4,Math.min(sw,rh)*.35):g.rect(x+2,y+2,sw-4,rh-4);g.fill();
        g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+4,y+3,sw-10,2);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x+3,y+rh-5,sw-7,2);x+=sw;}y+=rh;}
    for(let i=0;i<500;i++){g.fillStyle=r()<.5?'rgba(0,0,0,.06)':'rgba(255,255,255,.06)';g.fillRect(r()*W,r()*H,2,2);}}),
  plaster:cv((g,W,H)=>{const r=R0(23);g.fillStyle='#f1e6cf';g.fillRect(0,0,W,H);for(let i=0;i<1400;i++){g.fillStyle=`rgba(${r()<.5?'120,100,70':'255,255,240'},${.04+r()*.05})`;const s=1+r()*3;g.fillRect(r()*W,r()*H,s,s);}
    for(let i=0;i<5;i++){const x=r()*W,y=r()*H,gr=g.createRadialGradient(x,y,2,x,y,W*.2);gr.addColorStop(0,'rgba(140,120,90,.10)');gr.addColorStop(1,'rgba(140,120,90,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);}}),
  wood:cv((g,W,H)=>{const r=R0(31);g.fillStyle='#8a6440';g.fillRect(0,0,W,H);for(let i=0;i<90;i++){const y=r()*H;g.strokeStyle=r()<.5?'rgba(50,30,15,.35)':'rgba(255,230,190,.12)';g.lineWidth=1+r()*2;g.beginPath();g.moveTo(0,y);
      for(let x=0;x<=W;x+=W/8)g.lineTo(x,y+Math.sin(x*.05+i)*3);g.stroke();}
    for(let i=0;i<10;i++){g.fillStyle='rgba(40,25,12,.4)';g.beginPath();g.ellipse(r()*W,r()*H,4+r()*4,2+r()*2,0,0,6.3);g.fill();}}),
  planks:cv((g,W,H)=>{const r=R0(37);const n=6;for(let i=0;i<n;i++){g.fillStyle=['#9a7148','#8a6440','#a47a50','#7e5a38'][i%4];g.fillRect(i*W/n,0,W/n,H);g.fillStyle='rgba(30,18,8,.55)';g.fillRect(i*W/n,0,2,H);
      for(let k=0;k<14;k++){g.strokeStyle='rgba(40,25,12,.22)';g.lineWidth=1;const x=i*W/n+4+r()*(W/n-8);g.beginPath();g.moveTo(x,0);g.lineTo(x+(r()-.5)*6,H);g.stroke();}}}),
  log:cv((g,W,H)=>{const r=R0(41);g.fillStyle='#7a5434';g.fillRect(0,0,W,H);for(let i=0;i<160;i++){g.fillStyle=r()<.5?'rgba(40,22,10,.35)':'rgba(200,160,110,.18)';g.fillRect(r()*W,r()*H,8+r()*30,1+r()*3);}
    const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(0,0,0,.25)');gr.addColorStop(.5,'rgba(255,230,180,.08)');gr.addColorStop(1,'rgba(0,0,0,.3)');g.fillStyle=gr;g.fillRect(0,0,W,H);}),
  ring:cv((g,W,H)=>{g.fillStyle='#c89a62';g.fillRect(0,0,W,H);for(let k=1;k<9;k++){g.strokeStyle=k%2?'rgba(120,80,40,.5)':'rgba(150,100,55,.35)';g.lineWidth=2;g.beginPath();g.arc(W/2,H/2,k*W/18,0,6.3);g.stroke();}
    g.strokeStyle='#5a3a20';g.lineWidth=W*.06;g.beginPath();g.arc(W/2,H/2,W*.47,0,6.3);g.stroke();}),
  slate:cv((g,W,H)=>{const r=R0(53);g.fillStyle='#4e5258';g.fillRect(0,0,W,H);const rows=8,rh=H/rows;/* lauze: thick irregular grey stone slabs, overlapping rows */
    for(let y=0;y<rows;y++){let x=-(y%2)*W/14;while(x<W){const sw=W/9+r()*W/12;g.fillStyle=['#6a6e74','#5c6066','#75787c','#646a70','#7e8084','#585c62'][(r()*6)|0];g.beginPath();
        g.moveTo(x+1,y*rh);g.lineTo(x+sw-1,y*rh);g.lineTo(x+sw-2,y*rh+rh*.92);g.quadraticCurveTo(x+sw/2,y*rh+rh*1.1,x+2,y*rh+rh*.92);g.closePath();g.fill();
        g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+2,y*rh+rh*.86,sw-4,rh*.1);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x+3,y*rh+2,sw-6,2);x+=sw;}}
    for(let i=0;i<26;i++){g.fillStyle=`rgba(${110+r()*40},${130+r()*40},${70+r()*20},${.25+r()*.25})`;g.beginPath();g.ellipse(r()*W,r()*H,4+r()*10,2+r()*5,0,0,6.3);g.fill();}}),
  shingle:cv((g,W,H)=>{const r=R0(59);g.fillStyle='#6a4a32';g.fillRect(0,0,W,H);const rows=10,rh=H/rows;
    for(let y=0;y<rows;y++){let x=-(y%2)*W/16;while(x<W){const sw=W/10+r()*W/20;g.fillStyle=['#8a6444','#7a5638','#94704e','#6e4c30'][(r()*4)|0];g.fillRect(x+1,y*rh,sw-2,rh-1);g.fillStyle='rgba(0,0,0,.4)';g.fillRect(x+1,y*rh+rh-3,sw-2,3);x+=sw;}}
    for(let i=0;i<60;i++){g.fillStyle=`rgba(${90+r()*40},${120+r()*40},${50+r()*20},${.35+r()*.35})`;g.beginPath();g.ellipse(r()*W,r()*H,3+r()*12,2+r()*6,0,0,6.3);g.fill();}}),
  tile:cv((g,W,H)=>{/* red clay tiles in rows (Paul's Timber Town painting, 13 Dec 2026): rounded tile ends, dark gaps, sun-bleached and mossy patches */
    const r=R0(61);g.fillStyle='#6a2e1e';g.fillRect(0,0,W,H);const rows=9,rh=H/rows;for(let y=0;y<rows;y++){let x=-(y%2)*W/18;while(x<W){const sw=W/9;
      g.fillStyle=['#b4523a','#a84830','#c05e44','#9a4430','#b85a3e','#a2503a'][(r()*6)|0];g.beginPath();g.moveTo(x+1,y*rh);g.lineTo(x+sw-1,y*rh);g.lineTo(x+sw-1,y*rh+rh*.8);
      g.quadraticCurveTo(x+sw/2,y*rh+rh*1.08,x+1,y*rh+rh*.8);g.closePath();g.fill();g.fillStyle='rgba(255,220,180,.18)';g.fillRect(x+sw*.3,y*rh+2,sw*.25,rh*.7);
      g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+1,y*rh+rh*.84,sw-2,rh*.08);x+=sw;}}
    for(let i=0;i<20;i++){g.fillStyle=`rgba(${100+r()*40},${120+r()*30},${60+r()*20},${.15+r()*.2})`;g.beginPath();g.ellipse(r()*W,r()*H,3+r()*9,2+r()*4,0,0,6.3);g.fill();}}),
  win:cv((g,W,H)=>{/* atlas: left half a window that can glow at night, right half one with closed curtains */for(let k=0;k<2;k++){const ox=k*W/2,w=W/2;g.fillStyle='#3a2a1c';g.fillRect(ox,0,w,H);
      g.fillStyle=k?'#5a3a3a':'#26323c';g.fillRect(ox+w*.1,H*.06,w*.8,H*.88);if(!k){g.fillStyle='rgba(160,200,230,.35)';g.fillRect(ox+w*.14,H*.1,w*.3,H*.25);}else{g.fillStyle='#8a4a42';g.fillRect(ox+w*.1,H*.06,w*.4,H*.88);g.fillStyle='#7a3e38';g.fillRect(ox+w*.5,H*.06,w*.4,H*.88);}
      g.fillStyle='#3a2a1c';g.fillRect(ox+w*.47,0,w*.06,H);g.fillRect(ox,H*.47,w,H*.05);}},256,256),
  winGlow:cv((g,W,H)=>{g.fillStyle='#000';g.fillRect(0,0,W,H);const w=W/2;g.fillStyle='#ffc874';g.fillRect(w*.1,H*.06,w*.8,H*.88);g.fillStyle='#000';g.fillRect(w*.47,0,w*.06,H);g.fillRect(0,H*.47,w,H*.05);
    g.fillStyle='rgba(255,170,90,.35)';g.fillRect(w+w*.1,H*.06,w*.8,H*.88);},256,256),
  door:cv((g,W,H)=>{const r=R0(67);for(let i=0;i<5;i++){g.fillStyle=['#6a4228','#5e3a22','#724830'][i%3];g.fillRect(i*W/5,0,W/5,H);g.fillStyle='rgba(20,10,5,.6)';g.fillRect(i*W/5,0,2,H);}
    g.fillStyle='#2a2420';[.2,.75].forEach(y=>{g.fillRect(0,H*y,W*.8,H*.04);for(let k=0;k<5;k++){g.beginPath();g.arc(W*(.1+k*.15),H*(y+.02),3,0,6.3);g.fill();}});
    g.fillStyle='#c8a040';g.beginPath();g.arc(W*.82,H*.52,W*.04,0,6.3);g.fill();for(let i=0;i<200;i++){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(r()*W,r()*H,1,6);}},128,256),
  cobble:cv((g,W,H)=>{/* Conques lanes (Paul's photo, 13 Dec 2026: 'ทางเดินในเมืองจะเป็นขึ้นลงเนิน เป็นพื้นหินปู'): irregular grey flagstones and setts, dark joints */
    const r=R0(71);g.fillStyle='#4a4844';g.fillRect(0,0,W,H);let y=0;while(y<H){const rh=H*(.09+r()*.06);let x=-r()*W*.12;while(x<W){const sw=W*(.08+r()*.14),c=(r()*5)|0;
      g.fillStyle=['#8a8780','#7a7872','#9a968c','#6e6c68','#a29e92'][c];g.beginPath();const j=()=>(r()-.5)*4;g.moveTo(x+2+j(),y+2+j());g.lineTo(x+sw-2+j(),y+2+j());g.lineTo(x+sw-2+j(),y+rh-2+j());g.lineTo(x+2+j(),y+rh-2+j());g.closePath();g.fill();
      g.fillStyle='rgba(255,255,255,.10)';g.fillRect(x+4,y+3,sw-9,2);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x+3,y+rh-5,sw-7,2);x+=sw;}y+=rh;}
    for(let i=0;i<300;i++){g.fillStyle=r()<.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.05)';g.fillRect(r()*W,r()*H,2,2);}}),
  puff:cv((g,W,H)=>{const gr=g.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);},64,64),
  pool:cv((g,W,H)=>{const gr=g.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);gr.addColorStop(0,'rgba(255,200,120,.9)');gr.addColorStop(.6,'rgba(255,170,90,.25)');gr.addColorStop(1,'rgba(255,160,80,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);},64,64)
};
TX.winGlow.wrapS=TX.winGlow.wrapT=TX.win.wrapS=TX.win.wrapT=THREE.ClampToEdgeWrapping;
/* ---------------- materials (shared, one per texture) ---------------- */
/* every kit material is double sided: the shader flips each face's normal to the side seen, so winding never matters */
const toon=(map,extra)=>new THREE.MeshToonMaterial(Object.assign({map,gradientMap:grad,vertexColors:true,side:THREE.DoubleSide},extra||{}));
const MAT={stone:toon(TX.stone),plaster:toon(TX.plaster),wood:toon(TX.wood),planks:toon(TX.planks),log:toon(TX.log),ring:toon(TX.ring),slate:toon(TX.slate,{side:THREE.DoubleSide}),shingle:toon(TX.shingle,{side:THREE.DoubleSide}),tile:toon(TX.tile,{side:THREE.DoubleSide}),
  cobble:toon(TX.cobble),win:toon(TX.win,{emissive:new THREE.Color(1,.72,.4),emissiveMap:TX.winGlow,emissiveIntensity:0}),door:toon(TX.door),
  paint:new THREE.MeshToonMaterial({gradientMap:grad,vertexColors:true,side:THREE.DoubleSide}),
  glow:new THREE.MeshBasicMaterial({vertexColors:true,color:0x8a7050}),
  pool:new THREE.MeshBasicMaterial({map:TX.pool,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})};
/* ---------------- geometry batches: one per layer+material ---------------- */
class Bt{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];}get v(){return this.p.length/3;}}
const BT={};const bt=(layer,mat)=>{const k=layer+'|'+mat;return BT[k]||(BT[k]=new Bt());};
let XF=new THREE.Matrix4(),NX=new THREE.Matrix3();const _v=V(0,0,0),_n=V(0,0,0);
function frame(x,y,z,rot){XF=new THREE.Matrix4().makeRotationY(rot||0).setPosition(x,y,z);NX=new THREE.Matrix3().getNormalMatrix(XF);}
const TINT=(c,j)=>{const k=col(c);if(j){const f=1+(rnd()-.5)*j;k.multiplyScalar(f);}return k;};
function vert(B,p,n,u,v,c){_v.copy(p).applyMatrix4(XF);_n.copy(n).applyMatrix3(NX).normalize();B.p.push(_v.x,_v.y,_v.z);B.n.push(_n.x,_n.y,_n.z);B.u.push(u,v);B.c.push(c.r,c.g,c.b);}
/* a quad a-b-c-d (counter-clockwise seen from outside), texture repeat s units; uv offset from the world position so tiles don't line up */
function quad(B,a,b,c,d,tint,s,uv){const e1=V().subVectors(b,a),e2=V().subVectors(d,a),n=V().crossVectors(e1,e2).normalize(),i=B.v;
  let u0,v0,u1,v1;if(uv){[u0,v0,u1,v1]=uv;}else{s=s||2;_v.copy(a).applyMatrix4(XF);u0=((_v.x*.37+_v.z*.61)/s)%1;v0=(_v.y/s)%1;u1=u0+e1.length()/s;v1=v0+e2.length()/s;}
  vert(B,a,n,u0,v0,tint);vert(B,b,n,u1,v0,tint);vert(B,c,n,u1,v1,tint);vert(B,d,n,u0,v1,tint);B.i.push(i,i+1,i+2,i,i+2,i+3);}
function tri(B,a,b,c,tint,s){const e1=V().subVectors(b,a),e2=V().subVectors(c,a),n=V().crossVectors(e1,e2).normalize(),i=B.v;s=s||2;
  const ax=e1.clone().normalize(),ay=V().crossVectors(n,ax);const uv=p=>{const d=V().subVectors(p,a);return[d.dot(ax)/s,d.dot(ay)/s];};
  [a,b,c].forEach(p=>{const q=uv(p);vert(B,p,n,q[0],q[1],tint);});B.i.push(i,i+1,i+2);}
/* an axis-aligned box in the current frame: centre x,z, bottom y0, size w,h,d */
function box(B,x,y0,z,w,h,d,tint,s,skip){const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y1=y0+h;skip=skip||'';
  if(!skip.includes('f'))quad(B,V(x0,y0,z1),V(x1,y0,z1),V(x1,y1,z1),V(x0,y1,z1),tint,s);
  if(!skip.includes('k'))quad(B,V(x1,y0,z0),V(x0,y0,z0),V(x0,y1,z0),V(x1,y1,z0),tint,s);
  if(!skip.includes('r'))quad(B,V(x1,y0,z1),V(x1,y0,z0),V(x1,y1,z0),V(x1,y1,z1),tint,s);
  if(!skip.includes('l'))quad(B,V(x0,y0,z0),V(x0,y0,z1),V(x0,y1,z1),V(x0,y1,z0),tint,s);
  if(!skip.includes('t'))quad(B,V(x0,y1,z1),V(x1,y1,z1),V(x1,y1,z0),V(x0,y1,z0),tint,s);
  if(skip.includes('B'))quad(B,V(x0,y0,z0),V(x1,y0,z0),V(x1,y0,z1),V(x0,y0,z1),tint,s);}
/* a bar from p0 to p1 lying on a wall whose outward normal is nrm: width w across, depth dp out of the wall */
function bar(B,p0,p1,w,dp,nrm,tint,s){const al=V().subVectors(p1,p0),L=al.length();al.normalize();const sd=V().crossVectors(nrm,al).normalize().multiplyScalar(w/2),out=nrm.clone().normalize().multiplyScalar(dp);
  const a=p0.clone().sub(sd),b=p0.clone().add(sd),c=p1.clone().add(sd),d=p1.clone().sub(sd);
  quad(B,a.clone().add(out),b.clone().add(out),c.clone().add(out),d.clone().add(out),tint,s);
  quad(B,b,b.clone().add(out),c.clone().add(out),c,tint,s);quad(B,d,d.clone().add(out),a.clone().add(out),a,tint,s);
  quad(B,a,a.clone().add(out),b.clone().add(out),b,tint,s);quad(B,c,c.clone().add(out),d.clone().add(out),d,tint,s);}
/* cylinder / cone round the y axis (or along x when ax='x') */
function cyl(B,x,y0,z,r1,r2,h,seg,tint,s,ax,caps){seg=seg||10;s=s||2;const P=(a,y,r)=>ax==='x'?V(x+y,y0+Math.sin(a)*r,z+Math.cos(a)*r):V(x+Math.cos(a)*r,y0+y,z+Math.sin(a)*r);if(o0.flora&&seg>4&&ax!=='x'){/* round all the way: the light rolls over it, the picture lies in metres */seg=Math.max(seg,Math.min(28,Math.round(Math.max(r1,r2)*26)));const ny=(r1-r2)/Math.max(h,.01),st=r2<r1*.2?1:0;for(let k=0;k<seg;k++){const a0=k/seg*6.2832,a1=(k+1)/seg*6.2832,R=Math.max(r1,.05),j=B.v;for(const [a,y,q] of[[a0,0,r1],[a1,0,r1],[a1,h,r2],[a0,h,r2]]){const n=V(Math.cos(a),ny,Math.sin(a));vert(B,V(x+Math.cos(a)*q,y0+y,z+Math.sin(a)*q),n,(st?(a-(a0+a1)/2)*q+(a0+a1)/2*R:a*R)/s,y/s,tint);}B.i.push(j,j+2,j+1,j,j+3,j+2);}}
  else{
  for(let k=0;k<seg;k++){const a0=k/seg*6.2832,a1=(k+1)/seg*6.2832,u0=k/seg*6.2832*Math.max(r1,.2)/s,u1=(k+1)/seg*6.2832*Math.max(r1,.2)/s;
    const A=P(a0,0,r1),Bq=P(a1,0,r1),C=P(a1,h,r2),D=P(a0,h,r2);
    if(ax==='x')quad(B,A,D,C,Bq,tint,s,[0,u0,h/s,u1]);else quad(B,A,D,C,Bq,tint,s,[u0,0,u1,h/s]);}}
  if(caps){const cm=caps.B||B,ct=caps.t||tint;[[0,r1],[h,r2]].forEach(([yy,r])=>{if(r<=0)return;const c=P(0,yy,0);
    for(let k=0;k<seg;k++){const a0=k/seg*6.2832,a1=(k+1)/seg*6.2832,p0=P(a0,yy,r),p1=P(a1,yy,r),n=V().crossVectors(V().subVectors(p0,c),V().subVectors(p1,c)).normalize(),j=cm.v;
      vert(cm,c,n,.5,.5,ct);vert(cm,p0,n,.5+Math.cos(a0)*.5,.5+Math.sin(a0)*.5,ct);vert(cm,p1,n,.5+Math.cos(a1)*.5,.5+Math.sin(a1)*.5,ct);cm.i.push(j,j+1,j+2);}});}}
/* ---------------- state ---------------- */
const solids=[],walks=[],smokes=[],lamps=[],spin=[],signs=[],named={};
const root=new THREE.Group();root.name='timberKit';
const C={stone:['#e8d6b0','#d8c8a8','#f0dcb4','#cfc4b0','#e4cfa0'],plaster:['#f4ead2','#efe0c0','#f2e4cc','#ecd2b0','#f6eee0','#e8d8c4','#e8c4b8','#ecd0c4'],beam:['#5a3a22','#4e3220','#6a4428','#3e2c20'],
  slate:['#c8ccd2','#b8bcc4','#d4d6da','#aab0b8'],shingle:['#c8b8a0','#b8a488','#d2c2a8'],tile:['#e8b8a8','#dca898','#f0c4b0','#d8a090'],shutter:['#5a7a8a','#7a8a5a','#8a3a2e','#4a6a7a','#9a7a4a','#7a2e26','#8a3a2e']};
const footMin=(x,z,w,d,rot)=>{const c=Math.cos(rot||0),s=Math.sin(rot||0);let lo=1e9,hi=-1e9;for(const [a,b] of [[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5],[0,0],[0,.5],[0,-.5],[.5,0],[-.5,0]]){const lx=a*w,lz=b*d,X=x+lx*c+lz*s,Z=z-lx*s+lz*c;const h=HA(X,Z);lo=Math.min(lo,h);hi=Math.max(hi,h);}return[lo,hi];};
function addSolid(x,z,w,d,rot,m){m=m==null?.1:m;const c=Math.abs(Math.cos(rot||0)),s=Math.abs(Math.sin(rot||0)),W=w*c+d*s,D=w*s+d*c;solids.push([x-W/2-m,z-D/2-m,x+W/2+m,z+D/2+m]);}
/* ---------------- small modules ---------------- */
function window1(L,x,y,z,w,h,face,o){/* face: 'f' +z, 'k' -z, 'r' +x, 'l' -x · o.lit chance, o.shut colour, o.box flower box, o.stone lintel */
  const nrm={f:V(0,0,1),k:V(0,0,-1),r:V(1,0,0),l:V(-1,0,0)}[face],al={f:V(1,0,0),k:V(-1,0,0),r:V(0,0,-1),l:V(0,0,1)}[face];
  const c=V(x,y,z).addScaledVector(nrm,.04),hw=al.clone().multiplyScalar(w/2),up=V(0,h/2,0);const lit=rnd()<(o.lit==null?.7:o.lit)?0:.5;
  quad(bt('windows','win'),c.clone().sub(hw).sub(up),c.clone().add(hw).sub(up),c.clone().add(hw).add(up),c.clone().sub(hw).add(up),col('#ffffff'),1,[lit,0,lit+.5,1]);
  const fr=TINT(o.frame||'#4a3220',.1),B=bt(L,'wood');const t=.09;
  bar(B,c.clone().sub(hw).sub(up).addScaledVector(al,-t/2),c.clone().sub(hw).add(up).addScaledVector(al,-t/2),t,.12,nrm,fr,1);
  bar(B,c.clone().add(hw).sub(up).addScaledVector(al,t/2),c.clone().add(hw).add(up).addScaledVector(al,t/2),t,.12,nrm,fr,1);
  if(o.stone)bar(bt(L,'stone'),c.clone().sub(hw).add(up).addScaledVector(al,-.15).add(V(0,.1,0)),c.clone().add(hw).add(up).addScaledVector(al,.15).add(V(0,.1,0)),.2,.1,nrm,TINT(o.stone,.1),1.2);
  else bar(B,c.clone().sub(hw).add(up).addScaledVector(al,-.1).add(V(0,.05,0)),c.clone().add(hw).add(up).addScaledVector(al,.1).add(V(0,.05,0)),.1,.14,nrm,fr,1);
  bar(B,c.clone().sub(hw).sub(up).addScaledVector(al,-.12).add(V(0,-.05,0)),c.clone().add(hw).sub(up).addScaledVector(al,.12).add(V(0,-.05,0)),.1,.20,nrm,fr,1);
  if(o.shut){const sc=TINT(o.shut,.08),P=bt(L,'planks');[-1,1].forEach(sg=>{const m=c.clone().addScaledVector(al,sg*(w*.5+w*.27+.05));quad(P,m.clone().addScaledVector(al,-w*.25).sub(up).addScaledVector(nrm,.03),m.clone().addScaledVector(al,w*.25).sub(up).addScaledVector(nrm,.03),m.clone().addScaledVector(al,w*.25).add(up).addScaledVector(nrm,.03),m.clone().addScaledVector(al,-w*.25).add(up).addScaledVector(nrm,.03),sc,1.2);});}
  if(o.box&&Q>0){const b0=c.clone().sub(up).add(V(0,-.22,0)).addScaledVector(nrm,.16);const BB=bt('flowers','wood');
    bar(BB,b0.clone().addScaledVector(al,-w*.55),b0.clone().addScaledVector(al,w*.55),.2,.22,nrm,TINT('#6a4428',.1),1);
    const F=bt('flowers','paint'),fc=pick([['#e84a5a','#f2c230'],['#f27a9a','#ffffff'],['#e86a2a','#f6d24a'],['#b84ad8','#f2e6c8']]);
    if(o0.flora){const c0=(rnd()*6)|0;for(let k=0,m=Math.max(4,Math.round(w/.16));k<m;k++){const p=b0.clone().addScaledVector(al,((k+.5)/m-.5)*w*1.02).add(V(0,.08,0)).addScaledVector(nrm,.13).applyMatrix4(XF);o0.flora.push([p.x,p.y,p.z,.235+rnd()*.06,(c0+(k%2?0:3))%6]);}}
    else for(let k=0;k<(Q>1?7:4);k++){const p=b0.clone().addScaledVector(al,(k/6-.5)*w*1.0).add(V(0,.16,0)).addScaledVector(nrm,.1+rnd()*.06);const cc=col(k%3?fc[0]:fc[1]);const sz=.09+rnd()*.05;
      box(F,p.x,p.y,p.z,sz*1.6,sz,sz*1.6,cc,1);box(F,p.x,p.y-.08,p.z,sz*1.2,.08,sz*1.2,col('#4a7a3a'),1);}}}
function door1(L,x,z,face,o){const nrm={f:V(0,0,1),k:V(0,0,-1),r:V(1,0,0),l:V(-1,0,0)}[face],al={f:V(1,0,0),k:V(-1,0,0),r:V(0,0,-1),l:V(0,0,1)}[face];
  const w=o.w||1.1,h=o.h||2.1,c=V(x,0,z).addScaledVector(nrm,.03),hw=al.clone().multiplyScalar(w/2);
  quad(bt(L,'door'),c.clone().sub(hw),c.clone().add(hw),c.clone().add(hw).add(V(0,h,0)),c.clone().sub(hw).add(V(0,h,0)),TINT(o.door||'#ffffff',.1),1,[0,0,1,1]);
  if(o.arch){/* a stone arch: voussoirs round a half circle over the door */const S=bt(L,'stone'),st=TINT(o.arch,.06),n=Q>0?9:5,R=w/2+.18;
    for(let k=0;k<n;k++){const a0=k/n*Math.PI,a1=(k+1)/n*Math.PI,p0=c.clone().add(V(0,h,0)).addScaledVector(al,Math.cos(a0)*R).add(V(0,Math.sin(a0)*R,0)),p1=c.clone().add(V(0,h,0)).addScaledVector(al,Math.cos(a1)*R).add(V(0,Math.sin(a1)*R,0));bar(S,p0,p1,.3,.12,nrm,st,1);}
    quad(bt(L,'door'),c.clone().sub(hw),c.clone().add(hw),c.clone().add(hw).add(V(0,h,0)),c.clone().sub(hw).add(V(0,h,0)),TINT(o.door||'#ffffff',.1),1,[0,0,1,1]);
    for(let k=0;k<6;k++){const a0=k/6*Math.PI,a1=(k+1)/6*Math.PI,i=bt(L,'door').v,B=bt(L,'door'),tc=TINT(o.door||'#ffffff',.05);
      vert(B,c.clone().add(V(0,h,0)),nrm,.5,1,tc);vert(B,c.clone().add(V(0,h,0)).addScaledVector(al,Math.cos(a0)*w/2).add(V(0,Math.sin(a0)*w/2,0)),nrm,.5+Math.cos(a0)*.5,1,tc);vert(B,c.clone().add(V(0,h,0)).addScaledVector(al,Math.cos(a1)*w/2).add(V(0,Math.sin(a1)*w/2,0)),nrm,.5+Math.cos(a1)*.5,1,tc);B.i.push(i,i+1,i+2);}
    [-1,1].forEach(sg=>bar(S,c.clone().addScaledVector(al,sg*(w/2+.12)),c.clone().addScaledVector(al,sg*(w/2+.12)).add(V(0,h,0)),.24,.1,nrm,st,1));}
  else{const B=bt(L,'wood'),fr=TINT(o.frame||'#4a3220',.1);[-1,1].forEach(sg=>bar(B,c.clone().addScaledVector(al,sg*(w/2+.06)),c.clone().addScaledVector(al,sg*(w/2+.06)).add(V(0,h+.1,0)),.12,.08,nrm,fr,1));bar(B,c.clone().addScaledVector(al,-w/2-.15).add(V(0,h+.06,0)),c.clone().addScaledVector(al,w/2+.15).add(V(0,h+.06,0)),.14,.1,nrm,fr,1);}
  /* a step */box(bt(L,'stone'),c.x+nrm.x*.3,-.02,c.z+nrm.z*.3,Math.abs(al.x)*(w+.5)+Math.abs(nrm.x)*.6,.16,Math.abs(al.z)*(w+.5)+Math.abs(nrm.z)*.6,TINT('#c8bca4',.1),1);}
/* half-timber on one wall face: sill, plate, posts, a rail and braces; a,b = bottom corners (left to right seen from outside) */
function timberFace(a,b,h,nrm,tint,brace){const B=bt('beams','wood'),L=a.distanceTo(b),al=V().subVectors(b,a).normalize(),up=V(0,1,0),w=.15,dp=.06;
  bar(B,a.clone().add(V(0,.07,0)),b.clone().add(V(0,.07,0)),w,dp,nrm,tint,1);bar(B,a.clone().add(V(0,h-.07,0)),b.clone().add(V(0,h-.07,0)),w,dp,nrm,tint,1);
  const n=Math.max(2,Math.round(L/1.05));for(let k=0;k<=n;k++){const p=a.clone().addScaledVector(al,L*k/n);bar(B,p,p.clone().add(V(0,h,0)),k===0||k===n?.18:.12,dp,nrm,tint,1);}
  if(Q>0)bar(B,a.clone().add(V(0,h*.42,0)),b.clone().add(V(0,h*.42,0)),.1,dp*.9,nrm,tint,1);
  if(brace&&Q>0){const s=L/n;[[0,1],[n-1,-1]].forEach(([k,dir])=>{const p0=a.clone().addScaledVector(al,s*(k+(dir<0?1:0))),p1=a.clone().addScaledVector(al,s*(k+(dir<0?0:1)));bar(B,p0.clone().add(V(0,.1,0)),p1.clone().add(V(0,h*.42,0)),.1,dp*.8,nrm,tint,1);});
    if(brace==='x'&&n>2){const k=(n/2)|0,p0=a.clone().addScaledVector(al,s*k),p1=a.clone().addScaledVector(al,s*(k+1));bar(B,p0.clone().add(V(0,h*.45,0)),p1.clone().add(V(0,h-.1,0)),.09,dp*.8,nrm,tint,1);bar(B,p1.clone().add(V(0,h*.45,0)),p0.clone().add(V(0,h-.1,0)),.09,dp*.8,nrm,tint,1);}}}
/* a wall block of logs: logs stacked along the four sides, ends crossing at the corners */
function logBlock(x0,y0,z0,w,h,d,tint){const B=bt('walls','log'),E=bt('walls','ring'),r=.17,n=Math.max(2,Math.round(h/(r*1.9)));
  for(let k=0;k<n;k++){const y=y0+r+k*(h-2*r)/(n-1),t=TINT(tint,.12),ofs=k%2?0:r;
    if(k%2===0){[z0+d/2-r,z0-d/2+r].forEach(z=>cyl(B,x0-w/2-.25,y,z,r,r,w+.5,8,t,2,'x',{B:E,t:col('#ffffff')}));}
    else{[x0+w/2-r,x0-w/2+r].forEach(x=>{const i0=B.v;const saveXF=XF.clone(),saveNX=NX.clone();XF=XF.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI/2).setPosition(x,0,z0));XF.multiply(new THREE.Matrix4().setPosition(-x,0,-z0));NX=new THREE.Matrix3().getNormalMatrix(XF);
      cyl(B,x-d/2-.25,y,z0,r,r,d+.5,8,t,2,'x',{B:E,t:col('#ffffff')});XF=saveXF;NX=saveNX;});}}
  /* fill behind so there are no gaps between logs */box(bt('walls','log'),x0,y0,z0,w-.2,h,d-.2,TINT('#4a3220'),2);}
/* roof over a w x d box at height y: gable (ridge along x) or hip; returns the ridge height */
function roof(L,w,d,y,o){const ov=o.ov==null?.35:o.ov,go=o.go==null?.3:o.go,pitch=o.pitch||1.25,mat=o.roofMat||'slate',tint=TINT(o.roofCol||pick(C[mat]),.06),under=TINT('#6a4a30',.1);
  const along=o.ridge==='z'?false:w>=d*.9,W=along?w:d,D=along?d:w,hs=D/2+ov,rise=(D/2)*pitch,ry=y+rise;
  const P=(a,h,b)=>along?V(a,h,b):V(b,h,a);/* a along the ridge, b across */
  const Rm=bt('roofs',mat),Ws=bt('walls',o.gableMat||'plaster'),drop=ov*pitch;
  if(o.type==='hip'){const inset=Math.min(D/2,W/2)*(o.hipK||1);const r0=-W/2+inset,r1=W/2-inset,ea=W/2+ov,eb=hs;
    const e=[P(-ea,y-drop,eb),P(ea,y-drop,eb),P(ea,y-drop,-eb),P(-ea,y-drop,-eb)],t0=P(r0,ry,0),t1=P(r1,ry,0);
    const s=2.2;const fr=along?1:-1;
    if(along){quad(Rm,e[0],e[1],t1,t0,tint,s);quad(Rm,e[2],e[3],t0,t1,tint,s);tri(Rm,e[1],e[2],t1,tint,s);tri(Rm,e[3],e[0],t0,tint,s);}
    else{quad(Rm,e[1],e[0],t0,t1,tint,s);quad(Rm,e[3],e[2],t1,t0,tint,s);tri(Rm,e[2],e[1],t1,tint,s);tri(Rm,e[0],e[3],t0,tint,s);}
    if(r1>r0)bar(Rm,t0.clone().add(V(0,.06,0)),t1.clone().add(V(0,.06,0)),.28,.12,V(0,1,0),tint.clone().multiplyScalar(.8),1);
    /* soffit */quad(bt(L,'wood'),e[3],e[2],e[1],e[0],under,2);return ry;}
  const a0=-W/2-go,a1=W/2+go;
  const fL=P(a0,y-drop,hs),fR=P(a1,y-drop,hs),kL=P(a0,y-drop,-hs),kR=P(a1,y-drop,-hs),rL=P(a0,ry,0),rR=P(a1,ry,0);
  if(along){quad(Rm,fL,fR,rR,rL,tint,2.2);quad(Rm,kR,kL,rL,rR,tint,2.2);}else{quad(Rm,fR,fL,rL,rR,tint,2.2);quad(Rm,kL,kR,rR,rL,tint,2.2);}
  /* roof thickness: fascia boards round the edge and the underside */
  const FB=bt(L,'wood'),th=.14;[[fL,fR],[kL,kR]].forEach(([p,q])=>{const n=V().subVectors(p,P(0,y,0)).setY(0);n.set(along?0:Math.sign(n.x),0,along?Math.sign(n.z):0);bar(FB,p,q,th,.06,n,under,1);});
  [[fL,rL,kL],[fR,rR,kR]].forEach(([p,t,q],i)=>{const n=along?V(i?1:-1,0,0):V(0,0,i?1:-1);bar(FB,p,t,.12,.08,n,under,1);bar(FB,t,q,.12,.08,n,under,1);});
  bar(Rm,rL.clone().add(V(0,.05,0)),rR.clone().add(V(0,.05,0)),.3,.12,V(0,1,0),tint.clone().multiplyScalar(.75),1);
  /* gable end walls */const gw=TINT(o.gableCol||'#ffffff',.04);[[-W/2,1],[W/2,-1]].forEach(([a,sg])=>{const b0=P(a,y,D/2),b1=P(a,y,-D/2),t=P(a,ry-.05,0);if(sg>0)tri(Ws,b1,b0,t,gw,2);else tri(Ws,b0,b1,t,gw,2);
    if(o.gableBeams){const n=along?V(-sg,0,0):V(0,0,-sg*-1);const nn=along?V(a<0?-1:1,0,0):V(0,0,a<0?-1:1);const B=bt('beams','wood'),bc=o.gableBeams;
      bar(B,P(a,y,0),P(a,ry-.2,0).clone(),.14,.07,nn,bc,1);bar(B,P(a,y+.2,D/2*.8),P(a,y+rise*.55,0),.1,.06,nn,bc,1);bar(B,P(a,y+.2,-D/2*.8),P(a,y+rise*.55,0),.1,.06,nn,bc,1);bar(B,P(a,y+rise*.4,D/2*.62),P(a,y+rise*.4,-D/2*.62),.1,.06,nn,bc,1);}});
  return ry;}
function chimney(x,z,yBase,yTop,tint){const S=bt('walls','stone');box(S,x,yBase,z,.75,yTop-yBase,.75,tint,1.4);box(bt('roofs','slate'),x,yTop,z,.95,.12,.95,TINT('#9aa0a8',.05),1);
  if(Q>0){box(S,x-.2,yTop+.12,z,.12,.2,.75,tint,1);box(S,x+.2,yTop+.12,z,.12,.2,.75,tint,1);}const p=V(x,yTop+.3,z).applyMatrix4(XF);smokes.push([p.x,p.y,p.z]);}
function dormer(x,ySl,zFace,w,h,o,rLen){/* on a front slope: a small gabled box with a window */const B=bt('walls',o.dorMat||'plaster'),wc=TINT(o.plasterCol||'#ffffff',.05),d=rLen;
  box(B,x,ySl,zFace-d/2,w,h,d,wc,2,'t');window1('windows',x,ySl+h*.5,zFace,w*.55,h*.6,'f',{lit:o.lit,frame:o.beamC});
  const s=frame0();frameLocal(x,0,zFace-d/2);roof('roofs',w,d,ySl+h,{type:'gable',ridge:'z',pitch:1.1,ov:.15,go:.12,roofMat:o.roofMat,roofCol:o.roofCol,gableMat:o.dorMat||'plaster',gableCol:o.plasterCol});restore(s);}
let STK=[];function frame0(){return[XF.clone(),NX.clone()];}function restore(s){XF=s[0];NX=s[1];}function frameLocal(x,y,z,r){XF=XF.clone().multiply(new THREE.Matrix4().makeRotationY(r||0).setPosition(x,y,z));NX=new THREE.Matrix3().getNormalMatrix(XF);}
/* ---------------- house ---------------- */
function house(op){const x=op.x,z=op.z,rot=op.rot||0,w=op.w||5,d=op.d||4.4,fl=op.floors||2,H0=op.h0||3,FH=op.fh||2.6,J=op.jetty==null?.28:op.jetty;
  const base=op.base||'stone',upper=op.upper||'timber',stoneC=op.stone||pick(C.stone),plC=op.plaster||pick(C.plaster),bmC=TINT(op.beam||pick(C.beam),.1),shut=op.shutters===false?null:(op.shutters||pick(C.shutter));
  const [lo,hi]=footMin(x,z,w,d,rot),y=op.y==null?hi:op.y;frame(x,y,z,rot);addSolid(x,z,w+J*2*(fl>1?1:0),d+J*2*(fl>1?1:0),rot,.05);
  /* plinth down to the lowest ground under the footprint */const S=bt('walls','stone');box(S,0,lo-y-.4,0,w+.14,(y-lo)+.55,d+.14,TINT(stoneC,.08).multiplyScalar(.86),1.5,'t');
  /* ground floor */const gT=TINT(base==='plaster'?plC:stoneC,.05);
  if(base==='log')logBlock(0,0,0,w,H0,d,op.logC||'#a07850');else box(bt('walls',base==='plaster'?'plaster':'stone'),0,0,0,w,H0,d,gT,base==='plaster'?3:1.6,'t');
  const dx=op.doorX==null?(rnd()<.5?-1:1)*w*.22:op.doorX;door1('walls',dx,d/2,'f',{arch:base==='stone'?stoneC:null,door:op.doorC});
  const lit=op.lit;const wo={lit,frame:op.beam,shut,stone:base==='stone'?stoneC:null};
  window1('windows',-dx*.9,H0*.55,d/2,.8,1,'f',wo);window1('windows',w/2,H0*.55,0,.7,.9,'r',wo);window1('windows',-w/2,H0*.55,0,.7,.9,'l',wo);window1('windows',0,H0*.55,-d/2,.7,.9,'k',wo);
  /* upper floors, each jettied out front and back */let yy=H0,ww=w,dd=d;
  for(let f=1;f<fl;f++){const jw=op.jetSides?J:0;ww+=jw*2;dd+=J*2;const pC=TINT(plC,.04);
    if(Q>0&&upper!=='stone'){/* joist ends under the jetty */const B=bt('beams','wood');const n=Math.round(ww/.5);for(let k=0;k<=n;k++){const xx=-ww/2+k*ww/n;box(B,xx,yy-.16,dd/2-J/2-.02,.12,.14,J+.1,bmC,1);box(B,xx,yy-.16,-dd/2+J/2+.02,.12,.14,J+.1,bmC,1);}}
    if(upper==='log')logBlock(0,yy,0,ww,FH,dd,op.logC||'#a07850');
    else box(bt('walls',upper==='stone'?'stone':'plaster'),0,yy,0,ww,FH,dd,upper==='stone'?TINT(stoneC,.05):pC,upper==='stone'?1.6:3,'');
    if(upper==='timber'){const br=f===fl-1&&rnd()<.5?'x':true;timberFace(V(-ww/2,yy,dd/2),V(ww/2,yy,dd/2),FH,V(0,0,1),bmC,br);timberFace(V(ww/2,yy,-dd/2),V(-ww/2,yy,-dd/2),FH,V(0,0,-1),bmC,true);
      timberFace(V(ww/2,yy,dd/2),V(ww/2,yy,-dd/2),FH,V(1,0,0),bmC,true);timberFace(V(-ww/2,yy,-dd/2),V(-ww/2,yy,dd/2),FH,V(-1,0,0),bmC,true);}
    const nw=Math.max(1,Math.round(ww/1.8));for(let k=0;k<nw;k++){const xx=-ww/2+(k+.5)*ww/nw;window1('windows',xx,yy+FH*.5,dd/2,.66,.95,'f',Object.assign({},wo,{box:op.flowers!==false&&rnd()<.6,stone:upper==='stone'?stoneC:null}));}
    window1('windows',ww/2,yy+FH*.5,0,.6,.85,'r',wo);window1('windows',-ww/2,yy+FH*.5,0,.6,.85,'l',wo);
    yy+=FH;}
  if(op.balcony&&fl>1){/* a timber gallery along the top floor front */const B=bt('props','wood'),yb=yy-FH,t=TINT('#7a5232',.08);box(B,0,yb-.05,dd/2+.55,ww*.8,.1,1.1,t,1);
    for(let k=0;k<=8;k++){const xx=-ww*.4+k*ww*.8/8;box(B,xx,yb+.05,dd/2+1.05,.07,.9,.07,t,1);}box(B,0,yb+.95,dd/2+1.05,ww*.8,.08,.1,t,1);
    [-1,1].forEach(s=>bar(B,V(s*ww*.38,yb-.9,dd/2),V(s*ww*.38,yb-.05,dd/2+.9),.1,.1,V(s,0,0),t,1));}
  const ro={type:op.roof||'gable',pitch:op.pitch||1.3,roofMat:op.roofMat||'slate',roofCol:op.roofCol,gableMat:upper==='stone'||(fl===1&&base==='stone')?'stone':upper==='log'||(fl===1&&base==='log')?'planks':'plaster',
    gableCol:upper==='stone'?stoneC:plC,gableBeams:upper==='timber'?bmC:null,ridge:op.ridge,hipK:op.hipK};
  const ry=roof('walls',ww,dd,yy,ro);
  if(op.dormers&&ro.type==='gable'&&(ro.ridge!=='z'&&ww>=dd*.9)){const nd=op.dormers,pitch=ro.pitch;for(let k=0;k<nd;k++){const xx=-ww/2+(k+.5)*ww/nd,zf=dd/2-.55,ys=yy+(dd/2-zf)*pitch-.2;dormer(xx,ys,zf,1.1,1.1,{lit:op.lit,roofMat:ro.roofMat,roofCol:op.roofCol,plasterCol:plC,beamC:op.beam},1.6);}}
  if(op.chimney!==false){const cx=(op.chimX!=null?op.chimX:(rnd()<.5?-1:1)*ww*.32),cz=-dd*.12;chimney(cx,cz,yy-.5,ry+.7,TINT(stoneC,.06));}
  if(op.turret){/* a round corner tower with a tall cone roof */const sx=op.turret==='l'?-1:1,tx=sx*(w/2+.15),tz=d/2+.15,r=op.turretR||.95,th=yy+.3,S2=bt('walls','stone');
    cyl(S2,tx,-.3,tz,r,r,H0+.3,Q>0?12:8,TINT(stoneC,.05),1.6);cyl(bt('walls',upper==='stone'?'stone':'plaster'),tx,H0,tz,r+.08,r+.08,th-H0,Q>0?12:8,TINT(upper==='stone'?stoneC:plC,.04),upper==='stone'?1.6:3);
    cyl(bt('roofs','slate'),tx,th,tz,r+.3,.02,r*3.2,Q>0?12:8,TINT(op.roofCol||pick(C.slate),.05),1.2);
    window1('windows',tx,H0+.9,tz+r+.06,.45,.7,'f',{lit:op.lit,frame:op.beam});window1('windows',tx,H0*.5,tz+r+.06,.35,.6,'f',{lit:op.lit,frame:op.beam,stone:stoneC});
    box(bt('props','paint'),tx,th+r*3.2,tz,.06,.5,.06,col('#3a3a3a'),1);}
  if(op.name)named[op.name]={x,z,rot,w,d,y,top:ry};
  return{x,z,y,top:ry,w:ww,d:dd,lo};}
/* a log cabin: one storey + loft, porch on posts, steep mossy shingle roof, stone chimney at a gable end */
function cabin(op){const o=Object.assign({base:'log',upper:'log',floors:1,h0:2.7,roofMat:'shingle',pitch:1.35,shutters:op.shutters||'#7a5a3a',chimney:false,flowers:true},op);
  const r=house(o);frame(o.x,r.y,o.z,o.rot||0);const w=o.w||5,d=o.d||4.4;
  const cs=o.chimSide||(rnd()<.5?-1:1);chimney(cs*(w/2+.2),-d*.1,-.3,r.top+.4,TINT('#cfc0a0',.08));
  if(o.porch!==false){const P=bt('props','wood'),t=TINT('#8a6440',.08),pd=1.5;box(P,0,-.05,d/2+pd/2,w*.86,.12,pd,t,1);[-1,1].forEach(s=>{box(P,s*w*.4,0,d/2+pd-.15,.14,2.3,.14,t,1);});
    box(P,0,2.25,d/2+pd-.15,w*.86,.14,.16,t,1);const pr=bt('roofs','shingle'),pc=TINT(o.roofCol||pick(C.shingle),.05);quad(pr,V(-w*.45,2.35,d/2+pd+.15),V(w*.45,2.35,d/2+pd+.15),V(w*.45,2.85,d/2),V(-w*.45,2.85,d/2),pc,2);
    lantern(w*.36,d/2+pd-.15,2.05,true);addSolid(o.x,o.z,w,d,o.rot||0,.05);}
  if(o.woodpile!==false&&Q>0){const sd=-cs;logs(sd*(w/2+.55),-d*.15,{n:3,rows:3,len:1.6,r:.14,along:'z',local:true});}
  return r;}
/* ---------------- big pieces ---------------- */
function hall(op){/* an abbey-like hall: nave + aisles + transept + crossing tower + two front towers with spires + apse; front faces +z */
  const x=op.x,z=op.z,rot=op.rot||0,nw=op.w||7,nl=op.l||16,nh=op.h||7.4,st=op.stone||'#e2cfa4',sl=op.roofCol||'#aeb4bc',[lo,hi]=footMin(x,z,nw+5,nl,rot),y=op.y==null?hi:op.y;
  frame(x,y,z,rot);const S=bt('walls',op.wallMat||'stone'),T=TINT(st,.04),ro={roofMat:'slate',roofCol:sl,gableMat:'stone',gableCol:st,pitch:.95};addSolid(x,z,nw+5,nl+2.6,rot,.1);
  box(S,0,lo-y-.4,0,nw+5.4,(y-lo)+.5,nl+1,T.clone().multiplyScalar(.85),1.6,'t');
  box(S,0,0,0,nw,nh,nl,T,1.6,'t');let s=frame0();frameLocal(0,0,0);roof('walls',nw,nl,nh,Object.assign({},ro,{ridge:'z',ov:.3,go:.2}));restore(s);
  [-1,1].forEach(sg=>{const ax=sg*(nw/2+1.25);box(S,ax,0,-.5,2.5,4.2,nl-3,T,1.6,'t');const R=bt('roofs','slate'),rc=TINT(sl,.05);const x0=sg*(nw/2),x1=sg*(nw/2+2.8);
    if(sg<0)quad(R,V(x1,4.0,(nl-3)/2-.5),V(x0,5.6,(nl-3)/2-.5),V(x0,5.6,-(nl-3)/2-.5),V(x1,4.0,-(nl-3)/2-.5),rc,2.2);else quad(R,V(x0,5.6,(nl-3)/2-.5),V(x1,4.0,(nl-3)/2-.5),V(x1,4.0,-(nl-3)/2-.5),V(x0,5.6,-(nl-3)/2-.5),rc,2.2);
    for(let k=0;k<5;k++){const zz=-nl/2+2.2+k*2.6;window1('windows',sg*(nw/2+2.5),2.3,zz,.5,1.2,sg>0?'r':'l',{lit:.3,stone:st});window1('windows',sg*nw/2,5.7,zz,.5,1.1,sg>0?'r':'l',{lit:.3,stone:st});}});
  /* transept */const tz=-nl*.22,tw=nw+7.5,td=4.2;box(S,0,0,tz,tw,nh-.3,td,T,1.6,'t');s=frame0();frameLocal(0,0,tz);roof('walls',tw,td,nh-.3,Object.assign({},ro,{ridge:'x',ov:.3,go:.2}));restore(s);
  [-1,1].forEach(sg=>window1('windows',sg*tw/2,nh*.55,tz,.8,1.8,sg>0?'r':'l',{lit:.3,stone:st}));
  /* crossing tower: octagon with a cone spire */const cy0=nh+1.6,ch=3.4;cyl(S,0,nh-1,tz,2.1,2.0,ch+1,8,T,1.6);cyl(bt('roofs','slate'),0,cy0+ch-1,tz,2.5,.04,4.6,8,TINT(sl,.04),1.4);
  for(let k=0;k<4;k++){const a=k*Math.PI/2;window1('windows',Math.cos(a)*2.05,cy0+.8,tz+Math.sin(a)*2.05,.4,1,['r','f','l','k'][k],{lit:.5,stone:st});}
  box(bt('props','paint'),0,cy0+ch+3.6,tz,.08,1.2,.08,col('#3a3a3a'),1);/* a weather vane */[[.44,.035,.035],[.035,.035,.44]].forEach(q=>box(bt('props','paint'),0,cy0+ch+4.05,tz,q[0],q[1],q[2],col('#3a3a3a'),1));box(bt('props','paint'),.05,cy0+ch+4.62,tz,.92,.05,.05,col('#c9a04a'),1);box(bt('props','paint'),-.40,cy0+ch+4.53,tz,.24,.24,.025,col('#c9a04a'),1);box(bt('props','paint'),.50,cy0+ch+4.57,tz,.12,.15,.04,col('#c9a04a'),1);
  /* apse: half round at the back */const az=-nl/2;for(let k=0;k<(Q>0?10:6);k++){const n=Q>0?10:6,a0=Math.PI+k/n*Math.PI,a1=Math.PI+(k+1)/n*Math.PI,r=nw*.42;
    quad(S,V(Math.cos(a0)*r,0,az+Math.sin(a0)*r),V(Math.cos(a1)*r,0,az+Math.sin(a1)*r),V(Math.cos(a1)*r,nh*.7,az+Math.sin(a1)*r),V(Math.cos(a0)*r,nh*.7,az+Math.sin(a0)*r),T,1.6);
    tri(bt('roofs','slate'),V(Math.cos(a1)*(r+.3),nh*.7,az+Math.sin(a1)*(r+.3)),V(Math.cos(a0)*(r+.3),nh*.7,az+Math.sin(a0)*(r+.3)),V(0,nh*.95,az),TINT(sl,.04),2);}
  /* the front (Conques, Paul's photo): two tall square towers with stone pyramid spires and paired round-arched belfry openings, the nave
     gable between them with a round window, a great arched portal */const fz=nl/2,tws=2.8,th=nh+6.2;
  [-1,1].forEach(sg=>{const tx=sg*(nw/2-.2);box(S,tx,0,fz-tws/2+.6,tws,th,tws,T,1.6,'t');const R=bt('roofs','slate'),rc=TINT(sl,.04),c=V(tx,th,fz-tws/2+.6),h=4.8,hw=tws/2+.15;
    const p=[V(tx-hw,th,c.z+hw),V(tx+hw,th,c.z+hw),V(tx+hw,th,c.z-hw),V(tx-hw,th,c.z-hw)],ap=V(tx,th+h*1.15,c.z),sc=TINT(op.spireCol||'#a09888',.04);for(let k=0;k<4;k++)tri(R,p[k],p[(k+1)%4],ap,sc,1.8);
    box(S,tx,th-.3,c.z,tws+.3,.3,tws+.3,TINT(st,.04).multiplyScalar(.92),1.2);/* corbel table under the spire */
    [[0,1,'f'],[1,0,'r'],[-1,0,'l']].forEach(([fx,fz2,fc])=>{[-1,1].forEach(q=>{const ox=fx?0:q*.42,oz=fx?q*.42:0;arched('walls',tx+fx*(tws/2)+ox,th-2.5,c.z+fz2*(tws/2)+oz,.46,1.0,fc,st);arched('walls',tx+fx*(tws/2)+ox,th-5.2,c.z+fz2*(tws/2)+oz,.42,.9,fc,st);});});
    box(bt('props','paint'),tx,th+h*1.15-.1,c.z,.06,.6,.06,col('#3a3a3a'),1);
    for(let k=0;k<3;k++)window1('windows',tx,2.4+k*3.4,fz+.6+.01,.45,1.1,'f',{lit:.4,stone:st});window1('windows',tx+sg*tws/2,th-1.4,c.z,.5,1.2,sg>0?'r':'l',{lit:.4,stone:st});});
  door1('walls',0,fz,'f',{w:2.4,h:3.2,arch:st,door:'#ffffff'});
  /* tympanum: a carved stone half-moon over the portal, a deep outer arch round it */{const D=bt('walls','stone'),tc=TINT('#c8b48a',.04),n=Q>0?10:6,c0=V(0,3.2,fz+.06);for(let k=0;k<n;k++){const a0=k/n*Math.PI,a1=(k+1)/n*Math.PI,i=D.v;vert(D,c0,V(0,0,1),.5,.5,tc);vert(D,c0.clone().add(V(Math.cos(a0)*1.2,Math.sin(a0)*1.2,0)),V(0,0,1),0,0,tc);vert(D,c0.clone().add(V(Math.cos(a1)*1.2,Math.sin(a1)*1.2,0)),V(0,0,1),1,1,tc);D.i.push(i,i+1,i+2);
      bar(D,c0.clone().add(V(Math.cos(a0)*1.75,Math.sin(a0)*1.75,.02)),c0.clone().add(V(Math.cos(a1)*1.75,Math.sin(a1)*1.75,.02)),.42,.22,V(0,0,1),TINT(st,.05),1);}
    [-1,1].forEach(q=>box(D,q*1.75,0,fz+.13,.42,3.2,.26,TINT(st,.05),1.2));}
  /* the round window in the gable */{const c0=V(0,nh+1.2,fz+.04),D=bt('walls','paint'),n=Q>0?16:10;for(let k=0;k<n;k++){const a0=k/n*6.2832,a1=(k+1)/n*6.2832,i=D.v,dk=col('#2a2622');vert(D,c0,V(0,0,1),0,0,dk);vert(D,c0.clone().add(V(Math.cos(a0)*.55,Math.sin(a0)*.55,0)),V(0,0,1),0,0,dk);vert(D,c0.clone().add(V(Math.cos(a1)*.55,Math.sin(a1)*.55,0)),V(0,0,1),0,0,dk);D.i.push(i,i+1,i+2);
      bar(bt('walls','stone'),c0.clone().add(V(Math.cos(a0)*.7,Math.sin(a0)*.7,.01)),c0.clone().add(V(Math.cos(a1)*.7,Math.sin(a1)*.7,.01)),.26,.1,V(0,0,1),TINT(st,.05),1);}}
  if(op.clock){/* a clock face over the round window (Paul's painting): its own small mesh */const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
    g.fillStyle='#3a3430';g.beginPath();g.arc(128,128,126,0,6.3);g.fill();g.fillStyle='#f4ecd8';g.beginPath();g.arc(128,128,110,0,6.3);g.fill();g.fillStyle='#2a221c';
    for(let k=0;k<12;k++){const a=k/12*6.2832;g.save();g.translate(128+Math.sin(a)*92,128-Math.cos(a)*92);g.rotate(a);g.fillRect(-3,-10,6,k%3?14:22);g.restore();}
    g.lineCap='round';g.lineWidth=9;g.beginPath();g.moveTo(128,128);g.lineTo(128+52,128-30);g.stroke();g.lineWidth=6;g.beginPath();g.moveTo(128,128);g.lineTo(128-8,128-80);g.stroke();
    g.fillStyle='#c8a040';g.beginPath();g.arc(128,128,10,0,6.3);g.fill();const t=new THREE.CanvasTexture(c);t.encoding=ENC();
    const m=new THREE.Mesh(new THREE.CircleGeometry(.85,28),new THREE.MeshToonMaterial({map:t,gradientMap:grad}));m.position.copy(V(0,nh+1.2,fz+.12).applyMatrix4(XF));m.quaternion.setFromRotationMatrix(XF);signs.push(m);root.add(m);}
  if(op.name)named[op.name]={x,z,rot,y,w:nw,d:nl,door:[x+Math.sin(rot)*(fz+1.4),z+Math.cos(rot)*(fz+1.4)]};
  if(op.sign)sign(op.sign,0,nh-3.6,fz+.08,{w:4.4,h:.7,local:true});
  return{x,z,y,door:[x+Math.sin(rot)*(fz+1.4),z+Math.cos(rot)*(fz+1.4)]};}
function mill(op){/* sawmill: log ground floor, board upper, shingle roof, water wheel on the +x side over a stream, flume from behind */
  const x=op.x,z=op.z,rot=op.rot||0,w=op.w||6,d=op.d||5;const r=house({x,z,rot,w,d,floors:2,base:'log',upper:'log',h0:2.6,fh:2.4,jetty:0,roofMat:'shingle',pitch:1.15,chimney:false,shutters:'#6a4a32',doorX:-w*.25,y:op.y,lit:op.lit,flowers:false});
  frame(x,r.y,z,rot);const W=bt('props','wood'),t=TINT('#7a5434',.06);
  /* an open saw shed on the front with a log carriage and a round blade */box(W,0,-.05,d/2+1.4,w*.9,.12,2.6,TINT('#8a6440',.06),1);[-1,1].forEach(s=>box(W,s*w*.42,0,d/2+2.55,.16,2.4,.16,t,1));
  const pr=bt('roofs','shingle');quad(pr,V(-w*.5,2.45,d/2+2.8),V(w*.5,2.45,d/2+2.8),V(w*.5,3.1,d/2),V(-w*.5,3.1,d/2),TINT('#c8b8a0',.05),2);
  box(W,0,0,d/2+1.4,3.2,.8,.5,t,1);cyl(bt('props','log'),-1.6,.95,d/2+1.4,.28,.28,3.2,8,TINT('#a07850'),2,'x',{B:bt('props','ring'),t:col('#ffffff')});
  /* moving parts are their own meshes */const wheelR=op.wheelR||2.1,ww=1.1,wx=w/2+ww/2+.25,wz=-.3,wy=1.5;
  const wb=new Bt(),savX=XF,savN=NX;XF=new THREE.Matrix4();NX=new THREE.Matrix3();const n=12,wt=TINT('#6a4a30',.05);
  for(let k=0;k<n;k++){const a=k/n*6.2832,c=Math.cos(a),s=Math.sin(a);bar(wb,V(-ww/2,0,0),V(-ww/2,c*wheelR,s*wheelR),.12,.12,V(-1,0,0),wt,1);bar(wb,V(ww/2,0,0),V(ww/2,c*wheelR,s*wheelR),.12,.12,V(1,0,0),wt,1);
    const p=V(0,c*(wheelR-.25),s*(wheelR-.25));box(wb,p.x,p.y-.25,p.z,ww,.5,.1,wt,1);}
  for(let side of[-1,1])for(let k=0;k<n;k++){const a0=k/n*6.2832,a1=(k+1)/n*6.2832;bar(wb,V(side*ww/2,Math.cos(a0)*wheelR,Math.sin(a0)*wheelR),V(side*ww/2,Math.cos(a1)*wheelR,Math.sin(a1)*wheelR),.16,.1,V(side,0,0),wt,1);}
  cyl(wb,-ww/2-.4,0,0,.16,.16,ww+.8,8,col('#3a3a3a'),1,'x');XF=savX;NX=savN;
  const wm=meshOf(wb,MAT.wood);const piv=new THREE.Group();piv.add(wm);const pw=V(wx,wy,wz).applyMatrix4(XF);piv.position.copy(pw);piv.rotation.y=rot;root.add(piv);spin.push({o:wm,ax:'x',v:-.9});
  box(W,wx,-.4,wz,ww+.9,.3,.6,t,1);/* axle blocks */[-1,1].forEach(s=>box(W,wx+s*(ww/2+.3),-1.5,wz,.25,wy+1.5,.25,t,1));
  /* flume: a trough on trestles from upstream (-z) to the top of the wheel */const fy=wy+wheelR+.25,fl=op.flume||7;box(W,wx,fy,wz-wheelR*.4-fl/2,.7,.08,fl,t,1);[-1,1].forEach(s=>box(W,wx+s*.33,fy,wz-wheelR*.4-fl/2,.06,.3,fl,t,1));
  for(let k=1;k<4;k++){const zz=wz-wheelR*.4-k*fl/3.2,g=HA(...(()=>{const p=V(wx,0,zz).applyMatrix4(XF);return[p.x,p.z];})())-r.y;box(W,wx,g,zz,.6,fy-g,.12,t,1);}
  const bl=new Bt();XF=new THREE.Matrix4();NX=new THREE.Matrix3();cyl(bl,0,-.03,0,.55,.55,.06,Q>0?20:12,col('#c8ccd2'),1,'y',{t:col('#d8dce0')});for(let k=0;k<12;k++){const a=k/12*6.28;box(bl,Math.cos(a)*.55,-.04,Math.sin(a)*.55,.08,.08,.08,col('#8a8e94'),1);}XF=savX;NX=savN;
  const bm=meshOf(bl,MAT.paint);const pb=new THREE.Group();pb.position.copy(V(.6,1.3,d/2+1.4).applyMatrix4(XF));pb.rotation.set(0,rot,0);const b2=new THREE.Group();b2.rotation.z=Math.PI/2;pb.add(b2);b2.add(bm);root.add(pb);spin.push({o:bm,ax:'y',v:6});
  addSolid(...(()=>{const p=V(wx,0,wz).applyMatrix4(XF);return[p.x,p.z];})(),ww+1,wheelR*2,rot,.1);
  if(op.name)named[op.name]={x,z,rot,y:r.y,saw:(()=>{const p=V(0,0,d/2+3.3).applyMatrix4(XF);return[p.x,p.z];})(),wheel:(()=>{const p=V(wx,0,wz).applyMatrix4(XF);return[p.x,p.z];})()};
  return r;}
function meshOf(B,mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));
  g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));g.setIndex(B.i);g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;return m;}
/* a long bridge over a gorge: deck on stone piers, timber braces under it, rails, lanterns. Runs from z1 to z2 at x, deck height y */
function trestle(op){const x=op.x,z1=op.z1,z2=op.z2,y=op.y,w=op.w||3.2,L=Math.abs(z2-z1),zc=(z1+z2)/2;frame(0,0,0,0);
  const P=bt('props','planks'),W=bt('props','wood'),S=bt('walls','stone'),t=TINT('#7a5434',.06),dk=TINT('#b08a60',.05);
  box(P,x,y-.18,zc,w,.18,L,dk,1.4);box(W,x,y-.5,zc,w-.3,.32,L,t,1);
  const np=Math.max(2,Math.round(L/(op.span||7)));for(let k=0;k<=np;k++){const zz=Math.min(z1,z2)+k*L/np,g=Math.min(HA(x-w/2,zz),HA(x+w/2,zz),HA(x,zz));
    if(g<y-1.2){box(S,x,g-.6,zz,w*.62,(y-.5)-(g-.6),1.4,TINT('#d6c49c',.06),1.4);box(S,x,y-.9,zz,w+.3,.4,1.7,TINT('#c8b48a',.06),1.4);}}
  /* braces fanning up from each pier */if(Q>0)for(let k=0;k<np;k++){const za=Math.min(z1,z2)+k*L/np,zb=za+L/np,ga=HA(x,za),gb=HA(x,zb);if(Math.min(ga,gb)>y-2)continue;const yb=Math.max(Math.min(ga,gb)+1,y-5);
    [-1,1].forEach(s=>{const xx=x+s*(w*.36);bar(W,V(xx,yb,za+.5),V(xx,y-.6,(za+zb)/2),.16,.16,V(s,0,0),t,1);bar(W,V(xx,yb,zb-.5),V(xx,y-.6,(za+zb)/2),.16,.16,V(s,0,0),t,1);});}
  /* rails: posts + two rails each side */const nposts=Math.round(L/1.6);[-1,1].forEach(s=>{const xx=x+s*(w/2-.08);for(let k=0;k<=nposts;k++){const zz=Math.min(z1,z2)+k*L/nposts;box(W,xx,y,zz,.14,1.05,.14,t,1);}
    box(W,xx,y+.98,zc,.12,.1,L,t,1);if(Q>0)box(W,xx,y+.5,zc,.08,.08,L,t,1);});
  for(let k=0;k<=Math.round(L/8);k++){const zz=Math.min(z1,z2)+k*L/Math.round(L/8);if(k%2===0)lantern(x-w/2+.1,zz,y,false,true);else lantern(x+w/2-.1,zz,y,false,true);}
  walks.push((X,Z)=>Math.abs(X-x)<w/2-.15&&Z>Math.min(z1,z2)-.2&&Z<Math.max(z1,z2)+.2?y:null);
  solids.push([x-w/2-.4,Math.min(z1,z2),x-w/2+.12,Math.max(z1,z2)],[x+w/2-.12,Math.min(z1,z2),x+w/2+.4,Math.max(z1,z2)]);}
/* a high viaduct from (x1,z1,y1) to (x2,z2,y2) over a ravine: plank deck on cross ties and two girders, tall braced towers standing on the
   ground below (op.towers = where along the deck, 0..1), curved struts from the towers up to the girders, rails, lanterns (Fern Falls, Paul 22 Dec 2026) */
function viaduct(op){const {x1,z1,x2,z2,y1,y2}=op,w=op.w||2.4,dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,px=-uz,pz=ux,rot=Math.atan2(ux,uz),xc=(x1+x2)/2,zc=(z1+z2)/2;frame(xc,0,zc,rot);
  const P=bt('props','planks'),W=bt('props','wood'),S=bt('walls','stone'),t=TINT(op.col||'#96694c',.06),dk=TINT('#b98a5e',.06),X=V(1,0,0),Y=a=>y1+(y2-y1)*(a+L/2)/L,loc=(lx,lz)=>[xc+ux*lz+px*-lx,zc+uz*lz+pz*-lx];
  const n=Math.round(L/.42);for(let k=0;k<n;k++){const a=-L/2+(k+.5)*L/n;box(P,0,Y(a)-.09,a,w,.09,L/n*.93,TINT('#d2a878',.1),1.3);}
  for(let k=0;k<=Math.round(L/.9);k++){const a=-L/2+k*L/Math.round(L/.9);box(W,0,Y(a)-.24,a,w+.55,.15,.2,t,1);}
  [-1,1].forEach(s=>{const xx=s*(w/2-.25);bar(W,V(xx,Y(-L/2)-.46,-L/2),V(xx,Y(L/2)-.46,L/2),.24,.44,X,t,1);});
  const TT=(op.towers||[.27,.73]).map(q=>-L/2+q*L);
  TT.forEach(a=>{const [gx,gz]=loc(0,a),g=Math.min(HA(gx,gz),HA(gx+.9,gz+.9),HA(gx-.9,gz-.9),HA(gx+.9,gz-.9),HA(gx-.9,gz+.9)),top=Y(a)-.68,H0=top-g,sp=q=>[.62+.62*(1-q),w/2-.2+.5*(1-q)];/* half length, half width at height q 0..1 */
    const nL=Math.max(2,Math.round(H0/2.1)),y=q=>g-.3+(H0+.3)*q;box(S,0,g-1.2,a,(w/2+.75)*2,1.75,2.9,TINT('#b7a48a',.05),1.3);
    for(let k=0;k<nL;k++){const q0=k/nL,q1=(k+1)/nL,[l0,w0]=sp(q0),[l1,w1]=sp(q1);[-1,1].forEach(s=>[-1,1].forEach(e=>bar(W,V(s*w0,y(q0),a+e*l0),V(s*w1,y(q1),a+e*l1),.2,.2,X,t,1)));
      [-1,1].forEach(s=>{bar(W,V(s*w1,y(q1),a-l1),V(s*w1,y(q1),a+l1),.13,.15,X,t,1);bar(W,V(s*w0,y(q0),a-l0),V(s*w1,y(q1),a+l1),.09,.09,X,t,1);bar(W,V(s*w0,y(q0),a+l0),V(s*w1,y(q1),a-l1),.09,.09,X,t,1);});
      [-1,1].forEach(e=>{const zz=a+e*l1;bar(W,V(-w1,y(q1),zz),V(w1,y(q1),zz),.13,.15,V(0,0,1),t,1);if(Q>0){bar(W,V(-w0,y(q0),a+e*l0),V(w1,y(q1),zz),.09,.09,V(0,0,1),t,1);bar(W,V(w0,y(q0),a+e*l0),V(-w1,y(q1),zz),.09,.09,V(0,0,1),t,1);}});}
    /* curved struts to the girders */[-1,1].forEach(e=>[-1,1].forEach(s=>{const R=op.arch||2.7,m=Q>0?6:4;let pr=null;for(let k=0;k<=m;k++){const f=k/m*Math.PI/2,za=a+e*(.62+R*(1-Math.cos(f))),yy=Y(a)-.68-R*(1-Math.sin(f)),p=V(s*(w/2-.22),Math.min(yy,Y(za)-.66),za);if(pr)bar(W,pr,p,.15,.17,X,t,1);pr=p;if(k===2||k===4)bar(W,p,V(p.x,Y(za)-.6,za),.08,.08,X,t,1);}}));});
  /* rails */const np=Math.round(L/1.5);[-1,1].forEach(s=>{const xx=s*(w/2-.03);for(let k=0;k<=np;k++){const a=-L/2+k*L/np;box(W,xx,Y(a)-.2,a,.12,1.12,.12,t,1);}
    [.86,.45].forEach((h,i)=>{bar(W,V(xx,Y(-L/2)+h,-L/2),V(xx,Y(L/2)+h,L/2),i?.07:.12,i?.07:.09,X,i?t:dk,1);});});
  [[-L/2+.1,-1],[-L/2+.1,1],[L/2-.1,-1],[L/2-.1,1]].forEach(([a,s])=>{const [lx,lz]=loc(s*(w/2+.12),a);lantern(lx,lz,Y(a),false,true);});
  walks.push((A,B)=>{const lx=A-xc,lz=B-zc,a=lx*ux+lz*uz,b=lx*px+lz*pz;return Math.abs(b)>w/2-.2||Math.abs(a)>L/2+.25?null:Y(Math.max(-L/2,Math.min(L/2,a)));});
  for(let k=0;k<=Math.ceil(L/.5);k++){const a=-L/2+k*L/Math.ceil(L/.5);[-1,1].forEach(s=>{const A=xc+ux*a+px*s*(w/2+.06),B=zc+uz*a+pz*s*(w/2+.06);solids.push([A-.14,B-.14,A+.14,B+.14]);});}}
/* an arched footbridge from (x1,z1) to (x2,z2): deck rises h in the middle */
function arch(op){const {x1,z1,x2,z2}=op,y0=op.y||0,h=op.h||.9,w=op.w||1.8,dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,px=-uz,pz=ux,rot=Math.atan2(ux,uz);
  const xc=(x1+x2)/2,zc=(z1+z2)/2;frame(xc,y0,zc,rot);const P=bt('props','planks'),W=bt('props','wood'),t=TINT('#7a5434',.06),n=Q>0?12:7,Y=s=>h*Math.sin(Math.PI*s);
  for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n,za=-L/2+a*L,zb=-L/2+b*L;quad(P,V(-w/2,Y(b)+.12,zb),V(w/2,Y(b)+.12,zb),V(w/2,Y(a)+.12,za),V(-w/2,Y(a)+.12,za),TINT('#b08a60',.04),1.2);
    quad(P,V(w/2,Y(b)-.05,zb),V(-w/2,Y(b)-.05,zb),V(-w/2,Y(a)-.05,za),V(w/2,Y(a)-.05,za),t,1.2);
    [-1,1].forEach(s=>{bar(W,V(s*w/2,Y(a)-.15,za),V(s*w/2,Y(b)-.15,zb),.18,.1,V(s,0,0),t,1);bar(W,V(s*(w/2-.05),Y(a)+.95,za),V(s*(w/2-.05),Y(b)+.95,zb),.1,.1,V(s,0,0),t,1);
      if(k%2===0)box(W,s*(w/2-.05),Y(a),za,.1,.98,.1,t,1);});}
  [-1,1].forEach(s=>box(W,s*(w/2-.05),Y(1),L/2,.1,.98,.1,t,1));
  walks.push((X,Z)=>{const lx=X-xc,lz=Z-zc,a=lx*ux+lz*uz,b=lx*px+lz*pz;if(Math.abs(b)>w/2-.12||Math.abs(a)>L/2+.1)return null;return y0+.12+Y((a+L/2)/L);});
  for(let k=0;k<=8;k++){const a=-L/2+k*L/8;[-1,1].forEach(s=>{const X=xc+ux*a+px*s*(w/2+.1),Z=zc+uz*a+pz*s*(w/2+.1);solids.push([X-.15,Z-.15,X+.15,Z+.15]);});}}
/* terrace retaining wall along pts (world), top at the higher ground + .3, down to the lower side */
function wall(pts,op){op=op||{};frame(0,0,0,0);const S=bt('walls','stone'),t=TINT(op.col||'#d8c49c',.06);for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/2));
  for(let k=0;k<n;k++){const x0=ax+(bx-ax)*k/n,z0=az+(bz-az)*k/n,x1=ax+(bx-ax)*(k+1)/n,z1=az+(bz-az)*(k+1)/n,ny=-(bx-ax)/L,nx=(bz-az)/L;
    const top=Math.max(HA(x0+nx*.6,z0+ny*.6),HA(x0-nx*.6,z0-ny*.6),HA(x1+nx*.6,z1+ny*.6),HA(x1-nx*.6,z1-ny*.6))+(op.up||.35),bot=Math.min(HA(x0,z0),HA(x1,z1))-.6,th=op.t||.5;
    const a=V(x0+nx*th/2,bot,z0+ny*th/2),b=V(x1+nx*th/2,bot,z1+ny*th/2),c=V(x1-nx*th/2,bot,z1-ny*th/2),d=V(x0-nx*th/2,bot,z0-ny*th/2);const up=V(0,top-bot,0);
    quad(S,a,b,b.clone().add(up),a.clone().add(up),t,1.5);quad(S,c,d,d.clone().add(up),c.clone().add(up),t,1.5);quad(S,a.clone().add(up),b.clone().add(up),c.clone().add(up),d.clone().add(up),t.clone().multiplyScalar(.9),1.5);}}
  if(op.block)for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1];const L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/.8);for(let k=0;k<=n;k++){const X=ax+(bx-ax)*k/n,Z=az+(bz-az)*k/n;solids.push([X-.35,Z-.35,X+.35,Z+.35]);}}}
function steps(x,z,rot,n,op){op=op||{};const w=op.w||1.6,rise=op.rise||.25,run=op.run||.45,y=op.y==null?HA(x,z):op.y;frame(x,y,z,rot);const S=bt('walls','stone');for(let k=0;k<n;k++)box(S,0,-1+k*rise,-k*run,w,1+rise,run,TINT('#cfc0a0',.08),1.2,'B');}
function logs(x,z,op){op=op||{};const n=op.n||4,rows=op.rows||3,len=op.len||3.2,r=op.r||.26,g=op.local?0:HA(x,z);if(!op.local)frame(x,g,z,op.rot||0);const sv=frame0();if(op.local)frameLocal(x,0,z,op.along==='z'?Math.PI/2:0);
  const B=bt('props','log'),E=bt('props','ring');for(let row=0;row<rows;row++){const m=n-row;for(let k=0;k<m;k++){const zz=(k-(m-1)/2)*r*2.05,yy=r+row*r*1.75;cyl(B,-len/2,yy,zz,r*(.9+rnd()*.2),r,len,8,TINT('#a8805a',.12),2,'x',{B:E,t:TINT('#ffffff',.08)});}}
  if(op.local)restore(sv);else addSolid(x,z,len,n*r*2.1,op.rot||0,.1);}
function lantern(x,z,y,local,onDeck){/* a post with a lantern; local = in the current frame */if(!local)frame(0,0,0,0);const yy=y==null?HA(x,z):y,W=bt('lanterns','wood'),G=bt('lanterns','glow');const t=TINT('#3a2e26',.05),hh=onDeck?1.5:2.5;
  if(o0.flora){/* a stone foot, a post with a braced arm, a lantern hung from it */const I=bt('lanterns','paint'),k=col('#1d1a18'),p2=TINT('#5a4230',.05),lx=x+.40,lt=yy+hh-.12;if(!onDeck)box(bt('lanterns','stone'),x,yy-.12,z,.36,.34,.36,TINT('#c6b99f',.05),1.2);box(W,x,yy,z,.13,hh+.10,.13,p2,1);box(W,x,yy+hh+.10,z,.19,.05,.19,p2,1);box(W,x+.24,yy+hh-.08,z,.60,.09,.09,p2,1);bar(W,V(x+.05,yy+hh-.50,z-.035),V(x+.36,yy+hh-.05,z-.035),.075,.07,V(0,0,1),p2,1);
    box(I,lx,lt-.09,z,.018,.10,.018,k,1);for(const [r1,r2,y,h] of[[.035,.03,-.09,.03],[.165,.05,-.20,.11],[.175,.165,-.225,.025]]){for(let q=0;q<4;q++){const a0=q/4*6.2832+.7854,a1=a0+1.5708,A=(a,r,yy2)=>V(lx+Math.cos(a)*r,yy2,z+Math.sin(a)*r);quad(I,A(a1,r1,lt+y),A(a0,r1,lt+y),A(a0,r2,lt+y+h),A(a1,r2,lt+y+h),k,1);}}box(I,lx,lt-.56,z,.23,.035,.23,k,1);for(const a of[-1,1])for(const b of[-1,1])box(I,lx+a*.095,lt-.53,z+b*.095,.02,.32,.02,k,1);for(const a of[-1,1]){box(I,lx,lt-.37,z+a*.098,.19,.012,.008,k,1);box(I,lx+a*.098,lt-.37,z,.008,.012,.19,k,1);}box(G,lx,lt-.52,z,.165,.29,.165,col('#ffd79a'),1);
    const p=V(lx,lt-.36,z).applyMatrix4(XF);lamps.push(p);if(!local)solids.push([x-.18,z-.18,x+.18,z+.18]);const B=bt('lanterns','pool'),c=col('#ffffff'),R=onDeck?1.6:2.4,gy=yy+.04;quad(B,V(lx-R,gy,z+R),V(lx+R,gy,z+R),V(lx+R,gy,z-R),V(lx-R,gy,z-R),c,1,[0,0,1,1]);return;}
  if(!onDeck||true)box(W,x,yy,z,.12,hh,.12,t,1);box(W,x,yy+hh,z,.34,.06,.34,t,1);box(G,x,yy+hh-.48,z,.24,.42,.24,col('#ffffff'),1);box(W,x,yy+hh-.06,z,.3,.06,.3,t,1);
  const p=V(x,yy+hh-.27,z).applyMatrix4(XF);lamps.push(p);if(!local)solids.push([x-.18,z-.18,x+.18,z+.18]);
  /* light pool on the ground */const B=bt('lanterns','pool'),c=col('#ffffff'),R=onDeck?1.6:2.4,gy=yy+.04;quad(B,V(x-R,gy,z+R),V(x+R,gy,z+R),V(x+R,gy,z-R),V(x-R,gy,z-R),c,1,[0,0,1,1]);}
function fence(pts,op){op=op||{};frame(0,0,0,0);const W=bt('props','wood'),t=TINT(op.col||'#8a6440',.08);for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/1.8));
  for(let k=0;k<=n;k++){const X=ax+(bx-ax)*k/n,Z=az+(bz-az)*k/n;box(W,X,HA(X,Z),Z,.12,1,.12,t,1);if(op.block)solids.push([X-.2,Z-.2,X+.2,Z+.2]);}
  for(let k=0;k<n;k++){const X0=ax+(bx-ax)*k/n,Z0=az+(bz-az)*k/n,X1=ax+(bx-ax)*(k+1)/n,Z1=az+(bz-az)*(k+1)/n;const nrm=V(-(Z1-Z0),0,X1-X0).normalize();[.45,.85].forEach(h=>bar(W,V(X0,HA(X0,Z0)+h,Z0),V(X1,HA(X1,Z1)+h,Z1),.1,.06,nrm,t,1));}}}
function well(x,z){const y=HA(x,z);frame(x,y,z,0);const S=bt('props','stone');cyl(S,0,0,0,.9,.9,.85,Q>0?12:8,TINT('#d6c49c',.05),1.2,'y',{t:col('#2a3a44')});const W=bt('props','wood'),t=TINT('#6a4a30',.05);
  [-1,1].forEach(s=>box(W,s*.75,.8,0,.12,1.5,.12,t,1));box(W,0,2.25,0,1.7,.1,.12,t,1);const R=bt('roofs','shingle');quad(R,V(-1,2.25,.75),V(1,2.25,.75),V(1,2.8,0),V(-1,2.8,0),TINT('#c8b8a0',.05),1.6);quad(R,V(1,2.25,-.75),V(-1,2.25,-.75),V(-1,2.8,0),V(1,2.8,0),TINT('#c8b8a0',.05),1.6);
  box(bt('props','paint'),0,1.6,0,.25,.3,.25,col('#7a5a3a'),1);solids.push([x-1,z-1,x+1,z+1]);}
function stall(x,z,rot,op){op=op||{};const y=HA(x,z);if(o0.stalls){o0.stalls.push({x,z,y,ry:rot||0,w:op.w||2.6,col:op.col||pick(['#c84a3a','#3a7aa8','#5a8a3a','#d8a03a'])});addSolid(x,z,op.w||2.6,1.1,rot||0,.05);return;}frame(x,y,z,rot||0);const W=bt('props','wood'),t=TINT('#7a5434',.06),w=op.w||2.6;box(W,0,0,0,w,.9,1,t,1);box(W,0,.9,0,w+.1,.06,1.1,TINT('#a8805a',.05),1);
  [-1,1].forEach(s=>{box(W,s*(w/2-.05),0,-.45,.1,2.3,.1,t,1);box(W,s*(w/2-.05),0,.45,.1,2,.1,t,1);});const P=bt('props','paint'),cs=op.col||pick(['#c84a3a','#3a7aa8','#5a8a3a','#d8a03a']);
  for(let k=0;k<6;k++){const a=V(-w/2-.1+k*(w+.2)/6,2.0,.75),b=V(-w/2-.1+(k+1)*(w+.2)/6,2.0,.75);quad(P,a,b,V(b.x,2.35,-.5),V(a.x,2.35,-.5),col(k%2?'#f4ecdc':cs),1);}
  const G=bt('props','paint');for(let k=0;k<7;k++)box(G,-w/2+.3+k*(w-.6)/6,.96,(rnd()-.5)*.5,.22,.18,.22,col(pick(op.goods||['#e86a3a','#f2c230','#6aa84a','#c84a5a','#e8d8b0'])),1);
  addSolid(x,z,w,1.1,rot||0,.05);}
function bench(x,z,rot){const y=HA(x,z);frame(x,y,z,rot||0);const W=bt('props','wood'),t=TINT('#7a5434',.06);box(W,0,.42,0,1.6,.08,.45,t,1);box(W,0,.5,-.24,1.6,.4,.07,t,1);[-1,1].forEach(s=>box(W,s*.65,0,0,.1,.42,.4,t,1));}
function barrel(x,z,local){if(!local){frame(x,HA(x,z),z,0);x=0;z=0;}cyl(bt('props','planks'),x,0,z,.32,.32,.85,Q>0?10:7,TINT('#9a7148',.08),1,'y',{t:TINT('#8a6440',.05)});[.15,.7].forEach(h=>cyl(bt('props','paint'),x,h,z,.335,.335,.06,Q>0?10:7,col('#3a3430'),1));}
function crate(x,z,s){frame(x,HA(x,z),z,rnd()*.6);box(bt('props','planks'),0,0,0,s||.7,s||.7,s||.7,TINT('#b08a60',.1),1);}
function cart(x,z,rot){const y=HA(x,z);frame(x,y,z,rot||0);const W=bt('props','planks'),t=TINT('#9a7148',.06);box(W,0,.55,0,1.4,.5,2.2,t,1);[-1,1].forEach(s=>cyl(bt('props','wood'),s*.75,.45,.2,.45,.45,.1,12,TINT('#5a3a22'),1,'x'));
  bar(bt('props','wood'),V(0,.6,1.1),V(0,.35,2.4),.08,.08,V(1,0,0),TINT('#6a4a30'),1);logs(0,.2,{n:2,rows:2,len:2,r:.16,local:true,along:'z'});addSolid(x,z,1.6,3,rot||0,.05);}
function boat(x,z,rot,y){/* a rowboat: hull from planks, thwarts and oars */frame(x,y==null?0:y,z,rot||0);const P=bt('props','planks'),t=TINT('#a8784a',.08),n=6;
  for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n,za=-1.6+a*3.2,zb=-1.6+b*3.2,wa=.75*Math.sin(Math.PI*(.1+a*.8)),wb=.75*Math.sin(Math.PI*(.1+b*.8));
    quad(P,V(-wa,.4,za),V(-wb,.4,zb),V(-wb*.6,0,zb),V(-wa*.6,0,za),t,1);quad(P,V(wb,.4,zb),V(wa,.4,za),V(wa*.6,0,za),V(wb*.6,0,zb),t,1);quad(P,V(-wa*.6,0,za),V(-wb*.6,0,zb),V(wb*.6,0,zb),V(wa*.6,0,za),t.clone().multiplyScalar(.8),1);}
  box(bt('props','wood'),0,.25,-.3,1.1,.06,.3,TINT('#6a4a30'),1);box(bt('props','wood'),0,.25,.7,.9,.06,.3,TINT('#6a4a30'),1);[-1,1].forEach(s=>bar(bt('props','wood'),V(s*.5,.42,-.6),V(s*1.6,.1,.6),.06,.04,V(0,1,0),TINT('#c8a070'),1));}
function raft(x,z,y){frame(x,y==null?0:y,z,0);for(let k=0;k<6;k++)cyl(bt('props','log'),-1.4,.15,-1.1+k*.44,.22,.22,2.8,8,TINT('#a8805a',.1),2,'x',{B:bt('props','ring'),t:col('#ffffff')});box(bt('props','wood'),0,.36,0,2.6,.06,.2,TINT('#6a4a30'),1);}
function sign(text,x,y,z,op){op=op||{};/* a carved timber board with dark letters: its own small mesh (crisp text) */const w=op.w||2.4,h=op.h||.6,c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');
  g.fillStyle='#8a5e36';g.fillRect(0,0,c.width,c.height);for(let i=0;i<40;i++){g.strokeStyle='rgba(50,30,15,.25)';g.beginPath();const yy=Math.random()*c.height;g.moveTo(0,yy);g.lineTo(c.width,yy+Math.random()*6-3);g.stroke();}
  g.strokeStyle='#4a2e18';g.lineWidth=10;g.strokeRect(5,5,c.width-10,c.height-10);g.fillStyle='#2a1a0e';g.textAlign='center';g.textBaseline='middle';let fs=Math.min(c.height*.62,80);g.font='bold '+fs+'px Georgia,serif';while(String(text).indexOf('|')<0&&g.measureText(text).width>c.width*.88&&fs>10){fs-=2;g.font='bold '+fs+'px Georgia,serif';}
  {const ls=String(text).split('|');if(ls.length>1){let f2=Math.min(c.height*.36,60);g.font='bold '+f2+'px Georgia,serif';while(ls.some(l=>g.measureText(l).width>c.width*.88)&&f2>10){f2-=2;g.font='bold '+f2+'px Georgia,serif';}ls.forEach((l,i)=>g.fillText(l,c.width/2,c.height*(i+.5)/ls.length+2));}else g.fillText(text,c.width/2,c.height/2+2);}const t=new THREE.CanvasTexture(c);t.encoding=ENC();t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshToonMaterial({map:t,gradientMap:grad}));
  const p=V(x,y,z);if(op.local)p.applyMatrix4(XF);m.position.copy(p);const q=new THREE.Quaternion().setFromRotationMatrix(op.local?XF:new THREE.Matrix4().makeRotationY(op.rot||0));m.quaternion.copy(q);if(op.local)m.translateZ(.02);
  if(op.mirror)m.scale.x=-1;m.castShadow=true;signs.push(m);root.add(m);return m;}
function gateSign(text,x,z,rot){/* WELCOME TO|TIMBER TOWN: a timber frame with a board hanging from it (Paul's painting) */const y=HA(x,z);frame(x,y,z,rot||0);const W=bt('props','log'),t=TINT('#6a4a30',.05);
  [-1,1].forEach(s=>{box(W,s*1.5,0,0,.22,3.4,.22,t,1);const b=bt('props','wood');bar(b,V(s*1.5,2.6,0),V(s*1.1,3.15,0),.1,.1,V(0,0,1),t,1);});box(bt('props','wood'),0,3.3,0,3.7,.22,.26,t,1);
  [-1,1].forEach(s=>box(bt('props','paint'),s*.85,2.75,0,.04,.55,.04,col('#3a3a3a'),1));sign(text,0,2.3,.05,{w:2.2,h:.9,local:true});solids.push([x-1.7,z-.25,x-1.3,z+.25],[x+1.3,z-.25,x+1.7,z+.25]);}
function signpost(text,x,z,rot){const y=HA(x,z);frame(x,y,z,rot||0);const W=bt('props','wood'),t=TINT('#5e4430',.05);[-1,1].forEach(s=>box(W,s*1.05,0,0,.12,2.2,.12,t,1));sign(text,0,1.85,.08,{w:2.4,h:.6,local:true});solids.push([x-1.2,z-.2,x+1.2,z+.2]);}
/* a paved lane (setts and flagstones) laid on the ground along pts, kerb stones at its edges, and a low stone wall on any side where the
   ground falls away (Conques lanes). o: {w, wall:true|false, step:.6} */
function lane(pts,op){op=op||{};frame(0,0,0,0);const w=op.w||2,hw=w/2,stp=op.step||.6,B=bt('walls','cobble'),S=bt('walls','stone'),Wl=bt('walls','stone'),kt=TINT('#b8ae9a',.04),pt=TINT('#ffffff',.03),wt=TINT('#d6c8a6',.06);
  const P=[];for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/stp));for(let k=0;k<n;k++)P.push([ax+(bx-ax)*k/n,az+(bz-az)*k/n]);}P.push(pts[pts.length-1].slice());
  let v=0,prev=null;const rows=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1,nx=-dz/L,nz=dx/L;
    if(prev)v+=Math.hypot(p[0]-prev[0],p[1]-prev[1]);prev=p;const L0=[p[0]+nx*hw,p[1]+nz*hw],R0=[p[0]-nx*hw,p[1]-nz*hw];
    const yl=HA(L0[0],L0[1])+.05,yr=HA(R0[0],R0[1])+.05,yc=HA(p[0],p[1])+.05;const lo=(x,z)=>HA(x,z);
    return{L:V(L0[0],Math.max(yl,yc-.15),L0[1]),R:V(R0[0],Math.max(yr,yc-.15),R0[1]),v,nx,nz,p,dropL:yc-lo(p[0]+nx*(hw+1.2),p[1]+nz*(hw+1.2)),dropR:yc-lo(p[0]-nx*(hw+1.2),p[1]-nz*(hw+1.2)),yc};});
  for(let i=0;i<rows.length-1;i++){const a=rows[i],b=rows[i+1];quad(B,a.R,a.L,b.L,b.R,pt,1,[0,a.v/2,w/2,b.v/2]);
    [[a.L,b.L,1],[a.R,b.R,-1]].forEach(([p0,p1,sg])=>{const n=V(a.nx*sg,0,a.nz*sg);bar(S,p0.clone().add(V(0,-.04,0)),p1.clone().add(V(0,-.04,0)),.22,.09,V(0,1,0),kt,1);});
    if(op.wall!==false)[['dropL',a.L,b.L,1],['dropR',a.R,b.R,-1]].forEach(([k,p0,p1,sg])=>{if(Math.min(a[k],b[k])<(op.drop||.55))return;const o=V(a.nx*sg*.22,0,a.nz*sg*.22),h=V(0,.62,0);
      const q0=p0.clone().add(o),q1=p1.clone().add(o),dn=V(0,-.9,0);quad(Wl,q0.clone().add(dn),q1.clone().add(dn),q1.clone().add(h),q0.clone().add(h),wt,1.4);
      const q2=q0.clone().add(o),q3=q1.clone().add(o);quad(Wl,q2.clone().add(h),q3.clone().add(h),q3.clone().add(dn),q2.clone().add(dn),wt,1.4);quad(Wl,q0.clone().add(h),q1.clone().add(h),q3.clone().add(h),q2.clone().add(h),wt.clone().multiplyScalar(.92),1.4);
      if(op.block!==false){const m=q0.clone().add(q1).multiplyScalar(.5);solids.push([m.x-.3,m.z-.3,m.x+.3,m.z+.3]);}});}
  /* op.walk: walkers follow the paving itself (a wide lane on a slope tilts above the ground; Paul, 20 Dec 2026: Kip sank in Timber Town's square) */
  if(op.walk){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;rows.forEach(r=>{[r.L,r.R].forEach(q=>{x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);z0=Math.min(z0,q.z);z1=Math.max(z1,q.z);});});
    walks.push((X,Z)=>{if(X<x0||X>x1||Z<z0||Z>z1)return null;let best=null,bd=1e9;
      for(let i=0;i<rows.length-1;i++){const a=rows[i],b=rows[i+1],ax=a.p[0],az=a.p[1],dx=b.p[0]-ax,dz=b.p[1]-az,L2=dx*dx+dz*dz||1;let t=((X-ax)*dx+(Z-az)*dz)/L2;if(t<-.05||t>1.05)continue;t=Math.max(0,Math.min(1,t));
        const cx=ax+dx*t,cz=az+dz*t,o=(X-cx)*a.nx+(Z-cz)*a.nz;if(Math.abs(o)>hw)continue;const d=Math.abs(o);if(d>=bd)continue;bd=d;
        const u=(o+hw)/w,ya=a.R.y+(a.L.y-a.R.y)*u,yb=b.R.y+(b.L.y-b.R.y)*u;best=ya+(yb-ya)*t-.03;}
      return best;});}
}
/* an arched opening (belfry pair, arcades): dark recess with a round head and stone voussoirs; face 'f'|'k'|'r'|'l' */
function arched(L,x,y,z,w,h,face,stoneC){const nrm={f:V(0,0,1),k:V(0,0,-1),r:V(1,0,0),l:V(-1,0,0)}[face],al={f:V(1,0,0),k:V(-1,0,0),r:V(0,0,-1),l:V(0,0,1)}[face];const c=V(x,y,z).addScaledVector(nrm,.03),hw=al.clone().multiplyScalar(w/2);
  const D=bt(L,'paint'),dk=col('#1e1a16');quad(D,c.clone().sub(hw),c.clone().add(hw),c.clone().add(hw).add(V(0,h,0)),c.clone().sub(hw).add(V(0,h,0)),dk,1);
  const top=c.clone().add(V(0,h,0)),n=Q>0?8:5;for(let k=0;k<n;k++){const a0=k/n*Math.PI,a1=(k+1)/n*Math.PI,i=D.v;vert(D,top,nrm,0,0,dk);vert(D,top.clone().addScaledVector(al,Math.cos(a0)*w/2).add(V(0,Math.sin(a0)*w/2,0)),nrm,0,0,dk);vert(D,top.clone().addScaledVector(al,Math.cos(a1)*w/2).add(V(0,Math.sin(a1)*w/2,0)),nrm,0,0,dk);D.i.push(i,i+1,i+2);
    bar(bt(L,'stone'),top.clone().addScaledVector(al,Math.cos(a0)*(w/2+.1)).add(V(0,Math.sin(a0)*(w/2+.1),0)),top.clone().addScaledVector(al,Math.cos(a1)*(w/2+.1)).add(V(0,Math.sin(a1)*(w/2+.1),0)),.2,.08,nrm,TINT(stoneC||'#d8c49c',.05),1);}}
/* ---------------- smoke ---------------- */
let SM=null;function buildSmoke(){if(!smokes.length||Q===0&&smokes.length>30)return;const per=Q>1?7:Q>0?5:3,N=smokes.length*per;const g=new THREE.PlaneGeometry(1,1);const ig=new THREE.InstancedBufferGeometry();ig.index=g.index;ig.attributes.position=g.attributes.position;ig.attributes.uv=g.attributes.uv;
  const A=new Float32Array(N),O=new Float32Array(N*3);ig.setAttribute('aA',new THREE.InstancedBufferAttribute(A,1));ig.setAttribute('aO',new THREE.InstancedBufferAttribute(O,3));ig.instanceCount=N;
  const mat=new THREE.ShaderMaterial({uniforms:{map:{value:TX.puff},uCol:{value:new THREE.Color(1,1,1)}},transparent:true,depthWrite:false,
    vertexShader:'attribute float aA;attribute vec3 aO;varying vec2 vUv;varying float vA;void main(){vUv=uv;vA=fract(aA);float s=.35+vA*1.5;vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);vec3 u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec4 wp=modelMatrix*vec4(aO,1.);wp.xyz+=r*position.x*s+u*position.y*s;gl_Position=projectionMatrix*viewMatrix*wp;}',
    fragmentShader:'uniform sampler2D map;uniform vec3 uCol;varying vec2 vUv;varying float vA;void main(){vec4 t=texture2D(map,vUv);float a=t.a*.42*smoothstep(0.,.12,vA)*(1.-vA);gl_FragColor=vec4(uCol,a);if(a<.01)discard;}'});
  const m=new THREE.Mesh(ig,mat);m.frustumCulled=false;m.name='tk_smoke';m.renderOrder=4;root.add(m);SM={m,A,O,per,ph:smokes.map(()=>Math.random())};}
function tickSmoke(dt,wind,t){if(!SM)return;const {A,O,per}=SM;smokes.forEach((s,i)=>{for(let k=0;k<per;k++){const j=i*per+k,a=(t*.16+k/per+SM.ph[i])%1;A[j]=a;O[j*3]=s[0]+a*a*2.2*(.4+wind)+Math.sin(t*.7+k)*.1;O[j*3+1]=s[1]+a*3.6;O[j*3+2]=s[2]-a*a*.6;}});
  SM.m.geometry.attributes.aA.needsUpdate=true;SM.m.geometry.attributes.aO.needsUpdate=true;}
/* ---------------- finish, tick, layers ---------------- */
const LAYERS={walls:true,beams:true,roofs:true,windows:true,lanterns:true,smoke:true,flowers:true,props:true},MESH={};
function finish(){for(const k in BT){const [layer,m]=k.split('|');const B=BT[k];if(!B.v)continue;const mesh=meshOf(B,MAT[m]);mesh.name='tk_'+layer+'_'+m;if(m==='pool'||m==='glow'){mesh.castShadow=false;mesh.receiveShadow=false;}if(m==='pool')mesh.renderOrder=2;
    (MESH[layer]=MESH[layer]||[]).push(mesh);root.add(mesh);delete BT[k];}
  buildSmoke();root.traverse(o=>{if(o.isMesh)o.matrixAutoUpdate=o.parent!==root||!!spin.find(s=>s.o===o)||signs.includes(o)?true:false;if(o.isMesh&&o.matrixAutoUpdate===false)o.updateMatrix();});return root;}
let T=0;function tick(dt,op){op=op||{};T+=dt;const dk=Math.max(0,Math.min(1,op.dark||0));MAT.win.emissiveIntensity=dk*1.25;MAT.glow.color.setRGB(.55+dk*.5,.42+dk*.4,.28+dk*.2);MAT.pool.opacity=dk*.55;
  for(const s of spin){s.o.rotation[s.ax]+=s.v*dt;}if(LAYERS.smoke)tickSmoke(dt,op.wind==null?.4:op.wind,T);if(SM)SM.m.material.uniforms.uCol.value.setRGB(.95-dk*.55,.95-dk*.55,.97-dk*.5);}
function setLayer(n,on){LAYERS[n]=!!on;(MESH[n]||[]).forEach(m=>m.visible=!!on);if(n==='smoke'&&SM)SM.m.visible=!!on;if(n==='props'){spin.forEach(s=>s.o.visible=!!on);signs.forEach(s=>s.visible=!!on);}}
return{root,gateSign,lane,arched,house,cabin,hall,mill,trestle,viaduct,arch,wall,steps,logs,lantern,fence,well,stall,bench,barrel,crate,cart,boat,raft,sign,signpost,finish,tick,setLayer,layers:Object.keys(LAYERS),
  solids,walks,smokes,lamps,named,walkAt:(x,z)=>{let b=null;for(const f of walks){const y=f(x,z);if(y!=null&&(b==null||y>b))b=y;}return b;},
  blocked:(x,z)=>solids.some(s=>x>s[0]&&x<s[2]&&z>s[1]&&z<s[3]),mats:MAT};}
window.TIMBERKIT={create};})();
