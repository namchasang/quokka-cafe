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
/* Paul, 19 Dec 2026: limited opening, every signed-in account; only the first boss (Queen Weaver, Valley Bridge) is playable, other guild hunts show as coming soon (part 039 battleOpen, part 188-bwquest) */
var FERN_LIVE=true;
const FERN={live:FERN_LIVE,on:false,C:null,P:null};window.__FERN=FERN;
/* Register this preview only after the signed-in account passes both checks. */
FERN.authorize=async function(user,gm){
  /* Paul, 19 Dec 2026: every GM account (server list qc_is_gm, Google sign-in with a confirmed email) can play Fern Falls, the pub and the Adventurer quest; players see nothing until FERN_LIVE */
  /* WO-0 (lead, 19 Dec 2026): once FERN_LIVE is true every signed-in Google account passes, not only GM accounts; until then GM only */
  if(FERN.on||!(gm||FERN_LIVE)||!user?.email_confirmed_at||user.app_metadata?.provider!=='google'||AUTH.user!==user||!AUTH.s)return;
  if(!EDGES.on||!EDGEMAP.make)return;
  FERN.brewAccount=user;FERN.on=true;
  try{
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
  /* Fern Falls 2 (Paul, 20 Dec 2026: 'หญ้า fern falls ประยุกต์แนวทางจาก serpentine map ให้สวยเท่ากัน มีลำธารไหลผ่านตึก pub ทางขวา มีสะพานไม้ข้าม เตมรายละเอียดให้สวยเลย'):
     Look Lab ?fern2 (remembered qc-fern2, ?nofern2 clears), FERN2_LIVE=false: greener meadow palette and denser grass, flowers and bushes like the lush
     Serpentine camp, mossy boulders round the pool, the cliff foot and the new brook, a brook from the pool down past the pub's right side to the
     camera edge (Serpentine water shader from part 188-serpwater, laid on the ground, never dug in), a timber footbridge where the main path crosses it. */
  var FERN2_LIVE=false;const FERN2=(()=>{const q=location.search+location.hash;try{if(/[?&#]nofern2\b/.test(q))localStorage.removeItem('qc-fern2');else if(/[?&#]fern2\b/.test(q))localStorage.setItem('qc-fern2','1');}catch(e){}
    let on=FERN2_LIVE;try{on=on||localStorage.getItem('qc-fern2')==='1';}catch(e){}return on&&!/[?&#]nofern2\b/.test(q);})();FERN.f2=FERN2;
  const BROOK=[[12.8,-19],[13.4,-12],[14.4,-4],[14.1,4],[13.3,10],[12,18],[10.2,27],[8,37],[6,52]],BRIDGE={z:9.9,w:2.2};
  const PAL=FERN2?{g0:'#4f8a3a',g1:'#5c9a40',g2:'#69a646',g3:'#78b14e',g4:'#88ba58',dry:'#9aa860',dirt:'#6a5038',rock:'#8a8680',path:'#c9ae7e',pathE:'#a88c62',gravel:'#aaa08c',sandW:'#9a8a6a',sand:'#c8b48a',sandB:'#b49e74'}:{g0:'#4a6e38',g1:'#567c40',g2:'#628848',g3:'#709450',g4:'#7e9e58',dry:'#8e9460',dirt:'#6a5038',rock:'#8a8680',path:'#c2a77a',pathE:'#a08660',gravel:'#aaa08c',sandW:'#9a8a6a',sand:'#c8b48a',sandB:'#b49e74'};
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
  /* Fern Falls 2: brook, bed, bank boulders, footbridge (see FERN2 above) */
  /* Serpentine-style meadow on Fern Falls, Look Lab (Paul, 20 Dec 2026: 'ทำพื้นหญ้าแบบนี้ใน map fern falls'):
     the camp's ground dressing from the Stream & Falls Engine's lush look, laid on Fern Falls' own ground: sedge and grass clumps,
     wildflower drifts (white, pink, lilac, yellow, blue) and red-brown leaf-litter patches. ?fernmeadow (remembered qc-fernmeadow, ?nofernmeadow clears). */
  var MEADOW_LIVE=false;const MEADOW=(()=>{const q=location.search+location.hash;try{if(/[?&#]nofernmeadow\b/.test(q))localStorage.removeItem('qc-fernmeadow');else if(/[?&#]fernmeadow\b/.test(q))localStorage.setItem('qc-fernmeadow','1');}catch(e){}
    let on=MEADOW_LIVE;try{on=on||localStorage.getItem('qc-fernmeadow')==='1';}catch(e){}return on&&!/[?&#]nofernmeadow\b/.test(q);})();FERN.meadow=MEADOW;
  function meadow(R,C,r,q,off){
    const hs=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s);},sm=t=>t*t*(3-2*t);
    const vn=(x,z)=>{const ix=Math.floor(x),iz=Math.floor(z),fx=sm(x-ix),fz=sm(z-iz);const a=hs(ix,iz),b=hs(ix+1,iz),c=hs(ix,iz+1),d=hs(ix+1,iz+1);return a+(b-a)*fx+(c-a)*fz+(a-b-c+d)*fx*fz;};
    const fbm=(x,z)=>(vn(x,z)*.6+vn(x*2.1+7,z*2.1)*.3+vn(x*4.3,z*4.3+3)*.1);
    const cnv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);return t;};
    const ok=(x,z,pad)=>!off(x,z)&&z>(-46)&&Math.abs(x)<48&&Math.abs(z)<48;
    const free=(x,z)=>!(PATHS.some(P=>segD(x,z,P)<1.4)||(Math.abs(x-PUB.x)<9&&z>-8&&z<11)||poolQ(x,z)<1.3||Math.hypot(x-ARR[0],z-ARR[1])<3||Math.hypot(x-HOME[0],z-HOME[1])<4.5||(FERN2&&segD(x,z,BROOK)<1.8)||Math.abs(z-zc(x))<2.6||z<zc(x)+1);
    /* crossed cards, lit like the ground (up normals), both windings */
    const cross=()=>{const g0=new THREE.PlaneGeometry(1,1).translate(0,.5,0),g1=g0.clone().rotateY(Math.PI/2),pos=[],uv=[],nr=[],ix=[];let o=0;[g0,g1].forEach(g=>{pos.push(...g.attributes.position.array);uv.push(...g.attributes.uv.array);for(let i=0;i<g.attributes.position.count;i++)nr.push(0,1,0);const qi=g.index.array;for(let i=0;i<qi.length;i+=3)ix.push(qi[i]+o,qi[i+1]+o,qi[i+2]+o,qi[i]+o,qi[i+2]+o,qi[i+1]+o);o+=g.attributes.position.count;});
      const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));gg.setIndex(ix);return gg;};
    const place=(geo,mat,L,f)=>{const im=new THREE.InstancedMesh(geo,mat,L.length),d=new THREE.Object3D();L.forEach((e,i)=>{f(d,e);d.updateMatrix();im.setMatrixAt(i,d.matrix);if(e.c)im.setColorAt(i,e.c);});im.receiveShadow=true;im.__pxSkip=1;R.add(im);return im;};
    /* 1. sedge and grass clumps */
    const sedT=cnv(128,128,(g,w,h)=>{for(let i=0;i<30;i++){const x=w*.15+Math.random()*w*.7;g.strokeStyle=['#5d7a34','#7a8f44','#4a6a2c','#8a9a4c'][i%4];g.lineWidth=2+Math.random()*2;g.beginPath();g.moveTo(w/2+(x-w/2)*.25,h);g.quadraticCurveTo(x,h*.55,x+(Math.random()-.5)*34,h*(.05+Math.random()*.35));g.stroke();}});
    const SL=[],NS=[700,1100,1600][q];for(let t=0;t<NS*4&&SL.length<NS;t++){const x=-48+r()*96,z=-48+r()*96;if(!free(x,z))continue;if(fbm(x*.12,z*.12)<.42&&r()>.25)continue;
      SL.push({x,z,s:.55+r()*.55,c:new THREE.Color().setHSL(.2+r()*.06,.38+r()*.2,.5+r()*.18)});}
    place(cross(),new THREE.MeshLambertMaterial({map:sedT,alphaTest:.45,side:THREE.DoubleSide}),SL,(d,e)=>{d.position.set(e.x,C.gH(e.x,e.z)-.04,e.z);d.rotation.set((r()-.5)*.15,r()*3,(r()-.5)*.15);d.scale.set(e.s*(1+r()*.4),e.s,e.s);});
    /* 2. wildflower drifts */
    const flT=cnv(128,128,(g,w,h)=>{[[30,52],[62,34],[94,58],[46,78],[80,82],[20,88]].forEach(([x,y],i)=>{g.strokeStyle='#5a6a50';g.lineWidth=2;g.beginPath();g.moveTo(x+(i%2?4:-4),h-2);g.quadraticCurveTo(x,y+30,x,y+3);g.stroke();
      g.fillStyle='#fff';for(let k=0;k<5;k++){const a=k*1.2566;g.beginPath();g.arc(x+Math.cos(a)*6,y+Math.sin(a)*6,5,0,7);g.fill();}g.fillStyle='#fff2a8';g.beginPath();g.arc(x,y,3.2,0,7);g.fill();});});
    const cols=[0xffffff,0xffffff,0xffc4d6,0xffa6c4,0xd7c6ff,0xffe680,0x8fb4ff,0x7aa0f0,0x8fb4ff],FL=[],NF=[1400,2200,3200][q];
    for(let t=0;t<NF*4&&FL.length<NF;t++){const x=-48+r()*96,z=-48+r()*96;if(!free(x,z))continue;if(fbm(x*.17+11,z*.17)<.5&&r()>.08)continue;FL.push({x,z,s:.4+r()*.35,c:new THREE.Color(cols[r()*cols.length|0])});}
    place(cross(),new THREE.MeshLambertMaterial({map:flT,alphaTest:.5,side:THREE.DoubleSide}),FL,(d,e)=>{d.position.set(e.x,C.gH(e.x,e.z)-.02,e.z);d.rotation.set(0,r()*3,0);d.scale.set(e.s*1.3,e.s,e.s*1.3);});
    /* 3. leaf-litter patches: sickle leaves and twigs, red-brown */
    const litT=cnv(128,128,(g,w,h)=>{for(let i=0;i<70;i++){const x=10+Math.random()*108,y=10+Math.random()*108,a=Math.random()*6.3,l=5+Math.random()*9;g.save();g.translate(x,y);g.rotate(a);g.fillStyle=['#8a4a2a','#a8603a','#6e3e24','#b8804a','#7a5a32'][i%5];g.beginPath();g.ellipse(0,0,l,l*.32,0,0,7);g.fill();g.restore();}
      for(let i=0;i<8;i++){g.strokeStyle='#5a3e26';g.lineWidth=1.6;g.beginPath();const x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*50,y+(Math.random()-.5)*50);g.stroke();}
      const m=g.createRadialGradient(w/2,h/2,w*.2,w/2,h/2,w*.5);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=m;g.fillRect(0,0,w,h);});
    const LL=[],NL=[120,190,280][q];for(let t=0;t<NL*5&&LL.length<NL;t++){const x=-48+r()*96,z=-48+r()*96;if(!free(x,z))continue;if(fbm(x*.07+30,z*.07)<.55)continue;LL.push({x,z,s:1.6+r()*2.2});}
    place(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:litT,alphaTest:.35,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),LL,(d,e)=>{d.position.set(e.x,C.gH(e.x,e.z)+.03,e.z);d.rotation.set(0,r()*6.3,0);d.scale.set(e.s,1,e.s*(.8+r()*.4));});
    FERN.meadowN={sedge:SL.length,flowers:FL.length,litter:LL.length};
  }
  function fern2(R,C,r,q){const SWm=window.__SERPWATER&&__SERPWATER.mat;const P=[];
    for(let i=0;i<BROOK.length-1;i++){const [ax,az]=BROOK[i],[bx,bz]=BROOK[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(2,Math.ceil(L/.7));for(let k=0;k<n;k++)P.push([ax+(bx-ax)*k/n,az+(bz-az)*k/n]);}P.push(BROOK[BROOK.length-1].slice());
    for(let it=0;it<3;it++)for(let i=1;i<P.length-1;i++)P[i]=[(P[i-1][0]+P[i][0]*2+P[i+1][0])/4,(P[i-1][1]+P[i][1]*2+P[i+1][1])/4];
    const COLS=[-1,-.5,0,.5,1],pos=[],dep=[],foa=[],flo=[],ix=[],bp=[],bu=[],bi=[];
    P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz)||1,nx=-tz/l,nz=tx/l,hw=1.0+.25*Math.sin(i*.41)+(i<6?.3:0);
      const sl=Math.max(0,(C.gH(a[0],a[1])-C.gH(b[0],b[1]))/(Math.hypot(b[0]-a[0],b[1]-a[1])||1));const fo=Math.min(.7,.12+sl*2.5);
      COLS.forEach(k=>{const x=p[0]+nx*hw*k,z=p[1]+nz*hw*k;pos.push(x,C.gH(x,z)+.07,z);dep.push((1-Math.abs(k))*1.1+.02);foa.push(fo);flo.push(tx/l,tz/l);});
      [-1,1].forEach(k=>{const x=p[0]+nx*hw*1.45*k,z=p[1]+nz*hw*1.45*k;bp.push(x,C.gH(x,z)+.035,z);bu.push((k+1)/2,i*.15);});
      if(i<P.length-1){const j=i*5;for(let c=0;c<4;c++)ix.push(j+c,j+c+5,j+c+1,j+c+1,j+c+5,j+c+6);const m=i*2;bi.push(m,m+2,m+1,m+1,m+2,m+3);}});
    {const bc=document.createElement('canvas');bc.width=64;bc.height=4;const bx=bc.getContext('2d'),gr=bx.createLinearGradient(0,0,64,0);gr.addColorStop(0,'rgba(58,74,46,0)');gr.addColorStop(.25,'rgba(50,66,44,.85)');gr.addColorStop(.75,'rgba(50,66,44,.85)');gr.addColorStop(1,'rgba(58,74,46,0)');bx.fillStyle=gr;bx.fillRect(0,0,64,4);
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(bu,2));g.setIndex(bi);g.computeVertexNormals();
      const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(bc),transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.renderOrder=1;m.__pxSkip=1;R.add(m);}
    if(SWm){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('depth',new THREE.Float32BufferAttribute(dep,1));g.setAttribute('foam',new THREE.Float32BufferAttribute(foa,1));g.setAttribute('flow',new THREE.Float32BufferAttribute(flo,2));g.setIndex(ix);g.computeBoundingSphere();
      const m=new THREE.Mesh(g,SWm.clone?SWm:SWm);m.material=SWm;m.material.side=THREE.DoubleSide;m.renderOrder=2;m.__pxSkip=1;R.add(m);C.BROOKM=m;}
    /* mossy boulders: brook banks, round the pool, the cliff foot */
    {const spots=[];const n=[40,70,100][q];for(let i=0;i<P.length;i+=3){const p=P[i],a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;
        for(const k of[-1,1])if(r()<.7){const d=1.25+r()*.9,ss=.35+r()*.45;void d,ss;/* brook-bank boulders removed (Paul, 20 Dec 2026); r() kept so the rest stay put */}}
      for(let i=0;i<n*.4;i++){const a=r()*6.3;spots.push([POOL.x+Math.cos(a)*POOL.rx*(1.08+r()*.25),POOL.z+Math.sin(a)*POOL.rz*(1.08+r()*.25),.5+r()*.8]);}
      for(let i=0;i<n*.4;i++){const x=-46+r()*92;spots.push([x,zc(x)+1.2+r()*2.4,.5+r()*1]);}
      const ok=spots.filter(([x,z])=>!PATHS.some(Pp=>segD(x,z,Pp)<1.3)&&!(Math.abs(x-PUB.x)<9&&z>-8&&z<11)&&Math.hypot(x-ARR[0],z-ARR[1])>3&&Math.abs(z-BRIDGE.z)>2.2&&Math.hypot(x-HOME[0],z-HOME[1])>4.5);
      if(NOROCK){}else if(FERNROCK){rocks2(R,ok.map(([x,z,s])=>{const sy=s*(.6+r()*.25);return{x,z,y:C.gH(x,z)+sy*.3,sx:s*(1+r()*.4),sy,sz:s*(.9+r()*.35),ry:r()*6.3};}));ok.forEach(([x,z,s])=>{if(s>.6)C.solids&&C.solids.push([x-s*.7,z-s*.7,x+s*.7,z+s*.7]);});}else{
      const rg=new THREE.DodecahedronGeometry(1,0),mg=new THREE.SphereGeometry(1,7,5,0,Math.PI*2,0,Math.PI*.42);
      const RM=new THREE.InstancedMesh(rg,new THREE.MeshLambertMaterial({color:'#8d8b80',flatShading:true}),ok.length),MM=new THREE.InstancedMesh(mg,new THREE.MeshLambertMaterial({color:'#4c7330',flatShading:true}),ok.length);
      const M4=new THREE.Matrix4(),Qt=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),Sc=new THREE.Vector3();
      ok.forEach(([x,z,s],i)=>{const y=C.gH(x,z);E.set(r()*.4,r()*6.3,r()*.4);Qt.setFromEuler(E);Sc.set(s*(1+r()*.5),s*(.55+r()*.3),s*(.9+r()*.4));M4.compose(V.set(x,y+Sc.y*.35,z),Qt,Sc);RM.setMatrixAt(i,M4);
        Sc.multiplyScalar(.82);Sc.y*=.7;M4.compose(V.set(x,y+Sc.y*1.05,z),Qt,Sc);MM.setMatrixAt(i,M4);RM.setColorAt(i,new THREE.Color().setHSL(.12,.05,.48+r()*.12));});
      [RM,MM].forEach(m=>{m.castShadow=true;m.receiveShadow=true;m.__pxSkip=1;R.add(m);});
      ok.forEach(([x,z,s])=>{if(s>.6)C.solids&&C.solids.push([x-s*.7,z-s*.7,x+s*.7,z+s*.7]);});}}
    /* the timber footbridge where the main path crosses the brook */
    {let xc=13.3,bd=1e9;P.forEach(p=>{const d=Math.abs(p[1]-BRIDGE.z);if(d<bd){bd=d;xc=p[0];}});BRIDGE.x=xc;const half=2.7,W=BRIDGE.w,y0=Math.max(C.gH(xc-half,BRIDGE.z),C.gH(xc+half,BRIDGE.z))+.04;BRIDGE.y0=y0;BRIDGE.half=half;
      const arch=x=>y0+.42*Math.cos(Math.min(1,Math.abs(x-xc)/half)*Math.PI/2);BRIDGE.arch=arch;
      const G=new THREE.Group();G.__pxSkip=1;const wd=L('#9a6a3e'),dk=L('#6e4a2a'),bx=(w,h,d,x,y,z,m,rz)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);if(rz)b.rotation.z=rz;b.castShadow=true;b.receiveShadow=true;G.add(b);};
      const n=14;for(let i=0;i<n;i++){const x=xc-half+(i+.5)*(half*2/n),x0=x-half/n,x1=x+half/n,rz=Math.atan2(arch(x1)-arch(x0),x1-x0);bx(half*2/n*.94,.09,W,x,arch(x)-.04,BRIDGE.z,i%2?wd:L('#a57447'),rz);}
      for(const s of[-1,1]){const zz=BRIDGE.z+s*(W/2-.06);for(let i=0;i<5;i++){const x=xc-half+.15+i*(half*2-.3)/4;bx(.12,.75,.12,x,arch(x)+.33,zz,dk);}
        for(let i=0;i<4;i++){const xa=xc-half+.15+i*(half*2-.3)/4,xb=xa+(half*2-.3)/4,xm=(xa+xb)/2,rz=Math.atan2(arch(xb)-arch(xa),xb-xa);bx(xb-xa+.1,.08,.1,xm,(arch(xa)+arch(xb))/2+.68,zz,wd,rz);}
        bx(half*2,.14,.14,xc,y0-.12,BRIDGE.z+s*(W/2-.2),dk);}
      R.add(G);
      const K=C.K,h0=K.h;K.h=(x,z)=>{const lx=x-C.CX,lz=z;if(Math.abs(lz-BRIDGE.z)<W/2&&Math.abs(lx-xc)<half)return Math.max(h0(x,z),arch(lx)+.02);return h0(x,z);};}
  }
  function ferns(R,C,list,tree){if(!list.length)return;const n=list.length,M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color();
    const cm=new THREE.MeshLambertMaterial({map:frondTex,alphaTest:.45,side:THREE.DoubleSide});const cr=new THREE.InstancedMesh(crownGeo(10,tree?1.5:1.0,tree?2.2:1.5),cm,n);
    const tr=tree?new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.19,1,7),L('#4a3426'),n):null;
    list.forEach((p,i)=>{const y=C.gH(p.x,p.z),h=tree?p.h:0;e.set(0,p.r,0);q.setFromEuler(e);M4.compose(new THREE.Vector3(p.x,y+h,p.z),q,new THREE.Vector3(p.s,p.s,p.s));cr.setMatrixAt(i,M4);
      col.setHSL(.24+((i*37)%10)*.006,.55,.62+((i*13)%7)*.03);cr.setColorAt(i,col);
      if(tr){M4.compose(new THREE.Vector3(p.x,y+h/2,p.z),new THREE.Quaternion(),new THREE.Vector3(1,h,1));tr.setMatrixAt(i,M4);}});
    [cr,tr].forEach(m=>{if(!m)return;m.castShadow=true;m.receiveShadow=true;m.__pxSkip=1;m.__islKeep=1;R.add(m);});}
  const rockMat=new THREE.MeshLambertMaterial({color:0x9a968e,flatShading:true}),mossMat=new THREE.MeshLambertMaterial({color:0x7d9a4c,flatShading:true});
  // Reuse the falls' feathered frond cards in layered, planted crowns.
  function pubGarden(R,C,J,q){
    const {Y,pool}=J,r=rnd(907),fronds=[],v=[],colors=[];
    function tri(a,b,c,col){
      v.push(...a,...b,...c);
      const tint=new THREE.Color(col);
      for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b);
    }
    function blossom(x,y,z,s,hue){
      const at=(a,d,h)=>[x+s*d*Math.cos(a),y+s*h,z+s*d*Math.sin(a)];
      for(let i=0;i<5;i++){
        const a=i*1.256;
        tri([x,y,z],at(a-.55,.87,.44),at(a+.55,.87,.44),hue);
        tri(at(a-.55,.87,.44),at(a,1.08,.5),at(a+.55,.87,.44),hue);
      }
      tri(at(0,.4,.34),at(2,.4,.34),at(4,.4,.34),'#ffcb45');
    }
    function spray(x,y,z,w,hue){
      for(let i=0;i<(q?11:6);i++){
        const u=x+(r()-.5)*w,d=.13+r()*.57;
        for(let j=0;j<6;j++){
          const a=j*.17,xx=u+Math.sin(i+j*.6)*.052,yy=y-a*d,zz=z+.13*Math.sin(a*2),s=(j%2?1:-1)*(.24-a*.12);
          const tip=[xx+s,yy-.15,zz+.08],mid=[xx+s*.48,yy-.04,zz+.11];
          tri([xx,yy,zz],tip,mid,'#568731');tri([xx,yy,zz],tip,[xx+s*.5,yy-.135,zz+.055],'#245c33');
        }
        blossom(u,y+.11+r()*.16,z+.045,.1+r()*.064,i%3?hue:'#fff2cd');
      }
    }
    function crown(x,y,z,s){
      for(let i=0;i<(q?3:2);i++)fronds.push([x,y+i*.115*s,z,s*(1-i*.19),r()*6.28,i]);
    }
    for(const side of [-1,1]){
      const x=side*3.2,z=5.8,y=C.gH(x,z)-R.position.y;
      pool(x,y+.052,z,2.2,1.52);
      Y(x,y+.38,z,.49,.76,'#914527',.34);Y(x,y+.7,z,.545,.15,'#c77745');
      Y(x,y+.56,z,.475,.052,'#ebb566');Y(x,y+.78,z,.47,.04,'#40291a');
      Y(x,y+1.16,z,.125,.83,'#53311b',.19);
      crown(x,y+1.52,z,1.17);crown(x,y+.8,z,.52);
      crown(side*1.88,.57,4.47,.57);spray(side*1.88,.69,4.71,.58,'#ffb12e');
      for(const a of [2.45,5.45,7.3]){
        for(const dx of [-.29,.24])crown(side*a+dx,4.07,4.36,.44);
        spray(side*a,4.06,4.63,1.07,a===5.45?'#f34a85':'#ffac2e');
      }
    }
    const crowns=new THREE.InstancedMesh(crownGeo(q?13:9,1.23,2.35),
      new THREE.MeshLambertMaterial({map:frondTex,alphaTest:.4,side:THREE.DoubleSide}),fronds.length);
    const m=new THREE.Object3D();
    fronds.forEach(([x,y,z,s,a,i],k)=>{
      m.position.set(x,y,z);m.scale.set(s,s*(1-i*.24),s);m.rotation.y=a;m.updateMatrix();
      crowns.setMatrixAt(k,m.matrix);crowns.setColorAt(k,new THREE.Color().setRGB(.72+i*.33,.98+i*.37,.8+i*.14));
    });
    crowns.receiveShadow=true;crowns.castShadow=q===2;R.add(crowns);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    R.add(new THREE.Mesh(geo,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true})));
  }
  /* Smooth rocks (Paul, 20 Dec 2026: 'หน้าผาและโหดหิน ใช้ engine ทำให้สวยแบบเดียวกับ serpentine map ไม่เอาก้อนเหลี่ยมๆ'): Look Lab with ?fern2 or ?fernrock
     (remembered qc-fernrock). Rounded weathered granite like the Serpentine falls: a few noise-shaped boulder shapes (icosahedron detail 3, smooth
     shading) with the colour baked into the vertices (grey-brown granite, darker cracks, pale lichen, moss on the tops that face the sky), one
     instanced mesh per shape. Used for the cliff stacks, the pool rocks and the Fern Falls 2 boulders. */
  const FERNROCK=(()=>{const q=location.search+location.hash;try{if(/[?&#]nofernrock\b/.test(q))localStorage.removeItem('qc-fernrock');else if(/[?&#]fernrock\b/.test(q))localStorage.setItem('qc-fernrock','1');return localStorage.getItem('qc-fernrock')==='1';}catch(e){return false;}})();FERN.rock2=FERNROCK;
  let RSH=null;function rockShapes(){if(RSH)return RSH;RSH=[];
    const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s);};
    const vn=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);let o=0;
      for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++)o+=h3(X+i,Y+j,Z+k)*(i?u:1-u)*(j?v:1-v)*(k?w:1-w);return o;};
    const C0=new THREE.Color(),cR=new THREE.Color('#8f8a7f'),cD=new THREE.Color('#5e5a52'),cL=new THREE.Color('#c9c3a4'),cM=new THREE.Color('#4f7a2c'),cM2=new THREE.Color('#6e9440');
    for(let v=0;v<5;v++){const g=new THREE.IcosahedronGeometry(1,3),P=g.attributes.position,o=v*7.3,n=new THREE.Vector3();
      for(let i=0;i<P.count;i++){n.set(P.getX(i),P.getY(i),P.getZ(i)).normalize();let d=1+(vn(n.x*1.6+o,n.y*1.6,n.z*1.6)-.5)*.55+(vn(n.x*4+o,n.y*4,n.z*4)-.5)*.16;
        let y=n.y*d;if(y<-.35)y=-.35-(y+.35)*.15;/* flat-ish underside sits on the ground */if(y>.55)y=.55+(y-.55)*.75;/* softened top */
        P.setXYZ(i,n.x*d,y,n.z*d);}
      g.computeVertexNormals();{/* the icosahedron has no index: average the face normals of each shared corner so the boulder shades smooth */const N0=g.attributes.normal,acc=new Map(),key=i=>Math.round(P.getX(i)*1e4)+'|'+Math.round(P.getY(i)*1e4)+'|'+Math.round(P.getZ(i)*1e4);
        for(let i=0;i<P.count;i++){const k=key(i),a=acc.get(k)||[0,0,0];a[0]+=N0.getX(i);a[1]+=N0.getY(i);a[2]+=N0.getZ(i);acc.set(k,a);}
        for(let i=0;i<P.count;i++){const a=acc.get(key(i)),l=Math.hypot(a[0],a[1],a[2])||1;N0.setXYZ(i,a[0]/l,a[1]/l,a[2]/l);}N0.needsUpdate=true;}
      const N=g.attributes.normal,col=new Float32Array(P.count*3);
      for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ny=N.getY(i),crack=vn(x*5+o,y*9,z*5),lich=vn(x*7+o+3,y*7,z*7),mo=vn(x*2.5+o,y*2.5+9,z*2.5);
        C0.copy(cR).offsetHSL(0,0,(vn(x*3+o,y*3,z*3)-.5)*.12);if(crack<.28)C0.lerp(cD,.6);if(lich>.74)C0.lerp(cL,.45);
        const m=Math.max(0,Math.min(1,(ny-.42)*2.6+(mo-.5)*1.1));if(m>0)C0.lerp(mo>.55?cM2:cM,m*.85);if(y<-.25)C0.multiplyScalar(.82);/* damp foot */
        col[i*3]=C0.r;col[i*3+1]=C0.g;col[i*3+2]=C0.b;}
      g.setAttribute('color',new THREE.BufferAttribute(col,3));RSH.push(g);}
    return RSH;}
  const rock2Mat=new THREE.MeshLambertMaterial({vertexColors:true});
  function rocks2(R,list){const G=rockShapes(),by=G.map(()=>[]);const nG=G.length;list.forEach((r,i)=>by[(((i*7+((r.x*13)|0))%nG)+nG)%nG].push(r));
    const M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color();
    by.forEach((L,v)=>{if(!L.length)return;const m=new THREE.InstancedMesh(G[v<0?0:v],rock2Mat,L.length);
      L.forEach((r,i)=>{e.set((r.rx||0)*.4,r.ry||(i*2.1),0);q.setFromEuler(e);M4.compose(new THREE.Vector3(r.x,r.y,r.z),q,new THREE.Vector3(r.sx,r.sy,r.sz));m.setMatrixAt(i,M4);
        col.setRGB(1,1,1).offsetHSL(0,0,((i*29)%9-4)*.012);m.setColorAt(i,col);});
      m.castShadow=true;m.receiveShadow=true;m.__pxSkip=1;m.__islKeep=1;R.add(m);});}
  /* no rocks in Fern Falls for now (Paul, 20 Dec 2026: 'ก้อนหินใหม่ก็ไม่สวย เอาออกไปก่อน'); ?fernrocks = old angular rocks, with ?fernrock the rounded ones */
  const NOROCK=!/[?&#]fernrocks?\b/.test(location.search+location.hash);FERN.norock=NOROCK;
  function rocks(R,list){if(NOROCK)return;if(FERNROCK)return rocks2(R,list.map(r=>Object.assign({},r,{sy:r.sy*1.15,y:r.y+r.sy*.05})));const geo=new THREE.DodecahedronGeometry(1,0),n=list.length,a=new THREE.InstancedMesh(geo,rockMat,n),b=new THREE.InstancedMesh(geo,mossMat,n),M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color();
    list.forEach((r,i)=>{e.set(r.rx||0,r.ry||0,0);q.setFromEuler(e);M4.compose(new THREE.Vector3(r.x,r.y,r.z),q,new THREE.Vector3(r.sx,r.sy,r.sz));a.setMatrixAt(i,M4);col.setHSL(.08,.04,.5+((i*29)%9)*.025);a.setColorAt(i,col);
      M4.compose(new THREE.Vector3(r.x,r.y+r.sy*.72,r.z),q,new THREE.Vector3(r.sx*.86,r.sy*.32,r.sz*.86));b.setMatrixAt(i,M4);});
    [a,b].forEach(m=>{m.castShadow=true;m.receiveShadow=true;m.__pxSkip=1;m.__islKeep=1;R.add(m);});}

  // Static joinery and painted surfaces shared by the hall and the verandah.
  // Flatten the static hotel shell once. Keep lit glass on its original
  // material, and leave the lace, roof and brick texture samplers intact.
  function packHotel(root){
    if(!root)return;
    const batches=new Map(),pt=new THREE.Vector3(),n=new THREE.Vector3();
    root.updateMatrixWorld(true);
    const inv=root.matrixWorld.clone().invert();
    root.traverseVisible(o=>{
      if(!o.isMesh||o.isInstancedMesh||o.material.map||o.material.transparent||!o.material.isMeshLambertMaterial)return;
      const g=o.geometry,m=o.material,a=g.attributes;
      if(!a.normal||!a.position||a.color)return;
      const lit=m.emissive.getHex()!==0,key=lit?m.uuid:'paint';
      if(!batches.has(key))batches.set(key,{p:[],c:[],n:[],idx:[],parts:[],mat:lit?m:new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})});
      const b=batches.get(key),offset=b.p.length/3;
      const transform=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),normal=new THREE.Matrix3().getNormalMatrix(transform);
      for(let i=0;i<a.position.count;i++){
        pt.fromBufferAttribute(a.position,i).applyMatrix4(transform);
        n.fromBufferAttribute(a.normal,i).applyMatrix3(normal).normalize();
        b.p.push(pt.x,pt.y,pt.z);b.n.push(n.x,n.y,n.z);
        if(!lit)b.c.push(m.color.r,m.color.g,m.color.b);
      }
      if(g.index)for(const i of g.index.array)b.idx.push(offset+i);
      else for(let i=0;i<a.position.count;i++)b.idx.push(offset+i);
      b.parts.push(o);
    });
    for(const b of batches.values()){
      if(b.parts.length<2)continue;
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));
      geo.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
      if(b.c.length)geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
      geo.setIndex(b.idx);geo.computeBoundingSphere();
      const mesh=new THREE.Mesh(geo,b.mat);mesh.receiveShadow=true;mesh.castShadow=!!b.c.length;
      mesh.userData.packedParts=b.parts.length;
      for(const part of b.parts)part.parent.remove(part);
      root.add(mesh);
    }
  }
  // These two offline exports have one indexed primitive each, with occlusion
  // baked into the vertex colours. The existing building remains fully playable.
  const assets=new Map(),detail=FERN.detail={status:{}};
  const hasDetail=()=>gq()>0&&!/[?&]fernLite\b/.test(location.search);
  function model(name){
    if(assets.has(name))return assets.get(name);
    detail.status[name]='loading';
    const promise=fetch('game-src/fern-assets/'+name+'.glb',{priority:'low'}).then(r=>{
      if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer();
    }).then(data=>{
      const v=new DataView(data),u=i=>v.getUint32(i,true),size=u(12);
      if(u(0)!==0x46546c67||u(4)!==2||u(8)!==data.byteLength||u(24+size)!==0x004e4942)throw Error('Invalid model');
      const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,size)));
      const primitive=doc.meshes[0].primitives[0],geo=new THREE.BufferGeometry();
      function attr(i,Type,n){
        const a=doc.accessors[i],b=doc.bufferViews[a.bufferView];
        const array=new Type(data,28+size+(b.byteOffset||0)+(a.byteOffset||0),n*a.count);
        return new THREE.BufferAttribute(array,n,!!a.normalized);
      }
      const a=primitive.attributes;
      geo.setAttribute('position',attr(a.POSITION,Float32Array,3));
      geo.setAttribute('normal',attr(a.NORMAL,Float32Array,3));
      geo.setAttribute('color',attr(a.COLOR_0,Uint8Array,4));
      geo.setIndex(attr(primitive.indices,Uint16Array,1));geo.computeBoundingSphere();
      detail.status[name]='ready';return geo;
    }).catch(err=>{assets.delete(name);detail.status[name]='fallback';console.warn('Fern detail',name,err);return null;});
    assets.set(name,promise);return promise;
  }
  function addModel(root,name){
    if(!hasDetail())return;
    model(name).then(geo=>{
      if(!geo)return;
      const mesh=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true}));
      mesh.name=name;mesh.__pxSkip=mesh.__islKeep=1;mesh.receiveShadow=true;
      // The base shell already supplies the shadow silhouette.
      root.add(mesh);detail.status[name]='visible';
      if(name==='verandah'){FERN.C.verandah=mesh;FERN.C.nearSq=gq()===2?1156:324;}
    });
  }
  // One batch of soft light halos. Follow the actual cinematic switch, even
  // when the user changes the setting without leaving the hall.
  function lampGlow(root,area){
    if(!gq()||!area.lamps?.length)return;
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(area.lamps,3));
    const mat=new THREE.PointsMaterial({map:area.lampMap,color:0xffac46,size:4.8,transparent:true,
      depthWrite:false,blending:THREE.AdditiveBlending,opacity:0});
    const points=new THREE.Points(geom,mat);points.__pxSkip=points.__islKeep=1;
    root.add(points);area.halos=points;
  }
  function updateGlow(area,n,indoor){
    if(!area.halos)return;
    const enabled=window.__COZY?.is?.('glow');
    area.halos.visible=!!enabled;
    if(enabled)area.halos.material.opacity=(indoor ? .62 : .48)+.36*n;
  }
  const surfaces=new Map();
  function joinery(R,C){
    const honey='#e4ab51',oak='#70391e',cream='#fff0cf',iron='#442a23',leaf='#35663b';
    const glow=new THREE.MeshBasicMaterial({color:0xffdd83});
    const B=(x,y,z,w,h,d,c)=>C.bx(R,w,h,d,c,x,y,z);
    const Y=(x,y,z,r,h,c,r2)=>C.cy(R,r,h,c,x,y,z,r2);
    const beam=(a,b,w,c)=>{
      const v=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),m=B(...a,w,v.length(),w,c);
      m.position.addScaledVector(v,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return m;
    };
    function tile(kind,u,v){
      const id=[kind,u,v].join();if(surfaces.has(id))return surfaces.get(id);
      const r=rnd(740),map=C.tex(512,512,g=>{
        g.fillStyle=kind==='brick'?'#e1a878':kind==='oak'?'#67351d':'#f3d5ab';g.fillRect(0,0,512,512);
        if(kind!=='lime')for(let j=0;j<16;j++){
          const w=kind==='brick'?64:256,off=kind==='brick'?32*(j%2):Math.floor(r()*256);
          for(let i=-1;i<512/w;i++){
            const x=w*i+off,y=j*32;
            g.fillStyle=kind==='brick'?'hsl('+(10+r()*9)+',54%,'+(37+r()*14)+'%)':'hsl('+(24+r()*5)+',54%,'+(47+r()*12)+'%)';
            g.fillRect(x+1,y+1,w-2,30);g.fillStyle='#ffc8857d';g.fillRect(x+2,y+1,w-4,2);
            if(kind==='oak')for(let k=0;k<15;k++){
              const f=y+3+r()*25;g.strokeStyle=k%2?'#712c121e':'#ffe7a329';g.beginPath();g.moveTo(x+3,f);g.quadraticCurveTo(x+130,f+6*r()-3,x+w-3,f);g.stroke();
            }
          }
        }
        for(let i=0;i<18000;i++){g.fillStyle=i%2?'#fffad218':'#39161316';g.fillRect(r()*512,r()*512,r()*4,1+r()*2)}
      },u,v);
      const mat=new THREE.MeshLambertMaterial({map,color:kind==='lime'?0xb5927e:kind==='oak'?0xbea39a:0xe2c9be});surfaces.set(id,mat);return mat;
    }
    function painted(x,y,z,w,h,rot,draw){
      const m=sign(R,w,h,draw,x,y,z,rot,true);m.material.alphaTest=.35;return m;
    }
    function arch(x,y,z,w,h,rot){
      if(C.glass){const m=C.glass.clone();m.position.set(x,y,z);m.scale.set(w/C.glass.geometry.parameters.width,h/C.glass.geometry.parameters.height,1);m.rotation.y=rot;R.add(m);return m;}
      const m=C.glass=painted(x,y,z,w,h,rot,(g,W,H)=>{
        const r=W/2;
        g.beginPath();g.arc(r,r,r-3,Math.PI,2*Math.PI);g.lineTo(W-3,H);g.lineTo(3,H);g.closePath();g.clip();
        const a=g.createLinearGradient(0,0,0,H);a.addColorStop(0,'#80cdef');a.addColorStop(.68,'#fff4bb');a.addColorStop(1,'#72a663');g.fillStyle=a;g.fillRect(0,0,W,H);
        const rand=rnd(11);for(let i=0;i<100;i++){g.fillStyle=['#a6c765','#698f4d','#d7d761'][i%3];g.beginPath();g.arc(rand()*W,H*(.78+rand()*.27),rand()*27,0,7);g.fill()}
        for(const [c,d] of [['#fff3cf',42],['#985126',12]]){g.strokeStyle=c;g.lineWidth=d;g.beginPath();g.moveTo(10,H);g.arc(r,r,r-10,Math.PI,2*Math.PI);g.lineTo(W-10,H);g.stroke()}
        g.strokeStyle='#815335';g.lineWidth=6;g.beginPath();
        for(let i=1;i<6;i++){g.moveTo(r,r);g.lineTo(r+r*Math.cos(i*Math.PI/6),r-r*Math.sin(i*Math.PI/6))}
        for(let i=1;i<4;i++){g.moveTo(W*i/4,r);g.lineTo(W*i/4,H)}
        for(const a of [r,(H+r)/2,H-6]){g.moveTo(0,a);g.lineTo(W,a)}g.stroke();
      });return m;
    }
    const haze=C.tex(128,128,g=>{const a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#fff');a.addColorStop(.6,'#ffffff65');a.addColorStop(1,'#ffffff00');g.fillStyle=a;g.fillRect(0,0,128,128)});
    function pool(x,y,z,w,d,warm=false){
      const mat=new THREE.MeshBasicMaterial({map:haze,color:warm?0xffbe52:0x391508,transparent:true,opacity:warm?.34:.53,depthWrite:false,blending:warm?THREE.AdditiveBlending:THREE.NormalBlending});
      C.plane(R,w,d,mat,x,y,z);
    }
    function lantern(x,y,z,top){
      C.lampMap=haze;(C.lamps||(C.lamps=[])).push(x,y,z);
      Y(x,(top+y+.35)/2,z,.029,top-y-.35,iron);
      Y(x,y+.32,z,.08,.2,iron,.35);Y(x,y,z,.254,.47,glow,.19);Y(x,y-.26,z,.24,.09,iron);
      for(const s of [-1,1])for(const t of [-1,1])beam([x+s*.175,y+.24,z+t*.175],[x+s*.135,y-.24,z+t*.135],.034,iron);
      Y(x,y-.35,z,.07,.11,honey);
    }
    function plant(x,y,z,s,flower){
      Y(x,y+.23*s,z,.34*s,.46*s,'#296261',.24*s);Y(x,y+.45*s,z,.36*s,.06*s,honey);
      for(let i=0;i<(gq()?10:5);i++){
        const a=i*2.4,t=s*(.18+.04*(i%7)),u=x+Math.sin(a)*t,v=z+Math.cos(a)*t;
        const m=Y(u,y+(.48+.07*(i%4))*s,v,.012*s,.65*s,i%2?leaf:'#7b9c37',.152*s);
        m.rotation.z=-Math.sin(a)*1.2;m.rotation.x=Math.cos(a)*1.2;
        if(i%3===0){const f=Y(u,y+.85*s,v,.015*s,.13*s,flower,.142*s);f.rotation.z=Math.sin(a);}
      }
    }
    function flags(x,z,w,y){
      const n=Math.round(w/.56);
      for(let i=0;i<n;i++){
        const u=(i+.5)/n,h=y-.48*Math.sin(Math.PI*u),a=x+w*u;
        B(a,h,z,w/n+.03,.035,.04,honey).rotation.z=-1.5*Math.cos(Math.PI*u)/w;
        Y(a,h-.25,z,.255,.48,['#c74d31','#164866','#e8af40','#fff1d2','#18665b'][i%5],.01).scale.z=.09;
      }
    }
    // Batch rigid primitives only. Animated flames, portraits and characters stay separate.
    function batch(){
      const groups=new Map();
      for(const o of R.children){
        if(!o.isMesh||o.material.transparent||o.material.map||o.isInstancedMesh)continue;
        const k=o.geometry.type;if(k!=='BoxGeometry'&&k!=='CylinderGeometry')continue;
        const a=o.geometry.parameters,key=[o.material.type,k,o.castShadow,o.receiveShadow,k==='CylinderGeometry'?(a.radiusBottom/a.radiusTop).toFixed(4):0].join('/');
        if(!groups.has(key))groups.set(key,[]);groups.get(key).push(o);
      }
      for(const list of groups.values()){
        if(list.length<2)continue;
        const m=list[0],a=m.geometry.parameters,box=a.width!==undefined;
        // The pointed leaves, petals and pennants only need a silhouette.
        const ratio=box?1:a.radiusBottom/a.radiusTop,thin=ratio>8||ratio<.06;
        const sides=thin?3:[5,7,9][gq()];
        const geom=box?new THREE.BoxGeometry():new THREE.CylinderGeometry(thin&&ratio>8?0:1,thin&&ratio<.06?0:ratio,1,sides);
        const base=m.material.clone();base.color.set(0xffffff);
        const mesh=new THREE.InstancedMesh(geom,base,list.length);mesh.userData.packedParts=list.length;
        list.forEach((o,i)=>{const b=o.geometry.parameters;o.updateMatrix();
          mesh.setColorAt(i,o.material.color);mesh.setMatrixAt(i,o.matrix.clone().scale(box?new THREE.Vector3(b.width,b.height,b.depth):new THREE.Vector3(b.radiusTop,b.height,b.radiusTop)));R.remove(o)});
        if(mesh.computeBoundingSphere)mesh.computeBoundingSphere();else mesh.frustumCulled=false;mesh.castShadow=m.castShadow;mesh.receiveShadow=m.receiveShadow;R.add(mesh);
      }
    }
    return {B,Y,beam,painted,arch,lantern,plant,flags,tile,pool,batch,oak,cream,iron,honey,glow};
  }
  /* ======================= 1. Fern Falls (outside) ======================= */
  const CX=7020,WL=-1.4,zc=lx=>-30+2*Math.sin(lx*.07)/* cliff foot */,RAMP=[-34,-26];
  /* Fern Falls on the Stream & Falls Engine (Paul, 21 Dec 2026: 'แก้ให้ fern falls ใช้ stream and falls engine ปรับปรุง map ใหม่หมด ... stream and falls engine ทำฉากและพื้น
     น้ำตก ลำธาร สวยกว่ามาก'; Look Lab ?fernstream, remembered qc-fernstream, ?nofernstream clears, FERNSTREAM_LIVE=true (live 21 Dec 2026), FERN.stream, FERN.FS):
     the whole land is the engine's, as at Serpentine (lush look, Tree Engine firs): the scarp across the north with two falls into plunge pools, a river
     down either side of the pub knoll, meadow, wildflowers, forest. Engine at scale FS.S (160 engine units = the 100-unit map); scarp moved north and fewer,
     bigger streams (engine options scarp, cleft, th); the pub knoll, the yard, the three gates and Kip's Home stand on levelled pads; earth paths
     are painted into the ground on a low causeway so streams cross them (options pads, paths, pathLift); nothing grows where FS.keep says.
     The pub, beer garden, board, lanterns and signs keep their old spots. Timber footbridges are built wherever a path meets a stream.
     Not in this mode: Water Sea, IslandMap ground / foliage / Life walkers, the old cliff, ramp and plateau stream, Fern Falls 2, meadow and local-plant labs. */
  /* Grass blades painted on the Fern Falls ground, Look Lab (Paul, 21 Dec 2026: 'วาดภาพ terrain เป็นใบหญ้า'): ?grass2 (remembered qc-grass2, ?nograss2 clears), FGRASS2 */
var FGRASS2=(()=>{const q=location.search+location.hash;try{if(/[?&#]nograss2\b/.test(q)){localStorage.removeItem('qc-grass2');return false;}return true;/* live 21 Dec 2026 ('ขึ้นเกมได้'); ?nograss2 = off for the visit */}catch(e){return false;}})();
/* 3D grass clumps round Kip, Look Lab (Paul, 21 Dec 2026: 'ทำ looklab กอ 3D เฉพาะรอบ Kip'): ?grass3 (remembered qc-grass3, ?nograss3 clears), FGRASS3, FERN.g3 */
var FGRASS3=(()=>{const q=location.search+location.hash;try{if(/[?&#]nograss3\b/.test(q))localStorage.removeItem('qc-grass3');else if(/[?&#]grass3\b/.test(q))localStorage.setItem('qc-grass3','1');return localStorage.getItem('qc-grass3')==='1';}catch(e){return false;}})();
var FERNSTREAM_LIVE=true;const FSTREAM=(()=>{const q=location.search+location.hash;try{if(/[?&#]nofernstream\b/.test(q))localStorage.removeItem('qc-fernstream');else if(/[?&#]fernstream\b/.test(q))localStorage.setItem('qc-fernstream','1');}catch(e){}
    try{return (FERNSTREAM_LIVE||localStorage.getItem('qc-fernstream')==='1')&&typeof STREAMS_ENGINE!=='undefined';}catch(e){return FERNSTREAM_LIVE&&typeof STREAMS_ENGINE!=='undefined';}})();
  const FS={S:.625,seed:3,scarp:-40,cleft:24,th:330,pl:.8,pb:11,E:null,
    pads:[[-5,9.5,14.5,5],[0,-1,9.6,5,0,6],[-45,8.2,4],[45,8.2,4],[0,45,4],[1,-21.5,4,0]],/* world units: x, z, r, rise, same level as pad n; then the blend width in engine units */
    north:[[8,10.4],[10.6,3],[10.4,-7],[5.6,-12.6],[3.2,-17.6]],west:[[3.2,-17.6],[6,-19.6],[9.2,-20.6]]/* round the pub to Kip's Home, then on to the east falls pool */};FERN.stream=FSTREAM;FERN.FS=FS;
  /* The ravine of the key art (Paul, 22 Dec 2026: 'เอาภาพนี้ทำ fern falls', his Quokka Adventure cover: a high timber bridge over a valley, big falls in two tiers, the river stepping
     down): Look Lab ?ferngorge (remembered qc-ferngorge, ?noferngorge clears), FERNGORGE_LIVE=false, FERN.gorge, FERN.FG. On the road to Mill Lake: upper falls off the plateau (z -16),
     a stream along a shelf, lower falls (z 6) into a deep ravine under the bridge (z 9), rapids on to the south edge. Streams engine option `gorge`, Timber Kit `viaduct`. */
  var FERNGORGE_LIVE=false;const FGORGE=(()=>{const q=location.search+location.hash;try{if(/[?&#]noferngorge\b/.test(q))localStorage.removeItem('qc-ferngorge');else if(/[?&#]ferngorge\b/.test(q))localStorage.setItem('qc-ferngorge','1');}catch(e){}
    let on=FERNGORGE_LIVE;try{on=on||localStorage.getItem('qc-ferngorge')==='1';}catch(e){}return on&&FSTREAM&&!/[?&#]noferngorge\b/.test(q);})();
  /*FG*/const FG=(()=>{const mix=(a,b,t)=>a+(b-a)*Math.max(0,Math.min(1,t)),sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);},key=(K,z)=>{if(z<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(z<=K[i][0])return mix(K[i-1][1],K[i][1],sm((z-K[i-1][0])/(K[i][0]-K[i-1][0])));return K[K.length-1][1];};
    const L1=-16,L2=6,bow=(a,b,t)=>a+(b-a)*Math.sqrt(1-(1-Math.min(1,t))**2);
    const cx=z=>26+(z<L1?1.6*Math.sin((z-L1)*.13):z<L2?.9*Math.sin((z-L1)*Math.PI*2/(L2-L1)):1.8*Math.sin((z-L2)*.13)+Math.max(0,z-24)*.1);
    const bed=z=>z<L1?key([[-50,18.6],[-34,17.5],[-32.8,16.5],[-26.4,16.1],[-25.2,15.3],[-20.6,15],[-19.6,14.5],[L1,14.35]],z)/* the river comes down over low steps to the lip */:z<L2?key([[L1,3.6],[-5.4,3.4],[-3.8,2.6],[L2,2.2]],z):key([[L2,-6.6],[19,-6.9],[20.6,-7.9],[30,-8.1],[31.6,-9],[50,-9.3]],z);
    const hw=z=>z<L1?1.9:z<L2?(z<L1+1.8?2.8+(z-L1)*.7:z<L1+6.2?bow(4.06,12.5,(z-L1-1.8)/4.4)/* the water hangs in an alcove */:key([[-9.8,12.5],[-8.4,11.6],[-3,2.6],[L2,2.1]],z)):(z<L2+4?bow(2.1,7,(z-L2)/4):key([[10,7],[14.5,6.6],[22,4],[50,3.6]],z));
    const k=z=>z<L1?.9:z<L2?key([[L1,9],[-10,9],[-7.6,1],[1,.8],[L2,.8]],z):key([[L2,9],[17,9],[23,2.2],[34,1.35],[50,1.2]],z);
    const ww=z=>z<L1?1.7:z<L2?key([[L1,2.7],[-13.6,4.6],[-11.6,5.1],[-5,1.7],[L2,1.9]],z):key([[L2,5.6],[13,5.6],[21,2.7],[50,2.5]],z);
    return {cx,hw,bed,k,ww,lobe:[27,-31,22.5,23,(x,z)=>16+2.0*sm((29-x)/7)*sm((x-10)/7)+Math.max(0,-19-z)*.15+.7*Math.sin(x*.5+1)*Math.cos(z*.4)],
      lips:[{z:L1,end:-8.8,pr:3,strands:[{x:-.45,w:2.0,out:.45,l:.44,d:.9},{x:1.2,w:.8,out:.3,l:.66,d:.5},{x:-2.15,w:.42,out:.2,s:2.6},{x:2.25,w:.34,out:.2,s:4.3}],stones:[[-1.6,-.35,.75],[1.75,-.5,.85],[.5,-1.7,.4],[-.9,-3.2,.5],[1.2,-4.4,.55]]},{z:L2,end:19.5,pr:3.2,strands:[{x:-.5,w:1.7,out:.45,l:.55,d:.6},{x:1.15,w:.7,out:.35,l:.3,d:.5},{x:-2.1,w:.3,out:.2,s:1.8}]}],
      bridge:{x1:17.6,z1:9.05,x2:36.2,z2:8.7,towers:[.24,.7]}};})();/*FG-END*/FERN.gorge=FGORGE;FERN.FG=FG;
  if(FGORGE){FS.cleft=41;FS.west=[[10.4,-7],[14,-7],[18.6,-8.4]];FS.pads.splice(3,1,[45,8.2,4]);}
  const POOL=FGORGE?{x:FG.cx(-13),z:-13.4,rx:5,rz:4}:FSTREAM?{x:14.4,z:-20.5,rx:2.2,rz:2.2}:{x:16,z:-24.6,rx:7.6,rz:5.6},FALL={x:16,w:5.2},OUT=[[21.5,-22],[30,-17.5],[40,-14],[54,-13]];
  const HOME=FSTREAM?[1,-21.5]:[2,-21.5];/* Kip's Home (Paul, 19 Dec 2026): a shed in the north forest by the pond, west of the pool */
  const PUB={x:0,z:-2,w:15,d:9},DOOR=[0,5.4],BOARD=[-5.4,6.6],ARR=[0,18],LOOK=FGORGE?[17.6,-8]:FSTREAM?[8.6,-18.8]:[8,-14];
  const PM=[[-48,8],[-24,9],[-8,10.4],[0,10],[8,10.4],[24,9],[48,8]],PD=[[0,10],[0,5.6]],PP=FERN2?[[8,10.4],[9.2,0],[9.4,-10],[9.8,-17]]:[[8,10.4],[10,0],[11,-10],[11.5,-17]],PR=[[-24,9],[-29,-8],[-30,-24],[-30,-48]],PA=[[0,10],[0,46]];/* Paul, 20 Dec 2026: the arrival path runs on south to the Leighton Beach gate */
  const PATHS=FGORGE?[[[-48,8],[-24,9],[-8,10.4],[0,10],[8,10.4],[17.9,9.1]],PD,PA,FS.north,FS.west,[[35.9,8.7],[40,8.4],[48,8]]]:FSTREAM?[PM,PD,PA,FS.north,FS.west]:[PM,PD,PP,PR,PA];
  /* stream mode: where nothing of the engine's grows (world units; m = the engine's margin, already in world units here) */
  FS.keep=(x,z,m)=>(Math.abs(x-PUB.x)<PUB.w/2+2+m&&z>PUB.z-PUB.d/2-1.6-m&&z<8+m)||(x>-20.5-m&&x<-8.5+m&&z>3.6-m&&z<15.4+m)||Math.hypot(x-ARR[0],z-ARR[1])<3.2+m||Math.hypot(x-HOME[0],z-HOME[1]-1)<4+m||
    Math.hypot(x+45,z-8.2)<3+m||Math.hypot(x-45,z-8.2)<3+m||Math.hypot(x,z-45)<3+m||Math.hypot(x-LOOK[0],z-LOOK[1])<1.6+m||(m>1.5&&x>-8.5-m*.4&&x<11+m*.4&&z>6&&z<15.5+m*.4)/* no trees on the front lawn */||(m>1.5&&Math.abs(x-HOME[0])<6.5&&z>HOME[1]-3&&z<HOME[1]+10)/* nor in front of Kip's Home */;
  /* the forest round the ravine: marri and pepper crowns among the firs, fan palms and tree-high ferns down the wet west side, as in the key art */
  /*FGO*/const gorgeOpts=()=>{const S=FS.S,pl=[],r=rnd(4411),off=(x,z)=>Math.abs(x-FG.cx(z))-FG.hw(z),bad=(x,z,m)=>(off(x,z)<m&&!(z<-5&&off(x,z)<-2&&Math.abs(x-FG.cx(z))>FG.ww(z)+2.4&&z>-11.5))||FS.keep(x,z,1.6)||PATHS.some(P=>segD(x,z,P)<2.2)||(z>4&&z<13&&(Math.abs(x-17.6)<3.4||Math.abs(x-36.2)<3.4))||pl.some(p=>Math.hypot(p[1]-x,p[2]-z)<p[4]+m*.2);
      const put=(k,x,z,s,sp)=>pl.push([k,x,z,s,sp]),q=gq(),N=[46,84,110][q];
      /* high crowns on the plateau either side of the upper falls */for(let i=0,n=0;i<400&&n<N*.4;i++){const x=6+r()*40,z=-46+r()*32;if(bad(x,z,1.7)||z>-17.5+Math.abs(x-26)*.1)continue;put(['gumnut','gum','pep','gumnut'][r()*4|0],x,z,.42+r()*.2,2.6);n++;}
      /* down both rims of the shelf and the ravine; none right in front of the falls or the bridge */for(let i=0,n=0;i<900&&n<N*.6;i++){const z=-13+r()*60,sd=r()<.5?-1:1,o=1.6+r()*8.5,x=FG.cx(z)+sd*(FG.hw(z)+o+(z>20?(FG.k(z)<2?3:1):0));if(Math.abs(x)>47.5||bad(x,z,1.5)||(z>9&&z<27&&o<4.6))continue;
        const low=z>20;put(low&&r()<.4?'fanpalm':['pep','gumnut','teatree','gum','fir'][r()*5|0],x,z,low?.34+r()*.14:.36+r()*.2,2.3);n++;}
      return {gorge:Object.assign({u:S},FG),plants:pl.map(([k,x,z,s])=>[k,x/S,z/S,s/S]),treeKind:(x,z,rr)=>{const X=x*S,Z=z*S,d=off(X,Z);if(d<14&&rr()<.62)return [['pep','gum','gumnut'][rr()*3|0],(.34+rr()*.2)/S];return null;}};};/*FGO-END*/
  const poolQ=(lx,lz)=>{const a=Math.atan2(lz-POOL.z,lx-POOL.x),w=1+.1*Math.sin(a*3);return Math.hypot((lx-POOL.x)/POOL.rx,(lz-POOL.z)/POOL.rz)/w;};
  const hAt=(lx,lz)=>{let h=2.15+.28*Math.sin(lx*.11)*Math.cos(lz*.09)+Math.max(0,(-lz-10))*.012;const c=zc(lx);
    const inR=lx>RAMP[0]&&lx<RAMP[1];
    if(inR){/* the ramp up to the plateau */const t=sm((-lz-22)/18);h=h+(10-h)*t;}
    else if(lz<c){const t=sm((c-lz)/2.6);h=h+(10-h)*t;}
    const q=poolQ(lx,lz);if(q<1)h=-.5-2.6*(1-q);else if(q<1.6)h=Math.min(h,.05+(h-.05)*sm((q-1)/.6));
    const ds=segD(lx,lz,OUT);if(ds<1.5)h=Math.min(h,-.8);else if(ds<3.2)h=Math.min(h,.2+(ds-1.5)/1.7*(h-.2));return h;};
  const offPlace=(x,z)=>PATHS.some(P=>segD(x,z,P)<3)||(Math.abs(x-PUB.x)<14&&z>-12&&z<14)||poolQ(x,z)<1.7||segD(x,z,OUT)<3.4||Math.abs(z-zc(x))<4.5||(x>-38&&x<-22&&z<-20&&z>-44)||Math.hypot(x-ARR[0],z-ARR[1])<6||Math.abs(z-8)<5&&Math.abs(x)>40||Math.hypot(x-HOME[0],z-HOME[1])<6.5||(FERN2&&segD(x,z,BROOK)<2.6);
  const r0=rnd(7131),TREES=[];{const kinds=['fir','fir','fir','gum','teatree','fir','pep'];const n=[55,85,115][gq()];for(let i=0;i<n*3&&TREES.length<n;i++){const x=-47+r0()*94,z=-47+r0()*94;if(offPlace(x,z))continue;if(Math.abs(x)<22&&z>12)continue;/* keep the camera side open */TREES.push({k:kinds[i%kinds.length],x,z,s:.85+r0()*.5});}}
  /* Local plants in Fern Falls (Paul, 21 Dec 2026: 'ใส่ fern falls ก่อน'; Look Lab ?fernplants, remembered qc-fernplants, ?nofernplants clears, FERNPLANTS_LIVE=false):
     the Tree Engine's new kinds on this map: weeping willows round the falls pool (and by the brook with ?fern2), autumn maples in place of some firs and the
     pepper trees plus two beside the pub, grass trees in the open meadow. Same tree count as before plus ~16; nothing on paths, the pub yard, the arrival
     spot or Kip's Home. */
  var FERNPLANTS_LIVE=false;const FPL=(()=>{const q=location.search+location.hash;try{if(/[?&#]nofernplants\b/.test(q))localStorage.removeItem('qc-fernplants');else if(/[?&#]fernplants\b/.test(q))localStorage.setItem('qc-fernplants','1');}catch(e){}
    let on=FERNPLANTS_LIVE;try{on=on||localStorage.getItem('qc-fernplants')==='1';}catch(e){}return on&&!/[?&#]nofernplants\b/.test(q);})();FERN.plants=FPL;
  if(FPL){const r1=rnd(7717),ADD=[];
    TREES.forEach((t,i)=>{if(t.k==='pep'||(t.k==='fir'&&i%3===1&&t.z>-20))t.k='maple';});
    for(const a of [.35,1.05,1.75,2.45,3.1,3.75]){const x=POOL.x+Math.cos(a)*POOL.rx*1.5,z=POOL.z+Math.sin(a)*POOL.rz*1.62;
      if(Math.abs(z-zc(x))<3.2||z<zc(x)||segD(x,z,OUT)<3.2||segD(x,z,PP)<2.4||Math.hypot(x-HOME[0],z-HOME[1])<5.5||(FERN2&&segD(x,z,BROOK)<2.4))continue;ADD.push({k:'willow',x,z,s:.78+r1()*.12});}
    if(FERN2)for(const i of [3,6]){const x=BROOK[i][0]+3.6,z=BROOK[i][1];if(!PATHS.some(P=>segD(x,z,P)<2.6)&&!(Math.abs(x-PUB.x)<11&&z>-9&&z<12))ADD.push({k:'willow',x,z,s:.74});}
    for(const [x,z] of [[-17.5,-4],[19.5,-3]])if(!PATHS.some(P=>segD(x,z,P)<2.4)&&!(FERN2&&segD(x,z,BROOK)<2.6))ADD.push({k:'maple',x,z,s:1.05});
    for(let i=0,n=0;i<120&&n<9;i++){const x=-44+r1()*88,z=-16+r1()*58;if(offPlace(x,z)||(Math.abs(x)<22&&z>12)||ADD.some(t=>Math.hypot(t.x-x,t.z-z)<4))continue;ADD.push({k:'grasstree',x,z,s:.8+r1()*.35});n++;}
    for(let i=TREES.length-1;i>=0;i--)if(ADD.some(t=>Math.hypot(t.x-TREES[i].x,t.z-TREES[i].z)<(t.k==='willow'?4.2:2.6)))TREES.splice(i,1);
    ADD.forEach(t=>TREES.push(t));FERN.plantList=ADD;}
  const C=EDGEMAP.make({id:'fern',cx:CX,half:50,title:'Fern Falls',eb:'The adventurers’ stop · safe ground',bg:'#4a7a4a',palette:PAL,sea:!FSTREAM,indoor:FSTREAM,WL,arrive:ARR,run:.2,
    note:'A safe place for adventurers: rest at the pub, read the adventure board.',
    hm:h=>h<=0?WL+h*.8:h<2?WL+.14+h/2*(-WL-.14):(h-2)*.85,hAt,
    paths:PATHS.map((pts,i)=>({pts,w:i===0?2:1.5})),trees:TREES,
    fol:FERN2?{tuft:.85,flower:.95,bush:.32,tree:0}:{tuft:.4,flower:.45,bush:.18,tree:0},life:{flock:3,butterfly:5,walker:3},
    walk:(lx,lz)=>{if(FSTREAM){const E=FS.E;if(!E)return true;if(C.KIT&&C.KIT.walkAt(lx,lz)!=null)return true;const x=lx/FS.S,z=lz/FS.S;if(E.deepAt(x,z)||E.slopeAt(x,z)>1.05||FS.trunk(x,z))return false;return true;}const c=zc(lx),inR=lx>RAMP[0]+.6&&lx<RAMP[1]-.6;if(!inR&&lz<c+.6&&lz>c-3.2)return false;/* cliff face */if(Math.abs(lx-FALL.x)<4.2&&lz<c+1.5&&lz>c-4)return false;return true;},
    keepOut:(x,z)=>offPlace(x,z),
    build:(R,C)=>{const r=rnd(901),q=gq();
      if(FSTREAM)try{const S=FS.S,W=a=>a/S,E=FS.E=STREAMS_ENGINE.create({gammaOut:true,lite:q===0,lush:true,blades:FGRASS2,seed:FS.seed,scarp:FS.scarp,cleft:FS.cleft,th:FS.th,pathLift:FS.pl,padBlend:FS.pb,
          pads:FS.pads.map(([x,z,rr,l,sm,bl])=>[W(x),W(z),W(rr),l,sm,bl]),paths:PATHS.map((pts,i)=>({pts:pts.map(([x,z])=>[W(x),W(z)]),w:W(i===0||(FGORGE&&i===5)?2:1.5)})),
          ...(FGORGE?gorgeOpts():{}),noGrow:(x,z,m)=>FS.keep(x*S,z*S,m*S),treeEngine:window.TreeEngine?window.TreeEngine.create({gammaOut:true,firBare:.42,firThin:.45}):null});
        E.root.scale.setScalar(S);E.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});R.add(E.root);
        C.I={heightAt:(lx,lz)=>S*E.gAt(Math.max(-79.5,Math.min(79.5,lx/S)),Math.max(-79.5,Math.min(79.5,lz/S))),update(){}};
        const TB=new Map();E.trees.forEach(t=>{const kk=Math.floor(t[0]/6)+','+Math.floor(t[2]/6);(TB.get(kk)||TB.set(kk,[]).get(kk)).push(t);});
        FS.trunk=(x,z)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const A=TB.get((Math.floor(x/6)+a)+','+(Math.floor(z/6)+b));if(A)for(const t of A)if(Math.hypot(x-t[0],z-t[2])<.75)return true;}return false;};
        FS.wet=(lx,lz)=>E.wetAt(lx/S,lz/S);
        /* the fishing pool = the engine's plunge pool nearest the planned spot */
        const pl=E.plunge.slice().sort((a,b)=>Math.hypot(a.x*S-POOL.x,a.z*S-POOL.z)-Math.hypot(b.x*S-POOL.x,b.z*S-POOL.z))[0];if(pl){POOL.x=pl.x*S;POOL.z=pl.z*S;POOL.rx=POOL.rz=pl.r*S;}
        {const e=FS.west[FS.west.length-1];let best=null,bs=1e9;for(let a=0;a<6.28;a+=.35)for(const d of [1.6,2.2,2.8]){const x=e[0]+Math.cos(a)*d,z=e[1]+Math.sin(a)*d;if(FS.wet(x,z).inWater||E.deepAt(W(x),W(z))||E.slopeAt(W(x),W(z))>.45||E.pathD(W(x),W(z))<1.2||FS.trunk(W(x),W(z)))continue;
            const sc=Math.hypot(x-POOL.x,z-POOL.z)+d*.5+(z<e[1]?1.5:0);if(sc<bs){bs=sc;best=[x,z];}}if(best){LOOK[0]=best[0];LOOK[1]=best[1];}}
        {const dx=LOOK[0]-POOL.x,dz=LOOK[1]-POOL.z,l=Math.hypot(dx,dz)||1;for(let d=POOL.rx+.6;d<POOL.rx+5;d+=.3){const x=POOL.x+dx/l*d,z=POOL.z+dz/l*d;if(!E.deepAt(W(x),W(z))&&!FS.wet(x,z).inWater&&E.slopeAt(W(x),W(z))<.9){FS.fish=[x,z];break;}}}
        /* where a path meets a stream: world spans [path, x1,z1, x2,z2] */
        FS.cross=[];PATHS.forEach((pts,pi)=>{let inw=false,st=null;for(let i=0;i<pts.length-1;i++){const n=Math.ceil(Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1])/.25);for(let k=0;k<=n;k++){const x=pts[i][0]+(pts[i+1][0]-pts[i][0])*k/n,z=pts[i][1]+(pts[i+1][1]-pts[i][1])*k/n,w=FS.wet(x,z).inWater;
          if(w&&!inw){st=[x,z];inw=true;}if(!w&&inw){FS.cross.push([pi,st[0],st[1],x,z]);inw=false;}}}});
        }catch(e){console.error('fern stream',e);}
      if(window.__COZY?.MAPS)__COZY.MAPS.fern=__COZY.MAPS.timber;
      if(!navigator.connection?.saveData)JOBS.forEach(([k])=>portrait(k));
      /* the pub (Building Kit, gold-rush corner hotel: two storeys, cast-iron lace verandahs), front to the camera */
      C.PUBG=C.bld({x:PUB.x,z:PUB.z,rot:0,w:PUB.w,d:PUB.d,floors:2,vd:1.8,ped:'flat',gtower:false,style:'goldhotel',cornerSide:'r',brick:true,wall:'#883f32',sign:'',vroof:'#733b32',post:'#ddc7b4',lace:'#e3cfbf',domeCol:'#8a4a2e'});
      // Leave a clear bay for the double doors under the central sign.
      if(C.PUBG)for(const o of C.PUBG.children){
        if(Math.abs(o.position.x)<.65&&Math.abs(o.position.z-6.2)<.02&&o.geometry?.parameters?.width!==undefined&&o.geometry.parameters.width<.3)o.position.x=-1.52;
        if(Math.abs(o.position.x)<.65&&Math.abs(o.position.z-6.2)<.02&&o.geometry?.type==='CylinderGeometry')o.position.x=-1.52;
      }
      packHotel(C.PUBG);
      // Verandah trim lives in one local group so the building kit retains its door and bounds.
      {const trim=new THREE.Group();trim.position.y=C.gH(0,-2);R.add(trim);C.trim=trim;C.trimRange=[25,37,54][q];
        const J=joinery(trim,C),{B,Y,beam,painted,flags,lantern,pool,cream,honey,oak,batch}=J;
        pubGarden(trim,C,J,q);
        for(const x of [-6.43,-4.29,-2.14,2.14,4.29,6.43]){
          B(x,1.68,2.59,.065,1.82,.07,oak);
          B(x,2.02,2.59,1.76,.07,.07,oak);
          B(x,.74,2.6,1.86,.09,.2,cream);
        }
        for(const x of [-5.36,-1.55,2.25,5.94]){
          B(x,7.36,2.75,3.5,1.09,.2,'#813522');
          for(const d of [-1,1]){
            beam([x+d*1.85,7.85,2.83],[x,8.75,2.83],.18,cream);
            B(x+d*1.62,7.53,2.91,.19,1.18,.17,cream);
            Y(x+d*1.62,8.19,2.91,.135,.24,honey);
          }
          painted(x,7.79,2.93,3.4,1.85,0,(g,w,h)=>{
            g.fillStyle='#873723';g.beginPath();g.moveTo(0,h/2);g.lineTo(w/2,2);g.lineTo(w,h/2);g.fill();
            for(let i=-1;i<=1;i++){
              const a=w/2+i*80,b=i?135:100;
              g.beginPath();g.arc(a,b,32,Math.PI,2*Math.PI);g.lineTo(a+32,193);g.lineTo(a-32,193);g.closePath();
              g.fillStyle='#40211d';g.fill();g.strokeStyle='#fbe3bc';g.lineWidth=9;g.stroke();
              g.fillStyle='#dfaf6b';g.fillRect(a-3,b,6,92);
            }
          });
        }
        B(0,.055,3.55,16,.13,2.55,'#ae876e');
        B(0,.05,4.99,3.55,.1,.4,'#cfaa88');
        for(const side of [-1,1]){
          flags(side<0?-7.6:1.5,4.22,6.1,5.91);
          for(const u of [2.45,5.45,7.3]){
            const x=u*side;
            Y(x,3.95,4.3,.32,.34,'#25514a',.23);
            if(u!==5.45)lantern(x,2.24,4.48,3.14);
            for(const s of [-1,1])beam([x,5.22,4.16],[x+s*.65,5.94,4.16],.085,cream);
          }
          Y(side*1.88,.3,4.47,.46,.6,'#285855',.32);Y(side*1.88,.56,4.47,.47,.066,honey);pool(side*1.88,.055,4.47,2,1.3);
          B(side*.65,1.18,2.67,1.28,2.36,.18,'#174640');
          for(const h of [.48,1.62])B(side*.65,h,2.79,1,h===.48?.65:1.16,.05,h===.48?'#296055':'#d5964f');
          B(side*.65,1.64,2.83,.065,1.18,.06,oak);B(side*.65,1.64,2.84,1.03,.065,.06,oak);
          Y(side*.15,.99,2.89,.06,.25,honey);
        }
        painted(0,3.5,4.58,5.7,2.04,0,(g,w,h)=>{
          g.translate(w/2,0);g.fillStyle='#4b2519';g.strokeStyle='#ffce6e';g.lineWidth=7;
          g.beginPath();g.moveTo(-334,222);g.lineTo(-334,103);g.quadraticCurveTo(-180,95,-106,32);g.quadraticCurveTo(0,-18,106,32);g.quadraticCurveTo(180,95,334,103);g.lineTo(334,222);g.closePath();g.fill();g.stroke();
          g.textAlign='center';g.fillStyle='#ffdb84';g.font='bold 74px Georgia';g.fillText('Quokka Café',0,166);
          g.fillRect(-205,181,410,66);g.fillStyle='#45231a';g.font='bold 44px Georgia';g.fillText('Adventurer Pub',0,228);
          g.beginPath();g.arc(0,42,32,0,Math.PI);g.fillStyle='#f9c553';g.fill();g.strokeRect(29,46,13,13);g.fillRect(-39,78,78,5);
        });
        batch();
        lampGlow(trim,C);addModel(trim,'verandah');
        if(hasDetail()&&!navigator.connection?.saveData&&!/2g/.test(navigator.connection?.effectiveType||'')){
          const warm=()=>model('grand-hall');
          if(window.requestIdleCallback)requestIdleCallback(warm,{timeout:4500});else setTimeout(warm,1200);
        }
      }
      if(FSTREAM&&FS.E){/* tree ferns and ground ferns (the place's name): thick along the wet banks and round the pools, scattered through the meadow */
        const E=FS.E,S=FS.S,tf=[],gf=[],n1=[30,48,66][q],n2=[130,210,300][q],dry=(x,z)=>{if(Math.abs(x)>47||Math.abs(z)>47)return null;const w=FS.wet(x,z);if(w.inWater||E.deepAt(x/S,z/S)||E.slopeAt(x/S,z/S)>.6)return null;if(FS.keep(x,z,.6)||E.pathD(x/S,z/S)<1.2)return null;return w;};
        for(let i=0;i<n1*14&&tf.length<n1;i++){const x=-47+r()*94,z=-47+r()*94,w=dry(x,z);if(!w||FS.trunk(x/S,z/S))continue;if(FGORGE&&((z<-8&&z>-17)||(z>5&&z<20))&&Math.abs(Math.abs(x-FG.cx(z))-FG.hw(z)+1.6)<3.2)continue;/* not inside the cliffs */if(r()>.12+w.w*.9)continue;tf.push({x,z,s:1+r()*.5,h:1.5+r()*1.2,r:r()*6});}
        for(let i=0;i<n2*14&&gf.length<n2;i++){const x=-47+r()*94,z=-47+r()*94,w=dry(x,z);if(!w)continue;if(r()>.1+w.w)continue;gf.push({x,z,s:.55+r()*.4,r:r()*6});}
        ferns(R,C,tf,true);ferns(R,C,gf,false);FS.ferns=[tf.length,gf.length];}
      if(FGRASS3&&FSTREAM&&FS.E&&q>0)try{/* clumps of tapered, bent blades laid on a world-aligned grid within GR units of Kip; rebuilt when he has walked 1.2 units */
        const E=FS.E,S=FS.S,GR=10,SP=[0,.5,.38][q],NMAX=[0,1400,2400][q],pos=[],col=[],hh=[],idx=[];
        const lo=new THREE.Color(.34,.5,.22),hi=new THREE.Color(.66,.88,.34),tmp=new THREE.Color();
        for(let b=0;b<7;b++){const a=b/7*Math.PI*2+Math.random()*.5,L=.22+Math.random()*.18,bend=.05+Math.random()*.1,w0=.028+Math.random()*.016,ox=Math.cos(a)*.07,oz=Math.sin(a)*.07,dx=Math.cos(a+1.3),dz=Math.sin(a+1.3),px=-dz,pz=dx,base=pos.length/3;
          for(let k=0;k<=3;k++){const u=k/3,w=w0*(1-u*u*.92),cy=L*u,off=bend*u*u*L*1.6;tmp.copy(lo).lerp(hi,Math.pow(u,.8));
            for(const sd of[-1,1]){pos.push(ox+dx*off+px*w*sd,cy,oz+dz*off+pz*w*sd);col.push(tmp.r,tmp.g,tmp.b);hh.push(u);}}
          for(let k=0;k<3;k++){const i0=base+k*2;idx.push(i0,i0+1,i0+2,i0+1,i0+3,i0+2);}}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('aH',new THREE.Float32BufferAttribute(hh,1));g.setIndex(idx);g.computeVertexNormals();
        const U={uT:{value:0}},m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
        m.onBeforeCompile=sh=>{sh.uniforms.uT=U.uT;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;\nattribute float aH;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed.x+=sin(uT*1.7+instanceMatrix[3].x*.8+instanceMatrix[3].z*.55)*.07*aH*aH;transformed.z+=cos(uT*1.3+instanceMatrix[3].z*.7)*.05*aH*aH;\n#endif');};
        m.customProgramCacheKey=()=>'g3blades1';
        const im=new THREE.InstancedMesh(g,m,NMAX);im.count=0;im.frustumCulled=false;im.receiveShadow=true;im.__pxSkip=1;im.__islKeep=1;R.add(im);
        const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),Eu=new THREE.Euler(),P=new THREE.Vector3(),Sc=new THREE.Vector3(),cc=new THREE.Color();
        const hash=(i,j)=>{let h=(i*374761393+j*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296;};
        const ok=(x,z)=>{if(Math.abs(x)>47||Math.abs(z)>47)return false;const w=FS.wet(x,z);if(w.inWater||E.deepAt(x/S,z/S)||E.slopeAt(x/S,z/S)>.7)return false;if(FS.keep(x,z,.4)||E.pathD(x/S,z/S)<.9)return false;return true;};
        C.G3={im,U,last:[1e9,1e9],t:0,upd(kx,kz){let n=0;const i0=Math.floor((kx-GR)/SP),i1=Math.ceil((kx+GR)/SP),j0=Math.floor((kz-GR)/SP),j1=Math.ceil((kz+GR)/SP);
          for(let i=i0;i<=i1&&n<NMAX;i++)for(let j=j0;j<=j1&&n<NMAX;j++){const x=(i+hash(i,j)*.9)*SP,z=(j+hash(j,i+7)*.9)*SP,d=Math.hypot(x-kx,z-kz);if(d>GR)continue;if(hash(i+3,j+5)>.88)continue;if(!ok(x,z))continue;
            const sc=Math.min(1,(GR-d)/3)*(.75+hash(i+9,j+1)*.6);Eu.set(0,hash(i+1,j+4)*6.28,0);Q.setFromEuler(Eu);P.set(x,C.gH(x,z)-.02,z);Sc.set(sc,sc*(.85+hash(i,j+2)*.4),sc);M4.compose(P,Q,Sc);im.setMatrixAt(n,M4);
            const t=.86+hash(i+6,j+6)*.28;cc.setRGB(t,t*(.97+hash(i+2,j)*.06),t*.9);im.setColorAt(n,cc);n++;}
          im.count=n;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;}};FERN.g3=C.G3;
      }catch(e){console.warn('grass3',e);}
      if(!FSTREAM){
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
      if(FERN2)try{fern2(R,C,r,q);}catch(e){console.warn('fern2',e);}
      if(MEADOW)try{meadow(R,C,r,q,offPlace);}catch(e){console.warn('fernmeadow',e);}
      }
      /* Timber Kit: lanterns along the path, signposts, barrels and a fence round the beer garden; the lookout bench */
      const K=kitIn(C);
      if(FSTREAM&&FS.E){const dryAt=(x,z)=>!FS.wet(x,z).inWater&&!FS.cross.some(c=>Math.hypot(x-(c[1]+c[3])/2,z-(c[2]+c[4])/2)<Math.hypot(c[3]-c[1],c[4]-c[2])/2+2.4);
        [[-40,10.2],[-20,10.6],[-10,11.8],[6,11.8],[18,10.8],[40,9.8],[-4.1,5.1],[4.1,5.1],[11.8,1],[11.6,-8],[4.6,-15.4],[7.6,-21.6],[1.4,24],[1.4,36]].forEach(([x,z])=>{if(dryAt(x,z))K.lantern(x,z);});
        K.signpost('SALT LAKE  ←',-41,11.2,.1);K.signpost('MILL LAKE  →',41,10.6,-.1);K.signpost('FERN FALLS',-3,16,.15);K.signpost('THE FALLS  ↑',9.6,8.4,.2);K.signpost('LEIGHTON BEACH  ↓',-1.8,40,.1);
        K.barrel(7.6,4.6);K.barrel(8.4,5.2);K.crate(-8.4,4.4);K.bench(LOOK[0],LOOK[1],.9);K.fence([[-19,5],[-19,14],[-9.5,14]]);
        /* a timber footbridge wherever a path meets a stream (walk height through the kit's walks) */
        FS.bridges=[];FS.cross.forEach(([pi,x1,z1,x2,z2])=>{const dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,e=1.5,ax=x1-ux*e,az=z1-uz*e,bx2=x2+ux*e,bz2=z2+uz*e,L=l+e*2;
          if(L>16)return;const y=Math.max(C.gH(ax,az),C.gH(bx2,bz2))-.06;K.arch({x1:ax,z1:az,x2:bx2,z2:bz2,y,h:.3+L*.035,w:pi===0?2.2:1.8});FS.bridges.push([ax,az,bx2,bz2,y]);});
        if(FGORGE)try{const B=FG.bridge;K.viaduct(Object.assign({y1:C.gH(B.x1,B.z1)+.1,y2:C.gH(B.x2,B.z2)+.1,w:2.7},B));}catch(e){console.error('fern bridge',e);}
        kitDone(R,C);const K0=C.K,h0=K0.h;K0.h=(x,z)=>{const wy=K.walkAt(x-C.CX,z);return wy!=null?wy:h0(x,z);};
      }else{
      [[-20,10.6],[-10,11.8],[6,11.8],[18,10.8],[10.8,-4],[-28,-4],[-30,-20],[-4.1,5.1],[4.1,5.1]].forEach(([x,z])=>K.lantern(x,z));
      K.signpost('SALT LAKE  ←',-40,11.2,.1);K.signpost('MILL LAKE  →',40,10.6,-.1);K.signpost('FERN FALLS',-3,16,.15);K.signpost('PLATEAU  ↑',-27,-12,.2);
      K.barrel(7.6,4.6);K.barrel(8.4,5.2);K.crate(-8.4,4.4);K.bench(LOOK[0],LOOK[1],-.6);K.bench(FERN2?7.2:13,FERN2?-15.4:-15.6,-.4);
      K.fence([[-19,5],[-19,14],[-9.5,14]]);K.logs(-38,-6,{n:3,rows:2,len:2.4,rot:.3});kitDone(R,C);}
      /* the beer garden (Deco Kit): picnic tables under umbrellas, festoon lights, potted plants by the door */
      [[-15,7.4,'umbn','#2f6a4a'],[-12,11,'umbw','#c8553d'],[-15.6,11.6,'umbn','#d8a03a']].forEach(([x,z,u,c])=>{const y=FSTREAM?C.gH(x,z):0;deco(R,'picnic',x,z,.15,undefined,y);deco(R,u,x,z,0,c,y);C.solid(x-1,z-.5,x+1,z+.5);});
      deco(R,'chalk',3.6,6.8,-.3,undefined,FSTREAM?C.gH(3.6,6.8):0);deco(R,'flowers',-9.6,4.2,0,undefined,FSTREAM?C.gH(-9.6,4.2):0);deco(R,'flowers',9.6,4.2,0,undefined,FSTREAM?C.gH(9.6,4.2):0);
      /* the adventure board out front (like Paul's painting: roof, lamp, notes and a big '!') */
      {const g=new THREE.Group();g.position.set(BOARD[0],C.gH(BOARD[0],BOARD[1]),BOARD[1]);g.rotation.y=.25;R.add(g);C.bx(g,.14,2.4,.14,'#5a3a22',-.9,1.2,0);C.bx(g,.14,2.4,.14,'#5a3a22',.9,1.2,0);C.bx(g,2.1,.08,.6,'#7a5a3a',0,2.42,0);
        const rf=C.bx(g,2.4,.1,.9,'#6a4a32',0,2.56,0);rf.rotation.x=.12;
        sign(g,1.9,1.3,(x,w,h)=>{x.fillStyle='#8a5e36';x.fillRect(0,0,w,h);x.fillStyle='#a8784a';x.fillRect(8,8,w-16,h-16);const notes=[[20,20,'#f6ecd2'],[112,30,'#f2e2b6'],[60,100,'#f6ecd2'],[160,96,'#efe0c0']];
          notes.forEach(([a,b,c])=>{x.fillStyle=c;x.fillRect(a,b,62,70);x.fillStyle='#8a6a4a';for(let i=0;i<5;i++)x.fillRect(a+8,b+12+i*11,40-(i%2)*12,3);x.fillStyle='#c83a2a';x.beginPath();x.arc(a+31,b+4,4,0,6.3);x.fill();});
          x.fillStyle='#f6ecd2';x.fillRect(w/2-26,h/2-34,52,70);x.fillStyle='#c83a2a';x.font='bold 56px Georgia';x.textAlign='center';x.fillText('!',w/2,h/2+24);},0,1.45,.08);
        C.solid(BOARD[0]-1.1,BOARD[1]-.4,BOARD[0]+1.1,BOARD[1]+.4);}
      /* Kip's Home in the forest (Paul, 19 Dec 2026: 'เพิ่ม the shed ของ kip อยู่ทางเหนือในป่า ใกล้บ่อน้ำกับน้ำตก'): the same Quokka Shed room as the café and the farm */
      try{if(typeof QSHED!=='undefined'&&QSHED.on&&typeof GARDEN_ENGINE!=='undefined'){const E=GARDEN_ENGINE.create({gammaOut:true,detail:true,quality:q?1:0}),L2=QSHED.look?QSHED.look():{wall:'#e9dcc0',roof:'#7a8b8c',trim:'#fff',door:'#6a8f6a'},W=QSHED.HW,D=QSHED.HD;
        const g=new THREE.Group();g.name='fern-kips-home';g.add(E.prop('shed',{w:W,d:D,h:2.2,door:1.2,home:true,shelf:false,col:L2.wall,roof:L2.roof,roofType:L2.roofType,trim:L2.trim,win:L2.win,shutters:L2.shutters,doorCol:L2.door,porch:L2.porch,seed:43}));
        const hw=W/2+.3,z0=D/2+.3,z1=D/2+2.4;if(L2.fence){const st=L2.fence==='picket'?'picket':'rustic';[[[-hw,z0],[-hw,z1],[-.95,z1]],[[.75,z1],[hw,z1],[hw,z0]]].forEach((ln,i)=>g.add(E.prop('fence',{lines:ln,style:st,col:st==='picket'?L2.trim:undefined,seed:80+i})));}
        g.add(E.prop('flowers',{lines:[[-hw+.2,D/2+.35],[-1.0,D/2+.35]],seed:92}));g.add(E.prop('pot',{seed:93}).translateX(1.2).translateZ(D/2+.5));
        let gy=-9;[[-1.5,-1],[1.5,-1],[-1.5,1],[1.5,1],[0,0]].forEach(([a,b])=>{gy=Math.max(gy,C.gH(HOME[0]+a,HOME[1]+b));});
        g.position.set(HOME[0],gy,HOME[1]);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});R.add(g);C.HOMEG=g;
        C.solid(HOME[0]-W/2-.15,HOME[1]-D/2-.15,HOME[0]+W/2+.15,HOME[1]+D/2+.15);}}catch(e){console.warn('fern home',e);}
      /* a warm light at the pub door at night */try{const pl=new THREE.PointLight(0xffc488,0,14,2);pl.position.set(0,2.6+(FSTREAM?C.gH(0,4):0),4);R.add(pl);C.DOORL=pl;}catch(e){}},
    tick:(dt,t,C)=>{const n=nt();if(FS.E)try{FS.E.update(dt);}catch(e){}if(C.G3)try{C.G3.U.uT.value+=dt;C.G3.t+=dt;const kx=player.x-CX,kz=player.z;if(C.G3.t>.25&&Math.hypot(kx-C.G3.last[0],kz-C.G3.last[1])>1.2){C.G3.t=0;C.G3.last=[kx,kz];C.G3.upd(kx,kz);}}catch(e){}if(C.FALLU){C.FALLU.t.value+=dt;C.FALLU.dark.value=n;}if(C.STRU){C.STRU.t.value+=dt;C.STRU.dark.value=n;}
      (C.FOAM||[]).forEach((f,i)=>{f.rotation.z+=dt*(.15+i*.1)*(i%2?-1:1);f.material.opacity=(.75-i*.18)*(1-n*.5)+Math.sin(t*3+i)*.06;});
      (C.MIST||[]).forEach(s=>{const u=s.userData;s.position.y=WL+.6+((t*.35+u.p)%2.4);s.position.x=u.x+Math.sin(t*.7+u.p)*.4;s.material.opacity=.42*(1-((t*.35+u.p)%2.4)/2.4)*(1-n*.6);});
      try{C.KIT&&C.KIT.tick(dt,{dark:n,wind:.4});}catch(e){}if(C.DOORL)C.DOORL.intensity=.35*n;
      updateGlow(C,n,false);
      if(C.trim){
        const r=C.trimRange,dx=player.x-CX,dz=player.z-PUB.z;
        C.trim.visible=dx*dx+dz*dz<r*r;
        if(C.verandah)C.verandah.visible=dx*dx+dz*dz<C.nearSq;
      }
      /* walking in once opens Fern Falls (Postie Ken can bring Kip back, free) */
      if(FERN_LIVE&&!(S.edgeOpen&&S.edgeOpen.fern)&&zoneOf(player.x)==='fern'){EDGES.open('fern');}},
    targets:(TT,C)=>{try{if(C.HOMEG){const dz=HOME[1]+QSHED.HD/2+.95;TT.push({x:C.CX+HOME[0],z:dz,r:1.6,label:'🏠 Kip’s Home · bed, kitchen, decorate',act:()=>{QSHED.exitTo={go:()=>{player.x=C.CX+HOME[0];player.z=dz+.3;player.bike=false;}};try{QSHED.enter();}catch(e){console.warn('fern home',e);}}});}}catch(e){}TT.push({x:C.CX+BOARD[0],z:BOARD[1]+1.1,r:1.6,label:'📜 Adventure board',act:()=>FERN.board()});
      {const fx=FS.fish?FS.fish[0]:POOL.x-4,fz=FS.fish?FS.fish[1]:POOL.z+POOL.rz+1.2;TT.push({x:C.CX+fx,z:fz,r:1.8,label:'🎣 Fish in the falls pool',act:()=>{try{startFishing({name:'the Fern Falls pool',river:true,x:C.CX+(FS.fish?POOL.x:fx),z:FS.fish?POOL.z:fz-1});}catch(e){toast('Fishing opens soon here',1.6);}}});}
      TT.push({x:C.CX+LOOK[0],z:LOOK[1]+1,r:1.6,label:'📷 Fern Falls view',act:()=>{S.fern=S.fern||{};if(!S.fern.view){S.fern.view=1;S.coins=(S.coins||0)+rw(10);save();toast('+'+rw(10)+' coins · Fern Falls view',2.4);}
        say1('Kip',nt()>.5?'The falls glow silver in the moonlight, and the pub windows are all gold. Adventurers must love coming home to this.':'Ferns taller than me, and a waterfall right behind the pub! Mum would want a picnic here.');}});}});
  FERN.C=C;
  /* Salt Lake needs no opening quest (Paul, 16 Dec 2026: 'Salt Lake ไม่ต้องมีเควส สามารถเดินไปได้เลย'): the gate from Brick Town is always open */
  try{const o0=EDGES.opened;EDGES.opened=id=>id==='bsalt'||o0(id);}catch(e){}
  try{EDGES.lockMsg.fern='Fern Falls opens soon.';}catch(e){}
  reg({id:'fern',zone:'fern',parent:null,kind:'town',name:{en:'Fern Falls',th:'เฟิร์นฟอลส์'},safe:true});
  EDGES.link('bsalt','e','fern','w',{pb:[CX-45,8.2],la:'Fern Falls',lb:'Salt Lake'});
  /* Paul, 17 Dec 2026: 'ย้ายทางเข้า map fern falls มาแถวๆ ที่ kip ยืนอยู่ จะได้ไม่ติด lake': Mill Lake's west gate stands at the south-west corner by the arrival road, not across the lake (pb is world x/z, Mill Lake centre x 5710) */
  EDGES.link('fern','e','tlow','w',{pa:[CX+45,8.2],pb:[5665,34],la:'Mill Lake',lb:'Fern Falls'});
  /* Paul, 20 Dec 2026 ('ทำทางเชื่อมใหม่ ตรงที่ kip ยืนอยู่ ทำทางเชื่อมไป leighton beach'): south end of the arrival path -> Leighton Beach.
     Same lock as Leighton's Fremantle gate (EDGES.gated: Skipper Lou's quest; GMs walk through). */
  try{EDGES.link('fern','s','fleigh','e',{pa:[CX,45],la:'Leighton Beach',lb:'Fern Falls'});}catch(e){console.warn('fern>fleigh link',e);}

  /* ======================= 2. The Adventurer Pub (inside) ======================= */
  const PX=7140,RW=30,RD2=22,X1=-15,X2=15,Z1=-11,Z2=11,MEZ={x1:8,x2:15,z1:-11,z2:4,y:3},ST={x1:9.1,x2:10.9,z1:4,z2:9},NST=8;
  FERN.BEDS=[-8,-1.2].map(z=>({x:PX+13.2,z,y:MEZ.y,wakeX:PX+10.45}));
  const JOBS=[['guardian','Guardian','Shield and acorn armour. The Guardian holds the line so friends can work behind him.'],
    ['ranger','Ranger','Leafy hood and a trusty boomerang. Quick on his feet, sharp-eyed, best from a distance.'],
    ['tidemage','Tide Mage','A shell staff and sea magic from the island. Waves push monsters back and wash friends well again.'],
    ['brewmaster','Brewmaster','Coffee pot and café apron. Brews that lift the whole team and patch them up between fights.']];
  const portraits=new Map();
  function portrait(k){
    /* Paul 21 Dec 2026 ('รูปหาย', the Brewmaster frame was black): a failed load used to leave a texture with no picture on the wall;
       now the same texture retries up to 4 times (1.5 s apart, cache-busted) and fills in when the picture arrives */
    if(!portraits.has(k)){const t=new THREE.Texture();portraits.set(k,t);let n=0;
      const go=()=>{const im=new Image();im.onload=()=>{t.image=im;t.needsUpdate=true};im.onerror=()=>{if(++n<5)setTimeout(go,1500)};im.src='art/jobs/kip-job-'+k+'.webp'+(n?'?r='+n:'')};go();}
    return portraits.get(k);
  }
  // Guests use the animal cast's seated pose and its existing 20 Hz clock.
  function pubGuests(R,P,q){
    const uniforms={
      guardian:['#283e71','#edb749','captain','#3a67ad'],
      ranger:['#396338','#bcd258','ranger','#986036'],
      tidemage:['#116779','#e5dbad','bandana','#62d9db'],
      brewmaster:['#922e32','#ffc865','beanie','#ffeac0']
    };
    const bag=[],fabric=new THREE.MeshLambertMaterial({vertexColors:true});
    function drawJob(){
      if(!bag.length)bag.push(...Object.keys(uniforms));
      return bag.splice(Math.floor(Math.random()*bag.length),1)[0];
    }
    function guest(base,x,z,yaw,seat,route){
      const job=drawJob();
      const [coat,trim,k,scarf]=uniforms[job];
      const a=P.npc(R,base,{name:job,prop:seat?'cup':null,hat:{k,c:coat,b:trim},
        acc:{vest:coat,vestTrim:trim,scarf,vestPat:job==='ranger'?'ranger':'coat',belt:'#633921'},
        cloth:{shirt:coat,trim}},x,z,yaw);
      if(!a)return;
      const root=a.root,update=a.update,phase=P.npcs.length*2.73;
      model('guest-'+job).then(geo=>{
        if(!geo)return;
        const coatMesh=new THREE.Mesh(geo,fabric),h=a.spec.ah;
        const bird=a.hipY>h*.22,turtle=a.hipY<h*.18;
        const width=h*(turtle?.24:.17)*(a.spec.wide||1);
        coatMesh.scale.set(width,h*(turtle?.42:.38),width*(bird?1.08:.96));
        coatMesh.name='Uniform '+job;coatMesh.__pxSkip=coatMesh.__islKeep=1;
        a.body.add(coatMesh);
      });
      root.name='Pub guest '+job;root.scale.setScalar(1.38/a.spec.ah);
      if(seat){root.userData.sit=true;root.position.y=seat-a.hipY*.52*root.scale.y;}
      let time=phase,index=0,wait=phase%3;
      a.update=dt=>{
        time+=dt;let walking=false;
        if(route&&wait<=0){
          const [u,v]=route[index],dx=u-root.position.x,dz=v-root.position.z,d=Math.hypot(dx,dz);
          const turn=Math.atan2(dx,dz)-root.rotation.y;
          root.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*9);
          if(d<.09){index=(index+1)%route.length;wait=1.3+index*.47;}
          else if(Math.cos(turn)>.75){
            const step=Math.min(1,dt*1.32/d);
            root.position.x+=dx*step;root.position.z+=dz*step;walking=true;
          }
        }else wait-=dt;
        update(dt,walking?.82:0);
        if(!walking&&a.head){
          a.head.rotation.x+=.105*Math.sin(time*4.6)*Math.max(0,Math.sin(time*1.4));
          a.head.rotation.y+=.18*Math.sin(time*1.7);
        }
      };
      a.update(0);
    }
    const side=Math.PI/2;
    guest('bob',-5.62,4.5,side,.56);
    guest('mina',-3.38,4.5,-side,.56);
    guest('remy',-9.7,.9,-side,.82);
    guest('hoot',1.88,6.2,side,.56);
    guest('skye',-7.35,3,Math.PI,0,[[-7.35,-6],[-5.3,-7.6],[-7.35,-6],[-7.35,3]]);
    if(q){
      guest('nonna',4.12,6.2,-side,.56);
      guest('mum',-9.7,-2.3,-side,.82);
      guest('gus',4.4,2.65,-side,0,[[-1.4,2.65],[-1.4,-6.8],[-1.4,2.65],[4.4,2.65]]);
    }
    if(q===2){
      guest('nonna',-6.12,-2.5,side,.56);/* was 'dad', the same body as Barkeep Moss: looked like a second Moss (Paul, 20 Dec 2026) */
      guest('remy',-3.88,-2.5,-side,.56);
    }
  }
  const P=EDGEMAP.make({id:'fernpub',cx:PX,half:26,title:'Fern Falls · Adventurer Pub',eb:'Grand hall · rooms upstairs',bg:'#a8784a',indoor:true,arrive:[0,8.6],hAt:()=>2,
    note:'Rest upstairs, eat at the bar, read the adventure board. Tap the door at the front to step out.',
    walk:(lx,lz)=>{if(!(lx>X1+.6&&lx<X2-.6&&lz>Z1+.6&&lz<Z2-.4))return false;
      /* under the mezzanine is a wall at ground level: only the stairs lead up */if(lx>MEZ.x1-.4&&lz<MEZ.z2+.4&&lz>MEZ.z2-.4&&!(lx>ST.x1&&lx<ST.x2))return false;
      if(lx>MEZ.x1-.4&&lx<MEZ.x1+.4&&lz<MEZ.z2)return false;if(lz>MEZ.z2&&lz<ST.z2+.3&&((lx>ST.x1-.5&&lx<ST.x1)||(lx>ST.x2&&lx<ST.x2+.5)))return false;return true;},
    build:(R,P)=>{const q=gq();
      if(window.__COZY?.MAPS)__COZY.MAPS.fernpub=__COZY.MAPS.timber;
      const {B,Y,beam,painted,arch,lantern,plant,flags,tile,pool,batch,oak,cream,iron,honey,glow}=joinery(R,P);
      for(const z of [-8,-3.4,1.2,5.8]){
        arch(-14.68,5.1,z,3.38,3.45,Math.PI/2);
        B(-14.5,3.38,z,.56,.16,3.65,cream);
        if(q)plant(-14.33,3.46,z-.94,.71,'#ffcc45');
        B(-14.53,5,z+2.1,.31,4,.28,oak);
        beam([-14.45,5.7,z+2.1],[-12.86,7.12,z+2.1],.22,oak);
        B(-12.85,7.14,z+2.1,3.9,.26,.29,oak);
        lantern(-11.33,5.54,z+2.1,7);
      }
      P.WIN=P.glass.material;
      for(const x of [-10.5,-3.7,3.1]){
        arch(x,5.8,-10.67,2.65,2.22,0);B(x,4.64,-10.5,3,.15,.45,cream);
      }
      B(0,7,-10.41,30,.4,.48,oak);B(0,4.45,-10.55,30,.14,.24,oak);
      for(const x of [-14,-7,0,7,14]){
        B(x,3.54,-10.4,.34,7.1,.37,oak);
        for(const side of [-1,1])beam([x,5.13,-10.34],[x+side*1.78,6.95,-10.34],.24,oak);
        lantern(x,3.45,-9.97,4.49);
        if(x<14)flags(x,-10.03,7,6.96);
      }
      for(const z of [-9.8,-4.5,3.8]){
        B(8.08,5.08,z,.2,4.14,.2,cream);B(11.38,7.05,z,6.8,.26,.26,oak);
        for(const x of [8.08,14.46])beam([x,5.71,z],[x+(x<10?1.4:-1.4),7,z],.23,oak);
        lantern(11.45,5.92,z,7);
      }
      B(8.09,7, -3.45,.32,.3,14.6,oak);
      B(14.58,5,-3.38,.12,4,14.65,tile('lime',1,1));
      for(const {z} of FERN.BEDS){
        B(12.45,3.018,z,3.8,.01,3.13,'#803532');B(12.45,3.026,z,3.6,.005,2.94,honey);B(12.45,3.031,z,3.48,.004,2.83,'#255456');
        B(13.99,3.92,z,.14,1.64,1.78,oak);
        for(const d of [-1,1]){
          Y(14,3.95,z+d*.89,.09,1.72,iron);Y(14,4.87,z+d*.89,.107,.11,honey);
          B(13.55,3.76,z+d*.39,.54,.24,.68,cream);
        }
        B(11.31,3.34,z,1.05,.54,1.19,oak);
        for(const d of [-1,1])B(11.31,3.35,z+d*.42,1.08,.59,.056,honey);
        B(10.76,3.41,z,.05,.16,.19,honey);
        pool(12.5,3.04,z,5,3.4);plant(13.9,3,z+1.75,1.2,'#ffe688');
        painted(14.45,5.37,z,2.23,1.44,-Math.PI/2,(g,w,h)=>{
          for(const [i,c] of ['#552611','#e7a748','#663621','#ffcf80','#a1c8cf'].entries()){
            g.fillStyle=c;g.fillRect(5*i,5*i,w-10*i,h-10*i);
          }
          g.fillStyle='#377786';g.fillRect(20,105,w-40,h-125);
          g.fillStyle='#873b1c';g.fillRect(90,106,100,15);g.fillRect(143,36,4,77);
          g.fillStyle='#fff0cd';g.beginPath();g.moveTo(139,42);g.lineTo(139,100);g.lineTo(77,100);g.fill();g.beginPath();g.moveTo(153,53);g.lineTo(153,99);g.lineTo(200,99);g.fill();
        });
      }
      for(let i=0;i<24;i++){
        const z=-10.53+i*.6;
        for(const s of [-1,1])beam([8,3.12,z],[8,3.51,z+s*.25],.042,cream);
        Y(8,3.67,z,.075,.15,cream);
      }
      for(const x of [9,11])for(let i=0;i<9;i++){
        const y=i*3/8,z=9-i*5/8;
        Y(x,y+.51,z,.077,.22,cream,.045);Y(x,y+.81,z,.074,.075,honey);
        if(i===0||i===8)B(x,y+.5,z,.23,1,.23,oak);
      }
      for(const z of [-6.5,4.5]){
        Y(-11,.55,z,.5,1.1,oak);Y(-11,1.15,z,.65,.095,oak);
      }
      for(let z=-6.4;z<4.5;z+=.85)B(-10.47,.58,z,.07,.96,.075,'#ad6230');
      B(-10.34,1.11,-1,.08,.07,11.2,honey);
      for(const z of [-3,1,3]){
        Y(-10.62,1.39,z,.14,.37,cream);Y(-10.62,1.58,z,.123,.017,'#713817');
        B(-10.47,1.39,z,.1,.19,.08,honey);
      }
      for(const z of [6.2,7.42]){
        Y(-13.8,.68,z,.56,1.34,oak);
        for(const y of [.17,.97,1.23])Y(-13.8,y,z,.578,.085,iron);
      }
      // A three-masted cutter above the casks.
      B(-14,1.65,7.1,1,.14,3.2,oak);B(-13.9,1.89,7.1,.57,.34,2.38,iron);
      for(let i=-1;i<=1;i++){
        Y(-13.9,2.66,7.1+i*.68,.04,1.58,oak);
        B(-13.85,2.72,7.1+i*.68,.1,1.13-Math.abs(i)*.33,.57,cream).rotation.y=.28;
      }
      for(const [x,z] of [[-4.5,4.5],[3,6.2],[-5,-2.5],[1.5,-1]]){
        pool(x,.034,z,3.8,3.1);Y(x,1.09,z,.108,.34,glow);Y(x,1.28,z,.127,.07,iron);
      }
      for(const [x,z] of [[-4.5,4.5],[3,6.2],[-5,-2.5],[1.5,-1]]){
        Y(x,.83,z,.84,.086,oak);
        for(const d of [-1,1]){
          const u=x+1.12*d;
          Y(u,.48,z,.35,.09,'#19514b');B(u+d*.29,.83,z,.09,.62,.53,oak);B(u+d*.235,.87,z,.03,.41,.43,'#225752');
          for(const a of [-1,1])for(const b of [-1,1])B(u+a*.22,.24,z+b*.22,.071,.48,.071,oak);
          Y(x+d*.46,1,z,.11,.24,cream);Y(x+d*.46,1.125,z,.09,.01,iron);
        }
      }
      for(const x of [-8,5.88])plant(x,0,-9,1.47,'#f7b330');
      pool(-11,.03,-1,5.2,16);pool(6.6,.038,-5.5,6,4,true);
      for(const s of [-1,1])for(let j=0;j<5;j++)B(7.1,.23+j*.44,-5.5+s*1.15,.36,.41,.64,j%2?'#bd8662':'#d6aa88');
      if(q){
        // One additive light cookie for all four fanlights.
        const map=P.tex(256,512,g=>{
          const grad=g.createLinearGradient(0,0,256,0);grad.addColorStop(0,'#ffeaaa00');grad.addColorStop(.34,'#ffeaaa88');grad.addColorStop(1,'#ffeaaa00');g.fillStyle=grad;
          g.transform(1,.14,0,1,0,0);
          for(let j=0;j<4;j++)for(let a=0;a<4;a++)for(let b=0;b<4;b++)g.fillRect(b*64,j*118+a*24,57,21);
        });
        P.sunPatch=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
        P.plane(R,10,19.8,P.sunPatch,-6,.043,-.2);
      }
      /* floor: warm planks; a lawn outside the walls so no sky shows */
      P.plane(R,RW,RD2,tile('oak',5,4),0,.01,0);
      {const m=new THREE.Mesh(new THREE.PlaneGeometry(90,90),L('#6a8a4a'));m.rotation.x=-Math.PI/2;m.position.y=-.03;m.receiveShadow=true;R.add(m);}
      /* walls: red brick, two storeys at the back and sides, low at the front (cut-away) with the doorway */
      const brick=tile('brick',5,1.3);
      const H2=7.2;P.bx(R,RW,H2,.5,brick,0,H2/2,Z1);P.bx(R,.5,H2,RD2,brick,X1,H2/2,0);P.bx(R,.5,H2,RD2,brick,X2,H2/2,0);
      P.bx(R,RW/2-1.8,.8,.5,brick,-(RW/4+.9),.4,Z2);P.bx(R,RW/2-1.8,.8,.5,brick,RW/4+.9,.4,Z2);
      /* the doorway: two low cream posts only (the camera looks in over the front wall) and a door mat */
      [-1,1].forEach(s=>{P.bx(R,.4,1.1,.6,'#e9dcc0',s*1.8,.55,Z2);});P.bx(R,2.6,.02,1.2,'#7a3a2a',0,.02,Z2-1.1);
      P.bx(R,RW,.3,.6,'#e9dcc0',0,H2,Z1);P.bx(R,.6,.3,RD2,'#e9dcc0',X1,H2,0);P.bx(R,.6,.3,RD2,'#e9dcc0',X2,H2,0);
      /* the long bar on the west side: counter with a brass rail, taps, stools, shelves of bottles, the pub's chalk sign */
      {const bz1=-6.5,bz2=4.5,bx=-11;P.bx(R,1,1.1,bz2-bz1,'#7a4a28',bx,.55,(bz1+bz2)/2);P.bx(R,1.3,.1,bz2-bz1+.3,'#5a3418',bx,1.15,(bz1+bz2)/2);P.cy(R,.04,bz2-bz1,'#d8b040',bx+.62,.3,(bz1+bz2)/2).rotation.x=Math.PI/2;
        for(let z=bz1+1.5;z<bz2-1;z+=1.1){P.cy(R,.05,.45,'#d8b040',bx-.2,1.42,z);P.bx(R,.14,.12,.14,'#2f2a26',bx-.2,1.68,z);}
        P.solid(bx-.7,bz1-.2,bx+.7,bz2+.2);for(let z=bz1+1;z<bz2;z+=1.6)deco(R,'stool',bx+1.3,z,0,'#2f6a5a');
        P.bx(R,.5,3.2,bz2-bz1+1,'#6a3e22',X1+.5,1.6,(bz1+bz2)/2);const bcol=['#3a6a3a','#8a3a2a','#c8a040','#2a4a6a','#e8e0c8','#5a2a4a'];
        for(let sh=0;sh<3;sh++){P.bx(R,.6,.06,bz2-bz1+.8,'#5a3418',X1+.7,.9+sh*.9,(bz1+bz2)/2);for(let z=bz1;z<bz2;z+=.34)P.cy(R,.07,.32+((z*7|0)%3)*.06,bcol[((z*13|0)+sh+120)%6],X1+.72,1.1+sh*.9,z);}
        P.solid(X1,bz1-.5,X1+1,bz2+.5);
        sign(R,3,1.3,(x,w,h)=>{x.fillStyle='#5a3a22';x.fillRect(0,0,w,h);x.fillStyle='#2a3a32';x.fillRect(12,12,w-24,h-24);x.fillStyle='#f4ecd8';x.textAlign='center';x.font='italic 56px Georgia';x.fillText('Quokka Cafe’s',w/2,h*.43,w-36);x.font='bold 48px Georgia';x.fillText('Adventurer Pub',w/2,h*.78,w-36);},X1+1.31,2.18,(bz1+bz2)/2,Math.PI/2);
        deco(R,'flags',-9,-1,Math.PI/2);deco(R,'lights',-6,0,Math.PI/2);}
      /* tables in the hall */
      [[-4.5,4.5],[3,6.2],[-5,-2.5],[1.5,-1]].forEach(([x,z],i)=>{deco(R,'bistro',x,z,i*.7,'#6a3e22');P.solid(x-.6,z-.6,x+.6,z+.6);});
      /* the fireplace on the wall under the mezzanine, armchairs and a rug */
      {const fx=MEZ.x1-.3,fz=-5.5;P.bx(R,1,2.6,3.2,'#a09484',fx,1.3,fz);P.bx(R,.7,1.2,1.6,'#2a1a12',fx-.35,.65,fz);P.bx(R,1.3,.2,3.6,'#7a5a3a',fx-.1,2.7,fz);
        const fm=new THREE.MeshBasicMaterial({color:0xffa040,transparent:true,opacity:.9});P.FIRE=[];for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.22-i*.04,.7-i*.12,6),fm.clone());c.position.set(fx-.78,.49,fz-.35+i*.35);R.add(c);P.FIRE.push(c);}
        try{const pl=new THREE.PointLight(0xff9a50,.35,9,2);pl.position.set(fx-1.4,1.2,fz);R.add(pl);P.FIREL=pl;}catch(e){}
        P.solid(fx-.6,fz-1.7,fx+.6,fz+1.7);deco(R,'rug',fx-2.6,fz,Math.PI/2,'#8a3a3a');deco(R,'armchair',fx-3.4,fz-1.6,Math.PI*.7,'#2f6a5a');deco(R,'armchair',fx-3.4,fz+1.6,Math.PI*.3,'#2f6a5a');
        P.solid(fx-4,fz-2.2,fx-2.8,fz-1);P.solid(fx-4,fz+1,fx-2.8,fz+2.2);}
      /* the mezzanine: deck at y 3 over the east side, white lace railing, two guest rooms; stairs up from the hall */
      P.deck(MEZ.x1,MEZ.z1,MEZ.x2,MEZ.z2,MEZ.y);{const fl=P.plane(R,MEZ.x2-MEZ.x1,MEZ.z2-MEZ.z1,tile('oak',1.2,3),(MEZ.x1+MEZ.x2)/2,MEZ.y+.01,(MEZ.z1+MEZ.z2)/2);
        P.bx(R,MEZ.x2-MEZ.x1,.3,MEZ.z2-MEZ.z1,'#6a3e22',(MEZ.x1+MEZ.x2)/2,MEZ.y-.15,(MEZ.z1+MEZ.z2)/2);P.bx(R,.3,MEZ.y-.3,MEZ.z2-MEZ.z1,tile('brick',2.5,.57),MEZ.x1+.15,(MEZ.y-.3)/2,(MEZ.z1+MEZ.z2)/2);P.bx(R,MEZ.x2-MEZ.x1,MEZ.y-.3,.3,tile('brick',1.15,.57),(MEZ.x1+MEZ.x2)/2,(MEZ.y-.3)/2,MEZ.z2-.15);
        const lace=new THREE.MeshLambertMaterial({color:0xf4efe2});const rail=(x1,z1,x2,z2)=>{const L2=Math.hypot(x2-x1,z2-z1),n=Math.max(2,Math.round(L2/.32)),ang=Math.atan2(z2-z1,x2-x1);const b=P.bx(R,L2,.08,.1,lace,(x1+x2)/2,MEZ.y+1,(z1+z2)/2,-ang);
          for(let i=0;i<=n;i++){const t=i/n;const p=new THREE.Mesh(new THREE.BoxGeometry(.05,.95,.05),lace);p.position.set(x1+(x2-x1)*t,MEZ.y+.5,z1+(z2-z1)*t);R.add(p);}};
        rail(MEZ.x1+.05,MEZ.z1,MEZ.x1+.05,MEZ.z2);rail(MEZ.x1,MEZ.z2-.05,ST.x1,MEZ.z2-.05);rail(ST.x2,MEZ.z2-.05,MEZ.x2,MEZ.z2-.05);
        [-9.5,-4,1.5].forEach(z=>P.cy(R,.12,MEZ.y,'#f4efe2',MEZ.x1+.25,MEZ.y/2,z));
        /* rooms: a partition, two beds, chests, lamps, a framed ship, the rest sign */
        P.bx(R,MEZ.x2-MEZ.x1-2.2,2.4,.14,'#e9dcc0',(MEZ.x2+MEZ.x1+2.2)/2,MEZ.y+1.2,-4.5);P.solid(MEZ.x1+2.2,-4.6,MEZ.x2,-4.4);
        FERN.BEDS.forEach(({x,z})=>{const c='#2f7a7a';deco(R,'ttbed',x-PX,z,-Math.PI/2,c,MEZ.y);deco(R,'ttchest',11.3,z,-Math.PI/2,'#8a5a32',MEZ.y);deco(R,'flamp',14,z-1.7,0,null,MEZ.y);P.solid(12,z-1.2,15,z+1.2);});
        sign(R,2.6,1.2,(x,w,h)=>{x.fillStyle='#e8d6a8';x.fillRect(0,0,w,h);x.strokeStyle='#8a5a32';x.lineWidth=10;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#3a2414';x.textAlign='center';x.font='bold 52px Georgia';x.fillText('Rest · 20 coins',w/2,h*.45,w-30);x.font='38px Georgia';x.fillText('Full HP + Stamina ♥',w/2,h*.8,w-30);},X2-.62,MEZ.y+3,-3.72,-Math.PI/2);}
      /* the staircase: real steps (each its own deck height), cream balusters, brass newel caps */
      for(let i=0;i<NST;i++){const z2=ST.z2-i*(ST.z2-ST.z1)/NST,z1=z2-(ST.z2-ST.z1)/NST,y=(i+1)*MEZ.y/NST;P.deck(ST.x1,z1,ST.x2,z2,y);P.bx(R,ST.x2-ST.x1,y,z2-z1,'#8a5430',(ST.x1+ST.x2)/2,y/2,(z1+z2)/2);P.bx(R,ST.x2-ST.x1+.06,.05,z2-z1+.04,'#a86a3a',(ST.x1+ST.x2)/2,y+.02,(z1+z2)/2);}
      [ST.x1-.1,ST.x2+.1].forEach(x=>{for(let i=0;i<=NST;i++){const z=ST.z2-i*(ST.z2-ST.z1)/NST,y=i*MEZ.y/NST;const p=new THREE.Mesh(new THREE.BoxGeometry(.06,.9,.06),L('#f4efe2'));p.position.set(x,y+.45,z);R.add(p);}
        const ang=Math.atan2(MEZ.y,ST.z2-ST.z1),len=Math.hypot(MEZ.y,ST.z2-ST.z1);const hr=P.bx(R,.1,.1,len,'#7a4a28',x,MEZ.y/2+.92,(ST.z1+ST.z2)/2);hr.rotation.x=ang;
        P.cy(R,.1,1.1,'#7a4a28',x,.55,ST.z2+.1);const k=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),L('#d8b040'));k.position.set(x,1.18,ST.z2+.1);R.add(k);});
      /* the back wall: Paul's four Kip job portraits in gold frames, a name plaque each; the adventure board beside them */
      {P.JOBP=[];JOBS.forEach(([k,n],i)=>{const x=-12.2+i*3.4,y=2.75,z=Z1+.3;P.bx(R,1.82,2.82,.1,'#c8a040',x,y,z);P.bx(R,1.62,2.62,.12,'#7a5418',x,y,z+.01);
          const t=portrait(k);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,2.5),new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide}));m.position.set(x,y,z+.08);R.add(m);
          const lmp=P.bx(R,.5,.08,.24,'#d8b040',x,y+1.55,z+.2);const lg=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0xffe4a0}));lg.position.set(x,y+1.5,z+.32);R.add(lg);
          P.JOBP.push({k,n,x,z});});
        const bx=3.4;P.bx(R,3,2.1,.16,'#6a4228',bx,2.4,Z1+.3);sign(R,2.7,1.8,(x,w,h)=>{x.fillStyle='#8a5e36';x.fillRect(0,0,w,h);for(let i=0;i<7;i++){const a=20+(i%4)*84,b=20+(i>>2)*108;x.fillStyle=i%2?'#f2e2b6':'#f6ecd2';x.fillRect(a,b,70,90);x.fillStyle='#8a6a4a';for(let j=0;j<5;j++)x.fillRect(a+8,b+16+j*13,50-(j%2)*14,3);x.fillStyle='#c83a2a';x.beginPath();x.arc(a+35,b+6,5,0,6.3);x.fill();}
          x.fillStyle='#e8d8b0';x.fillRect(w-110,h-120,90,100);x.strokeStyle='#a0522d';x.lineWidth=4;x.beginPath();x.moveTo(w-100,h-100);x.lineTo(w-40,h-40);x.moveTo(w-40,h-100);x.lineTo(w-100,h-40);x.stroke();},bx,2.4,Z1+.42);
        sign(R,1.2,.9,(x,w,h)=>{x.fillStyle='#c8a040';x.beginPath();x.moveTo(w/2,4);x.lineTo(w-8,h*.3);x.lineTo(w-8,h*.7);x.lineTo(w/2,h-4);x.lineTo(8,h*.7);x.lineTo(8,h*.3);x.fill();x.strokeStyle='#5a3418';x.lineWidth=8;x.beginPath();x.moveTo(30,20);x.lineTo(w-30,h-20);x.moveTo(w-30,20);x.lineTo(30,h-20);x.stroke();},bx,3.9,Z1+.44);
        P.solid(X1,Z1,MEZ.x1,Z1+.9);}
      /* plants, a ship model, a ship's wheel on the west wall */
      /* apothecary corner (Paul, 20 Dec 2026: 'เพิ่ม npc ขายยาต่อสู้ในผับ'): Juniper's counter and a shelf of tonic bottles, south of the bar */
      {const cx=-10.2,cz=7.1;P.bx(R,.9,1.05,2.2,'#6a4a2e',cx,.52,cz);P.bx(R,1.15,.08,2.45,'#4a2e18',cx,1.08,cz);
        const tc=['#d8453a','#3a8ad8','#d8453a','#3a8ad8','#6ab04a'];for(let i=0;i<5;i++){P.cy(R,.07,.26,tc[i],cx+.1,1.25,cz-.8+i*.4);P.cy(R,.03,.08,'#e8dcc0',cx+.1,1.42,cz-.8+i*.4);}
        P.bx(R,.4,2.6,2.6,'#5a3a22',X1+.25,1.3,cz);for(let sh=0;sh<3;sh++){P.bx(R,.5,.06,2.5,'#4a2e18',X1+.45,.7+sh*.75,cz);for(let i=0;i<6;i++)P.cy(R,.08,.24+(i%2)*.06,tc[(i+sh)%5],X1+.45,.88+sh*.75,cz-1+i*.4);}
        sign(R,1.6,.55,(x,w,h)=>{x.fillStyle='#2a3a32';x.fillRect(0,0,w,h);x.strokeStyle='#d8b040';x.lineWidth=6;x.strokeRect(6,6,w-12,h-12);x.fillStyle='#f4ecd8';x.textAlign='center';x.font='bold 54px Georgia';x.fillText('TONICS',w/2,h*.68,w-30);},X1+.42,2.95,cz);
        P.solid(cx-.55,cz-1.25,cx+.55,cz+1.25);P.solid(X1,cz-1.4,X1+.75,cz+1.4);}
      deco(R,'palm',-13.6,9.6,0);deco(R,'palm',6.6,9.6,0);deco(R,'planter',-13.6,-9.8,0);deco(R,'bookcase',6.2,-10.2,0,'#6a3e22');P.solid(5.2,-10.8,7.2,-9.6);
      {const wh=new THREE.Mesh(new THREE.TorusGeometry(.6,.06,6,16),L('#7a4a28'));wh.position.set(X1+.35,3.9,8);wh.rotation.y=Math.PI/2;R.add(wh);for(let i=0;i<8;i++){const sp=P.bx(R,.05,1.5,.05,'#7a4a28',X1+.35,3.9,8);sp.rotation.x=i*Math.PI/8;}}
      batch();
      // The furniture is static. The guests are added afterwards.
      for(const child of R.children)if(child.isGroup)packHotel(child);
      lampGlow(R,P);addModel(R,'grand-hall');
      /* warm lights */try{[[-6,4.6,2],[2,4.6,-3],[11.5,5.6,-4]].forEach(([x,y,z])=>{const l=new THREE.PointLight(0xffc488,.3,16,2);l.position.set(x,y,z);R.add(l);});}catch(e){}
      R.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});
      /* people: Barkeep Moss (quokka) behind the bar, adventurers round the tables */
      try{P.npc(R,'dad',{name:'Moss',fur:'#9a7a58',hat:null,prop:'cup',cloth:{shirt:'#f2ead6',pat:'plain',trim:'#2f6a5a',apron:'#2f6a5a',pants:'#4a3a2a'},acc:{scarf:'#2f6a5a'}},-12.4,-1,Math.PI/2);}catch(e){}
      /* Mara is gone (Paul, 19 Dec 2026): Barkeep Moss gives the Adventurer quest */
      try{P.npc(R,'hoot',{name:'Juniper',prop:null,hat:{k:'bandana',c:'#3f6b4a',b:'#e8d8a8'},cloth:{shirt:'#3f6b4a',trim:'#e8d8a8',apron:'#e8d8a8',pants:'#4a3a2a'},acc:{scarf:'#c8553d'}},-11.05,7.1,Math.PI/2);}catch(e){}
      /* Flint the numbat, gear trader (contract section 10; Paul, 20 Dec 2026 'ทำทั้ง 1,2,3 เลย'): possum body recoloured, leather apron, goggles band.
         Counter with a small weapon rack by the right palm, front of the hall; buys battle gear (window.__GEAR.shop). Shown only while gear is open to this account. */
      try{if(window.__GEAR&&__GEAR.on){const fx=6.5,fz=7.1;P.bx(R,2.2,1,.7,'#6a4a2e',fx,.5,fz);P.bx(R,2.4,.08,.86,'#4a2e18',fx,1.04,fz);
        const rk=P.bx(R,1.6,.08,.08,'#5a3a22',fx+.1,1.9,fz-1.35);[-.5,0,.5].forEach((d,i)=>{P.bx(R,.07,1.1,.04,['#c8c8c8','#d8b040','#b0b0b8'][i],fx+.1+d,1.55,fz-1.3);});
        P.bx(R,.1,2.1,.1,'#5a3a22',fx-.75,1.05,fz-1.38);P.bx(R,.1,2.1,.1,'#5a3a22',fx+.95,1.05,fz-1.38);
        P.solid(fx-1.15,fz-.4,fx+1.15,fz+.4);P.solid(fx-.9,fz-1.5,fx+1.1,fz-1.2);
        P.npc(R,'remy',{name:'Flint',fur:'#b0623e',hat:{k:'bandana',c:'#3a2a1c',b:'#d8b040'},prop:null,cloth:{shirt:'#efe2c4',pat:'plain',trim:'#6a4024',apron:'#6a4024',pants:'#3a2a1c'},acc:{scarf:'#d8b040'}},fx-1.75,fz+.55,.35);}}catch(e){}/* beside the counter, in front, so the palm and the counter never hide him */
      pubGuests(R,P,q);},
    tick:(dt,t,P)=>{try{gulls.forEach(g=>{g.m.visible=false;});}catch(e){}(P.FIRE||[]).forEach((c,i)=>{c.scale.y=.85+Math.sin(t*9+i*2)*.15+Math.sin(t*23+i)*.06;c.material.color.setHSL(.07+Math.sin(t*5+i)*.015,1,.55);});if(P.FIREL)P.FIREL.intensity=.32+Math.sin(t*11)*.05;
      if(P.WIN){const n=nt();updateGlow(P,n,true);if(P.sunPatch)P.sunPatch.opacity=.59*(1-n);P.WIN.color.setRGB(.81+n*.18-.6*n,.91-.2*n,.94-.55*n);}},
    targets:(TT,P)=>{TT.push({x:PX-9.6,z:-1,r:1.8,label:'🍺 Bar · food & drink',act:bar});
      TT.push({x:PX-9.6,z:2.6,r:1.4,label:'💬 Talk to Moss',act:moss});
      TT.push({x:PX-8.9,z:7.1,r:1.5,label:'🧪 Juniper · battle tonics',act:tonics});
      try{if(window.__GEAR&&__GEAR.on&&__GEAR.ready&&__GEAR.ready())TT.push({x:PX+4.9,z:8.5,r:1.6,label:'⚒️ Flint · sell gear',act:()=>__GEAR.shop()});}catch(e){}
      TT.push({x:PX+3.4,z:Z1+1.6,r:1.6,label:'📜 Adventure board',act:()=>FERN.board()});
      (P.JOBP||[]).forEach((j,i)=>TT.push({x:PX+j.x,z:Z1+1.6,r:1.3,label:'🖼 '+j.n+' · Kip’s job',act:()=>job(i)}));
      TT.push({x:PX+12,z:-3.4,r:2,label:'🛏️ Rest upstairs · 20 coins',act:rest});
      TT.push({x:PX+MEZ.x1-2.2,z:-5.5,r:1.6,label:'🔥 Warm up by the fire',act:()=>say1('Kip',nt()>.5?'The fire crackles, the rain taps the big windows, someone at the bar is telling a tall tale about a giant echidna.':'Even in summer they keep a little fire going. It smells like gum leaves and toast.')});}});
  // No payment or time skip on defeat. Wake on the clear side of the chest.
  FERN.wakeAtPub=function(index=0){
    const b=FERN.BEDS[index]||FERN.BEDS[0];
    tripEnsure('fernpub');player.bike=false;player.lying=false;
    player.x=b.wakeX;player.z=b.z;player.mesh.position.set(player.x,b.y,b.z);
    updateCamera(0,true);
  };
  FERN.P=P;P.K.door=[PX,Z2-.4];
  reg({id:'fernpub',zone:'fernpub',kind:'submap',parent:'fern',name:{en:'Fern Falls · Adventurer Pub',th:'ผับนักผจญภัย'},safe:true});
  EDGES.door('fern',[CX+DOOR[0],DOOR[1]],'fernpub',{in:'🍺 Enter the Adventurer Pub',out:'🚪 Back out to Fern Falls'});
  /* pub menus and talk */
  const MENU=[['🥧 Meat pie',6,18],['🍞 Damper and golden syrup',5,14],['🫚 Ginger beer',4,10],['🍰 Lamington',5,12],['🐟 Fish and chips',14,34],['🍖 Adventurer’s roast',20,46]];
  function bar(){if(!running||overlay)return;const opts=MENU.map((m,i)=>({id:'fp'+i,name:m[0],note:'+'+m[2]+' stamina',lock:null,fare:m[1],btn:'Buy',ride:()=>{try{eat(m[2],m[0].replace(/^\S+ /,''));}catch(e){S.stamina=Math.min(100,(S.stamina||0)+m[2]);}try{save();}catch(e){}}}));
    openTravel('🍺 Adventurer Pub · bar','Moss cooks it hot · coins only',opts,'Eat before the trail, eat after it');opts.forEach(o=>{const el=document.getElementById('go-'+o.id);if(el)el.textContent='Buy · '+o.fare+'c';});}
  /* Juniper the apothecary sells battle tonics for coins. They go into the battle save (S.fernRun.tonics), through the live battle session when
     one is open (__BREWTONIC in scene.js, else its next save would overwrite them). Prices are a proposal (Paul to confirm). */
  const TONICS=[['health','❤️ Health Tonic','Restores 40 HP or 30% of max HP in a fight',15],['stamina','⚡ Stamina Tonic','Restores up to 35 stamina in a fight',12]];
  FERN.TONICS=TONICS;
  const tonicHave=k=>{try{const t=S.fernRun&&S.fernRun.tonics;return t&&Number.isFinite(t[k])?t[k]:2;}catch(e){return 0;}};
  function buyTonic(k){const t=TONICS.find(x=>x[0]===k);if(!t)return false;if((S.coins||0)<t[3]){toast('Not enough coins',1.6);return false;}
    S.coins-=t[3];let ok=false;try{ok=!!(window.__BREWTONIC&&window.__BREWTONIC(k,1));}catch(e){ok=false;}
    if(!ok){S.fernRun=S.fernRun||{lv:1,xp:0,bag:[0,0,0,0],campaign:{}};S.fernRun.tonics=S.fernRun.tonics||{health:2,stamina:2};S.fernRun.tonics[k]=(S.fernRun.tonics[k]||0)+1;}
    try{save();}catch(e){}toast(t[1]+' +1 · you have '+tonicHave(k),1.8);return true;}
  FERN.buyTonic=buyTonic;
  function tonics(){if(!running||overlay)return;
    let allowed=false;try{allowed=brewAllowed();}catch(e){}
    S.fern=S.fern||{};
    if(!allowed){say1('Juniper','Tonics are for guild adventurers, love. Come back once Moss has signed you up.');return;}
    if(!S.fern.juniper){S.fern.juniper=1;try{save();}catch(e){}say([{who:'Juniper',text:'Ah, a new face! I’m Juniper. Red bottles mend scrapes, blue ones put the spring back in your step.'},
      {who:'Juniper',text:'Put them on your hotbar before a hunt. You’ll thank me when a boss starts throwing circles about.'},
      {who:'Juniper',text:'And if your paws are busy dodging, you’ll drink one by yourself when your health runs low. Set when in the Battle Journal, under Auto Combat.'}]);return;}
    const opts=TONICS.map(([k,n,note,c])=>({id:'tn'+k,name:n,note:note+' · you have '+tonicHave(k),lock:null,fare:c,btn:'Buy',ride:()=>{if(buyTonic(k))setTimeout(()=>{if(!overlay)tonics();},60);}}));
    openTravel('🧪 Juniper’s tonics','Coins only · tonics go to your battle bag and hotbar',opts,'Buy one at a time');
    opts.forEach(o=>{const el=document.getElementById('go-'+o.id);if(el)el.textContent='Buy · '+o.fare+'c';});}
  function moss(){if(brewAllowed()&&BW01.stage()>=3&&BW01.stage()<9)return BW01.log();S.fern=S.fern||{};if(!S.fern.moss){S.fern.moss=1;save();say([{who:'Moss',text:'G’day, Kip! Welcome to the Adventurer Pub. Brick Town miners on one side, Timber Town carpenters on the other, and every adventurer in between.'},
      {who:'Moss',text:'Rooms are upstairs, twenty coins for a full night’s rest. The board by the stairs has the jobs, and those four portraits? Those are the four paths an adventurer can take.'},
      {who:'Kip',text:'They all look a lot like me.'},{who:'Moss',text:'Funny, that. Must be a quokka thing.'}]);return;}
    const L2=['No monsters in here, mate. Fern Falls is safe ground. Leave your worries at the door with your boots.','The trails up past the falls are getting busy. Rest up before you go.','Tide Mage tip: never cast a wave near the bar. Ask me how I know.'];say1('Moss',L2[RD()%L2.length]);}
  function board(){if(brewAllowed())return BW01.log();try{if(window.__COMBAT&&__COMBAT.board){__COMBAT.board();return;}}catch(e){}
    say([{who:'Adventure board',text:'MONSTER HUNTS · coming soon. Trails out of Brick Town and Timber Town are being scouted.'},{who:'Kip',text:'Fern Falls is the meeting point, then. I’d better learn a job first.'}]);}
  function job(i){const j=JOBS[i];if(j[0]==='brewmaster'&&brewAllowed())return BW01.log();say([{who:j[1],text:j[2]},{who:'Moss',text:'You’ll pick your path when the adventurer guild opens. Until then, have a good long look.'}]);}
  function rest(){if((S.coins||0)<20){toast('Rest costs 20 coins',1.8);return;}S.coins-=20;transit=true;fadeTarget=.95;toast('🛏️ Resting upstairs…',2);
    setTimeout(()=>{try{S.stamina=typeof STAM_MAX!=='undefined'?STAM_MAX:100;S.time+=120;if(S.fernRun)delete S.fernRun.health;}catch(e){}try{window.__COMBAT&&__COMBAT.healFull&&__COMBAT.healFull();}catch(e){}try{save();}catch(e){}fadeTarget=0;transit=false;
      say1('Kip','Clean sheets, a soft pillow and the sound of the falls. Full of beans again!');},1600);}
  /* the sky gulls that circle Kip stay outside the pub */
  setInterval(()=>{try{const inside=zoneOf(player.x)==='fernpub';gulls.forEach(g=>{if(inside){if(g.m.__fh===undefined)g.m.__fh=g.m.visible;g.m.visible=false;}else if(g.m.__fh!==undefined){g.m.visible=g.m.__fh;g.m.__fh=undefined;}});}catch(e){}},150);
  /* travel from the world map (free once Kip has walked in; GMs always) */
  FERN.canTravel=()=>{try{return FERN.on&&!!AUTH.s;}catch(e){return false;}};
  FERN.travel=()=>{if(!FERN.canTravel()||transit)return;
    if(hasDetail())model('verandah');
    const cold=!TRIPS.fern.built&&window.__SCENES?.on;
    if(cold)setTimeout(()=>{if(transit&&!TRIPS.fern.built)__SCENES.show('fern',12000,false,'art/scenes/serpentine.webp','Fern Falls');},320);
    transit=true;fadeTarget=.95;setTimeout(()=>{try{tripEnsure('fern');const a=TRIPS.fern.K.arrive;player.bike=false;player.carry=null;player.lying=false;player.x=a[0];player.z=a[1];try{player.mesh.position.set(a[0],groundY(a[0],a[1]),a[1]);}catch(e){}
      S.time+=30;updateCamera(0,true);try{hideOverlays();}catch(e){}S.seenZ=S.seenZ||{};S.seenZ.fern=1;try{save();}catch(e){}try{cold&&requestAnimationFrame(()=>requestAnimationFrame(()=>__SCENES.hide()));}catch(e){}}catch(e){console.warn('fern travel',e);}fadeTarget=0;transit=false;toast('🍺 Fern Falls',2);},800);};
  FERN.bar=bar;FERN.rest=rest;FERN.board=board;FERN.job=job;
  /* Postie Ken: a post box in Fern Falls, and the trip here is free once Kip has walked in */
  try{if(window.__POSTIE&&!__POSTIE.TOWNS.includes('fern'))__POSTIE.TOWNS.push('fern');}catch(e){}
  console.log('Fern Falls lab on');
  const drop=location.search.match(/[?&](fernpub|fern)(?:&|$)/);
  if(drop){
    const id=drop[1];
    const enter=()=>{
      if(!AUTH.s)return;
      if(!running||transit||overlay||!IBMAP.done){setTimeout(enter,500);return;}
      const a=TRIPS[id].K.arrive;
      EDGES.hop(a[0],a[1],'Fern Falls',id);
    };
    setTimeout(enter,500);
  }
  }catch(e){FERN.on=false;console.error('fern falls',e);}
};
