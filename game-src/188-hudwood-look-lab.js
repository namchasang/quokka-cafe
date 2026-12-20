// HUD style 2 · Forest wood (Paul, 19 Dec 2026: 'ทำ looklab ของ hud แบบที่ 2 ให้เลือกได้ใน setting เกม', from his carved-wood + leaf HUD picture).
// A skin over HUD 2: dark carved timber frames, gold rims, leaf corners, cream text, wooden banner for the character bar. Choice saved in
// localStorage 'qc-hudstyle' ('wood' | 'cream'); `?hudwood` / `?hudcream` set it from the address. The Settings button shows for GM accounts and with
// ?hudwood until Paul says 'ขึ้นเกมได้' (HUDWOOD_PLAYERS). window.__HUDWOOD.
var HUDWOOD_PLAYERS=true;/* live 20 Dec 2026 (Paul) */
(function(){
  const W=window.__HUDWOOD={set,get:()=>cur,PLAYERS:()=>HUDWOOD_PLAYERS};let cur='cream';
  try{const q=location.search;if(/[?&]hudwood\b/.test(q))localStorage.setItem('qc-hudstyle','wood');if(/[?&]hudcream\b/.test(q))localStorage.setItem('qc-hudstyle','cream');cur=localStorage.getItem('qc-hudstyle')==='wood'?'wood':'cream';}catch(e){}
  const leaf=c=>"url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><path d='M4 36C4 16 16 4 36 4C36 24 24 36 4 36Z' fill='"+c+"' stroke='%23244a1c' stroke-width='2'/><path d='M8 32L30 10' stroke='%23244a1c' stroke-width='2' fill='none'/></svg>\")";
  const css=`
  body.hud2.hudWood{--wd1:#6b4527;--wd2:#3b2312;--wd3:#2c1809;--gd:#d9a64a;--cr:#fff1cf}
  body.hud2.hudWood #h2ring{background:radial-gradient(circle,#2f4d2a 0 62%,#244a1c 63% 100%)!important;box-shadow:0 0 0 calc(var(--h2u)*4) #5a3a20,0 0 0 calc(var(--h2u)*6) #d9a64a,0 0 0 calc(var(--h2u)*8) #3b2312,0 calc(var(--h2u)*6) calc(var(--h2u)*12) rgba(0,0,0,.4)!important}
  body.hud2.hudWood #h2ring:before,body.hud2.hudWood #h2ring:after{content:'';position:absolute;width:calc(var(--h2u)*26);height:calc(var(--h2u)*26);background:${leaf('%2373b04a')} center/contain no-repeat;pointer-events:none;z-index:3}
  body.hud2.hudWood #h2ring:before{left:calc(var(--h2u)*-10);top:calc(var(--h2u)*2);transform:rotate(-20deg)}
  body.hud2.hudWood #h2ring:after{right:calc(var(--h2u)*-8);bottom:calc(var(--h2u)*4);transform:rotate(150deg) scaleX(-1)}
  body.hud2.hudWood #h2ring .fl{display:none!important}
  body.hud2.hudWood .h2pill{background:linear-gradient(#7a502d,#4a2d18)!important;border-color:#d9a64a!important;box-shadow:0 calc(var(--h2u)*3) 0 #2c1809,inset 0 2px #9a6a3c,0 calc(var(--h2u)*4) calc(var(--h2u)*10) rgba(0,0,0,.35)!important;color:#fff1cf!important}
  body.hud2.hudWood .h2pill.low{background:linear-gradient(#8a3a2a,#5a1f14)!important;border-color:#ff9a7a!important}
  body.hud2.hudWood .h2pill i,body.hud2.hudWood .h2pill svg{color:#ffd378!important;fill:currentColor}
  body.hud2.hudWood #h2coins{background:linear-gradient(#7a502d,#4a2d18)!important;border-color:#d9a64a!important;box-shadow:0 calc(var(--h2u)*3) 0 #2c1809,inset 0 2px #9a6a3c!important;color:#ffe27a!important}
  body.hud2.hudWood #h2coins span{color:#ffe9a8!important}
  body.hud2.hudWood .h2rb,body.hud2.hudWood #rideBtn,body.hud2.hudWood #frBtn,body.hud2.hudWood #rot button{background:radial-gradient(circle at 50% 35%,#7a502d,#3b2312)!important;border-color:#d9a64a!important;box-shadow:0 calc(var(--h2u)*3) 0 #2c1809,inset 0 2px #9a6a3c,0 4px 10px rgba(0,0,0,.35)!important;color:#ffe9a8!important}
  body.hud2.hudWood .h2rb svg,body.hud2.hudWood .h2rb i{color:#ffe9a8!important;fill:currentColor}
  /* pause bars readable on the dark wood button (Paul, 20 Dec 2026: 'ปรับให้สัญลักษณ์ pause ตรงกลางเห็นชัด'): cream bars with a dark edge, a little bigger */
  body.hud2.hudWood #h2pause svg{transform:scale(1.55);filter:drop-shadow(0 1px 0 rgba(0,0,0,.7))}body.hud2.hudWood #h2pause svg rect{fill:#ffe9a8!important;stroke:#2a170a;stroke-width:2}
  body.hud2.hudWood .h2sq,body.hud2.hudWood #h2photo{background:linear-gradient(#7a502d,#3b2312)!important;border-color:#d9a64a!important;color:#ffe9a8!important;box-shadow:inset 0 0 0 calc(var(--h2u)*2) #ffffff18,0 calc(var(--h2u)*4) 0 #2c1809,0 6px 12px rgba(0,0,0,.35)!important}
  body.hud2.hudWood .h2sq *,body.hud2.hudWood #h2photo *{color:#ffe9a8!important}
  body.hud2.hudWood #movePad{background:radial-gradient(circle,#4a2d18 0 60%,#3b2312 61%)!important;box-shadow:0 0 0 calc(var(--h2u)*5) #6b4527,0 0 0 calc(var(--h2u)*7) #d9a64a,0 0 0 calc(var(--h2u)*10) #2c1809,0 6px 14px rgba(0,0,0,.4)!important}
  body.hud2.hudWood #movePad .k{background:linear-gradient(#7a502d,#4a2d18)!important;border-color:#d9a64a!important;color:#ffe9a8!important}
  body.hud2.hudWood #movePad .nub{background:rgba(255,227,163,.22)!important}
  body.hud2.hudWood #h2track,body.hud2.hudWood #h2quest{background:linear-gradient(#6b4527,#3b2312)!important;border-color:#d9a64a!important;color:#fff1cf!important;box-shadow:0 calc(var(--h2u)*3) 0 #2c1809,inset 0 2px #9a6a3c,0 4px 10px rgba(0,0,0,.35)!important}
  body.hud2.hudWood #h2quest *,body.hud2.hudWood #h2track *{color:#fff1cf}
  body.hud2.hudWood #h2track .tab{background:linear-gradient(#e0b04a,#a86f1f)!important;border-color:#2c1809!important;color:#2c1809!important}
  body.hud2.hudWood #h2battleStatus{background:linear-gradient(#7a502d,#3b2312)!important;border:calc(var(--h2u)*3) solid #d9a64a!important;border-radius:calc(var(--h2u)*10)!important;color:#fff1cf!important;box-shadow:0 calc(var(--h2u)*4) 0 #2c1809,inset 0 2px #9a6a3c,0 6px 14px rgba(0,0,0,.4)!important}
  body.hud2.hudWood #h2battleStatus small{color:#e8c98c!important}
  body.hud2.hudWood #h2battleStatus i{background:#1c0f06!important;box-shadow:inset 0 2px 3px #000a!important}
  body.hud2.hudWood #h2battleStatus:before,body.hud2.hudWood #h2battleStatus:after{content:'';position:absolute;width:30px;height:30px;background:${leaf('%2373b04a')} center/contain no-repeat;top:-14px;pointer-events:none}
  body.hud2.hudWood #h2battleStatus:before{left:-12px;transform:rotate(-15deg)}body.hud2.hudWood #h2battleStatus:after{right:-12px;transform:scaleX(-1) rotate(-15deg)}
  #hudStyleBtn{display:flex!important;align-items:center;justify-content:space-between;gap:8px;text-align:left}#hudStyleBtn b{font-weight:800}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  function apply(){document.body.classList.toggle('hudWood',cur==='wood');const b=document.getElementById('hudStyleBtn');if(b)b.querySelector('b').textContent=cur==='wood'?'Forest wood':'Cream';}
  function set(v){cur=v==='wood'?'wood':'cream';try{localStorage.setItem('qc-hudstyle',cur);}catch(e){}apply();}
  function canShow(){try{return HUDWOOD_PLAYERS||(typeof isGM==='function'&&isGM())||/[?&]hudwood\b/.test(location.search)||cur==='wood';}catch(e){return false;}}
  (function addBtn(n){const u=document.getElementById('tiltBtn')||(n>8?document.getElementById('unstuckBtn'):null);if(!u)return setTimeout(()=>addBtn((n||0)+1),500);
    const b=document.createElement('button');b.className='panel hudBtn more';b.id='hudStyleBtn';b.type='button';b.innerHTML='<span>HUD style</span> <b></b>';
    b.onclick=e=>{e.stopPropagation();set(cur==='wood'?'cream':'wood');try{toast(cur==='wood'?'🌿 HUD: Forest wood':'HUD: Cream',1.6);}catch(x){}};
    u.parentNode.insertBefore(b,u.nextSibling);apply();
    setInterval(()=>{b.hidden=!canShow();},1500);b.hidden=!canShow();})();
  apply();
  const t0=setInterval(()=>{if(document.body.classList.contains('hud2')){apply();clearInterval(t0);}},800);
  console.log('HUD wood skin ready ('+cur+')');
})();
