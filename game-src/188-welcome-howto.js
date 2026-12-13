// ---------- How to play card for new players (Paul, 13 Dec 2026: 'เปิดเกมมาสำหรับคนเล่นใหม่ มีคำอธิบายบอกไว้ว่า ให้เล่นตาม main quest และสำรวจโลกเพื่อรับ side quest และเปิด map และเนื้อเรื่องใหม่เพิ่มเติม') ----------
// Once per save (S.welcomeCard), on a new game: after the radio tip (part 188-theme-intro wraps openQuest outside this one) and before
// the main quest card. Same cream card look as the radio tip. ?nowelcome = off. QA: __WELCOME.show(cb).
(()=>{if(/[?&#]nowelcome\b/.test(location.search+location.hash))return;
  const css=document.createElement('style');css.textContent=`#wlcOv{position:fixed;inset:0;z-index:95;display:grid;place-items:center;background:rgba(20,16,12,.35);font-family:Fredoka,Mitr,system-ui,sans-serif}
#wlcOv[hidden]{display:none}
#wlcOv .c{width:min(400px,calc(100vw - 32px));max-height:calc(100dvh - 24px);overflow:auto;background:linear-gradient(#fdf7ea,#f4e6c8);border:3px solid #b07a45;border-radius:18px;box-shadow:inset 0 0 0 2px #fffaf0,0 4px 0 #7a4a22,0 10px 24px rgba(0,0,0,.3);padding:16px 18px 14px;color:#3d2717}
#wlcOv h3{margin:4px 0 8px;font-size:20px;text-align:center}#wlcOv .ic{font-size:38px;line-height:1;text-align:center}
#wlcOv .r{display:flex;gap:10px;align-items:flex-start;margin:8px 0;font-size:14px;line-height:1.45}#wlcOv .r b{color:#7a3e12}#wlcOv .r .e{font-size:22px;line-height:1.2;flex:0 0 28px;text-align:center}
#wlcOv button{width:100%;margin-top:10px;font:inherit;font-weight:700;font-size:16px;border:0;border-radius:12px;padding:11px 8px;cursor:pointer;background:linear-gradient(#ffd96a,#f6b93a);color:#4a2e1a;box-shadow:0 3px 0 #c8801a}`;
  document.head.appendChild(css);
  const ov=document.createElement('div');ov.id='wlcOv';ov.hidden=true;
  ov.innerHTML='<div class="c" role="dialog" aria-label="How to play"><div class="ic">🧭</div><h3>How to play</h3>'+
    '<div class="r"><span class="e">⭐</span><span><b>Follow the main quest.</b> The quest card at the top shows your next goal. Tap <b>🧭 Take me there</b> any time to find the way.</span></div>'+
    '<div class="r"><span class="e">🗺️</span><span><b>Explore the island and beyond.</b> Folk you meet give you side quests: chat with everyone you see.</span></div>'+
    '<div class="r"><span class="e">🔓</span><span><b>Open new places and new chapters.</b> The main story unlocks new maps and new parts of Kip’s story as you go.</span></div>'+
    '<div class="r"><span class="e">📖</span><span>Quests, Map and the Guide are in the book button at the top right.</span></div>'+
    '<button type="button" class="go">Let’s start! ›</button></div>';
  document.body.appendChild(ov);
  let cbNext=null;
  function show(cb){cbNext=cb||null;ov.hidden=false;const prev=overlay;overlay='wlc';ov.__prev=prev;}
  function close(){if(ov.hidden)return;ov.hidden=true;if(overlay==='wlc')overlay=null;try{S.welcomeCard=1;save();}catch(e){}const f=cbNext;cbNext=null;if(f)setTimeout(f,120);}
  ov.querySelector('.go').onclick=close;ov.onclick=e=>{if(e.target===ov)close();};
  addEventListener('keydown',e=>{if(!ov.hidden&&(e.key==='Enter'||e.key==='Escape'||e.key===' ')){e.preventDefault();close();}});
  const _oq=openQuest;openQuest=function(id,isNew){if(id==='main'&&isNew&&S&&!S.welcomeCard){const a=arguments,t=this;show(()=>_oq.apply(t,a));return;}return _oq.apply(this,arguments);};
  window.__WELCOME={show,close};
})();
