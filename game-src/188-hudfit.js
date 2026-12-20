// ---------- HUD fits short phone screens (Paul, 20 Dec 2026, iPhone 12 Pro Max landscape: 'Ui hud ตกจอ ลองปรับ',
//            'เอาปุ่ม ซ่อน ui ไปไว้ใน setting', 'ไม่ต้อง track quest จนกว่าผู้เล่นจะเลือกสายว่าจะเล่น battle หรือ cozy') ----------
// 1. The HUD quest card never runs under the walk stick: its height is capped to the gap above the stick (scrolls inside).
// 2. The 💬 chat button leaves the quest card's corner and takes the old hide-HUD eye's spot (right side, above the action button).
// 3. The hide-HUD eye lives in Settings ('👁 Hide HUD'); the faint eye that brings the HUD back still shows while it is hidden.
// 4. NPC name tags draw under the HUD; the battle status card is smaller on short screens.
// 5. A new game tracks no quest and shows no quest card / pin until the player picks the Adventurer or Cozy road with Fenn.
// ?nohudfit = off. window.__HUDFIT
(function(){
  if(/[?&#]nohudfit\b/.test(location.search+location.hash))return;
  const HF=window.__HUDFIT={};
  const st=document.createElement('style');st.textContent=
    /* above the Ride/Walk button (Paul, 20 Dec 2026: 'ย้ายปุ่ม chat อยู่ข้างบน ปุ่ม walk'); #rideBtn = left 194u, bottom 14u, 72u wide */'body.hud2 #chatBtn#chatBtn{right:auto!important;top:auto!important;left:calc(env(safe-area-inset-left,0px) + var(--h2u,1px)*194 + var(--h2u,1px)*36 - 25px)!important;bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u,1px)*96)!important}'
   +'body:not(.hud2) #chatBtn{right:calc(env(safe-area-inset-right,0px) + 14px)!important;bottom:calc(env(safe-area-inset-bottom,0px) + 150px)!important}'
   +'body:not(.hudOff) #hudEye{display:none!important}'
   +'#npcNames{z-index:1!important}#h2quest{z-index:3}'
   +'#h2quest.hfCap{overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain}#h2quest.hfCap::-webkit-scrollbar{display:none}'
   +'@media (max-height:520px){#h2battleStatus{transform:translateX(-50%) scale(.72)!important;transform-origin:50% 0}}'
   +'body.ngChoosing #h2quest,body.ngChoosing #takeMeBtn{display:none!important}';
  document.head.appendChild(st);
  /* 1: cap the quest card above the walk stick */
  function cap(){const q=document.getElementById('h2quest'),pad=document.getElementById('movePad');if(!q)return;
    const r=q.getBoundingClientRect();let lim=innerHeight-10;
    if(pad){const p=pad.getBoundingClientRect();if(p.width>0)if(p.top>r.top+40&&p.left<r.right)lim=p.top-8;}
    const mh=Math.max(70,Math.floor(lim-r.top));q.style.maxHeight=mh+'px';q.classList.toggle('hfCap',q.scrollHeight>mh+1);
    /* name tags never show through the quest card (its cream is see-through): cut the card's box out of the tag layer */
    const nn=document.getElementById('npcNames');if(nn){const b=q.getBoundingClientRect();
      nn.style.clipPath=(b.width>0&&getComputedStyle(q).display!=='none')?'path(evenodd,"M0 0H'+innerWidth+'V'+innerHeight+'H0Z M'+(b.left-4)+' '+(b.top-4)+'H'+(b.right+4)+'V'+(b.bottom+4)+'H'+(b.left-4)+'Z")':'';}}
  HF.cap=cap;
  /* 3: Hide HUD in Settings */
  function eyeBtn(){if(document.getElementById('hfHide')||!window.__HIDEHUD||!__HIDEHUD.set)return;
    const u=document.getElementById('langBtn')||document.getElementById('unstuckBtn')||document.getElementById('saveBtn');if(!u)return;
    const b=document.createElement('button');b.id='hfHide';b.type='button';b.className='panel hudBtn more';b.textContent='👁 '+(typeof trS==='function'?trS('Hide HUD'):'Hide HUD');
    b.onclick=e=>{e.stopPropagation();try{hideOverlays();}catch(x){}setTimeout(()=>{try{__HIDEHUD.set(true);}catch(x){}},80);};u.parentNode.insertBefore(b,u);}
  /* 5: no tracking before the road is chosen */
  const choosing=()=>{try{return !!(S&&S.ng&&!S.ng.path);}catch(e){return false;}};HF.choosing=choosing;
  try{const _qt=questTarget;questTarget=function(){if(choosing())return null;return _qt.apply(this,arguments);};}catch(e){}
  setInterval(()=>{try{cap();}catch(e){}try{eyeBtn();}catch(e){}
    let c=false;try{c=running&&choosing();}catch(e){}document.body.classList.toggle('ngChoosing',c);
    if(c){try{if(S.track)S.track=null;}catch(e){}}},500);
  addEventListener('resize',()=>setTimeout(cap,60));
})();
