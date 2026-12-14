// ---------- Brick Town quests, part 2 (Paul, 12 Dec 2026: design approved 'ทำเลย'; doc claude/quokka-cafe-brick-town-quests-design.md) ----------
// Builds on part 188-brickquests (never edits it): uses __BRICKQ (NPC table its loop builds and animates, H() = S.brick, step, addBricks).
// New people, all in hi-vis except Squeak: Big Mick (haul boss, echidna look on the possum body), Pearl (baker, galah look on the gull body),
// Bolt (hardware, wombat look on the koala body), Mabel (Commercial Hotel publican, emu look on the osprey body), Mayor Clementine
// (cockatoo look on the gull body) and Squeak, the brickworks' runaway canary. The engine has no echidna/galah/wombat/emu/cockatoo
// bodies yet, so these are recoloured look-alikes.
// Main line 'brick' gets chapters 2-4: Clay for the kilns (Ruby), The clock that's always fast (Clementine), Founders' Day (Clementine,
// from the real day after chapter 3). Side quests (SIDEQ, zone brk): Big Mick's Haul Shift (hard hat for Kip), Pearl's Pie Run (daily),
// Bolt's Fix-It List (one job a real day, Bolt's toolbox for the café), Mabel's Tall Tales, Squeak Got Out Again (daily).
// Rewards that are things: Mick's hard hat (Kip wears it in Brick Town, on the Anime head), Bolt's toolbox and the Brick Town arch
// (Deco Kit pieces 'toolbox' / 'brickarch', quest-only, put in café storage). Daily things use RDAY(). ?nobrickq2 = off. QA: __BRICKQ2.
var BRICKQ2_LIVE=true;
const BRICKQ2={on:BRICKQ2_LIVE&&typeof BRICKQ!=='undefined'&&BRICKQ.on&&!/[?&#]nobrickq2\b/.test(location.search+location.hash)};window.__BRICKQ2=BRICKQ2;
if(BRICKQ2.on)(()=>{
  const BQ=BRICKQ,H=()=>BQ.H(),NPC=BQ.NPC;
  const B2=()=>window.__BRICK2||null;
  const inBrk=()=>{try{return zoneOf(player.x)==='brk'&&!!B2();}catch(e){return false;}};
  const W=(lx,lz)=>{const b=B2();return[b.CX+lx,b.CZ+lz];};
  const walk=(x,z)=>{try{return B2().K.walk(x,z);}catch(e){return true;}};
  function freeSpot(lx,lz){for(let r=0;r<9;r+=.6)for(let a=0;a<16;a++){const t=a/16*6.283,[x,z]=W(lx+Math.cos(t)*r,lz+Math.sin(t)*r);if(walk(x,z)&&walk(x+.6,z)&&walk(x-.6,z)&&walk(x,z+.6)&&walk(x,z-.6))return[x,z];}return W(lx,lz);}
  const SP={};const spot=(k,lx,lz)=>SP[k]||(B2()?(SP[k]=freeSpot(lx,lz)):[0,0]);
  const shopFront=(sign,k)=>{if(SP[k])return SP[k];try{/* the camera looks from the south, so stand outside a north-side shop (front faces the street, never hidden by its own roof) */
      const L=B2().SHOPS.filter(q=>q.sign===sign),s=L.find(q=>!q.rot)||L[0];if(s){const fd=s.d/2+1.9;return spot(k,s.x+Math.sin(s.rot)*fd+1.3,s.z+Math.cos(s.rot)*fd);}}catch(e){}return spot(k,0,6);};
  const near=(P,r)=>P&&Math.hypot(P[0]-player.x,P[1]-player.z)<r;
  const R=a=>a[Math.random()*a.length|0];
  const step=id=>(S.sq&&S.sq[id])||0;
  const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,String(v));}catch(e){}return null;};
  const pies=()=>H().pies||0;
  /* ---------------- people ---------------- */
  const hiVis=(c,hat)=>sp=>{sp.acc=Object.assign({},sp.acc,{hivis:{c},shirt:null,pat:null});if(hat)sp.hat=hat;};
  const recol=(o)=>sp=>{Object.assign(sp,o);};
  const both=(...f)=>sp=>f.forEach(g=>g(sp));
  const npc=(id,o)=>NPC[id]=Object.assign({id,h:1.5,C:null},o);
  const pitMouth=()=>{try{return B2().PIT.mouth;}catch(e){return[42,3];}};
  npc('mick',{name:'Big Mick',cast:'remy',h:1.45,where:()=>{const m=pitMouth();if(!SP.mick&&window.__HAUL&&__HAUL.L){const b=B2();const L=__HAUL.L;let best=null;for(let a=0;a<12;a++){const t=a/12*6.283,x=L.x+Math.cos(t)*5,z=L.z+Math.sin(t)*5;if(walk(x,z)&&(!best||Math.hypot(x-b.CX-m[0],z-b.CZ-m[1])>Math.hypot(best[0]-b.CX-m[0],best[1]-b.CZ-m[1])))best=[x,z];}if(best)return SP.mick=best;}return spot('mick',m[0]+3,m[1]+9);},
    patch:both(recol({fur:'#4a3426',fur2:'#c8a678'}),hiVis('#f08a2a',{k:'ranger',c:'#f2c230',b:'#d8a020'}),sp=>{sp.prop=null;})});
  npc('pearl',{name:'Pearl',cast:'mina',h:1.4,where:()=>spot('pearl',-21.8,-3.6),/* her pie trolley on the cross street: the main street's south row hides anyone in it from the camera */
    patch:both(recol({fur:'#f2a0b4',fur2:'#ffd0dc',wingArms:'#a8aab4',wings:'#a8aab4'}),hiVis('#e6e23a',{k:'beanie',c:'#f4f0e6',b:'#f2a0b4'}))});
  npc('bolt',{name:'Bolt',cast:'bob',h:1.4,where:()=>spot('bolt',-21.8,15.2),
    patch:both(recol({fur:'#7a6248',fur2:'#a88c6c'}),hiVis('#f08a2a',{k:'beanie',c:'#3a4a58',b:'#f08a2a'}))});
  npc('mabel',{name:'Mabel',cast:'skye',h:1.75,where:()=>spot('mabel',-26.1,12.6),/* the hotel's side verandah on the cross street (its front faces away from the camera) */
    patch:both(recol({fur:'#5a4636',fur2:'#7a6450',wingArms:'#4a3a2c',tailC:'#4a3a2c'}),hiVis('#e6e23a',{k:'sun',c:'#c8a060',b:'#8a5a32'}))});
  npc('clem',{name:'Mayor Clementine',cast:'mina',h:1.45,where:()=>(()=>{let g=false;try{g=GOLDST;}catch(e){}return g?spot('clem',-31.6,3.1):spot('clem',-31.2,-1.8);})(),/* the gold-look hall stands on the corner (Paul, 13 Dec 2026) */
    patch:both(recol({fur:'#fafafa',fur2:'#fff6c8',wingArms:'#f0eee8',wings:'#f0eee8'}),hiVis('#f59a1c',{k:'captain',c:'#2a3a5a',b:'#f2c230'}))});
  npc('squeak',{name:'Squeak',cast:'mina',h:.75,where:()=>spot('squeak',-3.6,20.5),
    patch:both(recol({fur:'#f6d23a',fur2:'#ffe680',wingArms:'#e8c020',wings:'#e8c020'}),sp=>{sp.hat=null;sp.acc=Object.assign({},sp.acc,{scarf:null});})});
  const at=(k)=>{const n=NPC[k];return n.x!=null?[n.x,n.z]:n.where();};
  const KILN=()=>spot('kiln2',-6.4,23.4),BRICKS=()=>spot('stack',-6,30),HALL=()=>{let g=false;try{g=GOLDST;}catch(e){}return g?spot('hall',-29.6,3.2):spot('hall',-31.2,-2.6);},CART=()=>spot('cart',-14,4.4);
  const PLANT=()=>spot('plant',40,22),LOOK=()=>{try{return at('dan');}catch(e){return spot('look',1.2,1.4);}};
  const FIX=[{id:'lamp',name:'the street lamp outside the bakery',p:()=>spot('fx1',-40,3.2),say:'The lamp’s been flickering since the last dust storm. A new globe and a tap on the side should do it.'},
    {id:'gate',name:'the gate at the water tower',p:()=>spot('fx2',-6,-11),say:'That gate’s been off one hinge since Christmas. Lift and pin, mate. Lift and pin.'},
    {id:'tap',name:'the dripping tap at the station',p:()=>spot('fx3',-27,-22),say:'Drip, drip, drip. Drives Ted round the twist. New washer and she’s right.'}];
  /* ---------------- a small timing mini-game (needle in the gold) ---------------- */
  function needle(o,cb){const el=document.createElement('div');el.id='bq2MG';el.style.cssText='position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(40,20,10,.35)';
    el.innerHTML='<div style="width:min(92vw,400px);background:#fbf3e4;border:3px solid #8a5a32;border-radius:16px;padding:14px 16px;box-shadow:0 8px 24px rgba(0,0,0,.3);color:#3a2a1e;text-align:center;font-family:inherit">'+
      '<div style="font-weight:700;font-size:18px">'+o.title+'</div><div id="bq2st" style="margin:6px 0 10px;font-size:14px">'+o.hint+'</div>'+
      '<div style="position:relative;height:30px;border-radius:15px;background:#e8d6b8;overflow:hidden"><div id="bq2w" style="position:absolute;top:0;bottom:0;background:#f2c230"></div><div id="bq2n" style="position:absolute;top:-2px;bottom:-2px;width:4px;background:#3a2a1e"></div></div>'+
      '<button type="button" id="bq2go" style="margin-top:12px;font:700 17px inherit;padding:10px 26px;border-radius:12px;border:2px solid #8a5a32;background:#ffe28a;color:#3a2a1e">'+(o.btn||'Now!')+'</button></div>';
    document.body.appendChild(el);const prev=overlay;overlay='bq2';let round=0,ok=0,t=0,dir=1,win=[.4,.6],live=true,last=performance.now();
    const w=el.querySelector('#bq2w'),n=el.querySelector('#bq2n'),st=el.querySelector('#bq2st');
    const nr=()=>{const ww=o.width||.2,a=.1+Math.random()*(.8-ww);win=[a,a+ww];w.style.left=(a*100)+'%';w.style.width=(ww*100)+'%';};nr();
    (function loop(){if(!live)return;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;t+=dir*dt*(o.speed||.75)*(1+round*.15);if(t>1){t=1;dir=-1;}if(t<0){t=0;dir=1;}n.style.left='calc('+(t*100)+'% - 2px)';requestAnimationFrame(loop);})();
    el.querySelector('#bq2go').onclick=e=>{e.preventDefault();if(!live)return;const hit=t>=win[0]&&t<=win[1];if(hit)ok++;round++;st.textContent=(hit?(o.yes||'Yes!'):(o.no||'Missed!'))+' '+round+'/'+o.rounds;
      if(round>=o.rounds){live=false;setTimeout(()=>{el.remove();overlay=prev==='bq2'?null:prev;if(overlay==='bq2')overlay=null;cb(ok);},500);}else nr();};}
  BRICKQ2.needle=needle;
  /* ---------------- main line 'brick', chapters 2-4 ---------------- */
  const cur=()=>(S.story&&S.story.brick)||0;
  const CH2={title:'Clay for the kilns',giver:'Foreman Ruby',coins:180,
    intro:'The kilns are hungry, Kip, and the clay pile’s down to crumbs. Big Mick runs the loaders by the pit. Tell him I sent you.',
    outro:'Three buckets, one truck, no spills. Mick says you drive like a local! And that pie hit the spot. Here, ten bricks for the island.',
    steps:[['Meet Big Mick at the loader yard by the pit',{check:()=>!!H().metMick,at:()=>inBrk()?lab(at('mick'),'Big Mick · loader yard'):null}],
      ['Do one haul shift: loader, dump truck, hopper',{check:()=>((S.haul&&S.haul.total)||0)>=1,at:()=>{if(!inBrk())return null;const h=window.__HAUL;if(h&&h.built&&!h.mode)return lab([h.L.x,h.L.z],'🚜 The loader');return null;}}],
      ['Make a batch of bricks with the new clay',{check:()=>(H().batches||0)>(H().b2base==null?1e9:H().b2base),at:()=>inBrk()?lab(KILN(),'🧱 Make bricks'):null}],
      ['Bring Ruby a pie from Pearl’s bakery',{check:()=>!!H().piedRuby,at:()=>inBrk()?(pies()>0?lab(at('ruby'),'🥧 Give Ruby the pie'):lab(at('pearl'),'Bakery · buy a pie')):null}]]};
  const CH3={title:'The clock that’s always fast',giver:'Mayor Clementine',coins:220,
    intro:'Kip! Founders’ Day is coming and our town hall clock is five minutes fast! Again! Visitors will think Brick Town is early for everything! Meet me on the town hall steps.',
    outro:'Right on time! Do you know how long it’s been since that clock told the truth? Neither does anyone. Founders’ Day is tomorrow, Kip. You’re coming.',
    steps:[['Look at the town hall clock with Mayor Clementine',{check:()=>!!H().clockLook,at:()=>inBrk()?lab(at('clem'),'Mayor Clementine · town hall'):null}],
      ['Get a clock spring and oil from Bolt at the hardware',{check:()=>!!H().spring,at:()=>inBrk()?lab(at('bolt'),'Bolt · hardware'):null}],
      ['Ask Mabel at the hotel how the clock was always set',{check:()=>!!H().askMabel,at:()=>inBrk()?lab(at('mabel'),'Mabel · Commercial Hotel'):null}],
      ['Fix the town hall clock',{check:()=>!!H().clock,at:()=>inBrk()?lab(HALL(),'🕰️ Fix the clock'):null}]]};
  const CH4={title:'Founders’ Day',giver:'Mayor Clementine',coins:300,
    intro:'Founders’ Day! Bunting up, brass band tuning, and every miner in town wants a proper coffee. Pearl has a pop-up cart for you on the main street, Kip. Then the brick-stacking contest, and fireworks over the pit tonight!',
    outro:'Brick Town doesn’t forget a friend. Here: the first arch from the new kiln, for your café. Come back any time, Kip.',
    steps:[{get 0(){return H().ch3day!=null&&RDAY()<=H().ch3day?'Founders’ Day starts tomorrow (real day): come back then':'Borrow Pearl’s pop-up cart for the fair';},1:{check:()=>!!H().cart,at:()=>inBrk()?lab(at('pearl'),'Pearl · bakery'):null}},
      {get 0(){return 'Serve the fair crowd at the cart ('+Math.min(8,H().fair||0)+'/8)';},1:{check:()=>(H().fair||0)>=8,at:()=>inBrk()?lab(CART(),'☕ Founders’ Day cart'):null}},
      ['Stack three rows in the brick-stacking contest',{check:()=>!!H().stack,at:()=>inBrk()?lab(BRICKS(),'🧱 Brick-stacking contest'):null}],
      ['Watch the fireworks over the pit after dark (19:00)',{check:()=>!!H().fireworks,at:()=>inBrk()?lab(LOOK(),'🎆 Pit lookout'):null}]]};
  const lab=(P,label)=>P?{x:P[0],z:P[1],label}:null;
  {const _sd=STORY_DEF;STORY_DEF=function(){const D=_sd();if(D.brick&&!D.brick.__q2){D.brick.__q2=1;D.brick.chapters.push(CH2,CH3,CH4);}return D;};}
  /* chapter 4 waits for the next real day after chapter 3 */
  {const _so=storyOpen;storyOpen=function(a){const o=_so.apply(this,arguments);if(a==='brick'&&o&&cur()===3&&H().ch3day!=null&&RDAY()<=H().ch3day)return false;return o;};}
  /* intros of chapters 2-4 (the area-story ticker only does it when the zone id is the story id; 'brk' is not 'brick') */
  let prevCh=null;
  setInterval(()=>{try{if(!running||VISIT||overlay||transit||dlgOpen())return;const n=cur();
      if(prevCh!=null&&n>prevCh)reward(prevCh);prevCh=n;
      if(n<1||n>3||!inBrk())return;if(n===3&&H().ch3day!=null&&RDAY()<=H().ch3day)return;
      S.storyIntro=S.storyIntro||{};const key='brick:'+n;if(S.storyIntro[key])return;S.storyIntro[key]=1;
      const C=[CH2,CH3,CH4][n-1];if(n===1&&H().b2base==null)H().b2base=H().batches||0;save();
      say([{who:C.giver,text:C.intro},{who:'New chapter',text:'Brick Town · Chapter '+(n+1)+': '+C.title+'. Open Quests to track it, then tap Take me there.'}]);}catch(e){console.warn('bq2 intro',e);}},1200);
  function reward(done){/* done = the chapter index that just finished (1 = ch2 ...) */
    try{if(done===1){BQ.addBricks(10);toast('+10 🧱 from Ruby',2.6);}
      if(done===2){H().ch3day=RDAY();}
      if(done===3){giveDeco('brickarch');toast('🧱 Brick Town arch · in your café storage (Café Builder → Stored)',4);}save();}catch(e){}}
  function giveDeco(k){S.cafeOwn=S.cafeOwn||{};S.cafeOwn[k]=1;S.cafeInv=S.cafeInv||{};S.cafeInv[k]=(S.cafeInv[k]||0)+1;}
  /* ---------------- side quests ---------------- */
  const QS={};
  function quest(q){q.zone='brk';q.mood=q.mood||'heart';q.steps.forEach(s=>{if(!s.zone)s.zone='brk';s.chk=()=>false;});QS[q.id]=q;SIDEQ.push(q);return q;}
  function adv(id,lines,cb){const q=QS[id];S.sq=S.sq||{};const i=step(id)+1;S.sq[id]=i;const L=(lines||[]).slice();
    if(i>=q.steps.length){const pay=rw(q.coins);S.coins+=pay;L.push({who:(q.mood==='funny'?'\u{1F602} ':'\u{1F49B} ')+'Side quest complete',text:q.title+' · +'+pay+' coins. '+q.outro});if(S.track==='sq_'+id)S.track=null;try{q.done&&q.done();}catch(e){}}
    try{save();}catch(e){}if(L.length)say(L,cb);else if(cb)cb();}
  quest({id:'bq_mick',title:'Big Mick’s Haul Shift',giver:'Big Mick',coins:120,
    desc:'Big Mick runs the haul crew: loader to truck, truck to the brickworks hopper, three loads a day. Do three good loads (two stars or better) and he reckons you’ve earned a lid.',
    steps:[{l:'Talk to Big Mick at the loader yard',tp:()=>at('mick')},{get l(){return 'Do 3 good haul loads, 2 stars or better ('+Math.min(3,(S.haul&&S.haul.good)||0)+'/3)';},tp:()=>{const h=window.__HAUL;return h&&h.built&&!h.mode?[h.L.x,h.L.z]:null;}},
      {l:'Show Big Mick your work',tp:()=>at('mick')}],
    outro:'Mick’s spare hard hat is yours: Kip wears it whenever he’s in Brick Town.',done:()=>{H().hat=1;}});
  quest({id:'bq_pies',title:'Pearl’s Pie Run',giver:'Pearl',coins:90,mood:'funny',
    desc:'Smoko waits for no one. Pearl needs three hot pies run out to the crew at the pit lookout, the plant and the kilns before they go cold. Once a day.',
    steps:[{l:'Talk to Pearl at the bakery',tp:()=>at('pearl')},{get l(){const r=RUN.on?' · '+Math.max(0,Math.ceil(RUN.end-performance.now()/1000))+' s left':'';return 'Deliver 3 hot pies: lookout, plant, kilns ('+RUN.got.length+'/3)'+r;},tp:()=>runNext()},{l:'Tell Pearl the crew is fed',tp:()=>at('pearl')}],
    outro:'Pearl does a pie run every day now: ask her for today’s.'});
  quest({id:'bq_bolt',title:'Bolt’s Fix-It List',giver:'Bolt',coins:150,
    desc:'Bolt keeps a list of little things broken round town. One job a day, he says: a lamp, a gate and a tap. Do all three and he’ll part with his old toolbox.',
    steps:[{l:'Talk to Bolt at the hardware',tp:()=>at('bolt')},{get l(){return 'Fix '+FIX[(H().fixN||0)%3].name+' ('+(H().fixN||0)+'/3, one a day)';},tp:()=>{const f=FIX[(H().fixN||0)%3];return H().fixDay===RDAY()?at('bolt'):f.p();}},{l:'Tell Bolt the list is done',tp:()=>at('bolt')}],
    outro:'Bolt’s old red toolbox is in your café storage: place it with the Café Builder.',done:()=>{giveDeco('toolbox');}});
  const TALES={ted:'Ted swears a train once ran so late it arrived yesterday. “Had to sell the passengers tickets backwards,” he says.',
    nugget:'Old Nugget once found a nugget so big he had to take it home in two trips. The second trip, he says, “was just the shine”.',
    dan:'Digger Dan dug so deep one smoko he heard someone on the other side asking for the sauce.',
    jodie:'Jodie claims her haul truck once climbed the pit road in reverse, uphill, in the rain, “because it wanted to see where it had been”.',
    mick:'Big Mick says a willy-willy once picked up his loader, spun it twice and set it down facing the right way. “Saved me a three-point turn.”'};
  quest({id:'bq_tales',title:'Mabel’s Tall Tales',giver:'Mabel',coins:110,mood:'funny',
    desc:'Mabel collects the tallest stories in town for the hotel wall. Five locals, five whoppers: Ted, Old Nugget, Digger Dan, Jodie and Big Mick.',
    steps:[{l:'Talk to Mabel at the Commercial Hotel',tp:()=>at('mabel')},{get l(){return 'Hear 5 tall tales round town ('+Object.keys(H().tales||{}).length+'/5)';},tp:()=>{const t=H().tales||{};const k=Object.keys(TALES).find(k=>!t[k]);return k?at(k):at('mabel');}},{l:'Tell the tales to Mabel',tp:()=>at('mabel')}],
    outro:'Your tales are up on the hotel wall, and Mabel serves you a free lunch once a day.'});
  quest({id:'bq_squeak',title:'Squeak Got Out Again',giver:'Foreman Ruby',coins:80,
    desc:'Squeak, the brickworks’ lucky canary, has slipped his cage again. Follow the yellow feathers round town and bring him home. He does this a lot.',
    steps:[{l:'Look at Squeak’s empty cage by the kilns',tp:()=>spot('cage',-3.6,20.5)},{get l(){return 'Follow the yellow feathers ('+(SQ.got||0)+'/3)';},tp:()=>{const f=SQ.f[SQ.got||0];return f||null;}},{l:'Catch Squeak',tp:()=>SQ.hide},{l:'Bring Squeak home to his cage',tp:()=>spot('cage',-3.6,20.5)}],
    outro:'Squeak is back on his perch. Knowing him, he’ll be out again tomorrow.'});
  const _tg=sqTarget;sqTarget=function(id){const q=QS[id];if(!q)return _tg.apply(this,arguments);if(!inBrk()){try{if(zoneOf(player.x)==='island'&&typeof gus!=='undefined')return{x:gus.x,z:gus.z,label:'Talk to Gus · ferry to Fremantle Station'};}catch(e){}return null;}
    const s=q.steps[step(id)];if(!s)return null;const P=s.tp&&s.tp();return P?{x:P[0],z:P[1],label:s.l}:null;};
  /* ---------------- the pie run ---------------- */
  const RUN={on:false,got:[],end:0};
  const RUNSPOTS=()=>[['lookout',LOOK()],['plant',PLANT()],['kilns',KILN()]];
  function runNext(){if(!RUN.on)return at('pearl');const n=RUNSPOTS().find(s=>!RUN.got.includes(s[0]));return n?n[1]:at('pearl');}
  function runStart(){const h=H();if(h.pieDay===RDAY()){say([{who:'Pearl',text:'Crew’s fed for today, love! Come back tomorrow, the ovens start at four.'}]);return;}
    RUN.on=true;RUN.got=[];RUN.end=performance.now()/1000+75;say([{who:'Pearl',text:'Three hot pies! Pit lookout, the plant, the kilns. Seventy-five seconds before they go cold. GO GO GO!'}]);}
  setInterval(()=>{if(RUN.on&&performance.now()/1000>RUN.end){RUN.on=false;say([{who:'Pearl',text:'Aww, cold pies! Nobody wants a cold pie. Come and grab a fresh batch.'}]);}},500);
  function runDrop(k){RUN.got.push(k);popText('🥧 '+RUN.got.length+'/3',{x:player.x,y:2.2,z:player.z});if(RUN.got.length>=3){RUN.on=false;H().pieDay=RDAY();H().pieRuns=(H().pieRuns||0)+1;
      const pay=rw(20);S.coins+=pay;H().pies=(H().pies||0)+1;save();toast('All three delivered hot! +'+pay+' coins · a pie for Kip',3);if(step('bq_pies')===1)S.sq.bq_pies=2;}}
  /* ---------------- Squeak ---------------- */
  const SQ={day:null,f:[],hide:null,got:0,caught:false};
  function squeakDay(){if(SQ.day===RDAY()&&SQ.f.length)return;SQ.day=RDAY();SQ.got=0;SQ.caught=false;const P=[[-40,9],[-20,14],[-8,-18],[10,-6],[30,-30],[-45,-10],[4,30],[-28,20]];
    const sh=P.slice().sort(()=>Math.random()-.5);SQ.f=sh.slice(0,3).map(p=>freeSpot(p[0],p[1]));SQ.hide=freeSpot(sh[3][0],sh[3][1]);}
  let fx=null;function feathers(){if(!inBrk()){if(fx)fx.visible=false;return;}if(!fx){fx=new THREE.Group();scene.add(fx);for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.12,.5,5),new THREE.MeshLambertMaterial({color:0xffd23a}));m.rotation.z=1.2;fx.add(m);}}
    const on=step('bq_squeak')===1||(H().sqDay===RDAY()&&H().sqOn);fx.visible=on;if(!on)return;SQ.f.forEach((p,i)=>{const m=fx.children[i];m.visible=i>=SQ.got;m.position.set(p[0],groundY(p[0],p[1])+.25+Math.sin(performance.now()/300+i)*.08,p[1]);});
    const n=NPC.squeak;if(n&&n.C){const hidden=on&&!SQ.caught;const P=hidden?SQ.hide:spot('squeak',-3.6,20.5);n.x=P[0];n.z=P[1];n.C.root.position.set(P[0],groundY(P[0],P[1]),P[1]);n.C.root.visible=!hidden||SQ.got>=3;}}
  /* ---------------- Kip's hard hat ---------------- */
  let hatM=null;function kipHat(){try{const want=inBrk()&&!!H().hat;const a=ANIME.list.find(a=>a.id==='kip'&&a.C);if(!a)return;if(a.C.kip2){a.C.__hard=want;return;}/* Kip 2 has its own fitted hard hat */
      if(want&&!hatM){const g=new THREE.Group(),m=new THREE.MeshToonMaterial({color:0xf2c230});const d=new THREE.Mesh(new THREE.SphereGeometry(1,16,10,0,Math.PI*2,0,Math.PI/2),m);g.add(d);
        const br=new THREE.Mesh(new THREE.CylinderGeometry(1.22,1.22,.08,20),m);g.add(br);const rid=new THREE.Mesh(new THREE.BoxGeometry(.18,.25,1.9),m);rid.position.y=.75;g.add(rid);
        const bb=new THREE.Box3().setFromObject(a.C.head),sz=bb.getSize(new THREE.Vector3()),ws=a.C.head.getWorldScale(new THREE.Vector3());const r=(sz.x/ws.x)*.46;
        g.scale.setScalar(r);g.position.y=(bb.max.y-bb.getCenter(new THREE.Vector3()).y)/ws.y*.62;g.traverse(o=>{o.__pxSkip=1;});a.C.head.add(g);hatM=g;}
      if(hatM)hatM.visible=want;}catch(e){}}
  /* ---------------- fireworks (simple sky bursts) ---------------- */
  function fireworks(cb){const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:40;pointer-events:none;overflow:hidden';document.body.appendChild(el);let n=0;
    const iv=setInterval(()=>{for(let k=0;k<3;k++){const s=document.createElement('div');s.textContent=R(['🎆','🎇','✨']);s.style.cssText='position:absolute;left:'+(10+Math.random()*80)+'%;top:'+(8+Math.random()*40)+'%;font-size:'+(30+Math.random()*40)+'px;transition:all 1.4s ease-out;opacity:1';el.appendChild(s);
      requestAnimationFrame(()=>{s.style.transform='scale(2.2)';s.style.opacity='0';});setTimeout(()=>s.remove(),1500);}if(++n>9){clearInterval(iv);setTimeout(()=>{el.remove();cb&&cb();},1500);}},450);}
  /* ---------------- talking and doing ---------------- */
  const has=(id,i)=>step(id)===i;
  function talkMick(){const h=H();if(!h.metMick){h.metMick=1;save();say([{who:'Big Mick',text:'G’day! Ruby sent you? Good. Big Mick, haul boss. Spikes on the outside, soft on the inside, like a good pie.'},
        {who:'Big Mick',text:'Here’s the drill: loader scoops clay off the stockpile, three buckets fill the truck, truck goes up the haul road to the hopper at the brickworks. Quick and clean, three loads a day. That yellow loader’s yours.'}]);if(!step('bq_mick'))S.sq.bq_mick=1;return;}
    if(has('bq_mick',0)){adv('bq_mick',[{who:'Big Mick',text:'Want a real job? Three good loads, two stars or better, and I’ll find you a lid.'}]);return;}
    if(has('bq_mick',1)&&((S.haul&&S.haul.good)||0)>=3){adv('bq_mick');adv('bq_mick',[{who:'Big Mick',text:'Three beauties! Here, my spare hard hat. Bit big. You’ll grow into it.'}]);return;}
    say([{who:'Big Mick',text:R(['Clay won’t move itself, mate!','Haul road’s a bit corrugated today. Hold onto your teeth.','Seen Squeak? No? Good. Means he’s home for once.'])}]);}
  function talkPearl(){const h=H();if(cur()===3&&!h.cart&&storyOpen('brick')){h.cart=1;save();buildCart();say([{who:'Pearl',text:'Founders’ Day! I’ve wheeled the pop-up cart onto the main street for you, love. Coffee for the crowd, I’ll keep the pies coming!'}]);return;}
    if(has('bq_pies',0)||!step('bq_pies')){S.sq=S.sq||{};S.sq.bq_pies=1;save();runStart();return;}
    if(has('bq_pies',2)){adv('bq_pies',[{who:'Pearl',text:'Hot all the way? You legend! The crew’ll be singing your name. Well, humming.'}]);return;}
    if(step('bq_pies')>=1&&!RUN.on){runStart();return;}
    say([{who:'Pearl',text:R(['Flour in my feathers again! Occupational hazard.','The trick to a good pie is a hot oven and a cold butter. And shouting.'])}]);}
  function talkBolt(){const h=H();if(cur()===2&&!h.spring&&h.clockLook){h.spring=1;save();say([{who:'Bolt',text:'The town hall clock? I’ve kept a spring for it for twenty years, just in case. And a drop of oil. Here. Take your time. Everyone else does.'}]);return;}
    if(!step('bq_bolt')){S.sq=S.sq||{};S.sq.bq_bolt=0;adv('bq_bolt',[{who:'Bolt',text:'G’day. Got a list here. Lamp, gate, tap. One a day, no rush. Things get fixed when they get fixed.'}]);return;}
    if(has('bq_bolt',2)){adv('bq_bolt',[{who:'Bolt',text:'All three. Well I’ll be. This toolbox was my dad’s. Reckon it should go somewhere with a bit of life. Your café, maybe.'}]);return;}
    if(has('bq_bolt',1)&&h.fixDay===RDAY()){say([{who:'Bolt',text:'One job a day, mate. The rest of the list isn’t going anywhere.'}]);return;}
    if(has('bq_bolt',1)){say([{who:'Bolt',text:FIX[(h.fixN||0)%3].say}]);return;}
    say([{who:'Bolt',text:R(['Measure twice, cut once, have a cuppa.','If it ain’t broke, give it a week.'])}]);}
  function doFix(f){needle({title:'🔧 Fix '+f.name,hint:'Tap when the needle is in the gold. Two good taps fix it.',rounds:3,yes:'Clunk!',no:'Oops'},ok=>{const h=H();
    if(ok<2){say([{who:'',text:'Not quite. Give it another go.'}]);return;}h.fixN=(h.fixN||0)+1;h.fixDay=RDAY();save();popText('Fixed! '+h.fixN+'/3',{x:player.x,y:2.2,z:player.z});if(h.fixN>=3&&has('bq_bolt',1))S.sq.bq_bolt=2;});}
  function talkMabel(){const h=H();if(cur()===2&&h.spring&&!h.askMabel){h.askMabel=1;save();say([{who:'Mabel',text:'The clock? Love, it’s been five minutes fast since the old mayor set it that way so the pub could close early. Fast clock, slow town. That’s how we liked it.'},{who:'Mabel',text:'But set it true. Founders’ Day deserves the right time.'}]);return;}
    if(!step('bq_tales')){S.sq=S.sq||{};S.sq.bq_tales=0;adv('bq_tales',[{who:'Mabel',text:'Every pub needs a wall of tall tales. Ours is bare! Find me five whoppers: Ted, Old Nugget, Digger Dan, Jodie and Big Mick. They’ve all got one.'}]);return;}
    if(has('bq_tales',1)&&Object.keys(h.tales||{}).length>=5){adv('bq_tales');adv('bq_tales',[{who:'Mabel',text:'Ha! The willy-willy one! Up on the wall they go. Lunch is on the house, love, once a day.'}]);return;}
    if(step('bq_tales')>=3&&h.lunchDay!==RDAY()){h.lunchDay=RDAY();S.stamina=100;save();say([{who:'Mabel',text:'Your free lunch: steak sandwich and a lemon squash. Eat up!'},{who:'',text:'Stamina full.'}]);return;}
    say([{who:'Mabel',text:R(['Mind the step, it’s older than me.','Best verandah in the outback. Pull up a chair.'])}]);}
  function hearTale(k){const h=H();h.tales=h.tales||{};h.tales[k]=1;save();say([{who:NPC[k]?NPC[k].name:k,text:TALES[k]},{who:'',text:'Tall tale '+Object.keys(h.tales).length+'/5'}]);}
  function lookClock(){const h=H();h.clockLook=1;save();say([{who:'Mayor Clementine',text:'Look at it! Five minutes fast! I’ve checked against the station clock, the radio and my own wristwatch. Twice.'},{who:'Mayor Clementine',text:'Bolt at the hardware has parts. And Mabel at the hotel knows why it was set that way. Ask them, Kip!'}]);}
  function fixClock(){if(!H().spring){say([{who:'',text:'You need a spring and oil from Bolt first.'}]);return;}needle({title:'🕰️ Fix the town hall clock',hint:'Spring, oil, set the hands. Tap in the gold.',rounds:3,yes:'Tick!',no:'Tock…'},ok=>{if(ok<2){say([{who:'',text:'The hands slip. Try again.'}]);return;}H().clock=1;save();popText('🕰️ Right on time!',{x:player.x,y:2.2,z:player.z});});}
  let cartG=null;function buildCart(){if(cartG||!B2())return;const P=CART();const g=new THREE.Group();const M=c=>new THREE.MeshLambertMaterial({color:c});
    const b=new THREE.Mesh(new THREE.BoxGeometry(1.6,.9,.8),M(0x2f6fb0));b.position.y=.65;g.add(b);const t=new THREE.Mesh(new THREE.BoxGeometry(1.7,.06,.9),M(0xf4f0e6));t.position.y=1.12;g.add(t);
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.4,6),M(0x5a3a26));pole.position.set(0,1.8,0);g.add(pole);const um=new THREE.Mesh(new THREE.ConeGeometry(1.2,.4,10),M(0xf2c230));um.position.y=2.5;g.add(um);
    [-.6,.6].forEach(x=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.08,12),M(0x2a2a2a));w.rotation.x=Math.PI/2;w.position.set(x,.2,.42);g.add(w);});
    g.position.set(P[0],groundY(P[0],P[1]),P[1]);g.traverse(o=>{o.__pxSkip=1;o.castShadow=true;});scene.add(g);cartG=g;}
  let serveT=0;function serveFair(){const now=performance.now();if(now-serveT<900)return;serveT=now;const h=H();h.fair=(h.fair||0)+1;S.coins+=4;save();popText('☕ +4 · '+Math.min(8,h.fair)+'/8',{x:player.x,y:2.2,z:player.z});
    if(h.fair===8)say([{who:'Mayor Clementine',text:'Eight happy miners and not one complaint! That must be a Brick Town record.'}]);}
  function stackBricks(){needle({title:'🧱 Brick-stacking contest',hint:'Three rows. Tap in the gold to lay each row straight.',rounds:3,speed:.9,yes:'Straight!',no:'Wobbly!'},ok=>{if(ok<2){say([{who:'Foreman Ruby',text:'Ooh, it’s leaning! Knock it down and have another go.'}]);return;}H().stack=1;save();say([{who:'Foreman Ruby',text:'Three rows, dead straight! Even old Nugget is clapping.'}]);});}
  function watchFireworks(){if(!(S.time>=1140||S.time<300)){say([{who:'Mayor Clementine',text:'Fireworks start at seven, Kip! Come back to the lookout after dark.'}]);return;}fireworks(()=>{H().fireworks=1;save();say([{who:'Mayor Clementine',text:'Happy Founders’ Day, Brick Town!'}]);});}
  /* ---------------- tap points ---------------- */
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(!inBrk()||VISIT)return T;if(window.__HAUL&&__HAUL.mode)return T;
      squeakDay();const h=H();const push=(P,r,label,act)=>{if(P)T.push({x:P[0],z:P[1],r,label,act});};
      ['mick','pearl','bolt','mabel','clem'].forEach(k=>{const n=NPC[k];push(at(k),1.6,'Talk to '+n.name,{mick:talkMick,pearl:talkPearl,bolt:talkBolt,mabel:talkMabel,clem:()=>{if(cur()===2&&!h.clockLook){lookClock();return;}say([{who:'Mayor Clementine',text:R(['Brick Town: built by hand, one brick at a time!','Have you seen our clock? Isn’t it splendid?'])}]);}}[k]);});
      if(cur()===1&&!h.piedRuby&&pies()>0)push(at('ruby'),1.8,'🥧 Give Ruby the pie',()=>{h.pies=pies()-1;h.piedRuby=1;save();say([{who:'Foreman Ruby',text:'A pie from Pearl’s? You’re a mind reader, Kip. Steak and kidney, my favourite.'}]);});
      if(cur()===2&&h.askMabel&&!h.clock)push(HALL(),2.2,'🕰️ Fix the town hall clock',fixClock);
      if(cur()===3&&h.cart){buildCart();if((h.fair||0)<8)push(CART(),2.2,'☕ Serve the fair crowd ('+(h.fair||0)+'/8)',serveFair);
        if(!h.stack)push(BRICKS(),2.4,'🧱 Brick-stacking contest',stackBricks);if(!h.fireworks)push(LOOK(),3,'🎆 Watch the fireworks',watchFireworks);}
      if(RUN.on){const n=RUNSPOTS().find(s=>!RUN.got.includes(s[0]));if(n)push(n[1],2.6,'🥧 Hand over a hot pie',()=>runDrop(n[0]));}
      if(step('bq_bolt')===1&&h.fixDay!==RDAY()){const f=FIX[(h.fixN||0)%3];push(f.p(),2,'🔧 Fix '+f.name,()=>doFix(f));}
      if(step('bq_tales')===1){const t=h.tales||{};Object.keys(TALES).forEach(k=>{if(!t[k]&&NPC[k])push(at(k),1.9,'🗣️ Ask for a tall tale',()=>hearTale(k));});}
      const sqOn=step('bq_squeak')===1||step('bq_squeak')===2||(h.sqDay===RDAY()&&h.sqOn);
      if(!sqOn&&h.sqDone!==RDAY())push(spot('cage',-3.6,20.5),1.8,'🐤 Squeak’s cage (empty!)',()=>{S.sq=S.sq||{};h.sqOn=1;h.sqDay=RDAY();SQ.got=0;SQ.caught=false;if(!step('bq_squeak')||step('bq_squeak')>=4){if(!step('bq_squeak'))adv('bq_squeak',[{who:'Foreman Ruby',text:'Not again! Squeak’s out. Look for yellow feathers, he drops them everywhere. Bring him back before he gets into the pies.'}]);else say([{who:'Foreman Ruby',text:'He’s out AGAIN. Feathers, Kip! Follow the feathers!'}]);}});
      if(sqOn&&SQ.got<3){const f=SQ.f[SQ.got];push(f,1.6,'🪶 Pick up a yellow feather',()=>{SQ.got++;popText('🪶 '+SQ.got+'/3',{x:player.x,y:2.2,z:player.z});if(SQ.got>=3){toast('Chirp! Squeak is close…',2.4);if(step('bq_squeak')===1)S.sq.bq_squeak=2;}save();});}
      if(sqOn&&SQ.got>=3&&!SQ.caught)push(SQ.hide,1.8,'🐤 Catch Squeak',()=>{SQ.caught=true;if(step('bq_squeak')===2)S.sq.bq_squeak=3;say([{who:'Squeak',text:'Cheep! Cheep cheep! (He looks very pleased with himself.)'}]);save();});
      if(sqOn&&SQ.caught)push(spot('cage',-3.6,20.5),1.8,'🐤 Put Squeak back in his cage',()=>{h.sqOn=0;h.sqDone=RDAY();const pay=rw(15);S.coins+=pay;BQ.addBricks(2);save();
        if(step('bq_squeak')===3)adv('bq_squeak',[{who:'Foreman Ruby',text:'There he is, the little escape artist! Here, coins and two bricks for your trouble.'}]);else say([{who:'Foreman Ruby',text:'Home again! +'+pay+' coins and two bricks. Same time tomorrow, I expect.'}]);});
    }catch(e){console.warn('bq2 targets',e);}return T;};
  /* the quest pin while a pie run or a feather hunt is on */
  {const _qt=questTarget;questTarget=function(){try{if(inBrk()&&RUN.on){const P=runNext();if(P)return{x:P[0],z:P[1],label:'🥧 Hot pie delivery'};}}catch(e){}return _qt.apply(this,arguments);};}
  setInterval(()=>{try{feathers();kipHat();}catch(e){}},300);
  Object.assign(BRICKQ2,{QS,CH2,CH3,CH4,talkMick,talkPearl,talkBolt,talkMabel,lookClock,fixClock,serveFair,stackBricks,watchFireworks,runStart,runDrop,RUN,SQ,doFix,FIX,hearTale,giveDeco,at,spot});
})();
