// ---------- Brick Outpost: Brick Town's little port (Look Lab ?outpost; Paul, 13 Dec 2026 'ทำเลย' after the map-expansion plan) ----------
// The world map's Brick Outpost as its own map module (zone 'outpost', x 2770-2890, centre 2830,0), built with the engines like the farm:
// one IslandMap doc (Terrain Engine in red-dirt coast colours, Foliage + Tree Engine gums, saltbush and tea trees, Life Engine gulls,
// pelicans and dolphins) with the real Water Sea Engine bay to the north. On the shore: a timber passenger jetty with the ferry
// moored at its end (Vehicle Engine), a concrete brick wharf with a yellow dockside crane loading a brick barge, Mine Kit brick
// stacks, a brick shed, the ferry terminal and harbour store (Building Kit), a lighthouse and keeper's cottage on the west headland,
// and the shuttle halt (Station Kit platform, nameboard, shelter; the red 2-car Brick Town shuttle waiting on the track).
// Ways in and out: the shuttle (Brick Town station front <-> Outpost halt, fare 3) and the ferry from the jetty to Rottnest
// (HUBS.ferry fare). Rottnest -> Outpost ferry is not added yet (Paul decides with the go-live).
// Look Lab: OUTPOST_LIVE=false; ?outpost turns it on and drops Kip at the halt. window.__OUTPOST.
var OUTPOST_LIVE=true;/* live 13 Dec 2026, locked until Stationmaster Ted's quest opens it (EDGES.open('outpost')) */
const OUTPOST={live:OUTPOST_LIVE,on:(OUTPOST_LIVE||/[?&#]outpost\b/.test(location.search+location.hash))&&typeof TRIPS!=='undefined'&&typeof TRIP_ON!=='undefined'&&TRIP_ON,
  drop:/[?&#]outpost\b/.test(location.search+location.hash),CX:2830,CZ:0,FARE:3};
window.__OUTPOST=OUTPOST;
if(OUTPOST.on)(()=>{try{
  const k='outpost',CX=OUTPOST.CX,CZ=OUTPOST.CZ,T=TRIPS[k]={x1:CX-60,x2:CX+60,z1:-60,z2:40,tour:null,name:'Brick Outpost',title:'Brick Outpost',bg:'#c8784c',note:'Shuttle up to Brick Town, or the ferry home from the jetty.'};
  const G=new THREE.Group();G.name='trip_'+k;G.visible=false;scene.add(G);T.G=G;
  const ARR=[CX,CZ+19.5];
  const K={id:k,x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2,walk:()=>false,h:()=>0,arrive:ARR,van:ARR,targets:null,tick:null,
    zone:{rects:[[T.x1,T.z1,T.x2,T.z2,T.bg]],labels:[[T.title,CX,CZ,1]]}};T.K=K;T.built=false;
  ZONE_DEF[k]={B:{x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2},title:T.title,eb:'Brick Town’s little port',bg:T.bg,rects:K.zone.rects,labels:K.zone.labels};SAFE_SPOTS[k]=[K.arrive];TOWN_NAME[k]=T.title;
  /* ---- layout (local units; land at y 0, sea to the north = -z) ---- */
  const WL=-1.4,N=121,TRK=-.82;
  const JETTY={x1:-5.3,x2:-2.7,z1:-36,z2:-3},WHARF={x1:7,x2:25,z1:-15,z2:-3},DECK=.12;
  const PLAT={x1:-12,x2:12,z1:21.6,z2:25.6},TRZ=26.55;
  const LH={x:-38,z:-34};
  const shoreZ=lx=>-6+2.2*Math.sin(lx*.075)+1.2*Math.sin(lx*.19+1);
  const seg=(px,pz,ax,az,bx,bz)=>{const vx=bx-ax,vz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*vx+(pz-az)*vz)/(vx*vx+vz*vz)));return Math.hypot(px-ax-vx*t,pz-az-vz*t);};
  const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  function hAt(lx,lz){/* doc height: 2 = the land level (y 0), ~0..0.3 beach sand, <0 sea */
    const d=shoreZ(lx)-lz;/* >0 out to sea */
    let h;if(d>6)h=Math.max(-2.6,-(d-6)*.22);else if(d>0)h=.06+(6-d)/6*.16;else h=Math.min(2,.22+(-d)*.45);
    /* the west headland with the lighthouse hill */
    const ha=seg(lx,lz,-28,-4,LH.x,LH.z+2);if(ha<7)h=Math.max(h,Math.min(2,.2+(7-ha)*.4));
    const hl=Math.hypot(lx-LH.x,lz-LH.z);if(hl<8)h=Math.max(h,Math.min(2.6,.3+(8-hl)*.35));
    /* the shuttle track sits in a shallow cutting */
    const dt=Math.abs(lz-TRZ);if(dt<4.2){const tH=.83;const t=sm((dt-2.2)/2);h=Math.min(h,tH+(2-tH)*t);}
    return h;}
  const hm=h=>h>=2?Math.min(.42,(h-2)*.7):h>0?WL+.14+h/2*(1.4-.14):WL+h*.8;/* h 2 -> y 0; beach -> just above the water */
  let I=null,SEA=null,V=null,SK=null,P=null;const solids=[];const box2=(x1,z1,x2,z2)=>solids.push([x1,z1,x2,z2]);
  const onDeck=(lx,lz)=>(lx>JETTY.x1&&lx<JETTY.x2&&lz>JETTY.z1&&lz<JETTY.z2)||(lx>WHARF.x1&&lx<WHARF.x2&&lz>WHARF.z1&&lz<WHARF.z2);
  const gH=(lx,lz)=>{if(onDeck(lx,lz))return DECK;try{return I?I.heightAt(lx,lz):0;}catch(e){return 0;}};
  K.walk=(x,z)=>{const lx=x-CX,lz=z-CZ;if(lx<-56||lx>56||lz<-56||lz>PLAT.z2-.1)return false;for(const s of solids)if(lx>s[0]&&lx<s[2]&&lz>s[1]&&lz<s[3])return false;
    if(onDeck(lx,lz))return true;return gH(lx,lz)>WL+.1;};
  K.h=(x,z)=>{const lx=x-CX,lz=z-CZ;if(lz>PLAT.z1-.2&&lz<PLAT.z2&&lx>PLAT.x1&&lx<PLAT.x2)return 0;return Math.max(WL,gH(lx,lz));};
  const L=c=>new THREE.MeshLambertMaterial({color:c});
  const bx=(par,w,h,d,c,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?L(c):c);m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=m.receiveShadow=true;par.add(m);return m;};
  const cy=(par,r,h,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,10),typeof c==='string'?L(c):c);m.position.set(x,y,z);m.castShadow=true;par.add(m);return m;};
  function plankTex(w,d,base,line){const c=document.createElement('canvas');c.width=128;c.height=128;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,128,128);
    for(let i=0;i<8;i++){x.fillStyle=i%2?'rgba(0,0,0,.06)':'rgba(255,255,255,.05)';x.fillRect(0,i*16,128,16);x.fillStyle=line;x.fillRect(0,i*16+15,128,1);}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/2,d/2);return t;}
  TRIP_BUILD[k]=function(G,K){
    const gq=String((typeof GFX!=='undefined'&&GFX.level)||'').toLowerCase(),lo=gq.startsWith('l'),me=gq.startsWith('m');const GO=renderer.outputEncoding!==THREE.sRGBEncoding;
    const h=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++)h.push(+hAt(i-60,j-60).toFixed(3));
    const trees=[];const tr=(kind,x,z,s)=>trees.push({k:kind,x,z,s});
    /* gums and saltbush round the town edge, tea trees on the headland, a screen of trees past the map's south and side edges */
    [[-50,8],[-46,18],[-52,30],[-40,32],[-30,14],[30,14],[38,8],[46,18],[52,30],[44,34],[-20,34],[20,34],[-56,-6],[56,-4],[50,4]].forEach(([x,z],i)=>tr(i%3?'gum':'pep',x,z,.8+(i%4)*.15));
    [[-24,10],[26,8],[-14,14],[34,22],[-34,22],[12,14],[-44,2],[42,-2]].forEach(([x,z],i)=>tr('saltbush',x,z,.7+(i%3)*.2));
    [[-34,-20],[-40,-24],[-30,-14],[-44,-30],[-32,-30]].forEach(([x,z],i)=>tr('teatree',x,z,.55+(i%2)*.15));
    const doc={v:1,ver:1,town:k,name:'Brick Outpost',sea:0,calm:false,keepPools:false,h,
      paths:[{pts:[[0,20],[0,8],[-4,0],[-4,-4]],w:2,k:'path',kind:'gravel'},{pts:[[0,8],[16,0],[16,-4]],w:2.2,k:'path',kind:'gravel'},{pts:[[-6,2],[-26,-6],[-34,-26]],w:1.2,k:'path'}],
      roads:[],props:[],bld:[],culs:[],biz:[],veh:[],rail:[],trees,fol:{tuft:.45,flower:.15,bush:.35,tree:0},life:{gull:6,pelican:2,dolphin:1,boat:0,kayak:0,flock:1,butterfly:2}};
    const grp=new THREE.Group();grp.name='outpostmap';grp.position.set(CX,0,CZ);G.add(grp);grp.updateMatrixWorld(true);
    try{I=IslandMap.create({doc,parent:grp,cs:1,bscale:.75,merge:true,weld:false,lifeNear:lo?30:44,gammaOut:GO,heightMap:hm,
      terrain:{detail:true,palette:{g0:'#7a6a3a',g1:'#8a7442',g2:'#9a7c48',g3:'#a88450',g4:'#b48c58',dry:'#b8875a',dirt:'#9a4a2a',rock:'#a8735a',path:'#c99a6e',pathE:'#b07e56',gravel:'#a88a6e'}},
      fol:{mix:null,radius:lo?16:24,keepOut:(x,z)=>onDeck(x,z)||(Math.abs(x)<14&&z>16)||(x>4&&x<28&&z>-4&&z<8)||(x>-24&&x<-4&&z>-6&&z<8)},
      lifeScale:lo?.2:me?.35:.55,waterLevel:WL,searocks:false});}catch(e){console.error('outpost islandmap',e);}
    grp.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh)o.receiveShadow=true;});
    try{const F=I.E&&I.E.fol;if(F&&F.setLayer)['reeds','litter','fallingleaves'].forEach(n=>{try{F.setLayer(n,false);}catch(e){}});const Tr=I.E&&I.E.terr;if(Tr&&Tr.setLayer)try{Tr.setLayer('pebbles',false);}catch(e){}}catch(e){}
    try{if(typeof WaterSea!=='undefined'&&I){SEA=WaterSea.create({renderer,scene,camera,heightAt:(x,z)=>I.heightAt(x-CX,z-CZ),bounds:{x0:CX-60,z0:CZ-60,w:120,h:100},heightRes:[384,320],ground:null,level:WL,run:.2,wetScale:.3,size:120,meshSize:420});
      SEA.mesh.name='seaOutpost';SEA.mesh.visible=false;}}catch(e){console.warn('outpost sea',e);}
    const R=new THREE.Group();R.name='outpostBuilt';R.position.set(CX,0,CZ);G.add(R);
    /* ---- the timber jetty and the concrete brick wharf ---- */
    {const jw=JETTY.x2-JETTY.x1,jd=JETTY.z2-JETTY.z1,jm=new THREE.MeshLambertMaterial({map:plankTex(jw,jd,'#b48a5a','#6e4e2e')});
      bx(R,jw,.22,jd,jm,(JETTY.x1+JETTY.x2)/2,DECK-.11,(JETTY.z1+JETTY.z2)/2);
      for(let z=JETTY.z1+.4;z<JETTY.z2-1;z+=3)[JETTY.x1+.15,JETTY.x2-.15].forEach(x=>cy(R,.16,2.4,'#5e4430',x,DECK-1.2,z));
      for(let z=JETTY.z1+.6;z<JETTY.z2-1;z+=6)[JETTY.x1+.1,JETTY.x2-.1].forEach(x=>{cy(R,.12,.4,'#3a3f46',x,DECK+.2,z);});
      [JETTY.x1+.05,JETTY.x2-.05].forEach(x=>bx(R,.08,.08,jd-1,'#6e4e2e',x,DECK+.75,(JETTY.z1+JETTY.z2)/2+.5));
      for(let z=JETTY.z1+1;z<JETTY.z2;z+=2.5)[JETTY.x1+.05,JETTY.x2-.05].forEach(x=>bx(R,.08,.75,.08,'#6e4e2e',x,DECK+.38,z));
      const ww=WHARF.x2-WHARF.x1,wd=WHARF.z2-WHARF.z1;bx(R,ww,1.8,wd,'#a9a293',(WHARF.x1+WHARF.x2)/2,DECK-.92,(WHARF.z1+WHARF.z2)/2);{const dm=new THREE.MeshLambertMaterial({map:plankTex(ww,wd,'#d4cdbd','#b2aa98')});const m=new THREE.Mesh(new THREE.PlaneGeometry(ww,wd),dm);m.rotation.x=-Math.PI/2;m.position.set((WHARF.x1+WHARF.x2)/2,DECK+.005,(WHARF.z1+WHARF.z2)/2);m.receiveShadow=true;R.add(m);}
      bx(R,ww,.06,.25,'#e8c23a',(WHARF.x1+WHARF.x2)/2,DECK+.03,WHARF.z1+.3);
      for(let x=WHARF.x1+1;x<WHARF.x2;x+=4)cy(R,.18,.45,'#3a3f46',x,DECK+.22,WHARF.z1+.5);
      for(let x=WHARF.x1+.5;x<WHARF.x2;x+=2)bx(R,.5,1.3,.18,'#2a2a2a',x,DECK-.8,WHARF.z1-.05);/* tyre fenders */}
    /* ---- the brick barge alongside the wharf, the crane on it, brick stacks (Mine Kit) ---- */
    let crane=null,hook=null,load=null;
    {const B=new THREE.Group();B.position.set(16,WL+.05,-19.2);R.add(B);bx(B,15,1.3,4.2,'#8a3a2a',0,.2,0);bx(B,15.2,.2,4.4,'#3a2a22',0,.9,0);bx(B,14,.4,3.6,'#5a2a1e',0,.95,0);
      const bm=L('#b5523a');for(let i=0;i<5;i++)for(let r=0;r<2;r++)bx(B,1.6,.55+((i+r)%2)*.25,1.2,bm,-5.5+i*2.6,1.4,-.75+r*1.5);
      bx(B,2,1.6,2.6,'#f2efe6',6.4,1.8,0);bx(B,2.2,.15,2.8,'#3a4a5a',6.4,2.65,0);B.userData.t=0;OUTPOST.barge=B;
      crane=new THREE.Group();crane.position.set(16,DECK,-9);R.add(crane);const yl='#e8b52a';
      [[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]].forEach(([x,z])=>bx(crane,.3,5,.3,yl,x,2.5,z));bx(crane,3.6,.4,3.6,yl,0,5.1,0);
      const top=new THREE.Group();top.position.set(0,5.3,0);crane.add(top);bx(top,2.6,1.8,2.2,'#f0c840',0,.9,.4);bx(top,1,.8,.05,'#4d6a7a',0,1.2,-.72);
      const boom=new THREE.Group();boom.position.set(0,1.4,-.6);top.add(boom);bx(boom,.5,.5,11,yl,0,0,-5.3);bx(boom,.3,.3,3,'#7a7a7a',0,0,2.6);bx(boom,1,1,1.2,'#5a5f66',0,-.1,3.8);
      const rope=bx(boom,.04,1,.04,'#222',0,-1,-9.6);hook=new THREE.Group();boom.add(hook);hook.position.set(0,-3,-9.6);bx(hook,.4,.25,.4,'#3a3f46',0,0,0);
      load=new THREE.Group();hook.add(load);bx(load,1.4,.12,1.1,'#8a6a44',0,-.45,0);bx(load,1.2,.6,.9,bm,0,-.1,0);crane.userData={top,boom,rope};
      box2(14.2,-10.8,17.8,-7.2);
      try{const MK=MINEKIT_ENGINE.create({gammaOut:true,heightAt:()=>DECK});MK.root.position.set(0,0,0);R.add(MK.root);
        [[10,-7,0],[11.5,-11,0],[21,-7,.1],[22.5,-11,0],[9,4,.3],[22,4,-.2]].forEach(([x,z,r])=>{try{MK.bricks(x,z,{cols:3,rows:2,ry:r});box2(x-1.8,z-1.4,x+1.8,z+1.4);}catch(e){}});
        MK.root.traverse(o=>{o.__pxSkip=1;});OUTPOST.MK=MK;}catch(e){console.warn('outpost bricks',e);}}
    /* ---- buildings (Building Kit): ferry terminal, harbour store, brick shed, cottages, the lighthouse and keeper's cottage ---- */
    try{const BG=new THREE.Group();R.add(BG);const BK=BuildingKit.create({scene:BG,heightAt:(x,z)=>gH(x,z),gammaOut:GO});
      const b=(o)=>{try{BK.build(o);box2(o.x-o.w/2-.1,o.z-o.d/2-.1,o.x+o.w/2+.1,o.z+o.d/2+.1);}catch(e){console.warn('outpost bld',e);}};
      b({x:-12,z:-1,rot:0,w:6,d:4.4,floors:1,style:'heritage',wall:'#efe2c4',roof:'gable',roofColor:'#2f6a8a',verandah:true,sign:'OUTPOST FERRY'});
      b({x:-21,z:3,rot:0,w:5,d:5,floors:2,style:'shop',wall:'#e3c08c',roof:'flat',verandah:true,awning:'#2f6a8a',sign:'HARBOUR STORE'});
      b({x:16,z:3.5,rot:0,w:9,d:5,floors:1,style:'heritage',wall:'#c8784c',roof:'gable',roofColor:'#9aa0a6',sign:'BRICK SHED'});
      b({x:-30,z:12,rot:Math.PI*.1,w:5,d:5,floors:1,style:'cottage',wall:'#f1e7d2',roof:'gable',roofColor:'#b34a32',verandah:true});
      b({x:28,z:13,rot:-.2,w:5,d:5,floors:1,style:'cottage',wall:'#e3c9a6',roof:'gable',roofColor:'#8f969b',verandah:true});
      b({x:LH.x,z:LH.z,rot:.4,style:'lighthouse',w:2.4,d:2.4,floors:3});
      b({x:LH.x+5,z:LH.z+4,rot:.4,w:3.6,d:3.2,floors:1,style:'cottage',wall:'#f8f6f0',roof:'gable',roofColor:'#c8344a'});
      BG.traverse(o=>{o.__pxSkip=1;});}catch(e){console.warn('outpost buildings',e);}
    /* ---- the shuttle halt (Station Kit) and the boats + train (Vehicle Engine) ---- */
    try{SK=STATIONKIT_ENGINE.create({gammaOut:true,heightAt:(x,z)=>Math.abs(z-TRZ)<2.5?TRK:0,seed:41});R.add(SK.root);
      SK.track(-60,60,TRZ,{y:TRK});SK.platform(PLAT.x1,PLAT.x2,PLAT.z1,PLAT.z2,{faces:[1],face:'brick',h:.82});
      /* only low things in the middle of the platform: it sits between the camera and the port */
      SK.nameboard(-10.4,24.9,'BRICK OUTPOST',{sub:'Shuttle · Brick Town',w:3.2,bg:'#8a2a1e'});SK.nameboard(10.4,24.9,'BRICK OUTPOST',{sub:'Shuttle · Brick Town',w:3.2,bg:'#8a2a1e'});
      SK.bin(4,22.2);SK.bench(-4,22.4,{ry:Math.PI});SK.bench(1,22.4,{ry:Math.PI});
      SK.root.traverse(o=>{o.__pxSkip=1;});}catch(e){console.warn('outpost halt',e);}
    try{const VG=new THREE.Group();R.add(VG);V=VehicleEngine.create({scene:VG,heightAt:(x,z)=>Math.abs(z-TRZ)<2.5?TRK:0,waterLevel:WL,gammaOut:true,seed:5});
      try{V.add('suburban',9,TRZ,{cars:2,color:'#c8402e',accent:'#f2d27a',accent2:'#5a2614'});}catch(e){console.warn('outpost train',e);}
      try{V.add('ferry',-.6,-29,{rot:Math.PI/2});}catch(e){}try{V.add('fishingboat',-8.6,-22,{rot:-Math.PI/2});}catch(e){}try{V.add('fishingboat',30,-20,{rot:.4});}catch(e){}
      VG.traverse(o=>{o.__pxSkip=1;});}catch(e){console.warn('outpost vehicles',e);}
    /* ---- props: lamps, benches, a sign at the halt ---- */
    try{const PG=new THREE.Group();R.add(PG);P=PropsEngine.create({scene:PG,heightAt:(x,z)=>gH(x,z),gammaOut:GO});
      [[-4,1],[4,9],[-9,-4],[9,-2]].forEach(([x,z])=>{try{P.add('lamp',x,z);}catch(e){}});[[-7,-5,0],[3,-5,0]].forEach(([x,z,r])=>{try{P.add('bench',x,z,{rot:r});}catch(e){}});
      try{P.add('sign',4,19,{text:['BRICK','OUTPOST'],rot:-.3});}catch(e){}PG.traverse(o=>{o.__pxSkip=1;});}catch(e){console.warn('outpost props',e);}
    R.traverse(o=>{o.__islKeep=1;});
    /* ---- the crane swings bricks from the wharf stacks onto the barge, over and over ---- */
    K.tick=(dt)=>{const t=performance.now()/1000,nt=typeof NIGHT!=='undefined'?NIGHT:0;
      try{if(crane){const U=crane.userData,c=(t*.12)%1,sw=c<.5?sm(c*2):1-sm((c-.5)*2);U.top.rotation.y=-.2+sw*2.6;const lift=Math.sin(c*Math.PI*2)*.5+.5;
        hook.position.y=-3.2+lift*1.6;U.rope.scale.y=Math.max(.2,-hook.position.y-.2);U.rope.position.y=hook.position.y/2;load.visible=c<.5;}}catch(e){}
      try{if(OUTPOST.barge)OUTPOST.barge.position.y=WL+.05+Math.sin(t*.9)*.05;}catch(e){}
      try{I&&I.update(t,camTarget.x-CX,camTarget.z-CZ,{push:[player.x-CX,player.z-CZ],reveal:[player.x-CX,player.z-CZ,2.6],night:nt});}catch(e){}
      try{V&&V.update&&V.update(dt||.016,{night:nt});}catch(e){}try{SK&&SK.tick&&SK.tick(dt||.016,nt>.5);}catch(e){}try{P&&(P.night=nt,P.update&&P.update(t));}catch(e){}};
    K.targets=TT=>{for(let i=TT.length-1;i>=0;i--)if(/^Tour van|^Ask the guide|^Ferry/.test(TT[i].label||''))TT.splice(i,1);
      TT.push({x:CX-4,z:CZ-33,r:2,label:'⛴️ Ferry · Rottnest Island',act:()=>OUTPOST.ferry()});
      TT.push({x:CX,z:CZ+21.4,r:2,label:'🚃 Shuttle · Brick Town',act:()=>OUTPOST.shuttle()});
      TT.push({x:CX+16,z:CZ-5.6,r:1.8,label:'🏗️ Watch the barge loading',act:()=>say([{who:'Kip',text:'Every one of those bricks is going to Rottnest. Somewhere in that pile is the wall of somebody’s new shop.'}])});
      TT.push({x:CX+LH.x+3,z:CZ+LH.z+5.5,r:1.8,label:'🔭 Lighthouse lookout',act:()=>say([{who:'Kip',text:'Red cliffs on one side, blue water on the other. You can almost see the island from here. Almost.'}])});};
    OUTPOST.I=I;OUTPOST.SEA=SEA;OUTPOST.V=V;OUTPOST.SK=SK;console.log('OUTPOST built');};
  /* ---- the sea pre-pass (like the farm): old water layers hide while the camera is here ---- */
  const OLDW=()=>[typeof water!=='undefined'?water:null,typeof sparkWater!=='undefined'?sparkWater:null,typeof shore!=='undefined'?shore:null,typeof foam!=='undefined'?foam:null,typeof waves!=='undefined'?waves:null,typeof SEA3!=='undefined'?SEA3.sea:null].filter(Boolean);
  const sd=new THREE.Vector3(),sc=new THREE.Color(),sk=new THREE.Color();let seaOn=false;
  function pre(){let on=false;try{on=zoneOf(camTarget.x)===k&&!!SEA;}catch(e){}
    if(on!==seaOn){if(SEA)SEA.mesh.visible=on;OLDW().forEach(o=>{if(on){if(o.__opv===undefined)o.__opv=o.visible;o.visible=false;}else if(o.__opv!==undefined){o.visible=o.__opv;o.__opv=undefined;}});seaOn=on;}
    if(!on)return;OLDW().forEach(o=>{o.visible=false;});try{scene.fog.near=50;scene.fog.far=190;camera.far=Math.max(camera.far,240);camera.updateProjectionMatrix();}catch(e){}
    try{sd.copy(sun.position).sub(sun.target.position);sc.copy(sun.color).multiplyScalar(sun.intensity);sk.copy(hemi.color).multiplyScalar(hemi.intensity);SEA.setSun(sd,sc,sk);}catch(e){}
    SEA.mesh.position.set(Math.round(camTarget.x),0,Math.round(camTarget.z));SEA.pre(performance.now()/1000);}
  (function hook(){if(typeof SEA4==='undefined'||!SEA4.pre){setTimeout(hook,500);return;}const p0=SEA4.pre;SEA4.pre=function(){p0.apply(this,arguments);try{pre();}catch(e){}};})();
  /* ---- in and out ---- */
  function land(x,z,msg){player.bike=false;player.carry=null;player.lying=false;player.x=x;player.z=z;try{player.mesh.position.set(x,groundY(x,z),z);}catch(e){}updateCamera(0,true);hideOverlays();fadeTarget=0;transit=false;if(msg)toast(msg,2.4);}
  function outLocked(){if(/[?&#]outpost\b/.test(location.search+location.hash))return false;try{if(typeof isGM==='function'&&isGM())return false;}catch(e){}if(!/[?&#]edgelock\b/.test(location.search+location.hash))return false;/* all maps open (Paul, 19 Dec 2026) */return !(S.edgeOpen&&S.edgeOpen.outpost);}OUTPOST.locked=outLocked;
  OUTPOST.enter=function(){if(transit||VISIT)return;try{tripEnsure(k);}catch(e){}transit=true;fadeTarget=.95;toast('Shuttle to Brick Outpost…',1.8);
    setTimeout(()=>{land(ARR[0],ARR[1],'⚓ Brick Outpost');S.seenZ=S.seenZ||{};S.seenZ[k]=1;try{save();}catch(e){}},800);};
  OUTPOST.shuttle=function(){const fare=OUTPOST.FARE;openTravel('🚃 Brick Town shuttle','Brick Outpost halt',[{id:'opbrk',name:'Brick Town · Brick Town Station',note:'About 10 min · the red shuttle up the hill',fare,btn:'Ride',
      ride:()=>{try{if(window.__BRICK&&__BRICK.enter){__BRICK.enter();return;}}catch(e){}}}],'One short line between the port and the town.');};
  OUTPOST.ferry=function(){const fare=(typeof HUBS!=='undefined'&&HUBS.ferry.fare)||8;openTravel('⛴️ Outpost ferry','Brick Outpost jetty',[{id:'opisl',name:'Rottnest Island · Thomson Bay',note:'About 50 min · round the north coast',fare,btn:'Board',
      ride:()=>hubGo('ferry','island')}],'The long way home, by sea.');};
  /* Brick Town: the shuttle leaves from beside the station front */
  const BRK=[1949.5,-21.9];
  const _bt=buildTargets;buildTargets=function(){const TT=_bt.apply(this,arguments);try{if(zoneOf(player.x)==='brk'&&Math.hypot(player.x-BRK[0],player.z-BRK[1])<7)
    TT.push({x:BRK[0],z:BRK[1],r:1.6,label:(outLocked()?'🔒 ':'🚃 ')+'Shuttle · Brick Outpost',act:()=>outLocked()?toast((typeof EDGES!=='undefined'&&EDGES.lockMsg&&EDGES.lockMsg.outpost)||'🔒 The Brick Outpost shuttle is not running for you yet. Ask Stationmaster Ted (coming soon).',3):openTravel('🚃 Brick Town shuttle','Brick Town Station',[{id:'brkop',name:'Brick Outpost · the port',note:'About 10 min · down to the sea',fare:OUTPOST.FARE,btn:'Ride',ride:()=>OUTPOST.enter()}],'One short line between the town and the port.')});}catch(e){}return TT;};
  (function go(){if(!OUTPOST.drop)return;try{if(running&&!overlay&&!dlgOpen()&&!transit&&!OUTPOST.went&&(typeof IBMAP==='undefined'||!IBMAP.on||IBMAP.done)){OUTPOST.went=1;OUTPOST.enter();return;}}catch(e){}setTimeout(go,800);})();
}catch(e){console.error('outpost',e);}})();
