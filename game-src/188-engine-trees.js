// ---------- Tree Engine (Paul Perth Library, lib/engines/trees/trees.js), embedded for the engine-built maps. Re-embed after engine changes (tools/engines-embed.py). ----------
/* Tree Engine (Paul Perth Library, lib/engines/trees/trees.js) · Paul, 29 Nov 2026: 'ทำไมถึงวาดต้นไม้ให้สวย มีมิติสมจริงแบบใน tree lab ไม่ได้'
   The Tree Lab's own trees (claude.ai artifact "Quokka Cafe Tree Lab"), code taken from it as is: real 3D trunks and limbs, crowns of
   painted leaf-clump cards placed along the boughs and round the branch tips, normals pushed out from the crown so it shades as one soft
   ball (both card sides lit like the front), wind sway per vertex, painted bark. Species from the lab: pine (tiered boughs), pep
   (peppermint), gum, bush, bottle; plus Rottnest's own built the same way: islandpine (dense dark column) and teatree (low, wide).
   TreeEngine.create({gammaOut}) -> {plant(kind,x,y,z,seed,scale), build() -> THREE.Group (one leaf mesh + one bark mesh per species),
   update(time), kinds}. Units: the lab's (a quokka about 1.5 tall); scale fits them to a host. gammaOut: the host renders with no sRGB step. */
(function(){'use strict';
/* see-through trees (Paul, 15 Dec 2026: 'ถ้าต้นไม้บัง kip ให้ปรับเป็นโปร่งแสงทั้งต้น'): every vertex knows its tree (aTC = crown centre, aTR = crown radius + half height);
   a tree whose crown stands between the walker and the camera is drawn as a screen-door dither (about 80% holes at its centre line), the whole tree together,
   crown + trunk + boughs. The shadow stays. TreeEngine.setSee(walkerWorldPos, cameraWorldPos, on) is shared by every engine instance; off by default. */
const SEE={uA:{value:new THREE.Vector3()},uB:{value:new THREE.Vector3()},uOn:{value:0},uMin:{value:.2}};
/* tree LOD (Paul, 20 Dec 2026, WO-8 step 4, Look Lab ?treelod): far trees draw fewer leaf cards. Every card has a random aK in 0..1; a card whose tree stands
   farther than uL.x from the camera is dropped (pushed off screen) when aK is below the share that grows to uL.z at distance uL.y. uL.z 0 = off (default).
   The shadow pass uses uS (its own start, end, share). Trunks and boughs are never dropped. TreeEngine.setLod(on). */
const LODU={uCam:{value:new THREE.Vector3()},uL:{value:new THREE.Vector3(35,85,0)},uS:{value:new THREE.Vector3(28,60,0)}};
const LODV='attribute float aK;uniform vec3 uL;uniform vec3 uS;uniform vec3 uCam;';
const LODC=(u)=>'{vec3 tq=(modelMatrix*vec4(transformed,1.)).xyz;float dd=distance(tq,uCam);float fr=smoothstep('+u+'.x,'+u+'.y,dd)*'+u+'.z;if(aK<fr)gl_Position=vec4(2.,2.,2.,1.);}';
function seeify(mat,key){const prev=mat.onBeforeCompile;const pk=mat.customProgramCacheKey;
  mat.onBeforeCompile=function(s){if(prev)prev.call(this,s);Object.assign(s.uniforms,SEE);if(key==='L')Object.assign(s.uniforms,LODU);
    s.vertexShader=(key==='L'?LODV:'')+'attribute vec3 aTC;attribute vec2 aTR;uniform vec3 uA;uniform vec3 uB;uniform float uOn;uniform float uMin;varying float vSee;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+
      'vSee=1.;if(uOn>.5){float sc=length(modelMatrix[0].xyz);vec3 ab=uB-uA;float L2=max(dot(ab,ab),1e-4);float dm=1e9;'+
      'for(int k=-1;k<=1;k++){vec3 q=(modelMatrix*vec4(aTC+vec3(0.,aTR.y*float(k)*.7,0.),1.)).xyz;float t=clamp(dot(q-uA,ab)/L2,0.,1.);dm=min(dm,length(q-(uA+ab*t)));}'+
      'float R=aTR.x*sc;vSee=mix(uMin,1.,smoothstep(R*.5,R*1.05,dm));}'+(key==='L'?LODC('uL'):''));
    s.fragmentShader='varying float vSee;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+
      'if(vSee<.999){vec2 bp=mod(floor(gl_FragCoord.xy),4.);float bi=mod(bp.x*4.+bp.y*9.+floor(bp.y*.5)*5.,16.);float th=(bi+.5)/16.;if(vSee<th)discard;}');};
  mat.customProgramCacheKey=()=>(pk?pk.call(mat):'')+'see'+key;return mat;}
function create(o){o=o||{};const GAMMA=!!o.gammaOut,ENC=()=>GAMMA?THREE.LinearEncoding:THREE.sRGBEncoding,hex=c=>new THREE.Color(c);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),UP=V(0,1,0);
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function randUnit(r){const u=r()*2-1,a=r()*6.2832,s=Math.sqrt(1-u*u);return V(s*Math.cos(a),u,s*Math.sin(a));}
/* where the tree being planted stands and how big it is: every vertex goes base + (p - base) * scale */
let BX=0,BY=0,BZ=0,SC=1;const XF=P=>{P.x=BX+(P.x-BX)*SC;P.y=BY+P.y*SC;P.z=BZ+(P.z-BZ)*SC;return P;};
const INFO=[];const DENS=Math.max(.2,Math.min(1,o.density||1)),GROW=1/Math.sqrt(DENS);let CK=0,KC=.3;
const U={time:{value:0},wind:{value:o.wind==null?1:o.wind}};
/* ---------- shared wind + foliage shading ---------- */
function windify(mat,foliage){
  mat.onBeforeCompile=s=>{
    s.uniforms.uTime=U.time;s.uniforms.uWind=U.wind;
    s.vertexShader='uniform float uTime;\nuniform float uWind;\nattribute float aW;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 wpp=(modelMatrix*vec4(position,1.0)).xyz;
      #ifdef USE_INSTANCING
        wpp+=instanceMatrix[3].xyz;
      #endif
      float ph=wpp.x*0.31+wpp.z*0.23;
      float sw=aW*uWind;
      transformed.x+=(sin(uTime*1.5+ph)*0.10+sin(uTime*3.7+ph*2.3)*0.03)*sw;
      transformed.z+=cos(uTime*1.2+ph*1.3)*0.07*sw;
      transformed.y+=sin(uTime*2.9+ph*1.7)*0.02*sw;`);
    if(foliage) s.vertexShader=s.vertexShader.replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\n#ifdef DOUBLE_SIDED\nvLightBack=vLightFront;vIndirectBack=vIndirectFront;\n#endif');
  };
  mat.customProgramCacheKey=()=>'wind'+(foliage?'F':'');
  return mat;
}

/* ---------- geometry batcher: leaf cards + limbs merged per species ---------- */
class Batch{
  constructor(){this.p=[];this.n=[];this.u=[];this.w=[];this.i=[];this.tc=[];this.tr=[];this.k=[];}
  get v(){return this.p.length/3;}
  card(c,face,upH,w,h,roll,cell,nc,sway,nUp){
    if(DENS<1){CK+=.6180339;if(CK%1>DENS)return;}/* o.density: keep this share of leaf cards (phones); the kept ones grow so the crown stays full */w*=GROW;h*=GROW;
    nUp=nUp==null?0.12:nUp;
    const z=face.clone().normalize();let x=new THREE.Vector3().crossVectors(upH,z);
    if(x.lengthSq()<1e-5)x.crossVectors(V(1,0,0),z);x.normalize();
    const y=new THREE.Vector3().crossVectors(z,x);
    const cr=Math.cos(roll),sr=Math.sin(roll);
    const X=x.clone().multiplyScalar(cr).addScaledVector(y,sr),Y=y.clone().multiplyScalar(cr).addScaledVector(x,-sr);
    KC=(KC+.7548776662)%1;const u0=(cell%2)*.5,v0=(cell>>1)*.5,b=this.v;
    for(const q of [[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]]){
      const P=c.clone().addScaledVector(X,q[0]*w/2).addScaledVector(Y,q[1]*h/2);
      const N=P.clone().sub(nc).normalize();N.y+=nUp;N.normalize();this.n.push(N.x,N.y,N.z);
      XF(P);this.p.push(P.x,P.y,P.z);this.k.push(KC);
      this.u.push(u0+q[2]*.5,v0+q[3]*.5);this.w.push(sway*(0.6+0.4*q[1]));
    }
    this.i.push(b,b+1,b+2,b,b+2,b+3);
  }
  geo(g,sway){
    const P=g.attributes.position,N=g.attributes.normal,UV=g.attributes.uv,b=this.v;
    for(let k=0;k<P.count;k++){const Q=XF(V(P.getX(k),P.getY(k),P.getZ(k)));this.p.push(Q.x,Q.y,Q.z);this.n.push(N.getX(k),N.getY(k),N.getZ(k));this.u.push(UV?UV.getX(k):0,UV?UV.getY(k):0);this.w.push(sway||0);this.k.push(2);}
    const I=g.index;if(I)for(let k=0;k<I.count;k++)this.i.push(b+I.getX(k));else for(let k=0;k<P.count;k++)this.i.push(b+k);
  }
  build(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));
    g.setAttribute('aW',new THREE.Float32BufferAttribute(this.w,1));
    while(this.tc.length<this.p.length)this.tc.push(0);while(this.tr.length<this.p.length/3*2)this.tr.push(1,1);
    while(this.k.length<this.p.length/3)this.k.push(2);g.setAttribute('aK',new THREE.Float32BufferAttribute(this.k,1));g.setAttribute('aTC',new THREE.Float32BufferAttribute(this.tc,3));g.setAttribute('aTR',new THREE.Float32BufferAttribute(this.tr,2));
    g.setIndex(this.i);g.computeBoundingSphere();return g;
  }
}
function limb(B,a,b,r1,r2,seg){
  const d=new THREE.Vector3().subVectors(b,a),L=d.length();
  const g=new THREE.CylinderGeometry(r2,r1,L*1.04,seg||7,1,true);g.translate(0,L/2,0);
  g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,d.normalize())));g.translate(a.x,a.y,a.z);
  B.geo(g,0);g.dispose();
}

/* ---------- painted textures ---------- */
function canvasTex(cv,pixel,rep){
  const t=new THREE.CanvasTexture(cv);t.encoding=ENC();
  if(pixel){t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;}
  else{t.anisotropy=4;}
  if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;}
  return t;
}
function leafShape(g,x,y,len,wid,ang,col,vein){
  g.save();g.translate(x,y);g.rotate(ang);g.beginPath();g.moveTo(0,-len/2);
  g.quadraticCurveTo(wid,0,0,len/2);g.quadraticCurveTo(-wid,0,0,-len/2);g.fillStyle=col;g.fill();
  if(vein){g.strokeStyle=vein;g.lineWidth=1;g.beginPath();g.moveTo(0,-len/2+2);g.lineTo(0,len/2-3);g.stroke();}
  g.restore();
}
const PAL={
  pep:['#24482c','#2f5c35','#3f7a40','#5c9a4c','#86b860','#b2d27c'],
  gum:['#33503f','#46684f','#5f8566','#7fa283','#a5bf9c','#c9d8b4'],
  pine:['#173828','#1f4a33','#2c6040','#3f7a4c','#5f9a5c','#86b86c'],
  bush:['#35502f','#4a6a3c','#61834a','#7f9e64','#a3b989','#c6d4ae'],
  bottle:['#26472c','#335c37','#447442','#5f8f4f','#80ad62','#a6c67a']
};
function drawCell(g,kind,ox,oy,r){
  const pal=PAL[kind],C=128;
  g.save();g.beginPath();g.rect(ox,oy,C,C);g.clip();g.translate(ox,oy);
  const pick=(t)=>{let k=Math.floor(t*pal.length+(r()-.5)*2.2);return pal[Math.max(0,Math.min(pal.length-1,k))];};
  if(NATIVE[kind]){NATIVE[kind](g,r,pick,(ox>0?1:0)+(oy>0?0:2));}
  else if(kind==='palm'){/* a frond segment: a rib up the middle, long narrow leaflets out both sides, drooping at their tips */
    g.strokeStyle='#6a5a32';g.lineWidth=3;g.beginPath();g.moveTo(64,128);g.lineTo(64,0);g.stroke();
    for(let k=0;k<26;k++){const y=124-k*4.8;for(const sg of[-1,1]){const len=34+r()*12,a=sg*(1.05+r()*.2)-Math.PI/2;g.strokeStyle=pick(.25+r()*.6);g.lineWidth=3.2;g.beginPath();g.moveTo(64,y);
      g.quadraticCurveTo(64+Math.cos(a)*len*.6,y+Math.sin(a)*len*.6-4,64+Math.cos(a)*len,y+Math.sin(a)*len+8);g.stroke();}}
  } else if(kind==='pine'||kind==='islandpine'||kind==='norfolk'||kind==='fir'){
    // a flat bough: stem from the bottom up the middle, needle sprays out both sides
    const stems=[[64,124,64+(r()-.5)*10,6,3]];
    for(let s=0;s<4;s++){const t=.25+s*.17,sx=64,sy=124-t*118,side=s%2?1:-1;stems.push([sx,sy,sx+side*(26+r()*10),sy-18-r()*10,1.6]);}
    for(const st of stems){
      const [x0,y0,x1,y1,w]=st;g.strokeStyle='#4a3a26';g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
      const n=w>2?46:20,dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),a0=Math.atan2(dy,dx);
      for(let k=0;k<n;k++){const t=k/n,x=x0+dx*t,y=y0+dy*t,len=(w>2?16:10)*(1-t*.45)+r()*3;
        for(const sg of[-1,1]){const a=a0+sg*(0.75+r()*.3);g.strokeStyle=pick(1-y/C*.8+t*.25);g.lineWidth=1.6;
          g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*len,y+Math.sin(a)*len);g.stroke();}}
    }
  } else {
    const n={pep:170,gum:110,bush:190,bottle:140,teatree:200,fig:120,wattle:180,saltbush:240}[kind];const L=[];
    for(let i=0;i<n;i++){let x,y;
      if(kind==='pep'){const sx=14+r()*100,t=r();x=sx+Math.sin(t*3+sx)*5;y=8+r()*22+t*92;}
      else{const a=r()*6.2832,rr=Math.sqrt(r())*(kind==='gum'?50:48);x=64+Math.cos(a)*rr;y=64+Math.sin(a)*rr*.92;}
      L.push([x,y]);}
    L.sort((a,b)=>b[1]-a[1]);
    for(const [x,y] of L){
      const t=1-y/C;let len,wid,ang;
      if(kind==='pep'){len=15+r()*7;wid=4.6;ang=(r()-.5)*.7;}
      else if(kind==='gum'){len=22+r()*9;wid=4.2;ang=Math.PI*.15+(r()-.5)*1.6;}
      else if(kind==='bush'){len=7+r()*4;wid=4.2;ang=r()*6.28;}
      else if(kind==='teatree'){len=9+r()*4;wid=2.6;ang=r()*6.28;}
      else if(kind==='fig'){len=17+r()*6;wid=7.5;ang=r()*6.28;}
      else if(kind==='wattle'){len=13+r()*5;wid=1.8;ang=(r()-.5)*2.2;}
      else if(kind==='saltbush'){len=6+r()*3;wid=3.6;ang=r()*6.28;}
      else{len=11+r()*5;wid=2.6;ang=(r()-.5)*2;}
      const col=pick(t*.78);leafShape(g,x,y,len,wid,ang,col,r()<.35?pick(t+.3):null);
    }
    if(kind==='wattle'){ // golden pom-pom flower balls
      for(let b=0;b<70;b++){const x=10+r()*108,y=8+r()*100,rad=3+r()*2.4;g.fillStyle=r()<.5?'#f2c814':'#ffd83a';g.beginPath();g.arc(x,y,rad,0,6.28);g.fill();g.fillStyle='rgba(255,248,170,.8)';g.beginPath();g.arc(x-1,y-1,rad*.45,0,6.28);g.fill();}}
    if(kind==='bottle'){ // red brushes
      for(let b=0;b<4;b++){const bx=24+r()*80,by=20+r()*60,a=(r()-.5)*.6;
        for(let k=0;k<70;k++){const t=r(),x=bx+Math.sin(a)*t*26+(r()-.5)*9,y=by+t*26*Math.cos(a)+(r()-.5)*4;
          g.strokeStyle=r()<.18?'#f3d36a':(r()<.5?'#c8283a':'#e0434f');g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*7,y+(r()-.5)*3);g.stroke();}}
    }
  }
  // soft top-light: darker toward the bottom of each clump
  g.globalCompositeOperation='source-atop';
  const gr=g.createLinearGradient(0,0,0,C);gr.addColorStop(0,'rgba(255,248,210,.10)');gr.addColorStop(1,'rgba(6,20,12,.45)');
  g.fillStyle=gr;g.fillRect(0,0,C,C);g.globalCompositeOperation='source-over';
  g.restore();
}
PAL.fig=['#1c3a22','#24482a','#2f5a33','#3c6e3d','#538a4c','#74a862'];PAL.norfolk=['#123022','#183c2a','#214c34','#2c5e40','#3d744e','#56905e'];PAL.palm=['#3a5a2a','#4a6e32','#5c823a','#719646','#8aaa56','#a8c06c'];PAL.wattle=['#4a5a3a','#5a6c44','#6c7e50','#80925c','#97a86c','#b0bc80'];PAL.saltbush=['#8a9a90','#9caba2','#aebcb2','#c0ccc2','#d0dad0','#e0e8e0'];
PAL.fir=['#0f2a22','#14362a','#1b4433','#24543e','#33684c','#4a805c'];PAL.islandpine=['#14301f','#1b3d27','#244d31','#2f5e3a','#3f7246','#558a55'];PAL.teatree=['#2f3f2b','#3b4d34','#4a5e40','#5c704e','#73865f','#8e9e76'];
/* local natives (Paul, 20 Dec 2026: 'เพิ่มต้นไม้ท้องถิ่น gumnut, maple, willow, jacaranda, ปาล์ม ดอกไม้ท้องถิ่น ~10 สายพันธุ์'):
   gumnut (marri), maple, willow, jacaranda, banksia, grasstree, fanpalm, coconut + kangaroopaw, grevillea, paperdaisy. Each has its own painted leaf atlas
   (4 cells of 128 px) drawn by NATIVE[kind](g,r,pick,cell) and its own builder further down. */
PAL.gumnut=['#243c24','#2f4c2c','#3d6038','#507a46','#6c9658','#8cb070'];
PAL.maple=['#7a1f18','#a92d1c','#cc4a22','#e2742c','#eca23a','#f2c75a'];
PAL.willow=['#4c6a2c','#5f7e34','#76943e','#8fac4e','#a9c262','#c4d680'];
PAL.jacaranda=['#5c3c94','#7b52b8','#9a70d0','#b48ee0','#cfb0f0','#e6d4fa'];
PAL.banksia=['#22382a','#2e4a34','#3c5e40','#527654','#718e6a','#9aae86'];
PAL.grasstree=['#4a5a22','#5e7030','#788a3c','#95a04c','#b3b462','#cfc87a'];
PAL.fanpalm=['#2e5a2a','#3c6c32','#4e8040','#639650','#7eac62','#9cc280'];
PAL.coconut=['#3e6a2a','#4e7e32','#629440','#7aa850','#98c064','#b9d680'];
PAL.kangaroopaw=['#3c6a2e','#4c7e38','#5e9244','#74a656','#90bc6c','#aed28a'];
PAL.grevillea=['#2c4a2c','#385c36','#477044','#5b8654','#78a068','#98ba84'];
PAL.paperdaisy=['#6e8a6a','#809a7a','#94ac8e','#a8bea2','#bccfb6','#d0dfcb'];
const NATIVE={};
function dot(g,x,y,rx,ry,col,rot){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,rot||0,0,6.2832);g.fill();}
function serrLeaf(g,x,y,len,wid,ang,col){g.save();g.translate(x,y);g.rotate(ang);g.fillStyle=col;g.beginPath();g.moveTo(0,-len/2);
  const n=6;for(let i=1;i<=n;i++){const t=i/n,yy=-len/2+len*t,w=wid*Math.sin(t*3.14);g.lineTo(w,yy-len/n*.45);g.lineTo(w*.45,yy);}
  for(let i=n;i>=1;i--){const t=i/n,yy=-len/2+len*t,w=wid*Math.sin(t*3.14);g.lineTo(-w*.45,yy);g.lineTo(-w,yy-len/n*.45);}g.closePath();g.fill();g.restore();}
function lobed(g,x,y,s,ang,col,dark){g.save();g.translate(x,y);g.rotate(ang);g.fillStyle=col;g.beginPath();
  for(let i=0;i<10;i++){const a=i/10*6.2832-1.5708,rr=(i%2?.46:1)*s;g[i?'lineTo':'moveTo'](Math.cos(a)*rr,Math.sin(a)*rr);}g.closePath();g.fill();
  g.strokeStyle=dark;g.lineWidth=.8;for(let i=0;i<5;i++){const a=i/5*6.2832-1.5708;g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a)*s*.8,Math.sin(a)*s*.8);g.stroke();}g.restore();}
function fan(g,col,tip,dead,r){g.save();for(let i=0;i<23;i++){const a=-1.35+i/22*2.7,len=96+Math.cos(a*1.2)*6,x1=64+Math.sin(a)*len,y1=124-Math.cos(a)*len;
    g.strokeStyle=i%2?col[0]:col[1];g.lineWidth=7.5;g.lineCap='round';g.beginPath();g.moveTo(64,124);g.quadraticCurveTo(64+Math.sin(a)*len*.55,124-Math.cos(a)*len*.6,x1,y1+(dead?10:6)*Math.abs(a));g.stroke();
    g.strokeStyle=tip;g.lineWidth=1.2;g.beginPath();g.moveTo(64,124);g.lineTo(x1*.5+32,(124+y1)/2);g.stroke();}g.restore();}
function paw(g,col,col2,r){g.save();g.strokeStyle='#4f8a36';g.lineWidth=5;g.beginPath();g.moveTo(64,124);g.lineTo(64,70);g.stroke();
  for(let i=0;i<6;i++){const a=-1.1+i*.44,x=64+Math.sin(a)*34,y=22+Math.abs(a)*14;
    const gr=g.createLinearGradient(64,80,x,y);gr.addColorStop(0,col2);gr.addColorStop(.45,col2);gr.addColorStop(.55,col);gr.addColorStop(1,col);
    g.strokeStyle=gr;g.lineWidth=11;g.lineCap='round';g.beginPath();g.moveTo(64,76);g.quadraticCurveTo(64+Math.sin(a)*14,52,x,y);g.stroke();
    for(let k=0;k<26;k++){const t=r(),px=64+(x-64)*t+(r()-.5)*11,py=76+(y-76)*t+(r()-.5)*8;g.strokeStyle=r()<.5?col:'rgba(255,255,255,.35)';g.lineWidth=1;g.beginPath();g.moveTo(px,py);g.lineTo(px+(r()-.5)*5,py-r()*4);g.stroke();}}g.restore();}
function daisy(g,x,y,s,col,mid,r){for(let i=0;i<11;i++){const a=i/11*6.2832;dot(g,x+Math.cos(a)*s*.62,y+Math.sin(a)*s*.62,s*.48,s*.2,col,a);}dot(g,x,y,s*.3,s*.3,mid);}
NATIVE.gumnut=(g,r,pick,ci)=>{
  for(let i=0;i<150;i++){const x=10+r()*108,y=6+r()*116;leafShape(g,x,y,22+r()*10,4.6,Math.PI*.15+(r()-.5)*1.7,pick(1-y/128*.8),r()<.3?pick(.9):null);}
  if(ci>=2)for(let b=0;b<(ci===2?9:3);b++){const x=16+r()*96,y=14+r()*90;for(let k=0;k<26;k++){const a=r()*6.28,l=4+r()*9;g.strokeStyle=r()<.5?'#f6efd2':'#fff8e0';g.lineWidth=1.1;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke();}dot(g,x,y,3,3,'#e8d89a');}
  if(ci>=2)for(let b=0;b<(ci===3?12:3);b++){const x=14+r()*100,y=14+r()*100;dot(g,x,y,5.2,6.4,'#6e4426');dot(g,x,y-5,4.4,2.2,'#9a7650');dot(g,x-1.5,y+1,1.6,2.4,'rgba(255,220,170,.5)');}
};
NATIVE.maple=(g,r,pick)=>{const lights=[0,1,2,3,4,5];
  for(let i=0;i<70;i++){const x=12+r()*104,y=10+r()*108,s=11+r()*7;lobed(g,x,y,s,r()*6.28,pick(.15+r()*.85),'rgba(60,10,6,.55)');}};
NATIVE.willow=(g,r,pick)=>{
  for(let i=0;i<120;i++){const x=6+r()*116,y=r()*128,len=34+r()*40;leafShape(g,x,y,len,1.7+r()*.8,(r()-.5)*.28,pick(.15+r()*.8),null);}
  g.strokeStyle='rgba(70,60,30,.7)';g.lineWidth=1.2;for(let i=0;i<10;i++){const x=8+i*12+r()*4;g.beginPath();g.moveTo(x,0);g.lineTo(x+(r()-.5)*6,128);g.stroke();}};
NATIVE.jacaranda=(g,r,pick,ci)=>{
  const fern=(x,y,s,ang)=>{g.save();g.translate(x,y);g.rotate(ang);g.strokeStyle='#3d6a34';g.lineWidth=1.2;g.beginPath();g.moveTo(0,0);g.lineTo(0,-s);g.stroke();
    for(let k=1;k<9;k++){const yy=-s*k/9,l=s*.28*(1-k/12);for(const sg of[-1,1]){g.fillStyle=k%2?'#4c8040':'#5c9250';g.beginPath();g.ellipse(sg*l*.5,yy,l*.5,1.8,sg*.5,0,6.28);g.fill();}}g.restore();};
  if(ci===3){for(let i=0;i<26;i++)fern(8+r()*112,120-r()*50,40+r()*30,(r()-.5)*1.6);for(let i=0;i<30;i++)dot(g,10+r()*108,10+r()*108,2.6,3.8,pick(.2+r()*.5),r()*3);return;}
  for(let i=0;i<8;i++)fern(8+r()*112,125-r()*40,34+r()*26,(r()-.5)*1.6);
  for(let i=0;i<(ci===2?200:150);i++){const x=8+r()*112,y=8+r()*112,c=pick(.1+r()*.8);dot(g,x,y,3+r()*1.6,4.4+r()*2,c,r()*3.14);if(r()<.3)dot(g,x-1,y-1,1.4,2,'rgba(255,255,255,.35)',0);}};
NATIVE.banksia=(g,r,pick,ci)=>{
  for(let i=0;i<70;i++){const x=10+r()*108,y=8+r()*112;serrLeaf(g,x,y,24+r()*10,6.4,Math.PI*.15+(r()-.5)*1.8,pick(.1+r()*.6));}
  if(ci>=2)for(let b=0;b<(ci===2?3:2);b++){const x=26+r()*76,y=34+r()*60;g.fillStyle=ci===2?'#d6b52e':'#b88a24';g.beginPath();g.ellipse(x,y,9,21,(r()-.5)*.3,0,6.28);g.fill();
    for(let k=0;k<54;k++){const a=r()*6.28,rr=Math.sqrt(r());dot(g,x+Math.cos(a)*rr*8,y+Math.sin(a)*rr*19,1.1,1.7,r()<.5?'#f2de6a':'#8a6418');}
    g.strokeStyle='rgba(60,40,10,.4)';g.lineWidth=1;g.beginPath();g.ellipse(x,y,9,21,0,0,6.28);g.stroke();}};
NATIVE.grasstree=(g,r,pick,ci)=>{
  if(ci===2){g.fillStyle='#6a4a2a';g.fillRect(60,0,8,128);for(let k=0;k<420;k++){const y=r()*118,x=64+(r()-.5)*24;g.strokeStyle=r()<.5?'#f2e8cc':'#d9c9a0';g.lineWidth=1.2;g.beginPath();g.moveTo(64,y);g.lineTo(x,y+(r()-.5)*5);g.stroke();}return;}
  for(let i=0;i<46;i++){const x=6+r()*116,len=70+r()*50,ang=(r()-.5)*.28;g.strokeStyle=pick(.1+r()*.85);g.lineWidth=1.8+r()*1.5;g.lineCap='round';
    g.beginPath();g.moveTo(x,128-r()*10);g.quadraticCurveTo(x+ang*60,128-len*.6,x+ang*130,128-len);g.stroke();}};
NATIVE.fanpalm=(g,r,pick,ci)=>{if(ci===3)fan(g,['#8a6a3e','#a07e4c'],'#4e3a22',true,r);else fan(g,[pick(.25),pick(.65)],'#25451f',false,r);};
NATIVE.coconut=(g,r,pick,ci)=>{
  if(ci===3){const sp=[[46,70,19],[80,64,18],[62,92,20],[100,92,16],[30,96,15]];for(const [x,y,s] of sp){dot(g,x,y,s,s*1.1,r()<.5?'#6c7a2c':'#8a7a34');dot(g,x-s*.3,y-s*.35,s*.35,s*.25,'rgba(255,255,220,.35)');g.strokeStyle='rgba(60,40,10,.5)';g.lineWidth=1;g.beginPath();g.ellipse(x,y,s*.55,s*1.1,0,0,6.28);g.stroke();}
    g.strokeStyle='#5a4a2a';g.lineWidth=3;g.beginPath();g.moveTo(64,0);g.lineTo(64,50);g.stroke();return;}
  g.strokeStyle='#7a6a34';g.lineWidth=3;g.beginPath();g.moveTo(64,128);g.lineTo(64,0);g.stroke();
  for(let k=0;k<30;k++){const y=124-k*4.1;for(const sg of[-1,1]){const len=40+r()*14-k*.3,a=sg*(1.0+r()*.22)-Math.PI/2;g.strokeStyle=pick(.2+r()*.65);g.lineWidth=2.6;g.beginPath();g.moveTo(64,y);
    g.quadraticCurveTo(64+Math.cos(a)*len*.6,y+Math.sin(a)*len*.6-3,64+Math.cos(a)*len,y+Math.sin(a)*len+12);g.stroke();}}};
NATIVE.kangaroopaw=(g,r,pick,ci)=>{
  if(ci===2){paw(g,'#e6d23a','#5a9a3a',r);return;}if(ci===3){paw(g,'#d0202c','#4f8a36',r);return;}
  for(let i=0;i<9;i++){const x=10+r()*108,len=72+r()*44,ang=(r()-.5)*.5;g.save();g.translate(x,128);g.rotate(ang);g.fillStyle=pick(.1+r()*.8);g.beginPath();g.moveTo(-3.6,0);g.quadraticCurveTo(-1,-len*.6,0,-len);g.quadraticCurveTo(2,-len*.6,3.6,0);g.fill();
    g.strokeStyle='rgba(20,50,20,.35)';g.lineWidth=.8;g.beginPath();g.moveTo(0,0);g.lineTo(0,-len+6);g.stroke();g.restore();}};
NATIVE.grevillea=(g,r,pick,ci)=>{
  for(let i=0;i<150;i++){const x=6+r()*116,y=6+r()*116,a=r()*6.28;g.strokeStyle=pick(.1+r()*.8);g.lineWidth=1.6;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*15,y+Math.sin(a)*15);g.stroke();}
  if(ci>=2)for(let b=0;b<(ci===2?7:12);b++){const x=14+r()*100,y=14+r()*100;g.strokeStyle=ci===2?'#d8321c':'#e8782a';g.lineWidth=1.6;
    for(let k=0;k<13;k++){const a=-1.4+k*.22;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*10,y-8+Math.sin(a)*6,x+Math.cos(a)*15,y+Math.sin(a)*13);g.stroke();}dot(g,x,y,2.6,2.6,'#f4e0a0');}};
NATIVE.paperdaisy=(g,r,pick,ci)=>{
  for(let i=0;i<60;i++){const x=8+r()*112,y=8+r()*112,a=r()*6.28;leafShape(g,x,y,13+r()*6,2.4,a,pick(.2+r()*.6),null);}
  const cols=ci===1?['#fffaf0','#ffffff','#f6efe6']:ci===2?['#f2a8c4','#ee86ae','#f8c4d6']:ci===3?['#f6d23a','#f2b82a','#ffe36a']:['#ffffff','#f6a8c4','#f6d23a'];
  if(ci>=1)for(let i=0;i<18;i++)daisy(g,10+r()*108,10+r()*108,6+r()*5,cols[(r()*cols.length)|0],'#d89a1c',r);
  else for(let i=0;i<5;i++)daisy(g,10+r()*108,10+r()*108,6+r()*4,cols[(r()*3)|0],'#d89a1c',r);};
const LEAF={};
for(const k of Object.keys(PAL)){
  const cv=mk(256,256),g=cv.getContext('2d'),r=rng(k.length*131+k.charCodeAt(0));
  for(let c=0;c<4;c++)drawCell(g,k,(c%2)*128,(c>>1)*128,r);
  LEAF[k]=canvasTex(cv,false);
}
function barkTex(base,dark,light,pale){
  const cv=mk(64,128),g=cv.getContext('2d'),r=rng(base.length*17);g.fillStyle=base;g.fillRect(0,0,64,128);
  for(let i=0;i<150;i++){g.fillStyle=r()<.5?dark:light;const x=r()*64,y=r()*128;
    if(pale){g.globalAlpha=.5;g.beginPath();g.ellipse(x,y,3+r()*7,4+r()*10,0,0,6.28);g.fill();g.globalAlpha=1;}
    else g.fillRect(x,y,1+r()*2,6+r()*16);}
  return canvasTex(cv,false,true);
}
const BARK={
  pine:barkTex('#6b4a33','#4a3222','#87644a'),
  pep:barkTex('#5d4636','#3e2d22','#7a604c'),
  gum:barkTex('#d9d0bf','#b9ad99','#efe8da',true),
  bottle:barkTex('#5b4838','#3d2f24','#76604c'),
  bush:barkTex('#5b4838','#3d2f24','#76604c'),
  islandpine:barkTex('#4a3626','#2e2018','#6a5040'),
  teatree:barkTex('#8a7a66','#5e5040','#b0a08a',true),
  fig:barkTex('#a8a296','#8a8478','#c4beb0',true),
  fir:barkTex('#5a4232','#3a2a20','#78604c'),
  norfolk:barkTex('#6a5040','#4a3428','#86685a'),
  wattle:barkTex('#4e4038','#342a24','#6a5a50'),
  saltbush:barkTex('#6a5e50','#4a4038','#867a6a'),
  palm:(()=>{/* old frond bases: a diamond lattice */const cv=mk(64,128),g=cv.getContext('2d'),r=rng(77);g.fillStyle='#7a6448';g.fillRect(0,0,64,128);
    for(let y=-8;y<136;y+=12)for(let x=-8;x<72;x+=16){const ox=(y/12|0)%2?8:0;g.fillStyle=r()<.5?'#5a4632':'#957c5a';g.beginPath();g.moveTo(x+ox,y);g.lineTo(x+ox+8,y+6);g.lineTo(x+ox,y+12);g.lineTo(x+ox-8,y+6);g.closePath();g.fill();
      g.strokeStyle='#3e3020';g.lineWidth=1.2;g.stroke();}return canvasTex(cv,false,true);})()
};


function ringTex(base,dark,light){const cv=mk(64,128),g=cv.getContext('2d'),r=rng(base.length*29+5);g.fillStyle=base;g.fillRect(0,0,64,128);
  for(let y=0;y<128;y+=7){g.fillStyle=dark;g.fillRect(0,y,64,2.2);g.fillStyle=light;g.fillRect(0,y+3,64,1.3);}
  for(let i=0;i<60;i++){g.fillStyle=r()<.5?dark:light;g.globalAlpha=.4;g.fillRect(r()*64,r()*128,1,4+r()*10);g.globalAlpha=1;}return canvasTex(cv,false,true);}
Object.assign(BARK,{gumnut:barkTex('#6a4838','#4a3026','#8a6450'),maple:barkTex('#6e625a','#4c423c','#8a7e74'),willow:barkTex('#5e5444','#3e362a','#7a6e58'),
  jacaranda:barkTex('#6a5a4c','#4a3c30','#887466'),banksia:barkTex('#5a4a40','#3a2e28','#78645a'),grasstree:barkTex('#2c2824','#1a1614','#46403a'),
  fanpalm:ringTex('#8a7a68','#5a4c3e','#b0a08a'),coconut:ringTex('#8a7050','#5a4430','#b09470'),kangaroopaw:barkTex('#5a8a3a','#3e6a2a','#78a850'),
  grevillea:barkTex('#5b4838','#3d2f24','#76604c'),paperdaisy:barkTex('#5b4838','#3d2f24','#76604c')});

const SP={};for(const k of Object.keys(PAL))SP[k]={leaf:new Batch(),bark:new Batch()};
function pine(x,z,s){
  const r=rng(s),B=SP.pine,H=10+r()*3;let prev=V(x,0,z);
  for(let k=1;k<=6;k++){const t=k/6,p=V(x+Math.sin(t*2+s)*.08,H*t,z);limb(B.bark,prev,p,.34*(1-(k-1)/6)+.05,.34*(1-k/6)+.05);prev=p;}
  const tiers=Math.round(H*.72);
  for(let t=0;t<tiers;t++){
    const y=2.6+(H-2.9)*t/(tiers-1),L=(H-y)*.36+.55,arms=t>tiers-3?3:5+(r()<.5?1:0),a0=r()*6.28;
    const c0=V(x,y,z),nc=V(x,y-1.4,z);
    for(let a=0;a<arms;a++){
      const ang=a0+a/arms*6.2832+(r()-.5)*.4,dir=V(Math.cos(ang),-.06-.1*r(),Math.sin(ang)).normalize();
      limb(B.bark,c0,c0.clone().addScaledVector(dir,L*.92),.06,.02,4);
      const side=new THREE.Vector3().crossVectors(dir,UP).normalize(),n=Math.max(2,Math.round(L/.55));
      for(let k=0;k<n;k++){
        const tt=(k+.6)/n,c=c0.clone().addScaledVector(dir,L*tt);c.y-=tt*tt*.4;const sz=1.15+L*.24*(1-tt*.5),sw=(.25+.75*tt)*Math.min(1,L/3.5);
        const flat=UP.clone().addScaledVector(dir,.18).add(V((r()-.5)*.3,0,(r()-.5)*.3));
        B.leaf.card(c,flat,dir,sz*.85,sz,(r()-.5)*.3,(r()*4)|0,nc,sw,.5);
        B.leaf.card(c,side.clone().add(V(0,.25,0)),dir.clone().add(V(0,.15,0)),sz*.7,sz*.95,(r()-.5)*.3,(r()*4)|0,nc,sw,.5);
      }
    }
  }
  for(let k=0;k<4;k++){const a=k*1.57+r();B.leaf.card(V(x,H-.5,z),V(Math.cos(a),.2,Math.sin(a)),UP,.7,1.3,0,(r()*4)|0,V(x,H-2,z),.6,.5);}
  INFO.push({kind:'pine',x,z,h:H,w:H*.5});
}
function pep(x,z,s){
  const r=rng(s),B=SP.pep,H=4+r()*1.2,lx=(r()-.5)*1.4,lz=(r()-.5)*1.4,pts=[];
  for(let k=0;k<=4;k++){const t=k/4;pts.push(V(x+lx*t*t+Math.sin(t*5+s)*.15,H*.66*t,z+lz*t*t));}
  for(let k=0;k<4;k++)limb(B.bark,pts[k],pts[k+1],.3-.05*k,.25-.05*k);
  const top=pts[4],cc=top.clone().add(V(0,1,0)),nc=cc.clone().add(V(0,-1.8,0)),cl=[],nCl=6+((r()*3)|0);
  for(let i=0;i<nCl;i++){const a=i/nCl*6.2832+r()*.5,rr=1.3+r()*1.4,c=V(cc.x+Math.cos(a)*rr,cc.y+(r()-.35)*1.1,cc.z+Math.sin(a)*rr);
    cl.push([c,1+r()*.6]);limb(B.bark,top,c.clone().lerp(top,.3),.14,.06,5);}
  cl.push([cc.clone().add(V(0,.9,0)),1.5]);
  for(const [c,rad] of cl)for(let k=0;k<58;k++){
    const d=randUnit(r);d.y=Math.abs(d.y)*.8-.15;d.normalize();
    const p=c.clone().addScaledVector(d,rad*(.5+.5*r())),sz=1.15+r()*.5;
    B.leaf.card(p,d,UP,sz,sz*1.2,(r()-.5)*.35,(r()*4)|0,nc,.75);
  }
  INFO.push({kind:'pep',x,z,h:H+2.4,w:6.5});
}
function gum(x,z,s){
  const r=rng(s),B=SP.gum,H=7+r()*1.6,fork=V(x+(r()-.5)*.6,H*.42,z+(r()-.5)*.6);
  limb(B.bark,V(x,0,z),V(x,H*.2,z),.36,.3);limb(B.bark,V(x,H*.2,z),fork,.3,.24);
  const nc=V(x,H*.55,z),limbs=3+((r()*2)|0);
  for(let i=0;i<limbs;i++){
    const a=i/limbs*6.2832+r()*.7,rr=1.6+r()*1.4,mid=V(fork.x+Math.cos(a)*rr*.5,fork.y+H*.22,fork.z+Math.sin(a)*rr*.5),
      end=V(fork.x+Math.cos(a)*rr,H*(.78+r()*.2),fork.z+Math.sin(a)*rr);
    limb(B.bark,fork,mid,.2,.13,6);limb(B.bark,mid,end,.13,.06,5);
    for(const [c,rad,n] of [[end,1.35+r()*.4,44],[mid.clone().lerp(end,.5).add(V(0,.3,0)),1,22]])
      for(let k=0;k<n;k++){const d=randUnit(r);d.y=Math.abs(d.y)*.9-.1;d.normalize();
        const p=c.clone().addScaledVector(d,rad*(.45+.55*r())),sz=1.2+r()*.45;
        B.leaf.card(p,d,UP,sz,sz*1.1,(r()-.5)*.6,(r()*4)|0,nc,.6);}
  }
  INFO.push({kind:'gum',x,z,h:H+1.2,w:5.5});
}
function bush(x,z,s){
  const r=rng(s),B=SP.bush,nc=V(x,-.4,z),n=2+((r()*2)|0);
  for(let i=0;i<n;i++){const c=V(x+(r()-.5)*1.2,.55+r()*.35,z+(r()-.5)*1.2),rad=.6+r()*.4;
    for(let k=0;k<30;k++){const d=randUnit(r);d.y=Math.abs(d.y);d.normalize();const p=c.clone().addScaledVector(d,rad*(.4+.6*r())),sz=.8+r()*.35;
      B.leaf.card(p,d,UP,sz,sz,r()*6.28,(r()*4)|0,nc,.22,.6);}}
  INFO.push({kind:'bush',x,z,h:1.7,w:2.6});
}
function bottle(x,z,s){
  const r=rng(s),B=SP.bottle,top=V(x+(r()-.5)*.3,1.2,z);limb(B.bark,V(x,0,z),top,.12,.08,5);
  const nc=V(x,.6,z);
  for(let i=0;i<4;i++){const a=i*1.57+r(),c=V(x+Math.cos(a)*.6,1.7+r()*.7,z+Math.sin(a)*.6);limb(B.bark,top,c,.07,.04,4);
    for(let k=0;k<32;k++){const d=randUnit(r);d.y=Math.abs(d.y)*.8;d.normalize();const p=c.clone().addScaledVector(d,.75*(.4+.6*r())),sz=.85+r()*.3;
      B.leaf.card(p,d,UP,sz,sz,(r()-.5)*.8,(r()*4)|0,nc,.4,.45);}}
  INFO.push({kind:'bottle',x,z,h:3,w:2.6});
}
/* Rottnest's own two, the lab's way */
function islandpine(x,z,s){/* the pine's boughs, but many short ones close together: a dense dark column, tip to near the ground */
  const r=rng(s),B=SP.islandpine,H=7+r()*2;let prev=V(x,0,z);
  for(let k=1;k<=5;k++){const t=k/5,p=V(x+Math.sin(t*2+s)*.06,H*t,z);limb(B.bark,prev,p,.26*(1-(k-1)/5)+.04,.26*(1-k/5)+.04);prev=p;}
  const tiers=Math.round(H*1.3);
  for(let t=0;t<tiers;t++){const y=.9+(H-1.2)*t/(tiers-1),L=(H-y)*.22+.35,arms=5+(r()<.5?1:0),a0=r()*6.28,c0=V(x,y,z),nc=V(x,y-1.2,z);
    for(let a=0;a<arms;a++){const ang=a0+a/arms*6.2832+(r()-.5)*.4,dir=V(Math.cos(ang),.12+.1*r(),Math.sin(ang)).normalize();
      const side=new THREE.Vector3().crossVectors(dir,UP).normalize(),n=Math.max(2,Math.round(L/.45));
      for(let k=0;k<n;k++){const tt=(k+.6)/n,c=c0.clone().addScaledVector(dir,L*tt),sz=.95+L*.28*(1-tt*.4),sw=(.2+.6*tt)*Math.min(1,L/2.5);
        const up=UP.clone().addScaledVector(dir,.35).add(V((r()-.5)*.3,0,(r()-.5)*.3));
        B.leaf.card(c,up,dir,sz*.8,sz,(r()-.5)*.3,(r()*4)|0,nc,sw,.5);B.leaf.card(c,side.clone().add(V(0,.35,0)),dir.clone().add(V(0,.3,0)),sz*.7,sz*.95,(r()-.5)*.3,(r()*4)|0,nc,sw,.5);}}}
  for(let k=0;k<4;k++){const a=k*1.57+r();B.leaf.card(V(x,H-.3,z),V(Math.cos(a),.3,Math.sin(a)),UP,.6,1.1,0,(r()*4)|0,V(x,H-1.6,z),.6,.5);}
  INFO.push({kind:'islandpine',x,z,h:H,w:H*.4});}
function teatree(x,z,s){/* the peppermint's clumps on leaning stems, lower and wider, small olive leaves with cream flowers */
  const r=rng(s),B=SP.teatree,H=2.6+r()*.8,stems=2+((r()*3)|0),cl=[];
  for(let i=0;i<stems;i++){const a=i/stems*6.2832+r()*.8,lean=.5+r()*.6,pts=[];
    for(let k=0;k<=3;k++){const t=k/3;pts.push(V(x+Math.cos(a)*lean*t*t*1.6+Math.sin(t*4+s+i)*.08,H*.75*t,z+Math.sin(a)*lean*t*t*1.6));}
    for(let k=0;k<3;k++)limb(B.bark,pts[k],pts[k+1],.17-.04*k,.13-.04*k,6);
    const top=pts[3];for(let j=0;j<2;j++){const b=a+(j?.7:-.7)+(r()-.5)*.4,c=V(top.x+Math.cos(b)*(.8+r()*.6),top.y+.3+r()*.5,top.z+Math.sin(b)*(.8+r()*.6));limb(B.bark,top,c.clone().lerp(top,.35),.08,.04,5);cl.push([c,.9+r()*.5]);}
    cl.push([top.clone().add(V(0,.5,0)),1.1]);}
  const nc=V(x,H*.3,z);
  for(const [c,rad] of cl)for(let k=0;k<46;k++){const d=randUnit(r);d.y=Math.abs(d.y)*.75-.12;d.normalize();const p=c.clone().addScaledVector(d,rad*(.5+.5*r())),sz=.95+r()*.45;
    B.leaf.card(p,d,UP,sz,sz*1.1,(r()-.5)*.5,(r()*4)|0,nc,.55);}
  INFO.push({kind:'teatree',x,z,h:H+1.4,w:5});}

/* more kinds (Paul, 5 Dec 2026: 'เพิ่มชนิดใหม่เข้า Tree Engine'), built the lab's way */
function fig(x,z,s){/* Moreton Bay fig: a massive short trunk on flaring buttress roots, long near-level limbs, a broad dark dome */
  const r=rng(s),B=SP.fig,H=7.5+r()*1.5,base=V(x,0,z),fork=V(x,H*.32,z);limb(B.bark,base,fork,.95,.8,10);
  for(let i=0;i<7;i++){const a=i/7*6.2832+r()*.4,o=V(x+Math.cos(a)*1.5,-.05,z+Math.sin(a)*1.5);limb(B.bark,o,V(x+Math.cos(a)*.55,H*.13,z+Math.sin(a)*.55),.16,.34,6);}
  const nc=V(x,H*.35,z),limbs=6+((r()*2)|0),cl=[];
  for(let i=0;i<limbs;i++){const a=i/limbs*6.2832+r()*.5,rr=4.2+r()*2.2,mid=V(x+Math.cos(a)*rr*.5,fork.y+1.2+r()*.6,z+Math.sin(a)*rr*.5),end=V(x+Math.cos(a)*rr,H*(.62+r()*.15),z+Math.sin(a)*rr);
    limb(B.bark,fork,mid,.42,.28,7);limb(B.bark,mid,end,.28,.12,6);cl.push([end,2+r()*.6,60],[mid.clone().add(V(0,1.3,0)),1.7,34]);}
  cl.push([V(x,H*.92,z),2.6,80]);
  for(const [c,rad,n] of cl)for(let k=0;k<n;k++){const d=randUnit(r);d.y=Math.abs(d.y)*.85-.15;d.normalize();const p=c.clone().addScaledVector(d,rad*(.45+.55*r())),sz=1.5+r()*.55;
    B.leaf.card(p,d,UP,sz,sz*1.05,r()*6.28,(r()*4)|0,nc,.35);}
  INFO.push({kind:'fig',x,z,h:H+2,w:13});}
function norfolk(x,z,s){/* Norfolk Island pine: a tall straight trunk, level tiers of arms evenly round it, tufted sprays up along each arm */
  const r=rng(s),B=SP.norfolk,H=14+r()*3;let prev=V(x,0,z);
  for(let k=1;k<=7;k++){const t=k/7,p=V(x,H*t,z);limb(B.bark,prev,p,.42*(1-(k-1)/7)+.05,.42*(1-k/7)+.05);prev=p;}
  const tiers=Math.round(H*.62);
  for(let t=0;t<tiers;t++){const y=3.2+(H-3.5)*t/(tiers-1),L=(H-y)*.24+.5,arms=5,a0=t*.63,c0=V(x,y,z),nc=V(x,y-.8,z);
    for(let a=0;a<arms;a++){const ang=a0+a/arms*6.2832,dir=V(Math.cos(ang),.04,Math.sin(ang)).normalize();limb(B.bark,c0,c0.clone().addScaledVector(dir,L),.07,.025,4);
      const n=Math.max(3,Math.round(L/.3));for(let k=0;k<n;k++){const tt=(k+.5)/n,c=c0.clone().addScaledVector(dir,L*tt);c.y+=tt*tt*.25;const sz=1.25+(1-tt)*.35,sw=(.2+.6*tt)*Math.min(1,L/3);
        B.leaf.card(c,UP.clone().addScaledVector(dir,.25),dir,sz*.7,sz,(r()-.5)*.25,(r()*4)|0,nc,sw,.5);
        B.leaf.card(c.clone().add(V(0,.2,0)),new THREE.Vector3().crossVectors(dir,UP).normalize().add(V(0,.4,0)),UP,sz*.55,sz*.9,0,(r()*4)|0,nc,sw,.5);}}}
  for(let k=0;k<3;k++){const a=k*2.1+r();B.leaf.card(V(x,H-.2,z),V(Math.cos(a),.2,Math.sin(a)),UP,.5,1.2,0,(r()*4)|0,V(x,H-1.4,z),.6,.5);}
  INFO.push({kind:'norfolk',x,z,h:H,w:H*.45});}
function palm(x,z,s){/* a palm: a lattice trunk with a slight curve, a round head of long arching fronds, a few old ones hanging down */
  const r=rng(s),B=SP.palm,H=6+r()*2,lx=(r()-.5)*.8,lz=(r()-.5)*.8;let prev=V(x,0,z);
  for(let k=1;k<=6;k++){const t=k/6,p=V(x+lx*t*t,H*t,z+lz*t*t);limb(B.bark,prev,p,.42-.06*t,.4-.06*t,9);prev=p;}
  const top=prev.clone(),nc=top.clone().add(V(0,-1.2,0)),nF=18;
  for(let f=0;f<nF;f++){const a=f/nF*6.2832+r()*.3,lift=f%3===0?.95:f%3===1?.45:.1,dead=r()<.12,L=3.4+r()*.8,dir=V(Math.cos(a),0,Math.sin(a));let p0=top.clone();const seg=5;
    for(let k=1;k<=seg;k++){const t=k/seg,p=top.clone().addScaledVector(dir,L*t);p.y+=(dead?-1.8:lift*1.6)*Math.sin(t*1.6)-t*t*(dead?1.4:1.9);
      const sd=p.clone().sub(p0),len=sd.length();sd.normalize();const c=p0.clone().lerp(p,.5),face=new THREE.Vector3().crossVectors(sd,new THREE.Vector3().crossVectors(UP,sd).normalize()).normalize();
      B.leaf.card(c,face.y<0?face.negate():face,sd,1.5*(1-t*.35),len*1.25,0,dead?3:(r()*3)|0,nc,.35+.5*t,.6);p0=p;}}
  INFO.push({kind:'palm',x,z,h:H+1.4,w:7});}
function wattle(x,z,s){/* golden wattle: a small many-stemmed tree, a rounded crown of narrow grey-green leaves covered in yellow balls */
  const r=rng(s),B=SP.wattle,H=2.8+r()*.8,stems=3+((r()*2)|0),cl=[];
  for(let i=0;i<stems;i++){const a=i/stems*6.2832+r(),top=V(x+Math.cos(a)*(.5+r()*.4),H*.7,z+Math.sin(a)*(.5+r()*.4));limb(B.bark,V(x,0,z),top,.1,.06,5);cl.push([top.clone().add(V(0,.5,0)),.9+r()*.3]);}
  cl.push([V(x,H*.95,z),1]);const nc=V(x,H*.35,z);
  for(const [c,rad] of cl)for(let k=0;k<40;k++){const d=randUnit(r);d.y=Math.abs(d.y)*.8-.1;d.normalize();const p=c.clone().addScaledVector(d,rad*(.45+.55*r())),sz=.9+r()*.35;
    B.leaf.card(p,d,UP,sz,sz,r()*6.28,(r()*4)|0,nc,.45);}
  INFO.push({kind:'wattle',x,z,h:H+.6,w:3.2});}
function saltbush(x,z,s){/* coastal saltbush: a low silver-grey mound */
  const r=rng(s),B=SP.saltbush,nc=V(x,-.3,z),n=2+((r()*2)|0);
  for(let i=0;i<n;i++){const c=V(x+(r()-.5)*1,.4+r()*.2,z+(r()-.5)*1),rad=.65+r()*.3;
    for(let k=0;k<34;k++){const d=randUnit(r);d.y=Math.abs(d.y)*.7;d.normalize();const p=c.clone().addScaledVector(d,rad*(.4+.6*r())),sz=.85+r()*.3;
      B.leaf.card(p,d,UP,sz,sz*.9,r()*6.28,(r()*4)|0,nc,.15,.9);}}
  INFO.push({kind:'saltbush',x,z,h:1,w:2});}
function fir(x,z,s){/* a mountain fir / spruce (Paul, 13 Dec 2026, Timber Town: 'ต้นสนสูงแบบ fir/spruce'): a tall straight trunk, a narrow
     spire of short drooping boughs from near the ground to a sharp tip, dark blue-green */
  const r=rng(s),B=SP.fir,H=11+r()*4,BARE=o.firBare||0,THIN=o.firThin||1;let prev=V(x,0,z);
  for(let k=1;k<=6;k++){const t=k/6,p=V(x+Math.sin(t*2+s)*.05,H*t,z);limb(B.bark,prev,p,(.3*(1-(k-1)/6)+.04)*THIN,(.3*(1-k/6)+.04)*THIN,o.firThin?10:7);prev=p;}
  const tiers=Math.round(H*1.05);
  for(let t=0;t<tiers;t++){const f=t/(tiers-1),y=.8+H*BARE+(H-1.1-H*BARE)*f,L=(1-f)*2.5*(.85+r()*.3)+.3,arms=f>.85?3:5+(r()<.5?1:0),a0=r()*6.28,c0=V(x,y,z),nc=V(x,y-1,z);
    for(let a=0;a<arms;a++){const ang=a0+a/arms*6.2832+(r()-.5)*.4,dir=V(Math.cos(ang),-.22-.12*r(),Math.sin(ang)).normalize();
      const side=new THREE.Vector3().crossVectors(dir,UP).normalize(),n=Math.max(1,Math.round(L/.5));
      for(let k=0;k<n;k++){const tt=(k+.6)/n,c=c0.clone().addScaledVector(dir,L*tt);c.y-=tt*tt*.35;const sz=.85+L*.22*(1-tt*.4),sw=(.2+.6*tt)*Math.min(1,L/2.4);
        const up=UP.clone().addScaledVector(dir,.25).add(V((r()-.5)*.25,0,(r()-.5)*.25));
        B.leaf.card(c,up,dir,sz*.8,sz,(r()-.5)*.3,(r()*4)|0,nc,sw,.5);if(tt>.3)B.leaf.card(c,side.clone().add(V(0,.25,0)),dir.clone().add(V(0,.2,0)),sz*.6,sz*.9,(r()-.5)*.3,(r()*4)|0,nc,sw,.5);}}}
  for(let k=0;k<3;k++){const a=k*2.1+r();B.leaf.card(V(x,H-.2,z),V(Math.cos(a),.3,Math.sin(a)),UP,.45,1.2,0,(r()*4)|0,V(x,H-1.4,z),.6,.5);}
  INFO.push({kind:'fir',x,z,h:H,w:5.4});}
/* ---------- local natives (Paul, 20 Dec 2026), built the lab's way ---------- */
function ball(B,c,rad,n,sz0,nc,sway,r,cellFn,flat){for(let k=0;k<n;k++){const d=randUnit(r);d.y=Math.abs(d.y)*(flat||.85)-.12;d.normalize();
  const p=c.clone().addScaledVector(d,rad*(.45+.55*r())),sz=sz0*(.85+r()*.4);B.leaf.card(p,d,UP,sz,sz*1.08,r()*6.28,cellFn?cellFn():(r()*4)|0,nc,sway,.5);}}
function trunk(B,x,z,H,lean,seg,r1,r2,s,sides){let prev=V(x,0,z);const pts=[prev];for(let k=1;k<=seg;k++){const t=k/seg,p=V(x+lean[0]*t*t+Math.sin(t*4+s)*.07,H*t,z+lean[1]*t*t);limb(B,prev,p,r1+(r2-r1)*(k-1)/seg,r1+(r2-r1)*k/seg,sides||8);prev=p;pts.push(p);}return pts;}
function gumnut(x,z,s){/* marri: a thick rough-barked trunk, wide limbs, a heavy crown of glossy leaves with cream blossom and big brown gumnuts */
  const r=rng(s),B=SP.gumnut,H=9+r()*2,pts=trunk(B.bark,x,z,H*.45,[(r()-.5)*.8,(r()-.5)*.8],3,.55,.38,s,9),fork=pts[3],nc=V(x,H*.5,z),limbs=4+((r()*2)|0);
  for(let i=0;i<limbs;i++){const a=i/limbs*6.2832+r()*.6,rr=2+r()*1.6,mid=V(fork.x+Math.cos(a)*rr*.5,fork.y+H*.2,fork.z+Math.sin(a)*rr*.5),end=V(fork.x+Math.cos(a)*rr,H*(.82+r()*.2),fork.z+Math.sin(a)*rr);
    limb(B.bark,fork,mid,.3,.2,7);limb(B.bark,mid,end,.2,.08,6);
    ball(B,end,1.7+r()*.4,50,1.3,nc,.6,r);ball(B,mid.clone().lerp(end,.5).add(V(0,.4,0)),1.25,26,1.3,nc,.6,r);}
  ball(B,V(fork.x,H*.98,fork.z),1.8,40,1.3,nc,.6,r);
  INFO.push({kind:'gumnut',x,z,h:H+1.6,w:7.5});}
function maple(x,z,s){/* a round, dense crown of lobed leaves in autumn reds and golds, a few fallen leaves under it */
  const r=rng(s),B=SP.maple,H=6.4+r()*1.2,pts=trunk(B.bark,x,z,H*.42,[(r()-.5)*.4,(r()-.5)*.4],3,.3,.2,s,8),top=pts[3],cc=V(x,H*.78,z),nc=V(x,H*.6,z);
  for(let i=0;i<6;i++){const a=i/6*6.2832+r()*.6,rr=1.1+r()*1,c=V(cc.x+Math.cos(a)*rr,cc.y+(r()-.4)*1.2,cc.z+Math.sin(a)*rr);limb(B.bark,top,c.clone().lerp(top,.35),.11,.05,5);ball(B,c,1.5+r()*.4,42,1.5,nc,.55,r);}
  ball(B,cc.clone().add(V(0,.9,0)),1.7,44,1.5,nc,.55,r);
  for(let k=0;k<9;k++){const a=r()*6.28,rr=.9+r()*2.8;B.leaf.card(V(x+Math.cos(a)*rr,.04,z+Math.sin(a)*rr),UP,V(Math.cos(a),0,Math.sin(a)),.9,.9,r()*6.28,(r()*4)|0,V(x,-4,z),0,.6);}
  INFO.push({kind:'maple',x,z,h:H+1.8,w:6});}
function willow(x,z,s){/* weeping willow: a leaning trunk, arching limbs and long thin curtains of leaves hanging nearly to the ground */
  const r=rng(s),B=SP.willow,H=6.6+r()*1,lx=(r()-.5)*.8,lz=(r()-.5)*.8,pts=trunk(B.bark,x,z,H*.6,[lx,lz],4,.45,.3,s,9),top=pts[4],nc=V(x,H*.45,z),limbs=5;
  for(let i=0;i<limbs;i++){const a=i/limbs*6.2832+r()*.6,rr=2.4+r()*1.4,mid=V(top.x+Math.cos(a)*rr*.5,top.y+.9+r()*.5,top.z+Math.sin(a)*rr*.5),end=V(top.x+Math.cos(a)*rr,top.y+.1+r()*.6,top.z+Math.sin(a)*rr);
    limb(B.bark,top,mid,.2,.14,6);limb(B.bark,mid,end,.14,.05,5);ball(B,mid.clone().add(V(0,.5,0)),.9,12,1.3,nc,.5,r);
    for(let k=0;k<30;k++){const t=.3+k/30*.8,c=mid.clone().lerp(end,Math.min(1,t)).add(V((r()-.5)*.9,0,(r()-.5)*.9)),len=Math.max(1.4,c.y-.2-r()*2.2),dir=V(Math.cos(a),0,Math.sin(a)),side=V(-Math.sin(a),0,Math.cos(a));
      const cc=c.clone().add(V(0,-len/2,0));B.leaf.card(cc,dir,UP,.62,len,(r()-.5)*.12,(r()*4)|0,V(x,cc.y,z),1.1,.2);if(r()<.6)B.leaf.card(cc,side,UP,.55,len,(r()-.5)*.12,(r()*4)|0,V(x,cc.y,z),1.1,.2);}}
  ball(B,V(top.x,top.y+1.2,top.z),1.3,30,1.4,nc,.6,r);
  INFO.push({kind:'willow',x,z,h:H+1.4,w:8});}
function jacaranda(x,z,s){/* a wide flat-topped crown of lilac-purple blossom clouds over fern-like leaves; a purple carpet fallen on the ground */
  const r=rng(s),B=SP.jacaranda,H=8+r()*1.4,pts=trunk(B.bark,x,z,H*.5,[(r()-.5)*1,(r()-.5)*1],4,.34,.22,s,8),fork=pts[4],nc=V(x,H*.55,z),limbs=5,cell=()=>{const q=r();return q<.9?(r()*3)|0:3;};
  for(let i=0;i<limbs;i++){const a=i/limbs*6.2832+r()*.5,rr=3+r()*1.6,mid=V(fork.x+Math.cos(a)*rr*.5,fork.y+1.2+r()*.5,fork.z+Math.sin(a)*rr*.5),end=V(fork.x+Math.cos(a)*rr,H*(.8+r()*.14),fork.z+Math.sin(a)*rr);
    limb(B.bark,fork,mid,.2,.14,6);limb(B.bark,mid,end,.14,.06,5);ball(B,end,1.8+r()*.3,48,1.55,nc,.5,r,cell,.7);ball(B,mid.clone().lerp(end,.5).add(V(0,.8,0)),1.5,32,1.5,nc,.5,r,cell,.7);}
  ball(B,V(fork.x,H*.97,fork.z),2,44,1.6,nc,.5,r,cell,.7);
  for(let k=0;k<10;k++){const a=r()*6.28,rr=.8+r()*3.8;B.leaf.card(V(x+Math.cos(a)*rr,.04,z+Math.sin(a)*rr),UP,V(Math.cos(a),0,Math.sin(a)),1.9,1.9,r()*6.28,(r()*3)|0,V(x,-4,z),0,.6);}
  INFO.push({kind:'jacaranda',x,z,h:H+1.6,w:9});}
function banksia(x,z,s){/* a gnarled low tree: twisted stems, dark serrated leaves and upright yellow candle-cones */
  const r=rng(s),B=SP.banksia,H=3.4+r()*.9,stems=2+((r()*2)|0),nc=V(x,H*.3,z),cell=()=>r()<.55?(r()*2)|0:2+((r()*2)|0);
  for(let i=0;i<stems;i++){const a=i/stems*6.2832+r()*.8,lean=.5+r()*.6,pts=[];for(let k=0;k<=3;k++){const t=k/3;pts.push(V(x+Math.cos(a)*lean*t*1.6+Math.sin(t*5+s+i)*.18,H*.78*t,z+Math.sin(a)*lean*t*1.6+Math.cos(t*4+i)*.15));}
    for(let k=0;k<3;k++)limb(B.bark,pts[k],pts[k+1],.2-.04*k,.16-.04*k,6);const top=pts[3];
    for(let j=0;j<2;j++){const b=a+(j?.9:-.9),c=V(top.x+Math.cos(b)*.8,top.y+.2+r()*.4,top.z+Math.sin(b)*.8);limb(B.bark,top,c.clone().lerp(top,.3),.1,.05,5);ball(B,c,.9,36,1.15,nc,.4,r,cell);}
    ball(B,top.clone().add(V(0,.5,0)),1,36,1.15,nc,.4,r,cell);
    for(let q=0;q<4;q++){const b=r()*6.28,c=top.clone().add(V(Math.cos(b)*.6,1.05+r()*.5,Math.sin(b)*.6));B.leaf.card(c,V(Math.cos(b),.1,Math.sin(b)),UP,1.2,1.9,(r()-.5)*.3,2+((r()*2)|0),nc,.25,.4);}}
  INFO.push({kind:'banksia',x,z,h:H+1,w:5});}
function grasstree(x,z,s){/* a balga: a short black trunk, a big skirt of drooping grass blades, one tall spear with a cream flower spike */
  const r=rng(s),B=SP.grasstree,Hh=1.2+r()*1,top=V(x+(r()-.5)*.3,Hh,z+(r()-.5)*.3),nc=V(x,Hh-1,z);limb(B.bark,V(x,0,z),top,.3,.25,8);limb(B.bark,V(x,-.05,z),V(x,.5,z),.38,.3,8);
  for(let k=0;k<62;k++){const a=r()*6.2832,up=r()<.3,d1=V(Math.cos(a)*.7,up?1.1:.65,Math.sin(a)*.7).normalize(),L1=up?1.4:1.1,p1=top.clone().addScaledVector(d1,L1),
      d2=V(Math.cos(a),up?-.1:-.55,Math.sin(a)).normalize(),L2=1.2+r()*1,side=V(-Math.sin(a),0,Math.cos(a)),cell=[0,1,3][(r()*3)|0];
    B.leaf.card(top.clone().addScaledVector(d1,L1/2),side,d1,.8,L1,0,cell,nc,.5,.4);B.leaf.card(p1.clone().addScaledVector(d2,L2/2),side,d2,.8,L2,(r()-.5)*.2,cell,nc,.9,.4);}
  const st=top.clone().add(V(.1,3.2+r()*.6,.05));limb(B.bark,top.clone().add(V(0,.4,0)),st,.05,.035,5);
  B.leaf.card(st.clone().add(V(0,-.9,0)),V(1,0,0),UP,.5,1.9,0,2,nc,.3,.4);B.leaf.card(st.clone().add(V(0,-.9,0)),V(0,0,1),UP,.5,1.9,0,2,nc,.3,.4);
  INFO.push({kind:'grasstree',x,z,h:Hh+3.5,w:3.4});}
function fanpalm(x,z,s){/* a tall slim ringed trunk, a round head of pleated fan fronds, a skirt of old brown fans hanging down the top */
  const r=rng(s),B=SP.fanpalm,H=8+r()*3,lx=(r()-.5)*.8,lz=(r()-.5)*.8,pts=trunk(B.bark,x,z,H,[lx,lz],6,.34,.24,s,9),top=pts[6].clone(),nc=top.clone().add(V(0,-1.6,0));
  for(let f=0;f<15;f++){const a=f/15*6.2832+r()*.3,ring=f%2,lift=ring?.55:.12,dir=V(Math.cos(a),lift,Math.sin(a)).normalize(),base=top.clone().addScaledVector(dir,.5),
      side=new THREE.Vector3().crossVectors(dir,UP).normalize(),face=new THREE.Vector3().crossVectors(side,dir).normalize(),c=base.clone().addScaledVector(dir,1.35);c.y-=ring?0:.2;
    limb(B.bark,top.clone().add(V(0,-.1,0)),base,.05,.04,4);B.leaf.card(c,face.y<0?face.negate():face,dir,3.3,3.1,0,(r()*3)|0,nc,.6,.5);}
  for(let k=0;k<18;k++){const a=k/18*6.2832+r()*.4,c=top.clone().add(V(Math.cos(a)*(.5+r()*.45),-.8-r()*2.4,Math.sin(a)*(.5+r()*.45)));B.leaf.card(c,V(Math.cos(a),.2,Math.sin(a)),UP,2.4,2.9,Math.PI+(r()-.5)*.5,3,nc,.35,.5);}
  INFO.push({kind:'fanpalm',x,z,h:H+1.8,w:6.5});}
function coconut(x,z,s){/* a long curved ringed trunk, a head of feathery drooping fronds and a bunch of coconuts */
  const r=rng(s),B=SP.coconut,H=7+r()*2,a0=r()*6.28,L=1.4+r()*.8,lx=Math.cos(a0)*L,lz=Math.sin(a0)*L,pts=trunk(B.bark,x,z,H,[lx,lz],8,.34,.2,s,9),top=pts[8].clone(),nc=top.clone().add(V(0,-1.4,0));
  for(let f=0;f<15;f++){const a=f/15*6.2832+r()*.3,lift=f%3===0?.9:f%3===1?.4:.05,Lf=3.6+r()*.9,dir=V(Math.cos(a),0,Math.sin(a));let p0=top.clone();const seg=5;
    for(let k=1;k<=seg;k++){const t=k/seg,p=top.clone().addScaledVector(dir,Lf*t);p.y+=lift*1.8*Math.sin(t*1.5)-t*t*2.6;const sd=p.clone().sub(p0),len=sd.length();sd.normalize();const c=p0.clone().lerp(p,.5),
        face=new THREE.Vector3().crossVectors(sd,new THREE.Vector3().crossVectors(UP,sd).normalize()).normalize();B.leaf.card(c,face.y<0?face.negate():face,sd,1.7*(1-t*.3),len*1.3,0,(r()*3)|0,nc,.35+.6*t,.6);p0=p;}}
  for(let k=0;k<3;k++){const a=r()*6.28;B.leaf.card(top.clone().add(V(Math.cos(a)*.35,-.55,Math.sin(a)*.35)),V(Math.cos(a),.3,Math.sin(a)),UP,1.1,1.1,(r()-.5)*.5,3,nc,.2,.5);}
  INFO.push({kind:'coconut',x,z,h:H+1.4,w:7});}
function kangaroopaw(x,z,s){/* strap leaves in a fan and tall furry stems topped with red-and-green (and yellow) paws */
  const r=rng(s),B=SP.kangaroopaw,nc=V(x,-.4,z);
  for(let i=0;i<9;i++){const a=r()*6.2832,dir=V(Math.cos(a)*.3,1,Math.sin(a)*.3).normalize(),L=.9+r()*.5,c=V(x+Math.cos(a)*.18,L/2,z+Math.sin(a)*.18);B.leaf.card(c,V(-Math.sin(a),0,Math.cos(a)),dir,.3,L,0,(r()*2)|0,nc,.5,.4);B.leaf.card(c,V(Math.cos(a),0,Math.sin(a)),dir,.26,L,0,(r()*2)|0,nc,.5,.4);}
  const ns=3+((r()*2)|0);
  for(let i=0;i<ns;i++){const a=i/ns*6.2832+r(),top=V(x+Math.cos(a)*.35,1.35+r()*.5,z+Math.sin(a)*.35);limb(B.bark,V(x+Math.cos(a)*.1,0,z+Math.sin(a)*.1),top,.04,.03,4);const cell=r()<.7?3:2;
    B.leaf.card(top.clone().add(V(0,.1,0)),V(Math.cos(a),0,Math.sin(a)),UP,.85,.85,0,cell,V(x,.4,z),.6,.4);B.leaf.card(top.clone().add(V(0,.1,0)),V(-Math.sin(a),0,Math.cos(a)),UP,.8,.8,0,cell,V(x,.4,z),.6,.4);}
  INFO.push({kind:'kangaroopaw',x,z,h:2,w:1.6});}
function grevillea(x,z,s){/* a rounded shrub of fine dark leaves smothered in red and orange spider flowers */
  const r=rng(s),B=SP.grevillea,nc=V(x,-.3,z),n=2+((r()*2)|0),cell=()=>r()<.5?(r()*2)|0:2+((r()*2)|0);
  for(let i=0;i<n;i++){const c=V(x+(r()-.5)*.9,.7+r()*.4,z+(r()-.5)*.9);ball(B,c,.75+r()*.25,38,.95,nc,.3,r,cell,.9);}
  INFO.push({kind:'grevillea',x,z,h:1.8,w:2.4});}
function paperdaisy(x,z,s){/* a low clump of silvery leaves covered in papery white, pink and yellow daisies */
  const r=rng(s),B=SP.paperdaisy,nc=V(x,-.4,z),n=3+((r()*2)|0);
  for(let i=0;i<n;i++){const c=V(x+(r()-.5)*1.1,.3+r()*.15,z+(r()-.5)*1.1);ball(B,c,.45,28,.7,nc,.3,r,()=>r()<.25?0:1+((r()*3)|0),.9);}
  INFO.push({kind:'paperdaisy',x,z,h:.9,w:1.8});}
const BUILD={pine,pep,gum,bush,bottle,islandpine,teatree,fig,norfolk,palm,wattle,saltbush,fir,gumnut,maple,willow,jacaranda,banksia,grasstree,fanpalm,coconut,kangaroopaw,grevillea,paperdaisy};
function plant(kind,x,y,z,seed,scale){const f=BUILD[kind];if(!f)return null;BX=x;BY=y;BZ=z;SC=scale||1;const n=INFO.length;
  const st=[];for(const k in SP){st.push([SP[k].leaf,SP[k].leaf.v],[SP[k].bark,SP[k].bark.v]);}
  f(x,z,seed|0);const inf=INFO[n],sc=SC;
  if(inf)st.forEach(([b,v0])=>{const v1=b.v;const hh=inf.h*.5*sc,r=Math.max(inf.w*.5*sc,.6);while(b.tc.length<v0*3)b.tc.push(0);while(b.tr.length<v0*2)b.tr.push(1,1);
    for(let i=v0;i<v1;i++){b.tc.push(x,y+hh,z);b.tr.push(r,hh);}});
  BX=BY=BZ=0;SC=1;return INFO[n];}
function build(){const G=new THREE.Group();G.name='treeEngine';
  for(const k of Object.keys(SP)){if(SP[k].leaf.v){const mat=seeify(windify(new THREE.MeshLambertMaterial({map:LEAF[k],alphaTest:.45,side:THREE.DoubleSide,emissive:hex('#050a04')}),true),'L');
      const dep=windify(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:LEAF[k],alphaTest:.45}),false);
      {const pb=dep.onBeforeCompile,pk=dep.customProgramCacheKey;dep.onBeforeCompile=function(sh){pb.call(this,sh);Object.assign(sh.uniforms,LODU);sh.vertexShader='attribute vec3 aTC;'+LODV+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+LODC('uS'));};dep.customProgramCacheKey=()=>pk()+'lod';}
      const m=new THREE.Mesh(SP[k].leaf.build(),mat);m.castShadow=m.receiveShadow=true;m.customDepthMaterial=dep;m.name='leaf_'+k;G.add(m);}
    if(SP[k].bark.v){const b=new THREE.Mesh(SP[k].bark.build(),seeify(new THREE.MeshLambertMaterial({map:BARK[k]}),'B'));b.castShadow=b.receiveShadow=true;b.name='bark_'+k;G.add(b);}
    SP[k]={leaf:new Batch(),bark:new Batch()};}
  return G;}
return{plant,build,atlas:k=>LEAF[k]&&LEAF[k].image,update(t){U.time.value=t;},setWind(w){U.wind.value=w;},info:INFO,kinds:Object.keys(BUILD)};}
window.TreeEngine={create,LODU,setLod(on,a){a=a||{};if(a.cam)LODU.uCam.value.copy(a.cam);LODU.uL.value.set(a.s0||35,a.s1||85,on?(a.share==null?.55:a.share):0);LODU.uS.value.set(a.h0||28,a.h1||60,on?(a.hshare==null?.7:a.hshare):0);},setSee(a,b,on,min){SEE.uA.value.copy(a);SEE.uB.value.copy(b);SEE.uOn.value=on?1:0;if(min!=null)SEE.uMin.value=min;},SEE};})();
