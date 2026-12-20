// ---------- Foliage Engine (Paul Perth Library, lib/engines/foliage/foliage.js), embedded for the engine-built maps. Re-embed after engine changes. ----------
/* Foliage Engine (Paul Perth Library, Nov 2026) — grass tufts, flowers, bushes and trees for three.js r128.
   const F=FoliageEngine.create({scene,bounds:[x0,z0,x1,z1],heightAt,kindAt:(x,z)=>'grass'|'sand'|'path'|'water'|'none',
                                  density:{tuft:2.2,flower:.35,bush:.03,tree:.012},keepOut:(x,z)=>bool,seed:1,chunk:10,radius:40,palette});
   each frame: F.update(time,camX,camZ,{push:[x,z],reveal:[x,z,r]})  // reveal: tree crowns within r of x,z thin out so the player stays visible
   each frame: F.update(time,camX,camZ)   // builds chunks near the camera, drops far ones, sways everything in the wind
   F.setWind(strength)  F.setQuality(0..2)  F.addTree(x,z,{kind:'gum'|'pine'|'peppermint'|'palm'|'islandpine'|'teatree'|'wattle'|'saltbush'|'daisybush'|'fig'|'norfolk'|'datepalm'|'gumnut'|'maple'|'willow'|'jacaranda'|'banksia'|'grasstree'|'fanpalm'|'coconut'|'kangaroopaw'|'grevillea'|'paperdaisy',size})
   create option treeKeepOut:(x,z)=>bool keeps trees (not grass) further off rails and buildings so crowns never overhang them
   create option gammaOut:true for a host renderer with linear output (no sRGB encoding step)
   create option mix:'rottnest' = island pine and tea tree woodland with wattle, saltbush and daisy bush
   What it does: everything is instanced (one draw per kind per chunk). Tufts and flowers are crossed painted cards; bushes and tree
   crowns are leaf-card clusters with crown-shaped normals (they shade like soft balls) and cast dappled shadows through the cards.
   Grass bends from the root, crowns sway from the trunk; the wind is a travelling gust field so neighbours move together. */
(function(g){
/* gammaOut: the host renders straight to the screen with no sRGB output step (a game in gamma space); colours and textures then
   skip the sRGB->linear step so the trees look the same as in the lab. */
let GAMMA=false;const lin=h=>{const c=new THREE.Color(h);return GAMMA?c:c.convertSRGBToLinear();};const ENC=()=>GAMMA?THREE.LinearEncoding:THREE.sRGBEncoding;
function rnd(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function tuftTex(flowers,pal){const c=canvas(128,128),x=c.getContext('2d'),r=rnd(flowers?7:3);
  for(let i=0;i<40;i++){const x0=64+(r()-.5)*30,a=-Math.PI/2+(r()-.5)*1.2,l=50+r()*64;x.strokeStyle=pal.blades[(r()*pal.blades.length)|0];x.lineWidth=2.5+r()*2;x.lineCap='round';x.beginPath();x.moveTo(x0,128);
    x.quadraticCurveTo(x0+Math.cos(a)*l*.45,128+Math.sin(a)*l*.5,x0+Math.cos(a)*l,128+Math.sin(a)*l);x.stroke();}
  if(flowers)for(let i=0;i<8;i++){const fx=24+r()*80,fy=14+r()*46,col=pal.flowers[(r()*pal.flowers.length)|0];x.strokeStyle='#4f7a3a';x.lineWidth=1.6;x.beginPath();x.moveTo(fx,fy);x.lineTo(fx+(r()-.5)*6,128);x.stroke();
    x.fillStyle=col;for(let k=0;k<5;k++){const a=k/5*6.283;x.beginPath();x.arc(fx+Math.cos(a)*3.4,fy+Math.sin(a)*3.4,3,0,6.283);x.fill();}x.fillStyle='#f0b030';x.beginPath();x.arc(fx,fy,2,0,6.283);x.fill();}
  const t=new THREE.CanvasTexture(c);t.encoding=ENC();t.anisotropy=4;return t;}
function leafTex(cols,seed){const c=canvas(128,128),x=c.getContext('2d'),r=rnd(seed);for(let i=0;i<70;i++){const px=14+r()*100,py=14+r()*100;if(Math.hypot(px-64,py-64)>54)continue;const a=r()*6.283;x.save();x.translate(px,py);x.rotate(a);
    x.fillStyle=cols[(r()*cols.length)|0];x.beginPath();x.ellipse(0,0,10,4.5,0,0,6.283);x.fill();x.restore();}const t=new THREE.CanvasTexture(c);t.encoding=ENC();return t;}
const WIND=`uniform float uT,uWind;uniform vec4 uPush;vec2 windAt(vec2 p){float g=sin(p.x*.13+uT*1.1)*.5+sin(p.y*.17+uT*.8+p.x*.05)*.5;return vec2(.8,.3)*(.35+.65*(g*.5+.5))*uWind;}`;
function swayMat(map,opts){const m=new THREE.MeshLambertMaterial(Object.assign({map,alphaTest:.5,side:THREE.DoubleSide},opts.mat||{}));const U=opts.U;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=WIND+'\n'+s.vertexShader.replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\n#ifdef DOUBLE_SIDED\nvLightBack=vLightFront;vIndirectBack=vIndirectFront;\n#endif')/* both faces of a card take the front light: no black blades seen from behind */.replace('#include <begin_vertex>',`#include <begin_vertex>
    {vec4 wp=modelMatrix*instanceMatrix*vec4(transformed,1.);float k=${opts.bend};float w=pow(max(transformed.y,0.)/${opts.h.toFixed(3)},${opts.pow.toFixed(2)})*k;vec2 d=windAt(wp.xz)*w;
     d+=vec2(sin(uT*3.1+wp.x*1.7),cos(uT*2.7+wp.z*1.9))*.04*w*uWind;
     {vec2 pd=wp.xz-uPush.xy;float pl=length(pd);if(pl<uPush.z&&pl>.01)d+=pd/pl*(1.-pl/uPush.z)*.35*w*uPush.w;} /* someone walking through pushes it aside */mat3 IR=transpose(mat3(instanceMatrix));transformed+=IR*vec3(d.x,0.,d.y);}`);
    /* crowns: normals point out from the crown centre (plus a little up) so the cluster shades like one soft ball */
    if(opts.crown)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=normalize(position-vec3(0.,'+opts.cy+',0.)+vec3(0.,.35,0.));');
    /* reveal: crown leaves near the player thin out (dithered), so a character under a tree is never hidden */
    if(opts.crown){s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader='uniform vec4 uReveal;uniform float uRevealY;varying vec3 vWp;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\nif(uReveal.w>0.&&vWp.y>uRevealY){float rd=length(vWp.xz-uReveal.xy);float ra=smoothstep(uReveal.z,uReveal.z*.4,rd)*smoothstep(uRevealY,uRevealY+.6,vWp.y)*uReveal.w;if(fract(sin(dot(floor(gl_FragCoord.xy*.5),vec2(12.9898,78.233)))*43758.5453)<ra*.7)discard;}');}};
  m.customProgramCacheKey=()=>'fol'+opts.key+(opts.crown?'r':'');return m;}
function cards(n,r0,h,seed){/* crossed cards for tufts: two quads */const P=[],U=[],I=[];for(let k=0;k<n;k++){const a=k/n*Math.PI,cx=Math.cos(a)*r0,cz=Math.sin(a)*r0,b=k*4;
    [[-1,0,0,0],[1,0,1,0],[1,h,1,1],[-1,h,0,1]].forEach(([s,y,u,v])=>{P.push(cx*s,y,cz*s);U.push(u,v);});I.push(b,b+1,b+2,b,b+2,b+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const nr=g.attributes.normal;for(let i=0;i<nr.count;i++)nr.setXYZ(i,0,1,.2);return g;}
function crown(R,n,cy,seed){/* leaf cards spread over a ball of radius R at height cy */const r=rnd(seed),P=[],U=[],I=[];for(let k=0;k<n;k++){let x,y,z;do{x=r()*2-1;y=r()*2-1;z=r()*2-1;}while(x*x+y*y+z*z>1);
    const px=x*R,py=cy+y*R*.8,pz=z*R,s=R*(.45+r()*.3),a=r()*6.283,b=r()*6.283;const ax=new THREE.Vector3(Math.cos(a),0,Math.sin(a)),ay=new THREE.Vector3(Math.sin(b)*.3,1,Math.cos(b)*.3).normalize();const base=k*4;
    [[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]].forEach(([u,v,tu,tv])=>{P.push(px+ax.x*u*s+ay.x*v*s,py+ax.y*u*s+ay.y*v*s,pz+ax.z*u*s+ay.z*v*s);U.push(tu,tv);});I.push(base,base+1,base+2,base,base+2,base+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;}
function merge(geos){const P=[],U=[],N=[],I=[];let o=0;geos.forEach(g=>{const p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));U.push(u?u.getX(i):0,u?u.getY(i):0);N.push(n.getX(i),n.getY(i),n.getZ(i));}
    const ix=g.index?g.index.array:[...Array(p.count).keys()];ix.forEach(v=>I.push(v+o));o+=p.count;});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(I);return g;}
const DEFPAL={/* Rottnest palette: grey-olive heath, muted lawn blades, white and lilac island daisies */blades:['#5d6838','#6f7842','#858a50','#9c9a60','#b2aa72'],flowers:['#ffffff','#f6e27a','#c9a2f0','#f5a3c0','#ffffff','#f08a5a'],
  bush:['#3a4628','#45532e','#516236','#5d6c3e'],gum:['#4a6a44','#5a7a50','#6b8a5a','#7c9a68'],pine:['#22462e','#2c5636','#376640','#2a4a32'],pepper:['#3c6a36','#4c7c40','#5e8e4c','#6f9e56'],palm:['#3f7a3a','#4f8c44','#5f9c4e'],
  /* Rottnest natives (Paul, 14 Nov 2026; colours from his island photos): olive island pine, grey-green tea tree, wattle with yellow flowers,
     grey saltbush and daisy bush, the big settlement trees (fig, Norfolk pine) and the date palm */
  islandpine:['#3c5634','#46623c','#527044','#3e5432'],teatree:['#56664a','#627258','#6f7e62','#4c5a42'],wattle:['#4a6232','#56703a','#e3c23c','#f0d24a'],
  saltbush:['#7d8a72','#8c9a80','#9aa88e','#6f7c66'],daisybush:['#5f6e54','#6c7b60','#f4f1e6','#7a886c'],fig:['#2e5a2a','#386a32','#447a3a','#2a4e26'],
  norfolk:['#2a4a2c','#325634','#3c623c','#2a442a'],fir:['#1a3a2c','#204434','#28503c','#183428'],firwall:['#1c3c2e','#224636','#2a523e','#1a3628'],datepalm:['#6c7a48','#7c8a52','#8c9a5e'],gumnut:['#2f4c2c','#3d6038','#507a46','#f1e8c8'],maple:['#b92f1e','#d9622a','#eca23a','#9aa83a'],willow:['#5f7e34','#76943e','#8fac4e','#a9c262'],jacaranda:['#4c7a40','#9a70d0','#b48ee0','#7b52b8'],
  banksia:['#2e4a34','#3c5e40','#527654','#d6b52e'],grasstree:['#5e7030','#788a3c','#95a04c','#b3b462'],fanpalm:['#3c6c32','#4e8040','#639650'],coconut:['#4e7e32','#629440','#7aa850'],
  kangaroopaw:['#4c7e38','#5e9244','#d0202c','#e6d23a'],grevillea:['#385c36','#477044','#d8321c','#e8782a'],paperdaisy:['#809a7a','#ffffff','#f2a8c4','#f6d23a'],
  bark:{gum:'#d8cfc0',pine:'#5a3a26',pepper:'#6a4a32',palm:'#8a7458',islandpine:'#5b4632',teatree:'#8b7d6a',wattle:'#5e4a38',saltbush:'#6e6252',daisybush:'#6e6252',fig:'#8f8676',norfolk:'#6a5040',fir:'#4a3426',firwall:'#4a3426',datepalm:'#9a8462',gumnut:'#6a4838',maple:'#6e625a',willow:'#5e5444',jacaranda:'#6a5a4c',banksia:'#5a4a40',grasstree:'#2c2824',fanpalm:'#8a7a68',coconut:'#8a7050',kangaroopaw:'#5a8a3a',grevillea:'#5b4838',paperdaisy:'#5b4838'}};
/* the island mix: woodland of island pine and tea tree, with wattle, saltbush and daisy bush between (figs, Norfolk pines and palms are planted by hand near buildings) */
const ROTT_MIX=['islandpine','islandpine','islandpine','teatree','teatree','teatree','wattle','saltbush','daisybush'];
function create(o){GAMMA=!!o.gammaOut;const scene=o.scene,H=o.heightAt,K=o.kindAt,B=o.bounds,CS=o.chunk||10,RAD=o.radius||40,pal=Object.assign({},DEFPAL,o.palette||{}),D=Object.assign({tuft:2.2,flower:.35,bush:.03,tree:.012},o.density||{});
  const U={uT:{value:0},uWind:{value:o.wind==null?1:o.wind},uPush:{value:new THREE.Vector4(0,0,1.2,0)},uReveal:{value:new THREE.Vector4(0,0,0,0)},uRevealY:{value:0}};let Q=2;
  const LAYERS={tufts:true,flowers:true,bushes:true,trees:true,spinifex:false,wildflowers:true,reeds:true,heath:true,saplings:true,litter:true,fallingleaves:true,push:true};
  /* o.tuftH: grass tuft height (1 = as made); Rottnest uses .5 (Paul, 28 Nov 2026) */const TH=o.tuftH||1;
  const tuftG=cards(2,.32,.5*TH),tM=swayMat(tuftTex(false,pal),{U,bend:'.28',h:.5*TH,pow:1.6,key:'t'+(TH!==1?TH:'')}),fM=swayMat(tuftTex(true,pal),{U,bend:'.3',h:.5*TH,pow:1.6,key:'f'+(TH!==1?TH:'')});
  const bushG=crown(.55,26,.45,5),bM=swayMat(leafTex(pal.bush,11),{U,bend:'.05',h:1,pow:1,crown:true,cy:'.45',key:'b',mat:{emissive:lin('#0a1406')}});
  const spinM=swayMat(tuftTex(false,Object.assign({},pal,{blades:['#9aa878','#b8c08e','#8a9a6a','#c8c89a','#a8b080']})),{U,bend:'.35',h:.5*TH,pow:1.4,key:'sp'+(TH!==1?TH:'')});
  const wildM=swayMat(tuftTex(true,Object.assign({},pal,{flowers:['#f2c94a','#f2c94a','#e85a6a','#c9a2f0','#ffffff','#f08a3c']})),{U,bend:'.3',h:.5*TH,pow:1.6,key:'wf'+(TH!==1?TH:'')});
  const RH=TH<1?TH*.8:1;/* tall grass stays below a quokka's head when grass is lowered */const reedG=cards(3,.12,1.3*RH),reedM=swayMat(tuftTex(false,Object.assign({},pal,{blades:['#6a7a3a','#8a8a4a','#5a6a32','#a09a5a']})),{U,bend:'.45',h:1.3*RH,pow:1.3,key:'rd'+(TH!==1?RH:'')});/* tall grass and reeds follow tuftH too */
  const heathG=crown(.5,22,.35,7),heathM=swayMat(leafTex(['#8a9a88','#a8b4a0','#6f7f6a','#b8c0a8'],13),{U,bend:'.05',h:1,pow:1,crown:true,cy:'.35',key:'hz'});
  const sapG=crown(.35,16,.9,9);sapG.merge?0:0;const sapM=swayMat(leafTex(pal.pepper,17),{U,bend:'.12',h:1.2,pow:1.5,crown:true,cy:'.9',key:'sa'});const sapT=new THREE.CylinderGeometry(.03,.05,.9,6);sapT.translate(0,.45,0);
  const litG=new THREE.PlaneGeometry(.18,.1);litG.rotateX(-Math.PI/2);const litM=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:false});const litCols=['#a0662e','#c08a3a','#8a5a2a','#b8742e','#7a6a3a'].map(c=>lin(c));
  const KINDS={gum:{h:6.5,R:2.2,n:70,trunk:.22},pine:{h:7.5,R:1.6,n:60,trunk:.2,cone:true},pepper:{h:4.2,R:2,n:60,trunk:.18,droop:true},palm:{h:5.5,R:1.8,n:30,trunk:.16,fronds:true},
    /* Rottnest natives */islandpine:{h:5.6,R:1.15,n:90,trunk:.16,cone:true,tiers:7,col:true},teatree:{h:3,R:2.1,n:80,trunk:.12,flat:.55,twist:true},
    wattle:{h:2.6,R:1.6,n:70,trunk:.08,flat:.8,low:true},saltbush:{h:.9,R:.9,n:34,trunk:.04,flat:.6,low:true},daisybush:{h:1.1,R:1,n:38,trunk:.04,flat:.7,low:true},
    fig:{h:7.5,R:4.2,n:170,trunk:.55,flat:.62,wide:6},norfolk:{h:12,R:2,n:110,trunk:.22,cone:true,tiers:9,disc:true},datepalm:{h:6.5,R:2.4,n:30,trunk:.3,fronds:true},
    /* Timber Town mountain firs (Paul, 13 Dec 2026): fir = the Tree Engine's fir; firwall = this engine's own cheap instanced cone, for the
       dense forest walls round a map (no Tree Engine mapping, so it stays instanced) */fir:{h:9.5,R:1.9,n:100,trunk:.2,cone:true,tiers:8,col:true},firwall:{h:10,R:2.1,n:70,trunk:.22,cone:true,tiers:7,col:true},
    /* local natives (Paul, 20 Dec 2026): the Tree Engine draws them; these crowns are only the fallback when no Tree Engine is given */
    gumnut:{h:9.5,R:3.6,n:150,trunk:.4,flat:.72},maple:{h:7,R:3,n:130,trunk:.26,flat:.8},willow:{h:7.5,R:3.4,n:130,trunk:.36,flat:.9},jacaranda:{h:8.5,R:4,n:150,trunk:.28,flat:.5},
    banksia:{h:3.6,R:1.9,n:80,trunk:.18,flat:.7,twist:true},grasstree:{h:3,R:1.5,n:60,trunk:.25,flat:.5,low:true},fanpalm:{h:9.5,R:2.4,n:30,trunk:.28,fronds:true},coconut:{h:8.4,R:2.6,n:30,trunk:.28,fronds:true},
    kangaroopaw:{h:1.6,R:.7,n:26,trunk:.03,flat:.9,low:true},grevillea:{h:1.5,R:1,n:44,trunk:.04,flat:.8,low:true},paperdaisy:{h:.8,R:.8,n:36,trunk:.03,flat:.6,low:true}};
  const TR={};for(const k in KINDS){const s=KINDS[k];let cg;
    if(s.cone){const parts=[],nt=s.tiers||5;for(let t=0;t<nt;t++){const f=t/nt,y=s.h*(s.col?.12:.35)+f*s.h*(s.col?.82:.65),R=s.R*(s.col?(1-f*.7):nt>5?(1-f*.8):(1-t*.17));const c=crown(R,Math.round(s.n/nt),0,20+t+k.length);
        /* Norfolk pine: thin flat discs (tiers of branches); island pine: a narrow dense column */if(s.disc)c.scale(1,.28,1);c.translate(0,y,0);parts.push(c);}cg=merge(parts);}
    else if(s.flat){/* low wide crowns: tea tree thickets, wattle, saltbush and daisy bush; the fig spreads several crowns wide */const parts=[],m=crown(s.R,Math.round(s.n*(s.wide?.4:.7)),0,30+k.length);m.scale(1,s.flat,1);m.translate(0,s.h*(s.low?.55:.7),0);parts.push(m);
      const nw=s.wide||(s.twist?3:2);for(let t=0;t<nw;t++){const a=t/nw*6.283+.4,c=crown(s.R*(s.wide?.55:.62),Math.round(s.n*(s.wide?.6:.3)/nw*(s.wide?1:1.6)),0,40+t+k.length);c.scale(1,s.flat,1);c.translate(Math.cos(a)*s.R*(s.wide?.75:.55),s.h*(s.low?.45:.6),Math.sin(a)*s.R*(s.wide?.75:.55));parts.push(c);}cg=merge(parts);}
    else if(s.fronds){const P=[],U2=[],I=[];for(let f=0;f<9;f++){const a=f/9*6.283,base=f*4,L=s.R*1.4,dx=Math.cos(a),dz=Math.sin(a);[[0,s.h,0,0,0],[dx*L,s.h-.9,dz*L,1,0],[dx*L-dz*.35,s.h-.7,dz*L+dx*.35,1,1],[-dz*.35,s.h+.1,dx*.35,0,1]].forEach(([x,y,z,u,v])=>{P.push(x,y,z);U2.push(u,v);});I.push(base,base+1,base+2,base,base+2,base+3);}
      cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));cg.setAttribute('uv',new THREE.Float32BufferAttribute(U2,2));cg.setIndex(I);cg.computeVertexNormals();}
    else{const parts=[crown(s.R,s.n,s.h*.72,30+k.length)];for(let t=0;t<3;t++){const a=t*2.1;const c=crown(s.R*.6,Math.round(s.n*.3),0,40+t);c.translate(Math.cos(a)*s.R*.7,s.h*(s.droop?.55:.62),Math.sin(a)*s.R*.7);parts.push(c);}cg=merge(parts);}
    const lt=leafTex(pal[k]||pal.gum,60+k.length);const cm=swayMat(lt,{U,bend:'.12',h:s.h,pow:2,crown:true,cy:(s.h*.7).toFixed(2),key:'c'+k,mat:{emissive:lin('#081004')}});
    const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:lt,alphaTest:.5});
    const th=s.h*(s.low?.45:s.flat?.62:.78);const tg=new THREE.CylinderGeometry(s.trunk*.6,s.trunk,th,7);tg.translate(0,th/2,0);if(s.twist)tg.rotateZ(.12);const tm=new THREE.MeshLambertMaterial({color:lin(pal.bark[k])});
    TR[k]={s,cg,cm,dm,tg,tm};}
  /* Tree Engine trees (Paul, 5 Dec 2026: 'ต้นไม้ใน builder ใช้จาก tree engine ใหม่ทั้งหมด'): with o.treeEngine (the TreeEngine namespace)
     every tree this engine grows or is given with addTree is the Tree Lab's tree, sized to this engine's own height for the kind.
     Palms stay this engine's own (the Tree Engine has none). Each chunk is one Tree Engine group (a few draws); placed trees share one. */
  const TEN=o.treeEngine||null,TEK=TEN?{gum:['gum',9.6],pine:['pine',11.5],pepper:['pep',6.6],peppermint:['pep',6.6],islandpine:['islandpine',8],teatree:['teatree',4.4],
    wattle:['wattle',3.6],saltbush:['saltbush',1],daisybush:['bush',1.7],fig:['fig',9.5],norfolk:['norfolk',15.5],palm:['palm',8.4],datepalm:['palm',8.4],fir:['fir',13],gumnut:['gumnut',10.6],maple:['maple',8.2],willow:['willow',8],jacaranda:['jacaranda',9.6],banksia:['banksia',4.4],grasstree:['grasstree',4.4],fanpalm:['fanpalm',9.8],coconut:['coconut',8.4],kangaroopaw:['kangaroopaw',2],grevillea:['grevillea',1.8],paperdaisy:['paperdaisy',.9]}:{},TEbuf=[],TElive=new Set();
  /* speed (Paul, 5 Dec 2026: 'map rottnest ช้ามาก'): one Tree Engine per density, shared by every chunk. A new one per chunk painted
     all its leaf and bark textures again each time a chunk loaded (a hitch while walking) and never freed them. */
  const TEc={};function teOf(){const d=Q===0?.4:Q===1?.6:.9;if(!TEc[d]){TEc[d]=TEN.create({gammaOut:GAMMA,density:d});TElive.add(TEc[d]);}return TEc[d];}
  function teGroup(list,seed){if(!TEN||!list.length)return null;const TE=teOf();
    list.forEach((e,i)=>{const k=e[0],m=TEK[k];if(!m)return;const hh=(KINDS[k]?KINDS[k].h:6)*(e[5]||1);TE.plant(m[0],e[1],e[2],e[3],(seed+i*131)|0,hh/m[1]);});
    const g=TE.build();if(TE.info)TE.info.length=0;g.__pxSkip=1;g.traverse(m=>{m.__pxSkip=1;if(m.isMesh){m.frustumCulled=true;m.geometry.computeBoundingSphere();}});scene.add(g);g.__te=TE;
    g.count=list.length;g.dispose=()=>{g.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.dispose();if(m.customDepthMaterial)m.customDepthMaterial.dispose();}});};return g;}
  let EXT=[],extG=null,extDirty=false;
  const chunks=new Map(),extra=[];
  function inst(geo,mat,list,shadow,depth){if(!list.length)return null;const im=new THREE.InstancedMesh(geo,mat,list.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);
    list.forEach((e,i)=>{q.setFromAxisAngle(Y,e[3]);m4.compose(new THREE.Vector3(e[0],e[1],e[2]),q,new THREE.Vector3(e[4],e[4]*(e[5]||1),e[4]));im.setMatrixAt(i,m4);});
    im.receiveShadow=true;im.castShadow=!!shadow;if(depth)im.customDepthMaterial=depth;im.frustumCulled=false;im.__pxSkip=1;scene.add(im);return im;}
  function build(ci,cj){const r=rnd((ci*73856093)^(cj*19349663)^(o.seed||1)),L={t:[],f:[],b:[]},T={};for(const k in TR)T[k]=[];const area=CS*CS;
    const place=(n,cb)=>{for(let k=0;k<n;k++){const x=(ci+r())*CS,z=(cj+r())*CS;if(x<B[0]||x>B[2]||z<B[1]||z>B[3])continue;if(o.keepOut&&o.keepOut(x,z))continue;cb(x,z,K(x,z));}};
    const qm=Q===0?.35:Q===1?.65:1;
    place(Math.round(area*D.tuft*qm),(x,z,k)=>{if(k!=='grass')return;L.t.push([x,H(x,z),z,r()*6.28,.7+r()*.6,.8+r()*.5]);});
    place(Math.round(area*D.flower*qm),(x,z,k)=>{if(k!=='grass')return;L.f.push([x,H(x,z),z,r()*6.28,.7+r()*.4,1]);});
    place(Math.round(area*D.bush+r()),(x,z,k)=>{if(k!=='grass')return;L.b.push([x,H(x,z)-.05,z,r()*6.28,.7+r()*.7,.8+r()*.3]);});
    place(Math.round(area*D.tree+r()*.6),(x,z,k)=>{if(k!=='grass')return;if(o.treeKeepOut&&o.treeKeepOut(x,z))return;const ks=o.treeKinds||(o.mix==='rottnest'?ROTT_MIX:['gum','pepper','pine']);const kk=ks[(r()*ks.length)|0];T[kk].push([x,H(x,z),z,r()*6.28,.75+r()*.5,1]);});
    const X={sp:[],wf:[],rd:[],hz:[],sa:[],lit:[]};
    if(LAYERS.spinifex)place(Math.round(area*1.2*qm),(x,z,k)=>{if(k!=='sand')return;const h=H(x,z);if(h<.25)return;X.sp.push([x,h,z,r()*6.28,.8+r()*.6,.7+r()*.4]);});
    if(LAYERS.wildflowers)place(Math.round(area*.9*qm),(x,z,k)=>{if(k!=='grass')return;const n=Math.sin(x*.21+Math.sin(z*.17)*2)*Math.cos(z*.19+x*.07);if(n<.45)return;X.wf.push([x,H(x,z),z,r()*6.28,.6+r()*.4,1]);});
    if(LAYERS.reeds)place(Math.round(area*.8*qm),(x,z,k)=>{const h=H(x,z);if(h<-.05||h>.35||k!=='grass')return;X.rd.push([x,h,z,r()*6.28,.7+r()*.5,1]);});
    if(LAYERS.heath)place(Math.round(area*.05+r()),(x,z,k)=>{if(k!=='grass')return;const h=H(x,z);if(h<.3||h>1.6)return;X.hz.push([x,h-.04,z,r()*6.28,.8+r()*.8,.7+r()*.3]);});
    if(LAYERS.saplings)place(Math.round(area*.025+r()*.5),(x,z,k)=>{if(k!=='grass')return;X.sa.push([x,H(x,z),z,r()*6.28,.7+r()*.6,1]);});
    if(!LAYERS.tufts)L.t.length=0;if(!LAYERS.flowers)L.f.length=0;if(!LAYERS.bushes)L.b.length=0;if(!LAYERS.trees)for(const k in T)T[k].length=0;
    if(LAYERS.litter)for(const k in T)T[k].forEach(e=>{const n=Math.round(30*e[4]*qm),R=KINDS[k].R*e[4];for(let i=0;i<n;i++){const a=r()*6.28,d=Math.sqrt(r())*R*1.1;X.lit.push([e[0]+Math.cos(a)*d,0,e[2]+Math.sin(a)*d,r()*6.28,.8+r()*.6,1]);}});
    X.lit.forEach(e=>{e[1]=H(e[0],e[2])+.012;});
    const ms=[inst(tuftG,tM,L.t),inst(tuftG,fM,L.f),inst(bushG,bM,L.b,true),inst(tuftG,spinM,X.sp),inst(tuftG,wildM,X.wf),inst(reedG,reedM,X.rd),inst(heathG,heathM,X.hz,true),inst(sapT,TR.pepper.tm,X.sa,true),inst(sapG,sapM,X.sa,true)];
    {const li=inst(litG,litM,X.lit);if(li){for(let i=0;i<X.lit.length;i++)li.setColorAt(i,litCols[i%litCols.length]);li.instanceColor.needsUpdate=true;li.receiveShadow=true;ms.push(li);}}for(const k in T){if(!T[k].length)continue;if(TEK[k]){TEbuf.push(...T[k].map(e=>[k].concat(e)));continue;}ms.push(inst(TR[k].tg,TR[k].tm,T[k],true),inst(TR[k].cg,TR[k].cm,T[k],true,TR[k].dm));}
    if(TEbuf.length){const g=teGroup(TEbuf,ci*7919+cj*104729);TEbuf.length=0;if(g)ms.push(g);}
    return ms.filter(Boolean);}
  // falling leaves: a cloud of little spinning leaves drifting down with the wind near the camera
  const FL=(()=>{const n=120,g=new THREE.PlaneGeometry(.09,.05),m=new THREE.MeshLambertMaterial({color:lin('#b8742e'),side:THREE.DoubleSide}),im=new THREE.InstancedMesh(g,m,n);im.frustumCulled=false;const P=[];const rr=rnd(77);
    for(let i=0;i<n;i++){P.push({x:(rr()-.5)*30,y:rr()*6,z:(rr()-.5)*30,s:rr()*6,v:.3+rr()*.4});im.setColorAt(i,litCols[i%litCols.length]);}im.instanceColor.needsUpdate=true;scene.add(im);return{im,P};})();
  let lx=1e9,lz=1e9,cx0=0,cz0=0;
  return{uniforms:U,
    update(t,x,z,op){U.uT.value=t;cx0=x;cz0=z;op=op||{};if(extDirty){extDirty=false;if(extG){scene.remove(extG);extG.dispose();}extG=teGroup(EXT,4242);}TElive.forEach(TE=>TE.update(t));if(op.reveal){/* given in the host group's own coordinates; the shader works in world space (the host may be scaled or mirrored) */const v=new THREE.Vector3(op.reveal[0],H(op.reveal[0],op.reveal[1])+.7/* only leaves above a small character's head thin out */,op.reveal[1]);scene.updateWorldMatrix(true,false);v.applyMatrix4(scene.matrixWorld);U.uReveal.value.set(v.x,v.z,op.reveal[2]||2.6,1);U.uRevealY.value=v.y;}else U.uReveal.value.w=0;if(op.push&&LAYERS.push){/* world space too (mirrored or scaled hosts) */const v=new THREE.Vector3(op.push[0],0,op.push[1]);scene.updateWorldMatrix(true,false);v.applyMatrix4(scene.matrixWorld);U.uPush.value.set(v.x,v.z,1.2,1);}else U.uPush.value.w=0;
      {const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),w=U.uWind.value;FL.im.visible=LAYERS.fallingleaves;if(FL.im.visible)FL.P.forEach((p,i)=>{p.y-=p.v*.016;p.x+=.8*w*.016*2;p.z+=.3*w*.016*2;if(p.y<H(cx0+p.x,cz0+p.z)){p.y=4+Math.random()*3;p.x=(Math.random()-.5)*30;p.z=(Math.random()-.5)*30;}
        e.set(t*2+p.s,t*1.3+p.s,t*1.7);q.setFromEuler(e);m4.compose(new THREE.Vector3(cx0+p.x+Math.sin(t+p.s)*.4,p.y,cz0+p.z),q,new THREE.Vector3(1,1,1));FL.im.setMatrixAt(i,m4);});FL.im.instanceMatrix.needsUpdate=true;}if(Math.hypot(x-lx,z-lz)<3)return;let made=0;const BUD=(typeof window!=='undefined'&&window.__FOLBUD)||4;/* chunks built per update: the game sets 1 so new ground never hitches */
      const i0=Math.floor((x-RAD)/CS),i1=Math.floor((x+RAD)/CS),j0=Math.floor((z-RAD)/CS),j1=Math.floor((z+RAD)/CS);
      for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i+','+j;if(chunks.has(k)||made>=BUD)continue;if((i+1)*CS<B[0]||i*CS>B[2]||(j+1)*CS<B[1]||j*CS>B[3]){chunks.set(k,[]);continue;}chunks.set(k,build(i,j));made++;}
      if(made>=BUD)lx=1e9;else{lx=x;lz=z;}
      chunks.forEach((ms,k)=>{const[i,j]=k.split(',').map(Number);if(Math.hypot((i+.5)*CS-x,(j+.5)*CS-z)>RAD+CS*2){ms.forEach(m=>{scene.remove(m);m.dispose();});chunks.delete(k);}});},
    layers:Object.keys(LAYERS),setLayer(n,on){LAYERS[n]=!!on;if(n!=='fallingleaves'&&n!=='push')this.setQuality(Q);},
    setWind:w=>{U.uWind.value=w;},
    /* drop every built chunk so they grow again (after the host adds a no-grow place, e.g. a new shop) */refresh(){chunks.forEach(ms=>ms.forEach(m=>{scene.remove(m);m.dispose();}));chunks.clear();lx=1e9;},setQuality(q){Q=q;chunks.forEach(ms=>ms.forEach(m=>{scene.remove(m);m.dispose();}));chunks.clear();lx=1e9;},
    /* many trees of one of this engine's own kinds as one instanced pair (forest walls): list [[x,z,size,rot],...] */
    addTrees(kind,list){const k=TR[kind];if(!k||!list.length)return;const e=list.map(q=>[q[0],H(q[0],q[1]),q[1],q[3]==null?Math.random()*6.28:q[3],q[2]||1,1]);extra.push(inst(k.tg,k.tm,e,true),inst(k.cg,k.cm,e,true,k.dm));},
    addTree(x,z,op){op=op||{};if(TEK[op.kind||'gum']){EXT.push([op.kind||'gum',x,H(x,z),z,op.rot||0,op.size||1]);extDirty=true;return;}const k=TR[op.kind||'gum'];const e=[[x,H(x,z),z,op.rot||0,op.size||1,1]];extra.push(inst(k.tg,k.tm,e,true),inst(k.cg,k.cm,e,true,k.dm));},
    count(){let n=0;chunks.forEach(ms=>ms.forEach(m=>n+=m.count));return n;}};}
g.FoliageEngine={create};})(typeof window!=='undefined'?window:this);
