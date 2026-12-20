// ---------- New game opens with Kip's story in three comic pages (Paul, 13 Dec 2026: 'ลบ prologue ช่วงเริ่มเกมออก แล้วใส่ภาพนี้เล่าเรื่องแทน มี 3 ภาพ') ----------
// Replaces the 3D prologue "Last Summer" (lib/engines/editor/prologue.html; it loaded a second 3D page and made a new game slow).
// A new game shows art/story/kip-story-1..3.webp over the title while the island keeps loading behind it: tap / → for the next page,
// ← back, Skip, 'Let's go!' on the last page starts the game. Portrait phones get the page at a readable height that scrolls sideways.
// ?prologue3d = the old 3D prologue page; ?noprologue skips the story. Coming back from the old prologue (?pnew=<slot>) still works.
(()=>{const q=location.search.match(/[?&]pnew=(\d+)/);
  if(q){/* back from the old 3D prologue: start the new game in that slot as soon as the island is ready */try{history.replaceState(null,'',location.pathname+location.hash);}catch(e){}
    const slot=+q[1];(function go(){let ok=false;try{ok=ISL.done&&(!IBMAP.on||IBMAP.done);}catch(e){}/* parts load in order: wait for the island */if(ok){try{localStorage.removeItem(slotKey(slot));}catch(e){}SLOT=slot;['title','slots'].forEach(k=>{const o=document.getElementById(k+'Ov');if(o)o.hidden=true;});startGame(null);return;}setTimeout(go,300);})();return;}
  if(/[?&#]noprologue\b/.test(location.search+location.hash))return;
  const _sg=startGame;
  if(/[?&#]prologue3d\b/.test(location.search+location.hash)){startGame=function(data){if(data)return _sg.apply(this,arguments);
      location.href='./lib/engines/editor/prologue.html?ingame=1&slot='+(SLOT||1)+(/th/i.test(navigator.language||'')?'':'&lang=en');};return;}
  const PAGES=[1,2,3].map(i=>'art/story/kip-story-'+i+'.webp');
  const pre=i=>{if(PAGES[i]){const im=new Image();im.src=PAGES[i];}};
  function story(done){pre(0);pre(1);const ov=document.createElement('div');ov.id='storyOv';
    ov.innerHTML='<style>#storyOv{position:fixed;inset:0;z-index:90;background:#1a120c;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fbf3e4;font-family:inherit;user-select:none;-webkit-user-select:none}'+
      '#storyOv .sv{flex:1 1 auto;width:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;min-height:0}'+
      '#storyOv img{max-width:100%;max-height:100%;object-fit:contain;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.5)}'+
      '#storyOv .bar{flex:0 0 auto;display:flex;gap:12px;align-items:center;justify-content:center;padding:10px 12px calc(10px + env(safe-area-inset-bottom))}'+
      '#storyOv button{font:700 16px inherit;padding:10px 18px;border-radius:14px;border:2px solid #8a5a32;background:#fbf3e4;color:#3a2a1e}'+
      '#storyOv button.go{background:#ffd25a}#storyOv button.sk{position:absolute;top:calc(10px + env(safe-area-inset-top));right:12px;background:rgba(251,243,228,.85);font-size:14px;padding:7px 14px}'+
      '#storyOv .dots{display:flex;gap:7px}#storyOv .dots i{width:9px;height:9px;border-radius:50%;background:#6a5040}#storyOv .dots i.on{background:#ffd25a}'+
      '#storyOv .hint{font-size:13px;opacity:.7;height:16px}'+
      '@media (orientation:portrait){#storyOv .sv{overflow-x:auto;justify-content:flex-start;-webkit-overflow-scrolling:touch}#storyOv img{max-width:none;max-height:none;height:min(72vh,128vw);width:auto;margin:0 10px}}'+
      '</style><button type="button" class="sk">Skip ›</button><div class="sv"><img alt="Kip’s story"></div><div class="hint"></div>'+
      '<div class="bar"><button type="button" class="bk">‹</button><div class="dots">'+PAGES.map(()=>'<i></i>').join('')+'</div><button type="button" class="nx">Next ›</button></div>';
    document.body.appendChild(ov);const img=ov.querySelector('img'),sv=ov.querySelector('.sv'),nx=ov.querySelector('.nx'),bk=ov.querySelector('.bk'),hint=ov.querySelector('.hint');let i=0,left=false;
    const portrait=()=>matchMedia('(orientation:portrait)').matches;
    function show(){img.src=PAGES[i];sv.scrollLeft=0;/* no fade: the island is built on the same thread behind the story, so timers can wait seconds; the picture shows at once */pre(i+1);ov.querySelectorAll('.dots i').forEach((d,k)=>d.classList.toggle('on',k===i));
      bk.style.visibility=i?'visible':'hidden';nx.textContent=i===PAGES.length-1?'Let’s go! ›':'Next ›';nx.classList.toggle('go',i===PAGES.length-1);
      hint.textContent=portrait()?'← swipe the page →':'';}
    function finish(){if(left)return;left=true;removeEventListener('keydown',key);ov.style.transition='opacity .4s';ov.style.opacity='0';setTimeout(()=>ov.remove(),420);try{localStorage.setItem('qc-story-seen','1');}catch(e){}done();}
    const next=()=>{if(i<PAGES.length-1){i++;show();}else finish();},back=()=>{if(i>0){i--;show();}};
    nx.onclick=e=>{e.stopPropagation();next();};bk.onclick=e=>{e.stopPropagation();back();};ov.querySelector('.sk').onclick=e=>{e.stopPropagation();finish();};
    sv.onclick=()=>{if(!portrait())next();};
    function key(e){if(e.key==='ArrowRight'||e.key===' '||e.key==='Enter'){e.preventDefault();next();}else if(e.key==='ArrowLeft'){back();}else if(e.key==='Escape'){finish();}}
    addEventListener('keydown',key);show();}
  const ready=()=>{try{return ISL.done&&(!IBMAP.on||IBMAP.done);}catch(e){return false;}};
  /* after the last page, start as soon as the island is built (it keeps loading while the story is read) */
  function whenReady(f){if(ready())return f();const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;z-index:89;background:#1a120c;display:grid;place-items:center;color:#fbf3e4;font:700 17px inherit';v.textContent='Kip is on his way to the island…';document.body.appendChild(v);
    (function w(){if(ready()){v.remove();f();return;}setTimeout(w,300);})();}
  startGame=function(data){if(data)return _sg.apply(this,arguments);const self=this,args=arguments;
    /* new games start at Fremantle Station: the story pages play on the first ferry to Rottnest instead (Paul, 20 Dec 2026:
       'ย้าย prologue ไว้หลังจากที่ผู้เล่นเลือก cozy choice แล้วซื้อตั๋วนั่งเรือไป rottnest ครั้งแรก'; part 188-newgame-freo calls __STORY.open) */
    let late=false;try{late=!!(window.__RAIL2&&__RAIL2.on)&&!/[?&#]storystart\b/.test(location.search+location.hash);}catch(e){}
    if(late)return whenReady(()=>_sg.apply(self,args));
    story(()=>whenReady(()=>_sg.apply(self,args)));};
  window.__STORY={open:story,PAGES};
})();
