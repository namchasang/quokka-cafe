// ---------- Language button in Settings (Paul, 17 Dec 2026: 'เพิ่มปุ่มเลือกภาษา', ?nolangbtn = off) ----------
// A '🌐 Language' button in the ☰ Settings sheet opens a small card with the seven languages; it calls the same setLang() as the title screen.
const LANGBTN_LIVE=!/[?&#]nolangbtn\b/.test(location.search+location.hash);
if(LANGBTN_LIVE)(function(){
  const NAMES=[['en','English'],['th','ภาษาไทย'],['zh','简体中文'],['tw','繁體中文'],['ja','日本語'],['ko','한국어'],['id','Bahasa Indonesia']];
  const css=document.createElement('style');css.textContent='#lgOv{position:fixed;inset:0;z-index:72;display:none;align-items:center;justify-content:center;background:rgba(30,25,15,.4)}#lgOv.on{display:flex}#lgOv .c{width:min(340px,88vw);max-height:88vh;overflow:auto;background:#fdf6e7;border:4px solid #a8703f;border-radius:18px;padding:14px;box-shadow:0 6px 0 #6e4220,0 12px 30px rgba(0,0,0,.35);display:grid;gap:8px}#lgOv h3{margin:0 0 2px;text-align:center;font:700 20px Fredoka,Mitr,sans-serif;color:#4a3020}#lgOv button{padding:11px 10px;border-radius:12px;border:3px solid #c09060;background:#fffaf0;font:700 17px Fredoka,Mitr,sans-serif;color:#4a3020;cursor:pointer}#lgOv button.on{background:#e8893a;color:#fff;border-color:#b5601f}#lgOv .x{background:#ecd9b3}';
  document.head.appendChild(css);
  const ov=document.createElement('div');ov.id='lgOv';ov.setAttribute('data-notr','');
  ov.innerHTML='<div class="c"><h3>🌐 Language</h3>'+NAMES.map(n=>'<button type="button" data-l="'+n[0]+'">'+n[1]+'</button>').join('')+'<button type="button" class="x" data-x="1">✕</button></div>';
  document.body.appendChild(ov);
  const paint=()=>ov.querySelectorAll('button[data-l]').forEach(b=>b.classList.toggle('on',b.dataset.l===LANG));
  const open=()=>{paint();ov.classList.add('on');},close=()=>ov.classList.remove('on');
  ov.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target===ov)close();return;}if(b.dataset.x){close();return;}if(b.dataset.l){try{setLang(b.dataset.l);}catch(err){}paint();close();}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  (function add(n){const u=document.getElementById('tiltBtn')||document.getElementById('unstuckBtn');if(!u)return n<40&&setTimeout(()=>add((n||0)+1),500);
    if(document.getElementById('langBtn'))return;
    const b=document.createElement('button');b.id='langBtn';b.type='button';b.className='panel hudBtn more';b.setAttribute('data-notr','');b.textContent='🌐 Language';
    b.addEventListener('click',e=>{e.stopPropagation();setTimeout(open,0);});u.parentNode.insertBefore(b,u);})(0);
  window.__LANGBTN={open,close};
})();
