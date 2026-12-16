// ---------- Fern Falls + the Adventurer Pub (Paul, 16 Dec 2026, Look Lab ?fern / ?fernpub; paintings and pub design sheet from Paul) ----------
// The adventurers' stop between Brick Town and Timber Town: walk east from Brick Town · Salt Lake (bsalt) to Fern Falls, east again to
// Timber Town · Mill Lake (tlow). Walking in once unlocks it (S.edgeOpen.fern); Postie Ken then brings Kip here for free.
// A SAFE ZONE (no monsters), like Brick Town and Timber Town. The battle system (levels, four jobs, skills) is being made elsewhere: hooks
// window.__COMBAT.healFull() (rest upstairs) and window.__COMBAT.board() (the adventure board) are called when they exist.
//   fern     Fern Falls (EDGEMAP x 6970-7070): tree-fern meadow under a grey cliff, a waterfall into a clear teal pool (Water Sea Engine),
//            the stream on to the east, a ramp up to the plateau (future monster trail), the Adventurer Pub (Building Kit goldhotel: two
//            storeys, cast-iron lace verandahs), beer garden (Deco Kit), adventure board, lanterns and signposts (Timber Kit), Tree/Foliage/Life.
//   fernpub  inside the pub (indoor EDGEMAP x 7114-7166): grand hall with a long bar (Barkeep Moss), tables, fireplace and armchairs,
//            a staircase up to the guest rooms on the mezzanine (Rest · 20 coins: stamina 100% + HP via __COMBAT), the adventure board and
//            Paul's four Kip job portraits on the back wall (art/jobs/kip-job-*.webp: Guardian, Ranger, Tide Mage, Brewmaster).
// FERN_LIVE=false; ?nofern clears the device flag. window.__FERN for QA. Next free edge strip after this: x 7180.
var FERN_LIVE=false;
const FERN={live:FERN_LIVE,on:false,C:null,P:null};window.__FERN=FERN;
/* GM accounts can travel to Fern Falls even before it is live (Paul, 16 Dec 2026): the maps are always built (lazily, when someone goes), the gates stay shut for players (EDGES.gated) */
FERN.on=typeof EDGES!=='undefined'&&EDGES.on&&typeof EDGEMAP!=='undefined'&&!!EDGEMAP.make;
if(FERN.on)(()=>{try{
  try{EDGES_LIVE_IDS.push('fern','fernpub');if(!FERN_LIVE){EDGES.gated.fern=1;EDGES.gated.fernpub=1;}}catch(e){}
  const RD=()=>{try{return RDAY();}catch(e){return Math.floor(Date.now()/864e5);}};
  const gq=()=>{const q=String((typeof GFX!=='undefined'&&GFX.level)||'high').toLowerCase();return q.startsWith('l')?0:q.startsWith('m')?1:2;};
  const nt=()=>typeof NIGHT!=='undefined'?NIGHT:0;
  const say1=(who,text,cb)=>say([{who,text}],cb);
  const rnd=(seed)=>{let s=seed;return()=>{s=(s*16807)%2147483647;return s/2147483647;};};
  const segD=(x,z,P)=>{let b=1e9;for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1],vx=bx-ax,vz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz||1)));b=Math.min(b,Math.hypot(x-ax-vx*t,z-az-vz*t));}return b;};
  const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const LM={};const L=c=>LM[c]||(LM[c]=new THREE.MeshLambertMaterial({color:c}));
  const reg=(m)=>{try{window.__WORLD&&__WORLD.add(Object.assign({kind:'stop',tier:'free',status:FERN_LIVE?'live':'lab',lab:'?fern',soon:m.name.en+' opens soon',unlock:'walk',region:'hills',gates:[],
    engines:['islandmap','terrain','foliage','trees','life','sea','building','decokit','timberkit']},m));}catch(e){}};
  const PAL={g0:'#4a6e38',g1:'#567c40',g2:'#628848',g3:'#709450',g4:'#7e9e58',dry:'#8e9460',dirt:'#6a5038',rock:'#8a8680',path:'#c2a77a',pathE:'#a08660',gravel:'#aaa08c',sandW:'#9a8a6a',sand:'#c8b48a',sandB:'#b49e74'};
  let DK=null;const deco=(par,k,x,z,ry,c,y)=>{try{DK=DK||DECOKIT.create({gammaOut:true});const g=DK.build(k,c);if(!g)return null;g.position.set(x,y||0,z);g.rotation.y=ry||0;g.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});par.add(g);return g;}catch(e){console.warn('fern deco',k,e);return null;}};
  /* canvas sign on a plane (double-sided: the scene is mirrored) */
  const sign=(par,w,h,draw,x,y,z,ry,basic)=>{const c=document.createElement('canvas');c.width=Math.round(w*128);c.height=Math.round(h*128);draw(c.getContext('2d'),c.width,c.height);const t=new THREE.CanvasTexture(c);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),basic?new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}):new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry||0;m.__pxSkip=1;par.add(m);return m;};
  /* a Timber Kit inside an EDGEMAP (lanterns, signposts, barrels, fences): same as Timber Town's */
  function kitIn(C){const KIT=TIMBERKIT.create({gammaOut:true,heightAt:(x,z)=>C.gH(x,z),quality:gq(),seed:C.CX|0});C.KIT=KIT;return KIT;}
  function kitDone(R,C){const KIT=C.KIT;R.add(KIT.finish());KIT.solids.forEach(s=>C.solids.push(s));}
  /* shared flowing-water shader (waterfall, plateau stream): streaks run along v, white water where foam (attribute or uniform) is high, dimmed at night */
  const waterMat=(U,o)=>new THREE.ShaderMaterial({uniforms:U,transparent:true,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,
    vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform float t;uniform float dark;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}'+
      'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}'+
      'void main(){float e=abs(vU.x-.5)*2.;float sp=t*'+(o.speed||1.4).toFixed(2)+';'+
      'float fl=n(vec2(vU.x*'+(o.sx||6).toFixed(1)+',vU.y*'+(o.sy||.6).toFixed(2)+'-sp))*.6+n(vec2(vU.x*'+((o.sx||6)*2.2).toFixed(1)+',vU.y*'+((o.sy||.6)*2).toFixed(2)+'-sp*1.5+3.1))*.4;'+
      'vec3 deep=vec3(.16,.48,.52),sh=vec3(.5,.8,.78);vec3 c=mix(deep,sh,clamp(e*.6+fl*.5,0.,1.));'+
      'float wf='+(o.white||'0.')+';float fz=smoothstep(.35,.85,fl)*wf;c=mix(c,vec3(.94,.97,.97),clamp(fz+smoothstep(.7,1.,e)*.35,0.,1.)*.9);'+
      'c=mix(c,c*vec3(.2,.28,.4),dark);gl_FragColor=vec4(c,mix('+(o.alpha||'.9')+',0.,smoothstep(.84,1.,e)));}'});
  /* ferns: a feathered frond texture, crowns of 10 drooping fronds; tree ferns get a fibrous trunk */
  const frondTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');x.strokeStyle='#3f6a2a';x.lineWidth=3;x.beginPath();x.moveTo(32,256);x.lineTo(32,4);x.stroke();
    for(let i=0;i<30;i++){const y=250-i*8.2,L=26*(1-i/34)+3;[-1,1].forEach(s=>{x.fillStyle=`hsl(${95+(i%3)*4},${42+i%4*4}%,${30+i*.6}%)`;x.beginPath();x.ellipse(32+s*L*.55,y-3,L*.55,3.2,s*-.35,0,6.3);x.fill();});}
    const t=new THREE.CanvasTexture(c);return t;})();
  function crownGeo(N,L,droop){const P=[],U=[],I=[];let base=0;for(let f=0;f<N;f++){const a=f/N*Math.PI*2+(f%2)*.2,ca=Math.cos(a),sa=Math.sin(a);let x=0,y=0,z=0;const SEG=4;
      for(let i=0;i<=SEG;i++){const t=i/SEG,w=.28*(1-t*.55),pitch=.85-droop*t*t,s=L/SEG;if(i){x+=ca*Math.cos(pitch)*s;z+=sa*Math.cos(pitch)*s;y+=Math.sin(pitch)*s;}
        P.push(x-sa*w,y,z+ca*w,x+sa*w,y,z-ca*w);U.push(0,t,1,t);if(i<SEG){const k=base+i*2;I.push(k,k+2,k+1,k+1,k+2,k+3);}}base+=(SEG+1)*2;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;}
  function ferns(R,C,list,tree){if(!list.length)return;const n=list.length,M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color();
    const cm=new THREE.MeshLambertMaterial({map:frondTex,alphaTest:.45,side:THREE.DoubleSide});const cr=new THREE.InstancedMesh(crownGeo(10,tree?1.5:1.0,tree?2.2:1.5),cm,n);
    const tr=tree?new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.19,1,7),L('#4a3426'),n):null;
    list.forEach((p,i)=>{const y=C.gH(p.x,p.z),h=tree?p.h:0;e.set(0,p.r,0);q.setFromEuler(e);M4.compose(new THREE.Vector3(p.x,y+h,p.z),q,new THREE.Vector3(p.s,p.s,p.s));cr.setMatrixAt(i,M4);
      col.setHSL(.24+((i*37)%10)*.006,.55,.62+((i*13)%7)*.03);cr.setColorAt(i,col);
      if(tr){M4.compose(new THREE.Vector3(p.x,y+h/2,p.z),new THREE.Quaternion(),new THREE.Vector3(1,h,1));tr.setMatrixAt(i,M4);}});
    [cr,tr].forEach(m=>{if(!m)return;m.castShadow=true;m.receiveShadow=true;m.__pxSkip=1;m.__islKeep=1;R.add(m);});}
  const rockMat=new THREE.MeshLambertMaterial({color:0x9a968e,flatShading:true}),mossMat=new THREE.MeshLambertMaterial({color:0x7d9a4c,flatShading:true});
  function rocks(R,list){const geo=new THREE.DodecahedronGeometry(1,0),n=list.length,a=new THREE.InstancedMesh(geo,rockMat,n),b=new THREE.InstancedMesh(geo,mossMat,n),M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color();
    list.forEach((r,i)=>{e.set(r.rx||0,r.ry||0,0);q.setFromEuler(e);M4.compose(new THREE.Vector3(r.x,r.y,r.z),q,new THREE.Vector3(r.sx,r.sy,r.sz));a.setMatrixAt(i,M4);col.setHSL(.08,.04,.5+((i*29)%9)*.025);a.setColorAt(i,col);
      M4.compose(new THREE.Vector3(r.x,r.y+r.sy*.72,r.z),q,new THREE.Vector3(r.sx*.86,r.sy*.32,r.sz*.86));b.setMatrixAt(i,M4);});
    [a,b].forEach(m=>{m.castShadow=true;m.receiveShadow=true;m.__pxSkip=1;m.__islKeep=1;R.add(m);});}

  /* ======================= 1. Fern Falls (outside) ======================= */
  const CX=7020,WL=-1.4,zc=lx=>-30+2*Math.sin(lx*.07)/* cliff foot */,RAMP=[-34,-26];
  const POOL={x:16,z:-24.6,rx:7.6,rz:5.6},FALL={x:16,w:5.2},OUT=[[21.5,-22],[30,-17.5],[40,-14],[54,-13]];
  const PUB={x:0,z:-2,w:15,d:9},DOOR=[0,5.4],BOARD=[-5.4,6.6],ARR=[0,18],LOOK=[8,-14];
  const PM=[[-48,8],[-24,9],[-8,10.4],[0,10],[8,10.4],[24,9],[48,8]],PD=[[0,10],[0,5.6]],PP=[[8,10.4],[10,0],[11,-10],[11.5,-17]],PR=[[-24,9],[-29,-8],[-30,-24],[-30,-48]],PA=[[0,10],[0,20]];
  const PATHS=[PM,PD,PP,PR,PA];
  const poolQ=(lx,lz)=>{const a=Math.atan2(lz-POOL.z,lx-POOL.x),w=1+.1*Math.sin(a*3);return Math.hypot((lx-POOL.x)/POOL.rx,(lz-POOL.z)/POOL.rz)/w;};
  const hAt=(lx,lz)=>{let h=2.15+.28*Math.sin(lx*.11)*Math.cos(lz*.09)+Math.max(0,(-lz-10))*.012;const c=zc(lx);
    const inR=lx>RAMP[0]&&lx<RAMP[1];
    if(inR){/* the ramp up to the plateau */const t=sm((-lz-22)/18);h=h+(10-h)*t;}
    else if(lz<c){const t=sm((c-lz)/2.6);h=h+(10-h)*t;}
    const q=poolQ(lx,lz);if(q<1)h=-.5-2.6*(1-q);else if(q<1.6)h=Math.min(h,.05+(h-.05)*sm((q-1)/.6));
    const ds=segD(lx,lz,OUT);if(ds<1.5)h=Math.min(h,-.8);else if(ds<3.2)h=Math.min(h,.2+(ds-1.5)/1.7*(h-.2));return h;};
  const offPlace=(x,z)=>PATHS.some(P=>segD(x,z,P)<3)||(Math.abs(x-PUB.x)<14&&z>-12&&z<14)||poolQ(x,z)<1.7||segD(x,z,OUT)<3.4||Math.abs(z-zc(x))<4.5||(x>-38&&x<-22&&z<-20&&z>-44)||Math.hypot(x-ARR[0],z-ARR[1])<6||Math.abs(z-8)<5&&Math.abs(x)>40;
  const r0=rnd(7131),TREES=[];{const kinds=['fir','fir','fir','gum','teatree','fir','pep'];const n=[55,85,115][gq()];for(let i=0;i<n*3&&TREES.length<n;i++){const x=-47+r0()*94,z=-47+r0()*94;if(offPlace(x,z))continue;if(Math.abs(x)<22&&z>12)continue;/* keep the camera side open */TREES.push({k:kinds[i%kinds.length],x,z,s:.85+r0()*.5});}}
  const C=EDGEMAP.make({id:'fern',cx:CX,half:50,title:'Fern Falls',eb:'The adventurers’ stop · safe ground',bg:'#4a7a4a',palette:PAL,sea:true,WL,arrive:ARR,run:.2,
    note:'A safe place for adventurers: rest at the pub, read the adventure board.',
    hm:h=>h<=0?WL+h*.8:h<2?WL+.14+h/2*(-WL-.14):(h-2)*.85,hAt,
    paths:PATHS.map((pts,i)=>({pts,w:i===0?2:1.5})),trees:TREES,
    fol:{tuft:.4,flower:.45,bush:.18,tree:0},life:{flock:3,butterfly:5,walker:3},
    walk:(lx,lz)=>{const c=zc(lx),inR=lx>RAMP[0]+.6&&lx<RAMP[1]-.6;if(!inR&&lz<c+.6&&lz>c-3.2)return false;/* cliff face */if(Math.abs(lx-FALL.x)<4.2&&lz<c+1.5&&lz>c-4)return false;return true;},
    keepOut:(x,z)=>offPlace(x,z),
    build:(R,C)=>{const r=rnd(901),q=gq();
      /* the pub (Building Kit, gold-rush corner hotel: two storeys, cast-iron lace verandahs), front to the camera */
      C.PUBG=C.bld({x:PUB.x,z:PUB.z,rot:0,w:PUB.w,d:PUB.d,floors:2,style:'goldhotel',cornerSide:'r',wall:'#b8583e',sign:'ADVENTURER PUB',vroof:'#2f5a4a',post:'#f3e8cf',lace:'#f3e8cf',domeCol:'#8a4a2e'});
      /* the cliff: grey rock faces with moss on top, two stacks either side of the fall, boulders round the pool */
      const RK=[];for(let x=-48;x<=48;x+=2.6){if(x>RAMP[0]-1&&x<RAMP[1]+1)continue;if(Math.abs(x-FALL.x)<FALL.w/2+.6)continue;const c=zc(x),sy=3.2+r()*1.2;RK.push({x:x+r()*.8,z:c-1.2-r()*.6,y:sy*.8+(Math.abs(x-FALL.x)<10?-.6:0),sx:1.8+r()*.8,sy,sz:1.6+r()*.6,ry:r()*3,rx:(r()-.5)*.3});}
      [-1,1].forEach(s=>{for(let i=0;i<4;i++){const x=FALL.x+s*(FALL.w/2+.9+r()*.3),c=zc(x);RK.push({x,z:c+.4-i*.5,y:-.6+i*2,sx:1.2+r()*.3,sy:1.05,sz:1.1+r()*.3,ry:r()*2});}});
      for(let i=0;i<14;i++){const a=r()*Math.PI*2,rr=1.05+r()*.2,x=POOL.x+Math.cos(a)*POOL.rx*rr,z=POOL.z+Math.sin(a)*POOL.rz*rr;if(z<zc(x)+.5)continue;if(segD(x,z,OUT)<1.8||segD(x,z,PP)<1.6)continue;RK.push({x,z,y:C.gH(x,z)+.1,sx:.6+r()*.6,sy:.45+r()*.4,sz:.6+r()*.5,ry:r()*3});}
      RK.push({x:POOL.x+2.2,z:POOL.z+1.6,y:WL+.1,sx:.7,sy:.55,sz:.6},{x:POOL.x-2.6,z:POOL.z+2.4,y:WL+.05,sx:.6,sy:.4,sz:.55});
      rocks(R,RK);RK.forEach(k=>{if(k.y>.5&&Math.abs(k.z-zc(k.x))<3)return;if(k.sx>.75&&k.z>zc(k.x)+1.5)C.solid(k.x-k.sx*.6,k.z-k.sz*.6,k.x+k.sx*.6,k.z+k.sz*.6);});
      /* the waterfall: a sheet from the cliff lip into the pool, white water at the foot, spray and mist */
      {const c=zc(FALL.x),yT=(10-2)*.85+.15,yB=WL+.05,g=new THREE.PlaneGeometry(FALL.w,1,1,18),P=g.attributes.position;
        for(let i=0;i<P.count;i++){const v=P.getY(i)+.5;/* 1 top -> 0 bottom */const y=yB+(yT-yB)*v,z=c-2.4+(1-v)*(1-v)*2.9+(1-v)*.4;P.setXYZ(i,FALL.x+P.getX(i)*(1-.08*(1-v)),y,z);}
        g.computeVertexNormals();const U={t:{value:0},dark:{value:0}};C.FALLU=U;
        const m=new THREE.Mesh(g,waterMat(U,{speed:2.6,sx:9,sy:.7,white:'(1.-vU.y)*.8+.25+smoothstep(.9,1.,vU.y)*.8',alpha:'.92'}));m.geometry.attributes.uv.array.forEach((u,i,A)=>{if(i%2)A[i]=1-u;});m.geometry.attributes.uv.needsUpdate=true;m.renderOrder=3;m.__pxSkip=1;R.add(m);
        /* foam on the pool at the foot of the fall */const fc=document.createElement('canvas');fc.width=fc.height=128;const fx=fc.getContext('2d');const gr=fx.createRadialGradient(64,64,6,64,64,62);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.55,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');fx.fillStyle=gr;fx.fillRect(0,0,128,128);
        for(let i=0;i<220;i++){fx.fillStyle='rgba(255,255,255,'+(.4+Math.random()*.5)+')';const a=Math.random()*6.3,d=Math.random()*60;fx.fillRect(64+Math.cos(a)*d,64+Math.sin(a)*d,2,2);}
        const ft=new THREE.CanvasTexture(fc);C.FOAM=[];for(let i=0;i<3;i++){const f=new THREE.Mesh(new THREE.PlaneGeometry(FALL.w*1.5-i*.8,3.6-i*.6),new THREE.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false,opacity:.9-i*.2}));f.rotation.x=-Math.PI/2;f.position.set(FALL.x,WL+.06+i*.01,c+1.1+i*.3);f.renderOrder=4;f.__pxSkip=1;R.add(f);C.FOAM.push(f);}
        const mc=document.createElement('canvas');mc.width=mc.height=64;const mx=mc.getContext('2d');const g2=mx.createRadialGradient(32,32,2,32,32,31);g2.addColorStop(0,'rgba(255,255,255,.6)');g2.addColorStop(1,'rgba(255,255,255,0)');mx.fillStyle=g2;mx.fillRect(0,0,64,64);
        const mt=new THREE.CanvasTexture(mc);C.MIST=[];for(let i=0;i<(q?10:5);i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:mt,transparent:true,depthWrite:false,opacity:.5}));s.scale.setScalar(2+r()*1.5);s.userData={p:r()*6,x:FALL.x+(r()-.5)*FALL.w};s.position.set(s.userData.x,WL+.8,c+1.2);s.__pxSkip=1;R.add(s);C.MIST.push(s);}}
      /* the stream on the plateau, running to the lip of the fall */
      {const S0=[[10,-50],[12,-44],[15,-38],[FALL.x,zc(FALL.x)-2.2]],pts=[];for(let i=0;i<S0.length-1;i++)for(let k=0;k<8;k++){const t=k/8;pts.push([S0[i][0]+(S0[i+1][0]-S0[i][0])*t,S0[i][1]+(S0[i+1][1]-S0[i][1])*t]);}pts.push(S0[S0.length-1]);
        const pos=[],uv=[],idx=[];let s=0;pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;const nx=-tz/l,nz=tx/l,w=1.4+(i/pts.length)*1.2;if(i)s+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]);
          let y=-1e9;for(const k of[-1,0,1])y=Math.max(y,C.gH(p[0]+nx*w*k,p[1]+nz*w*k));[-1,1].forEach(k=>{pos.push(p[0]+nx*w*k,y+.08,p[1]+nz*w*k);uv.push((k+1)/2,s/6);});if(i<pts.length-1){const j=i*2;idx.push(j,j+2,j+1,j+1,j+2,j+3);}});
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);const U={t:{value:0},dark:{value:0}};C.STRU=U;
        const m=new THREE.Mesh(g,waterMat(U,{speed:1.3,sx:6,sy:.6,white:'.12'}));m.renderOrder=2;m.__pxSkip=1;R.add(m);}
      /* tree ferns and ground ferns: the place's name */
      {const tf=[],gf=[];const n1=[26,40,56][q],n2=[110,180,260][q];for(let i=0;i<n1*4&&tf.length<n1;i++){const x=-46+r()*92,z=-46+r()*92;if(offPlace(x,z)||z<zc(x)+2)continue;tf.push({x,z,s:1+r()*.5,h:1.1+r()*1.5,r:r()*6});}
        for(let i=0;i<n2*4&&gf.length<n2;i++){let x,z;if(i%3===0){const a=r()*6.3;x=POOL.x+Math.cos(a)*POOL.rx*(1.25+r()*.6);z=POOL.z+Math.sin(a)*POOL.rz*(1.3+r()*.7);}else{x=-47+r()*94;z=-47+r()*94;}
          if(PATHS.some(P=>segD(x,z,P)<1.6)||(Math.abs(x-PUB.x)<9&&z>-8&&z<11)||poolQ(x,z)<1.15||segD(x,z,OUT)<2||Math.hypot(x-ARR[0],z-ARR[1])<3)continue;if(Math.abs(z-zc(x))<2.6&&!(x>RAMP[0]&&x<RAMP[1]))continue;gf.push({x,z,s:.55+r()*.4,r:r()*6});}
        ferns(R,C,tf,true);ferns(R,C,gf,false);}
      /* Timber Kit: lanterns along the path, signposts, barrels and a fence round the beer garden; the lookout bench */
      const K=kitIn(C);[[-20,10.6],[-10,11.8],[6,11.8],[18,10.8],[10.8,-4],[-28,-4],[-30,-20],[-2,6.6],[2,6.6]].forEach(([x,z])=>K.lantern(x,z));
      K.signpost('SALT LAKE  ←',-40,11.2,.1);K.signpost('MILL LAKE  →',40,10.6,-.1);K.signpost('FERN FALLS',-3,16,.15);K.signpost('PLATEAU  ↑',-27,-12,.2);
      K.barrel(7.6,4.6);K.barrel(8.4,5.2);K.crate(-8.4,4.4);K.bench(LOOK[0],LOOK[1],-.6);K.bench(13,-15.6,-.4);
      K.fence([[-19,5],[-19,14],[-9.5,14]]);K.logs(-38,-6,{n:3,rows:2,len:2.4,rot:.3});kitDone(R,C);
      /* the beer garden (Deco Kit): picnic tables under umbrellas, festoon lights, potted plants by the door */
      [[-15,7.4,'umbn','#2f6a4a'],[-12,11,'umbw','#c8553d'],[-15.6,11.6,'umbn','#d8a03a']].forEach(([x,z,u,c])=>{deco(R,'picnic',x,z,.15);deco(R,u,x,z,0,c);C.solid(x-1,z-.5,x+1,z+.5);});
      deco(R,'palm',-3.2,5.8,0);deco(R,'palm',3.2,5.8,0);deco(R,'chalk',3.6,6.8,-.3);deco(R,'flowers',-9.6,4.2,0);deco(R,'flowers',9.6,4.2,0);
      /* the adventure board out front (like Paul's painting: roof, lamp, notes and a big '!') */
      {const g=new THREE.Group();g.position.set(BOARD[0],C.gH(BOARD[0],BOARD[1]),BOARD[1]);g.rotation.y=.25;R.add(g);C.bx(g,.14,2.4,.14,'#5a3a22',-.9,1.2,0);C.bx(g,.14,2.4,.14,'#5a3a22',.9,1.2,0);C.bx(g,2.1,.08,.6,'#7a5a3a',0,2.42,0);
        const rf=C.bx(g,2.4,.1,.9,'#6a4a32',0,2.56,0);rf.rotation.x=.12;
        sign(g,1.9,1.3,(x,w,h)=>{x.fillStyle='#8a5e36';x.fillRect(0,0,w,h);x.fillStyle='#a8784a';x.fillRect(8,8,w-16,h-16);const notes=[[20,20,'#f6ecd2'],[112,30,'#f2e2b6'],[60,100,'#f6ecd2'],[160,96,'#efe0c0']];
          notes.forEach(([a,b,c])=>{x.fillStyle=c;x.fillRect(a,b,62,70);x.fillStyle='#8a6a4a';for(let i=0;i<5;i++)x.fillRect(a+8,b+12+i*11,40-(i%2)*12,3);x.fillStyle='#c83a2a';x.beginPath();x.arc(a+31,b+4,4,0,6.3);x.fill();});
          x.fillStyle='#f6ecd2';x.fillRect(w/2-26,h/2-34,52,70);x.fillStyle='#c83a2a';x.font='bold 56px Georgia';x.textAlign='center';x.fillText('!',w/2,h/2+24);},0,1.45,.08);
        C.solid(BOARD[0]-1.1,BOARD[1]-.4,BOARD[0]+1.1,BOARD[1]+.4);}
      /* a warm light at the pub door at night */try{const pl=new THREE.PointLight(0xffc488,0,14,2);pl.position.set(0,2.6,4);R.add(pl);C.DOORL=pl;}catch(e){}},
    tick:(dt,t,C)=>{const n=nt();if(C.FALLU){C.FALLU.t.value+=dt;C.FALLU.dark.value=n;}if(C.STRU){C.STRU.t.value+=dt;C.STRU.dark.value=n;}
      (C.FOAM||[]).forEach((f,i)=>{f.rotation.z+=dt*(.15+i*.1)*(i%2?-1:1);f.material.opacity=(.75-i*.18)*(1-n*.5)+Math.sin(t*3+i)*.06;});
      (C.MIST||[]).forEach(s=>{const u=s.userData;s.position.y=WL+.6+((t*.35+u.p)%2.4);s.position.x=u.x+Math.sin(t*.7+u.p)*.4;s.material.opacity=.42*(1-((t*.35+u.p)%2.4)/2.4)*(1-n*.6);});
      try{C.KIT&&C.KIT.tick(dt,{dark:n,wind:.4});}catch(e){}if(C.DOORL)C.DOORL.intensity=.35*n;
      /* walking in once opens Fern Falls (Postie Ken can bring Kip back, free) */
      if(FERN_LIVE&&!(S.edgeOpen&&S.edgeOpen.fern)&&zoneOf(player.x)==='fern'){EDGES.open('fern');setTimeout(()=>{try{toast('🍺 Fern Falls found! Postie Ken can bring you here for free.',4);}catch(e){}},1600);}},
    targets:(TT,C)=>{TT.push({x:C.CX+BOARD[0],z:BOARD[1]+1.1,r:1.6,label:'📜 Adventure board',act:board});
      TT.push({x:C.CX+POOL.x-4,z:POOL.z+POOL.rz+1.2,r:1.8,label:'🎣 Fish in the falls pool',act:()=>{try{startFishing({name:'the Fern Falls pool',river:true,x:C.CX+POOL.x-4,z:POOL.z+POOL.rz+.2});}catch(e){toast('Fishing opens soon here',1.6);}}});
      TT.push({x:C.CX+LOOK[0],z:LOOK[1]+1,r:1.6,label:'📷 Fern Falls view',act:()=>{S.fern=S.fern||{};if(!S.fern.view){S.fern.view=1;S.coins=(S.coins||0)+rw(10);save();toast('+'+rw(10)+' coins · Fern Falls view',2.4);}
        say1('Kip',nt()>.5?'The falls glow silver in the moonlight, and the pub windows are all gold. Adventurers must love coming home to this.':'Ferns taller than me, and a waterfall right behind the pub! Mum would want a picnic here.');}});}});
  FERN.C=C;
  /* Salt Lake needs no opening quest (Paul, 16 Dec 2026: 'Salt Lake ไม่ต้องมีเควส สามารถเดินไปได้เลย'): the gate from Brick Town is always open */
  try{const o0=EDGES.opened;EDGES.opened=id=>id==='bsalt'||o0(id);}catch(e){}
  try{EDGES.lockMsg.fern='Fern Falls opens soon.';}catch(e){}
  reg({id:'fern',zone:'fern',parent:null,kind:'town',name:{en:'Fern Falls',th:'เฟิร์นฟอลส์'},safe:true});
  EDGES.link('bsalt','e','fern','w',{pb:[CX-45,8.2],la:'Fern Falls',lb:'Salt Lake'});
  EDGES.link('fern','e','tlow','w',{pa:[CX+45,8.2],la:'Mill Lake',lb:'Fern Falls'});

  /* ======================= 2. The Adventurer Pub (inside) ======================= */
  const PX=7140,RW=30,RD2=22,X1=-15,X2=15,Z1=-11,Z2=11,MEZ={x1:8,x2:15,z1:-11,z2:4,y:3},ST={x1:9.1,x2:10.9,z1:4,z2:9},NST=8;
  const JOBS=[['guardian','Guardian','Shield and acorn armour. The Guardian holds the line so friends can work behind him.'],
    ['ranger','Ranger','Leafy hood and a trusty boomerang. Quick on his feet, sharp-eyed, best from a distance.'],
    ['tidemage','Tide Mage','A shell staff and sea magic from the island. Waves push monsters back and wash friends well again.'],
    ['brewmaster','Brewmaster','Coffee pot and café apron. Brews that lift the whole team and patch them up between fights.']];
  const P=EDGEMAP.make({id:'fernpub',cx:PX,half:26,title:'Fern Falls · Adventurer Pub',eb:'Grand hall · rooms upstairs',bg:'#a8784a',indoor:true,arrive:[0,8.6],hAt:()=>2,
    note:'Rest upstairs, eat at the bar, read the adventure board. Tap the door at the front to step out.',
    walk:(lx,lz)=>{if(!(lx>X1+.6&&lx<X2-.6&&lz>Z1+.6&&lz<Z2-.4))return false;
      /* under the mezzanine is a wall at ground level: only the stairs lead up */if(lx>MEZ.x1-.4&&lz<MEZ.z2+.4&&lz>MEZ.z2-.4&&!(lx>ST.x1&&lx<ST.x2))return false;
      if(lx>MEZ.x1-.4&&lx<MEZ.x1+.4&&lz<MEZ.z2)return false;if(lz>MEZ.z2&&lz<ST.z2+.3&&((lx>ST.x1-.5&&lx<ST.x1)||(lx>ST.x2&&lx<ST.x2+.5)))return false;return true;},
    build:(R,P)=>{const q=gq();
      /* floor: warm planks; a lawn outside the walls so no sky shows */
      P.plane(R,RW,RD2,P.planks(RW,RD2,'#a8703e','#7a4a26'),0,.01,0);
      {const m=new THREE.Mesh(new THREE.PlaneGeometry(90,90),L('#6a8a4a'));m.rotation.x=-Math.PI/2;m.position.y=-.03;m.receiveShadow=true;R.add(m);}
      /* walls: red brick, two storeys at the back and sides, low at the front (cut-away) with the doorway */
      const brick=new THREE.MeshLambertMaterial({map:P.tex(128,128,(x)=>{x.fillStyle='#9a4a32';x.fillRect(0,0,128,128);for(let j=0;j<16;j++)for(let i=0;i<5;i++){x.fillStyle=`hsl(${12+((i*7+j*3)%6)},${44+(i+j)%3*5}%,${34+((i*5+j*11)%9)}%)`;x.fillRect(i*26+(j%2)*13-13,j*8+1,24,6);}},4,2)});
      const H2=7.2;P.bx(R,RW,H2,.5,brick,0,H2/2,Z1);P.bx(R,.5,H2,RD2,brick,X1,H2/2,0);P.bx(R,.5,H2,RD2,brick,X2,H2/2,0);
      P.bx(R,RW/2-1.8,.8,.5,brick,-(RW/4+.9),.4,Z2);P.bx(R,RW/2-1.8,.8,.5,brick,RW/4+.9,.4,Z2);
      /* the doorway: two low cream posts only (the camera looks in over the front wall) and a door mat */
      [-1,1].forEach(s=>{P.bx(R,.4,1.1,.6,'#e9dcc0',s*1.8,.55,Z2);});P.bx(R,2.6,.02,1.2,'#7a3a2a',0,.02,Z2-1.1);
      P.bx(R,RW,.3,.6,'#e9dcc0',0,H2,Z1);P.bx(R,.6,.3,RD2,'#e9dcc0',X1,H2,0);P.bx(R,.6,.3,RD2,'#e9dcc0',X2,H2,0);
      /* arched windows high on the west wall (glow in the evening) and on the back wall upstairs */
      const winM=new THREE.MeshBasicMaterial({color:0xcfe8f0});P.WIN=winM;
      [-6,0,6].forEach(z=>{const w=P.bx(R,.12,2.4,1.8,winM,X1+.3,4.9,z);const a=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.12,16,1,false,0,Math.PI),winM);a.rotation.z=Math.PI/2;a.rotation.y=Math.PI/2;a.position.set(X1+.3,6.1,z);R.add(a);P.bx(R,.18,2.6,.14,'#e9dcc0',X1+.32,4.9,z);});
      [-11,-5,1].forEach(x=>{P.bx(R,1.6,1.8,.12,winM,x,5.6,Z1+.3);P.bx(R,1.8,.14,.2,'#e9dcc0',x,4.66,Z1+.32);});
      /* the long bar on the west side: counter with a brass rail, taps, stools, shelves of bottles, the pub's chalk sign */
      {const bz1=-6.5,bz2=4.5,bx=-11;P.bx(R,1,1.1,bz2-bz1,'#7a4a28',bx,.55,(bz1+bz2)/2);P.bx(R,1.3,.1,bz2-bz1+.3,'#5a3418',bx,1.15,(bz1+bz2)/2);P.cy(R,.04,bz2-bz1,'#d8b040',bx+.62,.3,(bz1+bz2)/2).rotation.x=Math.PI/2;
        for(let z=bz1+1.5;z<bz2-1;z+=1.1){P.cy(R,.05,.45,'#d8b040',bx-.2,1.42,z);P.bx(R,.14,.12,.14,'#2f2a26',bx-.2,1.68,z);}
        P.solid(bx-.7,bz1-.2,bx+.7,bz2+.2);for(let z=bz1+1;z<bz2;z+=1.6)deco(R,'stool',bx+1.3,z,0,'#2f6a5a');
        P.bx(R,.5,3.2,bz2-bz1+1,'#6a3e22',X1+.5,1.6,(bz1+bz2)/2);const bcol=['#3a6a3a','#8a3a2a','#c8a040','#2a4a6a','#e8e0c8','#5a2a4a'];
        for(let sh=0;sh<3;sh++){P.bx(R,.6,.06,bz2-bz1+.8,'#5a3418',X1+.7,.9+sh*.9,(bz1+bz2)/2);for(let z=bz1;z<bz2;z+=.34)P.cy(R,.07,.32+((z*7|0)%3)*.06,bcol[((z*13|0)+sh)%6],X1+.72,1.1+sh*.9,z);}
        P.solid(X1,bz1-.5,X1+1,bz2+.5);
        sign(R,3,1.3,(x,w,h)=>{x.fillStyle='#5a3a22';x.fillRect(0,0,w,h);x.fillStyle='#2a3a32';x.fillRect(12,12,w-24,h-24);x.fillStyle='#f4ecd8';x.textAlign='center';x.font='italic 56px Georgia';x.fillText('Quokka Cafe’s',w/2,h*.43);x.font='bold 62px Georgia';x.fillText('Adventurer Pub',w/2,h*.78);},X1+.55,3.9,(bz1+bz2)/2,Math.PI/2);
        deco(R,'flags',-9,-1,Math.PI/2);deco(R,'lights',-6,0,Math.PI/2);}
      /* tables in the hall */
      [[-4.5,4.5],[3,6.2],[-5,-2.5],[1.5,-1]].forEach(([x,z],i)=>{deco(R,'bistro',x,z,i*.7,'#6a3e22');P.solid(x-.6,z-.6,x+.6,z+.6);});
      /* the fireplace on the wall under the mezzanine, armchairs and a rug */
      {const fx=MEZ.x1-.3,fz=-5.5;P.bx(R,1,2.6,3.2,'#a09484',fx,1.3,fz);P.bx(R,.7,1.2,1.6,'#2a1a12',fx-.2,.65,fz);P.bx(R,1.3,.2,3.6,'#7a5a3a',fx-.1,2.7,fz);
        const fm=new THREE.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:.9});P.FIRE=[];for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.22-i*.04,.7-i*.12,6),fm.clone());c.position.set(fx-.45,.45,fz-.35+i*.35);R.add(c);P.FIRE.push(c);}
        try{const pl=new THREE.PointLight(0xff9a50,.35,9,2);pl.position.set(fx-1.4,1.2,fz);R.add(pl);P.FIREL=pl;}catch(e){}
        P.solid(fx-.6,fz-1.7,fx+.6,fz+1.7);deco(R,'rug',fx-2.6,fz,Math.PI/2,'#8a3a3a');deco(R,'armchair',fx-3.4,fz-1.6,Math.PI*.7,'#2f6a5a');deco(R,'armchair',fx-3.4,fz+1.6,Math.PI*.3,'#2f6a5a');
        P.solid(fx-4,fz-2.2,fx-2.8,fz-1);P.solid(fx-4,fz+1,fx-2.8,fz+2.2);}
      /* the mezzanine: deck at y 3 over the east side, white lace railing, two guest rooms; stairs up from the hall */
      P.deck(MEZ.x1,MEZ.z1,MEZ.x2,MEZ.z2,MEZ.y);{const fl=P.plane(R,MEZ.x2-MEZ.x1,MEZ.z2-MEZ.z1,P.planks(MEZ.x2-MEZ.x1,MEZ.z2-MEZ.z1,'#a8703e','#7a4a26'),(MEZ.x1+MEZ.x2)/2,MEZ.y+.01,(MEZ.z1+MEZ.z2)/2);
        P.bx(R,MEZ.x2-MEZ.x1,.3,MEZ.z2-MEZ.z1,'#6a3e22',(MEZ.x1+MEZ.x2)/2,MEZ.y-.15,(MEZ.z1+MEZ.z2)/2);P.bx(R,.3,MEZ.y,MEZ.z2-MEZ.z1,brick,MEZ.x1+.15,MEZ.y/2,(MEZ.z1+MEZ.z2)/2);P.bx(R,MEZ.x2-MEZ.x1,MEZ.y,.3,brick,(MEZ.x1+MEZ.x2)/2,MEZ.y/2,MEZ.z2-.15);
        const lace=new THREE.MeshLambertMaterial({color:0xf4efe2});const rail=(x1,z1,x2,z2)=>{const L2=Math.hypot(x2-x1,z2-z1),n=Math.max(2,Math.round(L2/.32)),ang=Math.atan2(z2-z1,x2-x1);const b=P.bx(R,L2,.08,.1,lace,(x1+x2)/2,MEZ.y+1,(z1+z2)/2,-ang);
          for(let i=0;i<=n;i++){const t=i/n;const p=new THREE.Mesh(new THREE.BoxGeometry(.05,.95,.05),lace);p.position.set(x1+(x2-x1)*t,MEZ.y+.5,z1+(z2-z1)*t);R.add(p);}};
        rail(MEZ.x1+.05,MEZ.z1,MEZ.x1+.05,MEZ.z2);rail(MEZ.x1,MEZ.z2-.05,ST.x1,MEZ.z2-.05);rail(ST.x2,MEZ.z2-.05,MEZ.x2,MEZ.z2-.05);
        [-9.5,-4,1.5].forEach(z=>P.cy(R,.12,MEZ.y,'#f4efe2',MEZ.x1+.25,MEZ.y/2,z));
        /* rooms: a partition, two beds, chests, lamps, a framed ship, the rest sign */
        P.bx(R,MEZ.x2-MEZ.x1-2.2,2.4,.14,'#e9dcc0',(MEZ.x2+MEZ.x1+2.2)/2,MEZ.y+1.2,-4.5);P.solid(MEZ.x1+2.2,-4.6,MEZ.x2,-4.4);
        [[-8,'#2f7a7a'],[-1.2,'#2f7a7a']].forEach(([z,c])=>{deco(R,'ttbed',13.2,z,-Math.PI/2,c,MEZ.y);deco(R,'ttchest',11.3,z,-Math.PI/2,'#8a5a32',MEZ.y);deco(R,'flamp',14,z-1.7,0,null,MEZ.y);P.solid(12,z-1.2,15,z+1.2);});
        sign(R,2.6,1.2,(x,w,h)=>{x.fillStyle='#e8d6a8';x.fillRect(0,0,w,h);x.strokeStyle='#8a5a32';x.lineWidth=10;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#3a2414';x.textAlign='center';x.font='bold 52px Georgia';x.fillText('Rest · 20 coins',w/2,h*.45);x.font='38px Georgia';x.fillText('Full HP + Stamina ♥',w/2,h*.8);},X2-.3,MEZ.y+3,-4.6,-Math.PI/2);}
      /* the staircase: real steps (each its own deck height), cream balusters, brass newel caps */
      for(let i=0;i<NST;i++){const z2=ST.z2-i*(ST.z2-ST.z1)/NST,z1=z2-(ST.z2-ST.z1)/NST,y=(i+1)*MEZ.y/NST;P.deck(ST.x1,z1,ST.x2,z2,y);P.bx(R,ST.x2-ST.x1,y,z2-z1,'#8a5430',(ST.x1+ST.x2)/2,y/2,(z1+z2)/2);P.bx(R,ST.x2-ST.x1+.06,.05,z2-z1+.04,'#a86a3a',(ST.x1+ST.x2)/2,y+.02,(z1+z2)/2);}
      [ST.x1-.1,ST.x2+.1].forEach(x=>{for(let i=0;i<=NST;i++){const z=ST.z2-i*(ST.z2-ST.z1)/NST,y=i*MEZ.y/NST;const p=new THREE.Mesh(new THREE.BoxGeometry(.06,.9,.06),L('#f4efe2'));p.position.set(x,y+.45,z);R.add(p);}
        const ang=Math.atan2(MEZ.y,ST.z2-ST.z1),len=Math.hypot(MEZ.y,ST.z2-ST.z1);const hr=P.bx(R,.1,.1,len,'#7a4a28',x,MEZ.y/2+.92,(ST.z1+ST.z2)/2);hr.rotation.x=ang;
        P.cy(R,.1,1.1,'#7a4a28',x,.55,ST.z2+.1);const k=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),L('#d8b040'));k.position.set(x,1.18,ST.z2+.1);R.add(k);});
      /* the back wall: Paul's four Kip job portraits in gold frames, a name plaque each; the adventure board beside them */
      {const TL=new THREE.TextureLoader();P.JOBP=[];JOBS.forEach(([k,n],i)=>{const x=-12.2+i*3.4,y=2.75,z=Z1+.3;P.bx(R,1.82,2.82,.1,'#c8a040',x,y,z);P.bx(R,1.62,2.62,.12,'#7a5418',x,y,z+.01);
          const t=TL.load('art/jobs/kip-job-'+k+'.webp');const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,2.5),new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}));m.position.set(x,y,z+.08);R.add(m);
          const lmp=P.bx(R,.5,.08,.24,'#d8b040',x,y+1.55,z+.2);const lg=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0xffe4a0}));lg.position.set(x,y+1.5,z+.32);R.add(lg);
          P.JOBP.push({k,n,x,z});});
        const bx=3.4;P.bx(R,3,2.1,.16,'#6a4228',bx,2.4,Z1+.3);sign(R,2.7,1.8,(x,w,h)=>{x.fillStyle='#8a5e36';x.fillRect(0,0,w,h);for(let i=0;i<7;i++){const a=20+(i%4)*84,b=20+(i>>2)*108;x.fillStyle=i%2?'#f2e2b6':'#f6ecd2';x.fillRect(a,b,70,90);x.fillStyle='#8a6a4a';for(let j=0;j<5;j++)x.fillRect(a+8,b+16+j*13,50-(j%2)*14,3);x.fillStyle='#c83a2a';x.beginPath();x.arc(a+35,b+6,5,0,6.3);x.fill();}
          x.fillStyle='#e8d8b0';x.fillRect(w-110,h-120,90,100);x.strokeStyle='#a0522d';x.lineWidth=4;x.beginPath();x.moveTo(w-100,h-100);x.lineTo(w-40,h-40);x.moveTo(w-40,h-100);x.lineTo(w-100,h-40);x.stroke();},bx,2.4,Z1+.42);
        sign(R,1.2,.9,(x,w,h)=>{x.fillStyle='#c8a040';x.beginPath();x.moveTo(w/2,4);x.lineTo(w-8,h*.3);x.lineTo(w-8,h*.7);x.lineTo(w/2,h-4);x.lineTo(8,h*.7);x.lineTo(8,h*.3);x.fill();x.strokeStyle='#5a3418';x.lineWidth=8;x.beginPath();x.moveTo(30,20);x.lineTo(w-30,h-20);x.moveTo(w-30,20);x.lineTo(30,h-20);x.stroke();},bx,3.9,Z1+.44);
        P.solid(X1,Z1,MEZ.x1,Z1+.9);}
      /* plants, a ship model, a ship's wheel on the west wall */
      deco(R,'palm',-13.6,9.6,0);deco(R,'palm',6.6,9.6,0);deco(R,'planter',-13.6,-9.8,0);deco(R,'bookcase',6.2,-10.2,0,'#6a3e22');P.solid(5.2,-10.8,7.2,-9.6);
      {const wh=new THREE.Mesh(new THREE.TorusGeometry(.6,.06,6,16),L('#7a4a28'));wh.position.set(X1+.35,3.9,8);wh.rotation.y=Math.PI/2;R.add(wh);for(let i=0;i<8;i++){const sp=P.bx(R,.05,1.5,.05,'#7a4a28',X1+.35,3.9,8);sp.rotation.x=i*Math.PI/8;}}
      /* warm lights */try{[[-6,4.6,2],[2,4.6,-3],[11.5,5.6,-4]].forEach(([x,y,z])=>{const l=new THREE.PointLight(0xffc488,.3,16,2);l.position.set(x,y,z);R.add(l);});}catch(e){}
      R.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});
      /* people: Barkeep Moss (quokka) behind the bar, adventurers round the tables */
      try{P.npc(R,'dad',{name:'Moss',fur:'#9a7a58',hat:null,prop:'cup',cloth:{shirt:'#f2ead6',pat:'plain',trim:'#2f6a5a',apron:'#2f6a5a',pants:'#4a3a2a'},acc:{scarf:'#2f6a5a'}},-12.4,-1,Math.PI/2);}catch(e){}
      try{P.npc(R,'bob',{name:'Adventurer',prop:'cup',hat:{k:'cap',c:'#2f5a8a',b:'#1f3a5a'},acc:{bag:'#8a5a32'}},-4.5,3.4,Math.PI*.15);}catch(e){}
      try{P.npc(R,'mina',{name:'Adventurer',prop:'cup',acc:{scarf:'#c8553d'}},-3.4,5.4,-Math.PI*.6);}catch(e){}
      try{P.npc(R,'remy',{name:'Adventurer',prop:'cup',hat:{k:'bucket',c:'#6a7a3a',b:'#4a5a2a'},acc:{scarf:'#3a6a3a'}},4.2,7.2,-Math.PI*.7);}catch(e){}
      try{P.npc(R,'hoot',{name:'Adventurer',prop:'lantern'},MEZ.x1-3.6,-8.2,Math.PI*.6);}catch(e){}},
    tick:(dt,t,P)=>{try{gulls.forEach(g=>{g.m.visible=false;});}catch(e){}(P.FIRE||[]).forEach((c,i)=>{c.scale.y=.85+Math.sin(t*9+i*2)*.15+Math.sin(t*23+i)*.06;c.material.color.setHSL(.07+Math.sin(t*5+i)*.015,1,.55);});if(P.FIREL)P.FIREL.intensity=.32+Math.sin(t*11)*.05;
      if(P.WIN){const n=nt();P.WIN.color.setRGB(.81+n*.18-.6*n,.91-.2*n,.94-.55*n);}},
    targets:(TT,P)=>{TT.push({x:PX-9.6,z:-1,r:1.8,label:'🍺 Bar · food & drink',act:bar});
      TT.push({x:PX-9.6,z:2.6,r:1.4,label:'💬 Talk to Moss',act:moss});
      TT.push({x:PX+3.4,z:Z1+1.6,r:1.6,label:'📜 Adventure board',act:board});
      (P.JOBP||[]).forEach((j,i)=>TT.push({x:PX+j.x,z:Z1+1.6,r:1.3,label:'🖼 '+j.n+' · Kip’s job',act:()=>job(i)}));
      TT.push({x:PX+12,z:-3.4,r:2,label:'🛏️ Rest upstairs · 20 coins',act:rest});
      TT.push({x:PX+MEZ.x1-2.2,z:-5.5,r:1.6,label:'🔥 Warm up by the fire',act:()=>say1('Kip',nt()>.5?'The fire crackles, the rain taps the big windows, someone at the bar is telling a tall tale about a giant echidna.':'Even in summer they keep a little fire going. It smells like gum leaves and toast.')});}});
  FERN.P=P;P.K.door=[PX,Z2-.4];
  reg({id:'fernpub',zone:'fernpub',kind:'submap',parent:'fern',name:{en:'Fern Falls · Adventurer Pub',th:'ผับนักผจญภัย'},safe:true});
  EDGES.door('fern',[CX+DOOR[0],DOOR[1]],'fernpub',{in:'🍺 Enter the Adventurer Pub',out:'🚪 Back out to Fern Falls'});
  /* pub menus and talk */
  const MENU=[['🥧 Meat pie',6,18],['🍞 Damper and golden syrup',5,14],['🫚 Ginger beer',4,10],['🍰 Lamington',5,12],['🐟 Fish and chips',14,34],['🍖 Adventurer’s roast',20,46]];
  function bar(){if(!running||overlay)return;const opts=MENU.map((m,i)=>({id:'fp'+i,name:m[0],note:'+'+m[2]+' stamina',lock:null,fare:m[1],btn:'Buy',ride:()=>{try{eat(m[2],m[0].replace(/^\S+ /,''));}catch(e){S.stamina=Math.min(100,(S.stamina||0)+m[2]);}try{save();}catch(e){}}}));
    openTravel('🍺 Adventurer Pub · bar','Moss cooks it hot · coins only',opts,'Eat before the trail, eat after it');opts.forEach(o=>{const el=document.getElementById('go-'+o.id);if(el)el.textContent='Buy · '+o.fare+'c';});}
  function moss(){S.fern=S.fern||{};if(!S.fern.moss){S.fern.moss=1;save();say([{who:'Moss',text:'G’day, Kip! Welcome to the Adventurer Pub. Brick Town miners on one side, Timber Town carpenters on the other, and every adventurer in between.'},
      {who:'Moss',text:'Rooms are upstairs, twenty coins for a full night’s rest. The board by the stairs has the jobs, and those four portraits? Those are the four paths an adventurer can take.'},
      {who:'Kip',text:'They all look a lot like me.'},{who:'Moss',text:'Funny, that. Must be a quokka thing.'}]);return;}
    const L2=['No monsters in here, mate. Fern Falls is safe ground. Leave your worries at the door with your boots.','The trails up past the falls are getting busy. Rest up before you go.','Tide Mage tip: never cast a wave near the bar. Ask me how I know.'];say1('Moss',L2[RD()%L2.length]);}
  function board(){try{if(window.__COMBAT&&__COMBAT.board){__COMBAT.board();return;}}catch(e){}
    say([{who:'Adventure board',text:'MONSTER HUNTS · coming soon. Trails out of Brick Town and Timber Town are being scouted.'},{who:'Kip',text:'Fern Falls is the meeting point, then. I’d better learn a job first.'}]);}
  function job(i){const j=JOBS[i];say([{who:j[1],text:j[2]},{who:'Moss',text:'You’ll pick your path when the adventurer guild opens. Until then, have a good long look.'}]);}
  function rest(){if((S.coins||0)<20){toast('Rest costs 20 coins',1.8);return;}S.coins-=20;transit=true;fadeTarget=.95;toast('🛏️ Resting upstairs…',2);
    setTimeout(()=>{try{S.stamina=typeof STAM_MAX!=='undefined'?STAM_MAX:100;S.time+=120;}catch(e){}try{window.__COMBAT&&__COMBAT.healFull&&__COMBAT.healFull();}catch(e){}try{save();}catch(e){}fadeTarget=0;transit=false;
      say1('Kip','Clean sheets, a soft pillow and the sound of the falls. Full of beans again!');},1600);}
  /* the sky gulls that circle Kip stay outside the pub */
  setInterval(()=>{try{const inside=zoneOf(player.x)==='fernpub';gulls.forEach(g=>{if(inside){if(g.m.__fh===undefined)g.m.__fh=g.m.visible;g.m.visible=false;}else if(g.m.__fh!==undefined){g.m.visible=g.m.__fh;g.m.__fh=undefined;}});}catch(e){}},150);
  /* travel from the world map (free once Kip has walked in; GMs always) */
  FERN.canTravel=()=>{try{return EDGES.gm()||(FERN_LIVE&&!!(S.edgeOpen&&S.edgeOpen.fern));}catch(e){return false;}};
  FERN.travel=()=>{if(!FERN.canTravel()||transit)return;try{if(window.__SCENES&&__SCENES.on&&__SCENES.show)__SCENES.show('fern',9000,true);}catch(e){}
    transit=true;fadeTarget=.95;setTimeout(()=>{try{tripEnsure('fern');const a=TRIPS.fern.K.arrive;player.bike=false;player.carry=null;player.lying=false;player.x=a[0];player.z=a[1];try{player.mesh.position.set(a[0],groundY(a[0],a[1]),a[1]);}catch(e){}
      S.time+=30;updateCamera(0,true);try{hideOverlays();}catch(e){}S.seenZ=S.seenZ||{};S.seenZ.fern=1;try{save();}catch(e){}try{window.__SCENES&&__SCENES.hide&&__SCENES.hide(1400);}catch(e){}}catch(e){console.warn('fern travel',e);}fadeTarget=0;transit=false;toast('🍺 Fern Falls',2);},800);};
  FERN.bar=bar;FERN.rest=rest;FERN.board=board;FERN.job=job;
  /* Postie Ken: a post box in Fern Falls, and the trip here is free once Kip has walked in */
  try{if(window.__POSTIE&&!__POSTIE.TOWNS.includes('fern'))__POSTIE.TOWNS.push('fern');}catch(e){}
  console.log('Fern Falls lab on');
}catch(e){console.error('fern falls',e);}})();
