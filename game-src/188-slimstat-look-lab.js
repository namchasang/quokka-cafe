// ---------- Slim status bars, Look Lab (Paul, 20 Dec 2026: 'กล่องค่าสถานะตัวละคร kip ใน iphone เกะกะจอมากเลย ทำ looklab ให้กล่องโปร่งแสง มี 2 บรรทัด
//            แค่บรรทัดแถบบาร สีแดง กับสีเขียว') ----------
// `?slimstat` (remembered qc-slimstat, `?noslimstat` clears), SLIMSTAT_LIVE=false, window.__SLIMSTAT: the HUD's Kip status card
// (#h2battleStatus, part 188-hud2) loses its card, name, numbers and the STA/XP line: two thin bars only (red HP, green stamina)
// on a see-through backing at the top centre.
const SLIMSTAT_LIVE=true;
(function(){
  let lab=false;try{const q=location.search+location.hash;if(/[?&#]noslimstat\b/.test(q))localStorage.removeItem('qc-slimstat');else if(/[?&#]slimstat\b/.test(q))localStorage.setItem('qc-slimstat','1');lab=localStorage.getItem('qc-slimstat')==='1';}catch(e){}
  const on=SLIMSTAT_LIVE||lab;window.__SLIMSTAT={on};if(!on)return;
  const st=document.createElement('style');st.textContent=
    '#h2battleStatus#h2battleStatus{width:min(220px,30vw)!important;background:rgba(40,24,12,.22)!important;border:0!important;box-shadow:none!important;'
   +'padding:5px 7px!important;border-radius:10px!important;transform:translateX(-50%)!important;top:calc(env(safe-area-inset-top,0px) + 8px)!important}'
   +'#h2battleStatus>div,#h2battleStatus small{display:none!important}'
   +'#h2battleStatus i{height:8px!important;margin:2px 0!important;background:rgba(0,0,0,.28)!important;box-shadow:0 0 0 1px rgba(255,255,255,.35) inset!important}'
   +'#h2battleStatus i:first-of-type{margin-top:0!important}#h2battleStatus i:last-of-type{margin-bottom:0!important}'
   /* Paul, 20 Dec 2026: 'ข้างหน้าแถบมีอักษรบอกว่าคือค่าอะไร' */
   +'#h2battleStatus i{position:relative!important;overflow:visible!important;margin-left:30px!important}#h2battleStatus i b{border-radius:6px}'
   +'#h2battleStatus i:before{position:absolute;left:-30px;top:50%;transform:translateY(-50%);width:26px;text-align:right;font:900 10px/1 system-ui;letter-spacing:.3px;color:#fff;text-shadow:0 1px 2px #000,0 0 2px #000}'
   +'#h2battleStatus i.hp:before{content:"HP";color:#ffd0c8}#h2battleStatus i.sta:before{content:"STA";color:#c8ffe6}'
   /* Paul, 20 Dec 2026: 'ลบใบไม้ออก และข้างหน้า HP กับ STA เพิ่มชื่อ Kip กับ level' */
   +'#h2battleStatus#h2battleStatus:before,#h2battleStatus#h2battleStatus:after{display:none!important;content:none!important}'
   +'#h2battleStatus#h2battleStatus{display:grid!important;grid-template-columns:auto 1fr;column-gap:6px;align-items:center;width:min(290px,40vw)!important}'
   +'#h2battleStatus#h2battleStatus>div{display:block!important;grid-column:1;grid-row:1/3;white-space:nowrap;line-height:1}'
   +'#h2battleStatus>div span{display:none!important}'
   +'#h2battleStatus>div strong{font:900 12px/1 system-ui;color:#fff;text-shadow:0 1px 2px #000,0 0 2px #000}'
   +'#h2battleStatus i{grid-column:2}';
  document.head.appendChild(st);
  /* Paul, 21 Dec 2026: 'ให้กรอบสถานะ kip ตรงกลางบนความสูงเท่ากรอบบอกวันเวลา': same top and height as the date/time pill (#h2time),
     measured on screen (it may be scaled by smallpills / Forest wood), still centred left-right */
  const fit=()=>{const t=document.getElementById('h2time'),b=document.getElementById('h2battleStatus');if(!t||!b)return;
    const r=t.getBoundingClientRect();if(!r.height)return;const top=document.body.classList.contains('heroUp')?'122px':/* upright phone in the hero view lab: under the round map */Math.round(r.top)+'px',h=Math.round(r.height)+'px';
    if(b.style.getPropertyValue('top')!==top)b.style.setProperty('top',top,'important');
    if(b.style.getPropertyValue('height')!==h){b.style.setProperty('height',h,'important');b.style.setProperty('box-sizing','border-box','important');
      b.style.setProperty('padding-top','0','important');b.style.setProperty('padding-bottom','0','important');b.style.setProperty('align-content','center','important');}};
  setInterval(fit,500);addEventListener('resize',fit);window.__SLIMSTAT.fit=fit;
  /* Paul, 21 Dec 2026: 'กดกล่องนี้แล้วเข้าไปหน้า job gear': tapping the status bar opens the Battle Journal on Job Gear */
  const tapCss=document.createElement('style');tapCss.textContent='#h2battleStatus#h2battleStatus{pointer-events:auto!important;cursor:pointer}#h2battleStatus:active{filter:brightness(1.15)}';document.head.appendChild(tapCss);
  const open=e=>{e.preventDefault();e.stopPropagation();try{if(typeof overlay!=='undefined'&&overlay)return;if(brewSession?.openJob?.())return;if(typeof openBag==='function')openBag();}catch(x){}};
  const bind=()=>{const b=document.getElementById('h2battleStatus');if(b&&!b.__tapJob){b.__tapJob=1;b.addEventListener('pointerup',open);b.setAttribute('title','Battle Journal · Job Gear');}};
  setInterval(bind,1000);bind();window.__SLIMSTAT.openJob=open;
})();
