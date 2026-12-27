/* How a companion waits for the player: eye contact, small habits, moods that drift with time, and answers to what the player does.
   COMPANION_IDLE.create(C, {player(v) -> world point of the player's eyes, panel(v) -> world point of the menu, say(text, seconds), lang()}) -> {update(dt), react(kind, x), hold(bit|null), start(), stop(), state}
   Uses C.stand, C.face, C.watch, C.spin and C.mood of companion.js. Order inside every beat: eyes, then face, then body. */
window.COMPANION_IDLE={create(C,o){
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),R=Math.random,pick=a=>a[R()*a.length|0],mix=(a,b,k)=>a+(b-a)*k,ss=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
  /* p pose · f face (or [face, later face, when]) · s seconds · a where she looks: [share of the beat, target] · lv 0 fresh, 1 waiting, 2 has waited long · w how often */
  const BITS=[
    {n:'wait',p:'wait',f:'soft',s:[3.4,5.6],a:[[0,'me'],[.60,'side'],[.80,'me']],lv:[0],w:2},
    {n:'behind',p:'behind',f:'joy',s:[3.6,5.2],a:[[0,'me']],lv:[0],w:3},
    {n:'hip',p:'hip',f:'soft',s:[3.2,4.6],a:[[0,'me'],[.48,'up'],[.70,'me']],lv:[0],w:2.8},
    {n:'lock',p:'lock',f:['soft','joy',.45],s:[3.8,5.2],a:[[0,'side'],[.36,'me']],lv:[0],w:2.2},
    {n:'grace',p:'grace',f:'soft',s:[3.2,4.6],a:[[0,'me']],lv:[0],w:2.6},
    {n:'peek',p:'peek',f:'joy',s:[2.8,3.8],a:[[0,'me']],lv:[0],w:1.7,no:['swim']},
    {n:'hat',p:'hat',f:'soft',s:[3.2,4.4],a:[[0,'up'],[.30,'me']],lv:[0],w:1.4},
    {n:'heart',p:'heart',f:'soft',s:[3,4.2],a:[[0,'me']],lv:[0],w:1.1},
    {n:'check',p:'check',f:['soft','joy',.55],s:[3.4,4.4],a:[[0,'skirt'],[.55,'me']],lv:[0],w:1.1,no:['swim','guard','gun','h_guard','h_gun']},
    /* from Paul's pictures */{n:'runway',p:'runway',f:['soft','joy',.5],s:[5,7],a:[[0,'me'],[.40,'side'],[.62,'me']],lv:[0,1],w:3},{n:'selfie',p:'selfie',f:['joy','soft',.6],s:[4.4,5.6],a:[[0,'me']],lv:[1],w:2.2},
    /* at ease with the weapon of her outfit */{n:'kit',p:'kit',f:['soft','joy',.55],s:[5,7.5],a:[[0,'me'],[.42,'side'],[.62,'me']],lv:[0,1],w:5,only:'kit'},
    {n:'think',p:'think',f:'doubt',s:[3.8,5.2],a:[[0,'up'],[.52,'me']],lv:[0,1],w:2.4},
    {n:'shade',p:'shade',f:['wow','soft',.62],s:[4,5.2],a:[[0,'side'],[.34,'side2'],[.66,'me']],lv:[1],w:2.2},
    {n:'fold',p:'fold',f:['doubt','soft',.70],s:[4,5.4],a:[[0,'side'],[.40,'me']],lv:[1],w:2.4},
    {n:'behind2',p:'behind',f:'soft',s:[3.6,5],a:[[0,'down'],[.35,'me'],[.75,'side'],[.88,'me']],lv:[1],w:2},
    {n:'peek2',p:'peek',f:'doubt',s:[2.8,3.8],a:[[0,'me']],lv:[1],w:1.6,no:['swim']},
    {n:'wait1',p:'wait',f:'calm',s:[3.8,5.4],a:[[0,'me'],[.30,'side'],[.55,'me']],lv:[1],w:2},
    {n:'lonely',p:'wait',f:'lonely',s:[4.4,6],a:[[0,'down'],[.42,'me'],[.74,'down']],lv:[2],w:3},
    {n:'please',p:'cheer',f:'plead',s:[3.6,5],a:[[0,'me']],lv:[2],w:2.6},
    {n:'heart2',p:'heart',f:'lonely',s:[4,5.4],a:[[0,'side'],[.50,'me']],lv:[2],w:2},
    {n:'peek3',p:'peek',f:'plead',s:[3,4],a:[[0,'me']],lv:[2],w:1.8,no:['swim']},
    {n:'sad',p:'behind',f:'sad',s:[3.8,5],a:[[0,'down'],[.55,'me']],lv:[2],w:1.3},
    {n:'wave2',p:'wave',f:'joy',s:[2.6,3.2],a:[[0,'me']],lv:[2],w:1.3,say:'call'}];
  const REST={n:'rest',p:'wait',f:'soft',s:[2.2,3.6],a:[[0,'me']]};
  /* what she does when something happens: beats played one after another */
  const ACTS={
    greet:()=>[{p:'wave',f:'joy',s:[2.7,2.9],a:[[0,'me']],say:'hello'},{p:'behind',f:'soft',s:[2.6,3.4],a:[[0,'me']]}],
    /* touched, wherever it was: half a step back, arms folded, sulking; it passes after a while. Touched again meanwhile: a little further and longer */
    tap:()=>S.bk?[{p:'fold',f:'pout',s:[4.2,4.8],a:[[0,'me'],[.16,'side'],[.62,'me'],[.74,'side']],say:'poke',back:1.4},...OVER()]:[{n:'sulk',p:'fold',f:['wow','pout',.13],s:[3.8,4.4],a:[[0,'me'],[.24,'side'],[.60,'me'],[.72,'side']],say:'tap',back:1},...OVER()],
    poke:()=>ACTS.tap(),
    spin:()=>[{turn:1},{p:pick(['grace','hip']),f:'joy',s:[3,3.4],a:[[0,'me']]}],
    pose:()=>[{p:'hip',f:['soft','joy',.5],s:[2.8,3.2],a:[[0,'side'],[.35,'me']]},{p:'runway',f:['soft','joy',.5],s:[3.0,3.4],a:[[0,'me']]},{p:'lock',f:'joy',s:[2.8,3.2],a:[[0,'me']]}],
    fit:()=>[{p:'check',f:['wow','soft',.45],s:[1.7,1.9],a:[[0,'skirt'],[.70,'me']],say:'fit',no:['swim','guard','gun'],or:'heart'},{turn:1},{p:C.fits[fit()].kit?'kit':pick(['grace','hip','behind']),f:'joy',s:[2.8,3.4],a:[[0,'me']]}],
    hair:()=>[{p:'lock',f:['soft','joy',.40],s:[3,3.6],a:[[0,'side'],[.30,'me']],say:'hair'}],
    hat:()=>[{p:'hat',f:['soft','joy',.40],s:[2.8,3.4],a:[[0,'up'],[.34,'me']]}],
    eye:()=>[{p:'peek',f:['plead','joy',.60],s:[2.8,3.2],a:[[0,'me']],no:['swim'],or:'heart'}],
    dye:()=>[{p:'check',f:['soft','joy',.45],s:[2.6,3],a:[[0,'skirt'],[.50,'me']],no:['swim','guard','gun'],or:'heart'}],
    gem:()=>[{p:'heart',f:['soft','joy',.45],s:[2.4,2.8],a:[[0,'chest'],[.45,'me']]}],
    shuffle:()=>[{p:'gasp',f:'wow',s:[1.1,1.3],a:[[0,'skirt'],[.5,'me']],say:'shuffle'},{turn:1},{p:'cheer',f:'happy',s:[2,2.4],a:[[0,'me']]}],
    dizzy:()=>[{p:'gasp',f:['wow','happy',.45],s:[2.2,2.6],a:[[0,'me']]}],
    back:()=>[{p:'wave',f:'joy',s:[2.4,2.7],a:[[0,'me']],say:'back'}],
    go:()=>[{p:'cheer',f:'happy',s:[1.5,1.7],a:[[0,'me']],say:'go'},{turn:1},{p:'wave',f:'joy',s:[2.6,2.9],a:[[0,'me']]}]};
  /* forgiven: a look back, a softer face, and the half step forward again */const OVER=()=>[{p:'fold',f:['pout','soft',.40],s:[1.7,2.0],a:[[0,'side'],[.30,'me']],back:1},{p:'wait',f:['soft','joy',.35],s:[2.6,3.1],a:[[0,'me']],say:'over'}];
  const S={on:0,idle:0,t:0,beat:null,q:[],last:[],hold:null,at:'me',aw:V(),tw:0,tv:0,spk:0,mt:0,said:{},gap:0,face:null,ev:[],taps:0,tapT:0,log:null,side:1,bk:0,bp:0};
  const later=(d,f)=>S.ev.push([S.t+d,f]),face=f=>{S.face=f;if(S.spk<=0){C.face(null);C.face(f);}},fit=()=>C.look().fit;
  /* ---- looking ---- */const hd=V(),me=V(),tg=V();
  function where(k){C.groups.head.getWorldPosition(hd);o.player(me);if(k==='me')return tg.copy(me);if(k==='panel')return o.panel?o.panel(tg):tg.copy(me);if(k==='skirt'||k==='chest'){const h=C.groups.hips.getWorldPosition(tg),a=C.root.rotation.y;return tg.set(h.x+Math.sin(a)*(k==='skirt'?.34:.30),k==='skirt'?.72:1.22,h.z+Math.cos(a)*(k==='skirt'?.34:.30));}
    /* away from the player, by an angle that still looks relaxed */const base=Math.atan2(me.x-hd.x,me.z-hd.z),j=S.jit,q={side:[.62*S.side+j[0],-.05+j[1]],side2:[-.66*S.side+j[0],.02+j[1]],up:[.34*S.side+j[0],.52],down:[.26*S.side+j[0],-.62]}[k]||[0,0];return tg.set(hd.x+Math.sin(base+q[0])*3,hd.y+q[1]*3,hd.z+Math.cos(base+q[0])*3);}
  function attend(k){S.at=k;S.jit=[(R()-.5)*.22,(R()-.5)*.14];}S.jit=[0,0];
  /* ---- one beat ---- */
  /* ---- legs: she settles on one leg and stays there; now and then the weight goes over to the other ---- */const LEGS={AR:['AL','BR','DR','AL'],BR:['AR'],DR:['AR'],AL:['AR','CL','AR'],CL:['AL']};
  function legs(first){if(!C.stance)return;if(first){S.leg=pick(['AR','AL']);S.legT=S.t+14+R()*10;}else if(S.t>S.legT){S.leg=pick(LEGS[S.leg]);S.legT=S.t+({AR:20,AL:20}[S.leg]||13)+R()*14;}C.stance(S.leg);}
  /* the same beats, in another person's manner: poses and faces that would not be theirs are swapped */
  const MAN={lukas:{p:{selfie:'kit',runway:'kit',wait:'kit',behind:'kit',hip:'kit',lock:'think',grace:'kit',peek:'think',hat:'fold',heart:'kit',check:'think',shade:'think',cheer:'kit',gasp:'think',twirl:'kit'},f:{plead:'soft',lonely:'doubt',sad:'doubt',happy:'joy',calm:'soft'}},
    heejin:{p:{wait:'kit',hip:'kit',lock:'think',grace:'behind',peek:'fold',hat:'behind',heart:'kit',check:'kit',shade:'think',cheer:'kit',gasp:'kit',twirl:'kit'},f:{plead:'doubt',lonely:'calm',sad:'calm',happy:'soft',joy:'soft',wow:'doubt',pout:'stern'}},
    /* behind her counter: a close skirt, so no pose with the hip out or the legs crossed */mio:{p:{hip:'wait',lock:'wait',grace:'behind',peek:'behind',hat:'think',check:'offer',runway:'wait',selfie:'heart',kit:'wait',shade:'think',fold:'behind',cheer:'heart',gasp:'think',twirl:'wave'},f:{plead:'soft',lonely:'soft',sad:'soft',happy:'joy',calm:'soft',wow:'soft',pout:'doubt'}}},man=()=>MAN[C.who?C.who():'']||null;
  function play(b){const M9=man();if(M9){b={...b,p:M9.p[b.p]||b.p,no:null,f:(Array.isArray(b.f)?b.f:[b.f]).map(x=>typeof x==='string'?(x==='soft'&&C.fits[fit()].cool?'smirk':M9.f[x]||x):x)};if(b.f.length>1&&b.f[0]===b.f[1])b.f=b.f[0];}legs();S.bk=b.back||0;let p=b.p==='kit'?C.fits[fit()].kit||pick(['behind','fold','behind','think']):b.p;if(b.no&&b.no.includes(fit()))p=b.or||'behind';const d=mix(b.s[0],b.s[1],R())*(b.hold9||(b.back?1.25:1.75));S.beat={b,end:S.t+d,d};S.side=R()<.5?-1:1;attend(b.a[0][1]);b.a.slice(1).forEach(q=>later(d*q[0],()=>attend(q[1])));const f=Array.isArray(b.f)?b.f:[b.f];later(.26,()=>face(f[0]));if(f[1])later(d*f[2],()=>face(f[1]));later(.20,()=>C.stand(p));if(b.say)later(.35,()=>say(b.say));if(S.log)S.log.push([+S.t.toFixed(2),b.n||p,p,f[0]]);}
  function turn(){S.beat={b:{n:'turn'},end:S.t+3.0,d:3.0};S.tw=.0001;S.t0=S.t;S.a0=0;attend('me');later(.05,()=>face('joy'));C.stand('twirl');if(S.log)S.log.push([+S.t.toFixed(2),'turn','twirl','joy']);}
  const level=()=>S.idle<20?0:S.idle<48?1:2;
  function next(){S.ev=[];if(S.q.length){const b=S.q.shift();return b.turn?(fit()==='swim'||man()?next():turn()):play(b);}if(S.hold)return play(S.hold);const lv=level();if(S.beat&&S.beat.b.n!=='rest'&&S.beat.b.n!=='wait'&&lv===0&&R()<.62)return play(REST);
    const L=BITS.filter(b=>b.lv.includes(lv)&&!S.last.includes(b.n)&&!(b.no&&b.no.includes(fit()))&&!(b.only&&!C.fits[fit()].kit));let r=R()*L.reduce((a,b)=>a+b.w,0),b=L[0];for(const x of L){r-=x.w;if(r<=0){b=x;break;}}S.last.push(b.n);if(S.last.length>3)S.last.shift();if(lv===0&&S.t>9&&!S.said.wait){play({...b,say:'wait'});return;}if(lv===1&&!S.said.hmm){play({...b,say:'hmm'});return;}if(lv===2&&(!S.said.long||S.t-S.said.long>45)){play({...b,say:'long'});return;}play(b);}
  /* ---- speaking: short lines, mouth moving with them ---- */
  function say(k){if(S.t-S.gap<3.2&&!['go','hello','tap','poke'].includes(k))return;const L=o.lines&&o.lines[k];if(!L)return;const q=L[Math.min(L.length-1,(S.said['#'+k]=(S.said['#'+k]==null?-1:S.said['#'+k])+1)%L.length)],t=typeof q==='string'?q:q[o.lang?o.lang():'th'],d=Math.min(3.2,.5+t.length*.042);S.said[k]=S.t;S.gap=S.t;S.spk=d;S.mt=0;if(o.say)o.say(t,d+1.5);}
  const A={state:S,bits:BITS,
    start(){S.on=1;S.tapR=-9;S.bk=S.bp=0;S.o=C.root.position.clone();S.idle=0;S.t=0;legs(1);S.ev=[];S.q=[];S.last=[];S.said={};S.gap=-9;S.beat=null;S.hold=null;S.tw=0;S.spk=0;C.watch(where('me'),{body:1,share:.84,off:0});A.react('greet');},
    stop(){if(S.on&&S.o){C.root.position.x=S.o.x;C.root.position.z=S.o.z;}S.bk=S.bp=0;S.on=0;if(C.stance)C.stance(null);S.ev=[];S.q=[];S.beat=null;C.watch(null,{body:0});if(S.tw){S.tw=0;}},
    /* the player did something */react(k,x){if(!S.on)return;const lv=level(),was=S.idle;S.idle=0;if(k==='tap'){S.taps=S.t-S.tapT<2.2?S.taps+1:1;S.tapT=S.t;if(S.taps>1&&S.t-(S.tapR||-9)<1.6)return;S.tapR=S.t;}else if(k==='browse'){/* a glance at the menu, then back */if(!S.tw&&S.at==='me'){attend('panel');later(.85,()=>attend('me'));}if(lv===2&&was>48)k='back';else return;}
      if(k==='poke')k='tap';if(S.tw){/* never cut a turn in half */S.q=(ACTS[k]||(()=>[]))();return;}S.ev=[];S.q=(ACTS[k]||(()=>[]))();next();},
    /* shows a skill's motion, then comes back to waiting */perform(k){if(!S.on||S.tw||C.casting())return;S.idle=0;S.ev=[];S.q=[{p:pick(['hip','grace']),f:'joy',s:[2.4,2.8],a:[[0,'me']]}];const d=C.casts[k].dur+.45;C.stand(null);S.beat={b:{n:'skill'},end:S.t+d,d};attend('me');S.face='soft';C.face(null);C.cast(k,false);},
    hold(b){S.hold=b;S.ev=[];S.q=[];S.idle=0;if(S.on&&!S.tw)next();},
    dragged(d){S.idle=0;S.dr=(S.dr||0)+Math.abs(d);},
    update(dt){if(!S.on)return;S.t+=dt;S.idle+=dt;if(S.ev.length){const L=S.ev.filter(e=>e[0]<=S.t);if(L.length){S.ev=S.ev.filter(e=>e[0]>S.t);L.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());}}
      if(S.dr){S.dr=Math.max(0,S.dr-dt*1.6);if(S.dr>7){S.dr=0;A.react('dizzy');}}
      /* a full turn on one foot: small wind-up, spin, soft stop */if(S.tw){const u=S.t-S.t0,a=u<.60?-.26*ss(u/.60):u<2.70?-.26+(Math.PI*2+.26)*ss((u-.60)/2.10):Math.PI*2;C.spin(a-S.a0);S.a0=a;if(u>=2.70)S.tw=0;}
      /* the body goes back or forward; the feet stay where they are and follow with a step each */if(S.bp!==S.bk){const d=S.bk-S.bp,m=dt/1.05;S.bp=Math.abs(d)<=m?S.bk:S.bp+Math.sign(d)*m;const k=S.bp<=1?ss(S.bp):1+(S.bp-1);o.player(me);const x=S.o.x-me.x,z=S.o.z-me.z,l=Math.hypot(x,z)||1;C.root.position.x=S.o.x+x/l*.30*k;C.root.position.z=S.o.z+z/l*.30*k;}
      if(!S.beat||S.t>=S.beat.end&&!S.tw)next();
      C.watch(where(S.at),{body:S.tw?0:1,bp:me,share:S.at==='me'?.84:.72,off:0});
      if(S.spk>0){S.spk-=dt;S.mt-=dt;if(S.mt<=0){S.mt=.085+R()*.075;S.op=!S.op;C.face(S.op&&S.spk>.1?'talk':S.face||'soft');}if(S.spk<=0){C.face(null);C.face(S.face||'soft');}}}};
  return A;}};
