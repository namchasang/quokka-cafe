// ---------- Job unlock quests (Paul, 20 Dec 2026: 'ทำเควสเปิดอีก 3 อาชีพ' -> 'ทำบท quest มาได้เลย เปิดทุก map ที่เกี่ยวข้องในเควสให้เข้าได้เลย') ----------
// Design: claude/quokka-cafe-adventurer-main-story-lv50.md section 1. Kip starts as Brewmaster; each of the other three jobs is unlocked by one
// side quest from a person in a battle map, at a level gate. Quests sit in SIDEQ (zone = the quest's map) and only this part moves them on
// (steps have chk:false). Fights are counted by one hook in the battle scene (`__ADVQ.kill(species, map, level)` in scene.js `gain`).
//   adv_guardian  The Acorn Shield     Lv 8   Mudge at Brick Outpost      (calm 6 Bush-Wombats, 5 acorns, 3 Sand-Scuttlers)
//   adv_ranger    Boomerang Season     Lv 15  Quill in the Jarrah Forest   (3 boar tracks, 8 Leaf Boars, tusk and bark)
//   adv_tide      Songs of the Shell   Lv 22  Coral at Mill Lake           (4 singing shells, 6 Honeybees, 4 Capy Mushrooms, tune the staff)
// Finishing a quest records the job as unlocked in S.advq.jobs (and the starter weapon in S.advq.gear). SWITCHING the fighting job is NOT built yet:
// the battle scene still runs Brewmaster only (data.job=3 in scene.js); the quest text says so. Stand-in models: Mudge (wombat) is a recoloured
// koala, Quill (echidna) a recoloured possum; the Anime Character Engine has no wombat or echidna yet.
// Maps: Brick Outpost, Jarrah Forest and Mill Lake are in the battle line's open maps (part 039 BZ_FIRST) and this part opens the Outpost gate (EDGES.open).
// Players see the quests only with GM accounts or ?jobq until Paul says 'ขึ้นเกมได้' (JOBQ_PLAYERS). ?nojobq = off. QA: __JOBQ.
var JOBQ_PLAYERS=true;/* Paul, 20 Dec 2026: 'เควสปลดอาชีพ (jobq) เปิดตลอดไปสำหรับทุกคน' */
const JOBQ={on:!/[?&#]nojobq\b/.test(location.search+location.hash)&&typeof SIDEQ!=='undefined'&&typeof ANIME_CHARS!=='undefined'&&typeof EDGES!=='undefined'};
window.__JOBQ=JOBQ;
if(JOBQ.on)(()=>{try{
  const zone=()=>{try{return zoneOf(player.x);}catch(e){return null;}};
  const ok=()=>{try{return running&&!VISIT&&(JOBQ_PLAYERS||isGM()||(window.__BETA&&__BETA.on)||/[?&#]jobq\b/.test(location.search+location.hash));}catch(e){return false;}};
  const A=()=>{S.advq=S.advq||{};S.advq.jobs=S.advq.jobs||{};S.advq.gear=S.advq.gear||{};S.advq.c=S.advq.c||{};S.advq.g=S.advq.g||{};return S.advq;};
  const step=id=>(S.sq&&S.sq[id])||0;
  const kLv=()=>{try{return S.fernRun?.lv||1;}catch(e){return 1;}};
  const say1=(who,text,cb)=>say([{who,text}],cb);
  const cx=k=>{try{const T=TRIPS[k];return(T.x1+T.x2)/2;}catch(e){return 0;}};
  const KW=k=>{try{return TRIPS[k].K.walk;}catch(e){return()=>true;}};
  const arrive=k=>{try{const a=TRIPS[k].K.arrive;return a?[a[0],a[1]]:[cx(k),0];}catch(e){return[cx(k),0];}};
  const MAPN={outpost:'Brick Outpost',sjar:'the Jarrah Forest',tlow:'Mill Lake'};
  /* ---------------- the cast ---------------- */
  const NPC={};JOBQ.NPC=NPC;
  const npc=(id,o)=>NPC[id]=Object.assign({id,h:1.5,C:null,x:null,z:null},o);
  const re=o=>sp=>{Object.keys(o).forEach(k=>{sp[k]=(o[k]&&typeof o[k]==='object'&&!Array.isArray(o[k]))?Object.assign({},sp[k]||{},o[k]):o[k];});};
  /* a free standing spot near (x,z) in map k: walkable round about, away from the other people and the arrival spot */
  function freeAt(k,x,z,away,gap){const W=KW(k);const g=gap||2.4;for(let r=0;r<10;r+=.5)for(let a=0;a<16;a++){const t=a/16*6.283+r,X=x+Math.cos(t)*r,Z=z+Math.sin(t)*r;
      if(!(W(X,Z)&&W(X+.7,Z)&&W(X-.7,Z)&&W(X,Z+.7)&&W(X,Z-.7)))continue;
      if(Object.values(NPC).some(n=>n.x!=null&&n.k===k&&n!==away&&Math.hypot(n.x-X,n.z-Z)<g))continue;
      try{const A0=TRIPS[k].K.arrive;if(A0&&Math.hypot(A0[0]-X,A0[1]-Z)<2.2)continue;}catch(e){}return[X,Z];}return[x,z];}
  npc('mudge',{k:'outpost',name:'Mudge',cast:'bob',h:1.5,want:()=>[cx('outpost')+10,-.5],
    patch:re({name:'Mudge',fur:'#7a6a5a',fur2:'#b8a890',acc:{hivis:true,shirt:null,pat:null},hat:{k:'hard',c:'#e8c030',b:'#b89820'},prop:null,cloth:{shirt:'#3a5a7a',pat:'plain',trim:'#f4f0e6',pants:'#4a4a3a',boots:'#4a3020',shorts:false,long:true}})});
  npc('quill',{k:'sjar',name:'Quill',cast:'remy',h:1.45,want:()=>[cx('sjar')+4,-24],
    patch:re({name:'Quill',fur:'#8a6a4a',fur2:'#d8c2a0',hat:{k:'bucket',c:'#7a6a3a',b:'#5a4a2a'},acc:{scarf:'#a8402a',satchel:'#8a5a32',strap:'#5a3a22'},cloth:{shirt:'#7a8a4a',pat:'plain',trim:'#f4f0e6',pants:'#5a5a3a',boots:'#4a3020',shorts:false,long:true}})});
  npc('coral',{k:'tlow',name:'Coral',cast:'nonna',h:1.3,want:()=>{const a=arrive('tlow');return[a[0]+5,a[1]-5];},
    patch:re({name:'Coral',fur:'#5a9aa0',fur2:'#c8e0d0',shell:'#4a6a5a',shellRim:'#d8c890',acc:{scarf:'#e8b84a'}})});
  function mk(n){const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST[n.cast]));if(n.patch)n.patch(sp);const C=ANIME_CHARS.create(sp,{gammaOut:true});
    C.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});C.root.__islKeep=1;C.root.scale.setScalar(n.h*.95/(sp.h||1.6));return C;}
  const at=id=>{const n=NPC[id];if(n.x==null){try{const w=n.want();const p=freeAt(n.k,w[0],w[1],n);n.x=p[0];n.z=p[1];}catch(e){return null;}}return[n.x,n.z];};
  JOBQ.at=at;
  let lt=performance.now();
  setInterval(()=>{const nw=performance.now(),dt=Math.min(.1,(nw-lt)/1000);lt=nw;const z=zone();
    for(const k in NPC){const n=NPC[k];let want=false;try{want=ok()&&z===n.k&&TRIPS[n.k]&&TRIPS[n.k].built;}catch(e){}
      if(want&&!n.C){const P=at(k);if(!P)continue;try{n.C=mk(n);}catch(e){console.warn('jobq npc',k,e);n.k='';continue;}n.C.root.position.set(P[0],groundY(P[0],P[1]),P[1]);n.C.root.rotation.y=0;scene.add(n.C.root);}
      else if(!want&&n.C){scene.remove(n.C.root);n.C=null;}
      if(n.C){const dx=player.x-n.x,dz=player.z-n.z;if(Math.hypot(dx,dz)<7){const a=Math.atan2(dx,dz);const r=n.C.root.rotation.y,df=((a-r+Math.PI*3)%(Math.PI*2))-Math.PI;n.C.root.rotation.y=r+df*Math.min(1,dt*4);}
        try{n.C.update(dt,0);}catch(e){}}}},50);
  /* ---------------- gather spots (positions found once, in the quest's map) ---------------- */
  const SPOT={};/* 'quest:step' -> [[x,z],...] */
  function spots(id,idx,wants){const key=id+':'+idx;if(SPOT[key])return SPOT[key];const k=QS[id].zone,out=[];wants().forEach(w=>{const p=freeAt(k,w[0],w[1],null,1.6);if(!out.some(o=>Math.hypot(o[0]-p[0],o[1]-p[1])<1.6))out.push(p);});return SPOT[key]=out;}
  const got=(id,idx)=>A().g[id+':'+idx]||[];
  const have=(id,idx)=>got(id,idx).length;
  /* ---------------- quests ---------------- */
  const QS={};JOBQ.QS=QS;
  function quest(q){q.mood='heart';q.steps.forEach(s=>{s.chk=()=>false;});QS[q.id]=q;SIDEQ.push(q);return q;}
  const kc=(id,idx)=>A().c[id+':'+idx]||0;
  const killL=(id,idx,t,n,what)=>({get l(){return t+' ('+Math.min(n,kc(id,idx))+'/'+n+')';},zone:QS[id]?QS[id].zone:null,kill:{n,what}});
  function finish(q,L){const a=A();a.jobs[q.job]=a.jobs[q.job]||Date.now();a.gear[q.job]=q.gear;const pay=rw(q.coins);S.coins+=pay;
    L.push({who:'\u{1F49B} Job quest complete',text:q.title+' · +'+pay+' coins. '+q.outro});
    L.push({who:'\u2694\uFE0F '+q.jobName+' unlocked',text:q.gear+' added to your gear. Your '+q.jobName+' training is recorded; swapping jobs at the pub wall opens with the guild\u2019s job-hall update.'});
    try{const x=window.__QXP&&__QXP.grant(q.id);if(x)L.push({who:'\u2728 Battle XP',text:'+'+x+' XP for '+q.title+'.'});}catch(e){}
    if(S.track==='sq_'+q.id)S.track=null;}
  function adv(id,lines,cb){const q=QS[id];S.sq=S.sq||{};const i=step(id)+1;S.sq[id]=i;const L=(lines||[]).slice();if(i>=q.steps.length)finish(q,L);
    try{save();}catch(e){}if(L.length)say(L,cb);else if(cb)cb();}
  JOBQ.adv=adv;
  /* a counted step finishes by itself when its number is reached */
  function bump(id,idx,n){const a=A();a.c[id+':'+idx]=Math.min(n,(a.c[id+':'+idx]||0)+1);if(a.c[id+':'+idx]>=n){toast('\u2714 '+QS[id].steps[idx].l.replace(/ \(\d+\/\d+\)$/,''),3);adv(id,[]);}else{try{save();}catch(e){}toast(QS[id].steps[idx].l,1.8);}}
  /* the hook the battle scene calls after every kill that counts */
  JOBQ.kill=function(sp,map,lv){if(!ok())return;for(const id in QS){const q=QS[id],i=step(id),s=q.steps[i];if(!s||!s.kill||q.zone!==map)continue;if(![].concat(s.kill.what).includes(sp))continue;bump(id,i,s.kill.n);}};
  const G=(id,idx,t,n,wants,verb,msg)=>({get l(){return t+' ('+Math.min(n,have(id,idx))+'/'+n+')';},zone:null,gather:{n,wants,verb,msg}});
  function T(l,tp){return{l,tp,talk:true};}
  /* the quests are defined with their steps after QS exists */
  function def(q){QS[q.id]=q;q.steps=q.mk(q);delete q.mk;q.steps.forEach(s=>{s.zone=q.zone;s.chk=()=>false;});return quest(q);}
  def({id:'adv_guardian',job:'guardian',jobName:'Guardian',gear:'Acorn shield (Common)',lv:8,zone:'outpost',title:'The Acorn Shield',giver:'Mudge',coins:300,
    desc:'Mudge, the wombat dock-hand at Brick Outpost, can\u2019t load the barge: Bush-Wombats have curled up on the brick pallets, and they are not angry, just cold. Calm them, gather acorns for a new shield rim and keep the headland clear. (Recommended Lv 8.)',
    outro:'Mudge sets the acorn shield on Kip\u2019s arm. \u201CHold the line, not the grudge.\u201D',
    mk:q=>[T('Talk to Mudge at the Brick Outpost wharf',()=>at('mudge')),
      killL(q.id,1,'Calm Bush-Wombats on the pallet road',6,'wombat'),
      G(q.id,2,'Gather acorns under the gums on the headland',5,()=>{const c=cx('outpost');return[[c-22,-22],[c-27,-27],[c-33,-21],[c-24,-33],[c-30,-30]];},'\u{1F330} Pick up an acorn','An acorn, still warm from the sun.'),
      killL(q.id,3,'Calm Sand-Scuttlers guarding the headland',3,'scuttler'),
      T('Take the acorns back to Mudge',()=>at('mudge'))]});
  def({id:'adv_ranger',job:'ranger',jobName:'Ranger',gear:'Boomerang (Common)',lv:15,zone:'sjar',title:'Boomerang Season',giver:'Quill',coins:500,
    desc:'Quill the tracker says a Leaf Boar family keeps trampling the forest track. Find their tracks, calm the boars from a distance, then help Quill mend a boomerang from boar tusk and bark. (Recommended Lv 15.)',
    outro:'Quill throws the mended boomerang once. It comes back and takes his hat. \u201CYour turn.\u201D',
    mk:q=>[T('Talk to Quill beside the Jarrah track',()=>at('quill')),
      G(q.id,1,'Find boar tracks along the track',3,()=>{const c=cx('sjar');return[[c-4,-12],[c+6,-18],[c-8,-34]];},'\u{1F43E} Look at the boar tracks','Fresh tracks, with a blue-grey splinter of ice in the mud.'),
      killL(q.id,2,'Calm Leaf Boars on the track',8,'leaf_boar'),
      G(q.id,3,'Collect a boar tusk and a strip of bark',2,()=>{const c=cx('sjar');return[[c+9,-30],[c-10,-24]];},'\u{1FAB5} Pick up','Just what the boomerang needs.'),
      T('Bring the tusk and bark to Quill',()=>at('quill'))]});
  def({id:'adv_tide',job:'tide',jobName:'Tide Mage',gear:'Shell staff (Common)',lv:22,zone:'tlow',title:'Songs of the Shell',giver:'Coral',coins:700,
    desc:'Coral keeps the lamps at Mill Lake, and they keep going out: the shells on the shore have gone silent. Gather singing shells, calm the bees and mushrooms that crowd the water, tune the staff at the jetty lamp and relight the lamps. (Recommended Lv 22.)',
    outro:'The lamps burn gold again. Coral hums, and the shell in Kip\u2019s hand hums back.',
    mk:q=>[T('Talk to Coral by Mill Lake',()=>at('coral')),
      G(q.id,1,'Gather singing shells along the shore',4,()=>{const a=arrive('tlow');return[[a[0]-12,a[1]-7],[a[0]+9,a[1]-9],[a[0]-15,a[1]-18],[a[0]+12,a[1]-19]];},'\u{1F41A} Pick up a shell','It hums softly, pointing north.'),
      killL(q.id,2,'Calm Honeybees over the water',6,'honeybee'),
      killL(q.id,3,'Calm Capy Mushrooms on the bank',4,'capy_mushroom'),
      G(q.id,4,'Tune the shell staff at the jetty lamp',1,()=>{const a=arrive('tlow');return[[a[0]+2,a[1]-11]];},'\u{1F3B5} Tune the staff here','Three notes, then silence, then the lamp wakes.'),
      T('Tell Coral the staff is tuned',()=>at('coral'))]});
  /* ---------------- talking ---------------- */
  const LINES={
    mudge:{ask:[{who:'Mudge',text:'G\u2019day, Kip. Mudge. Wombats on my pallets, again. They won\u2019t budge and I can\u2019t load the barge.'},{who:'Mudge',text:'They\u2019re not angry, mate, they\u2019re cold. Feel their fur next time. Calm six of them off the pallet road, then I\u2019ll need acorns for a new shield rim. Fancy being a Guardian?'}],
      wait:'Pallet road first, then the acorns up on the headland. A Scuttler guards the last gums, so keep your shield up.',
      back:[{who:'Mudge',text:'Five acorns and the headland clear. Good on you. Hold still while I fit the rim.'}]},
    quill:{ask:[{who:'Quill',text:'Quiet, Kip. Hear that? Boars. A whole family, trampling my track to mush.'},{who:'Quill',text:'Find three sets of tracks, calm eight of them from a distance, and I\u2019ll mend you a boomerang from a tusk and some bark. Throw it, catch it, don\u2019t duck.'}],
      wait:'Tracks first, then the boars. A boomerang is only as good as the thrower.',
      back:[{who:'Quill',text:'Tusk, bark and not a scratch on you. I\u2019ll steam the bark and lash it. Stand back.'}]},
    coral:{ask:[{who:'Coral',text:'Hello, little one. The lamps keep going out, and the shells have stopped singing. Something is making the water restless.'},{who:'Coral',text:'Gather four singing shells from the shore, calm the bees and mushrooms crowding the water, and tune a staff at the jetty lamp. Then we\u2019ll relight them together.'}],
      wait:'Shells, then the water, then the lamp. The tide will wait. Mostly.',
      back:[{who:'Coral',text:'Listen. Three notes and a long breath: it\u2019s tuned. Come, the lamps.'}]}};
  const QOF={mudge:'adv_guardian',quill:'adv_ranger',coral:'adv_tide'};
  function talk(id){const qid=QOF[id],q=QS[qid],s=step(qid),L=LINES[id],n=NPC[id];
    if(s===0){if(kLv()<q.lv){say1(n.name,'Come back at about level '+q.lv+', Kip. This one needs steadier paws. (Your level: '+kLv()+'.)');return;}adv(qid,L.ask);return;}
    if(s>=q.steps.length){say1(n.name,{mudge:'The barge is loaded and the wombats are asleep somewhere warm. Thanks, Guardian.',quill:'Boars are quiet. Boomerang\u2019s yours. Don\u2019t throw it at the kookaburras.',coral:'The lamps are burning. The shells sing at dusk, if you listen.'}[id]);return;}
    if(s===q.steps.length-1){adv(qid,L.back);return;}
    say1(n.name,L.wait);}
  JOBQ.talk=talk;
  function pick(id,idx,i){const a=A(),key=id+':'+idx;a.g[key]=a.g[key]||[];if(a.g[key].includes(i))return;a.g[key].push(i);const s=QS[id].steps[idx];
    toast(s.gather.msg,2.4);if(a.g[key].length>=s.gather.n){toast('\u2714 '+s.l.replace(/ \(\d+\/\d+\)$/,''),3);adv(id,[]);}else{try{save();}catch(e){}}}
  /* ---------------- tap points ---------------- */
  const _bt=buildTargets;buildTargets=function(){const TT=_bt.apply(this,arguments);try{if(!ok())return TT;const z=zone();
      for(const id in NPC){const n=NPC[id];if(n.k!==z||!n.C)continue;const qid=QOF[id],s=step(qid),L=QS[qid].steps.length;
        const fresh=s===0&&kLv()>=QS[qid].lv,back=s===L-1;TT.push({x:n.x,z:n.z+1.1,r:1.7,label:(fresh?'\u2757 ':back?'\u2705 ':s>=L?'':'\u{1F4AC} ')+'Talk to '+n.name,act:()=>talk(id)});}
      for(const qid in QS){const q=QS[qid];if(q.zone!==z)continue;const i=step(qid),s=q.steps[i];if(!s||!s.gather)continue;
        spots(qid,i,s.gather.wants).forEach((p,j)=>{if(got(qid,i).includes(j))return;TT.push({x:p[0],z:p[1],r:1.7,label:s.gather.verb,act:()=>pick(qid,i,j)});});}
      /* the guild board sits at the pub's adventure board beside Mara (Paul, 20 Dec 2026: 'ย้ายปุ่ม Guild board ไปไว้ที่กระดานผจญภัยข้าง Mara') */
      if(z==='fernpub'){const m=TT.find(t=>/Adventure board/.test(t.label||''));if(m)TT.push({x:m.x-1.5,z:m.z,r:1.6,label:'\u{1F4DC} Guild board \u00B7 job openings',act:()=>say([{who:'Guild board',text:'\u2694\uFE0F Guardian: Mudge, Brick Outpost wharf (about Lv 8).'},{who:'Guild board',text:'\u{1F3F9} Ranger: Quill, Jarrah Forest track (about Lv 15).'},{who:'Guild board',text:'\u{1F30A} Tide Mage: Coral, Mill Lake (about Lv 22). Each job opens with one favour.'}])});}
    }catch(e){console.warn('jobq targets',e);}return TT;};
  /* Take me there: the step's map by the battle line's own way in, then the spot */
  const _tg=sqTarget;sqTarget=function(id){const q=QS[id];if(!q)return _tg.apply(this,arguments);const s=q.steps[step(id)];if(!s)return null;const z=zone();
    if(z===q.zone){if(s.gather){const g=got(id,step(id));const p=spots(id,step(id),s.gather.wants).find((p,j)=>!g.includes(j));return p?{x:p[0],z:p[1],label:s.l}:null;}
      if(s.kill){const K=TRIPS[q.zone]&&TRIPS[q.zone].K;return K&&K.x1!=null?{x:(K.x1+K.x2)/2,z:(K.z1+K.z2)/2,label:s.l}:null;}
      const P=s.tp&&s.tp();return P?{x:P[0],z:P[1],label:s.l}:null;}
    try{const P=bwNext(q.zone);if(P)return P;}catch(e){}
    try{const r=window.__TIMBER&&__TIMBER.routeTo&&__TIMBER.routeTo(q.zone);if(r)return r;}catch(e){}return null;};
  const _sq=sqQuests;sqQuests=function(){return _sq().filter(r=>{const id=String(r.id).replace(/^sq_/,'');return !QS[id]||ok();}).map(r=>{const id=String(r.id).replace(/^sq_/,'');if(QS[id])r.giver=QS[id].giver+' \u00B7 '+MAPN[QS[id].zone];return r;});};
  /* one main-quest entry for the three job quests (Paul, 20 Dec 2026: 'เควสปลดอาชีพใส่เพิ่มใน main quest ด้วย ... แยกออกมาเป็น main quest อีกอัน'):
     'story_jobs' lists Guardian Lv 8, Ranger Lv 15, Tide Mage Lv 22 with the current step of the one in hand; Take me there follows that quest.
     The three side-quest rows are hidden from the Side list so each job quest shows once. */
  const JORD=['adv_guardian','adv_ranger','adv_tide'];
  const jDone=qid=>!!A().jobs[QS[qid].job];
  const jNext=()=>JORD.find(q=>!jDone(q))||null;
  JOBQ.next=jNext;
  const _QS=QUESTS;QUESTS=function(){const L=_QS.apply(this,arguments);if(!ok())return L;
    try{const steps=[];const nx=jNext(),lv=kLv();
      JORD.forEach(qid=>{const q=QS[qid];steps.push(['Lv '+q.lv+' · '+q.jobName+': '+q.title+' · '+q.giver+', '+MAPN[q.zone],jDone(qid)]);
        if(qid===nx){const i=step(qid),s=q.steps[i];if(i===0&&lv<q.lv)steps.push(['   ↳ Reach Lv '+q.lv+' first (now Lv '+lv+')',false]);else if(s)steps.push(['   ↳ '+s.l,false]);}});
      const head=nx?QS[nx].jobName+' (Lv '+QS[nx].lv+')':'all three jobs unlocked';
      L.push({id:'story_jobs',title:'⚔️ Adventurer jobs · '+head,giver:'Guild board · Adventurer Pub',
        desc:'Three guild members teach Kip a new fighting job: Guardian at Lv 8 (Mudge, Brick Outpost), Ranger at Lv 15 (Quill, Jarrah Forest), Tide Mage at Lv 22 (Coral, Mill Lake). Your level now: Lv '+lv+'.',steps});
    }catch(e){}return L;};
  const _tt2=trackTarget;trackTarget=function(id){if(id!=='story_jobs')return _tt2.apply(this,arguments);if(!ok())return null;
    const nx=jNext();if(!nx)return null;try{return sqTarget(nx);}catch(e){return null;}};
  const _sq2=sqQuests;sqQuests=function(){return _sq2().filter(r=>!QS[String(r.id).replace(/^sq_/,'')]);};
  setInterval(()=>{try{if(S&&/^sq_adv_(guardian|ranger|tide)$/.test(S.track||''))S.track='story_jobs';}catch(e){}},2000);
  /* the three maps open to anyone doing these quests (Paul, 20 Dec 2026) */
  setInterval(()=>{try{if(ok()&&EDGES.open&&!(S.edgeOpen&&S.edgeOpen.outpost))EDGES.open('outpost');}catch(e){}},3000);
  /* QA */
  JOBQ.step=step;JOBQ.ok=ok;JOBQ.A=A;JOBQ.spots=spots;JOBQ.QA={to:(k,lx,lz)=>{try{tripEnsure(k);}catch(e){}const x=(TRIPS[k].x1+TRIPS[k].x2)/2+lx;player.x=x;player.z=lz;try{player.mesh.position.set(x,groundY(x,lz),lz);}catch(e){}updateCamera(0,true);}};
}catch(e){console.error('jobq',e);}})();
