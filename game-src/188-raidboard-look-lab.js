// ---------- Raid Boss board (Paul, 20 Dec 2026: 'ให้ขึ้น !! สีแดงตอนเดินถึง adventure board กดแล้วเปิดหน้าต่าง raid boss (เตรียมระบบรอ)') ----------
// Look Lab ?raidboard (remembered qc-raidboard, ?noraidboard clears) and GM accounts; RAIDB_LIVE=false until Paul says 'ขึ้นเกมได้'.
// Fern Falls' adventure boards (outside the pub and inside fernpub) get a red '!!' while Kip stands within 3.5 units, and tapping a board
// opens the Raid Boss window: three raids from the design doc (claude/quokka-cafe-raid-dungeon.md, WO-9) with the level needed, whether
// Kip has beaten that boss in the open, and rewarded runs left today (3 a real day). Nothing can be entered yet: each row says 'Coming soon'
// until WO-9 sets window.__RAID.enter(id) (and canEnter), then the button goes live by itself. '📜 Quest board' keeps the old board.
var RAIDB_LIVE=true;
const RAIDB=(()=>{const q=location.search+location.hash;let dev=false;try{if(/[?&#]noraidboard\b/.test(q))localStorage.removeItem('qc-raidboard');else if(/[?&#]raidboard\b/.test(q))localStorage.setItem('qc-raidboard','1');dev=localStorage.getItem('qc-raidboard')==='1';}catch(e){}
  const R={dev,ROWS:[
    {id:'silkarena',n:'Silk Arena',boss:'Sylvara',pre:'Queen Weaver',sp:'weaver_spider',lv:30,ic:'🕸️',map:'Valley Bridge'},
    {id:'thornplains',n:'Thorn Plains',boss:'Thorny-Strider',sp:'thorny_strider',lv:38,ic:'🌵',map:'Wildflower Plains'},
    {id:'crucible',n:'Crucible',boss:'Goanna-Fiend',sp:'goanna_fiend',lv:46,ic:'🔥',map:'Old Diggings'}],RUNS:3};
  R.on=()=>{try{return RAIDB_LIVE||R.dev||isGM();}catch(e){return RAIDB_LIVE||R.dev;}};
  const lv=()=>{try{return +(S.fernRun&&S.fernRun.lv)||1;}catch(e){return 1;}};
  const killed=sp=>{try{const bk=(window.__CARDS&&__CARDS.me&&__CARDS.me.boss_kills)||{};const a=(S.advs&&S.advs.bk)||{};return (+bk[sp]||0)>0||!!a[sp];}catch(e){return false;}};
  const runsLeft=()=>{try{const m=__RAIDLOOT.me;return m?Math.max(0,m.cap-m.today):R.RUNS;}catch(e){return R.RUNS;}};/* rewarded wins left today, from the server (qc_raid_me); more fights are allowed, without reward */
  const purse=()=>{let m=null;try{m=__RAIDLOOT.me;}catch(e){}return m?'<span>🕸️ Moon silk '+m.silk+'</span> · <span>🎖️ Raid tokens '+m.token+'</span> · <span>Rewards today '+m.today+'/'+m.cap+'</span>':'<span>3 rewarded wins a day</span>';};
  /* WO-9 hooks: window.__RAID.enter(id) starts a raid; window.__RAID.canEnter(id) -> {ok,why}. Until enter exists every row is 'Coming soon'. */
  const API=window.__RAID=window.__RAID||{};API.ROWS=R.ROWS;API.runsLeft=runsLeft;API.killed=killed;
  API.canEnter=API.canEnter||(id=>{const r=R.ROWS.find(x=>x.id===id);if(!r)return{ok:false,why:'Unknown raid'};let gm=false;try{gm=isGM();}catch(e){}
    if(gm)return{ok:true};if(lv()<r.lv)return{ok:false,why:'Reach Lv '+r.lv+' first'};if(!killed(r.sp))return{ok:false,why:'Beat '+(r.pre||r.boss)+' in '+r.map+' first'};return{ok:true};});
  const css=document.createElement('style');css.textContent=
    '#raidOv{position:fixed;inset:0;z-index:2147480000;display:none;align-items:center;justify-content:center;background:rgba(20,14,8,.45)}#raidOv.on{display:flex}'+
    '#raidOv .rc{width:min(560px,94vw);max-height:90dvh;overflow:auto;scrollbar-width:none;background:linear-gradient(#fffaf0,#f6e8cc);border:3px solid #8a5a32;border-radius:18px;box-shadow:0 8px 0 #5a3d2b,0 14px 34px #0008;padding:14px 16px;font:600 14px/1.35 Kanit,system-ui,sans-serif;color:#3b2a1c}'+
    '#raidOv .rc::-webkit-scrollbar{display:none}#raidOv h3{margin:0 0 2px;font:800 22px/1.1 Kanit,system-ui;color:#7a2418}#raidOv .sub{font-size:12.5px;color:#7a5a3a;margin-bottom:10px}'+
    '#raidOv .rr{display:flex;align-items:center;gap:10px;background:#fffdf7;border:2px solid #d9b98a;border-radius:12px;padding:8px 10px;margin:7px 0}'+
    '#raidOv .ri{font-size:30px;width:40px;text-align:center}#raidOv .rm{flex:1;min-width:0}#raidOv .rm b{font:800 16px/1.15 Kanit,system-ui}#raidOv .rm i{display:block;font-style:normal;font-size:12px;color:#6b5238}'+
    '#raidOv .ok{color:#2f7a3a}#raidOv .no{color:#b0402c}#raidOv button{font:800 13px Kanit,system-ui;border-radius:10px;border:2px solid #5a3d2b;padding:7px 11px;cursor:pointer;background:#ffcf6b;color:#3b2a1c}'+
    '#raidOv .tp{cursor:pointer}#raidOv .tp.on{border-color:#2f7a3a;background:#f1fbe9}#raidOv .tp.lk{opacity:.6;cursor:default}#raidOv .ck{width:30px;height:30px;border-radius:50%;border:2px solid #8a5a32;display:grid;place-items:center;font:800 16px Kanit;background:#fffaf0}#raidOv .tp.on .ck{background:#3e9a3a;color:#fff;border-color:#2f7a3a}'+
    '#raidOv .pr{display:flex;gap:8px;align-items:center;margin:8px 2px 0;font-size:13px;cursor:pointer}#raidOv .pr input{width:18px;height:18px}'+
    '#raidOv button[disabled]{background:#e8ddc8;color:#8b7a64;border-color:#b9a688;cursor:default}#raidOv .foot{display:flex;gap:8px;justify-content:space-between;margin-top:10px}#raidOv .ghost{background:#fffaf0}';
css.textContent+=`#raidOv.on{background:radial-gradient(ellipse at center,#08081999,#04040def);backdrop-filter:blur(7px)}
#raidOv .rc:has(.chronicle){width:min(1170px,96vw);max-height:96dvh;background:radial-gradient(ellipse at 50% 10%,#363142,#131321 55%,#090d15);color:#f5dec0;border:1px solid #bf9058;padding:5px;border-radius:4px;box-shadow:0 0 0 3px #110e15,0 0 0 4px #856242,0 20px 90px #000}
#raidOv .chronicle{position:relative;isolation:isolate;border:1px solid #956f465c;padding:0 clamp(12px,2vw,28px) 16px;overflow:hidden;--gold:#e6c78a;font:500 14px/1.35 Georgia,serif}
#raidOv .chronicle:before{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-radial-gradient(circle at center,#cfb58314 0 1px,transparent 1.5px 87px);z-index:-1}
#raidOv .chronicle button{box-sizing:border-box;color:inherit;font:inherit;border:0;box-shadow:none;border-radius:0;background:none;padding:0;cursor:pointer}
#raidOv .chronicle button:focus-visible{outline:2px solid white;outline-offset:-4px}
#raidOv .chronicle header{display:flex;align-items:center;justify-content:space-between;height:clamp(62px,12vh,105px);gap:8px}
#raidOv .chronicle .guild{font:700 11px system-ui;letter-spacing:.15em;color:#dec498;display:flex;align-items:center;gap:10px}
#raidOv .chronicle .guild svg{width:38px;height:44px}
#raidOv .chronicle h2{font:500 clamp(22px,3vw,42px)/1 Georgia,serif;text-align:center;letter-spacing:.045em;color:#ffe6b3;text-shadow:0 0 24px #ffbe675e;margin:0}
#raidOv .chronicle h2:before,#raidOv .chronicle h2:after{content:"✧";font-size:.62em;color:#cf984f;margin:0 12px;vertical-align:middle}
#raidOv .chronicle .exit{width:38px;height:38px;font-size:26px;border:1px solid #bc9a6180;color:#ffda9f;margin-left:12px}
#raidOv .chronicle .deck{display:grid;grid-template-columns:22% 1fr 22%;gap:1.4%;height:clamp(250px,54dvh,550px);align-items:center}
#raidOv .chronicle .portrait{position:relative;isolation:isolate;height:89%;overflow:hidden;box-shadow:0 12px 24px #0008;transition:filter .3s,transform .3s;border:1px solid #9d825c;filter:brightness(.82) saturate(.75)}
#raidOv .chronicle .portrait:hover{filter:none;transform:translateY(-3px)}
#raidOv .portrait .painting{position:absolute;inset:0;z-index:-2;background:url("game-src/brewmaster/sylvara.png") center/cover;transition:transform 1s}
#raidOv .portrait .painting i{display:block;position:absolute;inset:0;background:url("game-src/brewmaster/raid-rivals.png") center/cover}
#raidOv .portrait .painting.half{overflow:hidden;background:none}
#raidOv .portrait .painting.half i{width:200%;background-size:cover;background-position:center 18%}
#raidOv .portrait .painting.right i{left:-100%}
#raidOv .portrait:hover .painting{transform:scale(1.035)}
#raidOv .chronicle .portrait:after{content:"";position:absolute;inset:6px;border:1px solid #ffdf963f;pointer-events:none}
#raidOv .chronicle .portrait:before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(#090a14ad,transparent 26%,transparent 48%,#080b17e8 91%,#0c0c18),linear-gradient(90deg,#08091d62,transparent 28%,transparent 72%,#08091d62)}
#raidOv .chronicle .chosen{height:100%;border:1px solid #ffe8a2;box-shadow:0 0 0 3px #bf824640,0 0 36px var(--glow);filter:none;animation:sylReveal .42s ease-out}
#raidOv .chronicle .chosen:after{border-color:#ffdd966b}
@keyframes sylReveal{from{filter:brightness(1.55);opacity:.55}to{filter:brightness(1);opacity:1}}
#raidOv .chronicle .rank{position:absolute;top:10px;left:50%;transform:translateX(-50%);font:600 11px system-ui;letter-spacing:.22em;background:#0e101fd9;color:#ffe3a0;border:1px solid #b99760;padding:6px 14px;white-space:nowrap}
#raidOv .chronicle .caption{position:absolute;bottom:6%;left:0;width:100%;text-align:center;display:grid;gap:4px;text-shadow:0 2px 8px #000}
#raidOv .caption strong{font:500 clamp(17px,1.85vw,26px) Georgia;color:#fff3d8}
#raidOv .chosen .caption strong{font-size:clamp(32px,4.2vw,64px);line-height:1.05}
#raidOv .caption small,#raidOv .verdict small{font:700 10px/1.35 system-ui;text-transform:uppercase;letter-spacing:.2em;color:var(--gold)}
#raidOv .caption em{letter-spacing:4px;color:#ffc77f;font-style:normal}
#raidOv .caption span{font-size:clamp(13px,1.45vw,20px);font-style:italic;color:#f3d3a0}
#raidOv .verdict{display:grid;grid-template-columns:1fr 1.25fr auto;align-items:center;gap:14px;padding:19px 0 13px}
#raidOv .verdict section{display:grid;gap:5px;color:#e7e0db;font:500 13px/1.38 system-ui}
#raidOv .verdict section+section{border-left:1px solid #c39c5e66;padding-left:18px}
#raidOv .chronicle .accept{background:linear-gradient(#ffedb7,#cd893d);color:#35200e;font:bold 18px Georgia;letter-spacing:.025em;min-width:184px;padding:14px 18px;border:1px solid #fff1bf;outline:1px solid #97602e;outline-offset:3px;box-shadow:0 0 20px #fbc66440}
#raidOv .chronicle .accept:disabled{cursor:default;filter:grayscale(.9);opacity:.72}
#raidOv .chronicle footer{display:flex;align-items:center;justify-content:space-between;color:#e0c8a4;border-top:1px solid #8b714964;padding-top:10px}
#raidOv .chronicle footer button{padding:4px 9px}
#raidOv .chronicle .navKey{font-size:21px;line-height:1}
#raidOv .chronicle button:hover:not(:disabled){color:white;text-shadow:0 0 8px #d48829}
@media(max-width:760px),(max-height:530px){
 #raidOv .chronicle{padding:0 9px 8px}
 #raidOv .chronicle header{height:49px}
 #raidOv .chronicle .guild{font-size:10px}
 #raidOv .chronicle .guild svg,#raidOv .chronicle .guild span{display:none}
 #raidOv .chronicle .deck{height:clamp(148px,48dvh,360px);grid-template-columns:20% 1fr 20%;gap:2%}
 #raidOv .chronicle .rank{font-size:9px;letter-spacing:.04em;padding:3px 5px}
 #raidOv .chronicle .caption{gap:0}
 #raidOv .chronicle .caption strong{font-size:13px}
 #raidOv .chronicle .chosen strong{font-size:25px}
 #raidOv .portrait:not(.chosen) .caption small,#raidOv .portrait:not(.chosen) .caption em{display:none}
 #raidOv .verdict{gap:7px;padding:10px 3px}
 #raidOv .verdict section{font-size:11px;gap:2px}
 #raidOv .chronicle .accept{min-width:120px;padding:10px;font-size:14px}
 #raidOv .chronicle footer{padding-top:3px;font-size:12px}
}
@media(max-width:550px){
 #raidOv .chronicle .deck{grid-template-columns:14% 1fr 14%}
 #raidOv .chronicle .portrait:not(.chosen) .caption{writing-mode:vertical-rl;display:flex;align-items:center;bottom:10px}
 #raidOv .verdict{grid-template-columns:1fr 1fr}
 #raidOv .chronicle .accept{grid-column:1/-1;margin:7px 3px}
 #raidOv .chronicle .guild:first-child{display:none}
 #raidOv .chronicle h2:after,#raidOv .chronicle h2:before{margin:0 4px}
 #raidOv .chronicle .rank{font-size:8px;padding:3px}
 #raidOv .chronicle footer{font-size:11px}
}
@media(prefers-reduced-motion:reduce){#raidOv .chronicle *{animation:none!important;transition:none!important}}`;
  document.head.appendChild(css);
  let ov=null,prev=null;
  function close(){if(!ov)return;ov.classList.remove('on');if(overlay==='raid')overlay=prev||null;try{updateActButton&&updateActButton();}catch(e){}}
  function open(){if(!running)return;if(overlay&&overlay!=='raid')return;if(!ov){ov=document.createElement('div');ov.id='raidOv';ov.innerHTML='<div class="rc"></div>';ov.addEventListener('pointerdown',e=>{if(e.target===ov)close();});document.body.appendChild(ov);}
    const L=lv(),live=typeof API.enter==='function'&&(!API.live||API.live());
    let selected=0;
    const titles=['The Silk Empress','Sovereign of Thorns','The Cinder Tyrant'];
    const palette=['#a160de80','#42ddae75','#ff632e80'];
    const crest='<svg viewBox="0 0 42 50" fill="none" stroke="currentColor"><path d="M21 2L39 10V27Q37 39 21 48Q5 39 3 27V10ZM21 6L35 13V26Q33 36 21 43Q9 36 7 26V13Z"/><path d="M21 10L27 21L21 33L15 21ZM12 18L21 37L30 18M10 25L21 39L32 25" stroke-width="1.6"/></svg>';
    function display(idx){
      selected=(idx+3)%3;
      const r=R.ROWS[selected],c=API.canEnter(r.id),enabled=live&&c.ok;
      const portraits=[(selected+2)%3,selected,(selected+1)%3].map(i=>{
       const item=R.ROWS[i],active=i===selected;
       return `<button class="portrait ${active?'chosen':''}" style="--glow:${palette[i]}" data-select="${i}" aria-pressed="${active}" aria-label="${item.boss}"><span class="painting ${i?'half':''} ${i===2?'right':''}">${i?'<i></i>':''}</span>
       <span class="rank">LV ${item.lv}</span><span class="caption"><small>${item.n}</small><em>${'◆'.repeat(i+3)}</em><strong>${item.boss}</strong>${active?'<span>'+titles[i]+'</span>':''}</span></button>`
      }).join('');
      ov.firstChild.innerHTML=`<div class="chronicle" role="dialog" aria-label="Raid Chronicle">
       <header><div class="guild">${crest}<span>ADVENTURER<br>GUILD</span></div><h2>Raid Chronicle</h2><div class="guild">KIP · LV ${L}<button class="exit" data-x="close" aria-label="Close">×</button></div></header>
       <div class="deck">${portraits}</div>
       <div class="verdict" aria-live="polite"><section><small>Entry requirements</small>Lv. ${r.lv} · Defeat ${r.pre||r.boss}<br>${r.map} ${killed(r.sp)?'✓':''}</section>
       <section><small>${selected?'Sealed encounter':'Raid rewards · 4 phases'}</small>${selected?'The guild has not opened this raid.':'Moon silk · Raid tokens · Coins<br>Signature weapon 5% · Card 3%'}</section>
       <button class="accept" data-r="${r.id}" ${enabled?'':'disabled'}>${enabled?'Form party  ›':!live||selected?'Coming soon':'Locked'}</button></div>
       <footer><button data-x="old">‹ Quest board</button><span class="purse">${purse()}</span><div><button class="navKey" data-step="-1" aria-label="Previous">‹</button> 0${selected+1} / 03 <button class="navKey" data-step="1" aria-label="Next">›</button></div></footer></div>`;
      ov.querySelectorAll('[data-select]').forEach(btn=>btn.onclick=()=>{const i=+btn.dataset.select;if(i===selected)ov.querySelector('.accept').click();else display(i)});
      ov.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>display(selected+Number(btn.dataset.step)));
      ov.querySelector('[data-x=close]').onclick=close;
      ov.querySelector('[data-x=old]').onclick=()=>{close();R.oldBoard?.()};
      ov.querySelector('[data-r]').onclick=()=>{if(!enabled||!API.canEnter(r.id).ok)return;if(API.allies)team(r.id);else{close();API.enter(r.id)}};
    }
    display(0);
    try{__RAIDLOOT.refresh().then(()=>{const p=ov&&ov.querySelector('.purse');if(p)p.innerHTML=purse();});}catch(e){}







    prev=overlay;overlay='raid';ov.classList.add('on');}
  /* Team picker (Paul, 21 Dec 2026: 'ในหน้าต่าง raid มีให้เลือกเพื่อน ก่อนเริ่มกด start the challenge'): up to 2 NPC friends from the job quests
     (locked until their quest is done; GM / Look Lab see all), practice switch (phases 1-2, no reward), then Start the challenge. */
  function team(id){const r=R.ROWS.find(x=>x.id===id);if(!r||!ov)return;const AL=API.allies();
    if(!document.getElementById('sylStyle')){
     const style=document.createElement('style');style.id='sylStyle';
     style.textContent=`#raidOv .rc:has(.sylArt){width:min(880px,95vw);background:#121d2b;border:2px solid #d5b273;color:#ffe4b6;display:grid;grid-template-columns:45% 55%;padding:0;box-shadow:0 15px 60px #07101aab}
     #raidOv .sylArt{background:linear-gradient(#0e182650,transparent 42%,#101528 98%),url("game-src/brewmaster/sylvara.png") center/cover;display:flex;flex-direction:column;align-items:center;padding:23px 0;min-height:310px}
     #raidOv .sylArt small{letter-spacing:3px;text-shadow:0 1px 5px black}
     #raidOv .sylArt strong{margin-top:auto;font:600 44px Georgia;color:#fff3cc}
     #raidOv .sylBody{padding:20px;background:linear-gradient(150deg,#28334c,#12252f)}
     #raidOv .sylBody .rr{background:#192737;color:#ffebc2;border:1px solid #635975;padding:9px}
     #raidOv .sylBody .tp.on{background:#16454a;border-color:#83dac0}
     #raidOv .sylBody :is(.sub,i,details,.pr){color:#e2d8d6;font-size:13px}
     #raidOv .sylBody summary{color:#ffd580;cursor:pointer;padding:7px 0}
     #raidOv .sylMode{display:flex;gap:6px;margin-bottom:12px}
     #raidOv .sylMode button{flex:1;background:#192033;color:#dacbbd;border:1px solid #846c63}
     #raidOv .sylMode [aria-pressed=true]{background:#efd293;color:#31223a}
     @media(max-width:640px){#raidOv .rc:has(.sylArt){display:block}#raidOv .sylArt{min-height:175px;padding:8px}#raidOv .sylBody{padding:12px}}`;
     document.head.append(style)
    }
    let pick=(API.lastTeam&&API.lastTeam())||['mudge','coral'];/* default: the tank and the healer (a team without Coral has no healing) */pick=pick.filter(x=>AL.some(a=>a.id===x&&!a.lock)).slice(0,2);let prac=false,mode='Normal';
    const draw=()=>{const n=pick.length;
      let h='<div class="sylArt"><small>RAID CHRONICLE &nbsp; / &nbsp; 01</small><strong>Sylvara</strong><span>The Silk Empress &nbsp; · &nbsp; Lv.30</span></div><div class="sylBody"><div class="sylMode">'+['Normal','Hard','Mythic'].map(m=>'<button data-mode="'+m+'" aria-pressed="'+(m===mode)+'">'+m+'</button>').join('')+'</div><div class="sub">Silk Arena · '+(n?'Kip + '+n+' friends':'Solo')+' · '+Math.round(6750*(1+.6*n)*({Normal:1,Hard:1.26,Mythic:1.5})[mode])+' HP</div>';
      AL.forEach(a=>{const on=pick.includes(a.id);h+='<div class="rr tp'+(on?' on':'')+(a.lock?' lk':'')+'" data-a="'+a.id+'"><div class="ri">'+a.icon+'</div><div class="rm"><b>'+a.name+' · '+a.role+'</b><i>'+(a.lock?'🔒 '+a.lock:a.desc)+'</i></div><div class="ck">'+(a.lock?'🔒':on?'✓':'+')+'</div></div>';});
      h+='<details><summary>Field guide &amp; rewards</summary>Evade red lines. Stand close to cut a cocoon or revive a friend. At 40% cut web anchors. At 15% break the crown before the pulse.<br>Moon silk + tokens + coins · Job weapon 5% · Card 3%. Harder modes give more tokens and coins. 3 rewarded wins a day.</details><label class="pr"><input type="checkbox" '+(prac?'checked':'')+'> Practice: phases 1-2 only, learn the marks, no reward</label>';
      h+='<div class="foot"><button class="ghost" data-x="back">‹ Back</button><button data-x="go">⚔️ Start the challenge</button></div>';
      h+='</div>';
      ov.firstChild.innerHTML=h;
      ov.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;draw()});
      ov.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>{const a=AL.find(x=>x.id===el.dataset.a);if(!a||a.lock){if(a)toast&&toast('🔒 '+a.lock);return;}const i=pick.indexOf(a.id);if(i>=0)pick.splice(i,1);else{if(pick.length>=2)pick.shift();pick.push(a.id);}draw();});
      ov.querySelector('.pr input').onchange=e=>{prac=e.target.checked;};
      ov.querySelector('[data-x=back]').onclick=()=>{close();open();};
      ov.querySelector('[data-x=go]').onclick=()=>{close();try{API.enter(id,{mode,allies:pick.slice(),practice:prac});}catch(e){console.warn(e);}};};
    draw();}
  R.team=team;
  addEventListener('keydown',e=>{if(e.key==='Escape'&&ov&&ov.classList.contains('on'))close();},true);
  R.open=open;R.close=close;API.open=open;
  /* the board tap: Raid Boss window while on, the old board otherwise */
  const hook=()=>{let F=null;try{F=FERN;}catch(e){}if(!F||!F.board)return false;if(F.board.__raid)return true;R.oldBoard=FERN.board;const f=function(){try{if(brewAllowed()&&BW01.stage()>=3&&BW01.stage()<9)return BW01.log();}catch(e){}if(R.on())return open();return R.oldBoard();};f.__raid=1;FERN.board=f;return true;};
  if(!hook()){const t=setInterval(()=>{if(hook())clearInterval(t);},800);}
  /* red '!!' over each adventure board while Kip is close */
  let tex=null;const marks=[];
  function mk(){if(!tex){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#fffaf0';x.strokeStyle='#7a2418';x.lineWidth=8;x.beginPath();x.arc(64,64,54,0,6.283);x.fill();x.stroke();
      x.fillStyle='#e0301e';x.font='900 84px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('!!',64,70);tex=new THREE.CanvasTexture(c);}
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthTest:false,transparent:true}));s.scale.set(1.1,1.1,1);s.renderOrder=20;s.__pxSkip=1;s.visible=false;scene.add(s);return s;}
  let bt=[],bT=0;
  function tick(){try{if(!running||!R.on()){marks.forEach(m=>m.visible=false);return;}const z=zoneOf(player.x);if(z!=='fern'&&z!=='fernpub'){marks.forEach(m=>m.visible=false);return;}
    const now=performance.now();if(now-bT>1500){bT=now;bt=buildTargets().filter(t=>/Adventure board/.test(t.label||''));}
    bt.forEach((t,i)=>{const m=marks[i]||(marks[i]=mk());const d=Math.hypot(player.x-t.x,player.z-t.z);m.visible=d<3.5&&!overlay;if(m.visible){let y=0;try{y=groundY(t.x,t.z);}catch(e){}m.position.set(t.x,y+3.2+Math.sin(now/260)*.08,t.z-1.1);}});
    for(let i=bt.length;i<marks.length;i++)marks[i].visible=false;}catch(e){}}
  setInterval(tick,120);
  return R;})();
window.__RAIDB=RAIDB;
