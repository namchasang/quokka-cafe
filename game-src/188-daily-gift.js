/* ---------- Daily gift (Paul, 14 Dec 2026: 'เพิ่มระบบ login daily reward แจกของทุกวันและมีของพิเศษเมื่อครบเดือน') ----------
   A gift calendar of 28 days (one gift month). Each real day (device date, RDAY) the player opens the game, the next square can be
   claimed; days missed are never lost (the calendar just waits), so a gift month is 28 days played. Days 7/14/21 give a Deco Kit piece,
   day 28 gives the month's special piece (never sold: Golden quokka statue, Shell fountain, Ship's bell post, in turn) + 500 coins.
   Shows itself once a day when the game is calm (no panel, no dialog, past the new-game cards); also '🎁 Daily gift' in the Shops menu.
   Saved in S.dg {n days claimed this month, last RDAY claimed, m months finished}. Look Lab ?daily (remembered qc-daily, ?nodaily clears),
   DAILY_LIVE. window.__DAILY: show(), claim(), qaNextDay() (moves last back a day), state(). */
const DAILY_LIVE=false;
(()=>{const Q=location.search+location.hash;
  try{if(/[?&#]nodaily\b/.test(Q))localStorage.removeItem('qc-daily');else if(/[?&#]daily\b/.test(Q))localStorage.setItem('qc-daily','1');}catch(e){}
  let lab=false;try{lab=localStorage.getItem('qc-daily')==='1';}catch(e){}
  const D={on:DAILY_LIVE||lab,lab};window.__DAILY=D;if(!D.on)return;
  const SPECIAL=['mquokka','mshell','mbell'],WEEK=[['lantern','palm','surf'],['flowers','hammock','picnic'],['lights','bean','pergola']];
  /* the 28 squares: k coins|wood|brick|stock|deco|special */
  const T=[['coins',100],['wood',4],['stock',10],['coins',150],['brick',5],['wood',6],['deco',0],
           ['coins',120],['stock',12],['wood',6],['coins',180],['brick',6],['coins',150],['deco',1],
           ['coins',150],['wood',8],['stock',14],['coins',200],['brick',8],['coins',180],['deco',2],
           ['coins',200],['wood',8],['stock',16],['coins',250],['brick',10],['coins',300],['special',500]];
  const G=()=>{S.dg=S.dg||{n:0,last:-1,m:0};return S.dg;};
  const kinds=()=>{try{return DECOKIT.KINDS;}catch(e){return{};}};
  const brickOn=()=>{try{return localStorage.getItem('qc-brick-on')==='1';}catch(e){return false;}};
  const pieceOf=(r,m)=>r[0]==='deco'?WEEK[m%WEEK.length][r[1]]:r[0]==='special'?SPECIAL[m%SPECIAL.length]:null;
  function look(r,m){const k=r[0],n=r[1];
    if(k==='coins')return{ic:'🪙',t:n+''};if(k==='wood')return{ic:'🪵',t:'×'+n};if(k==='stock')return{ic:'☕',t:'×'+n};
    if(k==='brick')return brickOn()?{ic:'🧱',t:'×'+n}:{ic:'🪙',t:(n*20)+''};
    const p=pieceOf(r,m),K=kinds()[p]||{};return{ic:K.ic||'🎁',t:k==='special'?'★':'',name:K.n||p};}
  function give(r,m){const k=r[0],n=r[1];let msg='';
    if(k==='coins'||(k==='brick'&&!brickOn())){const c=k==='coins'?n:n*20;S.coins+=c;msg='+'+c+' coins';}
    else if(k==='wood'){let w=0;try{w=Math.max(0,+localStorage.getItem('qc-wood')||0);}catch(e){w=S.wood||0;}w+=n;try{localStorage.setItem('qc-wood',String(w));}catch(e){}S.wood=w;msg='+'+n+' wood';}
    else if(k==='brick'){try{__BRICKQ.addBricks(n);}catch(e){}msg='+'+n+' bricks';}
    else if(k==='stock'){S.stock=S.stock||{};['beans','milk'].forEach(s=>S.stock[s]=(S.stock[s]||0)+n);S.stock.mango=(S.stock.mango||0)+(n>>1);msg='Café stock: +'+n+' beans, +'+n+' milk';}
    else{const p=pieceOf(r,m);S.cafeOwn=S.cafeOwn||{};S.cafeOwn[p]=1;S.cafeInv=S.cafeInv||{};S.cafeInv[p]=(S.cafeInv[p]||0)+1;
      const K=kinds()[p]||{};msg=(K.n||p)+' is in your café storage';if(k==='special'){S.coins+=n;msg+=' · +'+n+' coins';}}
    return msg;}
  const canClaim=()=>{try{return G().last!==RDAY();}catch(e){return false;}};
  /* ---------- the card ---------- */
  const css=document.createElement('style');css.textContent=`#dgOv{position:fixed;inset:0;z-index:95;display:grid;place-items:center;background:rgba(20,16,12,.4);font-family:Fredoka,Mitr,system-ui,sans-serif}
#dgOv[hidden]{display:none}
#dgOv .c{width:min(420px,calc(100vw - 24px));max-height:calc(100dvh - 20px);overflow:auto;scrollbar-width:none;background:linear-gradient(#fdf7ea,#f4e6c8);border:3px solid #b07a45;border-radius:18px;box-shadow:inset 0 0 0 2px #fffaf0,0 4px 0 #7a4a22,0 10px 24px rgba(0,0,0,.3);padding:12px 14px;color:#3d2717;box-sizing:border-box}
#dgOv .c::-webkit-scrollbar{display:none}
#dgOv h3{margin:0;font-size:20px;text-align:center}#dgOv .sub{text-align:center;font-size:13px;color:#7a5a3e;margin:2px 0 8px}
#dgOv .bar{height:8px;border-radius:6px;background:#e6d3b3;overflow:hidden;margin:0 2px 10px}#dgOv .bar i{display:block;height:100%;background:linear-gradient(90deg,#f6b93a,#e07a3a);border-radius:6px}
#dgOv .g{display:grid;grid-template-columns:repeat(7,1fr);gap:5px}
#dgOv .d{position:relative;aspect-ratio:1/1.12;border-radius:10px;background:#fffaf0;border:2px solid #e6d3b3;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:clamp(17px,5.4vw,24px);line-height:1}
#dgOv .d b{position:absolute;top:2px;left:4px;font-size:9px;color:#9a7a5e;font-weight:600}#dgOv .d small{font-size:10px;font-weight:700;color:#6a4a2e;margin-top:3px;min-height:10px}
#dgOv .d.wk{background:#fff1d6;border-color:#e8b86a}
#dgOv .d.sp{background:linear-gradient(#ffe9a6,#f6c84a);border-color:#c8901a;box-shadow:0 0 0 2px #fff6d0 inset}
#dgOv .d.got{opacity:.5}#dgOv .d.got::after{content:'✓';position:absolute;inset:0;display:grid;place-items:center;font-size:26px;color:#3f8a4a;font-weight:800;text-shadow:0 1px 0 #fff}
#dgOv .d.now{border-color:#e0702a;box-shadow:0 0 0 3px rgba(240,140,60,.45);animation:dgP 1.2s ease-in-out infinite}
@keyframes dgP{50%{transform:scale(1.07)}}
#dgOv .d.pop{animation:dgPop .6s ease-out}@keyframes dgPop{0%{transform:scale(1)}40%{transform:scale(1.35)}100%{transform:scale(1)}}
#dgOv .sp-n{margin:10px 0 2px;font-size:13px;text-align:center;color:#7a3e12}#dgOv .sp-n b{color:#a8640a}
#dgOv .msg{min-height:18px;text-align:center;font-size:14px;font-weight:600;color:#3f7a3a;margin-top:6px}
#dgOv button{width:100%;margin-top:8px;font:inherit;font-weight:700;font-size:16px;border:0;border-radius:12px;padding:11px 8px;cursor:pointer;background:linear-gradient(#ffd96a,#f6b93a);color:#4a2e1a;box-shadow:0 3px 0 #c8801a}
#dgOv button.x{background:#8a5a35;color:#fff4de;box-shadow:0 3px 0 #5a3a20;font-size:14px;padding:9px}
#dgOv button[disabled]{background:#e6d3b3;color:#8b6b52;box-shadow:none;cursor:default}`;
  document.head.appendChild(css);
  const ov=document.createElement('div');ov.id='dgOv';ov.hidden=true;document.body.appendChild(ov);
  let prevOv=null;
  function render(fresh){const g=G(),done=g.n>=28,m=done&&canClaim()?g.m+1:g.m,n=done&&canClaim()?0:g.n,now=canClaim()?n:-1;
    let h='<div class="c" role="dialog" aria-label="Daily gift"><h3>🎁 <span>Daily gift</span></h3><div class="sub"><span>Gift month</span> '+(m+1)+' · <span>day</span> '+Math.min(28,n+(now>=0?1:0))+'/28</div>'+
      '<div class="bar"><i style="width:'+(Math.min(28,n)/28*100)+'%"></i></div><div class="g">';
    T.forEach((r,i)=>{const L=look(r,m);const cl=['d',r[0]==='deco'?'wk':'',r[0]==='special'?'sp':'',i<n?'got':'',i===now?'now':'',(fresh&&i===n-1)?'pop':''].join(' ');
      h+='<div class="'+cl+'" title="'+(L.name||'')+'"><b>'+(i+1)+'</b>'+L.ic+'<small>'+L.t+'</small></div>';});
    const sp=look(T[27],m);
    h+='</div><div class="sp-n">🌟 <span>Day 28 special:</span> <b>'+sp.name+'</b> <span>+ 500 coins</span></div><div class="msg"></div>'+
      (now>=0?'<button type="button" class="go">Claim today’s gift</button>':'<button type="button" class="go" disabled>Come back tomorrow for the next gift</button>')+
      '<button type="button" class="x">Close</button><div class="sub" style="margin:8px 0 0">Missed a day? No worries: your next square waits for you.</div></div>';
    ov.innerHTML=h;
    const go=ov.querySelector('.go');if(go&&!go.disabled)go.onclick=()=>{const t=claim();render(true);ov.querySelector('.msg').textContent=t;};
    ov.querySelector('.x').onclick=close;}
  function show(){if(!ov.hidden)return;try{if(overlay&&overlay!=='dg')return false;}catch(e){}prevOv=null;ov.hidden=false;try{overlay='dg';}catch(e){}render(false);D.shownDay=RDAY();return true;}
  function close(){if(ov.hidden)return;ov.hidden=true;try{if(overlay==='dg')overlay=null;}catch(e){}}
  function claim(){if(!canClaim())return'';const g=G();if(g.n>=28){g.n=0;g.m=(g.m||0)+1;}const r=T[g.n];g.n++;g.last=RDAY();const t=give(r,g.m);
    try{save();}catch(e){}try{if(typeof sfx==='function')sfx('coin');}catch(e){}try{toast('🎁 '+t,2.6);}catch(e){}return t;}
  ov.addEventListener('click',e=>{if(e.target===ov)close();});
  addEventListener('keydown',e=>{if(ov.hidden)return;if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='Enter'){e.preventDefault();const b=ov.querySelector('.go');if(b&&!b.disabled)b.click();else close();}});
  /* once a day when the game is calm */
  let calm=0;
  setInterval(()=>{D.tk=(D.tk||0)+1;try{if(!running||VISIT||LIVE||transit){D.why='run';calm=0;return;}
    let dlg=false;try{dlg=dlgOpen();}catch(e){dlg=ui.dlg&&!ui.dlg.hidden;}
    const ready=S.welcomeCard||(S.day||1)>1||(S.servedTotal||0)>0;
    if(overlay||dlg||!ready||document.body.classList.contains('photo')){D.why=[overlay,dlg,ready].join('|');calm=0;return;}
    D.why='calm'+calm;calm++;if(calm>=3&&canClaim()&&D.shownDay!==RDAY())show();}catch(e){D.why='err '+e.message;}},1000);
  /* the Shops menu gets a Daily gift row */
  setInterval(()=>{const c=document.querySelector('#garShop .c');if(!c||c.querySelector('[data-dg]'))return;const b=document.createElement('button');b.dataset.dg='1';
    b.innerHTML='🎁<span>Daily gift<i>A gift every day you play</i></span>';b.addEventListener('click',e=>{e.stopPropagation();document.getElementById('garShop').hidden=true;try{overlay=null;}catch(er){}setTimeout(show,60);});
    c.insertBefore(b,c.children[1]);},800);
  /* Café HQ's 'Decorate your café' box gets one too (the ring menu's Shop now opens the Garage straight away) */
  setInterval(()=>{const box=document.getElementById('cfDeco');if(!box||box.querySelector('.dgHq'))return;const b=document.createElement('button');b.className='dgHq';b.textContent='🎁 Daily gift';
    b.onclick=()=>{try{closeOverlays();}catch(e){}setTimeout(()=>{try{if(overlay&&overlay!=='dg')overlay=null;}catch(e){}show();},120);};box.appendChild(b);},800);
  Object.assign(D,{show,close,claim,T,SPECIAL,state:()=>JSON.parse(JSON.stringify(G())),qaNextDay:()=>{const g=G();g.last=RDAY()-1;D.shownDay=-1;}});
})();
