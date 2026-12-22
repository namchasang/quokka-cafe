/* ===== Hero view (Paul, 22 Dec 2026: 'ทำ Look Lab ?heroview ที่ Wildflower Plains ด้วยมุม 25 องศา (ตอนสู้ 35)') =====
   Look Lab ?heroview (remembered qc-heroview, ?noheroview clears). HEROVIEW_LIVE=false. window.__HERO. Maps: 'bflow' Wildflower Plains and 'fern' Fern Falls (Paul, same day: 'ลองทำของ map ?ferngorge ด้วย'; link ?heroview&ferngorge&fern, signed in); every other map and
   every player without the flag is untouched (nothing below the flag check runs). Try-out page: artifact 1b78e2d8 'Kip golden meadow look lab'.
   1. camera: low and behind Kip, 25 degrees while walking, 35 and further back in a fight (body.combatOnFoot). Drag the right side of the screen
      (or the right mouse button) to look round, tilt stays 20-35; it swings behind Kip by itself while he walks; in a fight it only turns to keep the monster in front.
   2. ground + grass: own ground mesh on the map's own heights, wind grass as real blades in cells (only cells in view are drawn), golden with green
      patches, bends round Kip; in a fight the grass near Kip drops low so ground warnings show.
   3. sky dome, far ranges, golden light by day; follows the game's night. The game is drawn without an sRGB step, so shader colours here are raw sRGB.
      Fern Falls keeps the Stream & Falls Engine's own ground, water and flowers: it gets the camera, near grass, sky, far ranges and a forest ring outside the map edge.
   4. a small button on the right edge switches to the old camera to compare and shows tilt and fps. */
var HEROVIEW_LIVE=false;
const HERO=(function(){const q=location.search+location.hash;
  try{if(/[?&#]noheroview\b/.test(q))localStorage.removeItem('qc-heroview');else if(/[?&#]heroview\b/.test(q))localStorage.setItem('qc-heroview','1');}catch(e){}
  let lab=false;try{lab=localStorage.getItem('qc-heroview')==='1';}catch(e){}
  const HV={on:HEROVIEW_LIVE||lab,act:false,Z:null,zones:{},cam:true,walkDeg:25,fightDeg:35,min:20,max:35,dist:6.4,fightDist:9,fov:46,lift:.18,fight:0,pitch:25};
  if(!HV.on)return HV;
  if(typeof EDGES==='undefined'||!EDGES.maps||typeof TRIP_BUILD==='undefined'){HV.on=false;return HV;}
  const W=220,HN=441,MW=120,NC=6,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
  const h2=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);};
  const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return lerp(lerp(h2(i,j),h2(i+1,j),f),lerp(h2(i,j+1),h2(i+1,j+1),f),g);};
  const fbm=(x,y)=>vn(x,y)*.6+vn(x*2.1+5,y*2.1)*.28+vn(x*4.3,y*4.3+9)*.12;
  const V3=h=>new THREE.Color(h);
  const U={tH:{value:null},tM:{value:null},uT:{value:0},uC:{value:new THREE.Vector2()},uK:{value:new THREE.Vector3()},uSunD:{value:new THREE.Vector3(-.78,.6,-.12).normalize()},uGlow:{value:V3('#ffd28a')},uDay:{value:1},uFight:{value:0},uG1:{value:V3('#71933a')},uG2:{value:V3('#a9bf4e')},uY1:{value:V3('#cf9a3c')},uY2:{value:V3('#f2cc62')}};
  const c3r=h=>{const c=new THREE.Color(h);return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;};
  const COMMON=`uniform sampler2D tH;uniform sampler2D tM;uniform float uT;uniform vec3 uG1,uG2,uY1,uY2;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
vec4 land(vec2 p){vec4 m=texture2D(tM,clamp(p/${MW}.+.5,0.,1.));return vec4(texture2D(tH,((p+${W/2}.)*2.+.5)/${HN}.).r,m.r,m.g,m.b);}
float cloudy(vec2 p){float c=n2(p*.022+vec2(uT*.018,uT*.007))*.7+n2(p*.06+vec2(uT*.03,0.))*.3;return mix(.8,1.04,smoothstep(.36,.54,c));}
vec3 meadow(vec2 p,float gold){float a=n2(p*.16),b=n2(p*.55+9.);return mix(mix(uG1,uG2,a*.7+b*.3),mix(uY1,uY2,a*.55+b*.45),gold);}\n`;
  /* 'lin' maps (Wildflower Plains) are lit like the try-out page: colours linear, lamp ratios below, sRGB written before the fog. Fern Falls stays raw to match its engine. */
  Object.assign(U,{uSunR:{value:new THREE.Vector3(1,1,1)},uHemR:{value:new THREE.Vector3(1,1,1)}});const gl3=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return`vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;};
  const linPatch=s=>{if(!s.uniforms.uSunR)Object.assign(s.uniforms,{uSunR:U.uSunR,uHemR:U.uHemR});s.vertexShader='uniform vec3 uSunR,uHemR;\n'+s.vertexShader.replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\nvLightFront*=uSunR;vIndirectFront*=uHemR;\n#ifdef DOUBLE_SIDED\nvLightBack*=uSunR;vIndirectBack*=uHemR;\n#endif\n');
    s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.rgb=pow(max(gl_FragColor.rgb,vec3(0.)),vec3(.4545));\n#include <fog_fragment>');};
  const SKYU={uSunD:U.uSunD,uGlow:U.uGlow,uT:U.uT,uTop:{value:new THREE.Color()},uHor:{value:new THREE.Color()}};
  function field(Z,o){const {G0,FIELD}=Z,LN=Z.o.lin,c3=LN?gl3:c3r;let s=o.seed;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;},pos=[],aT=[],aB=[],idx=[],uSn={value:new THREE.Vector2()};
    if(o.flower){pos.push(-.012,0,0,.012,0,0,0,1,0);aT.push(0,0,.93);aB.push(0,0,0);idx.push(0,1,2);
      for(let k=0;k<5;k++){const a=k/5*Math.PI*2,q=pos.length/3,w=.52;[[0,0],[a-w,.6],[a,1],[a+w,.6]].forEach(([an,ra],n)=>{pos.push(Math.cos(an)*ra*.07,1+(n?.035:-.01),Math.sin(an)*ra*.07);aT.push(1);aB.push(n?1:2);});idx.push(q,q+1,q+2,q,q+2,q+3);}}
    else for(let b=0;b<o.blades;b++){const a=r()*6.283,dd=Math.sqrt(r())*o.rad,ya=r()*6.283,w=o.w*(.7+r()*.6),h=.6+r()*.5,le=(.12+r()*.34)*h,q=pos.length/3,cx=Math.cos(a)*dd,cz=Math.sin(a)*dd,dx=Math.cos(ya),dz=Math.sin(ya),lx=Math.cos(a)*le,lz=Math.sin(a)*le,c=r();
      [[0,1],[.55,.8]].forEach(([t,k])=>{for(const e of[-1,1]){pos.push(cx+dx*w*k*e+lx*t*t,t*h,cz+dz*w*k*e+lz*t*t);aT.push(t);aB.push(c);}});pos.push(cx+lx,h,cz+lz);aT.push(1);aB.push(c);idx.push(q,q+1,q+2,q+2,q+1,q+3,q+2,q+3,q+4);}
    const at=(a,n)=>new THREE.Float32BufferAttribute(a,n),A={position:at(pos,3),normal:at(pos.map((_,i)=>i%3===1?1:0),3),aT:at(aT,1),aB:at(aB,1)};
    const m=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uSn});
      s.vertexShader='uniform vec2 uSn;attribute vec4 aO;attribute float aT;attribute float aB;uniform vec2 uC;uniform vec3 uK;uniform vec3 uSunD;uniform vec3 uGlow;uniform float uDay;uniform float uFight;varying vec3 vCol;\n'+COMMON+s.vertexShader
      .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
      .replace('#include <begin_vertex>',`vec2 wp=mod(aO.xy-uSn,${o.S.toFixed(1)})+uSn-${(o.S/2).toFixed(1)};vec4 L=land(wp);float dd=length(wp-uC);float sc=1.-smoothstep(${(o.S*.33).toFixed(1)},${(o.S*.42).toFixed(1)},dd);${o.near?`sc*=smoothstep(${o.near-7}.,${o.near}.,dd);`:''}
        sc*=step(L.y,.15+aO.z*.35)*step(L.w,.3+aO.z*.4);float a=aO.w*6.283;mat2 ro=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 transformed=position;transformed.xz*=ro;
        ${o.flower?`float cl=n2(wp*.26+50.);sc*=step(.5,cl+aO.z*.16);float hh=(.4+.3*aO.w+L.z*.3)*sc;transformed.xz*=sc*(1.+.9*aO.z);`
          :`float hh=mix(.3+.26*aO.w,.62+.36*aO.w,L.z)*(.8+.5*n2(wp*.3))*sc*${(o.tall||1).toFixed(2)};transformed.xz*=mix(.6,1.,sc)*(.8+.4*aO.z);`}
        hh*=1.-uFight*${(Z.o.sink||.72).toFixed(2)}*(1.-smoothstep(9.,15.,length(wp-uK.xz)));transformed.y*=hh;
        float gust=n2(wp*.09-vec2(uT*.55,uT*.3));float wv=(gust-.35)*.75+.1*sin(uT*2.6+wp.x*.8+wp.y*.6+aO.w*6.);float bend=aT*aT*hh;transformed.x+=wv*bend*.8;transformed.z+=wv*bend*.4;
        vec2 kd=wp${o.flower?'':'+transformed.xz'}-uK.xz;float kl=length(kd);float ps=1.-smoothstep(.15,1.,kl);transformed.xz+=kd/max(kl,.05)*ps*.45*aT;transformed.y*=1.-ps*.55;
        transformed.xz+=wp;transformed.y+=L.x-.03;vec3 gc=meadow(wp,L.z);
        ${o.flower?`float ty=n2(wp*.12+80.);vec3 fc=ty<.42?${c3('#f58fbb')}:ty<.55?${c3('#fff7ea')}:ty<.68?${c3('#f8d440')}:${c3('#b48af0')};vCol=aT<.95?gc*(.6+aT*.4):(aB>1.5?${c3('#ffd84a')}:fc*(.9+.2*aO.z));`
          :`vCol=gc*mix(${LN?'.42':'.66'},${LN?'1.22':'1.14'},aT)*(.9+.2*aB);vCol*=1.+aT*smoothstep(.45,.8,gust)*${LN?'.3':'.2'};`}
        vec3 vd=normalize((modelMatrix*vec4(transformed,1.)).xyz-cameraPosition);vCol+=uGlow*vCol*pow(max(dot(vd,uSunD),0.),3.)*aT*.5*uDay;vCol*=cloudy(wp);if(sc<.02)transformed.y-=50.;`)
      .replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\nvLightBack=vLightFront;vIndirectBack=vIndirectFront;');
      s.fragmentShader='varying vec3 vCol;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vCol;');if(LN)linPatch(s);};
    m.customProgramCacheKey=()=>'hero'+Z.id+o.seed;const cs=o.S/NC,per=Math.round(o.n/NC/NC),cells=[];
    for(let i=0;i<NC;i++)for(let j=0;j<NC;j++){const g=new THREE.InstancedBufferGeometry();g.setIndex(idx);for(const k in A)g.setAttribute(k,A[k]);const off=new Float32Array(per*4);for(let n=0;n<per;n++){off[n*4]=(i+r())*cs;off[n*4+1]=(j+r())*cs;off[n*4+2]=r();off[n*4+3]=r();}
      g.setAttribute('aO',new THREE.InstancedBufferAttribute(off,4));g.instanceCount=per;g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e4);const M=new THREE.Mesh(g,m);M.frustumCulled=false;M.receiveShadow=true;M.raycast=()=>{};G0.add(M);cells.push({M,x:(i+.5)*cs,z:(j+.5)*cs});}
    FIELD.push({cells,per,cs,S:o.S,near:o.near||0,uSn});}
  function Zone(id,o){const Cm=EDGES.maps[id];if(!Cm||!Cm.d||!TRIP_BUILD[id]||HV.zones[id])return;const Z=HV.zones[id]={id,o,Cm,CX:Cm.CX,G0:null,DOME:null,HILLS:[],FIELD:[],tH:null,tM:null},E1=o.edge;
    Z.outH=(x,z)=>{const r=Math.max(0,Math.hypot(x,z)-60);return Cm.gH(clamp(x,-E1,E1),clamp(z,-E1,E1))+Math.pow(r,1.35)*(o.rise||.018)*(.5+vn(x*.03+9,z*.03));};
    o.prep&&o.prep(Cm);const b0=TRIP_BUILD[id];TRIP_BUILD[id]=function(){const r=b0.apply(this,arguments);try{const t0=performance.now();build(Z);console.log('HEROVIEW built '+id+' '+Math.round(performance.now()-t0)+' ms');}catch(e){console.error('heroview build',e);}return r;};}
  function build(Z){const {o,Cm,HILLS,outH}=Z,CX=Z.CX,LN=o.lin,c3=LN?gl3:c3r,MN=o.maskN||512,G0=Z.G0=new THREE.Group();G0.name='heroview';G0.position.set(CX,0,0);Cm.T.G.add(G0);o.pre&&o.pre(Z,G0,Cm);
    const hf=THREE.DataUtils.toHalfFloat,hd=new Uint16Array(HN*HN*4);for(let j=0;j<HN;j++)for(let i=0;i<HN;i++)hd[(j*HN+i)*4]=hf(outH(i/2-W/2,j/2-W/2));
    const HT=Z.tH=new THREE.DataTexture(hd,HN,HN,THREE.RGBAFormat,THREE.HalfFloatType);HT.magFilter=HT.minFilter=THREE.LinearFilter;HT.needsUpdate=true;
    const md=new Uint8Array(MN*MN*4);for(let j=0;j<MN;j++)for(let i=0;i<MN;i++){const x=(i+.5)/MN*MW-MW/2,z=(j+.5)/MN*MW-MW/2,k=(j*MN+i)*4,m=o.mask(x,z,Cm);
      let ko=m[2];for(const s of Cm.solids){if(LN&&s[2]-s[0]<2.3&&s[3]-s[1]<2.3)continue;/* grass grows up to the foot of stones, hay and fences */const e=Math.max(s[0]-x,x-s[2],s[1]-z,z-s[3]);if(e<.9)ko=Math.max(ko,1-sst(.1,.9,e));}md[k]=255*m[0];md[k+1]=255*m[1];md[k+2]=255*ko;md[k+3]=255;}
    const MT=Z.tM=new THREE.DataTexture(md,MN,MN,THREE.RGBAFormat);MT.magFilter=MT.minFilter=THREE.LinearFilter;MT.needsUpdate=true;
    {const g=new THREE.PlaneGeometry(W,W,W,W);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,outH(p.getX(i),p.getZ(i))-(o.ring?.12:0));
      if(o.ring){const A=g.index.array,ix=[],inn=n=>Math.abs(p.getX(n))<o.edge&&Math.abs(p.getZ(n))<o.edge;for(let i=0;i<A.length;i+=3)if(!(inn(A[i])&&inn(A[i+1])&&inn(A[i+2])))ix.push(A[i],A[i+1],A[i+2]);g.setIndex(ix);}g.computeVertexNormals();
      const m=new THREE.MeshLambertMaterial();m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec2 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position.xz;');
        s.fragmentShader='varying vec2 vP;\n'+COMMON+s.fragmentShader.replace('#include <color_fragment>',`vec4 L=land(vP);vec3 c=meadow(vP,L.z)*(${LN?'.62+.3':'.76+.2'}*n2(vP*vec2(7.,3.)));
        vec3 dirt=mix(${c3(LN?'#a96f45':'#c07a50')},${c3(LN?'#dba877':'#dfa676')},n2(vP*.9)*.5+n2(vP*4.)*.35+n2(vP*17.)*.2);dirt=mix(dirt,${c3('#e2c8a4')},smoothstep(.84,.93,n2(vP*11.+3.))*.5);dirt*=1.-.14*smoothstep(.6,.95,n2(vP*2.3+40.));
        vec3 rock=mix(${c3('#a9826c')},${c3('#d8b49a')},n2(vP*1.1)*.5+n2(vP*5.)*.35+n2(vP*19.)*.15)*mix(.72,1.,smoothstep(0.,.08,abs(n2(vP*.8+4.)-.5)));
        c=mix(c,rock,smoothstep(.35,.7,L.w));c=mix(c,dirt,smoothstep(.25,.75,L.y+(n2(vP*3.)-.5)*.5));diffuseColor.rgb=c*cloudy(vP);`);if(LN)linPatch(s);};m.customProgramCacheKey=()=>'heroG'+Z.id;
      const M=new THREE.Mesh(g,m);M.receiveShadow=true;G0.add(M);}
    o.hills.forEach(([r,hh,c],k)=>{const n=150,v=[],ix=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,t=o.hillY+hh*(.2+.9*vn(Math.cos(a)*3+k*9+20,Math.sin(a)*3+20)*(.7+.5*vn(Math.cos(a)*9+40,Math.sin(a)*9+k+40)));v.push(Math.cos(a)*r*.8,-8,Math.sin(a)*r*.8,Math.cos(a)*r,t,Math.sin(a)*r);if(i<n){const q=i*2;ix.push(q,q+1,q+2,q+2,q+1,q+3);}}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);const m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,fog:false});HILLS.push([m,new THREE.Color(c),.25+k*.2]);G0.add(new THREE.Mesh(g,m));});
    const DOME=Z.DOME=new THREE.Mesh(new THREE.SphereGeometry(380,40,20),new THREE.ShaderMaterial({uniforms:SKYU,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 vD;uniform vec3 uSunD,uTop,uHor,uGlow;uniform float uT;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=n(p)*a;p=p*2.03+7.;a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(uHor,uTop,1.-exp(-y*4.2));float s=max(dot(d,uSunD),0.);c+=uGlow*uHor*(pow(s,6.)*.18+pow(s,60.)*.3);
vec2 p=d.xz/(d.y+.16)*1.1+uT*.006;float a=fb(p),b=fb(p+uSunD.xz*.16);c=mix(c,mix(uHor*.92,min(uHor*1.12,vec3(1.)),clamp(.6+(a-b)*3.,0.,1.)),smoothstep(.5,.64,a)*smoothstep(0.,.1,d.y)*.9);gl_FragColor=vec4(min(c,1.),1.);}`}));
    DOME.renderOrder=-20;DOME.frustumCulled=false;DOME.raycast=()=>{};G0.add(DOME);
    o.fields.forEach(f=>field(Z,f));o.after&&o.after(Z,G0,Cm);G0.traverse(q=>{q.__pxSkip=1;q.__islKeep=1;q.__engSkip=1;});}
  /* ---- Wildflower Plains: own ground, golden and green, gentle swells away from the path, the outcrop, the honey stall and the edges ---- */
  {const ROCK=[-12,-14],KI=[30,-10];let PT=[];const dPath=(x,z)=>{let m=99;PT.forEach(P=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],vx=b[0]-a[0],vz=b[1]-a[1],t=clamp(((x-a[0])*vx+(z-a[1])*vz)/(vx*vx+vz*vz||1),0,1);m=Math.min(m,Math.hypot(x-a[0]-vx*t,z-a[1]-vz*t));}});return m;};
   const MAIN=[[46,0],[37,1.6],[28,-1.4],[19,1.2],[10,-2.6],[2,-2.2],[-6,2.4],[-15,5.6],[-24,3.2],[-33,.6],[-43,3]],SIDE=[[2,-2.2],[-2,-6],[-2,-10]];/* main path east to west, and the branch to the granite outcrop */
   HV.kit={vn,fbm,sst,gl3,COMMON,U,linPatch,dPath,MAIN,low:()=>GQ()[0]==='l'};
   Zone('bflow',{lin:1,edge:58,rise:.03,hillY:2,hills:[[150,15,'#b5b567'],[215,28,'#a3ab78'],[290,44,'#a7b3a8']],fog:'#e9dcae',top:'#4f9fe6',hor:'#f2e3b8',sun:'#ffe0a4',sunI:.92,sky:'#cfe0ff',gnd:'#d8ab6c',hemiI:.56,sunR:[1.3,1.2,1.14],hemR:[.98,1.08,1.28],solidH:5.4,sink:.5,pal:['#5f8a2c','#9dbb42','#c59638','#f2cd68'],
    prep(C){const d=C.d,h0=d.hAt;d.paths=[{pts:MAIN,w:1.5,kind:'gravel'},{pts:SIDE,w:1.1,kind:'gravel'}];PT=[MAIN,SIDE];d.trees=[];d.life=Object.assign({},d.life,{flock:0});
     d.hAt=(x,z)=>h0(x,z)+3.1*sst(.3,.72,fbm(x*.04+7,z*.04+3))*sst(3,12,dPath(x,z))*sst(13,19,Math.hypot(x-ROCK[0],z-ROCK[1]))*sst(5,10,Math.hypot(x-KI[0],z-KI[1]))*(1-sst(44,50,Math.max(Math.abs(x),Math.abs(z)))*.6);d.fol=Object.assign({},d.fol,{tuft:0,flower:0,bush:0});},
    mask(x,z){const p=dPath(x,z)+(fbm(x*.7,z*.7)-.5)*1.1,rk=Math.hypot(x-ROCK[0],(z-ROCK[1])*1.2)+(fbm(x*.4,z*.4)-.5)*5;return[1-sst(.7,1.6,p),sst(3.2,7.5,p+(fbm(x*.09+7,z*.09)-.5)*16),1-sst(3.5,8,rk)];},
    fields:[{seed:11,S:44,n:20000,blades:7,rad:.21,w:.016},{seed:23,S:150,n:12000,blades:7,rad:.75,w:.07,near:22,tall:1.1},{seed:37,S:52,n:9000,flower:true}],
    pre(Z,G,C){try{HV.meadow&&HV.meadow(Z,G,C);}catch(e){console.error('heroview meadow',e);}},
    after(Z,G,C){C.I.E.terr.mesh.visible=false;/* the map's own bushes and tufts were made for the high camera: this lab has its own grass and trees */try{C.I.E.fol.update=()=>{};const g=C.I.E.G&&C.I.E.G.fol||C.I.E.fol.group;if(g)g.visible=false;}catch(e){}/* the old daisy cups were made for the high camera */C.R.traverse(q=>{if(q.isInstancedMesh&&q.geometry.type==='CylinderGeometry')q.visible=false;});}});}
  /* ---- Fern Falls: made only after sign-in (FERN.authorize), so its zone is attached then ---- */
  const fernZone=()=>{if(typeof FERN==='undefined'||!FERN.stream||!FERN.FS)return;Zone('fern',{edge:49,ring:1,rise:.03,maskN:240,hillY:4,hills:[[150,20,'#7f9c62'],[215,34,'#86a093'],[290,50,'#9fb3bd']],fog:'#d3e4cf',sun:'#ffeec4',sunI:.9,sky:'#d4e8ff',gnd:'#c2b57e',hemiI:.62,solidH:7,clear:1.25,pal:['#6b9438','#a6c653','#8fae45','#c0cf62'],
    mask(x,z){const FS=FERN.FS,E=FS.E,S=FS.S;if(!E)return[0,0,1];if(Math.abs(x)>47.5||Math.abs(z)>47.5)return[0,0,0];const X=x/S,Z=z/S,bad=FS.wet(x,z).inWater||E.deepAt(X,Z)||E.slopeAt(X,Z)>.7||(E.inRock&&E.inRock(X,Z))||FS.keep(x,z,.2);return[1-sst(.5,1.3,E.pathD(X,Z)*S),.0,bad?1:0];},
    fields:[{seed:11,S:40,n:15000,blades:7,rad:.2,w:.016,tall:.8}],
    after(Z,G){/* a forest ring outside the walkable edge, so the low camera never sees where the land stops */let s=991;const r=()=>{s=(s*16807)%2147483647;return s/2147483647;},T=window.TreeEngine.create({gammaOut:true,density:.45,firBare:.35,firThin:.45});
      const n=GQ()[0]==='l'?48:80;for(let i=0;i<n;i++){const a=(i+r()*.7)/n*6.283,q=Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a))),d=(53+(i%3)*4+r()*3)/q,x=Math.cos(a)*d,z=Math.sin(a)*d;T.plant(['fir','fir','gum','fir','pep'][r()*5|0],x,Z.outH(x,z)-.2,z,i*977+13,.8+r()*.45);}
      const g=T.build();g.traverse(q=>{if(q.isMesh)q.castShadow=false;});G.add(g);}});};
  const GQ=()=>String((typeof GFX!=='undefined'&&GFX.level)||'medium').toLowerCase();
  try{fernZone();if(typeof FERN!=='undefined'&&FERN.authorize&&!HV.zones.fern){const a0=FERN.authorize;FERN.authorize=async function(){const r=await a0.apply(this,arguments);try{fernZone();}catch(e){console.error('heroview fern',e);}return r;};}}catch(e){console.warn('heroview fern',e);}
  /* look round: right side of a touch screen, or the right mouse button */
  const P=new Map();let pin=0,free=0;
  stage.addEventListener('pointerdown',e=>{if(!HV.act||!HV.cam||overlay||dlgOpen())return;const m=e.pointerType==='mouse';if(m?e.button!==2:e.clientX<innerWidth*.5)return;P.set(e.pointerId,{x:e.clientX,y:e.clientY});pin=0;try{stage.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();e.stopImmediatePropagation();},true);
  stage.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;e.stopImmediatePropagation();const mx=e.clientX-p.x,my=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(P.size>1){const v=[...P.values()],l=Math.hypot(v[0].x-v[1].x,v[0].y-v[1].y)||1;if(pin)zm=clamp(zm*pin/l,.55,1.6);pin=l;return;}yawT-=mx*.006;HV.pitch=clamp(HV.pitch+my*.12,HV.min,HV.max);free=2.4;},true);
  const up=e=>{if(P.delete(e.pointerId)){pin=0;e.stopImmediatePropagation();}};stage.addEventListener('pointerup',up,true);stage.addEventListener('pointercancel',up,true);
  /* lighter monsters (46 of them at ~40,000 triangles each were four times the whole meadow): the same model with its points snapped to a small grid, so it
     keeps its buffers, joints and colours and only gets a shorter triangle list. Fine grid near Kip, coarse one far away, no shadow past 18 units. ?heronolod = off */
  const LODN=/[?&#]heronolod\b/.test(q),lodOf=(g,sc,c)=>{const L=g.__hl=g.__hl||{},key=c;if(L[key])return L[key];const P=g.attributes.position,ix=g.index,n=ix?ix.count:P.count,cell=c/sc,map=new Map(),rep=new Uint32Array(P.count);
    for(let i=0;i<P.count;i++){const k=Math.round(P.getX(i)/cell)+','+Math.round(P.getY(i)/cell)+','+Math.round(P.getZ(i)/cell),r=map.get(k);if(r===undefined){map.set(k,i);rep[i]=i;}else rep[i]=r;}
    const out=[],grp=[];(g.groups.length?g.groups:[{start:0,count:n,materialIndex:0}]).forEach(q=>{const s0=out.length;for(let i=q.start;i<Math.min(n,q.start+q.count);i+=3){const a=rep[ix?ix.getX(i):i],b=rep[ix?ix.getX(i+1):i+1],d=rep[ix?ix.getX(i+2):i+2];if(a!==b&&b!==d&&a!==d)out.push(a,b,d);}grp.push([s0,out.length-s0,q.materialIndex]);});
    const o=new THREE.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(out);if(g.groups.length)grp.forEach(q=>o.addGroup(...q));o.boundingSphere=g.boundingSphere||(g.computeBoundingSphere(),g.boundingSphere);o.boundingBox=g.boundingBox;o.__full=g;return L[key]=o;};
  let lodT=0,lodQ=[];const v0=new THREE.Vector3();
  function lod(){const n=performance.now();if(LODN)return;/* a few new shapes a frame, so nothing hitches */for(let i=0,t=n;i<lodQ.length&&performance.now()-t<4;){const [m,c]=lodQ.shift();const f=m.geometry.__full||m.geometry;m.geometry=lodOf(f,Math.max(.001,m.getWorldScale(v0).y),c);}
    if(n-lodT<350||lodQ.length)return;lodT=n;const F=HV.Z.Cm.T.G.children.find(q=>q.name==='Field combat');if(!F)return;
    F.children.forEach((r,i)=>{if(!r.isGroup||!r.visible)return;const d=Math.hypot(r.position.x-player.x,r.position.z-player.z),c=d<1?.011:d<11?.035:d<26?.075:.12;if(r.__hc===c&&n<r.__hn)return;r.__hc=c;r.__hn=n+2500;
      r.traverse(m=>{if(!m.isMesh||!m.geometry.attributes.position)return;const f=m.geometry.__full||m.geometry,tr=(f.index?f.index.count:f.attributes.position.count)/3;if(tr<700)return;if(m.__cs===undefined)m.__cs=m.castShadow;m.castShadow=m.__cs&&d<18;if(m.geometry!==(f.__hl&&f.__hl[c]))lodQ.push([m,c]);});});}
  /* camera, light and grass: last step of every frame's camera update */
  const fr=new THREE.Frustum(),pm=new THREE.Matrix4(),bs=new THREE.Sphere(),look=new THREE.Vector3(),c1=new THREE.Color(),NTOP=new THREE.Color('#1b2a58'),NHOR=new THREE.Color('#3a4c86'),TOP=new THREE.Color('#5aa7ea'),HOR=new THREE.Color('#f8ecc8');
  let keep=null,lx=0,lz=0;const wr=(v,m)=>((v%m)+m)%m;
  function enter(){keep={far:camera.far,hc:hemi.color.clone(),hg:hemi.groundColor.clone()};lx=player.x;lz=player.z;const Z=HV.Z,p=Z.o.pal;U.tH.value=Z.tH;U.tM.value=Z.tM;U.uG1.value.set(p[0]);U.uG2.value.set(p[1]);U.uY1.value.set(p[2]);U.uY2.value.set(p[3]);if(Z.o.lin)['uG1','uG2','uY1','uY2'].forEach(k=>U[k].value.convertSRGBToLinear());if(HV.cam)yaw=yawT=Math.atan2(player.x-Z.CX,player.z);}
  function exit(){camera.far=keep.far;hemi.color.copy(keep.hc);hemi.groundColor.copy(keep.hg);keep=null;yawT=0;resize();P.clear();}
  function frame(dt){const {Cm,CX,outH,o,DOME,HILLS,FIELD}=HV.Z,Z_big=HV.Z.big||(HV.Z.big=Cm.solids.filter(s=>o.lin?s[2]-s[0]>3.2&&s[3]-s[1]>2.4:s[2]-s[0]>1.6&&s[3]-s[1]>1.6)),t=performance.now()/1000,px=player.x-CX,pz=player.z,day=1-clamp(typeof NIGHT!=='undefined'?NIGHT:0,0,1),fighting=document.body.classList.contains('combatOnFoot');
    HV.fight+=((fighting?1:0)-HV.fight)*(1-Math.exp(-dt*2.5));const f=HV.fight,vx=player.x-lx,vz=player.z-lz,sp=Math.hypot(vx,vz)/Math.max(dt,.001);lx=player.x;lz=player.z;free=Math.max(0,free-dt);
    if(HV.cam){if(sp>1&&sp<30&&!fighting&&!free&&!overlay){const w=Math.atan2(vx,vz)+Math.PI,df=Math.atan2(Math.sin(w-yawT),Math.cos(w-yawT));if(Math.abs(df)<2.3)yawT+=df*(1-Math.exp(-dt*.9));}
      if(fighting&&!free&&!overlay){let e=null;try{e=globalThis.__FIGHT&&globalThis.__FIGHT();}catch(_){}if(e){const ex=player.x-e.x,ez=player.z-e.z,l=Math.hypot(ex,ez);if(l>.8&&l<18){const w=Math.atan2(ex,ez),df=Math.atan2(Math.sin(w-yawT),Math.cos(w-yawT)),o1=Math.abs(df)-.45;if(o1>0)yawT+=Math.sign(df)*o1*(1-Math.exp(-dt*2.2));}}}/* keep the monster in front: turn only while it stands more than ~25 degrees off the middle */
      const pi=lerp(HV.pitch,Math.max(HV.pitch,HV.fightDeg),f)*Math.PI/180,di=lerp(HV.dist,HV.fightDist,f)*clamp(zm,.55,1.6),cp=Math.cos(pi),sy=Math.sin(yaw),cy=Math.cos(yaw);look.set(camTarget.x,camTarget.y+.35,camTarget.z);let k=1;
      for(let i=2;i<=10;i++){const a=i/10*di*cp,x=look.x+sy*a-CX,z=look.z+cy*a,y=look.y+Math.sin(pi)*di*i/10;if(outH(x,z)>y-.25){k=Math.max(.5,(i-1)/10);break;}if(y<o.solidH&&Z_big.some(s=>x>s[0]-.5&&x<s[2]+.5&&z>s[1]-.5&&z<s[3]+.5)){k=Math.max(o.lin?.24:.5,(i-1)/10);break;}}
      HV.k=(HV.k||1)+(k-(HV.k||1))*(1-Math.exp(-dt*(k<(HV.k||1)?14:3)));const D=di*HV.k;camera.position.set(look.x+sy*cp*D,look.y+Math.sin(pi)*D,look.z+cy*cp*D);camera.position.y=Math.max(camera.position.y,outH(camera.position.x-CX,camera.position.z)+(o.clear||.7));
      look.y+=D*lerp(HV.lift,.05,f);camera.lookAt(look);HV.deg=pi*180/Math.PI;if(camera.fov!==HV.fov||camera.far!==430){camera.fov=HV.fov;camera.far=430;camera.updateProjectionMatrix();}}
    else{HV.deg=90-Math.acos(CAM_DIR.y)*180/Math.PI;if(camera.fov===HV.fov)resize();if(camera.far!==430){camera.far=430;camera.updateProjectionMatrix();}}
    /* light */
    const wet=typeof wxC!=='undefined'?1-.45*(wxC.rain||0):1,k=day*wet;U.uDay.value=k;sun.color.lerp(c1.set(o.sun),.7*k);sun.intensity=lerp(sun.intensity,o.sunI,k);hemi.color.copy(keep.hc).lerp(c1.set(o.sky),k);hemi.groundColor.copy(keep.hg).lerp(c1.set(o.gnd),k);hemi.intensity=lerp(hemi.intensity,o.hemiI,k);
    const ax=player.x-Math.sin(yaw)*(HV.cam?11:0),az=player.z-Math.cos(yaw)*(HV.cam?11:0);sun.target.position.set(Math.round(ax),0,Math.round(az));sun.position.copy(U.uSunD.value).multiplyScalar(35).add(sun.target.position);sun.target.updateMatrixWorld();
    SKYU.uTop.value.copy(NTOP).lerp(o.top?c1.set(o.top):TOP,k);SKYU.uHor.value.copy(NHOR).lerp(o.hor?c1.set(o.hor):HOR,k);U.uGlow.value.set('#ffd28a').multiplyScalar(k);if(o.lin){U.uGlow.value.convertSRGBToLinear();const n=.42;U.uSunR.value.set(lerp(n,o.sunR[0],k),lerp(n,o.sunR[1],k),lerp(n,o.sunR[2],k));U.uHemR.value.set(lerp(n,o.hemR[0],k),lerp(n,o.hemR[1],k),lerp(n,o.hemR[2],k));}HV.Z.tick&&HV.Z.tick(t%5000,k);scene.fog.color.copy(NHOR).lerp(c1.set(o.fog),k);scene.fog.near=45;scene.fog.far=210;HILLS.forEach(([m,c,q])=>m.color.copy(c).multiplyScalar(lerp(.32,1,k)).lerp(scene.fog.color,q));
    DOME.position.set(camera.position.x-CX,0,camera.position.z);U.uT.value=t%5000;U.uFight.value=f;U.uK.value.set(px,groundY(player.x,player.z),pz);
    /* grass cells in view */
    const g=GQ(),share=(g[0]==='l'?.3:g[0]==='h'?1:.6)*lerp(1,.7,f);U.uC.value.set(ax-CX,az);camera.updateMatrixWorld();fr.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));let on=0;
    FIELD.forEach(F=>{const n=Math.max(1,Math.round(F.per*share)),cx=U.uC.value.x,cz=U.uC.value.y,s1=Math.round(cx/F.cs)*F.cs,s2=Math.round(cz/F.cs)*F.cs;F.uSn.value.set(s1,s2);F.cells.forEach(c=>{const x=wr(c.x-s1,F.S)+s1-F.S/2,z=wr(c.z-s2,F.S)+s2-F.S/2,dd=Math.hypot(x-cx,z-cz),h=F.cs*.71;
      bs.center.set(x+CX,1,z);bs.radius=h+2.5;const v=dd-h<F.S*.42&&dd+h>F.near-7&&fr.intersectsSphere(bs);c.M.visible=v;if(v){on++;if(c.M.geometry.instanceCount!==n)c.M.geometry.instanceCount=n;}});});HV.cells=on;}
  const u0=updateCamera;updateCamera=function(dt,snap){let a=false;let Z=null;try{Z=running&&!transit&&HV.zones[zoneOf(player.x)]||null;a=!!(Z&&Z.G0);}catch(e){}if(a&&HV.act&&HV.Z!==Z){exit();HV.act=false;}if(a!==HV.act){if(a)HV.Z=Z;HV.act=a;if(a)enter();else if(keep)exit();}
    const r=u0.apply(this,arguments);if(a)try{frame(dt||.016);lod();}catch(e){if(!HV.err){HV.err=e;console.error('heroview',e);}}return r;};
  /* compare button with tilt and fps */
  const b=document.createElement('button');b.id='heroBtn';b.type='button';b.style.cssText='position:fixed;right:calc(10px + env(safe-area-inset-right,0px));top:126px;z-index:40;min-height:40px;padding:6px 10px;border-radius:11px;border:2px solid #e0b060;background:rgba(58,36,18,.82);color:#fff3d2;font:700 12px/1.25 system-ui;text-align:left;display:none';
  b.onclick=()=>{HV.cam=!HV.cam;if(HV.cam){yawT=yaw;}else{yawT=0;resize();}paint();};document.body.appendChild(b);let fn=0,ft=performance.now(),fps=0;
  const paint=()=>{b.style.display=HV.act&&!overlay&&!document.body.classList.contains('studio')?'block':'none';b.innerHTML=(HV.cam?'🎥 กล้องหลัง Kip':'🎥 กล้องเดิม')+'<br>'+Math.round(HV.deg||0)+'° · '+fps+' fps';};
  (function lp(){requestAnimationFrame(lp);fn++;const n=performance.now();if(n-ft>1000){fps=Math.round(fn*1000/(n-ft));fn=0;ft=n;paint();}})();
  console.log('HEROVIEW lab on');return HV;})();
window.__HERO=HERO;
