// ---------- Raid Boss, raid 1: Queen Weaver in the Silk Arena (WO-9 step 1, Paul 21 Dec 2026: 'เริ่ม WO-9 ได้' + 'ในหน้าต่าง raid มีให้เลือกเพื่อน ก่อนเริ่มกด start the challenge') ----------
// Look Lab: RAID_LIVE=false = GM accounts or ?silkarena (remembered qc-silkarena, ?nosilkarena clears). Design: claude/quokka-cafe-raid-dungeon.md,
// work order claude/quokka-cafe-wo9-raid-boss.md. This part: the arena map (EDGEMAP 'silkarena', zone x 7490-7590, no gate: the pub's Raid Boss
// board is the only way in), window.__RAID.enter(id,{allies,practice}) used by the board's team picker (part 188-raidboard), 'Back to the pub',
// the tap points of the fight (help a friend up, cut a friend out of a cocoon, cut a web anchor) and Kip's movement while down / cocooned /
// on sticky web. The fight itself is game-src/brewmaster/raid.js + raid-core.js inside the battle scene (silkarena is a battle zone, part 039).
// Nothing is rewarded or saved yet (step 2 = server record). QA: node tools/qa-raid.mjs (balance sim), tools/__qa-raid-game.mjs (in-game).
var RAID_LIVE=true;
const RAIDL=(()=>{const q=location.search+location.hash;let dev=false;try{if(/[?&#]nosilkarena\b/.test(q))localStorage.removeItem('qc-silkarena');else if(/[?&#]silkarena\b/.test(q))localStorage.setItem('qc-silkarena','1');dev=localStorage.getItem('qc-silkarena')==='1';}catch(e){}
  const R={dev,CX:7540,PUB:[7143.4,-7.6]};
  R.on=()=>{try{return RAID_LIVE||R.dev||isGM();}catch(e){return RAID_LIVE||R.dev;}};
  const API=window.__RAID=window.__RAID||{};
  /* ---------- the arena map ---------- */
  try{if(typeof EDGES!=='undefined'&&EDGES.liveIds&&!EDGES.liveIds.includes('silkarena'))EDGES.liveIds.push('silkarena');}catch(e){}
  const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
  const FIELD=23.2,RING=26.5,GAP=2.6;/* playable field radius, rock ring radius, half width of the south gap */
  const inGap=(x,z)=>z>0&&Math.abs(x)<GAP&&Math.abs(Math.atan2(x,z))<.32;
  const BOULDERS=[[-9,-15.2],[9.6,-15.4],[-18.6,.5],[18.4,.2],[-10,15.6],[9.8,15.6]];
  const ANCH=[[0,-12],[-10.4,6],[10.4,6]];
  const hAt=(x,z)=>{const r=Math.hypot(x,z),n=Math.sin(x*.21)*Math.cos(z*.17)*.25+Math.sin(x*.07+z*.11)*.35;
    if(r<FIELD)return 2.25+n*.12;if(inGap(x,z)&&r<36)return 2.25+n*.1;if(r<RING+2)return 2.4+(r-FIELD)*.25+n*.2;return Math.min(7,3.6+(r-RING-2)*.18+n);};
  let C=null;
  try{if(typeof EDGEMAP!=='undefined'&&EDGEMAP.make)C=EDGEMAP.make({id:'silkarena',cx:R.CX,half:50,title:'Silk Arena',eb:'Raid Boss · Sylvara',bg:'#6f8a58',
    note:'Raid Boss arena · Back to the pub by the south gate',arrive:[0,20],hAt,
    palette:{g0:'#8eaf4e',g1:'#9ebb55',g2:'#aec459',g3:'#becc5f',g4:'#ccd464',dry:'#cfb663',/* Serpentine meadow green as it shows on screen (Paul, 21 Dec 2026): the Terrain Engine shades darker and bluer than the Stream & Falls meadow, so these are matched to Serpentine's screen pixels, not its hex values */dirt:'#7e6345',rock:'#8f918c',path:'#b8a888',pathE:'#a39478',gravel:'#a8a294',sandW:'#c9c7b2',sand:'#d3d0bc',sandB:'#bcb9a5'},
    paths:[{pts:[[0,34],[0,24],[0,18],[-2,9],[1.5,0],[-1,-8]],w:2.2}],
    trees:(()=>{const t=[],r=rnd(77);for(let i=0;i<46;i++){const a=r()*6.283,d=33+r()*14;if(Math.abs(a-Math.PI/2)<.25)continue;t.push({k:r()<.55?'gum':'teatree',x:+(Math.cos(a)*d).toFixed(1),z:+(Math.sin(a)*d).toFixed(1),s:.8+r()*.5});}return t;})(),
    fol:{tuft:.45,flower:.12,bush:.25,tree:0},life:{butterfly:2},
    keepOut:(x,z)=>Math.hypot(x,z)<RING+3||inGap(x,z),
    walk:(x,z)=>{const r=Math.hypot(x,z);if(r<FIELD)return!BOULDERS.some(([bx,bz])=>Math.hypot(x-bx,z-bz)<1.45);return inGap(x,z)&&z<31;},
    build:(R0,C0)=>{try{buildArena(R0,C0);}catch(e){console.warn('silkarena build',e);}},
    tick:(dt,t)=>{try{if(C&&C.silk)C.silk.forEach((s,i)=>{s.rotation.z=Math.sin(t*1.3+i)*.05;});}catch(e){}},
    targets:(TT,C0)=>{try{arenaTargets(TT,C0);}catch(e){}}});}catch(e){console.warn('silkarena map',e);}
  function buildArena(R0,C0){
    const g=C0.gH;
    /* mossy rock ring: rounded stacked boulders (3 shapes, instanced), with a gap to the south */
    const shapes=[0,1,2].map(k=>{const geo=new THREE.SphereGeometry(1,16,12),pos=geo.attributes.position,col=[],r=rnd(31+k*17);const ph=[r()*6,r()*6,r()*6];
      for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);const n=1+.13*Math.sin(x*3.1+ph[0])*Math.cos(z*2.7+ph[1])+.08*Math.sin(y*4.2+ph[2]);x*=n;z*=n;y=y>0?Math.min(y*n,.62+.12*Math.sin(x*2+z)):y*n;pos.setXYZ(i,x,y,z);
        const top=Math.max(0,y-.25)/.5,moss=top>.35&&Math.sin(x*5+z*4+ph[0])>-.2;const v=.5+.08*Math.sin(x*7+z*5);const c=moss?[.36,.48,.24]:[v*.92,v*.94,v*.9];col.push(...c);}
      geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();return geo;});
    const mat=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x1e1e1a});
    const slots=[];{const r=rnd(5);for(let i=0;i<46;i++){const a=i/46*6.283;const x=Math.sin(a)*RING,z=Math.cos(a)*RING;if(inGap(x,z)||Math.abs(Math.atan2(x,z))<.2)continue;slots.push([x,z,a,r()]);if(r()<.55)slots.push([Math.sin(a)*(RING+1.4),Math.cos(a)*(RING+1.4),a,r()]);}}
    const per=[[],[],[]];slots.forEach(s=>per[Math.floor(s[3]*3)%3].push(s));
    const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),P=new THREE.Vector3(),E=new THREE.Euler();
    per.forEach((list,k)=>{const im=new THREE.InstancedMesh(shapes[k],mat,list.length);list.forEach(([x,z,a,v],i)=>{const sx=1.6+v*.9,sy=1.25+v*.7;E.set(0,a+v*2,0);Q.setFromEuler(E);S.set(sx,sy,sx*.85);P.set(x,g(x,z)+sy*.45,z);M4.compose(P,Q,S);im.setMatrixAt(i,M4);});im.castShadow=im.receiveShadow=true;R0.add(im);});
    /* six low boulders inside */
    const bm=new THREE.InstancedMesh(shapes[1],mat,BOULDERS.length);BOULDERS.forEach(([x,z],i)=>{E.set(0,i*1.7,0);Q.setFromEuler(E);S.set(1.25,.85,1.05);P.set(x,g(x,z)+.25,z);M4.compose(P,Q,S);bm.setMatrixAt(i,M4);});bm.castShadow=bm.receiveShadow=true;R0.add(bm);
    /* three silk-wrapped anchor posts and loose silk strands */
    const wood=new THREE.MeshLambertMaterial({color:'#7a5536',emissive:0x1a120a}),silkM=new THREE.MeshLambertMaterial({color:'#f2efe6',emissive:0x2a2a26,side:THREE.DoubleSide,transparent:true,opacity:.92});
    C0.silk=[];
    ANCH.forEach(([x,z],i)=>{const y=g(x,z);const post=new THREE.Mesh(new THREE.CylinderGeometry(.22,.26,2.1,10),wood);post.position.set(x,y+1.05,z);post.castShadow=true;R0.add(post);
      for(let b=0;b<3;b++){const w=new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.12,10),silkM);w.position.set(x,y+.55+b*.45,z);R0.add(w);}
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(.27,.22,.1,10),new THREE.MeshLambertMaterial({color:'#b98a5a'}));cap.position.set(x,y+2.12,z);R0.add(cap);
      for(let s=0;s<3;s++){const a=i*2.1+s*1.9,len=3.2+s*1.1;const pl=new THREE.Mesh(new THREE.PlaneGeometry(.12,len),silkM);const ex=x+Math.sin(a)*len*.5,ez=z+Math.cos(a)*len*.5;pl.position.set(ex,g(ex,ez)+.35+s*.15,ez);pl.rotation.set(-Math.PI/2+.25,0,a);R0.add(pl);C0.silk.push(pl);}});
    /* wooden sign at the south gate */
    try{const sg=DECOKIT.create({gammaOut:true}).build('signwood',null,{text:'SILK ARENA',sub:'Raid Boss · Queen Weaver'});sg.position.set(-3.4,g(-3.4,25.5),25.5);sg.rotation.y=.35;R0.add(sg);}catch(e){}
    /* the field reads as trampled grass with bare patches */
    const dirt=new THREE.MeshLambertMaterial({color:'#8a7052',transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    {const r=rnd(9);for(let i=0;i<9;i++){const a=r()*6.283,d=r()*15,x=Math.sin(a)*d,z=Math.cos(a)*d;const m=new THREE.Mesh(new THREE.CircleGeometry(1.4+r()*2.2,18),dirt);m.rotation.x=-Math.PI/2;m.scale.set(1,.6+r()*.5,1);m.position.set(x,g(x,z)+.03,z);if(window.__RAIDCAM&&window.__RAIDCAM.on)m.visible=false;/* brown discs read as boss marks from the low camera */R0.add(m);}}
  }
  /* ---------- tap points ---------- */
  const NAMES={kip:'Kip',mudge:'Mudge',quill:'Quill',coral:'Coral'};
  function arenaTargets(TT,C0){
    TT.push({x:R.CX,z:27.5,r:1.8,label:'🍺 Back to the pub',act:()=>toPub()});
    const RR=window.__RAIDRUN,core=RR&&RR.core;if(!core||!core.st.started||core.result)return;
    core.M.forEach(m=>{if(!m.ally)return;const x=R.CX+m.x,z=m.z;
      if(m.down)TT.push({x,z,r:2,label:'🤝 Help '+NAMES[m.id]+' up · 5 s',act:()=>{if(RR.act('revive',m.id))toast('Stay close…',1.2);}});
      else if(m.cocoon>0)TT.push({x,z,r:2,label:'✂️ Cut '+NAMES[m.id]+' free · 2 s',act:()=>{if(RR.act('free',m.id))toast('Cutting the silk…',1.2);}});});
    if(core.st.patches.length)core.st.anchors.forEach((a,i)=>{if(!a.cut)TT.push({x:R.CX+a.x,z:a.z,r:2,label:'✂️ Cut the web anchor · 1.5 s',act:()=>{if(RR.act('cut',i))toast('Cutting the anchor…',1.2);}});});
  }
  /* ---------- entry and exit ---------- */
  const JOBKEY={mudge:'guardian',quill:'ranger',coral:'tide'};
  const ALLY=[{id:'mudge',name:'Mudge',role:'Guardian · tank',icon:'🛡️',desc:'Holds the boss on himself (aggro): Shield Roar every 10 s, dodges 80%.',quest:'The Acorn Shield'},
    {id:'quill',name:'Quill',role:'Ranger · damage',icon:'🏹',desc:'Shoots from range, picks off spiderlings, cuts web anchors, dodges 70%.',quest:'Boomerang Season'},
    {id:'coral',name:'Coral',role:'Tide Mage · healer',icon:'💧',desc:'Heals the lowest friend every 7 s and brings one fallen friend back once a fight.',quest:'Songs of the Shell'}];
  const open=()=>{try{return isGM()||(!RAID_LIVE&&R.dev);}catch(e){return !RAID_LIVE&&R.dev;}};
  API.allies=()=>ALLY.map(a=>{let lock=null;try{if(!open()&&!(S.advq&&S.advq.jobs&&S.advq.jobs[JOBKEY[a.id]]))lock='Finish '+a.quest+' first';}catch(e){}return Object.assign({},a,{lock});});
  API.lastTeam=()=>{try{const t=JSON.parse(localStorage.getItem('qc-raidteam')||'null');if(Array.isArray(t))return t;}catch(e){}return null;};
  const oldCan=API.canEnter;
  API.canEnter=id=>{if(id!=='silkarena')return{ok:false,why:'Coming soon'};if(!RAID_LIVE&&R.dev)return{ok:true};return oldCan?oldCan(id):{ok:true};};
  API.live=()=>R.on();
  API.enter=(id,o)=>{if(!R.on())return toast('Raid Boss opens soon',2);if(id!=='silkarena')return toast('Coming soon',1.6);
    const gate=API.canEnter(id);if(!gate.ok)return toast(gate.why,2);
    o=o||{};const allies=[...new Set(o.allies||[])].filter(a=>API.allies().some(x=>x.id===a&&!x.lock)).slice(0,2);try{localStorage.setItem('qc-raidteam',JSON.stringify(allies));}catch(e){}
    window.__RAIDCFG={id,allies,mode:o.mode,practice:!!o.practice,t:Date.now()};
    try{if(window.__RAIDRUN)window.__RAIDRUN.dispose();}catch(e){}
    try{SCENES&&SCENES.show&&SCENES.show('tgorge',4000,true);}catch(e){}
    EDGES.hop(R.CX,20,null,'silkarena');setTimeout(()=>{try{SCENES&&SCENES.hide&&SCENES.hide(900);}catch(e){}},1500);};
  function toPub(){window.__RAIDCFG=null;try{if(window.__RAIDRUN)window.__RAIDRUN.dispose();}catch(e){}EDGES.hop(R.PUB[0],R.PUB[1],null,'fernpub');}
  API.toPub=toPub;R.toPub=toPub;
  /* a game opened in the arena (last-map start) lands at the pub board instead */
  setInterval(()=>{try{if(running&&!transit&&zoneOf(player.x)==='silkarena'&&!window.__RAIDCFG)toPub();}catch(e){}},1500);
  /* ---------- Kip's movement: none while down or cocooned, half on sticky web ---------- */
  try{const up0=updatePlayer;updatePlayer=function(dt){const RR=window.__RAIDRUN;let f=1;try{if(RR&&zoneOf(player.x)==='silkarena')f=RR.kipMove();}catch(e){}
      if(f>=1)return up0.apply(this,arguments);const x=player.x,z=player.z,r=up0.apply(this,arguments);player.x=x+(player.x-x)*f;player.z=z+(player.z-z)*f;return r;};}catch(e){console.warn('raid move',e);}
  try{WREG&&WREG.add&&WREG.add({id:'silkarena',zone:'silkarena',kind:'submap',parent:'fernpub',name:{en:'Silk Arena · Raid Boss',th:'สนามใยไหม · Raid Boss'},status:'lab',safe:false});}catch(e){}
  return R;})();
window.__RAIDL=RAIDL;
