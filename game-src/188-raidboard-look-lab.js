// ---------- Raid Boss board (Paul, 20 Dec 2026: 'ให้ขึ้น !! สีแดงตอนเดินถึง adventure board กดแล้วเปิดหน้าต่าง raid boss (เตรียมระบบรอ)') ----------
// Look Lab ?raidboard (remembered qc-raidboard, ?noraidboard clears) and GM accounts; RAIDB_LIVE=false until Paul says 'ขึ้นเกมได้'.
// Fern Falls' adventure boards (outside the pub and inside fernpub) get a red '!!' while Kip stands within 3.5 units, and tapping a board
// opens the Raid Boss window: three raids from the design doc (claude/quokka-cafe-raid-dungeon.md, WO-9) with the level needed, whether
// Kip has beaten that boss in the open, and rewarded runs left today (3 a real day). Nothing can be entered yet: each row says 'Coming soon'
// until WO-9 sets window.__RAID.enter(id) (and canEnter), then the button goes live by itself. '📜 Quest board' keeps the old board.
var RAIDB_LIVE=true;
const RAIDB=(()=>{const q=location.search+location.hash;let dev=false;try{if(/[?&#]noraidboard\b/.test(q))localStorage.removeItem('qc-raidboard');else if(/[?&#]raidboard\b/.test(q))localStorage.setItem('qc-raidboard','1');dev=localStorage.getItem('qc-raidboard')==='1';}catch(e){}
  const R={dev,ROWS:[
    {id:'silkarena',n:'Silk Arena',boss:'Queen Weaver',sp:'weaver_spider',lv:30,ic:'🕸️',map:'Valley Bridge'},
    {id:'thornplains',n:'Thorn Plains',boss:'Thorny-Strider',sp:'thorny_strider',lv:38,ic:'🌵',map:'Wildflower Plains'},
    {id:'crucible',n:'Crucible',boss:'Goanna-Fiend',sp:'goanna_fiend',lv:46,ic:'🔥',map:'Old Diggings'}],RUNS:3};
  R.on=()=>{try{return RAIDB_LIVE||R.dev||isGM();}catch(e){return RAIDB_LIVE||R.dev;}};
  const lv=()=>{try{return +(S.fernRun&&S.fernRun.lv)||1;}catch(e){return 1;}};
  const killed=sp=>{try{const bk=(window.__CARDS&&__CARDS.me&&__CARDS.me.boss_kills)||{};const a=(S.advs&&S.advs.bk)||{};return (+bk[sp]||0)>0||!!a[sp];}catch(e){return false;}};
  const runsLeft=()=>{try{const d=S.raidRuns||{};return d.d===RDAY()?Math.max(0,R.RUNS-(d.n||0)):R.RUNS;}catch(e){return R.RUNS;}};
  /* WO-9 hooks: window.__RAID.enter(id) starts a raid; window.__RAID.canEnter(id) -> {ok,why}. Until enter exists every row is 'Coming soon'. */
  const API=window.__RAID=window.__RAID||{};API.ROWS=R.ROWS;API.runsLeft=runsLeft;API.killed=killed;
  API.canEnter=API.canEnter||(id=>{const r=R.ROWS.find(x=>x.id===id);if(!r)return{ok:false,why:'Unknown raid'};let gm=false;try{gm=isGM();}catch(e){}
    if(gm)return{ok:true};if(lv()<r.lv)return{ok:false,why:'Reach Lv '+r.lv+' first'};if(!killed(r.sp))return{ok:false,why:'Beat '+r.boss+' in '+r.map+' first'};if(runsLeft()<=0)return{ok:false,why:'No rewarded runs left today'};return{ok:true};});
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
  document.head.appendChild(css);
  let ov=null,prev=null;
  function close(){if(!ov)return;ov.classList.remove('on');if(overlay==='raid')overlay=prev||null;try{updateActButton&&updateActButton();}catch(e){}}
  function open(){if(!running)return;if(overlay&&overlay!=='raid')return;if(!ov){ov=document.createElement('div');ov.id='raidOv';ov.innerHTML='<div class="rc"></div>';ov.addEventListener('pointerdown',e=>{if(e.target===ov)close();});document.body.appendChild(ov);}
    const L=lv(),left=runsLeft(),live=typeof API.enter==='function'&&(!API.live||API.live());
    let h='<h3>⚔️ Raid Boss</h3><div class="sub">Team up and take on a great boss in its hardest form. Kip Lv '+L+' · rewarded runs today: '+left+'/'+R.RUNS+'</div>';
    R.ROWS.forEach(r=>{const k=killed(r.sp),c=API.canEnter(r.id);
      h+='<div class="rr"><div class="ri">'+r.ic+'</div><div class="rm"><b>'+r.n+' · '+r.boss+'</b><i class="'+(L>=r.lv?'ok':'no')+'">'+(L>=r.lv?'✓':'✗')+' Lv '+r.lv+' needed</i><i class="'+(k?'ok':'no')+'">'+(k?'✓ ':'✗ ')+'Beat '+r.boss+' in '+r.map+'</i></div>'+
        '<button data-r="'+r.id+'"'+(live&&c.ok?'':' disabled')+'>'+(live&&c.why!=='Coming soon'?(c.ok?'Enter':'Locked'):'Coming soon')+'</button></div>';});
    h+='<div class="foot"><button class="ghost" data-x="old">📜 Quest board</button><button class="ghost" data-x="close">Close</button></div>';
    ov.firstChild.innerHTML=h;
    ov.querySelectorAll('button[data-r]').forEach(b=>b.onclick=()=>{const id=b.dataset.r,c=API.canEnter(id);if(!c.ok){toast&&toast('🔒 '+c.why);return;}if(API.allies)team(id);else{close();try{API.enter(id);}catch(e){console.warn(e);}}});
    ov.querySelector('[data-x=close]').onclick=close;ov.querySelector('[data-x=old]').onclick=()=>{close();try{R.oldBoard&&R.oldBoard();}catch(e){}};
    prev=overlay;overlay='raid';ov.classList.add('on');}
  /* Team picker (Paul, 21 Dec 2026: 'ในหน้าต่าง raid มีให้เลือกเพื่อน ก่อนเริ่มกด start the challenge'): up to 2 NPC friends from the job quests
     (locked until their quest is done; GM / Look Lab see all), practice switch (phases 1-2, no reward), then Start the challenge. */
  function team(id){const r=R.ROWS.find(x=>x.id===id);if(!r||!ov)return;const AL=API.allies();
    let pick=(API.lastTeam&&API.lastTeam())||['mudge','coral'];/* default: the tank and the healer (a team without Coral has no healing) */pick=pick.filter(x=>AL.some(a=>a.id===x&&!a.lock)).slice(0,2);let prac=false;
    const draw=()=>{const n=pick.length;let h='<h3>'+r.ic+' '+r.n+' · '+r.boss+'</h3><div class="sub">Pick up to 2 friends for Kip’s team. Boss HP grows with the team (x'+(1+.6*n).toFixed(1)+' now). Every attack shows a red mark on the ground first: step out of it.</div>';
      AL.forEach(a=>{const on=pick.includes(a.id);h+='<div class="rr tp'+(on?' on':'')+(a.lock?' lk':'')+'" data-a="'+a.id+'"><div class="ri">'+a.icon+'</div><div class="rm"><b>'+a.name+' · '+a.role+'</b><i>'+(a.lock?'🔒 '+a.lock:a.desc)+'</i></div><div class="ck">'+(a.lock?'🔒':on?'✓':'+')+'</div></div>';});
      h+='<label class="pr"><input type="checkbox" '+(prac?'checked':'')+'> Practice: phases 1-2 only, learn the marks, no reward</label>';
      h+='<div class="foot"><button class="ghost" data-x="back">‹ Back</button><button data-x="go"'+(n?'':' disabled')+'>⚔️ Start the challenge</button></div>';
      ov.firstChild.innerHTML=h;
      ov.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>{const a=AL.find(x=>x.id===el.dataset.a);if(!a||a.lock){if(a)toast&&toast('🔒 '+a.lock);return;}const i=pick.indexOf(a.id);if(i>=0)pick.splice(i,1);else{if(pick.length>=2)pick.shift();pick.push(a.id);}draw();});
      ov.querySelector('.pr input').onchange=e=>{prac=e.target.checked;};
      ov.querySelector('[data-x=back]').onclick=()=>{close();open();};
      ov.querySelector('[data-x=go]').onclick=()=>{if(!pick.length)return;close();try{API.enter(id,{allies:pick.slice(),practice:prac});}catch(e){console.warn(e);}};};
    draw();}
  R.team=team;
  addEventListener('keydown',e=>{if(e.key==='Escape'&&ov&&ov.classList.contains('on'))close();},true);
  R.open=open;R.close=close;API.open=open;
  /* the board tap: Raid Boss window while on, the old board otherwise */
  const hook=()=>{let F=null;try{F=FERN;}catch(e){}if(!F||!F.board)return false;if(F.board.__raid)return true;R.oldBoard=FERN.board;const f=function(){if(R.on())return open();return R.oldBoard();};f.__raid=1;FERN.board=f;return true;};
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
