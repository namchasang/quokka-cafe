// ---------- Quokka Farm: the garden as its own sub-map (Look Lab ?farm; Paul, 12 Dec 2026) ----------
// 'อยากเพิ่ม sub map ใน rottnest map เป็นแปลงผักที่สามารถปลูกพืชได้ วิธีเข้าคือเดินไปที่ hut ที่มีแปลงผักใน map แล้วกดเข้า จากนั้นก็จะเข้ามา
//  sub map เป็นมุมกล้องนี้เลย ผู้เล่นจะได้ปลูกไปพร้อมกับชมวิวที่สวยงามข้างหลัง' (with a painting: raised beds on a hilltop, a farm shed and
//  water tank on the left, a fence, bench and lamp at the back, and the bay with a lighthouse headland behind).
// Kip's garden moves into its own map (zone 'farm', x 2580-2720): 20 raised wooden beds (the same S.plots by index, so saves keep every
// crop), a farm shed, green water tank, wheelbarrow, tomato trellis, fence, bench and lamp, and a 'QUOKKA FARM' sign, on a flat hilltop.
// Behind it the ground runs down to a white beach and the real Water Sea Engine bay, with a headland across the water carrying a lighthouse.
// The ground, trees, sea life and bay are one IslandMap doc (Terrain, Foliage + Tree Engine, Life, Water Sea Engine like Rottnest).
// The camera in the farm looks over the beds to the sea (lower and further back than the island's 45 degrees).
// On Rottnest the old garden becomes the farm gate: a small garden hut with three planted beds at the garden's place
// ('🌱 Enter Quokka Farm'); arrows and Take me there that point at a bed lead to the hut while Kip is on the island.
// Look Lab: FARM_LIVE=false, ?farm drops Kip in the farm, ?farmhut keeps him on the island (hut only). window.__FARM.
var FARM_LIVE=false;
const FARM={on:(FARM_LIVE||/[?&#]farm(hut)?\b/.test(location.search+location.hash))&&typeof TRIPS!=='undefined'&&typeof TRIP_ON!=='undefined'&&TRIP_ON,drop:/[?&#]farm\b/.test(location.search+location.hash),CX:2650,CZ:0};
window.__FARM=FARM;
if(FARM.on)(()=>{try{
  const k='farm',CX=FARM.CX,CZ=FARM.CZ,T=TRIPS[k]={x1:CX-70,x2:CX+70,z1:-70,z2:70,tour:null,name:'Quokka Farm',title:'Quokka Farm',bg:'#8fbf6a'};
  const G=new THREE.Group();G.name='trip_'+k;G.visible=false;scene.add(G);T.G=G;
  const ARR=[CX,CZ+8.4];
  const K={id:k,x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2,walk:()=>false,h:()=>0,arrive:ARR,van:ARR,targets:null,tick:null,
    zone:{rects:[[T.x1,T.z1,T.x2,T.z2,T.bg]],labels:[[T.title,CX,CZ+2,1]]}};T.K=K;T.built=false;
  ZONE_DEF[k]={B:{x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2},title:T.title,eb:'Kip’s garden on the hill',bg:T.bg,rects:K.zone.rects,labels:K.zone.labels};SAFE_SPOTS[k]=[K.arrive];TOWN_NAME[k]=T.title;
  /* ---- the farm layout (farm-local units; the yard is flat at y 0) ---- */
  const COLS=5,ROWS=4,SX=2.7,SZ=2.55,BX0=1.2,BZ0=1.4;/* beds grid centre */
  const BED=[];for(let i=0;i<COLS*ROWS;i++){const c=i%COLS,r=(i/COLS)|0;BED.push([BX0+(c-(COLS-1)/2)*SX,BZ0+(r-(ROWS-1)/2)*SZ]);}
  const SHED={x:-9.2,z:-4.6,w:4.4,d:3.2},TANK={x:-5.6,z:-6.2,r:.95},BENCH=[9.2,-6.6],LAMP=[11,-6.4],SIGN=[-9.6,7.4];
  const YARD={x1:-12.2,x2:11.8,z1:-7.6,z2:9.8};
  const solids=[];const box2=(x1,z1,x2,z2)=>solids.push([x1,z1,x2,z2]);
  BED.forEach(([x,z])=>box2(x-.98,z-.72,x+.98,z+.72));box2(SHED.x-SHED.w/2-.1,SHED.z-SHED.d/2-.1,SHED.x+SHED.w/2+.1,SHED.z+SHED.d/2+.1);
  const walkL=(lx,lz)=>{if(lx<YARD.x1||lx>YARD.x2||lz<YARD.z1||lz>YARD.z2)return false;for(const s of solids)if(lx>s[0]&&lx<s[2]&&lz>s[1]&&lz<s[3])return false;
    if(Math.hypot(lx-TANK.x,lz-TANK.z)<TANK.r+.25)return false;if(Math.hypot(lx-BENCH[0],lz-BENCH[1])<.9)return false;return true;};
  K.walk=(x,z)=>walkL(x-CX,z-CZ);
  /* ---- the ground: hilltop yard, a slope down to the beach, the bay, and a headland across it ---- */
  const WL=-3.2,N=121;
  /* the bay (Paul's painting): the yard sits on a hill at the bay's west side; the camera looks across the beds to the north-east, the
     water curves round in front with a white beach, and a headland with the lighthouse closes the bay on the far right */
  const BAY={x:40,z:-40,r:32};
  function hAt(lx,lz){/* doc height: >0 land (2 = the yard level), ~0..0.3 beach sand, <0 sea */
    const d=Math.hypot(lx-BAY.x,(lz-BAY.z)*1.05)-BAY.r;/* <0 inside the bay */
    let h;if(d<-1.5)h=Math.max(-2.6,-(-1.5-d)*.16);else if(d<2.5)h=.06+(d+1.5)*.04;/* wet sand to dry sand */else h=Math.min(2,.22+(d-2.5)*.16);
    /* the headland: a rocky arm from the east shore with the lighthouse hill on its tip */
    const seg=(px,pz,ax,az,bx,bz)=>{const vx=bx-ax,vz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*vx+(pz-az)*vz)/(vx*vx+vz*vz)));return Math.hypot(px-ax-vx*t,pz-az-vz*t);};
    const ha=seg(lx,lz,62,-10,46,-50);if(ha<9)h=Math.max(h,Math.min(1.6,.12+(9-ha)*.22));
    const hl=Math.hypot(lx-46,lz+55);if(hl<10)h=Math.max(h,Math.min(2.6,.2+(10-hl)*.32));
    /* the hilltop: the yard and a margin stay at full height, then a short bank down */
    {const ex=Math.max(0,-12.2-3-lx,lx-11.8-3),ez=Math.max(0,-7.6-3-lz,lz-9.8-3),e=Math.hypot(ex,ez);if(e<7){const hy=2-e/7*1.9;if(hy>h)h=hy;}}
    /* the open sea beyond the map's north-east corner */
    if(lx<20&&lz<-58)h=Math.min(h,-2.4);
    return h;}
  const hm=h=>h>0?WL+(h>=1.99?3.2:h*1.55):WL+h*.8;
  let I=null,SEA=null;
  TRIP_BUILD[k]=function(G,K){
    const gq=String((typeof GFX!=='undefined'&&GFX.level)||'').toLowerCase();
    const h=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)h.push(+hAt(i-60,j-60).toFixed(3));
    const trees=[];const tr=(kind,x,z,s)=>trees.push({k:kind,x,z,s});
    /* the big shade tree by the shed, gums and peppermints round the yard, island pines and tea trees on the headland */
    tr('gum',-15,-5,1.35);tr('pep',-16,4.5,1.0);tr('gum',-6,-12.5,1.1);tr('pep',15.5,9,.8);tr('teatree',-13.2,11,.55);tr('teatree',15,-9.5,.5);tr('pep',4,-13,.7);
    [[-19,-10],[-22,0],[-24,9],[-28,-6],[-20,14],[-32,4],[-12,-18],[-4,-20],[2,-22],[18,12],[24,8]].forEach(([x,z],i)=>tr(i%3?'teatree':'pep',x,z,.6+(i%4)*.12));
    [[52,-36],[55,-28],[58,-18],[42,-52],[50,-58],[54,-44],[60,-8],[40,-48]].forEach(([x,z],i)=>tr(i%2?'islandpine':'teatree',x,z,.55+(i%3)*.15));
    const doc={v:1,ver:1,town:'farm',name:'Quokka Farm',sea:0,calm:true,keepPools:false,h,paths:[[[0,10],[0,16],[-3,24]]].map(p=>({pts:p,w:1.4,k:'path'})),roads:[],props:[],bld:[],culs:[],biz:[],veh:[],rail:[],
      trees,fol:{tuft:.35,flower:.6,bush:.2,tree:0},life:{gull:4,pelican:1,dolphin:1,boat:0,kayak:0,flock:1,butterfly:5}};
    const grp=new THREE.Group();grp.name='farmmap';grp.position.set(CX,0,CZ);G.add(grp);grp.updateMatrixWorld(true);
    try{FARM.I=I=null;I=IslandMap.create({doc,parent:grp,cs:1,bscale:.75,merge:true,weld:false,lifeNear:gq.startsWith('h')?50:34,gammaOut:renderer.outputEncoding!==THREE.sRGBEncoding,heightMap:hm,
      fol:{mix:null,radius:gq.startsWith('l')?16:24,keepOut:(x,z)=>x>YARD.x1-1&&x<YARD.x2+1&&z>YARD.z1-1&&z<YARD.z2+1},lifeScale:gq.startsWith('l')?.15:gq.startsWith('m')?.3:.5,waterLevel:WL,searocks:false});}catch(e){console.error('farm islandmap',e);}
    grp.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh)o.receiveShadow=true;});
    try{const F=I.E&&I.E.fol;if(F&&F.setLayer)['reeds','litter','fallingleaves'].forEach(n=>{try{F.setLayer(n,false);}catch(e){}});const Tr=I.E&&I.E.terr;if(Tr&&Tr.setLayer){try{Tr.setLayer('pebbles',false);}catch(e){}try{Tr.setLayer('detail',true);}catch(e){}}}catch(e){}
    K.h=(x,z)=>{const lx=x-CX,lz=z-CZ;if(lx>YARD.x1-2&&lx<YARD.x2+2&&lz>YARD.z1-2&&lz<YARD.z2+2)return 0;try{return I?I.heightAt(lx,lz):0;}catch(e){return 0;}};
    try{if(typeof WaterSea!=='undefined'&&I){SEA=WaterSea.create({renderer,scene,camera,heightAt:(x,z)=>I.heightAt(x-CX,z-CZ),bounds:{x0:CX-60,z0:CZ-60,w:120,h:120},heightRes:[384,384],ground:null,level:WL,run:.2,wetScale:.3,size:120,meshSize:420});
      SEA.mesh.name='seaFarm';SEA.mesh.visible=false;}}catch(e){console.warn('farm sea',e);}
    buildYard(G);
    /* the lighthouse on the headland (Building Kit) */
    try{const LG=new THREE.Group();G.add(LG);const BK=BuildingKit.create({scene:LG,heightAt:(x,z)=>I?I.heightAt(x-CX,z-CZ):0,gammaOut:renderer.outputEncoding!==THREE.sRGBEncoding});
      BK.build({x:CX+46,z:CZ-56,rot:.4,style:'lighthouse',w:2.2,d:2.2,floors:3});BK.build({x:CX+49.5,z:CZ-53,rot:.4,w:3.4,d:3,floors:1,style:'cottage',wall:'#f8f6f0',roof:'gable',roofColor:'#c8344a'});LG.traverse(o=>{o.__pxSkip=1;});}catch(e){console.warn('farm lighthouse',e);}
    K.tick=(dt)=>{const t=performance.now()/1000,nt=typeof NIGHT!=='undefined'?NIGHT:0;try{I&&I.update(t,camTarget.x-CX,camTarget.z-CZ,{push:[player.x-CX,player.z-CZ],reveal:[player.x-CX,player.z-CZ,2.6],night:nt});}catch(e){}
      try{P&&(P.night=nt,P.update(t));}catch(e){}};
    K.targets=TT=>{for(let i=TT.length-1;i>=0;i--)if(/^Tour van|^Ask the guide/.test(TT[i].label||''))TT.splice(i,1);
      TT.push({x:CX,z:CZ+9.4,r:1.6,label:'🚪 Back to Rottnest',act:()=>FARM.leave()});
      TT.push({x:CX+BENCH[0],z:CZ+BENCH[1]+.9,r:1.3,label:'🪑 Sit and enjoy the view',act:()=>{say([{who:'Kip',text:'The sea, the lighthouse, my own little farm. Not bad for a café quokka.'}]);}});};
    FARM.I=I;FARM.SEA=SEA;console.log('FARM built');};
  /* ---- the yard: beds, shed, tank, fence, bench, lamp, sign ---- */
  let P=null;
  function buildYard(G){const Y=new THREE.Group();Y.position.set(CX,0,CZ);G.add(Y);
    const L=c=>new THREE.MeshLambertMaterial({color:c});const bx=(w,h,d,c,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?L(c):c);m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=m.receiveShadow=true;Y.add(m);return m;};
    const cy=(rt,rb,h,c,x,y,z,seg)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||16),L(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;Y.add(m);return m;};
    /* sandy yard ground and paths between the beds */
    {const m=new THREE.Mesh(new THREE.PlaneGeometry(YARD.x2-YARD.x1+.8,YARD.z2-YARD.z1+.8),L('#e2c48e'));m.rotation.x=-Math.PI/2;m.position.set((YARD.x1+YARD.x2)/2,.015,(YARD.z1+YARD.z2)/2);m.receiveShadow=true;
      m.material.polygonOffset=true;m.material.polygonOffsetFactor=-2;m.material.polygonOffsetUnits=-2;Y.add(m);}
    /* raised beds: four planks and corner posts round each soil patch (the soil and crops are the garden's own, see relocate) */
    const W='#a8743f',W2='#8a5a2e';BED.forEach(([x,z])=>{const w=1.9,d=1.36,hh=.3;bx(w,hh,.12,W,x,hh/2,z-d/2);bx(w,hh,.12,W,x,hh/2,z+d/2);bx(.12,hh,d,W,x-w/2,hh/2,z);bx(.12,hh,d,W,x+w/2,hh/2,z);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>bx(.15,.36,.15,W2,x+a*w/2,.18,z+b*d/2));
      const s=new THREE.Mesh(new THREE.PlaneGeometry(w-.14,d-.14),L('#5a3a22'));s.rotation.x=-Math.PI/2;s.position.set(x,.24,z);s.receiveShadow=true;Y.add(s);});
    /* tomato trellis behind the back-right bed */
    {const [x,z]=BED[COLS-1];[-.8,0,.8].forEach(o=>bx(.07,1.5,.07,W2,x+o,.75,z-1.0));bx(1.75,.06,.06,W2,x,1.48,z-1.0);bx(1.75,.05,.05,W2,x,.95,z-1.0);
      for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),L(i%3?'#d8402e':'#e85a3a'));m.position.set(x-.8+i*.2,.6+((i*37)%7)/10,z-.98);Y.add(m);}
      for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),L(i%2?'#4f8f40':'#3f7a35'));m.position.set(x-.75+i*.25,.5+((i*53)%9)/10,z-1.0);m.scale.set(1,1.2,.5);Y.add(m);}}
    /* the farm shed: timber walls, open double door, tin gable roof, a shelf of pots, a little quokka plaque */
    {const {x,z,w,d}=SHED,hh=2.3;const sw=L('#c8935a');bx(w,hh,.14,sw,x,hh/2,z-d/2);bx(.14,hh,d,sw,x-w/2,hh/2,z);bx(.14,hh,d,sw,x+w/2,hh/2,z);
      bx(1.3,hh,.14,sw,x-w/2+.65,hh/2,z+d/2);bx(1.1,hh,.14,sw,x+w/2-.55,hh/2,z+d/2);bx(w-2.4,.5,.14,sw,x+.1,hh-.25,z+d/2);
      for(let i=0;i<9;i++)bx(.03,hh,.02,'#a87444',x-w/2+.25+i*.5,hh/2,z+d/2+.08);
      const r1=bx(w+.5,.08,d/2+.5,'#9aa3a8',x,hh+.42,z-d/4-.05);r1.rotation.x=.52;const r2=bx(w+.5,.08,d/2+.5,'#8f989d',x,hh+.42,z+d/4+.05);r2.rotation.x=-.52;
      [-1,1].forEach(s=>{const sh=new THREE.Shape();sh.moveTo(-d/2,0);sh.lineTo(d/2,0);sh.lineTo(0,.78);sh.lineTo(-d/2,0);const g=new THREE.Mesh(new THREE.ShapeGeometry(sh),sw);g.material.side=THREE.DoubleSide;g.rotation.y=Math.PI/2;g.position.set(x+s*(w/2-.02),hh,z);Y.add(g);});
      bx(w-.4,.05,d-.4,'#7a5a3a',x,.03,z);bx(1.6,.8,.5,'#9a6a3a',x-.6,.4,z-d/2+.4);/* bench inside */
      const plq=bx(.7,.55,.06,'#e9cf9a',x,hh-.25,z+d/2+.1);
      /* pot shelf on the right wall outside */bx(.4,1.4,1.6,'#a87444',x+w/2+.25,.7,z+.2);[0,1,2].forEach(i=>[0,1].forEach(j=>cy(.11,.08,.18,'#c8603a',x+w/2+.3,.55+j*.5,z-.35+i*.5)));
      bx(.06,1,.06,'#6a6e74',x+w/2+.08,1.3,z+1.2);/* tools on the wall */bx(.06,.9,.06,'#6a6e74',x+w/2+.08,1.25,z+.95);}
    /* green rainwater tank */cy(TANK.r,TANK.r,2.1,'#3f7a66',TANK.x,1.05,TANK.z,22);cy(TANK.r*.25,TANK.r,.22,'#356a58',TANK.x,2.2,TANK.z,22);for(let i=0;i<5;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(TANK.r+.005,.025,5,24),L('#356a58'));r.rotation.x=Math.PI/2;r.position.set(TANK.x,.3+i*.4,TANK.z);Y.add(r);}
    /* wheelbarrow and a crate of carrots by the shed */
    {const x=-6.2,z=-2.4;bx(1,.35,.7,'#3a7ab0',x,.45,z,.5);const w=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.1,14),L('#333'));w.rotation.x=Math.PI/2;w.rotation.z=.5;w.position.set(x+.45,.22,z+.25);Y.add(w);
      bx(.06,.06,1,'#6a6e74',x-.45,.45,z-.25,.5);bx(.7,.4,.5,'#a87444',-11.4,.2,-2.2);for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.06,.3,6),L('#f08a2a'));c.rotation.z=Math.PI/2;c.position.set(-11.6+i*.08,.45,-2.2+((i*13)%5-2)*.06);Y.add(c);}}
    /* rustic fence: back and right sides, with a gap at the front for the way home */
    try{const PG=new THREE.Group();Y.add(PG);P=PropsEngine.create({scene:PG,heightAt:()=>0,gammaOut:renderer.outputEncoding!==THREE.sRGBEncoding});
      try{P.add('fence',0,0,{lines:[[-12.6,-7.9],[12.4,-7.9],[12.4,10.2],[1.8,10.2]]});}catch(e){}try{P.add('fence',0,0,{lines:[[-1.8,10.2],[-12.6,10.2]]});}catch(e){}
      try{P.add('bench',BENCH[0],BENCH[1],{rot:0});}catch(e){}try{P.add('lamp',LAMP[0],LAMP[1]);}catch(e){}try{P.add('sign',SIGN[0],SIGN[1],{lines:['QUOKKA','FARM'],rot:.3});}catch(e){}
      try{P.add('tap',-4.4,-6.4);}catch(e){}try{P.add('planter',7,-7);}catch(e){}try{P.add('planter',-2,-7.2);}catch(e){}try{P.add('rock',-11.2,8.6,{scale:1.4});}catch(e){}
      PG.traverse(o=>{o.__pxSkip=1;});}catch(e){console.warn('farm props',e);}
    /* a low dry-stone wall behind the back fence, flower borders, the brick patio with an easel, grass edges (the painting) */
    {let r=7;const rn=()=>{r=(r*16807)%2147483647;return r/2147483647;};
      for(let x=-12.8;x<12.6;x+=.55){const w=.5+rn()*.25,h=.45+rn()*.35;const m=bx(w,h,.5,['#c9c2b4','#b8b0a2','#d6d0c4'][(rn()*3)|0],x,h/2,-8.55);m.rotation.y=(rn()-.5)*.2;}
      const FL=['#9a7ad8','#b48ae6','#f2d040','#fff6e8','#f29ab8','#e8763a'],leaf=L('#5f9a45'),leaf2=L('#4a8a3a');
      const clump=(x,z,n)=>{const g=new THREE.Mesh(new THREE.SphereGeometry(.42,8,6),rn()<.5?leaf:leaf2);g.position.set(x,.22,z);g.scale.set(1.2,.6,1);g.castShadow=true;Y.add(g);
        const c=FL[(rn()*FL.length)|0];for(let i=0;i<(n||6);i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.07+rn()*.04,6,4),L(c));f.position.set(x+(rn()-.5)*.8,.38+rn()*.28,z+(rn()-.5)*.6);Y.add(f);}
        if(rn()<.35){for(let i=0;i<4;i++){const sp=new THREE.Mesh(new THREE.ConeGeometry(.05,.55,5),L(FL[i%2]));sp.position.set(x+(rn()-.5)*.6,.5,z+(rn()-.5)*.5);Y.add(sp);}}};
      for(let x=-12.2;x<-2;x+=1.05)clump(x,10.9+rn()*.4,7);for(let x=2.2;x<12;x+=1.1)clump(x,10.9+rn()*.4,7);/* front border */
      for(let z=-6.6;z<10;z+=1.15)clump(-13.1-rn()*.4,z,6);/* left border */for(let z=-2.6;z<10;z+=1.2)clump(12.9+rn()*.3,z,6);/* right border */
      [[-6.4,-4.2],[-7.4,-2.9],[-11.7,-6.7],[-3.6,-7.3],[-12.4,-1.6]].forEach(([x,z])=>clump(x,z,8));/* round the shed */
      /* brick patio, back right */const c=document.createElement('canvas');c.width=c.height=64;const x2=c.getContext('2d');x2.fillStyle='#b8806a';x2.fillRect(0,0,64,64);x2.fillStyle='#c98e74';
      for(let j=0;j<8;j++)for(let i=0;i<4;i++){x2.fillRect(i*16+(j%2)*8+1,j*8+1,14,6);}const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(3,2);
      const pm=new THREE.MeshLambertMaterial({map:tx});pm.polygonOffset=true;pm.polygonOffsetFactor=-3;pm.polygonOffsetUnits=-3;const pt=new THREE.Mesh(new THREE.PlaneGeometry(6.4,4.2),pm);pt.rotation.x=-Math.PI/2;pt.position.set(9,.03,-5.6);pt.receiveShadow=true;Y.add(pt);
      /* the easel with a little painting of the bay */const ex=6.8,ez=-5.2;[[-.25,.1],[.25,.1],[0,-.25]].forEach(([a,b])=>{const l=bx(.05,1.4,.05,'#8a5a2e',ex+a,.68,ez+b);l.rotation.x=b<0?-.2:.12;});
      const pc=document.createElement('canvas');pc.width=64;pc.height=48;const p2=pc.getContext('2d');p2.fillStyle='#9fd4f0';p2.fillRect(0,0,64,24);p2.fillStyle='#2fa8c8';p2.fillRect(0,22,64,12);p2.fillStyle='#f4e6c0';p2.fillRect(0,32,64,6);p2.fillStyle='#5f9a45';p2.fillRect(0,38,64,10);p2.fillStyle='#fff';p2.fillRect(46,8,4,14);p2.fillStyle='#c8344a';p2.fillRect(45,6,6,3);
      const pn=new THREE.Mesh(new THREE.BoxGeometry(.9,.66,.04),[L('#f8f2e2'),L('#f8f2e2'),L('#f8f2e2'),L('#f8f2e2'),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(pc)}),L('#f8f2e2')]);pn.position.set(ex,1.15,ez+.12);pn.rotation.x=-.14;pn.rotation.y=-.5;Y.add(pn);
      /* grass edging round the yard (the sand yard sits in a green lawn) */const gm=L('#7fb85a');gm.polygonOffset=true;gm.polygonOffsetFactor=-1;gm.polygonOffsetUnits=-1;
      [[0,10.75,26,1.3],[-13.2,1.1,1.5,18],[13,3,1.5,15]].forEach(([x,z,w,d])=>{const g=new THREE.Mesh(new THREE.PlaneGeometry(w,d),gm);g.rotation.x=-Math.PI/2;g.position.set(x,.018,z);g.receiveShadow=true;Y.add(g);});}
    Y.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});}
  /* ---- 3D crops in the farm beds: lettuces, carrots, pumpkins, tomatoes, fruit trees from the plot state (the sprites hide here) ---- */
  const C3={};const cm={};const M3=c=>cm[c]||(cm[c]=new THREE.MeshLambertMaterial({color:c}));
  function crop3d(i){const p=PLOTS[i];if(!p)return;const st=S.plots&&S.plots[i];const C=st&&CROPS[st.k];const ready=st&&st.g>=C.days;const stage=!st?-1:ready?2:st.g===0?0:1;const key=st?st.k+stage:'';
    if(p.sprite3dKey===key&&C3[i])return;p.sprite3dKey=key;if(C3[i]){scene.remove(C3[i]);C3[i]=null;}if(!st)return;
    const g=new THREE.Group();g.position.set(p.x,.24,p.z);g.__pxSkip=1;const add=(geo,c,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(geo,M3(c));m.position.set(x,y,z);if(sx)m.scale.set(sx,sy,sz);m.castShadow=true;g.add(m);return m;};
    const SP=new THREE.SphereGeometry(.2,8,6),CN=new THREE.ConeGeometry(.05,.35,5);let r=i*97+3;const rn=()=>{r=(r*16807)%2147483647;return r/2147483647;};
    const cols=3,rows=2,spot=(a,b)=>[(a-(cols-1)/2)*.52+(rn()-.5)*.08,(b-(rows-1)/2)*.5+(rn()-.5)*.08];
    const tree=!!C.tree,col=C.col||'#d8402e';
    if(stage===0){for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){const [x,z]=spot(a,b);add(CN,'#6aa84a',x,.12,z,.8,.6,.8);add(CN,'#7fb85a',x+.06,.1,z,.6,.5,.6).rotation.z=.6;}}
    else if(tree){add(new THREE.CylinderGeometry(.06,.08,.8,6),'#6b4428',0,.4,0);add(SP,'#4f8f40',0,1.0,0,2.6,2.2,2.4);if(stage===2)for(let k=0;k<9;k++)add(new THREE.SphereGeometry(.07,6,4),col,(rn()-.5)*.8,.8+rn()*.5,(rn()-.5)*.7+.2);}
    else if(st.k==='pump'){for(let k=0;k<3;k++)add(SP,k%2?'#4f8f40':'#3f7a35',(k-1)*.55,.12,0,1.6,.6,1.4);if(stage===2){add(SP,col,-.3,.2,.12,1.3,1,1.3);add(SP,col,.4,.18,-.1,1.1,.85,1.1);}}
    else if(st.k==='tom'||st.k==='chili'||st.k==='straw'||st.k==='dragon'){for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){const [x,z]=spot(a,b);add(SP,a%2?'#4f8f40':'#5fa048',x,stage===2?.22:.14,z,stage===2?1:.7,stage===2?1.25:.8,stage===2?1:.7);
        if(stage===2)for(let k=0;k<3;k++)add(new THREE.SphereGeometry(st.k==='chili'?.04:.07,6,4),col,x+(rn()-.5)*.3,.2+rn()*.25,z+.12+rn()*.08);}}
    else if(st.k==='carrot'||st.k==='beet'||st.k==='radish'){for(let a=0;a<cols+1;a++)for(let b=0;b<rows;b++){const x=(a-cols/2)*.42,z=(b-.5)*.5;for(let k=0;k<3;k++){const l=add(CN,'#5fa048',x+(k-1)*.05,.2,z,.7,1,.7);l.rotation.z=(k-1)*.35;}if(stage===2){const c=add(new THREE.ConeGeometry(.07,.28,6),col,x,.03,z+.08);c.rotation.x=Math.PI;}}}
    else{/* leafy greens: round heads of lettuce-like leaves */for(let a=0;a<cols;a++)for(let b=0;b<rows;b++){const [x,z]=spot(a,b);const sc=stage===2?1:.65;add(SP,a%2?'#8fd06a':'#7cc25a',x,.13*sc+.02,z,1.25*sc,.85*sc,1.25*sc);add(SP,'#a8e07a',x,.2*sc+.04,z,.7*sc,.5*sc,.7*sc);
        if(stage===2&&col&&!/^#?[4-9a]/.test('x'))add(new THREE.SphereGeometry(.06,6,4),col,x+.12,.25,z+.1);}}
    scene.add(g);C3[i]=g;}
  function crops3d(){if(!moved)return;for(let i=0;i<PLOTS.length;i++){try{crop3d(i);const p=PLOTS[i];if(p.plant)p.plant.visible=false;}catch(e){}}}
  {const _rp=refreshPlots;refreshPlots=function(){const r=_rp.apply(this,arguments);try{crops3d();}catch(e){}return r;};}
  FARM.crops3d=crops3d;
  /* ---- the sea pre-pass (like the town maps): the old water layers hide while the camera is in the farm ---- */
  const OLDW=()=>[typeof water!=='undefined'?water:null,typeof sparkWater!=='undefined'?sparkWater:null,typeof shore!=='undefined'?shore:null,typeof foam!=='undefined'?foam:null,typeof waves!=='undefined'?waves:null,typeof SEA3!=='undefined'?SEA3.sea:null].filter(Boolean);
  const sd=new THREE.Vector3(),sc=new THREE.Color(),sk=new THREE.Color();let seaOn=false;
  function pre(){let on=false;try{on=zoneOf(camTarget.x)===k&&!!SEA;}catch(e){}
    if(on!==seaOn){if(SEA)SEA.mesh.visible=on;OLDW().forEach(o=>{if(on){if(o.__fmv===undefined)o.__fmv=o.visible;o.visible=false;}else if(o.__fmv!==undefined){o.visible=o.__fmv;o.__fmv=undefined;}});seaOn=on;}
    if(!on)return;OLDW().forEach(o=>{o.visible=false;});try{scene.fog.near=48;scene.fog.far=200;camera.far=Math.max(camera.far,260);camera.updateProjectionMatrix();}catch(e){}/* clear air over the bay */
    try{sd.copy(sun.position).sub(sun.target.position);sc.copy(sun.color).multiplyScalar(sun.intensity);sk.copy(hemi.color).multiplyScalar(hemi.intensity);SEA.setSun(sd,sc,sk);}catch(e){}
    SEA.mesh.position.set(Math.round(camTarget.x),0,Math.round(camTarget.z));SEA.pre(performance.now()/1000);}
  (function hook(){if(typeof SEA4==='undefined'||!SEA4.pre){setTimeout(hook,500);return;}const p0=SEA4.pre;SEA4.pre=function(){p0.apply(this,arguments);try{pre();}catch(e){}};})();
  /* ---- the farm camera: over the beds to the bay (Paul's painting) ---- */
  const CAM={off:new THREE.Vector3(-7.4,8.8,14.2),look:new THREE.Vector3(4.6,1.7,-8.6)};FARM.CAM=CAM;const ct=new THREE.Vector3();
  const _uc=updateCamera;updateCamera=function(dt,snap){_uc.apply(this,arguments);let z;try{z=zoneOf(player.x);}catch(e){return;}if(z!==k||overlay==='title'||overlay==='slots')return;
    const tx=CX+(player.x-CX)*.6,tz=CZ+2+(player.z-CZ-2)*.8,zz=Math.max(.75,Math.min(1.5,typeof zm!=='undefined'?zm:1));
    ct.set(tx,0,tz);if(!FARM.ct||snap)FARM.ct=ct.clone();else FARM.ct.lerp(ct,1-Math.exp(-(dt||.016)*4));
    camera.position.set(FARM.ct.x+CAM.off.x*zz,CAM.off.y*zz,FARM.ct.z+CAM.off.z*zz);camera.lookAt(FARM.ct.x+CAM.look.x,CAM.look.y,FARM.ct.z+CAM.look.z);};
  /* ---- the garden moves in: the same plots by index, now on the farm beds ---- */
  let moved=false;
  function relocate(){if(moved)return true;if(typeof PLOTS==='undefined'||!PLOTS.length)return false;
    try{if(typeof ISL!=='undefined'&&!ISL.done)return false;}catch(e){}
    if(typeof GARDEN_MEADOW!=='undefined'&&GARDEN_MEADOW.on&&!GARDEN_MEADOW.to&&performance.now()<60000)return false;
    const g=typeof GARDEN!=='undefined'?{x1:GARDEN.x1,x2:GARDEN.x2,z1:GARDEN.z1,z2:GARDEN.z2}:null;FARM.oldGarden=g;
    /* the island beds: hide their wood and soil, free their colliders */
    if(g){const inG=(x,z)=>x>g.x1-.3&&x<g.x2+.3&&z>g.z1-.3&&z<g.z2+.3;
      scene.children.forEach(o=>{if(!o.isMesh||!inG(o.position.x,o.position.z))return;if(o.material===bedMat||PLOTS.some(p=>p.soil===o||p.spark===o)){if(PLOTS.some(p=>p.soil===o||p.spark===o))return;o.visible=false;o.__farmHid=1;}});
      for(let i=colliders.length-1;i>=0;i--){const c=colliders[i];if(c.x1>1e7)continue;if(c.x2-c.x1<1.3&&c.z2-c.z1<1.3&&inG((c.x1+c.x2)/2,(c.z1+c.z2)/2))colliders.splice(i,1);}}
    PLOTS.forEach((p,i)=>{const b=BED[i%BED.length];const x=CX+b[0],z=CZ+b[1];p.x=x;p.z=z;if(p.soil){p.soil.position.set(x,.25,z);p.soil.scale.set(1.9,1.3,1);}if(p.spark)p.spark.position.set(x,1.75,z+.1);
      ['plant','drop'].forEach(q=>{if(p[q]){scene.remove(p[q]);const bi=BB.indexOf(p[q]);if(bi>=0)BB.splice(bi,1);p[q]=null;}});p.key=undefined;});
    while(PLOTS.length<BED.length){const b=BED[PLOTS.length];const p={x:CX+b[0],z:CZ+b[1]};
      const s=new THREE.Mesh(new THREE.PlaneGeometry(.88,.98),soilDry);s.rotation.x=-Math.PI/2;s.position.set(p.x,.25,p.z);s.scale.set(1.9,1.3,1);s.receiveShadow=true;scene.add(s);p.soil=s;
      p.spark=spriteMesh([iconCanvas('spark')],.4,.4,{basic:true,shadow:false});p.spark.visible=false;scene.add(p.spark);PLOTS.push(p);}
    try{if(S&&Array.isArray(S.plots))while(S.plots.length<PLOTS.length)S.plots.push(null);}catch(e){}
    if(g)try{GARDEN.x1=CX+YARD.x1;GARDEN.x2=CX+YARD.x2;GARDEN.z1=CZ+YARD.z1;GARDEN.z2=CZ+YARD.z2;}catch(e){}
    moved=true;try{refreshPlots();}catch(e){}buildHut(g);console.log('FARM: garden moved in, '+PLOTS.length+' beds');return true;}
  (function wait(){if(!relocate())setTimeout(wait,700);})();
  /* ---- on Rottnest: the garden hut at the old garden, with three small planted beds ---- */
  function buildHut(g){if(!g)return;const hx=(g.x1+g.x2)/2,hz=(g.z1+g.z2)/2;FARM.HUT={x:hx,z:hz+1.6};
    const H=new THREE.Group();H.position.set(hx,0,hz-.6);H.__islKeep=1;scene.add(H);
    const L=c=>new THREE.MeshLambertMaterial({color:c});const bx=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;H.add(m);return m;};
    bx(3,2.1,2.2,'#c8935a',0,1.05,0);bx(1,1.6,.05,'#5a3a22',0,.8,1.11);const r1=bx(3.5,.08,1.5,'#9aa3a8',0,2.45,-.55);r1.rotation.x=.55;const r2=bx(3.5,.08,1.5,'#8f989d',0,2.45,.55);r2.rotation.x=-.55;
    const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#7a4a24';x.fillRect(0,0,256,64);x.fillStyle='#fff3d6';x.font='bold 30px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('QUOKKA FARM',128,34);
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.45),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));sg.position.set(0,1.85,1.13);H.add(sg);
    [-2.6,2.6].forEach((ox,i)=>{bx(1.4,.3,1,'#a8743f',ox,.15,.6);for(let j=0;j<5;j++){const m=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),L(j%2?'#4f8f40':'#6aa84a'));m.position.set(ox-.5+j*.25,.38,.6+((j*7)%3-1)*.2);H.add(m);}});
    H.traverse(o=>{o.__pxSkip=1;});try{col(hx-1.6,hz-.6-1.15,hx+1.6,hz-.6+1.15);}catch(e){}FARM.hut=H;
    try{if(MIR)sg.scale.x=-1;}catch(e){}}
  /* ---- in and out ---- */
  FARM.enter=function(){if(transit||VISIT)return;try{tripEnsure(k);}catch(e){}transit=true;fadeTarget=.95;
    setTimeout(()=>{player.bike=false;player.carry=null;player.lying=false;player.x=ARR[0];player.z=ARR[1];try{player.mesh.position.set(player.x,0,player.z);}catch(e){}FARM.ct=null;updateCamera(0,true);hideOverlays();fadeTarget=0;transit=false;
      S.seenZ=S.seenZ||{};S.seenZ[k]=1;toast('🌱 Quokka Farm',2.2);},700);};
  FARM.leave=function(){if(transit||VISIT)return;const P0=FARM.HUT||{x:-30,z:4};transit=true;fadeTarget=.95;
    setTimeout(()=>{player.x=P0.x;player.z=P0.z+.6;try{player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);}catch(e){}updateCamera(0,true);fadeTarget=0;transit=false;},700);};
  const _bt=buildTargets;buildTargets=function(){const TT=_bt.apply(this,arguments);try{if(FARM.HUT&&zoneOf(player.x)==='island'&&Math.hypot(player.x-FARM.HUT.x,player.z-FARM.HUT.z)<6)
    TT.push({x:FARM.HUT.x,z:FARM.HUT.z,r:1.8,label:'🌱 Enter Quokka Farm',act:()=>FARM.enter()});}catch(e){}return TT;};
  /* ---- arrows: a bed seen from Rottnest is the hut ---- */
  const toHut=r=>{try{if(r&&FARM.HUT&&zoneOf(r.x)===k&&zoneOf(player.x)!==k)return{x:FARM.HUT.x,z:FARM.HUT.z,label:'Quokka Farm · '+(r.label||'garden')};}catch(e){}return r;};
  ['questTarget','stepTarget','sqTarget','storyTarget'].forEach(n=>{try{const f=eval(n);if(typeof f!=='function')return;const w=function(){return toHut(f.apply(this,arguments));};eval(n+'=w');}catch(e){}});
  (function go(){if(!FARM.drop)return;try{if(running&&!overlay&&!dlgOpen()&&!transit&&moved&&!FARM.went){FARM.went=1;FARM.enter();return;}}catch(e){}setTimeout(go,800);})();
}catch(e){console.error('farm',e);}})();
