// ---------- Train system 2 (Look Lab ?rail2, Paul 12 Dec 2026: 'ทำระบบรถไฟ และสถานี แบบ modular ที่เชื่อมกับ map ต่างๆ ได้เลย') ----------
// Stations are their own small maps (modules), separate from the town maps, each in its own strip of x like the trip maps:
//   r2fre Fremantle Station (x 2095..2155), r2cbd Perth Station (2200..2250), r2vp Victoria Park Station (2300..2350),
//   r2air Airport Central (2400..2450), r2brk Brick Town Station (2500..2550).
// The loop line (Paul: 'วิ่งเป็นวงกลม') runs Fremantle -> Perth -> Victoria Park -> Airport Central -> Fremantle without end: three 3-car
// trains on one shared clock (real seconds), so a train is always somewhere on the loop and each station sees it arrive, wait with its doors
// open, and leave. Brick Town is not on the loop: a 2-car red shuttle branches off at Fremantle Station (Platform 2) <-> Brick Town Station
// (Paul via the map chat, 12 Dec 2026: the Brick Town line starts at Fremantle, not the airport).
// Only the station Kip is in draws its trains; the rest is just the clock, so it costs nothing.
// Access gate = the link between maps: the gate in a station hall takes Kip out into its town map (or says the town opens soon), and the
// station entrance in the town map takes him into the station hall. Town maps never build stations or platforms; they only give
// an arrival spot (STATIONS[k].out) and get an 'Enter … Station' tap point at their old station door (HUBS.train stops).
// Board: tap 'Board' at an open door, pick a stop (one fare, any stop on that line), the screen fades and Kip steps off at that
// station's platform beside the train (no ride scene, Paul 12 Dec 2026). The old city trains (MTR) are off while this runs.
var RAIL2_LIVE=false;/* Look Lab: Paul to approve before it goes live */
const RAIL2={on:RAIL2_LIVE||/[?&#]rail2\b/.test(location.search+location.hash),lab:/[?&#]rail2\b/.test(location.search+location.hash),ov:{},
  LOOP:{ids:['fre','cbd','vp','air'],LEG:28,DW:16,N:3,mins:8,name:'Loop line',cars:3},
  BR:{ids:['fre','brk'],LEG:36,DW:20,N:1,mins:20,name:'Brick Town shuttle',cars:2},TIN:7,TOUT:7,RUN:44};
RAIL2.STATIONS={
  fre:{x:2125,title:'Fremantle Station',sign:'FREMANTLE',town:'freo',townName:'Fremantle',tracks:[{line:'LOOP',z:-4,pz:-2.5},{line:'BR',z:-12,pz:-10.5,p2:1}],floor:'#e9dcc0',wall:'#d9c6a0'},
  cbd:{x:2225,title:'Perth Station',sign:'PERTH',town:'cbd',townName:'Perth CBD',lock:'Perth CBD opens soon',tracks:[{line:'LOOP',z:-4,pz:-2.5}],floor:'#e4e2dc',wall:'#c9c6be'},
  vp:{x:2325,title:'Victoria Park Station',sign:'VICTORIA PARK',town:'vp',townName:'Victoria Park',lock:'Victoria Park opens soon',tracks:[{line:'LOOP',z:-4,pz:-2.5}],floor:'#e6ddd0',wall:'#cdbba4'},
  air:{x:2430,title:'Airport Central',sign:'AIRPORT CENTRAL',town:'air',townName:'Perth Airport',lock:'Perth Airport opens soon',tracks:[{line:'LOOP',z:-4,pz:-2.5}],floor:'#e2e6ea',wall:'#bcc6cf'},
  brk:{x:2525,title:'Brick Town Station',sign:'BRICK TOWN',town:'brk',townName:'Brick Town',tracks:[{line:'BR',z:-4,pz:-2.5,end:1}],floor:'#ecd2b4',wall:'#c8784c'}};
if(RAIL2.on&&typeof TRIPS!=='undefined'&&TRIP_ON&&typeof HUBS!=='undefined')(()=>{try{
  const ST=RAIL2.STATIONS,zid=k=>'r2'+k,CL=6.4,GAP=.25,TW=1.7,TY=-.9;
  if(typeof MTR!=='undefined')MTR.on=false;/* the old per-station city trains step aside */
  const now=()=>performance.now()/1000;
  /* ===== the shared clock: where every train on a line is ===== */
  function lineAt(L,i,t){const n=L.ids.length,SEG=L.LEG+L.DW,C=n*SEG;let vis=null,eta=1e9;
    for(let j=0;j<L.N;j++){const p=((t+j*C/L.N)%C+C)%C,kk=Math.floor(p/SEG),q=p-kk*SEG;
      if(kk===i){if(q<L.DW)vis={ph:'dwell',q};else if(q-L.DW<RAIL2.TOUT&&!vis)vis={ph:'out',u:(q-L.DW)/RAIL2.TOUT};}
      if((kk+1)%n===i&&SEG-q<RAIL2.TIN&&!vis)vis={ph:'in',u:1-(SEG-q)/RAIL2.TIN};
      eta=Math.min(eta,((i*SEG-p)%C+C)%C);}
    return{vis,eta,DW:L.DW};}
  /* travel direction at a station: the loop always runs east; the shuttle comes in from the far end and goes back */
  const dirs=(line,k)=>line==='LOOP'?[1,1]:k==='fre'?[-1,1]:[1,-1];
  const doorsOf=(q,DW)=>Math.max(0,Math.min(1,(q-.4)/.9,(DW-.4-q)/.9));
  /* ===== register each station as its own map ===== */
  Object.keys(ST).forEach(k=>{const S0=ST[k],z=zid(k),CX=S0.x,W=S0.tracks.some(t=>t.p2)?30:25;
    const T=TRIPS[z]={x1:CX-W,x2:CX+W,z1:-30,z2:20,tour:null,name:S0.title,title:S0.title,bg:S0.wall};
    const G=new THREE.Group();G.name='trip_'+z;G.visible=false;scene.add(G);T.G=G;
    const K={id:z,x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2,walk:()=>false,h:()=>0,arrive:[CX,3.6],van:[CX,3.6],targets:null,tick:null,
      zone:{rects:[[T.x1,T.z1,T.x2,T.z2,S0.wall]],labels:[[S0.title,CX,6,1]]}};T.K=K;T.built=false;S0.K=K;S0.z=z;
    ZONE_DEF[z]={B:{x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2},title:S0.title,eb:'Train station',bg:S0.wall,rects:K.zone.rects,labels:K.zone.labels};SAFE_SPOTS[z]=[K.arrive];TOWN_NAME[z]=S0.title;
    TRIP_BUILD[z]=(G,K)=>buildStation(k,G,K);});

  /* ===== look ===== */
  const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c;};
  const tx=(c,rx,ry)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.magFilter=THREE.NearestFilter;return t;};
  const LM=o=>new THREE.MeshLambertMaterial(o),B=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
  const put=(g,geo,mat,x,y,z,o)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(o){if(o.ry)m.rotation.y=o.ry;if(o.rx)m.rotation.x=o.rx;if(o.rz)m.rotation.z=o.rz;}
    m.castShadow=!(o&&o.ns);m.receiveShadow=true;m.__pxSkip=1;g.add(m);return m;};
  const sign=(lines,w,h,bg,fg,sz)=>tx(cv(w,h,(x)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
    lines.forEach((l,i)=>{x.font=(i?'':'bold ')+Math.round((sz||h*.5)*(i?.62:1))+'px sans-serif';x.fillText(l,w/2,h*(lines.length>1?(i?.74:.36):.52));});}));
  /* a train: cars of CL with doors on both sides that slide open */
  function mkTrain(cars,body,stripe,label){const g=new THREE.Group();g.__pxSkip=1;const tr={g,leaves:[],len:cars*CL+(cars-1)*GAP};const Y0=.34,H=1.7;
    const bodyM=LM({color:body}),strM=LM({color:stripe}),winM=LM({color:0x2b3a46}),roofM=LM({color:0xb8bec4}),darkM=LM({color:0x30343a}),leafM=LM({color:0xd8dde2}),
      headM=new THREE.MeshBasicMaterial({color:0xfff2c8}),tailM=new THREE.MeshBasicMaterial({color:0xff4030});
    for(let ci=0;ci<cars;ci++){const cx=(ci-(cars-1)/2)*(CL+GAP);put(g,B(CL,H,TW),bodyM,cx,Y0+H/2,0);put(g,B(CL+.02,.16,TW+.02),strM,cx,Y0+.5,0,{ns:1});
      put(g,B(CL-.6,.52,TW+.02),winM,cx,Y0+1.2,0,{ns:1});put(g,B(CL-.2,.14,TW-.2),roofM,cx,Y0+H+.07,0);
      [-2.2,2.2].forEach(b=>{put(g,B(1.4,.24,TW-.3),darkM,cx+b,.24,0,{ns:1});});
      [-1.6,1.6].forEach(d=>[-1,1].forEach(side=>[-1,1].forEach(s=>{const lf=put(g,new THREE.PlaneGeometry(.56,1.4),leafM,cx+d+s*.28,Y0+.78,side*(TW/2+.02),{ry:side<0?Math.PI:0,ns:1});lf.userData={base:cx+d+s*.28,s};tr.leaves.push(lf);})));
      if(ci<cars-1)put(g,B(GAP+.1,1.3,1.1),darkM,cx+CL/2+GAP/2,Y0+.8,0,{ns:1});}
    [-1,1].forEach(e=>{const ex=e*tr.len/2;put(g,B(.1,.9,TW-.2),winM,ex,Y0+1.15,0,{ns:1});[-.5,.5].forEach(zz=>{put(g,B(.06,.12,.2),headM,ex+e*.04,Y0+.55,zz,{ns:1});put(g,B(.06,.1,.12),tailM,ex+e*.04,Y0+.38,zz,{ns:1});});});
    if(label){const lm=LM({map:sign([label],128,16,'#'+new THREE.Color(body).getHexString(),'#ffffff',12)});[-1,1].forEach(s=>put(g,new THREE.PlaneGeometry(2,.25),lm,0,Y0+.82,s*(TW/2+.03),{ry:s<0?Math.PI:0,ns:1}));}
    return tr;}
  function setDoors(tr,u){for(const lf of tr.leaves)lf.position.x=lf.userData.base+lf.userData.s*.54*u;}

  /* ===== build one station map ===== */
  function buildStation(k,G,K){const S0=ST[k],CX=S0.x;G.__pxSkip=1;const two=S0.tracks.some(t=>t.p2);const HW=two?28:23;
    const floorM=LM({map:tx(cv(32,32,(x)=>{x.fillStyle=S0.floor;x.fillRect(0,0,32,32);x.fillStyle='rgba(0,0,0,.07)';x.fillRect(0,15,32,1);x.fillRect(15,0,1,32);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(0,0,32,1);}),1,1)});
    floorM.map.repeat.set(1/2,1/2);
    const concM=LM({color:0xcfccc4}),yelM=LM({color:0xf2c230}),wallM=LM({color:S0.wall}),trimM=LM({color:0xf4efe2}),darkM=LM({color:0x3a3f46}),
      ballM=LM({map:tx(cv(32,32,(x)=>{x.fillStyle='#8a8174';x.fillRect(0,0,32,32);for(let n=0;n<160;n++){x.fillStyle=['#7a7266','#9d9486','#6c645a','#a8a092'][n%4];x.fillRect(Math.random()*32|0,Math.random()*32|0,2,1);}}),1,1)}),
      railM=LM({color:0x6a625a}),sleepM=LM({color:0x5a4636}),roofM=LM({color:0x2f5f6e}),postM=LM({color:0xe8e4da}),woodM=LM({color:0x9a6a42}),glassM=LM({color:0x9fd0e0,transparent:true,opacity:.55});
    /* ground at track level all round, the mist walls past the edge (like the camp) */
    put(G,new THREE.PlaneGeometry(HW*2+6,50),LM({color:0x8a8478}),CX,TY-.02,-5,{rx:-Math.PI/2,ns:1});
    {const mk=(w,h)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:0xe9ecee,fog:false}));
      [[CX-HW-1,-5,Math.PI/2,50],[CX+HW+1,-5,-Math.PI/2,50],[CX,-22,0,HW*2+2]].forEach(([x,z,ry,w])=>{const m=mk(w,40);m.position.set(x,8,z);m.rotation.y=ry;m.__pxSkip=1;G.add(m);});}
    /* tracks: ballast, sleepers, rails, overhead wire */
    S0.tracks.forEach(t=>{const L=HW*2+2;put(G,B(L,.3,2.6),ballM,CX,TY-.12,t.z,{ns:1});
      for(let x=-HW;x<HW;x+=.8)put(G,B(.22,.08,2.2),sleepM,CX+x,TY+.06,t.z,{ns:1});[-.72,.72].forEach(o=>put(G,B(L,.1,.1),railM,CX,TY+.15,t.z+o,{ns:1}));
      put(G,B(L,.04,.04),darkM,CX,TY+3.5,t.z,{ns:1});
      if(t.end){const ex=CX+HW-3;put(G,B(.5,.8,2.2),LM({color:0xc03a2a}),ex,TY+.5,t.z);put(G,B(.6,.16,2.3),yelM,ex,TY+.9,t.z,{ns:1});}});
    /* platforms: Platform 1 south of the first track (with the hall behind it); Airport Central adds an island Platform 2 */
    const plats=[{x1:CX-15,x2:CX+15,z1:-3,z2:1.6}];if(two)plats.push({x1:CX-15,x2:CX+15,z1:-11,z2:-5});
    plats.forEach((p,i)=>{const w=p.x2-p.x1,d=p.z2-p.z1;put(G,B(w,-TY,d),concM,(p.x1+p.x2)/2,TY/2,(p.z1+p.z2)/2);
      put(G,new THREE.PlaneGeometry(w,d),floorM,(p.x1+p.x2)/2,.01,(p.z1+p.z2)/2,{rx:-Math.PI/2,ns:1});
      const edges=i===0?[p.z1+.18]:[p.z1+.18,p.z2-.18];edges.forEach(ez=>put(G,B(w,.02,.22),yelM,(p.x1+p.x2)/2,.025,ez,{ns:1}));
      /* no canopy roof: the camera looks down at 45 degrees and a roof hid Kip and the trains; lamp posts instead */
      const cz=(p.z1+p.z2)/2,lz=i===0?p.z2-.25:cz;for(let x=p.x1+2.5;x<=p.x2-2;x+=6.5){put(G,B(.12,2.6,.12),darkM,x,1.3,lz,{ns:1});put(G,B(.5,.14,.3),darkM,x,2.6,lz,{ns:1});put(G,B(.4,.06,.22),new THREE.MeshBasicMaterial({color:0xfff1c0}),x,2.52,lz,{ns:1});}
      /* benches and the station name */
      [-9,-2,5,11].forEach(o=>{const bx=CX+o,bz=i===0?p.z2-.55:cz;put(G,B(1.6,.08,.45),woodM,bx,.48,bz);put(G,B(1.6,.4,.06),woodM,bx,.72,bz+.22,{ns:1});[-.65,.65].forEach(l=>put(G,B(.06,.46,.4),darkM,bx+l,.23,bz,{ns:1}));});
      const nm=LM({map:sign([S0.sign,i===0&&!two?'Platform 1':i===0?'Platform 1 · Loop line':'Platform 2 · Brick Town shuttle'],256,48,'#23457a','#ffffff',22)});
      [-6,8].forEach(o=>{put(G,B(3.2,.6,.06),nm,CX+o,2.2,lz,{ns:1});[-1.4,1.4].forEach(e=>put(G,B(.08,2.2,.08),darkM,CX+o+e,1.1,lz-.05,{ns:1}));});});
    /* the hall: floor, walls, ticket machines, the access gate row and the street door */
    {put(G,B(18,-TY,3.6),concM,CX,TY/2,3.4);put(G,new THREE.PlaneGeometry(18,3.6),floorM,CX,.012,3.4,{rx:-Math.PI/2,ns:1});
      /* the hall stays open on the camera side (a front wall hid Kip); a low kerb and planters mark the street edge */
      [-9.15,9.15].forEach(o=>put(G,B(.3,1.1,5.6),wallM,CX+o,.55,4.2));put(G,B(18.6,.35,.3),wallM,CX,.17,6.9);
      [-4.5,4.5].forEach(o=>{put(G,B(1.6,.5,.6),wallM,CX+o,.25,6.5);put(G,new THREE.IcosahedronGeometry(.45,1),LM({color:0x5f8a4a}),CX+o-.4,.75,6.5);put(G,new THREE.IcosahedronGeometry(.4,1),LM({color:0x6f9a52}),CX+o+.4,.7,6.5);});
      [-7.6,-6.4].forEach(o=>{put(G,B(.8,1.5,.5),LM({color:0x2f6f8f}),CX+o,.75,6.4);put(G,B(.5,.4,.04),LM({color:0x9fe0f0}),CX+o,1.15,6.14,{ns:1});});
      /* access gates: paddle gates across the hall with a wide gate in the middle */
      const gz=5.2,gm=LM({color:0x4a5058}),pm=LM({color:0xe04a3a,transparent:true,opacity:.85});
      for(let i=-4;i<=4;i++){const gx=CX+i*1.4;if(i===0)continue;put(G,B(.28,1,1.1),gm,gx,.5,gz);put(G,B(.3,.06,1.12),LM({color:0x50d070}),gx,1.02,gz,{ns:1});if(Math.abs(i)<4)put(G,B(.5,.5,.04),pm,gx+.42,.6,gz,{ns:1});}
      put(G,B(.28,1,1.1),gm,CX-.7,.5,gz);put(G,B(.28,1,1.1),gm,CX+.7,.5,gz);
      const gs=LM({map:sign([S0.lock?S0.townName+' · opens soon':'Exit · '+S0.townName],256,32,S0.lock?'#7a7a7a':'#1f7a4a','#ffffff',18)});put(G,B(3.6,.45,.06),gs,CX,2.4,gz,{ns:1});}
    /* the back wall behind the far track */
    {const bz=Math.min(...S0.tracks.map(t=>t.z))-2.4;put(G,B(HW*2+2,4.2,.6),wallM,CX,TY+2.1,bz);put(G,B(HW*2+2,.25,.7),trimM,CX,TY+4.25,bz,{ns:1});
      const big=LM({map:sign([S0.title.toUpperCase()],256,32,'#f4efe2','#23457a',20)});put(G,B(9,1,.08),big,CX,TY+3.1,bz+.34,{ns:1});}
    /* departure boards (canvas, refreshed every second) */
    const boards=[];S0.tracks.forEach(t=>{const c=document.createElement('canvas');c.width=192;c.height=64;const tex=new THREE.CanvasTexture(c);tex.magFilter=THREE.NearestFilter;
      const bz=t.p2?-8:1.0;const m=put(G,B(2.6,.86,.08),LM({map:tex,emissive:0xffffff,emissiveIntensity:.25}),CX-12,2.35,bz,{ns:1});put(G,B(.1,2.3,.1),darkM,CX-12,1.15,bz-.06,{ns:1});boards.push({t,c,tex,last:''});});
    /* trains: one model per track, placed by the clock */
    const trains=S0.tracks.map(t=>{const L=RAIL2[t.line];const tr=L.cars===3?mkTrain(3,0xf4f4f0,0x1d8a8a,'LOOP LINE'):mkTrain(2,0xc8402e,0xf4d040,'BRICK TOWN');tr.g.position.set(CX,TY,t.z);tr.g.visible=false;G.add(tr.g);return{t,tr};});
    /* walking: the platforms and the hall, never past the yellow line */
    K.walk=(x,z)=>{if(x>CX-8.8&&x<CX+8.8&&z>1.4&&z<4.85)return true;for(let i=0;i<plats.length;i++){const p=plats[i];if(x>p.x1+.3&&x<p.x2-.3&&z>p.z1+.45&&z<p.z2-(i?.45:0))return true;}return false;};
    K.arrive=[CX,3.6];SAFE_SPOTS[S0.z]=[K.arrive];
    const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
    S0.state=t=>{const L=RAIL2[t.line],i=L.ids.indexOf(k);const ov=RAIL2.ov[k+t.line];let r=lineAt(L,i,now());
      if(ov){const e=now()-ov.t0;if(e<5)r={vis:{ph:'dwell',q:L.DW-5+e},eta:r.eta,DW:L.DW};else if(e<5+RAIL2.TOUT)r={vis:{ph:'out',u:(e-5)/RAIL2.TOUT},eta:r.eta,DW:L.DW};else delete RAIL2.ov[k+t.line];}
      return r;};
    let bt=0;
    K.tick=(dt)=>{const D=RAIL2.RUN;for(const {t,tr} of trains){const r=S0.state(t),v=r.vis,[ad,dd]=dirs(t.line,k);
        if(!v){tr.g.visible=false;continue;}tr.g.visible=true;let x=CX,u=0;
        if(v.ph==='in')x=CX-ad*D*(1-v.u)*(1-v.u);else if(v.ph==='out')x=CX+dd*D*v.u*v.u;else u=doorsOf(v.q,r.DW);
        tr.g.position.x=x;setDoors(tr,u);}
      bt-=dt;if(bt<=0){bt=1;for(const b of boards){const L=RAIL2[b.t.line],r=S0.state(b.t),i=L.ids.indexOf(k),n=L.ids.length;
          const dest=b.t.line==='LOOP'?ST[L.ids[(i+1)%n]].sign:ST[L.ids[(i+1)%n]].sign;const v=r.vis;
          const st=v&&v.ph==='dwell'?'BOARDING NOW':v&&v.ph==='in'?'ARRIVING':v&&v.ph==='out'?'DEPARTED':'in '+fmt(r.eta);const key=st+dest;if(key===b.last)continue;b.last=key;
          const x=b.c.getContext('2d');x.fillStyle='#11161c';x.fillRect(0,0,192,64);x.fillStyle='#ffb020';x.font='bold 13px monospace';x.textAlign='left';
          x.fillText(L.name.toUpperCase(),8,16);x.fillStyle='#f0f0e0';x.font='12px monospace';x.fillText('Next stop: '+dest,8,36);x.fillStyle=v&&v.ph==='dwell'?'#60e080':'#ffb020';x.fillText(st,8,54);b.tex.needsUpdate=true;}}};
    /* tap points: board, wait, stairs between platforms, the gate out */
    K.targets=TT=>{for(let i=TT.length-1;i>=0;i--)if(/^Tour van|^Ask the guide/.test(TT[i].label||''))TT.splice(i,1);
      for(const {t,tr} of trains){const r=S0.state(t),v=r.vis,L=RAIL2[t.line];
        const onIt=Math.abs(player.z-t.pz)<2.2+(t.p2?0:1.2)&&(t.p2?player.z<-4.5:player.z>-3.5);if(!onIt)continue;
        if(v&&v.ph==='dwell'&&doorsOf(v.q,r.DW)>.85){for(let ci=0;ci<L.cars;ci++){const cx=CX+(ci-(L.cars-1)/2)*(CL+GAP);TT.push({x:cx,z:t.pz,r:2.6,label:'Board · '+L.name+' · pick a stop',act:()=>boardMenu(k,t.line)});}}
        else TT.push({x:CX,z:t.pz+.4,r:9,disabled:true,label:v&&v.ph==='in'?'Train arriving · stand behind the yellow line':v&&v.ph==='out'?'Train leaving · next in '+fmt(r.eta):L.name+' · next train in '+fmt(r.eta),act:()=>{}});}
      if(two){TT.push({x:CX+13,z:0,r:1.6,label:'Stairs · Platform 2 · Brick Town shuttle',act:()=>hop(CX+13,-8,'Platform 2 · Brick Town shuttle')});
        TT.push({x:CX+13,z:-8,r:1.6,label:'Stairs · Platform 1 · Loop line and exit',act:()=>hop(CX+13,-.2,'Platform 1 · Loop line')});}
      TT.push({x:CX,z:4.4,r:1.7,label:S0.lock?'Gate · '+S0.lock:'Gate · out to '+S0.townName,act:()=>gateOut(k)});};}

  /* ===== moving between maps ===== */
  function fadeTo(x,z,msg,fn){if(transit||VISIT)return;transit=true;fadeTarget=.95;player.bike=false;player.carry=null;player.lying=false;
    setTimeout(()=>{try{if(fn)fn();}catch(e){console.error(e);}player.x=x;player.z=z;updateCamera(0,true);hideOverlays();fadeTarget=0;transit=false;if(msg)toast(msg,2.2);save();},700);}
  function hop(x,z,msg){fadeTo(x,z,msg);}
  /* the town end of each gate: where Kip comes out, and the spot in the town that leads back in */
  function townSpot(k){const S0=ST[k];if(k==='brk'){try{tripEnsure('brk');}catch(e){}const P=TRIPS.brk;return P&&P.K?P.K.arrive:[1945,-22];}
    const st=HUBS.train.stops[S0.town];return st?hqTpSpot(st.x,st.z):SAFE_SPOTS[S0.town]?SAFE_SPOTS[S0.town][0]:[0,0];}
  function gateOut(k){const S0=ST[k];if(S0.lock){toast('🚧 '+S0.lock+'. You can still ride the trains from here.',2.6);return;}
    if(typeof PASS_ZONES!=='undefined'&&PASS_ZONES.includes(S0.town)&&typeof needPass==='function'&&needPass(S0.town))return;
    if(k==='brk'&&window.__BRICK&&typeof __BRICK.enter==='function'){__BRICK.enter();return;}/* Brick Town's own way in: builds the map, Kip at the station front */
    const [x,z]=townSpot(k);fadeTo(x,z,S0.townName,()=>{S.seenZ=S.seenZ||{};S.seenZ[S0.town]=1;});}
  /* for other parts (the world map): which line joins two stations, and a paid trip between them */
  function lineFor(a,b){for(const ln of['LOOP','BR'])if(RAIL2[ln].ids.includes(a)&&RAIL2[ln].ids.includes(b))return ln;return null;}
  function trip(a,b){const ln=lineFor(a,b);if(!ln||a===b)return false;const L=RAIL2[ln],n=L.ids.length,s=((L.ids.indexOf(b)-L.ids.indexOf(a))%n+n)%n;
    if(!pay(HUBS.train.fare))return false;hideOverlays();ride(a,b,ln,s*L.mins);return true;}
  RAIL2.enter=function(k){const S0=ST[k];if(!S0)return;try{tripEnsure(S0.z);}catch(e){}fadeTo(S0.x,3.6,S0.title+' · tap the gate to go back out',()=>{try{tripEnsure(S0.z);}catch(e){}});};
  /* boarding: pick a stop on this line; Kip steps off at that platform beside the train */
  function boardMenu(k,line){const L=RAIL2[line],i=L.ids.indexOf(k),n=L.ids.length,H=HUBS.train;
    const opts=[];for(let s=1;s<n;s++){const d=L.ids[(i+s)%n];opts.push({id:'r2'+d,name:ST[d].title,note:'About '+(s*L.mins)+' min'+(n>2?' · '+s+(s>1?' stops':' stop'):''),fare:H.fare,lock:null,ride:()=>ride(k,d,line,s*L.mins)});}
    openTravel('Where to?',ST[k].title+' · '+L.name,opts,line==='LOOP'?'One fare, any stop on the loop. The train keeps going round.':'The Brick Town line runs between Fremantle and Brick Town.');}
  function ride(from,to,line,mins){const D=ST[to],t=D.tracks.find(t=>t.line===line);if(typeof rideLog==='function')rideLog('train',to);toast('Doors closing…',1.4);
    fadeTo(D.x-2+Math.random()*4,t.pz+(t.p2?.6:.4),D.title+' · mind the gap!',()=>{try{tripEnsure(D.z);}catch(e){}S.time+=mins;RAIL2.ov[to+line]={t0:now()};S.seenZ=S.seenZ||{};S.seenZ[D.z]=1;});}
  /* ===== in the town maps: the old station door becomes the way into the station map ===== */
  {const _ct=cbdTargets;cbdTargets=function(T){_ct(T);let zq;try{zq=zoneOf(player.x);}catch(e){return;}
    for(let i=T.length-1;i>=0;i--){const l=T[i]&&T[i].label;if(typeof l==='string'&&(l.indexOf(HUBS.train.many+' · ')===0||l.indexOf('Train to the Airport')===0||l.indexOf('Train to Perth Station')===0))T.splice(i,1);}
    for(const k in ST){const S0=ST[k];if(S0.town!==zq)continue;const st=HUBS.train.stops[S0.town];if(!st)continue;
      T.push({x:st.x,z:st.z,r:1.6,label:'Enter '+S0.title+' · trains',act:()=>RAIL2.enter(k)});}};}
  window.__RAIL2=RAIL2;Object.assign(RAIL2,{lineAt,ride,gateOut,boardMenu,lineFor,trip});
  /* the lab: once a game is running, drop Kip in Fremantle Station's hall (once per page load) */
  (function go(){if(!RAIL2.lab)return;try{if(running&&!overlay&&!dlgOpen()&&!transit&&typeof player!=='undefined'&&!RAIL2.went&&(typeof IBMAP==='undefined'||!IBMAP.on||IBMAP.done)){RAIL2.went=1;RAIL2.enter('fre');return;}}catch(e){}setTimeout(go,800);})();
}catch(e){console.error('rail2',e);}})();
