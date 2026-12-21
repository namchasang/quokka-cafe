/* ===== Card reveal (Paul, 21 Dec 2026: 'ตอนได้การ์ด' from his reference pictures; Look Lab) =====
   Look Lab: ?cardfx (remembered qc-cardfx until ?nocardfx). CARDFX_LIVE=false. window.__CARDREVEAL
   When a battle kill wins a card (scene.js cardBox, server answer r.card), the card rises in the middle of the screen: dark veil,
   slow golden light rays, a thin gold rune ring, the card in a frame by kind (common bronze-teal, elite violet, boss red-gold
   glass, Kip job cards gold), its level stars, a corner tag, a big gold title (New card! / Card level up! / Card Dust) and the
   card's effect line. Tap anywhere or wait 6 s. Without the lab scene.js keeps the old 'Congratulations' box.
   QA: __CARDREVEAL.show('platycrab','',{card_lv:3,card_up:1}). */
var CARDFX_LIVE=true;
const CARDREVEAL=(function(){const q=location.search+location.hash;
  try{if(/[?&#]nocardfx\b/.test(q))localStorage.removeItem('qc-cardfx');else if(/[?&#]cardfx\b/.test(q))localStorage.setItem('qc-cardfx','1');}catch(e){}
  let lab=false;try{lab=localStorage.getItem('qc-cardfx')==='1';}catch(e){}
  const R={on:CARDFX_LIVE||lab};if(!R.on)return R;
  const LBL={atk:'Attack',hp:'Max HP',regen:'Stamina regen',heal:'Heal power',speed:'Move speed',cdr:'Skill cooldown −',taken:'Damage taken −',cost:'Skill stamina cost −'};
  const TAG={common:'COMMON',medium:'ELITE',boss:'BOSS',hero:'HERO'};
  const T=s=>{try{return typeof tr==='function'?tr(s):s;}catch(e){return s;}};
  const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c]));
  const st=document.createElement('style');st.textContent=
   '#crfx{position:fixed;inset:0;z-index:2147400;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 45%,rgba(40,28,14,.78),rgba(6,8,18,.95));-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);opacity:0;transition:opacity .35s;font-family:Kanit,system-ui,sans-serif;overflow:hidden;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
   '#crfx.in{opacity:1}'+
   '#crfx .rays{position:absolute;left:50%;top:44%;width:150vmax;height:150vmax;margin:-75vmax 0 0 -75vmax;background:repeating-conic-gradient(from 0deg,rgba(255,214,120,.16) 0deg 5deg,rgba(255,214,120,0) 5deg 15deg);-webkit-mask:radial-gradient(circle,#000 8%,transparent 46%);mask:radial-gradient(circle,#000 8%,transparent 46%);animation:crRot 26s linear infinite}'+
   '#crfx .glow{position:absolute;left:50%;top:44%;width:70vmin;height:70vmin;margin:-35vmin 0 0 -35vmin;border-radius:50%;background:radial-gradient(circle,rgba(255,220,140,.55),rgba(255,190,90,.12) 45%,transparent 68%)}'+
   '#crfx .ring{position:absolute;left:50%;top:44%;width:min(74vmin,560px);height:min(74vmin,560px);transform:translate(-50%,-50%);border-radius:50%;border:2px solid rgba(255,214,140,.5);box-shadow:0 0 0 10px rgba(255,214,140,.06),inset 0 0 0 14px rgba(255,214,140,.05);animation:crRot2 40s linear infinite}'+
   '#crfx .ring:before,#crfx .ring:after{content:"";position:absolute;inset:7%;border-radius:50%;border:1px dashed rgba(255,214,140,.45)}#crfx .ring:after{inset:-5%;border:1px solid rgba(255,214,140,.22)}'+
   '#crfx .card{position:relative;width:min(44vmin,300px);aspect-ratio:3/4.15;margin-top:-4vmin;border-radius:16px;padding:9px;transform:translateY(40px) scale(.6) rotateY(80deg);opacity:0;transition:transform .7s cubic-bezier(.2,1.4,.4,1),opacity .4s;box-shadow:0 18px 50px rgba(0,0,0,.6),0 0 40px rgba(255,210,120,.45)}'+
   '#crfx.in .card{transform:none;opacity:1}'+
   '#crfx .card.common{background:linear-gradient(145deg,#f2d79b,#b9873e 30%,#f6e3b0 52%,#2f7f86 53%,#1f5d6a)}'+
   '#crfx .card.medium{background:linear-gradient(145deg,#f4dcff,#8b4fc7 34%,#f1d8ff 52%,#5b2a8f 53%,#3a1a63)}'+
   '#crfx .card.boss{background:conic-gradient(from 30deg,#ffd46b,#c2242b,#ffb347,#7a0f1f,#ffd46b,#d23b2e,#ffe9a0,#9b1726,#ffd46b)}'+
   '#crfx .card.hero{background:linear-gradient(145deg,#fff1b8,#d69a2a 30%,#fff6cf 55%,#b97413)}'+
   '#crfx .inner{position:absolute;inset:9px;border-radius:10px;overflow:hidden;background:#f4ead6;box-shadow:inset 0 0 0 3px rgba(255,240,200,.9),inset 0 0 0 5px rgba(80,40,10,.55)}'+
   '#crfx .art{position:absolute;inset:0;background-size:cover;background-position:50% 40%}'+
   /* monster and boss art is 4:3: shown whole across the card (Paul, 21 Dec 2026: 'อยากเห็นผึ้งเตมตัว ... เน้นให้เหนหน้ามอนสเตอครบ'), a blurred copy fills the rest */
   '#crfx .artbg{position:absolute;inset:-14px;background-size:cover;background-position:50% 50%;filter:blur(9px) brightness(.78) saturate(1.1)}'+
   '#crfx .artbg:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.12),transparent 30%,transparent 58%,rgba(30,16,6,.78))}'+
   '#crfx .art.wide{inset:auto;left:0;right:0;top:11%;aspect-ratio:4/3;background-size:100% 100%;-webkit-mask:linear-gradient(transparent,#000 7%,#000 90%,transparent);mask:linear-gradient(transparent,#000 7%,#000 90%,transparent)}'+
   '#crfx .art.wide:after{display:none}'+
   '#crfx .art:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.18),transparent 30%,transparent 62%,rgba(30,16,6,.72))}'+
   '#crfx .shine{position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.55) 45%,transparent 60%);transform:translateX(-120%);animation:crShine 2.6s .8s ease-in-out infinite}'+
   '#crfx .tag{position:absolute;left:12px;top:10px;padding:2px 10px 3px;border-radius:7px;font:800 italic 15px Georgia,serif;letter-spacing:1px;color:#fff;background:linear-gradient(#b673ff,#6a2fb8);box-shadow:0 2px 0 #3c1670;text-shadow:0 1px 0 #3c1670}'+
   '#crfx .card.boss .tag{background:linear-gradient(#ff6b5a,#a0161f);box-shadow:0 2px 0 #5e0a10;text-shadow:0 1px 0 #5e0a10}#crfx .card.common .tag{background:linear-gradient(#4fb6bd,#1f6f78);box-shadow:0 2px 0 #11434a}#crfx .card.hero .tag{background:linear-gradient(#ffd66b,#c47d12);box-shadow:0 2px 0 #7a4a06}'+
   '#crfx .stars{position:absolute;left:0;right:0;bottom:50px;text-align:center;font-size:30px;letter-spacing:2px;color:#ffe08a;text-shadow:0 0 10px #ffcf5a,0 2px 0 #7a4a06}#crfx .stars i{font-style:normal;color:rgba(255,255,255,.28);text-shadow:none}'+
   '#crfx .name{position:absolute;left:-6px;right:-6px;bottom:10px;padding:6px 10px;text-align:center;font:700 clamp(13px,2.3vmin,17px) Georgia,serif;letter-spacing:.8px;color:#fff3d6;text-transform:uppercase;background:linear-gradient(90deg,rgba(90,20,20,0),#7b1d22 12%,#9b2a28 50%,#7b1d22 88%,rgba(90,20,20,0));border-top:1px solid #f0c66a;border-bottom:1px solid #f0c66a;text-shadow:0 1px 2px #000}'+
   '#crfx .card.common .name{background:linear-gradient(90deg,transparent,#1f5d6a 12%,#2f7f86 50%,#1f5d6a 88%,transparent)}#crfx .card.medium .name{background:linear-gradient(90deg,transparent,#4a1f7a 12%,#6a34a6 50%,#4a1f7a 88%,transparent)}#crfx .card.hero .name{background:linear-gradient(90deg,transparent,#8a5208 12%,#b9781a 50%,#8a5208 88%,transparent)}'+
   '#crfx .title{position:relative;margin-top:min(5vmin,30px);font:700 clamp(28px,6.4vmin,58px) Georgia,"Times New Roman",serif;letter-spacing:1px;background:linear-gradient(#fff7da,#ffd77a 45%,#c9862a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 rgba(60,30,0,.7)) drop-shadow(0 0 14px rgba(255,200,100,.45));opacity:0;transform:translateY(12px);transition:all .5s .45s}'+
   '#crfx .title:before,#crfx .title:after{content:"";position:absolute;top:55%;width:min(18vw,170px);height:2px;background:linear-gradient(90deg,transparent,#ffd77a)}#crfx .title:before{right:100%;margin-right:14px}#crfx .title:after{left:100%;margin-left:14px;transform:scaleX(-1)}'+
   '#crfx .fx{position:relative;margin-top:6px;font:600 clamp(13px,2.4vmin,18px) Kanit,system-ui,sans-serif;color:#ffe9b8;text-shadow:0 1px 2px #000;opacity:0;transition:opacity .5s .7s;text-align:center;padding:0 16px}'+
   '#crfx .fx b{color:#9dffcb;font-weight:700}#crfx .hint{position:absolute;bottom:max(14px,env(safe-area-inset-bottom));font:500 12px Kanit,system-ui;color:rgba(255,240,210,.55)}'+
   '#crfx.in .title{opacity:1;transform:none}#crfx.in .fx{opacity:1}'+
   '#crfx .sp{position:absolute;width:6px;height:6px;border-radius:50%;background:#fff3c4;box-shadow:0 0 8px 2px #ffcf5a;opacity:0;animation:crSp 2.2s ease-out infinite}'+
   '@keyframes crRot{to{transform:rotate(360deg)}}@keyframes crRot2{to{transform:translate(-50%,-50%) rotate(-360deg)}}@keyframes crShine{0%{transform:translateX(-120%)}55%,100%{transform:translateX(120%)}}'+
   '@keyframes crSp{0%{opacity:0;transform:translate(0,0) scale(.4)}20%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.2)}}'+
   '@media (max-height:520px){#crfx .card{width:min(38vmin,240px);margin-top:-2vmin}#crfx .title{margin-top:10px}}';
  document.head.appendChild(st);
  R.show=function(id,name,r){r=r||{};try{const old=document.getElementById('crfx');if(old)old.remove();
    const C=window.__CARDS,c=C&&C.T?C.T.find(x=>x.id===id):null;
    const kind=c?c.kind:'common',lv=Math.max(1,Math.min(5,r.card_lv||1)),nm=c?c.name:(name||'Monster');
    const title=r.card_up&&lv>1?'Card level up!':(r.dust&&lv>=5&&!r.card_up?'+1 Card Dust':'New card!');
    let fx='';if(c){const v=c.f(lv);fx=c.st.map(k=>LBL[k]+' <b>+'+(Math.round(v*10)/10)+'%</b>').join(' · ')+' · Lv '+lv;}
    const d=document.createElement('div');d.id='crfx';
    let sp='';for(let i=0;i<14;i++){const a=Math.random()*6.283,rr=90+Math.random()*160;sp+='<span class="sp" style="left:calc(50% - 3px);top:44%;--dx:'+Math.round(Math.cos(a)*rr)+'px;--dy:'+Math.round(Math.sin(a)*rr)+'px;animation-delay:'+(Math.random()*2).toFixed(2)+'s"></span>';}
    d.innerHTML='<div class="glow"></div><div class="rays"></div><div class="ring"></div>'+sp+
      '<div class="card '+kind+'"><div class="inner">'+(kind==='hero'?'':'<div class="artbg" style="background-image:url(art/cards/'+esc(c?c.art:id)+'.webp)"></div>')+'<div class="art'+(kind==='hero'?'':' wide')+'" style="background-image:url(art/cards/'+esc(c?c.art:id)+'.webp)"></div><div class="shine"></div>'+
      '<div class="tag">'+T(TAG[kind])+'</div><div class="stars">'+'★'.repeat(lv)+'<i>'+'★'.repeat(5-lv)+'</i></div><div class="name">'+esc(nm)+'</div></div></div>'+
      '<div class="title">'+T(title)+'</div><div class="fx">'+fx+'</div><div class="hint">'+T('Tap to continue')+'</div>';
    document.body.appendChild(d);requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('in')));
    try{const AC=new (window.AudioContext||window.webkitAudioContext)(),t=AC.currentTime;[523,659,784,1047].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t+i*.09);g.gain.linearRampToValueAtTime(.07,t+i*.09+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.09+.6);o.connect(g);g.connect(AC.destination);o.start(t+i*.09);o.stop(t+i*.09+.7);});setTimeout(()=>AC.close(),1500);}catch(e){}
    let gone=false;const close=()=>{if(gone)return;gone=true;d.classList.remove('in');setTimeout(()=>d.remove(),400);};
    d.addEventListener('pointerdown',e=>{e.stopPropagation();close();});setTimeout(close,6000);return true;}catch(e){console.warn('cardfx',e);return false;}};
  /* ?cardfxdemo: show a few sample reveals once the game runs (preview for Paul; tap to see the next) */
  if(/[?&#]cardfxdemo\b/.test(q)){const L=[['platycrab',{card_lv:3,card_up:1}],['honeybee',{card_lv:1}],['goanna',{card_lv:2}],['kip_brewmaster',{card_lv:2}]];let i=0;
    const nx=()=>{if(i>=L.length)return;const c=L[i++];R.show(c[0],'',c[1]);const d=document.getElementById('crfx');if(d)d.addEventListener('pointerdown',()=>setTimeout(nx,500));};
    (function w(){try{if(typeof running!=='undefined'&&running)return setTimeout(nx,2500);}catch(e){}setTimeout(w,1000);})();}
  return R;})();
window.__CARDREVEAL=CARDREVEAL;
