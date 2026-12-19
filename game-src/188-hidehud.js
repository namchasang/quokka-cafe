/* Hide HUD button (Paul, 13 Dec 2026: 'ทำปุ่มให้กดเพื่อซ่อน hud หน่อยนะ', for clean screenshots on the phone).
   A small eye button above the Photo button. Tap = every panel hides (the same body.studio rule as Studio mode, key K),
   only a faint eye stays in the bottom-right corner; tap it again to bring the HUD back. Kip still walks (keys / tap).
   Shown only while playing with no panel open. ?nohidehud = off. window.__HIDEHUD */
const HIDEHUD={on:!/[?&#]nohidehud\b/.test(location.search+location.hash),off:false};window.__HIDEHUD=HIDEHUD;
if(HIDEHUD.on){
  const st=document.createElement('style');
  st.textContent='#hudEye{position:fixed;z-index:60;right:calc(env(safe-area-inset-right,0px) + var(--h2u,1px)*174);bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u,1px)*144);'+
    'width:44px;height:44px;border-radius:50%;border:3px solid #a8703f;background:radial-gradient(circle at 50% 40%,#8a5a30,#5e3a1c);box-shadow:0 3px 0 #3f2610,0 4px 10px rgba(0,0,0,.25);opacity:.72;'+
    'display:none;place-items:center;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}'+
    '#hudEye svg{width:24px;height:24px;display:block}#hudEye:active{transform:translateY(2px)}'+
    'body:not(.hud2) #hudEye{right:calc(env(safe-area-inset-right,0px) + 14px);bottom:calc(env(safe-area-inset-bottom,0px) + 150px)}'+
    'body.studio #hudEye#hudEye#hudEye#hudEye{visibility:visible!important}'+
    'body.hudOff #hudEye{right:calc(env(safe-area-inset-right,0px) + 10px);bottom:calc(env(safe-area-inset-bottom,0px) + 10px);width:34px;height:34px;opacity:.45;border-width:2px;box-shadow:none}'+
    'body.hudOff #hudEye svg{width:18px;height:18px}body.studio.hudOff{cursor:auto}';
  document.head.appendChild(st);
  const EYE='<svg viewBox="0 0 24 24" fill="none" stroke="#f3e2bf" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  const SHUT='<svg viewBox="0 0 24 24" fill="none" stroke="#f3e2bf" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7c2 0 3.8.7 5.2 1.6M22 12s-3.6 7-10 7c-2 0-3.8-.7-5.2-1.6"/><path d="M3 3l18 18"/></svg>';
  const b=document.createElement('button');b.id='hudEye';b.type='button';document.body.appendChild(b);
  function paint(){b.innerHTML=HIDEHUD.off?EYE:SHUT;const t=HIDEHUD.off?'Show the HUD':'Hide the HUD for screenshots';b.title=t;b.setAttribute('aria-label',t);}
  function set(off){HIDEHUD.off=!!off;document.body.classList.toggle('hudOff',HIDEHUD.off);
    try{if(!STUDIO)document.body.classList.toggle('studio',HIDEHUD.off);}catch(e){document.body.classList.toggle('studio',HIDEHUD.off);}paint();sync();}
  HIDEHUD.set=set;HIDEHUD.toggle=()=>set(!HIDEHUD.off);
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();set(!HIDEHUD.off);});
  /* only while playing: game running, HUD on screen, no panel open (or while hidden, so the way back is always there) */
  function sync(){let show=false;try{const hud=document.getElementById('hud');show=HIDEHUD.off||(running&&!overlay&&hud&&!hud.hidden&&!document.body.classList.contains('photo'));}catch(e){}
    b.style.display=show?'grid':'none';}
  /* a panel opening (dialog, menu, shop...) brings the HUD back so nothing is hidden behind it */
  setInterval(()=>{try{if(HIDEHUD.off&&overlay&&overlay!=='photo')set(false);}catch(e){}sync();},400);
  paint();
}
