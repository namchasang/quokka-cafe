// ---------- Feedback in the game (Paul, 20 Dec 2026: 'ทำช่องทางให้ feedback ในเกม'; ?nofeedback = off, window.__FEEDBACK) ----------
// '💬 Feedback' button in the ☰ Settings sheet opens a card: kind (bug / idea / battle / other), a message (5-1000 characters) and an
// optional tick to attach where Kip is (map, battle level, language, graphics, screen size, browser). It goes to Supabase through
// RPC qc_feedback_send (supabase/qc_feedback.sql, table qc_feedback, readable only in the dashboard); works signed in or not.
const FEEDBACK_LIVE=!/[?&#]nofeedback\b/.test(location.search+location.hash);
if(FEEDBACK_LIVE)(function(){
  const KINDS=[['bug','🐞 Bug'],['idea','💡 Idea'],['battle','⚔️ Battle'],['other','💬 Other']];
  const css=document.createElement('style');css.textContent='#fbOv{position:fixed;inset:0;z-index:72;display:none;align-items:center;justify-content:center;background:rgba(30,25,15,.4)}#fbOv.on{display:flex}#fbOv .c{width:min(420px,92vw);max-height:90vh;overflow:auto;background:#fdf6e7;border:4px solid #a8703f;border-radius:18px;padding:14px 16px;box-shadow:0 6px 0 #6e4220,0 12px 30px rgba(0,0,0,.35);color:#4a2f18;font:600 14px/1.4 Kanit,system-ui,sans-serif}#fbOv h3{margin:0 0 6px;font-size:19px}#fbOv p{margin:0 0 8px;font-weight:400;font-size:13px}#fbOv .k{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}#fbOv .k button,#fbOv .r button{border:2px solid #c99a62;background:#fffaf0;color:#4a2f18;border-radius:10px;padding:6px 10px;font:inherit;cursor:pointer}#fbOv .k button.on{background:#f2a35a;color:#fff;border-color:#b8641f}#fbOv textarea{width:100%;box-sizing:border-box;min-height:110px;border:2px solid #c99a62;border-radius:10px;padding:8px;font:400 14px/1.4 Kanit,system-ui,sans-serif;background:#fff;color:#33210f;resize:vertical}#fbOv label{display:flex;gap:6px;align-items:center;font-weight:400;font-size:13px;margin:6px 0}#fbOv .r{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:8px}#fbOv .r .send{background:#5c9a4a;border-color:#3f7031;color:#fff}#fbOv .r .send:disabled{opacity:.5}#fbOv small{font-weight:400;color:#8a6a48}';
  document.head.appendChild(css);
  const ov=document.createElement('div');ov.id='fbOv';
  ov.innerHTML='<div class="c"><h3>💬 Send feedback</h3><p>Found a bug or have an idea? Tell us here. We read every message.</p><div class="k">'+KINDS.map(k=>'<button type="button" data-k="'+k[0]+'">'+k[1]+'</button>').join('')+
    '</div><textarea maxlength="1000" placeholder="What happened? What did you expect?"></textarea><label><input type="checkbox" checked> Attach where I am in the game (map, level, device)</label><div class="r"><small class="n">0 / 1000</small><span><button type="button" class="x">Close</button> <button type="button" class="send" disabled>Send</button></span></div></div>';
  document.body.appendChild(ov);
  const ta=ov.querySelector('textarea'),send=ov.querySelector('.send'),cnt=ov.querySelector('.n'),tick=ov.querySelector('input');
  let kind='bug',busy=false;
  const paint=()=>{ov.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',b.dataset.k===kind));const n=ta.value.trim().length;cnt.textContent=n+' / 1000';send.disabled=busy||n<5;};
  const open=(k)=>{if(k)kind=k;try{ta.placeholder=trS('What happened? What did you expect?');}catch(e){}paint();ov.classList.add('on');setTimeout(()=>{try{ta.focus();}catch(e){}},50);},close=()=>ov.classList.remove('on');
  function meta(){const m={v:(document.querySelector('meta[name=qc-ver]')||{}).content||'',lang:typeof LANG!=='undefined'?LANG:'',w:innerWidth,h:innerHeight,ua:navigator.userAgent.slice(0,160)};
    try{m.zone=zoneOf(player.x);}catch(e){}try{m.gfx=GFX;}catch(e){}try{m.blv=S.fernRun&&S.fernRun.lv;}catch(e){}try{m.day=S.day;}catch(e){}try{m.gm=!!isGM();}catch(e){}return m;}
  async function go(){const text=ta.value.trim();if(text.length<5||busy)return;busy=true;paint();
    try{const r=await acRpc('qc_feedback_send',{p_kind:kind,p_text:text,p_meta:tick.checked?meta():{}});
      if(r&&r.ok){ta.value='';close();toast('💌 Thank you! Your feedback was sent.',2.4);}
      else toast(r&&r.reason==='limit'?'You have sent a lot today. Please try again tomorrow.':'Could not send. Please try again.',2.4);}
    catch(e){toast('Could not send. Check your connection and try again.',2.4);}
    busy=false;paint();}
  ov.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target===ov)close();return;}if(b.dataset.k){kind=b.dataset.k;paint();}else if(b.classList.contains('x'))close();else if(b.classList.contains('send'))go();});
  ta.addEventListener('input',paint);ta.addEventListener('keydown',e=>e.stopPropagation());ta.addEventListener('keyup',e=>e.stopPropagation());
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ov.classList.contains('on'))close();});
  (function add(n){const u=document.getElementById('langBtn')||document.getElementById('tiltBtn')||document.getElementById('unstuckBtn');if(!u)return n<40&&setTimeout(()=>add((n||0)+1),500);
    if(document.getElementById('fbBtn'))return;
    const b=document.createElement('button');b.id='fbBtn';b.type='button';b.className='panel hudBtn more';b.textContent='💬 Feedback';
    b.addEventListener('click',e=>{e.stopPropagation();setTimeout(()=>open(),0);});u.parentNode.insertBefore(b,u.nextSibling);})(0);
  window.__FEEDBACK={open,close,meta};
})();
