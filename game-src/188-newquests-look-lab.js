// ---------- New quests for the island and the camp (Look Lab ?newquests, Paul 5 Dec 2026: 'ทำ 1,4,3,2 ตามลำดับ') ----------
// Paul: with only Rottnest and the Serpentine Falls camp open, give players fun things to do. Four groups, built in his order:
//  1. island <-> camp: Mina's Flying Lessons (her chicks learn to fly at the falls pool), Bob's Campfire Tea (gum leaves at the
//     camp, brewed on the fire), The Café Burglar (a possum rode Marlo's van to the camp with Nonna's teapot and friends)
//  4. Island Builder: Bob's seat by the sea (a bench by the water), Nonna's flowers (3 planters by the café), Mina's picnic table by
//     the beach, Old Hoot's Old Photo (rebuild the lighthouse garden like the photo, 1-3 stars)
//  3. every day / week: today's special order (a camp treat for one friend), the weekend trip (Marlo takes Kip and a friend to the
//     falls, a chat by the fire), meteor nights (Old Hoot writes; many more shooting stars at the camp that night)
//  2. systems: Gus's Fish Book (5 kinds, one from the creek), The Wreck Map (3 pieces from wreck dives, then dig at the X),
//     Remy's Challenge (win 3 boat races: a gold jet ski)
// The story cast (Mina and her chicks Pip, Squall and Crumb, Bob, Remy, Nonna Shell, Old Hoot) stand on the island as Anime Character
// Engine models. Quests sit in the side-quest log (SIDEQ) and are moved on by this part only. Off for players: NQ_LIVE=false.
var NQ_LIVE=true;/* live: Paul, 5 Dec 2026 "ขึ้นเกมได้: เควสใหม่" (?nonewquests = off) */
const NQ={on:(NQ_LIVE||/[?&#]newquests\b/.test(location.search+location.hash))&&!/[?&#]nonewquests\b/.test(location.search+location.hash)};window.__NQ=NQ;
if(NQ.on)(()=>{
  const st=()=>{S.nq=S.nq||{};const n=S.nq;n.met=n.met||{};n.bond=n.bond||{};n.bag=n.bag||{};return n;};
  const step=id=>(S.sq&&S.sq[id])||0;
  const zone=()=>zoneOf(player.x);
  const night=()=>S.time>=1110||S.time<330;
  const R=a=>a[Math.random()*a.length|0];
  const NAMES={mina:'Mina',bob:'Bob',remy:'Remy',nonna:'Nonna Shell',hoot:'Old Hoot'};
  const bond=(k,n)=>{const b=st().bond;b[k]=(b[k]||0)+n;};
  /* ---------------- quests in the side-quest log ---------------- */
  const QS={};
  function quest(q){q.zone='island';q.mood=q.mood||'heart';q.steps.forEach(s=>{if(!s.zone)s.zone='island';s.chk=()=>false;/* never moved on by the side-quest engine: this part does it */});/* keep getters on l */QS[q.id]=q;SIDEQ.push(q);return q;}
  function adv(id,lines,cb){const q=QS[id];S.sq=S.sq||{};const i=step(id)+1;S.sq[id]=i;const L=(lines||[]).slice();
    if(i>=q.steps.length){const pay=rw(q.coins);S.coins+=pay;L.push({who:(q.mood==='funny'?'\u{1F602} ':'\u{1F49B} ')+'Side quest complete',text:q.title+' · +'+pay+' coins. '+(typeof q.outro==='function'?q.outro():q.outro)});if(S.track==='sq_'+id)S.track=null;try{q.onDone&&q.onDone();}catch(e){}}
    try{save();}catch(e){}if(L.length)say(L,cb);else if(cb)cb();}
  const at=(id,i)=>step(id)===i;
  /* tracking arrow for our steps (the side-quest engine only knows one zone per quest) */
  const _tg=sqTarget;sqTarget=function(id){const q=QS[id];if(!q)return _tg.apply(this,arguments);const s=q.steps[step(id)];if(!s)return null;const z=zone();
    if(s.zone===z){const P=s.tp&&s.tp();return P?{x:P[0],z:P[1],label:typeof s.l==='string'?s.l:s.l}:null;}
    if(s.zone==='srp'&&z==='island'){const C=window.__CAMPFISH,d=C&&(C.door||C.npc);return d?{x:d.x,z:d.z,label:'Ride to Serpentine Falls with Marlo'}:null;}return null;};
  /* ---------------- the cast as anime models ---------------- */
  const NPC={};
  function mkModel(cast,h,patch){const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST[cast]));if(patch)patch(sp);const C=ANIME_CHARS.create(sp,{gammaOut:true});
    C.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});C.root.__islKeep=1;C.root.scale.setScalar(h*.95/(sp.h||1.6));return C;}
  function npc(id,o){NPC[id]=Object.assign({id,cast:id,h:1.5,zone:'island',cond:()=>true,C:null,x:0,z:0},o);return NPC[id];}
  function place(n,P){n.x=P[0];n.z=P[1];if(n.C)n.C.root.position.set(n.x,groundY(n.x,n.z),n.z);}
  function npcTick(dt){for(const k in NPC){const n=NPC[k];let want=false;try{want=running&&!VISIT&&zone()===n.zone&&n.cond();}catch(e){}
      if(want&&!n.C){let P=null;try{P=n.where&&n.where();}catch(e){}if(!P)continue;n.C=mkModel(n.cast,n.h,n.patch);place(n,P);n.C.root.rotation.y=n.face||0;scene.add(n.C.root);}
      else if(!want&&n.C){scene.remove(n.C.root);n.C=null;}
      if(n.C){const dx=player.x-n.x,dz=player.z-n.z,d=Math.hypot(dx,dz);if(d<7){const a=Math.atan2(dx,dz);let r=n.C.root.rotation.y,df=((a-r+Math.PI*3)%(Math.PI*2))-Math.PI;n.C.root.rotation.y=r+df*Math.min(1,dt*4);}
        if(n.hop){n.hp=(n.hp||Math.random()*6)+dt*(n.hopS||3);n.C.root.position.y=groundY(n.x,n.z)+Math.max(0,Math.sin(n.hp))*n.hop;}
        try{n.C.update(dt,0);}catch(e){}}}}
  /* where they stand on the island */
  const cafe=()=>IW(0,0);
  const kindAtG=(x,z)=>{try{const m=IBMAP.toMap(x,z);return IBMAP.I.kindAt(m[0],m[1]);}catch(e){return null;}};
  function landSpot(cx,cz,r0,r1,wantShore,salt){let best=null;for(let r=r0;r<=r1&&!best;r+=1)for(let a=0;a<24&&!best;a++){const t=a/24*6.283+(salt||0),x=cx+Math.cos(t)*r,z=cz+Math.sin(t)*r;
      if(blocked(x,z))continue;const k=kindAtG(x,z);if(k==='water'||k==='path')continue;if(wantShore){let sh=false;for(let b=0;b<8&&!sh;b++){const u=b/8*6.283;if(kindAtG(x+Math.cos(u)*4,z+Math.sin(u)*4)==='water')sh=true;}if(!sh)continue;}
      if(Object.values(NPC).some(n=>n.C&&Math.hypot(n.x-x,n.z-z)<2.2))continue;if(window.__CAMPFISH&&__CAMPFISH.spot&&Math.hypot(__CAMPFISH.spot.x-x,__CAMPFISH.spot.z-z)<5)continue;best=[x,z];}return best;}
  const SPOT={};const spotOf=(k,f)=>SPOT[k]||(SPOT[k]=f());
  const lighthouse=()=>{try{const b=(IBMAP.doc.bld||[]).find(b=>b.s==='lighthouse');if(b){const g=IBMAP.toGame(b.x,b.z);return{x:g[0],z:g[1],mx:b.x,mz:b.z};}}catch(e){}return null;};
  npc('remy',{where:()=>spotOf('remy',()=>{const C=cafe();return landSpot(C.x+3,C.z+3,3,12,false,.5);})});
  npc('nonna',{where:()=>spotOf('nonna',()=>{const C=cafe();return landSpot(C.x-3,C.z+2,3,12,false,2.4);})});
  npc('bob',{where:()=>{const b=benchSeat();if(b&&step('nq_bench')>=3)return b;return spotOf('bob',()=>{const C=cafe();return landSpot(C.x+5,C.z-4,4,16,false,4.1);});}});
  npc('mina',{h:1.4,where:()=>spotOf('mina',()=>{const C=cafe();return landSpot(C.x,C.z,6,30,true,1.1);})});
  const CHICK=[['pip','#3a8ad8'],['squall','#e8b030'],['crumb','#e86a9a']];
  CHICK.forEach(([k,c],i)=>npc(k,{cast:'mina',h:.75,hop:.12,hopS:5+i,patch:sp=>{sp.acc.scarf=c;sp.cloth.shirt=c;},cond:()=>chicksOut(),where:()=>{const m=NPC.mina;if(!m.C)return null;const a=i*2.1+.6;return freeNear(m.x+Math.cos(a)*1.3,m.z+Math.sin(a)*1.3);}}));
  npc('hoot',{h:1.35,where:()=>spotOf('hoot',()=>{const L=lighthouse();if(!L){const C=cafe();return landSpot(C.x-8,C.z-6,4,18,false,3);}return landSpot(L.x,L.z,6,18,false,.8);})});
  /* the chicks fly with Mum once their lessons are done (on the island), or at the pool during the lesson (at the camp) */
  function chicksOut(){return step('nq_chicks')>=4;}
  /* camp places */
  const campOK=()=>typeof CAMPPARK!=='undefined'&&CAMPPARK.E&&CAMPPARK.CK;
  const G=(lx,lz)=>[CAMPPARK.CX+lx*CAMPPARK.S,CAMPPARK.CZ+lz*CAMPPARK.S];
  const fire=()=>{const r=CAMPPARK.CK.root.position;return[r.x,r.z];};
  function poolSide(){const E=CAMPPARK.E;if(!E.big)return fire();const L=E.big.land||E.big;for(let r=.5;r<12;r+=.5)for(let a=0;a<16;a++){const X=L.x+Math.cos(a/16*6.283)*r,Z=L.z+Math.sin(a/16*6.283)*r;if(!E.deepAt(X,Z)&&!E.inWater(X,Z))return G(X,Z);}return G(L.x,L.z);}
  function forestSpots(n,seed){const E=CAMPPARK.E,c=E.camp;const out=[];let s=seed||7,tries=0;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};
    while(out.length<n&&tries++<900){const a=rnd()*6.283,r=c.r+6+rnd()*22,lx=c.x+Math.cos(a)*r,lz=c.z+Math.sin(a)*r;if(Math.abs(lx)>70||Math.abs(lz)>70)continue;if(E.inWater(lx,lz)||E.slopeAt(lx,lz)>.6)continue;
      if(out.some(o=>Math.hypot(o.lx-lx,o.lz-lz)<10))continue;const [x,z]=G(lx,lz);if(blocked(x,z))continue;out.push({lx,lz,x,z});}return out;}
  /* camp-side guests: Mina and the chicks at the pool, Bob at the fire, the weekend friend at the fire */
  npc('minaCamp',{cast:'mina',h:1.4,zone:'srp',cond:()=>at('nq_chicks',2),where:()=>{const p=poolSide();return[p[0]+1.2,p[1]+.6];}});
  CHICK.forEach(([k,c],i)=>npc(k+'Camp',{cast:'mina',h:.75,hop:.12,hopS:5+i,zone:'srp',patch:sp=>{sp.acc.scarf=c;sp.cloth.shirt=c;},cond:()=>at('nq_chicks',2),where:()=>{const p=poolSide();return[p[0]+1.2+Math.cos(i*2.1)*1.2,p[1]+.6+Math.sin(i*2.1)*1.2];}}));
  npc('bobCamp',{cast:'bob',zone:'srp',cond:()=>at('nq_tea',1)||at('nq_tea',2),where:()=>{const f=fire();return[f[0]-1.8,f[1]+1.2];}});
  ['mina','bob','remy','nonna','hoot'].forEach(k=>npc(k+'Trip',{cast:k,h:k==='hoot'?1.35:k==='mina'?1.4:1.5,zone:'srp',cond:()=>{const t=st().trip;return!!t&&t.who===k&&t.wk===weekId()&&step('nq_weekend')===2;},where:()=>{const f=fire();return[f[0]+1.9,f[1]+1.1];}}));
  /* ---------------- small mini-game panel: stop the needle in the gold ---------------- */
  const css=document.createElement('style');css.textContent='#nqOv{position:fixed;inset:0;z-index:92;display:flex;align-items:center;justify-content:center;background:rgba(8,10,20,.55);font:700 14px "M PLUS Rounded 1c",system-ui,sans-serif;color:#f6efe0;touch-action:none}'+
    '#nqOv .box{background:#1a2234;border:2px solid #e2c27c;border-radius:14px;padding:14px 16px;text-align:center;max-width:92vw;box-shadow:0 10px 30px rgba(0,0,0,.5)}#nqOv .t{color:#ffd78a;font-size:16px;margin-bottom:4px}#nqOv .h{opacity:.85;font-size:13px;margin-bottom:8px}'+
    '#nqOv button{margin:8px 4px 0;padding:10px 18px;border-radius:999px;border:2px solid #e2c27c;background:#f2b632;color:#2a1d08;font:800 15px inherit;cursor:pointer}#nqOv button.alt{background:#2a3450;color:#f6efe0}#nqOv canvas{display:block;margin:0 auto;border-radius:10px}';document.head.appendChild(css);
  function panel(html){const d=document.createElement('div');d.id='nqOv';d.innerHTML='<div class="box">'+html+'</div>';document.body.appendChild(d);overlay='nq';return d;}
  function closeP(d){d.remove();if(overlay==='nq')overlay=null;}
  /* rounds: each round the needle sweeps; tap while it is in the gold. art(ctx,round,needle01,state) draws above the bar. */
  function timing(o,cb){const d=panel('<div class="t">'+o.title+'</div><div class="h">'+o.hint+'</div><canvas width="260" height="170"></canvas><div class="h r">&nbsp;</div><button type="button" class="go">'+(o.btn||'Now!')+'</button>');
    const c=d.querySelector('canvas'),x=c.getContext('2d'),b=d.querySelector('.go'),msg=d.querySelector('.r');let round=0,ok=0,t=0,dir=1,state='run',win=null,last=performance.now(),wait=0;
    const newRound=()=>{const w=o.width||.2;const a=.15+Math.random()*(.7-w);win=[a,a+w];t=0;dir=1;state='run';};newRound();
    function draw(){x.fillStyle='#10162a';x.fillRect(0,0,260,170);try{o.art&&o.art(x,round,t,state);}catch(e){}
      x.fillStyle='#2a3348';x.fillRect(20,142,220,12);x.fillStyle='#e2c27c';x.fillRect(20+220*win[0],142,220*(win[1]-win[0]),12);x.fillStyle='#fff';x.fillRect(20+220*t-1.5,137,3,22);
      x.fillStyle='#f6efe0';x.font='700 12px system-ui';x.textAlign='right';x.fillText((round+1)+' / '+o.rounds,250,20);}
    (function loop(){if(!d.isConnected)return;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
      if(state==='run'){t+=dir*dt*(o.speed||.7)*(1+round*.15);if(t>1){t=1;dir=-1;}if(t<0){t=0;dir=1;}}else{wait-=dt;if(wait<=0){round++;if(round>=o.rounds)return end();newRound();}}draw();requestAnimationFrame(loop);})();
    function tap(e){if(e)e.preventDefault();if(state!=='run')return;const hit=t>=win[0]&&t<=win[1];if(hit)ok++;state=hit?'hit':'miss';wait=.9;msg.textContent=hit?(o.yes||'Yes!'):(o.no||'Not quite…');}
    b.addEventListener('pointerdown',tap);c.addEventListener('pointerdown',tap);
    function end(){const pass=ok>=(o.need||1);msg.textContent=pass?(o.pass||'Well done!'):(o.fail||'Try again!');b.textContent='OK';b.onpointerdown=null;b.removeEventListener('pointerdown',tap);b.onclick=()=>{closeP(d);cb(pass,ok);};draw();}}
  function choose(title,opts,cb){const d=panel('<div class="t">'+title+'</div>'+opts.map((o,i)=>'<button type="button" data-i="'+i+'" style="display:block;width:100%">'+o[1]+'</button>').join('')+'<button type="button" class="alt" data-x="1" style="display:block;width:100%">Not now</button>');
    d.onclick=e=>{const b=e.target.closest('button');if(!b)return;closeP(d);if(b.dataset.x)return;cb(opts[+b.dataset.i][0]);};}
  /* ---------------- glinting pick-ups (camp leaves, the burglar's loot) ---------------- */
  const GL={};
  function glints(key,list,col){if(GL[key])return GL[key];GL[key]=list.map(p=>{const g=new THREE.Group();const m=new THREE.Mesh(new THREE.BoxGeometry(.28,.18,.22),new THREE.MeshLambertMaterial({color:new THREE.Color(p.col||col||'#d8c070')}));m.position.y=.12;m.castShadow=true;g.add(m);
      const sp=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0xfff2a0}));sp.position.y=.75;g.add(sp);g.userData.sp=sp;g.position.set(p.x,groundY(p.x,p.z),p.z);g.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});scene.add(g);return Object.assign({g},p);});return GL[key];}
  function dropGlints(key){(GL[key]||[]).forEach(p=>scene.remove(p.g));delete GL[key];}
  function glintTick(t){for(const k in GL)GL[k].forEach(p=>{if(p.g.parent&&p.g.userData.sp){p.g.userData.sp.position.y=.75+Math.sin(t*3+p.x)*.08;p.g.userData.sp.scale.setScalar(.8+Math.sin(t*5+p.z)*.25);}p.g.visible=zone()==='srp';});}

  /* =====================================================================================
     GROUP 1: island <-> camp
     ===================================================================================== */
  quest({id:'nq_chicks',title:'Flying Lessons',giver:'Mina the gull',coins:90,
    desc:'Mina is raising Pip, Squall and Crumb on her own. They are old enough to fly, but the wind on the island keeps knocking them about. The pool under Serpentine Falls is calm and soft to land in.',
    steps:[{l:'Talk to Mina by the beach',tp:()=>NPC.mina.C?[NPC.mina.x,NPC.mina.z]:null},{l:'Ride to Serpentine Falls with Marlo',zone:'srp',tp:()=>null},
      {l:'Give the chicks their flying lessons at the falls pool',zone:'srp',tp:()=>campOK()?poolSide():null},{l:'Tell Mina how they did',tp:()=>[NPC.mina.x,NPC.mina.z]}],
    outro:'Pip, Squall and Crumb fly round Mina’s head every morning now.'});
  quest({id:'nq_tea',title:'Bob’s Campfire Tea',giver:'Bob the koala',coins:80,
    desc:'Bob’s late wife Rose always said tea brewed over a campfire, with a lemon-scented gum leaf, was the best in the world. Bob has never managed to make it taste the same at home.',
    steps:[{l:'Talk to Bob',tp:()=>[NPC.bob.x,NPC.bob.z]},{l:'Pick 3 lemon-scented gum leaves round the camp',zone:'srp',tp:()=>{const L=(GL.leaves||[]).find(p=>!p.got);return L?[L.x,L.z]:null;}},
      {l:'Brew the tea on the campfire with Bob',zone:'srp',tp:()=>campOK()?fire():null},{l:'Pour Bob a cup back on the island',tp:()=>[NPC.bob.x,NPC.bob.z]}],
    outro:'Campfire tea is on the camp menu now: brew it at the fire whenever you like.'});
  quest({id:'nq_possum',title:'The Café Burglar',giver:'Nonna Shell',coins:100,mood:'funny',
    desc:'Overnight, Nonna’s teapot, Remy’s milk jug and Kip’s spare apron all vanished. The only clue: muddy little paw prints leading to Marlo’s camper van.',
    steps:[{l:'Talk to Nonna Shell',tp:()=>[NPC.nonna.x,NPC.nonna.z]},{l:'Ask Marlo about the paw prints',tp:()=>{const C=window.__CAMPFISH;return C&&C.npc?[C.npc.x,C.npc.z]:null;}},
      {l:'Find the 3 missing things in the forest at the camp',zone:'srp',tp:()=>{const L=(GL.loot||[]).find(p=>!p.got);return L?[L.x,L.z]:null;}},
      {l:'Catch the burglar at the food box',zone:'srp',tp:()=>{try{const b=CAMPPARK.CK.POINTS.box,w=new THREE.Vector3();b.getWorldPosition(w);return[w.x,w.z];}catch(e){return null;}}},
      {l:'Give Nonna her teapot back',tp:()=>[NPC.nonna.x,NPC.nonna.z]}],
    outro:'The possum now visits the camp food box for a crust, by invitation only.'});

  /* =====================================================================================
     GROUP 4: Island Builder requests
     ===================================================================================== */
  const doc=()=>{try{return IBMAP.doc||{};}catch(e){return{};}};
  const props=k=>(doc().props||[]).filter(p=>p.k===k);
  const nearWaterM=(mx,mz,r)=>{try{for(let b=0;b<12;b++){const u=b/12*6.283;for(const rr of[r*.5,r])if(IBMAP.I.kindAt(mx+Math.cos(u)*rr,mz+Math.sin(u)*rr)==='water')return true;}}catch(e){}return false;};
  const cafeM=()=>{const b=(doc().bld||[]).find(b=>b.s==='cafe');return b?[b.x,b.z]:null;};
  /* a request counts only what is built after it was asked for (the start map already has picnic tables by the beach) */
  const cnt=k=>{const c=cafeM();return props(k).filter(p=>k==='planter'?(c&&Math.hypot(p.x-c[0],p.z-c[1])<26):nearWaterM(p.x,p.z,k==='bench'?9:10)).length;};
  const base=k=>{st()['b_'+k]=cnt(k);};const baseOf=k=>st()['b_'+k]||0;
  function benchSeat(){const b=props('bench').find(p=>nearWaterM(p.x,p.z,9));if(!b)return null;const g=IBMAP.toGame(b.x,b.z);const f=freeNear(g[0],g[1]+1.2);return f;}
  const toG=p=>{const g=IBMAP.toGame(p.x,p.z);return[g[0],g[1]];};
  quest({id:'nq_bench',title:'A Seat by the Sea',giver:'Bob the koala',coins:70,
    desc:'Bob likes to sit and watch the water, the way he and Rose used to. But every bench on the island faces a road. Build him a bench close to the sea in the Island Builder.',
    steps:[{l:'Talk to Bob',tp:()=>[NPC.bob.x,NPC.bob.z]},{l:'Build a bench by the water (Island Builder → decor)',tp:()=>{const b=props('bench').find(p=>nearWaterM(p.x,p.z,9));return b?toG(b):null;}},
      {l:'Tell Bob his seat is ready',tp:()=>[NPC.bob.x,NPC.bob.z]}],outro:'Bob sits on his bench by the sea most afternoons now.'});
  quest({id:'nq_flowers',title:'Nonna’s Flowers',giver:'Nonna Shell',coins:70,
    desc:'Before the storm the café front was full of flowers. Nonna would love three flower planters close to Kip’s café again.',
    steps:[{l:'Talk to Nonna Shell',tp:()=>[NPC.nonna.x,NPC.nonna.z]},{l:'Put 3 flower planters near the café (Island Builder → decor)',tp:()=>cafeM()?(()=>{const g=IBMAP.toGame(...cafeM());return[g[0],g[1]];})():null},
      {l:'Show Nonna the flowers',tp:()=>[NPC.nonna.x,NPC.nonna.z]}],outro:'Nonna waters the planters every morning with her teapot.'});
  quest({id:'nq_picnic',title:'Crumbs for the Chicks',giver:'Mina the gull',coins:60,mood:'funny',
    desc:'Mina has a plan: a picnic table near the beach means picnics, picnics mean crumbs, and crumbs mean lunch for three hungry chicks.',
    steps:[{l:'Talk to Mina',tp:()=>[NPC.mina.x,NPC.mina.z]},{l:'Build a picnic table near the beach (Island Builder → decor)',tp:()=>{const b=props('picnic').find(p=>nearWaterM(p.x,p.z,10));return b?toG(b):null;}},
      {l:'Tell Mina',tp:()=>[NPC.mina.x,NPC.mina.z]}],outro:'Not one crumb has hit the ground at that table since.'});
  /* Old Hoot's photo of the lighthouse garden before the storm: what stood where, in builder units from the lighthouse */
  const PHOTO=[['bench',7,2],['bench',-7,2],['lamp',0,9],['lamp',6,7],['lamp',-6,7],['planter',3,-8],['planter',-3,-8],['picnic',10,9]];
  const PHOTO_T=[['islandpine',11,-7],['islandpine',-11,-7],['islandpine',0,-13]];
  function photoScore(){const L=lighthouse();if(!L)return{n:0,of:PHOTO.length+PHOTO_T.length,stars:0};const used=new Set();let n=0;const D=doc();
    const near=(list,k,dx,dz)=>{let best=-1,bd=4.5;(list||[]).forEach((p,i)=>{if(p.k!==k||used.has(list===D.trees?'t'+i:'p'+i))return;const d=Math.hypot(p.x-(L.mx+dx),p.z-(L.mz+dz));if(d<bd){bd=d;best=i;}});if(best>=0){used.add(list===D.trees?'t'+best:'p'+best);return true;}return false;};
    PHOTO.forEach(([k,dx,dz])=>{if(near(D.props,k,dx,dz))n++;});PHOTO_T.forEach(([k,dx,dz])=>{if(near(D.trees,k,dx,dz))n++;});const of=PHOTO.length+PHOTO_T.length,f=n/of;return{n,of,stars:f>=1?3:f>=.75?2:f>=.5?1:0};}
  function showPhoto(cb){const sc=photoScore();const d=panel('<div class="t">Old Hoot’s photo · the lighthouse garden</div><div class="h">Build the same things in the same places round the lighthouse (Island Builder).</div><canvas width="280" height="230"></canvas><div class="h">Matching now: '+sc.n+' / '+sc.of+' · '+('★'.repeat(sc.stars)||'no stars yet')+'</div><button type="button">OK</button>');
    const x=d.querySelector('canvas').getContext('2d');const g=x.createRadialGradient(140,115,20,140,115,170);g.addColorStop(0,'#e8d2a4');g.addColorStop(1,'#b08a5a');x.fillStyle=g;x.fillRect(0,0,280,230);
    const K=7,P=(dx,dz)=>[140+dx*K,110+dz*K];x.strokeStyle='rgba(90,60,30,.35)';x.lineWidth=1;for(let i=-3;i<=3;i++){x.beginPath();x.moveTo(140+i*40,0);x.lineTo(140+i*40,230);x.stroke();x.beginPath();x.moveTo(0,110+i*40);x.lineTo(280,110+i*40);x.stroke();}
    x.fillStyle='#5a3a1e';x.beginPath();x.arc(140,110,13,0,7);x.fill();x.fillStyle='#e8d2a4';x.font='700 10px system-ui';x.textAlign='center';x.fillText('⛯',140,114);
    const ico={bench:'🪑',lamp:'💡',planter:'🌷',picnic:'🧺',islandpine:'🌲'};x.font='18px system-ui';PHOTO.concat(PHOTO_T).forEach(([k,dx,dz])=>{const p=P(dx,dz);x.fillText(ico[k],p[0],p[1]+6);});
    x.fillStyle='rgba(60,40,20,.8)';x.font='italic 700 11px Georgia,serif';x.fillText('Lighthouse garden, summer before the storm',140,222);
    d.querySelector('button').onclick=()=>{closeP(d);cb&&cb(sc);};}
  quest({id:'nq_photo',title:'Old Hoot’s Old Photo',giver:'Old Hoot',coins:60,
    desc:'Old Hoot keeps a faded photo of the lighthouse garden from the summer before the storm: benches, lamps, flower planters, a picnic table and three island pines. He would love to see it like that again.',
    steps:[{l:'Talk to Old Hoot by the lighthouse',tp:()=>[NPC.hoot.x,NPC.hoot.z]},{l:'Rebuild the garden like the photo (at least 1 star)',tp:()=>{const L=lighthouse();return L?[L.x,L.z]:null;}},{l:'Show Old Hoot',tp:()=>[NPC.hoot.x,NPC.hoot.z]}],
    outro:()=>'Old Hoot gave it '+'★'.repeat(st().photoBest||1)+'. Make it match even better for a bigger tip.'});

  /* =====================================================================================
     GROUP 3: every day and every week
     ===================================================================================== */
  const ITEM={marsh:'a golden marshmallow',creek:'a fresh creek fish',tea:'a flask of campfire tea'};
  const HOW={marsh:'roast one golden at the campfire',creek:'fish the creek at the camp',tea:'brew it on the campfire'};
  const WANT={bob:{marsh:'Rose loved them golden. Just golden, never burnt.',creek:'A fish from a freshwater creek? I haven’t had one since I was a boy.',tea:'A flask of that campfire tea would make my afternoon.'},
    remy:{marsh:'I want to try a toasted marshmallow in a mocha. For science.',creek:'A creek fish for the grill. Don’t tell the sea fish.',tea:'Campfire tea! I need to know what I’m up against.'},
    mina:{marsh:'The chicks have heard about marshmallows. They will not stop talking about marshmallows.',creek:'Fish for the chicks. A creek one. They’re fussy now.',tea:'Tea? ...Fine. Yes. Don’t look at me.'},
    nonna:{marsh:'A golden marshmallow, dear. My dentist isn’t here.',creek:'Bring me a creek fish and I’ll show you how my mother cooked them.',tea:'Campfire tea. I want to compare it with mine. Mine will win.'},
    hoot:{marsh:'Hoo. A marshmallow, golden as the lighthouse lamp.',creek:'A fish from the creek. The sea fish talk too much.',tea:'Something warm for the night watch. Campfire tea would do.'}};
  quest({id:'nq_order',title:'Today’s Special Order',giver:'A friend on the island',coins:35,
    desc:'Every day one friend on the island asks for a treat you can only get at the Serpentine Falls camp. A new order comes in each morning.',
    steps:[{get l(){const o=st().ord;return o?NAMES[o.who]+' wants '+ITEM[o.item]:'A new order every morning';},tp:()=>null},
      {get l(){const o=st().ord;return o?'Get '+ITEM[o.item]+' at the camp ('+HOW[o.item]+')':'Get it at the camp';},zone:'srp',tp:()=>{if(!campOK())return null;const o=st().ord;if(o&&o.item==='creek'){const c=window.__CAMPFUN&&__CAMPFUN.creek;return c&&c[0]?[c[0].x,c[0].z]:null;}return fire();}},
      {get l(){const o=st().ord;return o?'Bring it to '+NAMES[o.who]:'Deliver it';},tp:()=>{const o=st().ord;const n=o&&NPC[o.who];return n?[n.x,n.z]:null;}}],
    outro:()=>'A new order comes in tomorrow morning.'});
  function newOrder(){const n=st();if(n.ord&&n.ord.day===S.day)return;if(!(step('nq_chicks')>=2||step('nq_tea')>=2||step('nq_possum')>=3||(S.campfun&&(S.campfun.golden||S.campfun.wishes))))return;/* once Kip knows the camp */
    const who=R(['bob','remy','mina','nonna','hoot']),items=['marsh','creek'].concat(step('nq_tea')>=4?['tea']:[]);n.ord={day:S.day,who,item:R(items)};S.sq=S.sq||{};S.sq.nq_order=1;
    if(n.bag[n.ord.item])S.sq.nq_order=2;try{save();}catch(e){}toast('📝 Today’s special order: '+NAMES[who]+' wants '+ITEM[n.ord.item]+'.',4);}
  function gotItem(k){const n=st();n.bag[k]=(n.bag[k]||0)+1;const o=n.ord;if(o&&o.day===S.day&&o.item===k&&step('nq_order')===1){S.sq.nq_order=2;toast('📝 Got '+ITEM[k]+'! Bring it to '+NAMES[o.who]+' on the island.',3.5);}try{save();}catch(e){}}
  /* the weekend trip */
  const weekId=()=>Math.floor(((S.day||1)+1)/7);const weekend=()=>{const d=(S.day||1)%7;return d===6||d===0;};
  quest({id:'nq_weekend',title:'Weekend at the Falls',giver:'Marlo the camper',coins:40,
    desc:'Every weekend Marlo drives out to the falls anyway, and there is room for two more. Take a friend, sit by the fire and get to know them.',
    steps:[{l:'It’s the weekend! Marlo has room for a friend',tp:()=>null},{l:'Ask Marlo for a weekend trip with a friend',tp:()=>{const C=window.__CAMPFISH,d=C&&(C.door||C.npc);return d?[d.x,d.z]:null;}},
      {get l(){const t=st().trip;return'Sit by the campfire with '+(t?NAMES[t.who]:'your friend');},zone:'srp',tp:()=>campOK()?fire():null}],
    outro:()=>'See you next weekend!'});
  const CHAT={bob:[['Rose used to say a fire is a television for people with good sense.','She was right, you know. Look at it.'],['I sold insurance for forty years. Forty years! I could have been sitting by fires.','Don’t wait as long as I did, Kip.']],
    remy:[['Do you think the possums here have a coffee cart? Somebody should. I’m just saying.','...Okay, I’m saying I want to open a possum coffee cart.'],['When my cart broke down in the city, nobody stopped. Here everyone stops.','I didn’t know places like that were real.']],
    mina:[['The chicks are asleep in the van. First quiet night I’ve had in a month.','...Thanks for asking me. Don’t make it weird.'],['Their dad would’ve loved this. He liked high places.','Anyway. Pass the marshmallows.']],
    nonna:[['I’ve seen eighty storms and never once a waterfall. Look at it, Kip.','Next time, I’m bringing my swimming cap.'],['My mother told stories round a fire like this. Every one of them had a turtle hero.','Funny, that.']],
    hoot:[['Out here there’s no lamp to keep. Just stars. Hoo.','I could get used to it. For one night.'],['Every light in the city is someone who couldn’t sleep. Every star is someone who never had to try.','...I made that up just now. Not bad, is it?']]};
  /* meteor nights: Old Hoot writes on the morning */
  const meteorDay=()=>(S.day||1)>=3&&(S.day||1)%5===3;
  window.__METEOR=()=>meteorDay()&&zone()==='srp';
  quest({id:'nq_meteor',title:'Meteor Night',giver:'Old Hoot',coins:45,
    desc:'Old Hoot keeps an eye on the sky. On meteor nights there are shooting stars everywhere over the camp, far from the island lights.',
    steps:[{l:'Old Hoot: meteor shower tonight',tp:()=>null},{l:'Get to Serpentine Falls before dark',zone:'srp',tp:()=>null},{l:'Watch the stars by the campfire after dark',zone:'srp',tp:()=>campOK()?fire():null}],
    outro:()=>'The next meteor night is in five days. Old Hoot will write.'});
  function daily(){const n=st();newOrder();if(n.dday===S.day)return;n.dday=S.day;
    if(weekend()&&n.wkSet!==weekId()&&Object.keys(n.met).length){n.wkSet=weekId();S.sq=S.sq||{};S.sq.nq_weekend=1;toast('🚐 It’s the weekend: Marlo has room for a friend.',4);}
    if(meteorDay()&&n.metDay!==S.day){n.metDay=S.day;S.sq=S.sq||{};S.sq.nq_meteor=1;S.mail=S.mail||[];S.mail.unshift({day:S.day,from:'Old Hoot',text:'Kip, the sky will be busy tonight: a meteor shower. The island lights wash it out. Go to the falls, lie back by the fire after dark and count them. Hoo. Old Hoot',coins:0,read:false,got:false});toast('📬 A letter from Old Hoot about tonight’s sky.',4);}
    if(!meteorDay()&&step('nq_meteor')>0&&step('nq_meteor')<3)S.sq.nq_meteor=0;
    try{save();}catch(e){}}

  /* =====================================================================================
     GROUP 2: fishing, diving, racing
     ===================================================================================== */
  quest({id:'nq_gusfish',title:'Gus’s Fish Book',giver:'Captain Gus',coins:90,
    desc:'Captain Gus has kept a fish book since he was a chick. Fill five pages for him: five different fish, and at least one from a freshwater creek, which he has never fished.',
    steps:[{l:'Talk to Captain Gus',tp:()=>gus&&gus.mesh?[gus.mesh.position.x,gus.mesh.position.z]:null},{get l(){const f=st().gusF||{};return'Catch 5 different fish, one from the camp creek ('+Object.keys(f).length+'/5)';},tp:()=>null},
      {l:'Show Gus the fish book',tp:()=>gus&&gus.mesh?[gus.mesh.position.x,gus.mesh.position.z]:null}],outro:'Gus has a whole new chapter: Freshwater.'});
  function treasure(){const n=st();if(n.tx&&!blocked(n.tx[0],n.tx[1]))return n.tx;const C=cafe();let s=(SLOT||1)*7919+13;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};
    for(let i=0;i<400;i++){const a=rnd()*6.283,r=25+rnd()*45,x=C.x+Math.cos(a)*r,z=C.z+Math.sin(a)*r;if(blocked(x,z))continue;const k=kindAtG(x,z);if(!k||k==='water'||k==='path')continue;let ok=true;for(let b=0;b<8;b++){const u=b/8*6.283;if(kindAtG(x+Math.cos(u)*3,z+Math.sin(u)*3)==='water')ok=false;}if(!ok)continue;n.tx=[+x.toFixed(2),+z.toFixed(2)];return n.tx;}
    return null;}
  quest({id:'nq_wreck',title:'The Wreck Map',giver:'Old Hoot',coins:200,
    desc:'Old Hoot remembers a captain who tore his map in three before his ship sank off the reef. The pieces should still be down there in the wreck. Put them together and the X marks the spot.',
    steps:[{l:'Talk to Old Hoot',tp:()=>[NPC.hoot.x,NPC.hoot.z]},{get l(){return'Dive at the Wreck by the reef for the map pieces ('+(st().pieces||0)+'/3, Dive menu)';},tp:()=>null},
      {l:'Bring the pieces to Old Hoot',tp:()=>[NPC.hoot.x,NPC.hoot.z]},{l:'Dig at the X on the island',tp:()=>treasure()}],
    outro:'Inside the chest: old coins and a brass compass that always points to the café.'});
  quest({id:'nq_race',title:'Remy’s Challenge',giver:'Remy the possum',coins:120,mood:'funny',
    desc:'Remy has decided he is Kip’s rival. Win three boat races round the island and he will hand over the gold jet ski he has been polishing for months.',
    steps:[{l:'Talk to Remy',tp:()=>[NPC.remy.x,NPC.remy.z]},{get l(){return'Win 3 boat races at the Main Jetty ('+(st().wins||0)+'/3)';},tp:()=>null},{l:'Tell Remy',tp:()=>[NPC.remy.x,NPC.remy.z]}],
    outro:'The gold jet ski is yours for every race now.'});
  window.__goldSki=()=>step('nq_race')>=3;

  /* ---------------- what each friend says (talk targets) ---------------- */
  const meet=k=>{st().met[k]=1;};
  function talk(k){meet(k);const o=st().ord;
    if(o&&o.day===S.day&&o.who===k&&step('nq_order')===2&&st().bag[o.item]){st().bag[o.item]--;bond(k,1);adv('nq_order',[{who:NAMES[k],text:R(['Oh, you remembered! Thank you, Kip.','Now that is service. A café that delivers from the hills.','Perfect. Exactly what I wanted.'])}]);return;}
    const L=TALK[k]&&TALK[k]();if(L)return;
    if(o&&o.day===S.day&&o.who===k&&step('nq_order')<3){say([{who:NAMES[k],text:WANT[k][o.item]},'Kip: I’ll get it at the camp: '+HOW[o.item]+'.']);return;}
    say([{who:NAMES[k],text:R(IDLE[k])}]);}
  const IDLE={bob:['Lovely day for sitting. Every day is, at my age.','The tourists here are so polite. Except the gulls.','Rose would have loved your café, Kip.'],
    remy:['My coffee cart broke down in the city. Best thing that ever happened to me.','Is your milk frother faster than mine? Don’t answer.','Possums are night people. Coffee is a lifestyle choice.'],
    mina:['Don’t look at me like I’m going to steal your croissant. ...Today.','The chicks are napping. Speak quietly or I’ll peck you.','Fish are scarce. Crumbs are not.'],
    nonna:['I’ve seen eighty storms, dear. This weather is nothing.','Tea is a hug you can drink. Remember that.','My kiosk sold tea for fifty years. Your café is a fine young thing.'],
    hoot:['Hoo. The lamp turns on its own now. I just keep it company.','Good ideas come late at night. Don’t stay up too late.','Every ship that passed was somebody’s story. Hoo.']};
  const TALK={
    mina(){if(at('nq_chicks',0)){adv('nq_chicks',[{who:'Mina',text:'Kip. You’re good at fixing things. Fix this: my chicks can’t fly.'},{who:'Mina',text:'Every time they jump, the island wind flips them over. Pip lands on his head. Squall lands on Pip. Crumb won’t jump at all.'},
          'Kip: Marlo camps at Serpentine Falls. There’s a calm pool under the waterfall. Soft landing!',{who:'Mina',text:'...A pool. Fine. We’ll meet you there. Bring your van friend.'}]);return true;}
      if(at('nq_chicks',1)||at('nq_chicks',2)){say([{who:'Mina',text:'We’re waiting at the falls pool. Don’t make me come back here and get you.'}]);return true;}
      if(at('nq_chicks',3)){adv('nq_chicks',[{who:'Mina',text:'They flew all the way home. All three. Crumb did a loop on purpose. ...I think it was on purpose.'},{who:'Mina',text:'Thank you, Kip. Don’t tell anyone I said that.'}],()=>{bond('mina',2);});return true;}
      if(step('nq_chicks')>=4&&at('nq_picnic',0)){base('picnic');adv('nq_picnic',[{who:'Mina',text:'Now that they can fly, they’re always hungry. Here’s my plan.'},{who:'Mina',text:'Picnic table near the beach. Picnics mean sandwiches. Sandwiches mean crumbs. Crumbs mean lunch.'},'Kip: You want me to build a crumb trap.',{who:'Mina',text:'I want you to build a lunch opportunity. Island Builder. Near the sand.'}]);return true;}
      if(at('nq_picnic',2)){adv('nq_picnic',[{who:'Mina',text:'I saw it. I already had half a ham sandwich off it. Good work.'}],()=>bond('mina',1));return true;}
      if(at('nq_picnic',1)){say([{who:'Mina',text:'Picnic table. By the beach. I’m not getting any younger and neither are the sandwiches.'}]);return true;}return false;},
    bob(){if(at('nq_tea',0)){adv('nq_tea',[{who:'Bob',text:'Kip, can I ask a silly favour? Rose always said tea brewed over a campfire, with a lemon-scented gum leaf, was the best in the world.'},
          {who:'Bob',text:'I’ve tried at home with the kettle. It’s not the same. Is there a campfire anywhere round here?'},'Kip: Marlo’s camp at Serpentine Falls! Gum trees everywhere. Come with us.',{who:'Bob',text:'I’ll pack my good mug.'}]);return true;}
      if(at('nq_tea',1)||at('nq_tea',2)){say([{who:'Bob',text:'I’ll be at the camp fire with my mug, whenever you’re ready.'}]);return true;}
      if(at('nq_tea',3)){adv('nq_tea',[{who:'Bob',text:'*takes a long sip* ...Smoke, gum leaf, a bit of bush.'},{who:'Bob',text:'That’s her tea, Kip. That’s exactly her tea.'}],()=>bond('bob',2));return true;}
      if(step('nq_tea')>=4&&at('nq_bench',0)){base('bench');adv('nq_bench',[{who:'Bob',text:'Rose and I used to sit by the water every evening. Every bench here faces a road now.'},'Kip: Then I’ll build you one facing the sea. Island Builder, right by the water.',{who:'Bob',text:'You’d do that? I’ll bring a cushion.'}]);return true;}
      if(at('nq_bench',1)){say([{who:'Bob',text:'A bench close enough to hear the water. No rush. I’ve got all the time in the world.'}]);return true;}
      if(at('nq_bench',2)){adv('nq_bench',[{who:'Bob',text:'I sat on it this morning. The waves, the gulls arguing... she’d have loved it.'}],()=>{bond('bob',1);const n=NPC.bob;if(n.C){scene.remove(n.C.root);n.C=null;}});return true;}return false;},
    nonna(){if(at('nq_possum',0)){adv('nq_possum',[{who:'Nonna Shell',text:'Kip, dear. Somebody has taken my teapot. Fifty years I’ve had that teapot.'},{who:'Remy',text:'And my milk jug! And YOUR spare apron!'},
          {who:'Nonna Shell',text:'There are little muddy paw prints right up to that camper van. I’m not accusing anyone. I’m just saying where the paw prints go.'}]);return true;}
      if(at('nq_possum',4)){adv('nq_possum',[{who:'Nonna Shell',text:'My teapot! Not a scratch. And it smells of... eucalyptus?'},'Kip: It’s been on holiday at a waterfall.',{who:'Nonna Shell',text:'Lucky teapot. Next time take me too.'}],()=>bond('nonna',2));return true;}
      if(step('nq_possum')>=1&&step('nq_possum')<4){say([{who:'Nonna Shell',text:'Any news of my teapot, dear?'}]);return true;}
      if(step('nq_possum')>=5&&at('nq_flowers',0)){base('planter');adv('nq_flowers',[{who:'Nonna Shell',text:'Before the storm, the café front was all flowers. The bees came for my tea and stayed for the flowers.'},'Kip: I could put planters back. Three of them, right by the café?',{who:'Nonna Shell',text:'Three is a good number. Like sugars.'}]);return true;}
      if(at('nq_flowers',1)){say([{who:'Nonna Shell',text:'Three flower planters close to the café, dear. The Island Builder, decor page.'}]);return true;}
      if(at('nq_flowers',2)){adv('nq_flowers',[{who:'Nonna Shell',text:'Look at that. The bees found them before I did.'}],()=>bond('nonna',1));return true;}return false;},
    remy(){if(at('nq_race',0)){adv('nq_race',[{who:'Remy',text:'Kip. I’ve decided. You are my rival.'},'Kip: Since when?',{who:'Remy',text:'Since your coffee got better than mine. I can’t beat your coffee, so I’ll beat you on the water. Boat race, Main Jetty.'},
          {who:'Remy',text:'Win three races and I’ll give you the gold jet ski I’ve been polishing. Lose and... I don’t know yet. Something embarrassing.'}]);return true;}
      if(at('nq_race',1)){say([{who:'Remy',text:'Wins so far: '+(st().wins||0)+'. The gold jet ski is getting impatient.'}]);return true;}
      if(at('nq_race',2)){adv('nq_race',[{who:'Remy',text:'Three wins. Fine. FINE. The gold jet ski is yours.'},{who:'Remy',text:'...Rematch next week. And the week after.'}],()=>bond('remy',2));return true;}return false;},
    hoot(){if(at('nq_photo',0)&&(S.day||1)>=2){adv('nq_photo',[{who:'Old Hoot',text:'Hoo. Look at this, young Kip. The lighthouse garden, the summer before the storm.'},{who:'Old Hoot',text:'Benches, lamps, flower planters, a picnic table, three island pines. I sat out there every evening.'},'Kip: I could build it again. Just like the photo.'],()=>showPhoto());return true;}
      if(step('nq_photo')>=1){const sc=photoScore(),n=st();if(at('nq_photo',2)){adv('nq_photo',[{who:'Old Hoot',text:'Hoo... it looks like that summer again. '+'★'.repeat(sc.stars)+'.'}],()=>{n.photoBest=sc.stars;bond('hoot',2);});return true;}
        if(step('nq_photo')>=3&&sc.stars>(n.photoBest||0)){const pay=rw([0,30,60,100][sc.stars]-[0,30,60,100][n.photoBest||0]);n.photoBest=sc.stars;S.coins+=pay;save();say([{who:'Old Hoot',text:'Even closer to the photo now. '+'★'.repeat(sc.stars)+'. Here, for your trouble.'},{who:'',text:'+'+pay+' coins'}]);return true;}
        if(at('nq_photo',1)){say([{who:'Old Hoot',text:'Not quite like the photo yet. Have another look.'}],()=>showPhoto());return true;}}
      if(at('nq_wreck',0)&&(S.day||1)>=3){adv('nq_wreck',[{who:'Old Hoot',text:'Hoo. Before your time, a captain tore his map in three and swore nobody would ever find his treasure.'},{who:'Old Hoot',text:'His ship went down off the reef. The pieces should still be in the wreck. Take the dive boat to the Wreck by the reef.'}]);return true;}
      if(at('nq_wreck',2)){adv('nq_wreck',[{who:'Old Hoot',text:'Three pieces... put them together. There. That bend is the bay, and the X... hoo, it’s on the island.'},'Kip: Then I’m going digging!'],()=>{const t=treasure();if(t)toast('🗺️ The X is marked on your map. Follow the quest arrow.',4);});return true;}
      if(at('nq_wreck',1)){say([{who:'Old Hoot',text:'Map pieces so far: '+(st().pieces||0)+' of 3. The Wreck by the reef, young Kip.'}]);return true;}return false;}};
  /* ---------------- talk targets and quest actions ---------------- */
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);if(VISIT||!running)return T;try{const z=zone();
      for(const k of['mina','bob','remy','nonna','hoot']){const n=NPC[k];if(!n.C||n.zone!==z)continue;const o=st().ord;const flag=(o&&o.day===S.day&&o.who===k&&step('nq_order')<3)||hasNews(k);T.push({x:n.x,z:n.z,r:1.4,label:(flag?'❗ ':'')+'Talk to '+NAMES[k],act:()=>talk(k)});}
      if(z==='island'){
        if(gus&&gus.mesh&&(at('nq_gusfish',0)&&unlocked('fishing')||at('nq_gusfish',2))){const p=gus.mesh.position;T.push({x:p.x,z:p.z,r:1.6,label:'❗ Talk to Gus about his fish book',act:gusTalk});}
        const C=window.__CAMPFISH;if(C&&C.npc){if(at('nq_possum',1))T.push({x:C.npc.x,z:C.npc.z,r:1.5,label:'❗ Ask Marlo about the paw prints',act:()=>adv('nq_possum',[{who:'Marlo',text:'Paw prints? Oh no. Oh, I know exactly who that is.'},{who:'Marlo',text:'A brushtail possum stowed away in my van after the last camp trip. She rode home with me this morning and jumped out at the falls with a very heavy bag.'},'Kip: Nonna’s teapot.',{who:'Marlo',text:'Hop in. She’ll have hidden it all in the forest round the camp.'}])});
          if(at('nq_weekend',1)){const d=C.door||C.npc;T.push({x:d.x+.6,z:d.z+.6,r:1.4,label:'🚐 Weekend trip with a friend',act:weekendPick});}}
        if(at('nq_wreck',3)){const t=treasure();if(t)T.push({x:t[0],z:t[1],r:1.6,label:'⛏️ Dig at the X',act:digTreasure});}}
      if(z==='srp'&&campOK()){
        if(at('nq_chicks',2)&&NPC.minaCamp.C)T.push({x:NPC.minaCamp.x,z:NPC.minaCamp.z,r:1.6,label:'❗ Flying lessons with Mina',act:lessons});
        if(at('nq_tea',1)){const L=glints('leaves',forestSpots(3,4242).map(p=>Object.assign(p,{col:'#7a9a4a'})));L.forEach(p=>{if(!p.got)T.push({x:p.x,z:p.z,r:1.3,label:'Pick a lemon-scented gum leaf',act:()=>{p.got=true;scene.remove(p.g);const left=L.filter(q=>!q.got).length;if(left)toast('🍃 Gum leaf '+(3-left)+'/3',2.5);else{dropGlints('leaves');adv('nq_tea',['Kip: Three leaves. They smell like lemons and rain. Back to the fire.']);}}});});}
        if(at('nq_tea',2)&&NPC.bobCamp.C)T.push({x:NPC.bobCamp.x,z:NPC.bobCamp.z,r:1.6,label:'❗ Brew the tea with Bob',act:()=>brew(true)});
        if(step('nq_tea')>=4){const f=fire();T.push({x:f[0]+.2,z:f[1]-1,r:1.3,label:'Brew campfire tea',act:()=>brew(false)});}
        if(at('nq_possum',2)){const cols=['#e8e0d0','#c8d8e8','#d8634a'],nm=['Nonna’s teapot','Remy’s milk jug','Kip’s spare apron'];const L=glints('loot',forestSpots(3,977).map((p,i)=>Object.assign(p,{col:cols[i],name:nm[i]})));
          L.forEach(p=>{if(!p.got)T.push({x:p.x,z:p.z,r:1.3,label:'Pick up '+p.name,act:()=>{p.got=true;scene.remove(p.g);const left=L.filter(q=>!q.got).length;if(left)toast('🔎 Found '+p.name+' · '+left+' to go',2.6);else{dropGlints('loot');adv('nq_possum',['Kip: Teapot, milk jug, apron. All here. Now, where’s our burglar?']);}}});});}
        if(at('nq_possum',3)){const P=QS.nq_possum.steps[3].tp();if(P)T.push({x:P[0],z:P[1],r:1.5,label:'❗ Wait by the food box',act:burglar});}
        if(at('nq_weekend',2)&&NPC[st().trip.who+'Trip']&&NPC[st().trip.who+'Trip'].C){const n=NPC[st().trip.who+'Trip'];T.push({x:n.x,z:n.z,r:1.6,label:'❗ Sit by the fire with '+NAMES[st().trip.who],act:fireChat});}}
    }catch(e){console.warn('newquests targets',e);}return T;};
  function hasNews(k){const d=S.day||1;return(k==='mina'&&(at('nq_chicks',0)||at('nq_chicks',3)||(step('nq_chicks')>=4&&at('nq_picnic',0))||at('nq_picnic',2)))||(k==='bob'&&(at('nq_tea',0)||at('nq_tea',3)||(step('nq_tea')>=4&&at('nq_bench',0))||at('nq_bench',2)))||
      (k==='nonna'&&(at('nq_possum',0)||at('nq_possum',4)||(step('nq_possum')>=5&&at('nq_flowers',0))||at('nq_flowers',2)))||(k==='remy'&&(at('nq_race',0)||at('nq_race',2)))||
      (k==='hoot'&&((at('nq_photo',0)&&d>=2)||at('nq_photo',2)||(at('nq_wreck',0)&&d>=3)||at('nq_wreck',2)));}
  function gusTalk(){if(at('nq_gusfish',0)){adv('nq_gusfish',[{who:'Gus',text:'Kip! Come look. My fish book. Sixty years of sea fish, every page.'},{who:'Gus',text:'But no freshwater ones. Never fished a creek in my life. Pelicans don’t do hills.'},'Kip: I’ll fill some pages for you. Five kinds, and one from the creek at the falls.',{who:'Gus',text:'Ha! Write neatly.'}]);return;}
    if(at('nq_gusfish',2))adv('nq_gusfish',[{who:'Gus',text:'*turns the pages slowly* ...A creek fish. In my book. Look at that.'},{who:'Gus',text:'You’ve got a captain’s patience, Kip.'}]);}
  function lessons(){const chicks=['Pip','Squall','Crumb'];timing({title:'Flying lessons',hint:'Tap when the chick is over the gold ring: wings out, soft landing in the pool!',rounds:3,need:2,speed:.75,width:.22,btn:'Wings out!',
      yes:'Splash! A perfect landing.',no:'Flap flap... belly flop!',pass:'Two good landings! They’ve got it.',fail:'Not yet. Mina says: again!',
      art:(x,r,t,s)=>{x.fillStyle='#2a6a8a';x.fillRect(0,96,260,40);x.strokeStyle='#e2c27c';x.lineWidth=3;x.beginPath();x.ellipse(130,112,26,7,0,0,7);x.stroke();const px=20+220*t,py=s==='hit'?108:s==='miss'?118:58+Math.sin(t*12)*6;
        x.fillStyle='#fafafa';x.beginPath();x.ellipse(px,py,13,9,0,0,7);x.fill();x.fillStyle=['#3a8ad8','#e8b030','#e86a9a'][r%3];x.fillRect(px-6,py+2,12,3);x.fillStyle='#e8b03a';x.beginPath();x.moveTo(px+12,py-2);x.lineTo(px+19,py);x.lineTo(px+12,py+2);x.fill();
        x.fillStyle='#f6efe0';x.font='700 13px system-ui';x.textAlign='left';x.fillText(chicks[r%3],12,22);}},
    ok=>{if(ok)adv('nq_chicks',[{who:'Mina',text:'Look at them! Pip went up, Squall went up, and Crumb... Crumb did a loop!'},{who:'Mina',text:'We’ll fly home. Meet us on the island.'}]);else say([{who:'Mina',text:'Again. They’re stubborn, like their mum.'}]);});}
  function brew(first){timing({title:'Campfire tea',hint:'Take the billy off the fire just before it boils, then drop in the gum leaf.',rounds:1,need:1,speed:.6,width:.2,btn:'Off the fire!',
      yes:'Just right: little bubbles at the edge.',no:'Too soon or too late.',pass:'Smoky, lemony, perfect.',fail:'Have another go.',
      art:(x,r,t)=>{x.fillStyle='#3a2a1e';x.fillRect(90,110,80,10);for(let i=0;i<10;i++){x.fillStyle=`rgba(255,${120+Math.random()*90|0},40,.5)`;x.beginPath();x.arc(130+(Math.random()-.5)*50,108-Math.random()*20,4+Math.random()*7,0,7);x.fill();}
        x.fillStyle='#8a8f98';x.fillRect(108,58,44,40);x.strokeStyle='#5a5f68';x.lineWidth=3;x.beginPath();x.arc(130,58,22,Math.PI,0);x.stroke();for(let i=0;i<Math.round(t*8);i++){x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.arc(112+i*5,56-Math.random()*4,2,0,7);x.fill();}}},
    ok=>{if(!ok){say(['Kip: Hmm. Again.']);return;}if(first)adv('nq_tea',[{who:'Bob',text:'*sniffs the steam* Oh. Oh, that’s it.'},'Kip: I’ll fill your flask. Taste it properly at home, by the sea.']);else gotItem('tea');});}
  function burglar(){adv('nq_possum',['Kip waits by the food box as the light goes orange. Something rustles.',{who:'Brushtail possum',text:'...Is that my teapot? I mean. Hello. Nice teapot. Whose is it.'},'Kip: Nonna’s. Why did you take it?',
      {who:'Brushtail possum',text:'Shiny things for my nest. A teapot is VERY shiny. Also I live in a tree, it gets cold.'},'Kip: How about this: leave the shiny things, and there’s a crust in the food box for you every camp night.',{who:'Brushtail possum',text:'...Deal. With jam?'}]);}
  function fireChat(){const t=st().trip,k=t.who;const n=(st().chatN=st().chatN||{});const i=(n[k]||0)%2;n[k]=(n[k]||0)+1;bond(k,2);adv('nq_weekend',CHAT[k][i].map(s=>({who:NAMES[k],text:s})).concat(['Kip: Same time next weekend?']));}
  function weekendPick(){const met=Object.keys(st().met).filter(k=>NAMES[k]);if(!met.length){say([{who:'Marlo',text:'Room for two! Go and say hello to people on the island first, then bring a friend.'}]);return;}
    choose('Who comes to the falls this weekend?',met.map(k=>[k,NAMES[k]+' '+'♥'.repeat(Math.min(5,Math.ceil((st().bond[k]||0)/2)))]),k=>{st().trip={who:k,wk:weekId()};adv('nq_weekend',[{who:NAMES[k],text:R(['A weekend away? I’ll pack!','The falls? Count me in.','...Fine. I’ll come.'])},{who:'Marlo',text:'Buckle up, you two!'}],()=>CAMPPARK.enter());});}
  function digTreasure(){adv('nq_wreck',['Kip digs where the X is... *clunk*.',{who:'',text:'A small sea chest! Old coins, and a brass compass whose needle always swings back towards the café.'}],()=>{st().compass=1;});}
  /* ---------------- progress from the rest of the game ---------------- */
  const _ef=endFishing;endFishing=function(ok){const g=fishG;const r=_ef.apply(this,arguments);try{if(ok&&g&&g.f&&!g.f.junk&&g.spot){const n=st();
      if(g.spot.creek)gotItem('creek');
      if(at('nq_gusfish',1)){n.gusF=n.gusF||{};if(!n.gusF[g.f.id]){n.gusF[g.f.id]=g.spot.creek?'creek':'sea';const k=Object.keys(n.gusF).length,cr=Object.values(n.gusF).includes('creek');
        if(k>=5&&cr){S.sq.nq_gusfish=2;toast('📖 Five pages filled! Go and show Captain Gus.',4);}else toast('📖 Gus’s fish book: '+k+'/5'+(cr?'':' · still needs a creek fish (the camp)'),3);save();}}}}catch(e){}return r;};
  window.__onRoast=gold=>{if(gold)gotItem('marsh');};
  window.__onDive=p=>{if(!at('nq_wreck',1)||!p||p.k!=='wreck')return;const n=st();n.pieces=Math.min(3,(n.pieces||0)+1);setTimeout(()=>toast('🗺️ A torn map piece in the wreck! '+n.pieces+'/3',4),400);if(n.pieces>=3)S.sq.nq_wreck=2;save();};
  window.__onRaceFinish=p=>{if(!at('nq_race',1)||p!==1)return;const n=st();n.wins=(n.wins||0)+1;if(n.wins>=3)S.sq.nq_race=2;setTimeout(()=>toast(n.wins>=3?'🏁 Three wins! Go and tell Remy.':'🏁 Win '+n.wins+'/3 for Remy’s challenge',4),600);save();};
  window.__onStars=w=>{if(meteorDay()&&step('nq_meteor')>=1&&step('nq_meteor')<3&&w>0){S.sq.nq_meteor=2;setTimeout(()=>adv('nq_meteor',[{who:'Old Hoot',text:'(in a letter tucked in Kip’s bag) Did you count them? I counted '+(w+7)+' from the lighthouse. Hoo.'}]),400);}};
  function watch(){if(!running||VISIT||!S)return;daily();const z=zone();
    if(z==='srp'){if(at('nq_chicks',1))adv('nq_chicks',[{who:'Mina',text:'Over here, at the pool! The chicks are ready. Well. Ready-ish.'}]);
      if(at('nq_possum',2)&&!GL.loot)toast('🔎 Look for glints in the forest round the camp: the teapot, the milk jug and the apron.',4);
      if(meteorDay()&&at('nq_meteor',1)&&!night()&&S.time<1110)S.sq.nq_meteor=2;if(meteorDay()&&at('nq_meteor',1)&&night())S.sq.nq_meteor=2;
      if(at('nq_tea',1)&&!GL.leaves)toast('🍃 Lemon-scented gum leaves glint in the forest round the camp.',3);}
    if(at('nq_bench',1)&&cnt('bench')>baseOf('bench')){S.sq.nq_bench=2;toast('🪑 Bob’s bench is built! Go and tell him.',4);save();}
    if(at('nq_flowers',1)){const c=cafeM();if(c&&cnt('planter')>=baseOf('planter')+3){S.sq.nq_flowers=2;toast('🌷 Three planters by the café! Go and tell Nonna.',4);save();}}
    if(at('nq_picnic',1)&&cnt('picnic')>baseOf('picnic')){S.sq.nq_picnic=2;toast('🧺 Mina’s picnic table is built! Tell her.',4);save();}
    if(at('nq_photo',1)&&photoScore().stars>=1){S.sq.nq_photo=2;toast('🦉 The lighthouse garden looks like the photo. Show Old Hoot!',4);save();}}
  setInterval(()=>{try{watch();}catch(e){console.warn('newquests',e);}},1500);
  let last=performance.now();(function loop(now){requestAnimationFrame(loop);const dt=Math.min(.1,(now-last)/1000);last=now;try{npcTick(dt);glintTick(now/1000);}catch(e){}})(last);
  NQ.QS=QS;NQ.NPC=NPC;NQ.st=st;NQ.adv=adv;NQ.photoScore=photoScore;NQ.treasure=treasure;NQ.talk=talk;
  console.log('NEWQUESTS lab on');
})();
