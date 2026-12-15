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
function seeify(mat,key){const prev=mat.onBeforeCompile;const pk=mat.customProgramCacheKey;
  mat.onBeforeCompile=function(s){if(prev)prev.call(this,s);Object.assign(s.uniforms,SEE);
    s.vertexShader='attribute vec3 aTC;attribute vec2 aTR;uniform vec3 uA;uniform vec3 uB;uniform float uOn;uniform float uMin;varying float vSee;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+
      'vSee=1.;if(uOn>.5){float sc=length(modelMatrix[0].xyz);vec3 ab=uB-uA;float L2=max(dot(ab,ab),1e-4);float dm=1e9;'+
      'for(int k=-1;k<=1;k++){vec3 q=(modelMatrix*vec4(aTC+vec3(0.,aTR.y*float(k)*.7,0.),1.)).xyz;float t=clamp(dot(q-uA,ab)/L2,0.,1.);dm=min(dm,length(q-(uA+ab*t)));}'+
      'float R=aTR.x*sc;vSee=mix(uMin,1.,smoothstep(R*.5,R*1.05,dm));}');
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
const INFO=[];const DENS=Math.max(.2,Math.min(1,o.density||1)),GROW=1/Math.sqrt(DENS);let CK=0;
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
  constructor(){this.p=[];this.n=[];this.u=[];this.w=[];this.i=[];this.tc=[];this.tr=[];}
  get v(){return this.p.length/3;}
  card(c,face,upH,w,h,roll,cell,nc,sway,nUp){
    if(DENS<1){CK+=.6180339;if(CK%1>DENS)return;}/* o.density: keep this share of leaf cards (phones); the kept ones grow so the crown stays full */w*=GROW;h*=GROW;
    nUp=nUp==null?0.12:nUp;
    const z=face.clone().normalize();let x=new THREE.Vector3().crossVectors(upH,z);
    if(x.lengthSq()<1e-5)x.crossVectors(V(1,0,0),z);x.normalize();
    const y=new THREE.Vector3().crossVectors(z,x);
    const cr=Math.cos(roll),sr=Math.sin(roll);
    const X=x.clone().multiplyScalar(cr).addScaledVector(y,sr),Y=y.clone().multiplyScalar(cr).addScaledVector(x,-sr);
    const u0=(cell%2)*.5,v0=(cell>>1)*.5,b=this.v;
    for(const q of [[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]]){
      const P=c.clone().addScaledVector(X,q[0]*w/2).addScaledVector(Y,q[1]*h/2);
      const N=P.clone().sub(nc).normalize();N.y+=nUp;N.normalize();this.n.push(N.x,N.y,N.z);
      XF(P);this.p.push(P.x,P.y,P.z);
      this.u.push(u0+q[2]*.5,v0+q[3]*.5);this.w.push(sway*(0.6+0.4*q[1]));
    }
    this.i.push(b,b+1,b+2,b,b+2,b+3);
  }
  geo(g,sway){
    const P=g.attributes.position,N=g.attributes.normal,UV=g.attributes.uv,b=this.v;
    for(let k=0;k<P.count;k++){const Q=XF(V(P.getX(k),P.getY(k),P.getZ(k)));this.p.push(Q.x,Q.y,Q.z);this.n.push(N.getX(k),N.getY(k),N.getZ(k));this.u.push(UV?UV.getX(k):0,UV?UV.getY(k):0);this.w.push(sway||0);}
    const I=g.index;if(I)for(let k=0;k<I.count;k++)this.i.push(b+I.getX(k));else for(let k=0;k<P.count;k++)this.i.push(b+k);
  }
  build(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));
    g.setAttribute('aW',new THREE.Float32BufferAttribute(this.w,1));
    while(this.tc.length<this.p.length)this.tc.push(0);while(this.tr.length<this.p.length/3*2)this.tr.push(1,1);
    g.setAttribute('aTC',new THREE.Float32BufferAttribute(this.tc,3));g.setAttribute('aTR',new THREE.Float32BufferAttribute(this.tr,2));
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
  if(kind==='palm'){/* a frond segment: a rib up the middle, long narrow leaflets out both sides, drooping at their tips */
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
const BUILD={pine,pep,gum,bush,bottle,islandpine,teatree,fig,norfolk,palm,wattle,saltbush,fir};
function plant(kind,x,y,z,seed,scale){const f=BUILD[kind];if(!f)return null;BX=x;BY=y;BZ=z;SC=scale||1;const n=INFO.length;
  const st=[];for(const k in SP){st.push([SP[k].leaf,SP[k].leaf.v],[SP[k].bark,SP[k].bark.v]);}
  f(x,z,seed|0);const inf=INFO[n],sc=SC;
  if(inf)st.forEach(([b,v0])=>{const v1=b.v;const hh=inf.h*.5*sc,r=Math.max(inf.w*.5*sc,.6);while(b.tc.length<v0*3)b.tc.push(0);while(b.tr.length<v0*2)b.tr.push(1,1);
    for(let i=v0;i<v1;i++){b.tc.push(x,y+hh,z);b.tr.push(r,hh);}});
  BX=BY=BZ=0;SC=1;return INFO[n];}
function build(){const G=new THREE.Group();G.name='treeEngine';
  for(const k of Object.keys(SP)){if(SP[k].leaf.v){const mat=seeify(windify(new THREE.MeshLambertMaterial({map:LEAF[k],alphaTest:.45,side:THREE.DoubleSide,emissive:hex('#050a04')}),true),'L');
      const dep=windify(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:LEAF[k],alphaTest:.45}),false);
      const m=new THREE.Mesh(SP[k].leaf.build(),mat);m.castShadow=m.receiveShadow=true;m.customDepthMaterial=dep;m.name='leaf_'+k;G.add(m);}
    if(SP[k].bark.v){const b=new THREE.Mesh(SP[k].bark.build(),seeify(new THREE.MeshLambertMaterial({map:BARK[k]}),'B'));b.castShadow=b.receiveShadow=true;b.name='bark_'+k;G.add(b);}
    SP[k]={leaf:new Batch(),bark:new Batch()};}
  return G;}
return{plant,build,update(t){U.time.value=t;},setWind(w){U.wind.value=w;},info:INFO,kinds:Object.keys(BUILD)};}
window.TreeEngine={create,setSee(a,b,on,min){SEE.uA.value.copy(a);SEE.uB.value.copy(b);SEE.uOn.value=on?1:0;if(min!=null)SEE.uMin.value=min;},SEE};})();
