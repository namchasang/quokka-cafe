// ---------- Train ride scene (Look Lab ?ride2, Paul 13 Dec 2026: 'ทำเลย') ----------
// Boarding a rail2 train plays a short scene instead of a plain fade:
//  1. at the platform the train's doors open, Kip walks to the nearest door and steps on, the doors close and the train pulls out
//     along the line (the station's own train on the shared clock, held at the platform while Kip boards);
//  2. a fade to the inside of the carriage (zone r2car, x 2950-3010): Kip stands by a pole, a few passengers, LED board
//     'Next: …', the world slides past the windows (tiles of suburbs, city towers, the airport, red outback built with Building Kit,
//     Tree Engine and Vehicle Engine); every stop on the way the train slows into that station's platform, doors open and close and it
//     goes on (Airport Central comes in through a tunnel); about 8 s a stop;
//  3. at the last stop the doors open, fade, and Kip steps off beside the train at the platform like before.
// '⏭ Skip' at the bottom jumps straight to step 3. Everything else (fares, story, time) stays in part 188-rail2.
var RIDE2_LIVE=true;/* live: Paul, 13 Dec 2026 "แก้เสร็จแล้วขึ้นเกมได้: ride2"; ?noride2 = the old plain fade */
(()=>{const Q=location.search+location.hash;const ON=(RIDE2_LIVE&&!/[?&#]noride2\b/.test(Q))||/[?&#]ride2\b/.test(Q);
if(!ON||typeof TRIPS==='undefined')return;
(function hook(){const R2=window.__RAIL2;if(!R2||!R2.ride||!R2.on){if(!R2||!R2.on){if(document.readyState==='complete'&&R2&&!R2.on)return;}setTimeout(hook,500);return;}init(R2);})();
function init(RAIL2){try{
  const ST=RAIL2.STATIONS,CX=2980,Z='r2car',now=()=>performance.now()/1000,GY=-1.1;
  RAIL2.doorFx=true;
  /* ===== the carriage as its own little map ===== */
  const T=TRIPS[Z]={x1:CX-30,x2:CX+30,z1:-30,z2:30,tour:null,name:'On the train',title:'On the train',bg:'#ece8df'};
  const G=new THREE.Group();G.name='trip_'+Z;G.visible=false;scene.add(G);T.G=G;
  const K={id:Z,x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2,walk:(x,z)=>RIDEWALK(x,z),h:(x,z)=>RIDEH(x,z),arrive:[CX,0],van:[CX,0],targets:TT=>{TT.length=0;RIDET(TT);},tick:null,
    zone:{rects:[[T.x1,T.z1,T.x2,T.z2,'#ece8df']],labels:[['On the train',CX,0,1]]}};T.K=K;T.built=false;
  ZONE_DEF[Z]={B:{x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2},title:'On the train',eb:'Train',bg:'#ece8df',rects:K.zone.rects,labels:K.zone.labels};SAFE_SPOTS[Z]=[K.arrive];TOWN_NAME[Z]='On the train';
  const Mc={};const M=(c,o)=>{const key=c+JSON.stringify(o||0);return Mc[key]||(Mc[key]=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})));};
  const box=(p,w,h,d,c,x,y,z,sh)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?M(c):c);m.position.set(x,y,z);if(sh!==false){m.castShadow=true;m.receiveShadow=true;}p.add(m);return m;};
  const cyl=(p,r,h,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),M(c));m.position.set(x,y,z);m.castShadow=true;p.add(m);return m;};
  const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.__c=c;return t;};
  let IN=null;/* the built interior */
  function buildCar(G0){const R=new THREE.Group();R.position.x=CX;G0.add(R);const HL=13,HW=2.3,H=3.5;
    const floorT=canvasTex(512,128,(g,w,h)=>{g.fillStyle='#8a9097';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?'#7c8289':'#979da4';g.fillRect(Math.random()*w,Math.random()*h,2,2);}
      g.fillStyle='#6d737a';g.fillRect(0,h*.42,w,h*.16);});floorT.wrapS=floorT.wrapT=THREE.RepeatWrapping;floorT.repeat.set(4,1);
    box(R,HL*2,.3,HW*2,new THREE.MeshLambertMaterial({map:floorT}),0,-.15,0);
    /* the back wall: panels, a long window band, light strip on top */
    box(R,HL*2,1.25,.14,'#d8dde2',0,.62,-HW);box(R,HL*2,.8,.14,'#e8ecef',0,3.1,-HW);box(R,HL*2,.08,.3,'#2a2e33',0,1.25,-HW+.05);
    const glass=new THREE.MeshLambertMaterial({color:0xcfe8f4,transparent:true,opacity:.16,depthWrite:false});box(R,HL*2,1.45,.04,glass,0,1.97,-HW,false);
    for(let x=-HL;x<=HL+.01;x+=3.25)box(R,.14,1.45,.18,'#3a3e44',x,1.97,-HW);
    box(R,HL*2,.06,.16,new THREE.MeshBasicMaterial({color:0xfff6e0}),0,3.52,-HW+.1,false);
    /* front (platform side): a low dado between two door openings; sliding leaves */
    const DX=[-6.5,6.5],DW=2.0;
    const seg=[[-HL,DX[0]-DW/2],[DX[0]+DW/2,DX[1]-DW/2],[DX[1]+DW/2,HL]];seg.forEach(([a,b])=>{box(R,b-a,.75,.14,'#d8dde2',(a+b)/2,.38,HW);box(R,b-a,.06,.22,'#2a2e33',(a+b)/2,.78,HW);});
    const leaves=[];DX.forEach(dx=>{[-1,1].forEach(sd=>box(R,.16,3.3,.24,'#2a2e33',dx+sd*(DW/2+.08),1.65,HW));box(R,DW+.4,.2,.24,'#2a2e33',dx,3.35,HW);
      [-1,1].forEach(sd=>{const L=new THREE.Group();L.position.set(dx+sd*DW/4,0,HW-.05);R.add(L);box(L,DW/2-.04,3.1,.06,'#c9cdd2',0,1.6,0);box(L,DW/2-.3,1.2,.07,glass,0,2.15,0,false);box(L,.05,3.1,.08,'#16191c',-sd*(DW/4-.03),1.6,0);
        leaves.push({L,dx,sd});});
      box(R,DW,.04,.5,'#f2c14e',dx,.01,HW-.3,false);});
    /* ends with gangway doors */
    [-1,1].forEach(e=>{box(R,.16,H,HW*2,'#d8dde2',e*HL,H/2,0);box(R,.18,2.6,1.3,'#3a3e44',e*HL,1.3,0);box(R,.2,.5,.9,glass,e*HL,2.0,0,false);});
    /* seats along the back wall and a short bench on the front */
    const IN0={R,leaves,DX,DW,HW};
    const seatC=new THREE.MeshLambertMaterial({color:0x2f6f8a}),seatC2=new THREE.MeshLambertMaterial({color:0xa8402e});IN0.seatMats=[seatC,seatC2];IN0.seats=[];
    const seatRun=(a,b,z,f)=>{const w=b-a;const s1=box(R,w,.16,.85,seatC,(a+b)/2,.55,z);const s2=box(R,w,.9,.14,seatC,(a+b)/2,1.05,z-f*.4);box(R,w,.47,.6,'#5a6068',(a+b)/2,.24,z+f*.05);
      for(let x=a+1.6;x<b-.4;x+=1.6)box(R,.06,.22,.8,'#9aa0a6',x,.72,z);IN0.seats.push(s1,s2);};
    seatRun(-12.6,-1.2,-1.75,1);seatRun(1.2,12.6,-1.75,1);seatRun(-4.6,-1.6,1.8,-1);seatRun(1.6,4.6,1.8,-1);seatRun(-12.6,-8.4,1.8,-1);seatRun(8.4,12.6,1.8,-1);
    /* poles, overhead rails, swinging handles */
    [[-1.2,.5],[1.4,-.4],[-6.5,1.2],[6.5,1.2],[-9.5,-.3],[9.5,-.3],[-4,-.6],[4,.6]].forEach(([x,z])=>cyl(R,.05,3.5,'#e0b84a',x,1.75,z));
    [-1.4].forEach(z=>cyl(R,.04,26,'#c9cdd2',0,3.25,z).rotation.z=Math.PI/2);
    const hands=[];for(let x=-12;x<=12.01;x+=1.2)[-1.4].forEach(z=>{const P=new THREE.Group();P.position.set(x,3.25,z);R.add(P);box(P,.05,.5,.05,'#e8e4dc',0,-.25,0);const r=new THREE.Mesh(new THREE.TorusGeometry(.11,.025,6,14),M('#f2f0ea'));r.position.y=-.6;P.add(r);hands.push(P);});
    IN0.hands=hands;
    /* LED boards on the back wall */
    const leds=[];[-7,0,7].forEach(x=>{const t=canvasTex(512,64,()=>{});const m=new THREE.Mesh(new THREE.PlaneGeometry(4,.5),new THREE.MeshBasicMaterial({map:t}));m.position.set(x,3.05,-HW+.09);R.add(m);box(R,4.12,.6,.06,'#16191c',x,3.05,-HW+.06,false);leds.push(t);});
    IN0.leds=leds;IN0.led=(a,b)=>{leds.forEach(t=>{const c=t.__c,g=c.getContext('2d');g.fillStyle='#0c0e10';g.fillRect(0,0,512,64);g.font='bold 30px monospace';g.textBaseline='middle';
      g.fillStyle='#ffb020';g.fillText(a,14,33);if(b){g.textAlign='right';g.fillStyle='#60e080';g.fillText(b,498,33);g.textAlign='left';}t.needsUpdate=true;});};
    return IN0;}
  /* ===== the world outside: tiles that slide past ===== */
  const TL=48,NS=5,SPAN=TL*NS;
  const groundTex={};function gtex(kind){if(groundTex[kind])return groundTex[kind];const P={green:['#6f8a3e','#7d9646','#8aa04e','#5f7a36'],dry:['#a8a46a','#b8b07a','#9c9862','#c2b886'],red:['#b8643a','#c8784c','#a85a34','#d08a5a']}[kind];
    const t=canvasTex(512,768,(g,w,h)=>{/* 48 x 72 units: z -40 (top) .. 32 (bottom) */const zr=z=>(z+40)/72*h;g.fillStyle=P[0];g.fillRect(0,0,w,h);
      for(let i=0;i<1400;i++){const x=Math.random()*w,y=Math.random()*h,r=2+Math.random()*7;g.fillStyle=P[1+(i%3)];g.globalAlpha=.35;for(const ox of[-w,0,w]){g.beginPath();g.arc(x+ox,y,r,0,7);g.fill();}}g.globalAlpha=1;
      const bal=(z1,z2)=>{g.fillStyle=kind==='red'?'#8a6a58':'#8e8a84';g.fillRect(0,zr(z1),w,zr(z2)-zr(z1));for(let i=0;i<700;i++){g.fillStyle=Math.random()<.5?'#77736e':'#a5a099';g.fillRect(Math.random()*w,zr(z1)+Math.random()*(zr(z2)-zr(z1)),2,2);}};
      bal(-2.8,2.8);bal(3.6,7.4);for(let x=0;x<w;x+=w/40){g.fillStyle='#5a4a3a';g.fillRect(x,zr(4.0),5,zr(7.0)-zr(4.0));}g.fillStyle='#b8bcc0';g.fillRect(0,zr(4.75),w,3);g.fillRect(0,zr(6.25),w,3);
      if(kind!=='red'){g.fillStyle='#c9c2b2';g.fillRect(0,zr(10.5),w,zr(12)-zr(10.5));}});return groundTex[kind]=t;}
  const builders={
    suburb(g,B,tr){[[-16,-12,0],[-2,-12,1],[12,-12,2],[-9,-21,1],[6,-21,0],[20,-21,2]].forEach(([x,z,i])=>{try{B.build({x,z,rot:0,w:6,d:6,floors:1,style:i%2?'bungalow':'cottage',wall:['#e8d8c0','#c96b4c','#f0e6d0'][i],roof:'hip',roofColor:['#7a4a3a','#5a6a78','#b34a32'][i]});}catch(e){}});
      [['pep',-22,-7],['pep',4,-7.5],['gum',-6,-18],['pep',17,-17],['bottle',11,-7],['bush',-12,-6.5],['bush',15,-6],['bush',-15,11],['bush',9,12.5],['pep',-4,15],['gum',20,15]].forEach(a=>tr(...a));
      for(let x=-24;x<24;x+=2)box(g,.12,1,.12,'#8a6a4a',x,GY+.5,-5);box(g,48,.1,.06,'#8a6a4a',0,GY+.85,-5);box(g,48,.1,.06,'#8a6a4a',0,GY+.45,-5);},
    city(g,B,tr){[[-16,-26,12,'spire'],[0,-30,16,'stepped'],[16,-25,10,'flat']].forEach(([x,z,f,c],i)=>{try{B.build({x,z,rot:0,w:8,d:8,floors:f,style:'tower',glass:true,crown:c});}catch(e){}});
      [[-8,-13],[10,-13]].forEach(([x,z],i)=>{try{B.build({x,z,rot:0,w:9,d:6,floors:4,style:'slab',glass:true});}catch(e){}});
      [['fig',-1,-7.5],['fig',21,-8],['pep',-20,-7.5],['fig',6,15]].forEach(a=>tr(...a));
      box(g,48,1.2,.3,'#b8b4ac',0,GY+.6,-5);},
    airport(g,B,tr,V){try{B.build({x:-8,z:-24,rot:0,w:20,d:12,floors:2,style:'bigbox',wall:'#e6ecf0'});}catch(e){}
      try{if(V){const v=V.add('airliner',14,-15,{rot:0});}}catch(e){}
      for(let x=-24;x<24;x+=3)box(g,.08,2,.08,'#9aa0a6',x,GY+1,-5.5);box(g,48,1.8,.02,new THREE.MeshLambertMaterial({color:0xb8bcc0,transparent:true,opacity:.35}),0,GY+1,-5.5,false);
      [['bush',-18,10],['bush',12,13]].forEach(a=>tr(...a));},
    outback(g,B,tr){[[-14,-30,7,3,5],[14,-34,10,4,6]].forEach(([x,z,w,h,d])=>{const m=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),M('#b5573a'));m.scale.set(w,h,d);m.position.set(x,GY+h*.4,z);g.add(m);box(g,w*1.6,.6,d*1.2,'#a24c30',x,GY+h*.95,z);});
      [['saltbush',-20,-7],['saltbush',-8,-9],['saltbush',3,-6.5],['saltbush',16,-8],['gum',-3,-16],['wattle',12,-14],['saltbush',-18,10],['saltbush',6,11],['gum',20,13],['saltbush',-6,14]].forEach(a=>tr(...a));
      [-16,8].forEach(x=>{box(g,.18,5,.18,'#6a4a30',x,GY+2.5,-4.6);box(g,1.2,.1,.1,'#6a4a30',x,GY+4.6,-4.6);});box(g,48,.03,.03,'#2a2a2a',0,GY+4.5,-4.6,false);}};
  const GRD={suburb:'green',city:'green',airport:'dry',outback:'red'};
  const styleCache={},treeEngines=[];
  function styleTile(st){if(styleCache[st])return styleCache[st];const g=new THREE.Group();
    const gm=new THREE.Mesh(new THREE.PlaneGeometry(TL+.02,72),new THREE.MeshLambertMaterial({map:gtex(GRD[st])}));gm.rotation.x=-Math.PI/2;gm.position.set(0,GY,-4);gm.receiveShadow=true;g.add(gm);
    let B=null;try{B=BuildingKit.create({scene:g,heightAt:()=>GY,gammaOut:true});}catch(e){}
    let TE=null;try{TE=TreeEngine.create({gammaOut:true});}catch(e){}let seed=7;const tr=(kind,x,z)=>{try{TE&&TE.plant(kind,x,GY,z,seed++,1);}catch(e){}};
    let V=null;if(st==='airport')try{V=VehicleEngine.create({scene:g,heightAt:()=>GY,gammaOut:true});}catch(e){}
    try{builders[st](g,B,tr,V);}catch(e){console.warn('ride2 tile',st,e);}
    if(TE)try{g.add(TE.build());treeEngines.push(TE);}catch(e){}
    /* overhead wire poles every tile (not in the outback) */
    if(st!=='outback'){box(g,.25,7,.25,'#7a8088',-8,GY+3.5,-3.3);box(g,.16,.16,5.2,'#7a8088',-8,GY+6.6,-1);}
    g.traverse(o=>{o.__pxSkip=1;});return styleCache[st]=g;}
  const slots=[];
  function slotSet(sl,st){if(sl.st===st)return;if(sl.g)IN.world.remove(sl.g);sl.g=styleTile(st).clone();IN.world.add(sl.g);sl.st=st;}
  /* ===== station platforms seen from the train (front side) ===== */
  const platCache={};
  function plat(k,mode){const key=k+mode;if(platCache[key])return platCache[key];const S0=ST[k],g=new THREE.Group(),UG=k==='air';
    box(g,30,1.1,5.2,S0.floor||'#e2e2dc',0,-.55,4.95);box(g,30,.06,.35,'#e8e4dc',0,.03,2.55);box(g,30,.02,.14,'#f2c14e',0,.07,2.95);box(g,30,.02,.4,'#e8c04a',0,.06,3.35);
    box(g,30,1.1,.1,k==='brk'?'#a8543a':'#b8b4ac',0,-.55,2.36);
    const sign=canvasTex(512,96,(c,w,h)=>{c.fillStyle='#1d3a6a';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 46px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(S0.sign,w/2,h/2+2);});
    [-7,7].forEach(x=>{[-1.3,1.3].forEach(d=>box(g,.1,2.8,.1,'#3a3e44',x+d,1.4,6.6));const m=new THREE.Mesh(new THREE.PlaneGeometry(3,.56),new THREE.MeshBasicMaterial({map:sign}));m.position.set(x,2.7,6.64);g.add(m);});
    [-2.6,2.6,-11,11].forEach(x=>{box(g,1.6,.1,.5,'#7a5a3a',x,.5,6.9);box(g,1.6,.5,.08,'#7a5a3a',x,.8,7.15);[-.7,.7].forEach(d=>box(g,.08,.45,.4,'#3a3e44',x+d,.24,6.9));});
    [-13.5,13.5].forEach(x=>{cyl(g,.07,4,'#3a3e44',x,2,7.2);box(g,.5,.12,.3,'#f6f0d8',x,3.95,7.1);});
    if(UG){const sp=mode==='arr'?[-120,15]:[-15,120],w=sp[1]-sp[0],cx=(sp[0]+sp[1])/2;box(g,w,9,.6,'#2a2e34',cx,GY+4.5,-3.6);box(g,w,.3,11,'#3a3632',cx,GY+.05,2.4,false);
      box(g,w,6,.6,'#3a3e44',cx,GY+3,8.4);box(g,w,.08,.08,new THREE.MeshBasicMaterial({color:0xfff0c8}),cx,GY+4.2,-3.25,false);box(g,w,.08,.08,new THREE.MeshBasicMaterial({color:0xfff0c8}),cx,GY+3.4,8.05,false);
      box(g,30,5,.4,'#e2e6ea',0,1.5,8.1);for(let x=-14;x<=14;x+=2)box(g,.04,5,.42,'#c8ced4',x,1.5,8.1,false);}
    g.traverse(o=>{o.__pxSkip=1;});IN.world.add(g);g.visible=false;return platCache[key]=g;}
  /* ===== passengers (Anime Character Engine) ===== */
  function folk(line){const out=[];if(typeof ANIME_CHARS==='undefined')return out;const C0=ANIME_CHARS.CAST;
    const picks=line==='BR'?[['bob',-3.6,.7,.6],['skye',5.2,-.3,-2.4],['remy',9.6,.9,2.8]]:[['bob',-3.6,.7,.6],['nonna',5.2,-.3,-2.4],['hoot',9.6,.9,2.8]];
    picks.forEach(([id,x,z,ry])=>{try{if(!C0[id])return;const sp=JSON.parse(JSON.stringify(C0[id]));if(line==='BR'){sp.acc=Object.assign({},sp.acc,{hivis:true});}
      const C=ANIME_CHARS.create(sp,{gammaOut:true});C.root.traverse(q=>{q.__pxSkip=1;if(q.isMesh)q.castShadow=true;});C.root.scale.setScalar(1.9/(sp.h||1.6));C.root.position.set(x,0,z);C.root.rotation.y=ry;IN.R.add(C.root);out.push(C);}catch(e){console.warn('ride2 folk',e);}});
    return out;}
  TRIP_BUILD[Z]=(G0,K0)=>{IN=buildCar(G0);IN.world=new THREE.Group();IN.world.position.x=CX;G0.add(IN.world);
    for(let i=0;i<NS;i++)slots.push({base:i*TL,st:null,g:null,w:null});IN.folk={};};
  /* ===== walk about and sit down while riding (Paul, 13 Dec 2026: 'เพิ่มให้เดินได้ และนั่งบนรถไฟได้') =====
     During the legs, dwells and the last stop Kip is free in the carriage (transit off): the aisle between the seat rows and the
     door bays are walkable; near a seat '🪑 Sit down' sits him on it (Anime Character Engine root.userData.sit pose, facing out
     from the seat); walking or '🚶 Stand up' stands him up. ?noridewalk = the old fixed spot. */
  const RIDEFREE=!/[?&#]noridewalk\b/.test(Q);let SEATS=null,SIT=null;
  const seatList=()=>{if(SEATS)return SEATS;SEATS=[];const run=(a,b,z,yaw)=>{for(let x=a+.55;x<b-.3;x+=.8)SEATS.push({x:CX+x,z:z+(z<0?.35:-.35),sz:z,yaw});};
    run(-12.6,-1.2,-1.75,Math.PI);run(1.2,12.6,-1.75,Math.PI);run(-4.6,-1.6,1.8,0);run(1.6,4.6,1.8,0);run(-12.6,-8.4,1.8,0);run(8.4,12.6,1.8,0);return SEATS;};
  const riding=()=>!!(RD&&!RD.ending&&(RD.ph==='go'||RD.ph==='dwell'||RD.ph==='final'));
  function RIDEWALK(x,z){if(!riding())return false;const lx=x-CX;if(Math.abs(lx)>12.3)return false;if(z>-1.15&&z<1.25)return true;
    if(Math.abs(Math.abs(lx)-6.5)<.9&&z>-1.15&&z<2.05)return true;return false;}
  function kipA(){try{return ANIME.list.find(a=>a.id==='kip');}catch(e){return null;}}
  const SEATTOP=.63;
  function RIDEH(x,z){if(!SIT)return 0;const a=kipA();let hip=.25;try{hip=a.C.hipY*.52*a.C.root.scale.y;}catch(e){}return Math.max(0,SEATTOP-hip+.02);}
  function sitDown(st){SIT=st;player.x=st.x;player.z=st.z;player.moving=false;const a=kipA();if(a)a.C.root.userData.sit=true;toast('Kip takes a seat',1.2);}
  function standUp(){if(!SIT)return;const st=SIT;SIT=null;const a=kipA();if(a)a.C.root.userData.sit=false;player.z=st.sz>0?1.0:-.9;}
  function RIDET(TT){if(!RIDEFREE||!riding())return;if(SIT){TT.push({x:player.x,z:player.z,r:9,label:'🚶 Stand up',act:standUp});return;}
    let best=null,bd=1.9;for(const st of seatList()){const d=Math.hypot(st.x-player.x,st.z-player.z);if(d<bd){bd=d;best=st;}}
    if(best)TT.push({x:best.x,z:best.z,r:2,label:'🪑 Sit down',act:()=>sitDown(best)});}
  function freeTick(){/* while sitting: stay on the seat, face out; moving the stick stands Kip up */
    if(!SIT)return;let mv=false;try{mv=['a','d','w','s','arrowleft','arrowright','arrowup','arrowdown'].some(k=>keys.has(k))||(joyId!==null&&Math.hypot(joyV.x,joyV.y)>.3);}catch(e){}
    if(mv){standUp();return;}player.x=SIT.x;player.z=SIT.z;const a=kipA();if(a){a.C.root.userData.sit=true;const e=player.mesh.__toon;if(e){e.yaw=e.yawT=SIT.yaw;}a.C.root.rotation.y=SIT.yaw;}}
  function unsit(){if(SIT){SIT=null;const a=kipA();if(a)a.C.root.userData.sit=false;}}
  /* ===== the ride ===== */
  const V=16,TA=2,TD=2.6,TDW=3.2;let TLEG=8,TC=TLEG-TA-TD,DL=V*(TA/2+TC+TD/2);
  /* the red Brick Town line rides ~10 s so Brick Town has time to load (Paul, 14 Dec 2026) */
  const legFor=line=>{TLEG=line==='BR'?10:8;TC=TLEG-TA-TD;DL=V*(TA/2+TC+TD/2);};
  const sAt=t=>{if(t<TA)return V*t*t/(2*TA);let s=V*TA/2;if(t<TA+TC)return s+V*(t-TA);s+=V*TC;const u=Math.min(TD,t-TA-TC);return s+V*u-V*u*u/(2*TD);};
  const styleFor=(line,to)=>line==='BR'?'outback':to==='cbd'?'city':to==='air'?'airport':'suburb';
  let RD=null,raf=0,skipBtn=null;
  const lock=()=>{transit=true;try{const y=groundY(player.x,player.z);player.mesh.position.set(player.x,y,player.z);player.mesh.scale.x=player.face;if(player.blob)player.blob.position.set(player.x,.03+y,player.z);}catch(e){}};
  function skipUI(on){if(on&&!skipBtn){skipBtn=document.createElement('button');skipBtn.id='r2skip';skipBtn.textContent='⏭ Skip';
      skipBtn.style.cssText='position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:60;border:0;border-radius:14px;background:#7a5a3a;color:#fff8ea;font:700 16px system-ui,sans-serif;padding:10px 22px;box-shadow:0 3px 0 #4e3a26,0 6px 14px rgba(0,0,0,.25)';
      skipBtn.onclick=e=>{e.stopPropagation();if(RD&&!RD.ending)arrive();};document.body.appendChild(skipBtn);}
    if(!on&&skipBtn){skipBtn.remove();skipBtn=null;}}
  function fade(fn,ms){fadeTarget=.95;setTimeout(()=>{try{fn();}catch(e){console.error('ride2',e);finish();}},ms||700);}
  function start(from,to,line,mins){if(RD||transit||VISIT)return false;const L=RAIL2[line];if(!L||!ST[from]||!ST[to])return false;
    const n=L.ids.length,i=L.ids.indexOf(from),j=L.ids.indexOf(to),steps=((j-i)%n+n)%n||n,stops=[];for(let s=1;s<=steps;s++)stops.push(L.ids[(i+s)%n]);
    legFor(line);if(line==='BR')setTimeout(()=>{try{tripEnsure('r2'+to);if(to==='brk')tripEnsure('brk');}catch(e){}},3000);/* build the Brick Town maps while riding */RD={bwOwner:S,from,to,line,mins,stops,leg:0,ph:'board',t:0,s:0,s0:0,s1:DL,last:now()};hideOverlays();lock();player.bike=false;player.carry=null;player.lying=false;
    if(typeof rideLog==='function')try{rideLog('train',to);}catch(e){}skipUI(true);
    /* step 1: at this station, if its train is at the platform */
    const S0=ST[from],tr=S0.trains&&S0.trains.find(o=>o.t.line===line&&o.v),here=(()=>{try{return zoneOf(player.x)===S0.z;}catch(e){return false;}})();
    let ok=false;if(here&&tr&&S0.state){const v=S0.state(tr.t).vis;ok=!!(v&&v.ph==='dwell');}
    if(ok){RAIL2.ov[from+line]={t0:now(),board:true,hold:30};let best=null;
      tr.v.cars.forEach(C=>{const per=line==='LOOP'?[-4.6*.3,4.6*.18]:[-1.1,1.1],f=Math.abs(C.rotation.y)>1?-1:1;per.forEach(dx=>{const x=S0.x+C.position.x+f*dx,d=Math.abs(x-player.x);if(!best||d<best.d)best={x,d};});});
      RD.walk={x0:player.x,z0:player.z,x:best.x,zA:tr.t.pz-.2,zB:tr.t.pz-.75,tr,S0};RD.ph='walk';toast('Doors open · stepping on',1.6);}
    else{RD.ph='toCar';fade(enterCar);}
    if(!raf)raf=requestAnimationFrame(loop);return true;}
  function enterCar(){tripEnsure(Z);const L=RAIL2[RD.line];
    try{IN.seatMats[0].color.set(RD.line==='BR'?0xa8402e:0x2f6f8a);}catch(e){}
    if(!IN.folk[RD.line]){IN.folk[RD.line]=folk(RD.line);}for(const k in IN.folk)IN.folk[k].forEach(C=>C.root.visible=k===RD.line);
    /* the scenery tiles: the first leg's look everywhere; new looks slide in from the front */
    const st=styleFor(RD.line,RD.stops[0]);slots.forEach((sl,i)=>{sl.w=Math.floor((sl.base-0)/SPAN);slotSet(sl,st);});
    Object.values(platCache).forEach(p=>p.visible=false);RD.dep=plat(RD.from,'dep');RD.arr=plat(RD.stops[0],'arr');
    player.x=CX;player.z=.1;if(player.mesh)player.mesh.visible=true;lock();RD.zm0=zm;zm=Math.max(zm,1.6);updateCamera(0,true);
    RD.ph='go';RD.t=0;RD.s=0;RD.s0=0;RD.s1=DL;IN.led(L.name.toUpperCase(),'Next: '+ST[RD.stops[0]].sign);fadeTarget=0;
    toast(L.name+' · next stop '+ST[RD.stops[0]].title,2.2);}
  function arrive(){if(!RD||RD.ending)return;RD.ending=true;const D=ST[RD.to],t=D.tracks.find(t=>t.line===RD.line),R0=RD;
    fade(()=>{try{tripEnsure(D.z);}catch(e){}S.time+=R0.mins;RAIL2.ov[R0.to+R0.line]={t0:now()};S.seenZ=S.seenZ||{};S.seenZ[D.z]=1;
      if(RAIL2.ov[R0.from+R0.line]&&RAIL2.ov[R0.from+R0.line].board)delete RAIL2.ov[R0.from+R0.line];
      player.x=D.x-2+Math.random()*4;player.z=t.pz+(t.p2?.6:.4);if(player.mesh)player.mesh.visible=true;updateCamera(0,true);hideOverlays();
      finish();BW01.arrived(R0.from,R0.to,R0.line,R0.bwOwner);toast(D.title+' · mind the gap!',2.2);save();});}
  function finish(){unsit();if(RD&&RD.zm0!=null)zm=RD.zm0;RD=null;skipUI(false);transit=false;fadeTarget=0;if(player.mesh)player.mesh.visible=true;}
  function loop(){raf=0;if(!RD)return;const tn=now(),dt=Math.min(.25,tn-RD.last);RD.last=tn;try{step(dt);}catch(e){console.error('ride2',e);finish();return;}if(RD)raf=requestAnimationFrame(loop);}
  function step(dt){if(RD.ending){unsit();lock();return;}
    if(RIDEFREE&&riding()){transit=false;freeTick();}else lock();
    if(RD.ph==='walk'){const W=RD.walk,sp=3.4*dt;const tz=RD.t<1?W.zA:W.zB;RD.t+=0;
      const dx=W.x-player.x,dz=(Math.abs(W.x-player.x)<.15?W.zB:W.zA)-player.z,d=Math.hypot(dx,dz);
      if(d<.12){if(Math.abs(W.x-player.x)<.15&&Math.abs(player.z-W.zB)<.15){if(player.mesh)player.mesh.visible=false;const o=RAIL2.ov[RD.from+RD.line];if(o){o.hold=(now()-o.t0)+1.4;}RD.ph='doors';RD.t=0;toast('Doors closing…',1.4);}
        else{player.z=W.zB;}}
      else{const k=Math.min(1,sp/d);player.x+=dx*k;player.z+=dz*k;if(Math.abs(dx)>.05)player.face=dx>0?1:-1;}lock();return;}
    if(RD.ph==='doors'){RD.t+=dt;if(RD.t>4.2){RD.ph='toCar';fade(enterCar);}return;}
    if(RD.ph==='toCar')return;
    if(!IN)return;const pv=RD.s;
    if(RD.ph==='go'){RD.t+=dt;RD.s=RD.s0+sAt(Math.min(RD.t,TLEG));
      if(RD.t>TLEG-TD&&!RD.ann){RD.ann=1;IN.led('Arriving: '+ST[RD.stops[RD.leg]].sign,RD.leg===RD.stops.length-1?'This stop':'');}
      if(RD.t>=TLEG){RD.s=RD.s1;RD.t=0;RD.ann=0;RD.ph=RD.leg===RD.stops.length-1?'final':'dwell';const k=RD.stops[RD.leg];IN.led(ST[k].sign,'Doors opening');
        if(RD.ph==='dwell')toast(ST[k].title+' · stay on board',2);else toast(ST[k].title+' · this is your stop',1.8);}}
    else if(RD.ph==='dwell'){RD.t+=dt;if(RD.t>TDW-.7&&!RD.cl){RD.cl=1;IN.led(ST[RD.stops[RD.leg]].sign,'Doors closing');}
      if(RD.t>=TDW){RD.cl=0;RD.leg++;RD.ph='go';RD.t=0;RD.dep.visible=false;RD.dep=RD.arr;RD.s0=RD.s1;RD.s1=RD.s0+DL;
        RD.arr=plat(RD.stops[RD.leg],'arr');if(RD.arr===RD.dep){RD.arr=plat(RD.stops[RD.leg],'arr2');}
        IN.led(RAIL2[RD.line].name.toUpperCase(),'Next: '+ST[RD.stops[RD.leg]].sign);}}
    else if(RD.ph==='final'){RD.t+=dt;if(RD.t>1.8)arrive();}
    /* doors */
    const dOpen=RD.ph==='dwell'?Math.max(0,Math.min(1,RD.t/.6,(TDW-RD.t)/.6)):RD.ph==='final'?Math.min(1,RD.t/.6):0;
    IN.leaves.forEach(l=>{l.L.position.x=l.dx+l.sd*(IN.DW/4+dOpen*(IN.DW/2-.1));});
    /* the world slides by */
    const s=RD.s,v=(s-pv)/Math.max(dt,1e-3);RD.a=((v-(RD.v||0))/Math.max(dt,1e-3))*.15+(RD.a||0)*.85;RD.v=v;
    const st=styleFor(RD.line,RD.stops[RD.leg]);
    slots.forEach(sl=>{const raw=sl.base-s,w=Math.floor((raw+SPAN/2)/SPAN);if(w!==sl.w){sl.w=w;slotSet(sl,st);}if(sl.g)sl.g.position.x=raw-w*SPAN;});
    const put=(g,x)=>{if(!g)return;g.position.x=x;g.visible=Math.abs(x)<140;};put(RD.dep,RD.s0-s);put(RD.arr,RD.s1-s);
    /* hanging handles swing with the speed changes; a little shake while moving */
    const tt=now();IN.hands.forEach((h,i)=>{h.rotation.x=Math.sin(tt*2.2+i)*.04*Math.min(1,v/V);h.rotation.z=Math.max(-.35,Math.min(.35,RD.a*.03));});
    IN.R.position.y=Math.sin(tt*19)*.012*Math.min(1,v/V);
    for(const k in IN.folk)IN.folk[k].forEach(C=>{try{C.update(dt,0);}catch(e){}});treeEngines.forEach(T=>{try{T.update(tt);}catch(e){}});}
  const _ride=RAIL2.ride;RAIL2.ride=function(from,to,line,mins){if(start(from,to,line,mins))return;return _ride.apply(this,arguments);};
  /* if anything goes wrong, Unstuck still frees Kip */
  try{const _un=unstuck;unstuck=function(){if(RD){RD=null;skipUI(false);}return _un.apply(this,arguments);};}catch(e){}
  window.__RIDE2={start,arrive,get rd(){return RD;},plat,styleTile,DL,TLEG};
  console.log('ride2 lab on');
}catch(e){console.warn('ride2',e);}}
})();
