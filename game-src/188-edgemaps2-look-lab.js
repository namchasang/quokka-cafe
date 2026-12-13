// ---------- Edge maps, round 2 (Look Lab ?edges; Paul, 13 Dec 2026: 'จากนั้นทำข้อ 6'; plan claude/quokka-cafe-map-expansion-plan.md) ----------
// The remaining sides from the plan, one small engine map each (EDGEMAP.make, part 188-edges-look-lab), each with one landscape,
// one landmark and its own thing to do:
//   sjar   Serpentine · Jarrah Forest (north)  tall forest, log bridge, birdwatching card (5 birds -> reward)
//   sdam   Serpentine · Dam Lookout (east)     reservoir, dam wall, lookout deck; kayak race (3 a real day), deep freshwater fishing
//   sscarp Serpentine · Scarp Lookout (west)   the hills' edge over the coastal plain; telescope, night-sky bench
//   bflow  Brick Town · Wildflower Plains (west) everlasting daisies, granite outcrop with a rock pool; 3 photo spots, honey stall
//   fleigh Fremantle · Leighton Beach (north)  dunes and surf; surf session (3 a real day), beach clean-up (6 spots a real day)
//   fmole  Fremantle · Harbour Moles (west)    breakwater to a little lighthouse, port cranes and a ship across the water; ship spotting, deep fishing
//   cnb    Perth · Northbridge (north of cbd2) lanes, night-market stalls, street-art walls; cooking contest after 18:00, mural photo hunt
//   cep    Perth · East Perth Cove (east)      marina cove, boardwalk, houseboats; stand-up paddle (2 a real day), morning jog
//   ckp    Perth · Kings Park (west)           botanic garden, treetop walkway, city lookout over the river; garden photo, picnic
// Perth Airport's sides wait for its main map. All Look Lab (EDGES_LIVE=false).
if(typeof EDGES!=='undefined'&&EDGES.on)(()=>{try{
  const RD=()=>{try{return RDAY();}catch(e){return Math.floor(Date.now()/864e5);}};
  const pay=(n,why)=>{S.coins=(S.coins||0)+n;try{save();}catch(e){}toast('+'+n+' coins · '+why,2.6);};
  const reg=(m)=>{try{window.__WORLD&&__WORLD.add(Object.assign({kind:'stop',tier:'free',status:EDGES.live?'live':'lab',lab:'?edge='+m.id,soon:m.name.en+' opens soon',unlock:'always',gates:[]},m));}catch(e){}};
  const say1=(who,text)=>say([{who,text}]);const nt=()=>typeof NIGHT!=='undefined'?NIGHT:0;
  /* a daily activity: n times a real day, a fade, then a result */
  const daily=(key,n,busy,fn)=>()=>{S.e2=S.e2||{};const d=RD(),k=S.e2[key]||(S.e2[key]={d:-1,c:0});if(k.d!==d){k.d=d;k.c=0;}if(k.c>=n){say1('Kip',busy);return;}k.c++;transit=true;fadeTarget=.95;setTimeout(()=>{fadeTarget=0;transit=false;try{fn();}catch(e){}save();},1400);};
  const race=(what)=>{const p=Math.random()<.35?1:Math.random()<.6?2:3;pay([0,rw(40),rw(18),rw(8)][p],what+' · '+['','1st','2nd','3rd'][p]);};
  const rnd=(seed)=>{let s=seed;return()=>{s=(s*16807)%2147483647;return s/2147483647;};};
  const scatter=(seed,n,kinds,skip,sz)=>{const r=rnd(seed),t=[];for(let i=0;i<n;i++){const x=-46+r()*92,z=-46+r()*92;if(skip&&skip(x,z))continue;t.push({k:kinds[i%kinds.length],x,z,s:(sz||.7)+r()*.5});}return t;};
  const GREEN={g0:'#5f7a3a',g1:'#6e8a44',g2:'#7a924c',g3:'#8a9a56',g4:'#96a25e',dry:'#a89a62',dirt:'#7a5a3a',rock:'#8a8378',path:'#b49a72',pathE:'#9a805a',gravel:'#a89a84'};
  const RED={g0:'#7a6a3a',g1:'#8a7442',g2:'#9a7c48',g3:'#a88450',g4:'#b48c58',dry:'#b8875a',sandW:'#b8643c',sand:'#c86a3e',sandB:'#b85a32',dirt:'#9a4a2a',rock:'#a8735a',path:'#c99a6e',pathE:'#b07e56',gravel:'#a88a6e'};
  const COAST={g0:'#7a8a4a',g1:'#86925a',g2:'#929a62',g3:'#9aa26a',g4:'#a6aa72',dry:'#c8b888',sandW:'#efe6d2',sand:'#f4ecda',sandB:'#e6dcc6',path:'#d8ccb0',pathE:'#b8aa8a',gravel:'#c0b49a',rock:'#a8a090'};
  const sign=(C,x,z,t,r)=>C.prop('sign',x,z,{text:t,rot:r||0,w:2.4});
  /* photo set: tap each spot once to fill a card; the last one pays */
  const photoSet=(key,spots,title,reward)=>spots.map(([x,z,name])=>({x,z,name,act:()=>{S.e2=S.e2||{};const st=S.e2[key]||(S.e2[key]={});if(st[name]){toast('📷 Already in your '+title,1.6);return;}st[name]=1;
    const n=spots.filter(s=>st[s[2]]).length;toast('📷 '+name+' · '+n+'/'+spots.length+' '+title,2.4);if(n===spots.length&&!st.__done){st.__done=1;setTimeout(()=>pay(rw(reward),title+' complete'),1200);}save();}}));

  /* ======================= Serpentine · Jarrah Forest (north) ======================= */
  {const BIRDS=[[-20,-10,'Red-tailed black cockatoo'],[16,-24,'Splendid fairy-wren'],[-30,18,'Western yellow robin'],[28,10,'Laughing kookaburra'],[2,-36,'New Holland honeyeater']];
    const creek=lx=>-2+4*Math.sin(lx*.05);
    const C=EDGEMAP.make({id:'sjar',cx:3950,half:50,title:'Serpentine · Jarrah Forest',eb:'Tall forest north of the falls',bg:'#3e5a2a',palette:GREEN,arrive:[0,40],
      hAt:(lx,lz)=>2+.6*Math.sin(lx*.08)*Math.cos(lz*.07)+(lz<-20?(-20-lz)*.05:0)-(Math.abs(lz-creek(lx))<2?.5:0),
      paths:[{pts:[[0,46],[-4,20],[6,0],[0,-20],[-10,-44]],w:1.4}],
      trees:scatter(41,150,['gum','gum','pep','wattle'],(x,z)=>Math.abs(x-(z>0?-4+(46-z)*.0:6))<4&&false||Math.hypot(x,z-creek(x))<2.5,1),
      fol:{tuft:.6,flower:.25,bush:.6,tree:0},life:{flock:4,butterfly:4,kangaroo:1},
      keepOut:(x,z)=>{const P=[[0,46],[-4,20],[6,0],[0,-20],[-10,-44]];for(let i=0;i<P.length-1;i++){const [ax,az]=P[i],[bx,bz]=P[i+1],vx=bx-ax,vz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz)));if(Math.hypot(x-ax-vx*t,z-az-vz*t)<3)return true;}return BIRDS.some(b=>Math.hypot(x-b[0],z-b[1])<3);},
      build:(R,C)=>{/* a fallen-log bridge over the creek, a hollow tree hide, nest boxes */const lg=C.cy(R,.45,7,'#6e5236',6,.3,creek(6));lg.rotation.x=Math.PI/2;lg.rotation.z=.15;
        {const g=new THREE.Group();g.position.set(-14,0,-4);R.add(g);C.cy(g,1.4,4,'#5e4430',0,2,0,1.7);const hole=new THREE.Mesh(new THREE.CircleGeometry(.5,12),new THREE.MeshBasicMaterial({color:'#1a120c'}));hole.position.set(0,1.2,1.42);g.add(hole);C.solid(-15.6,-5.6,-12.4,-2.4);}
        BIRDS.forEach(([x,z])=>{C.bx(R,.1,2.2,.1,'#6e4e2e',x,1.1,z);C.bx(R,.5,.6,.5,'#8a5e36',x,2.4,z);});sign(C,3,42,['JARRAH','FOREST TRACK'],.2);},
      targets:(TT,C)=>{photoSet('birds',BIRDS,'bird card',50).forEach(p=>TT.push({x:C.CX+p.x,z:p.z+1.4,r:1.6,label:'📷 Watch for the '+p.name,act:p.act}));
        TT.push({x:C.CX-14,z:-1.6,r:1.6,label:'🌳 Peek into the hollow tree',act:()=>say1('Kip',nt()>.5?'Two shiny eyes. A possum, guarding a stolen biscuit. Very familiar.':'Empty, smells of eucalyptus. Somebody sleeps here at night.')});}});
    reg({id:'sjar',zone:'sjar',region:'hills',parent:'srp',name:{en:'Serpentine · Jarrah Forest',th:'ป่าจาร์ราห์'}});EDGES.link('srp','n','sjar','s',{pb:[3950,44],la:'Jarrah Forest',lb:'Serpentine Falls'});}

  /* ======================= Serpentine · Dam Lookout (east) ======================= */
  {const DAMX=-14;
    const C=EDGEMAP.make({id:'sdam',cx:4110,half:50,title:'Serpentine · Dam Lookout',eb:'The reservoir in the hills',bg:'#2f6a8a',palette:GREEN,sea:true,WL:-1.4,arrive:[-40,0],
      hAt:(lx,lz)=>{if(lx<DAMX-4)return 2+.3*Math.sin(lz*.1);if(lx<DAMX)return 2;const d=Math.hypot((lx-18)/1.1,lz/1.4)-30;return d<0?Math.max(-2.6,d*.2):Math.min(2.8,.15+d*.35);},
      paths:[{pts:[[-46,0],[DAMX-2,0]],w:1.6},{pts:[[-20,0],[DAMX-1,-16]],w:1.4}],
      trees:scatter(51,70,['gum','pep','wattle'],(x,z)=>x>DAMX-6&&Math.hypot((x-18)/1.1,z/1.4)<34||Math.abs(z)<4&&x<-10,.8),fol:{tuft:.4,flower:.2,bush:.3,tree:0},life:{gull:2,pelican:2,flock:2,kayak:2},
      build:(R,C)=>{/* the dam wall: a long curved concrete face with a road on top */for(let z=-34;z<=34;z+=2){C.bx(R,4,3.4,2.1,'#c8c2b4',DAMX-2,-1.6,z);}C.deck(DAMX-4,-35,DAMX,35,.12);
        {const m=C.planks(6,4,'#a8804e','#6e4e2e');C.bx(R,6,.2,4,m,DAMX+1,.1,2);C.deck(DAMX,0,DAMX+4,4,.15);[DAMX-1.9,DAMX+3.9].forEach(x=>C.bx(R,.1,.9,4,'#6e4e2e',x,.55,2));}
        C.bld({x:-30,z:-12,rot:0,w:6,d:4,floors:1,style:'cottage',wall:'#d8ccb0',roof:'gable',roofColor:'#4d6a4a',sign:'KAYAK HIRE'});sign(C,-36,4,['SERPENTINE','DAM LOOKOUT'],.2);
        [[DAMX+6,-6],[DAMX+5,8]].forEach(([x,z],i)=>{const g=new THREE.Group();g.position.set(x,-1.25,z);g.rotation.y=.4+i;R.add(g);const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshLambertMaterial({color:i?'#f2c230':'#e8402e'}));m.scale.set(2,.28,.45);g.add(m);});},
      targets:(TT,C)=>{TT.push({x:C.CX-30,z:-9.4,r:1.8,label:'🛶 Kayak race on the reservoir',act:daily('kayak',3,'My arms are done for today. Tomorrow!',()=>race('kayak race'))});
        TT.push({x:C.CX+DAMX+2,z:3.6,r:1.5,label:'🎣 Cast from the lookout (deep water)',act:()=>{try{startFishing({name:'the reservoir',river:true,deep:1,x:C.CX+DAMX+2,z:3.6});}catch(e){}}});
        TT.push({x:C.CX+DAMX-2,z:0,r:1.6,label:'🌄 Look out over the water',act:()=>say1('Kip','Still water to the hills, and a sea eagle circling. You could hear a leaf drop.')});}});
    reg({id:'sdam',zone:'sdam',region:'hills',parent:'srp',name:{en:'Serpentine · Dam Lookout',th:'จุดชมวิวเขื่อน'}});EDGES.link('srp','e','sdam','w',{pb:[4064,0],la:'Dam Lookout',lb:'Serpentine Falls'});}

  /* ======================= Serpentine · Scarp Lookout (west) ======================= */
  {const C=EDGEMAP.make({id:'sscarp',cx:4270,half:50,title:'Serpentine · Scarp Lookout',eb:'Where the hills meet the plain',bg:'#6e8a44',palette:GREEN,arrive:[40,0],
      hAt:(lx,lz)=>lx>-6?3.6+(lx-(-6))*.02:Math.max(.4,3.6-(-6-lx)*.18),
      walk:(lx,lz)=>lx>-9,
      paths:[{pts:[[46,0],[10,0],[-4,4]],w:1.4}],trees:scatter(61,80,['gum','pep','wattle','bush'],(x,z)=>Math.abs(z)<4&&x>-6||x<-12&&Math.random()<.6,.8),fol:{tuft:.5,flower:.45,bush:.3,tree:0},life:{flock:3,butterfly:4},
      build:(R,C)=>{const y=C.gH(-4,4);{const m=C.planks(6,5,'#a8804e','#6e4e2e');C.bx(R,6,.2,5,m,-5,y+.1,4);C.deck(-8,1.5,-2,6.5,y+.12);[-7.95,-2.05].forEach(x=>C.bx(R,.1,.9,5,'#6e4e2e',x,y+.55,4));C.bx(R,6,.9,.1,'#6e4e2e',-5,y+.55,1.5);}
        {const g=new THREE.Group();g.position.set(-6,y+.2,3);R.add(g);C.cy(g,.06,1.2,'#3a3f46',0,.6,0);const t=C.cy(g,.14,.9,'#2f3a44',0,1.35,0);t.rotation.z=Math.PI/2.4;}
        C.prop('bench',-3,6,{rot:Math.PI/2});sign(C,30,4,['SCARP LOOKOUT','VIEW TO THE SEA'],-.2);},
      targets:(TT,C)=>{TT.push({x:C.CX-6,z:3.2,r:1.4,label:'🔭 Telescope: look out to sea',act:()=>say1('Kip','Over the farms, past the city, a thin blue line... and a tiny smudge. That’s home! That’s Rottnest!')});
        TT.push({x:C.CX-3,z:6.8,r:1.4,label:nt()>.5?'🌌 Lie back and watch the stars':'🪑 Sit on the lookout bench',act:()=>{if(nt()>.5){S.e2=S.e2||{};if(!S.e2.scarpStars){S.e2.scarpStars=1;pay(rw(20),'first night on the scarp');}say1('Kip','The Milky Way runs right over the hills. City lights glow on the plain below.');}else say1('Kip','Farms like a patchwork quilt all the way to the coast.');}});}});
    reg({id:'sscarp',zone:'sscarp',region:'hills',parent:'srp',name:{en:'Serpentine · Scarp Lookout',th:'จุดชมวิวหน้าผา'}});EDGES.link('srp','w','sscarp','e',{pb:[4316,0],la:'Scarp Lookout',lb:'Serpentine Falls'});}

  /* ======================= Brick Town · Wildflower Plains (west) ======================= */
  {const ROCK={x:-12,z:-14},SPOTS=[[10,-20,'Pink everlastings'],[-30,10,'Yellow everlastings'],[20,18,'Rock-pool reflections']];
    const C=EDGEMAP.make({id:'bflow',cx:4430,half:50,title:'Brick Town · Wildflower Plains',eb:'Everlasting daisies and a granite outcrop',bg:'#d8a8c8',palette:RED,
      terrain:{sandAt:(x,z)=>Math.max(0,Math.min(1,.55+Math.sin(x*.09+z*.13)*.35))},arrive:[40,0],
      hAt:(lx,lz)=>{const d=Math.hypot(lx-ROCK.x,(lz-ROCK.z)*1.2);return 2+(d<12?(12-d)*.42:0);},
      paths:[{pts:[[46,0],[20,0],[0,-4],[ROCK.x+10,ROCK.z+4]],w:1.4,kind:'gravel'}],trees:scatter(71,40,['saltbush','gum','wattle'],(x,z)=>Math.hypot(x-ROCK.x,z-ROCK.z)<14,.6),
      fol:{tuft:.4,flower:1,bush:.2,tree:0},life:{butterfly:8,kangaroo:2,flock:2},
      build:(R,C)=>{/* drifts of everlasting daisies: little pink/yellow/white cups in big patches */const cols=['#f08ab8','#f6d23a','#f6f2e8'];const r=rnd(5);const geo=new THREE.CylinderGeometry(.12,.06,.1,6);
        cols.forEach((c,ci)=>{const mesh=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({color:c}),900);const M=new THREE.Matrix4();let n=0;
          for(let i=0;i<900;i++){const a=r()*6.283,rr=r()*14,px=[10,-30,24,-26][ci%4]+Math.cos(a)*rr+(ci-1)*6,pz=[-20,10,6,-30][ci%4]+Math.sin(a)*rr*.7;if(Math.hypot(px-ROCK.x,pz-ROCK.z)<12)continue;M.makeTranslation(px,C.gH(px,pz)+.15+r()*.15,pz);mesh.setMatrixAt(n++,M);}
          mesh.count=n;R.add(mesh);});
        const pool=new THREE.Mesh(new THREE.CircleGeometry(2.2,24),new THREE.MeshLambertMaterial({color:'#4a8ab8'}));pool.rotation.x=-Math.PI/2;pool.position.set(ROCK.x+1,C.gH(ROCK.x+1,ROCK.z+1)+.08,ROCK.z+1);R.add(pool);
        [[-2,-5,1.6],[4,2,1.2],[-5,4,1]].forEach(([x,z,s])=>C.prop('rock',ROCK.x+x,ROCK.z+z,{scale:s*2}));
        C.bld({x:30,z:-10,rot:0,w:4,d:3,floors:1,style:'kiosk',sign:'BUSH HONEY',awning:'#f2c230'});sign(C,40,6,['WILDFLOWER','PLAINS'],-.2);},
      targets:(TT,C)=>{photoSet('flowers',SPOTS,'wildflower set',45).forEach(p=>TT.push({x:C.CX+p.x,z:p.z,r:1.8,label:'📷 '+p.name,act:p.act}));
        TT.push({x:C.CX+30,z:-7.6,r:1.6,label:'🍯 Bush honey · 10 coins',act:()=>{if((S.coins||0)<10){toast('Not enough coins',1.5);return;}S.coins-=10;try{if(typeof S.stamina==='number')S.stamina=Math.min(100,S.stamina+25);}catch(e){}save();say1('Kip','Honey from the wildflowers. It tastes like this whole plain.');}});
        TT.push({x:C.CX+ROCK.x+3,z:ROCK.z+3,r:1.6,label:'🪨 Climb the granite outcrop',act:()=>say1('Kip','From the top: pink and yellow to the horizon, and the Brick Town chimney smoking away.')});}});
    reg({id:'bflow',zone:'bflow',region:'outback',parent:'brk',name:{en:'Brick Town · Wildflower Plains',th:'ทุ่งดอกไม้ป่า'}});EDGES.link('brk','w','bflow','e',{pb:[4476,0],la:'Wildflower Plains',lb:'Brick Town'});}

  /* ======================= Fremantle · Leighton Beach (north) ======================= */
  {const shore=lz=>-10+3*Math.sin(lz*.06);/* sea to the west (-x) */const LIT=[[-4,-30],[2,-12],[-6,6],[0,22],[-8,34],[4,-40]];
    const C=EDGEMAP.make({id:'fleigh',cx:4590,half:50,title:'Fremantle · Leighton Beach',eb:'Dunes and surf north of the river mouth',bg:'#f4ecda',palette:COAST,sea:true,surf:true,WL:-1.4,run:.5,arrive:[30,40],
      terrain:{sandAt:(x,z)=>x<20?1:Math.max(0,1-(x-20)/8)},
      hAt:(lx,lz)=>{const d=lx-shore(lz);if(d<0)return Math.max(-2.8,d*.12);if(d<10)return .08+d*.025;return Math.min(2.6,.33+(d-10)*.12+.4*Math.sin(lz*.2+lx*.1));},
      paths:[{pts:[[30,46],[26,20],[12,10],[4,8]],w:1.8,kind:'gravel'}],trees:scatter(81,26,['norfolk','teatree','bush'],(x,z)=>x<22,.6),fol:{tuft:.6,flower:.2,bush:.3,tree:0},life:{gull:10,dolphin:2,flock:1},
      build:(R,C)=>{for(let z=-40;z<=40;z+=4)C.prop('dunefence',16,z,{rot:0,len:4});C.bld({x:30,z:6,rot:-Math.PI/2,w:6,d:5,floors:1,style:'kiosk',sign:'SURF CLUB',awning:'#e8402e'});
        [[8,-8],[10,14]].forEach(([x,z])=>C.prop('umbrella',x,z));[[6,-6],[9,16]].forEach(([x,z])=>C.prop('towel',x,z));sign(C,32,40,['LEIGHTON','BEACH'],.2);
        LIT.forEach(([x,z],i)=>{const g=new THREE.Group();g.position.set(x,C.gH(x,z)+.05,z);g.name='litter'+i;R.add(g);C.cy(g,.08,.32,['#3a8ac8','#e8e2d4','#5aa83a'][i%3],0,.16,0).rotation.z=Math.PI/2;});},
      tick:(dt,t,C)=>{S.e2=S.e2||{};const st=S.e2.lit||{};LIT.forEach((p,i)=>{const g=C.R&&C.R.getObjectByName('litter'+i);if(g)g.visible=st['l'+i]!==RD();});},
      targets:(TT,C)=>{TT.push({x:C.CX+27,z:6,r:1.8,label:'🏄 Surf session',act:daily('surf',3,'The swell’s gone flat. Back tomorrow.',()=>{const w=1+Math.floor(Math.random()*5);say1('Surf coach',w+(w>3?' clean waves! You’re a natural.':' waves. Paddle harder next time!'));pay(rw(6*w),'surf session');})});
        S.e2=S.e2||{};const st=S.e2.lit||(S.e2.lit={});LIT.forEach(([x,z],i)=>{if(st['l'+i]!==RD())TT.push({x:C.CX+x,z,r:1.2,label:'🧹 Pick up beach litter',act:()=>{st['l'+i]=RD();const n=LIT.filter((p,j)=>st['l'+j]===RD()).length;toast('🧹 Beach clean-up '+n+'/'+LIT.length,1.8);if(n===LIT.length)pay(rw(20),'clean beach!');save();}});});}});
    reg({id:'fleigh',zone:'fleigh',region:'south',parent:'freo',tier:'perth_pass',name:{en:'Fremantle · Leighton Beach',th:'หาดเลย์ตัน'}});EDGES.link('freo','n','fleigh','s',{pa:[296,-14],pb:[4620,44],la:'Leighton Beach',lb:'Fremantle'});}

  /* ======================= Fremantle · Harbour Moles (west) ======================= */
  {const MOLE=z=>Math.abs(z)<2.2;/* the breakwater runs west along z 0 */const SHIPS=[[-30,-34,'Container ship'],[-6,-40,'Car carrier'],[24,-38,'Tug boat']];
    const C=EDGEMAP.make({id:'fmole',cx:4750,half:50,title:'Fremantle · Harbour Moles',eb:'The breakwater and its little lighthouse',bg:'#3a7aa8',palette:COAST,sea:true,surf:true,WL:-1.4,arrive:[40,0],
      hAt:(lx,lz)=>{if(lx>30)return 2;if(MOLE(lz)&&lx>-40)return 2;if(lx>26)return .1+(lx-26)*.45;return -2.6;},
      paths:[{pts:[[46,0],[-38,0]],w:2,kind:'gravel'}],trees:[],fol:{tuft:.2,flower:.1,bush:.1,tree:0},life:{gull:12,pelican:3,dolphin:2,flock:1},
      build:(R,C)=>{/* rock armour along the mole, the lighthouse at the end, port cranes across the water, ships */const r=rnd(9);
        for(let x=-40;x<30;x+=1.6)[-2.6,2.6].forEach(s=>{C.prop('rock',x+r()*.6,s+(r()-.5)*.4,{scale:1.2+r()*.6});});
        {const g=new THREE.Group();g.position.set(-41,0,0);R.add(g);C.cy(g,.9,1,'#f2ede4',0,.5,0,1.1);C.cy(g,.7,5,'#d8343a',0,3.5,0,.85);C.cy(g,.85,.9,'#f6f2e8',0,6.4,0);const lm=new THREE.Mesh(new THREE.SphereGeometry(.4,10,8),new THREE.MeshBasicMaterial({color:'#fff2b0'}));lm.position.y=6.6;g.add(lm);C.bx(g,1.2,.2,1.2,'#2f3a44',0,7,0);C.solid(-42.3,-1.3,-39.7,1.3);}
        [[-20,-46],[0,-46],[20,-46]].forEach(([x,z],i)=>{const g=new THREE.Group();g.position.set(x,0,z);R.add(g);[-2,2].forEach(a=>[-2,2].forEach(b=>C.bx(g,.5,14,.5,'#d8343a',a,7,b)));C.bx(g,5,1.2,5,'#d8343a',0,14,0);C.bx(g,1.2,1.2,26,'#d8343a',0,15,4);C.bx(g,3,2,3,'#f2ede4',0,15.8,-2);});
        try{C.veh('tanker',-30,-34,{rot:0});C.veh('cruiseship',-2,-40,{rot:0});C.veh('speedboat',24,-38,{rot:.6});}catch(e){}
        sign(C,40,4,['NORTH MOLE','LIGHTHOUSE WALK'],-.2);},
      targets:(TT,C)=>{photoSet('ships',SHIPS,'ship spotting card',35).forEach(p=>TT.push({x:C.CX+Math.max(-36,Math.min(26,p.x)),z:1.6,r:1.4,label:'📷 Spot the '+p.name.toLowerCase(),act:p.act}));
        TT.push({x:C.CX-36,z:-1.6,r:1.4,label:'🎣 Fish off the mole (deep water)',act:()=>{try{startFishing({name:'the North Mole',deep:1,x:C.CX-36,z:-1.6});}catch(e){}}});
        TT.push({x:C.CX-39,z:0,r:1.6,label:'🗼 The little lighthouse',act:()=>say1('Kip','Red lighthouse, blue water, ferries heading for my island. Best walk in Freo.')});}});
    reg({id:'fmole',zone:'fmole',region:'south',parent:'freo',tier:'perth_pass',name:{en:'Fremantle · Harbour Moles',th:'เขื่อนกันคลื่น'}});EDGES.link('freo','w','fmole','e',{pa:[271,2],pb:[4796,0],la:'Harbour Moles',lb:'Fremantle'});}

  /* ======================= Perth · Northbridge (north of the CBD) ======================= */
  {const MURALS=[[-24,-10,'Quokka mural'],[18,-20,'Black swan mural'],[-8,14,'Sunset mural'],[30,10,'Kangaroo mural']];
    const C=EDGEMAP.make({id:'cnb',cx:4910,half:50,title:'Perth · Northbridge',eb:'Lanes, night market and street art',bg:'#6a5a7a',indoor:true,arrive:[0,40],hAt:()=>2,
      walk:(lx,lz)=>Math.abs(lx)<46&&Math.abs(lz)<46,
      build:(R,C)=>{const t=C.tex(128,128,(x)=>{x.fillStyle='#7a7470';x.fillRect(0,0,128,128);for(let i=0;i<16;i++)for(let j=0;j<16;j++){x.fillStyle=`hsl(20,6%,${36+Math.random()*10}%)`;x.fillRect(i*8+(j%2)*4,j*8,7,7);}},40,40);C.plane(R,100,100,new THREE.MeshLambertMaterial({map:t}),0,.01,0);
        /* blocks of shopfronts lining the lanes */const r=rnd(13);const signs=['NOODLE BAR','LANEWAY BOOKS','RECORD STORE','DUMPLING HOUSE','GELATO LAB','THAI STREET EATS','VINYL CAFE','COMIC CORNER'];let si=0;
        for(const z of [-34,-2,30])for(let x=-40;x<=40;x+=10){if(Math.abs(x)<6)continue;C.bld({x,z,rot:z>0?Math.PI:0,w:7,d:6,floors:1+((r()*2)|0),style:si%2?'shop':'heritage',wall:['#c8a47a','#b8746a','#8a9ab0','#d8c08a'][si%4],roof:'flat',verandah:true,sign:signs[si++%signs.length]});}
        MURALS.forEach(([x,z],i)=>{const c=C.tex(256,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,['#f2a03a','#2a4a8a','#e8402e','#3a8a5a'][i]);gr.addColorStop(1,['#e8402e','#6a3a8a','#f2c230','#2a6a8a'][i]);g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.85)';g.font='bold 28px sans-serif';g.fillText(['QUOKKA','SWAN','SUNSET','ROO'][i],20,75);});
          const m=new THREE.Mesh(new THREE.BoxGeometry(5,3,.3),new THREE.MeshLambertMaterial({map:c}));m.position.set(x,1.6,z);m.castShadow=true;R.add(m);C.solid(x-2.6,z-.3,x+2.6,z+.3);});
        /* night market stalls along the middle lane with string lights */const lm=new THREE.MeshBasicMaterial({color:'#ffe08a'});
        for(let x=-30;x<=30;x+=7.5){const g=new THREE.Group();g.position.set(x,0,-16);R.add(g);C.bx(g,3,1,1.2,'#5a3a22',0,.5,0);const aw=C.bx(g,3.4,.1,1.6,['#e8402e','#2f8ac8','#f2c230','#3a8a5a'][Math.abs(x/7.5|0)%4],0,2.3,0);aw.rotation.x=-.2;[-1.5,1.5].forEach(px=>C.bx(g,.1,2.3,.1,'#3a2a1e',px,1.15,-.5));C.solid(x-1.6,-16.7,x+1.6,-15.3);}
        for(let x=-36;x<=36;x+=1.2){const b=new THREE.Mesh(new THREE.SphereGeometry(.08,6,4),lm);b.position.set(x,3-Math.abs(Math.sin(x*.4))*.4,-14.4);R.add(b);}
        sign(C,6,40,['NORTHBRIDGE','NIGHT MARKET'],.2);},
      targets:(TT,C)=>{TT.push({x:C.CX,z:-14.4,r:2,label:(S.time||0)>=1080?'🍳 Night market cooking contest':'🍳 Cooking contest (opens 6 pm)',act:()=>{if((S.time||0)<1080){say1('Market host','Come back after six, when the lights come on!');return;}daily('cook',1,'One contest a night, chef. See you tomorrow!',()=>race('cooking contest'))();}});
        photoSet('murals',MURALS,'street-art hunt',40).forEach(p=>TT.push({x:C.CX+p.x,z:p.z+1.2,r:1.6,label:'📷 '+p.name,act:p.act}));}});
    reg({id:'cnb',zone:'cnb',region:'city',parent:'cbd',name:{en:'Perth · Northbridge',th:'นอร์ธบริดจ์'}});EDGES.link('cbd2','n','cnb','s',{pb:[4910,44],la:'Northbridge',lb:'Perth CBD'});}

  /* ======================= Perth · East Perth Cove (east) ======================= */
  {const COVE={x:4,z:-4,rx:24,rz:18};const inCove=(x,z,m)=>((x-COVE.x)/(COVE.rx+(m||0)))**2+((z-COVE.z)/(COVE.rz+(m||0)))**2<1;
    const C=EDGEMAP.make({id:'cep',cx:5070,half:50,title:'Perth · East Perth Cove',eb:'A quiet marina cove on the river',bg:'#3a8aa8',palette:GREEN,sea:true,WL:-1.4,arrive:[-40,30],
      hAt:(lx,lz)=>inCove(lx,lz)?-2.2:inCove(lx,lz,2)?.1:2,
      paths:[{pts:[[-46,30],[-20,22],[4,18],[30,20]],w:1.8}],trees:scatter(91,40,['pep','norfolk','palm'],(x,z)=>inCove(x,z,5),.7),fol:{tuft:.3,flower:.3,bush:.2,tree:0},life:{gull:6,pelican:3,flock:1,walker:4,jogger:3},
      build:(R,C)=>{/* boardwalk round the cove's north shore, houseboats, apartment row */const m=C.planks(30,2.4,'#b48a5a','#6e4e2e');C.bx(R,30,.2,2.4,m,COVE.x,.1,COVE.z-COVE.rz-.6);C.deck(COVE.x-15,COVE.z-COVE.rz-1.8,COVE.x+15,COVE.z-COVE.rz+.6,.15);
        try{C.veh('houseboat',-6,-6,{rot:.2});C.veh('houseboat',12,0,{rot:-.4});C.veh('yacht',4,6,{rot:.6});}catch(e){}
        for(let x=-36;x<=36;x+=9)C.bld({x,z:-40,rot:0,w:7,d:6,floors:3,style:'terrace',wall:['#e8e2d4','#c8d8e0','#f2e2c8'][Math.abs(x/9|0)%3],roof:'flat'});
        C.bld({x:-30,z:14,rot:0,w:5,d:4,floors:1,style:'kiosk',sign:'PADDLE HIRE',awning:'#2f8ac8'});sign(C,-40,36,['EAST PERTH','COVE'],.2);},
      targets:(TT,C)=>{TT.push({x:C.CX-30,z:16.6,r:1.8,label:'🏄 Stand-up paddle round the cove',act:daily('sup',2,'Legs are wobbly. Enough paddling for today!',()=>{say1('Kip','Twice round the cove and only fell in once. A pelican laughed.');pay(rw(15),'paddle');})});
        TT.push({x:C.CX+4,z:18,r:1.8,label:(S.time||0)<600?'🏃 Morning jog by the river':'🏃 Jog (best before 10 am)',act:()=>{if((S.time||0)>=600){say1('Kip','Too hot for a jog now. Tomorrow morning!');return;}daily('jog',1,'Already jogged today. Legs say no.',()=>{try{if(typeof S.stamina==='number')S.stamina=Math.min(100,S.stamina+20);}catch(e){}say1('Kip','Sunrise on the river, a black swan family gliding by. Great start to the day.');})();}});}});
    reg({id:'cep',zone:'cep',region:'city',parent:'cbd',name:{en:'Perth · East Perth Cove',th:'อ่าวอีสต์เพิร์ท'}});EDGES.link('cbd2','e','cep','w',{pb:[5024,30],la:'East Perth Cove',lb:'Perth CBD'});}

  /* ======================= Perth · Kings Park (west) ======================= */
  {const GARDEN=[[-10,-20,'Kangaroo paw beds'],[14,-28,'Bottlebrush walk'],[-26,6,'Banksia grove']];
    const C=EDGEMAP.make({id:'ckp',cx:5230,half:50,title:'Perth · Kings Park',eb:'Botanic garden and the city lookout',bg:'#5f8a3a',palette:GREEN,sea:true,WL:-1.4,arrive:[40,0],
      hAt:(lx,lz)=>lz>30?Math.max(-2.4,2-(lz-30)*.5):2+Math.max(0,(-lx)*.02)+.3*Math.sin(lx*.09)*Math.cos(lz*.08),
      walk:(lx,lz)=>lz<31,
      paths:[{pts:[[46,0],[20,4],[0,0],[-20,-10],[-30,-26]],w:1.8},{pts:[[0,0],[6,20],[10,28]],w:1.6}],trees:scatter(101,90,['gum','pep','bottle','fig','bush'],(x,z)=>z>24||GARDEN.some(g=>Math.hypot(x-g[0],z-g[1])<5)||(z>-4&&z<8&&x>-4),.8),
      fol:{tuft:.4,flower:.8,bush:.4,tree:0},life:{flock:4,butterfly:8,walker:5},
      build:(R,C)=>{/* the treetop walkway: a curving steel-and-glass bridge on tall legs (to look at; the path runs under it) */
        {const pts=[];for(let i=0;i<=20;i++){const t=i/20;pts.push(new THREE.Vector3(-30+t*24,6+Math.sin(t*Math.PI)*1.5,-34+Math.sin(t*3.1)*6));}const curve=new THREE.CatmullRomCurve3(pts);
          const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,40,.6,6,false),new THREE.MeshLambertMaterial({color:'#9aa0a6'}));tube.scale.y=.25;tube.position.y=4.5;R.add(tube);
          for(let i=0;i<=20;i+=4){const p=pts[i];C.cy(R,.12,p.y,'#6a7076',p.x,p.y/2,p.z);}}
        /* city lookout over the river: a stone terrace and the skyline across the water */
        {const m=C.planks(10,3,'#c8c0b0','#a8a090');C.bx(R,10,.2,3,m,8,.1,28.5);C.deck(3,27,13,30,.15);C.bx(R,10,.8,.2,'#b8b2a4',8,.5,30);
          const r=rnd(3);for(let i=0;i<9;i++){const h=8+r()*16;C.bx(R,4,h,4,['#8ab0c8','#c8ccd0','#9ab8a8'][i%3],-30+i*8,h/2-1.4,62+r()*6);}}
        GARDEN.forEach(([x,z],i)=>{const cols=[['#e8402e','#3a8a3a'],['#d8343a','#e8732a'],['#f2c230','#c8893a']][i];const g=new THREE.Group();g.position.set(x,0,z);R.add(g);
          for(let k=0;k<26;k++){const a=k*2.39,rr=Math.sqrt(k)*.8;const s=C.cy(g,.05,.9,'#4a7a3a',Math.cos(a)*rr,.45,Math.sin(a)*rr);const f=new THREE.Mesh(new THREE.SphereGeometry(.16,6,4),new THREE.MeshLambertMaterial({color:cols[k%2]}));f.position.set(Math.cos(a)*rr,.95,Math.sin(a)*rr);f.scale.y=1.8;g.add(f);}});
        C.bld({x:30,z:-14,rot:Math.PI/2,w:6,d:5,floors:1,style:'cafe',sign:'PARK CAFE'});sign(C,40,6,['KINGS PARK','BOTANIC GARDEN'],-.2);[[4,26],[12,26]].forEach(([x,z])=>C.prop('bench',x,z,{rot:Math.PI}));},
      targets:(TT,C)=>{photoSet('kpgarden',GARDEN,'garden photo set',35).forEach(p=>TT.push({x:C.CX+p.x,z:p.z+4,r:1.8,label:'📷 '+p.name,act:p.act}));
        TT.push({x:C.CX+8,z:27.4,r:1.8,label:'🌇 City lookout over the river',act:()=>say1('Kip','The whole city across the river, the bell tower, ferries... and Elizabeth Quay sparkling.')});
        TT.push({x:C.CX+27,z:-14,r:1.8,label:'🧺 Picnic on the lawn · 6 coins',act:()=>{if((S.coins||0)<6){toast('Not enough coins',1.5);return;}S.coins-=6;try{if(typeof S.stamina==='number')S.stamina=Math.min(100,S.stamina+25);}catch(e){}save();say1('Kip','Sandwiches under a big gum tree, parrots squabbling overhead. Bliss.');}});}});
    reg({id:'ckp',zone:'ckp',region:'city',parent:'cbd',name:{en:'Perth · Kings Park',th:'คิงส์พาร์ก'}});EDGES.link('cbd2','w','ckp','e',{pb:[5276,0],la:'Kings Park',lb:'Perth CBD'});}
}catch(e){console.error('edgemaps2',e);}})();
