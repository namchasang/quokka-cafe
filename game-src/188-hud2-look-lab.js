// ---------- HUD 2: cosy wood-and-cream HUD (Look Lab ?hud2, Paul 12 Dec 2026: "มีรูป hud กับ layout สามารถปรับตามนี้ได้ไม๊") ----------
// Paul's two mock-ups: round map in a wood ring with time / place / weather pills beside it, the main story card under it, a dark
// tracking banner top centre, coins + pause + settings top right, Bag / Map / Radio / Guide bottom left, Photo + a round walk stick
// bottom right, a ring menu round Kip, and every panel (Quests, Bag, Guide, Radio, Settings, pause) in cream cards with wood tabs.
// The old HUD elements stay in the page (their handlers keep working); this part hides them and draws its own pieces that read the
// same state and press the old buttons. ?hud2 = on, ?nohud2 = off when live.
var HUD2_LIVE=false;
// ?hud2 is remembered on this device (the new-game prologue reloads the page without the link's ?), ?nohud2 forgets it
const HUD2={on:(()=>{const u=location.search+location.hash;let m=null;try{if(/[?&#]nohud2\b/.test(u))localStorage.removeItem('qc-hud2');else if(/[?&#]hud2\b/.test(u))localStorage.setItem('qc-hud2','1');m=localStorage.getItem('qc-hud2');}catch(e){}
  return !/[?&#]nohud2\b/.test(u)&&(HUD2_LIVE||m==='1'||/[?&#]hud2\b/.test(u));})()};
if(HUD2.on)(()=>{
  const app=document.getElementById('app')||document.body;document.body.classList.add('hud2');
  {const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Mitr:wght@400;500;600&display=swap';document.head.appendChild(l);}
  // ---- icons (drawn here, no outside art) ----
  const I={
    bag:'<svg viewBox="0 0 48 48"><path d="M17 13c0-5 3-8 7-8s7 3 7 8" fill="none" stroke="#7a4a22" stroke-width="3.4"/><rect x="8" y="12" width="32" height="31" rx="9" fill="#c8793a"/><rect x="8" y="12" width="32" height="13" rx="7" fill="#e0954d"/><rect x="14" y="28" width="20" height="12" rx="4" fill="#a65e27"/><rect x="21" y="23" width="6" height="7" rx="2" fill="#f4c35a"/><path d="M14 33h20" stroke="#8a4c1e" stroke-width="2"/></svg>',
    map:'<svg viewBox="0 0 48 48"><path d="M5 11l12-4 14 4 12-4v30l-12 4-14-4-12 4z" fill="#f3e3b8"/><path d="M17 7v30M31 11v30" stroke="#d9c08a" stroke-width="2"/><path d="M5 11l12-4v30L5 41z" fill="#9ed3a2"/><path d="M31 11l12-4v30l-12 4z" fill="#8fd0e8"/><path d="M10 30c5-6 10 2 16-6s10-4 13-8" fill="none" stroke="#e2574c" stroke-width="2.4" stroke-dasharray="3 3"/><circle cx="37" cy="15" r="4.5" fill="#e2574c"/><circle cx="37" cy="15" r="1.8" fill="#fff"/></svg>',
    radio:'<svg viewBox="0 0 48 48"><path d="M14 14L34 6" stroke="#6b4a2a" stroke-width="2.6" stroke-linecap="round"/><rect x="5" y="14" width="38" height="27" rx="7" fill="#a8683a"/><rect x="5" y="14" width="38" height="8" rx="5" fill="#c4834e"/><circle cx="17" cy="30" r="8" fill="#5b3a20"/><circle cx="17" cy="30" r="5.5" fill="#7a5132"/><path d="M13 28h8M13 31h8M14 34h6" stroke="#3e2614" stroke-width="1.3"/><rect x="28" y="24" width="11" height="6" rx="2" fill="#f4d58a"/><circle cx="31" cy="35" r="2.6" fill="#f4c35a"/><circle cx="37" cy="35" r="2.6" fill="#f4c35a"/></svg>',
    guide:'<svg viewBox="0 0 48 48"><path d="M24 11c-6-4-13-4-19-2v30c6-2 13-2 19 2 6-4 13-4 19-2V9c-6-2-13-2-19 2z" fill="#3d8fc4"/><path d="M24 13c-5-3-11-3-16-1v25c5-1 11-1 16 2z" fill="#fbf3e2"/><path d="M24 13c5-3 11-3 16-1v25c-5-1-11-1-16 2z" fill="#f1e5c8"/><path d="M11 18h9M11 22h9M11 26h7M28 18h9M28 22h9M28 26h6" stroke="#c9b48a" stroke-width="1.6"/><path d="M24 13v26" stroke="#d6c39b" stroke-width="1.4"/><path d="M34 9v10l2.5-2 2.5 2V9z" fill="#e2574c"/></svg>',
    quests:'<svg viewBox="0 0 48 48"><rect x="9" y="8" width="30" height="36" rx="5" fill="#c8793a"/><rect x="12" y="12" width="24" height="29" rx="3" fill="#fbf3e2"/><rect x="18" y="5" width="12" height="7" rx="3" fill="#7a4a22"/><path d="M17 27l5 5 10-11" fill="none" stroke="#4caf50" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    gear:'<svg viewBox="0 0 48 48"><path d="M21 4h6l1 6 4 2 5-4 4 4-4 5 2 4 6 1v6l-6 1-2 4 4 5-4 4-5-4-4 2-1 6h-6l-1-6-4-2-5 4-4-4 4-5-2-4-6-1v-6l6-1 2-4-4-5 4-4 5 4 4-2z" fill="#6b6f7a"/><circle cx="24" cy="24" r="9" fill="#e9e6df"/><circle cx="24" cy="24" r="4.5" fill="#6b6f7a"/></svg>',
    cam:'<svg viewBox="0 0 48 48"><rect x="5" y="14" width="38" height="26" rx="6" fill="#3d6ea8"/><path d="M16 14l3-5h10l3 5z" fill="#2c548a"/><circle cx="24" cy="27" r="9.5" fill="#e9eef6"/><circle cx="24" cy="27" r="6.5" fill="#22446e"/><circle cx="22" cy="25" r="2" fill="#9cc4f0"/><rect x="34" y="18" width="5" height="3" rx="1" fill="#f4c35a"/></svg>',
    foot:'<svg viewBox="0 0 48 48" fill="#fff" opacity=".9"><ellipse cx="24" cy="30" rx="8" ry="10"/><circle cx="14" cy="17" r="3.6"/><circle cx="20" cy="12" r="3.8"/><circle cx="27.5" cy="11.5" r="3.8"/><circle cx="34" cy="16" r="3.6"/></svg>',
    pause:'<svg viewBox="0 0 48 48"><rect x="13" y="10" width="8" height="28" rx="3" fill="#7a4a22"/><rect x="27" y="10" width="8" height="28" rx="3" fill="#7a4a22"/></svg>',
    coin:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#e6a521"/><circle cx="24" cy="24" r="16" fill="#f7c843"/><circle cx="24" cy="24" r="11" fill="none" stroke="#e6a521" stroke-width="2.4"/><path d="M19 17c4-3 10-1 10 3" stroke="#fff3c4" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',
    pin:'<svg viewBox="0 0 48 48"><path d="M24 44S9 29 9 19a15 15 0 0130 0c0 10-15 25-15 25z" fill="#e2574c"/><circle cx="24" cy="19" r="6" fill="#fff"/></svg>',
    sun:'<svg viewBox="0 0 48 48"><g stroke="#f6a623" stroke-width="3.4" stroke-linecap="round"><path d="M24 3v6M24 39v6M3 24h6M39 24h6M9 9l4 4M35 35l4 4M9 39l4-4M35 13l4-4"/></g><circle cx="24" cy="24" r="10" fill="#fcc419"/></svg>',
    moon:'<svg viewBox="0 0 48 48"><path d="M30 6a18 18 0 1012 30A15 15 0 0130 6z" fill="#f4d58a"/></svg>',
    cafe:'<svg viewBox="0 0 48 48"><path d="M8 18h26v12a11 11 0 01-11 11h-4A11 11 0 018 30z" fill="#fbf3e2" stroke="#7a4a22" stroke-width="2.6"/><path d="M34 21h3a5 5 0 010 10h-3" fill="none" stroke="#7a4a22" stroke-width="2.6"/><path d="M15 6c-2 3 2 5 0 8M22 6c-2 3 2 5 0 8" stroke="#b98a5a" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
    tool:'<svg viewBox="0 0 48 48"><path d="M30 6a9 9 0 00-8 12L8 32a4 4 0 006 6l14-14a9 9 0 0012-8l-6 3-4-4 3-6z" fill="#f4d58a"/></svg>',
    kip:'<svg viewBox="0 0 64 64"><circle cx="15" cy="16" r="8" fill="#8a5a33"/><circle cx="49" cy="16" r="8" fill="#8a5a33"/><circle cx="15" cy="17" r="4.5" fill="#c99067"/><circle cx="49" cy="17" r="4.5" fill="#c99067"/><ellipse cx="32" cy="36" rx="23" ry="21" fill="#a36b3d"/><ellipse cx="32" cy="44" rx="13" ry="10" fill="#e3b98d"/><circle cx="23" cy="33" r="3.4" fill="#2b1a10"/><circle cx="41" cy="33" r="3.4" fill="#2b1a10"/><circle cx="24" cy="32" r="1.1" fill="#fff"/><circle cx="42" cy="32" r="1.1" fill="#fff"/><ellipse cx="32" cy="40" rx="3.6" ry="2.6" fill="#3b2416"/><path d="M27 45c3 3 7 3 10 0" stroke="#3b2416" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="18" cy="42" rx="4" ry="2.5" fill="#f08a7a" opacity=".55"/><ellipse cx="46" cy="42" rx="4" ry="2.5" fill="#f08a7a" opacity=".55"/></svg>'
  };
  const WX_ICON=['sun','sun','sun','sun','sun','sun','sun','sun'];
  const css=document.createElement('style');css.textContent=`
body.hud2{--h2wood:#a8703f;--h2wood2:#7a4a22;--h2cream:#fbf3e2;--h2cream2:#f3e3c3;--h2ink:#4a3020;--h2navy:#25324d;--h2gold:#f6c44f;--h2u:1px;
  --display:"Fredoka","Mitr",system-ui,sans-serif;--body:"Fredoka","Mitr",system-ui,sans-serif}
@media (max-height:520px),(max-width:700px){body.hud2{--h2u:.68px}}
@media (max-height:400px){body.hud2{--h2u:.6px}}
/* old HUD pieces stay in the page but out of sight */
body.hud2 #hud .leftcol,body.hud2 #hud .right,body.hud2 #trackBar,body.hud2 #joyHint,body.hud2 #movePad .k,body.hud2 #movePad .tip{display:none!important}
#hud2{position:fixed;inset:0;pointer-events:none;z-index:7;font-family:"Fredoka","Mitr",system-ui,sans-serif;color:var(--h2ink)}
#hud2[hidden]{display:none!important}#hud2 *{box-sizing:border-box}
#hud2 .pb{pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent}
#hud2 svg{display:block;width:100%;height:100%}
/* round map in a wood ring */
#h2ring{position:absolute;left:calc(env(safe-area-inset-left,0px) + 10px);top:calc(env(safe-area-inset-top,0px) + 10px);width:calc(var(--h2u)*158);height:calc(var(--h2u)*158);border-radius:50%;
  background:radial-gradient(circle,#d49a5e 0 62%,#9b6232 63% 100%);box-shadow:0 0 0 calc(var(--h2u)*3) #6e4220,0 calc(var(--h2u)*5) calc(var(--h2u)*12) rgba(0,0,0,.35);padding:calc(var(--h2u)*9);z-index:2}
#h2ring canvas#mm{width:100%!important;height:100%!important;margin:0!important;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(0,0,0,.15)!important;display:block;pointer-events:auto;cursor:pointer}
#h2ring .n{position:absolute;left:50%;top:calc(var(--h2u)*-9);transform:translateX(-50%);width:calc(var(--h2u)*26);height:calc(var(--h2u)*26);border-radius:50%;background:var(--h2cream);border:calc(var(--h2u)*3) solid #6e4220;
  font:700 calc(var(--h2u)*13)/1 Fredoka,sans-serif;color:var(--h2wood2);display:grid;place-items:center}
#h2ring .fl{position:absolute;width:calc(var(--h2u)*26);height:calc(var(--h2u)*26);pointer-events:none}
/* pills */
#h2pills{position:absolute;left:calc(env(safe-area-inset-left,0px) + var(--h2u)*150);top:calc(env(safe-area-inset-top,0px) + var(--h2u)*18);display:grid;gap:calc(var(--h2u)*7);justify-items:start;z-index:1}
.h2pill{display:flex;align-items:center;gap:calc(var(--h2u)*7);height:calc(var(--h2u)*38);padding:0 calc(var(--h2u)*16) 0 calc(var(--h2u)*14);border-radius:999px;background:linear-gradient(#fdf6e7,#f1e2c1);
  border:calc(var(--h2u)*3) solid #b07a45;box-shadow:0 calc(var(--h2u)*3) 0 #7a4a22,0 calc(var(--h2u)*4) calc(var(--h2u)*10) rgba(0,0,0,.25);font-weight:600;font-size:calc(var(--h2u)*18);white-space:nowrap;color:var(--h2ink)}
.h2pill i{width:calc(var(--h2u)*24);height:calc(var(--h2u)*24);flex:none;font-style:normal;display:grid;place-items:center;font-size:calc(var(--h2u)*19)}
.h2pill.sm{font-size:calc(var(--h2u)*14);height:calc(var(--h2u)*30)}
.h2pill.cafe{background:linear-gradient(#e9f7dd,#cfeab9);border-color:#6fa257;box-shadow:0 calc(var(--h2u)*3) 0 #4c7a3a}
.h2pill.low{background:linear-gradient(#ffe7df,#f8c7b8);border-color:#d0674e}
/* quest card */
#h2quest{position:absolute;left:calc(env(safe-area-inset-left,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + var(--h2u)*186);width:calc(var(--h2u)*340);padding:calc(var(--h2u)*12) calc(var(--h2u)*16) calc(var(--h2u)*12) calc(var(--h2u)*14);
  border-radius:calc(var(--h2u)*16);background:linear-gradient(#fdf7ea,#f4e6c8);border:calc(var(--h2u)*3) solid #c09060;box-shadow:inset 0 0 0 calc(var(--h2u)*2) #fffaf0,0 calc(var(--h2u)*4) 0 #8a5a30,0 calc(var(--h2u)*6) calc(var(--h2u)*14) rgba(0,0,0,.28)}
#h2quest .hd{display:flex;align-items:center;gap:calc(var(--h2u)*9)}
#h2quest .hd i{width:calc(var(--h2u)*34);height:calc(var(--h2u)*34);flex:none}
#h2quest .hd b{font-size:calc(var(--h2u)*19);font-weight:700;line-height:1.15;color:#3d2717}
#h2quest ul{list-style:none;margin:calc(var(--h2u)*8) 0 0;padding:0;display:grid;gap:calc(var(--h2u)*5)}
#h2quest li{display:grid;grid-template-columns:calc(var(--h2u)*24) 1fr;gap:calc(var(--h2u)*8);align-items:center;font-size:calc(var(--h2u)*15.5);font-weight:500;line-height:1.2;color:#4a3020}
#h2quest li .ck{width:calc(var(--h2u)*22);height:calc(var(--h2u)*22);border-radius:50%;border:calc(var(--h2u)*2.5) solid #8a7058;background:#fffaf0;display:grid;place-items:center}
#h2quest li.done .ck{background:#4cae4f;border-color:#2f8a35;color:#fff;font-weight:700;font-size:calc(var(--h2u)*14)}
#h2quest li.next span{font-weight:600}
#h2quest .tg{position:absolute;right:calc(var(--h2u)*-17);top:50%;transform:translateY(-50%);width:calc(var(--h2u)*32);height:calc(var(--h2u)*32);border-radius:50%;background:#7a5a3a;color:#fff;border:calc(var(--h2u)*2) solid #fdf6e7;
  display:grid;place-items:center;font:700 calc(var(--h2u)*16)/1 Fredoka,sans-serif;box-shadow:0 2px 5px rgba(0,0,0,.3)}
#h2quest.min ul,#h2quest.min .obj{display:none}#h2quest.min{width:auto;max-width:calc(var(--h2u)*340);padding-right:calc(var(--h2u)*26)}
#h2quest .obj{margin-top:calc(var(--h2u)*8);padding-top:calc(var(--h2u)*7);border-top:calc(var(--h2u)*1.5) dashed #d4b88f;font-size:calc(var(--h2u)*13.5);color:#7a5a3a;line-height:1.25}
#h2quest .go{margin-top:calc(var(--h2u)*7);font-size:calc(var(--h2u)*14.5);font-weight:600;color:#2f6f9a}
#h2quest .carry{display:inline-block;margin-top:calc(var(--h2u)*6);padding:calc(var(--h2u)*3) calc(var(--h2u)*10);border-radius:999px;background:#ffe7a6;color:#6a4310;font-size:calc(var(--h2u)*13.5);font-weight:600}
/* tracking banner */
#h2track{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + var(--h2u)*14);transform:translateX(-50%);min-width:calc(var(--h2u)*250);max-width:min(calc(var(--h2u)*420),40vw);text-align:center;
  padding:calc(var(--h2u)*20) calc(var(--h2u)*22) calc(var(--h2u)*10);border-radius:calc(var(--h2u)*14);background:rgba(30,40,60,.88);border:calc(var(--h2u)*2) solid rgba(255,255,255,.18);color:#fff;box-shadow:0 calc(var(--h2u)*4) calc(var(--h2u)*12) rgba(0,0,0,.3)}
#h2track .tab{position:absolute;left:50%;top:calc(var(--h2u)*-14);transform:translateX(-50%);display:flex;align-items:center;gap:calc(var(--h2u)*7);padding:calc(var(--h2u)*5) calc(var(--h2u)*16);border-radius:calc(var(--h2u)*10);
  background:#25324d;border:calc(var(--h2u)*2) solid rgba(255,255,255,.2);color:var(--h2gold);font-weight:700;font-size:calc(var(--h2u)*16);white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
#h2track .tab i{width:calc(var(--h2u)*18);height:calc(var(--h2u)*18);flex:none}
#h2track b{display:block;font-size:calc(var(--h2u)*17);font-weight:600;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#h2track span{display:block;font-size:calc(var(--h2u)*14.5);opacity:.92;margin-top:calc(var(--h2u)*2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* top right */
#h2tr{position:absolute;right:calc(env(safe-area-inset-right,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + var(--h2u)*14);display:flex;gap:calc(var(--h2u)*10);align-items:center}
#h2coins{height:calc(var(--h2u)*50);padding:0 calc(var(--h2u)*20) 0 calc(var(--h2u)*6);gap:calc(var(--h2u)*8);background:linear-gradient(#8a5a33,#6b4224);border-color:#4e2e15;color:#fff;font-size:calc(var(--h2u)*22);box-shadow:0 calc(var(--h2u)*3) 0 #3d230f,0 4px 10px rgba(0,0,0,.25)}
#h2coins i{width:calc(var(--h2u)*38);height:calc(var(--h2u)*38)}
.h2rb{width:calc(var(--h2u)*58);height:calc(var(--h2u)*58);border-radius:50%;padding:calc(var(--h2u)*10);background:radial-gradient(circle at 50% 40%,#fdf6e7,#ecd9b3);border:calc(var(--h2u)*3) solid #a8703f;
  box-shadow:0 calc(var(--h2u)*3) 0 #6e4220,0 4px 10px rgba(0,0,0,.25);position:relative}
.h2rb:active,.h2sq:active,#h2photo:active{transform:translateY(2px)}
/* bottom-left square buttons */
#h2bl{position:absolute;left:calc(env(safe-area-inset-left,0px) + 12px);bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*14);display:flex;gap:calc(var(--h2u)*14)}
.h2sq{width:calc(var(--h2u)*92);height:calc(var(--h2u)*100);border-radius:calc(var(--h2u)*26);background:linear-gradient(#fdf6e7,#eedcb6);border:calc(var(--h2u)*4) solid #a8703f;box-shadow:inset 0 0 0 calc(var(--h2u)*2) #fffaf0,0 calc(var(--h2u)*4) 0 #6e4220,0 6px 12px rgba(0,0,0,.25);
  display:grid;grid-template-rows:1fr auto;justify-items:center;padding:calc(var(--h2u)*9) 0 calc(var(--h2u)*7);position:relative}
.h2sq i{width:calc(var(--h2u)*50);height:calc(var(--h2u)*50);display:block}
.h2sq b{font-size:calc(var(--h2u)*17);font-weight:600;color:#4a3020;line-height:1}
.h2badge{position:absolute;right:calc(var(--h2u)*-6);top:calc(var(--h2u)*-6);min-width:calc(var(--h2u)*26);height:calc(var(--h2u)*26);border-radius:999px;background:#e2463c;color:#fff;border:calc(var(--h2u)*2.5) solid #fff;font:700 calc(var(--h2u)*14)/1 Fredoka,sans-serif;display:grid;place-items:center;padding:0 4px}
.h2fl{position:absolute;pointer-events:none;width:calc(var(--h2u)*22);height:calc(var(--h2u)*22)}
/* bottom right: photo + walk stick */
#h2photo{position:absolute;right:calc(env(safe-area-inset-right,0px) + var(--h2u)*196);bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*24);width:calc(var(--h2u)*112);height:calc(var(--h2u)*112);border-radius:50%;
  background:radial-gradient(circle at 50% 40%,#fdf6e7,#ecd9b3);border:calc(var(--h2u)*4) solid #a8703f;box-shadow:inset 0 0 0 calc(var(--h2u)*2) #fffaf0,0 calc(var(--h2u)*4) 0 #6e4220,0 6px 12px rgba(0,0,0,.25);display:grid;grid-template-rows:1fr auto;justify-items:center;padding:calc(var(--h2u)*14) 0 calc(var(--h2u)*14)}
#h2photo i{width:calc(var(--h2u)*52);height:calc(var(--h2u)*52)}#h2photo b{font-size:calc(var(--h2u)*18);font-weight:600}
body.hud2 #movePad{left:auto!important;right:calc(env(safe-area-inset-right,0px) + var(--h2u)*14)!important;bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*14)!important;width:calc(var(--h2u)*172)!important;height:calc(var(--h2u)*172)!important;
  background:radial-gradient(circle,rgba(60,70,60,.42) 0 66%,rgba(40,48,40,.5) 67%)!important;box-shadow:0 0 0 calc(var(--h2u)*5) #a8703f,0 0 0 calc(var(--h2u)*8) #6e4220,0 6px 14px rgba(0,0,0,.3)!important}
body.hud2 #movePad .nub{width:calc(var(--h2u)*70)!important;height:calc(var(--h2u)*70)!important;margin:calc(var(--h2u)*-35) 0 0 calc(var(--h2u)*-35)!important;background:rgba(255,255,255,.16)!important;box-shadow:0 0 0 calc(var(--h2u)*2) rgba(255,255,255,.35)!important;
  display:grid;place-items:center;padding:calc(var(--h2u)*12)}
body.hud2 #movePad .nub svg{width:100%;height:100%}
body.hud2 #movePad .keys{position:absolute;left:0;right:0;top:calc(var(--h2u)*-24);text-align:center;font:600 calc(var(--h2u)*12) Fredoka,sans-serif;color:#fff;text-shadow:0 1px 2px #000}
/* action, ride, friend and camera buttons as wood rounds */
body.hud2 #camBtn{display:none!important}
body.hud2 #act{right:calc(env(safe-area-inset-right,0px) + var(--h2u)*42)!important;bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*206)!important;width:calc(var(--h2u)*116)!important;height:calc(var(--h2u)*116)!important;
  background:radial-gradient(circle at 50% 38%,#ffd86b,#f2a93b)!important;border:calc(var(--h2u)*4) solid #a8641f!important;box-shadow:0 calc(var(--h2u)*4) 0 #6e3d10,0 6px 14px rgba(0,0,0,.3)!important;color:#4a2a08!important;font-family:Fredoka,Mitr,sans-serif!important;font-weight:700!important;font-size:calc(var(--h2u)*17)!important}
body.hud2 #act.off{filter:grayscale(.5) brightness(.95);opacity:.8}
body.hud2 #act .key{color:#7a4a12!important;border-color:rgba(122,74,18,.4)!important;background:rgba(255,255,255,.35)!important}
body.hud2 #rideBtn,body.hud2 #frBtn{width:calc(var(--h2u)*72)!important;height:calc(var(--h2u)*72)!important;background:radial-gradient(circle at 50% 40%,#fdf6e7,#ecd9b3)!important;border:calc(var(--h2u)*3) solid #a8703f!important;
  box-shadow:0 calc(var(--h2u)*3) 0 #6e4220,0 4px 10px rgba(0,0,0,.25)!important;color:#4a3020!important;font-family:Fredoka,Mitr,sans-serif!important;font-weight:600!important;font-size:calc(var(--h2u)*14)!important}
body.hud2 #rideBtn small,body.hud2 #frBtn small{color:#8a6a4a!important}
body.hud2 #rideBtn{right:calc(env(safe-area-inset-right,0px) + var(--h2u)*216)!important;bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*150)!important}
body.hud2 #frBtn{right:calc(env(safe-area-inset-right,0px) + var(--h2u)*300)!important;bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*44)!important;border-color:#e0708a!important;color:#a23a5a!important}
body.hud2 #rot{right:calc(env(safe-area-inset-right,0px) + 10px)!important;bottom:auto!important;top:calc(env(safe-area-inset-top,0px) + var(--h2u)*84)!important;grid-template-columns:repeat(4,calc(var(--h2u)*40))!important;gap:calc(var(--h2u)*6)!important}
body.hud2 #rot button{width:calc(var(--h2u)*40)!important;height:calc(var(--h2u)*40)!important;border-radius:50%!important;background:rgba(253,246,231,.92)!important;border:calc(var(--h2u)*2.5) solid #a8703f!important;color:#6e4220!important;font-size:calc(var(--h2u)*18)!important;padding:0!important}
/* dialogue on parchment */
@media (min-height:521px){body.hud2 #dlg:not([style*=top]){bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*136)!important;max-width:min(760px,calc(100vw - 2*var(--h2u)*420))!important;min-width:min(520px,90vw)}}
body.hud2 #dlg{background:linear-gradient(#fdf7ea,#f4e6c8)!important;border:calc(var(--h2u)*3) solid #b07a45!important;border-radius:calc(var(--h2u)*18)!important;color:#3d2717!important;box-shadow:inset 0 0 0 2px #fffaf0,0 4px 0 #7a4a22,0 8px 18px rgba(0,0,0,.3)!important;font-family:Fredoka,Mitr,sans-serif!important}
body.hud2 #dlg .who{background:#7a4a22!important;color:#ffe6a8!important;border:none!important;border-radius:999px!important;font-family:Fredoka,Mitr,sans-serif!important;font-weight:700!important;padding:3px 14px!important}
body.hud2 #dlg p{color:#3d2717!important;font-weight:500}body.hud2 #dlg .more{color:#a8703f!important}
/* toast as a cream pill */
body.hud2 #toast{z-index:9!important;background:linear-gradient(#fdf7ea,#f4e6c8)!important;border:3px solid #b07a45!important;border-radius:20px!important;color:#3d2717!important;font-family:Fredoka,Mitr,sans-serif!important;font-weight:600!important;box-shadow:0 4px 0 #7a4a22,0 8px 18px rgba(0,0,0,.3)!important}
/* ---- panels (every overlay but the title/save screens) in cream cards with a wood tab ---- */
body.hud2 .overlay:not(.ovTitle) .card{--cream:#4a3020;--muted:#8a7058;--gold:#c27a1e;--gold-dim:#c9a77a;--sea:#2f86b0;--leaf:#3f9a46;--coral:#d4563a;--panel:#fdf6e7;--panel-solid:#fdf6e7;
  background:linear-gradient(#fffaf0,#f7ebd1)!important;border:calc(var(--h2u)*4) solid #c09060!important;border-radius:calc(var(--h2u)*24)!important;color:#4a3020!important;
  box-shadow:inset 0 0 0 calc(var(--h2u)*3) #fffdf6,0 calc(var(--h2u)*6) 0 #8a5a30,0 12px 30px rgba(0,0,0,.35)!important;font-family:Fredoka,Mitr,sans-serif!important;padding-top:calc(var(--h2u)*34)!important;position:relative;overflow:visible!important;color-scheme:light}
body.hud2 .overlay:not(.ovTitle) .card>h2:first-of-type,body.hud2 .overlay:not(.ovTitle) .card>.eyebrow+h2{position:relative;display:inline-flex;align-items:center;gap:8px;margin:calc(var(--h2u)*-58) 0 calc(var(--h2u)*12) calc(var(--h2u)*-10)!important;
  padding:calc(var(--h2u)*6) calc(var(--h2u)*26) calc(var(--h2u)*7) calc(var(--h2u)*20);border-radius:calc(var(--h2u)*14) calc(var(--h2u)*28) calc(var(--h2u)*28) calc(var(--h2u)*14);background:linear-gradient(#b7814b,#8e5a2c);
  color:#fff7e0!important;text-shadow:0 2px 0 #5a3414;font:700 calc(var(--h2u)*28)/1.1 Fredoka,Mitr,sans-serif!important;box-shadow:0 calc(var(--h2u)*4) 0 #5a3414,0 6px 12px rgba(0,0,0,.25);max-width:calc(100% - 10px)}
body.hud2 .overlay:not(.ovTitle) .card .eyebrow{color:#a07a52!important;letter-spacing:.06em;font-family:Fredoka,Mitr,sans-serif!important;font-weight:600;font-size:12px;text-transform:uppercase;margin-bottom:calc(var(--h2u)*34)}
body.hud2 .overlay:not(.ovTitle) .card p,body.hud2 .overlay:not(.ovTitle) .card li,body.hud2 .overlay:not(.ovTitle) .card .bgE,body.hud2 .overlay:not(.ovTitle) .card label{color:#4a3020}
body.hud2 .overlay:not(.ovTitle) .btn{border-radius:999px!important;background:linear-gradient(#ffd86b,#f4b23a)!important;border:2px solid #c2861e!important;color:#4a2a08!important;box-shadow:0 3px 0 #9a6414!important;font-family:Fredoka,Mitr,sans-serif!important;font-weight:700!important}
body.hud2 .overlay:not(.ovTitle) .btn.ghost{background:#fffaf0!important;border-color:#c9a77a!important;color:#6e4220!important;box-shadow:0 3px 0 #c9a77a!important}
body.hud2 .overlay:not(.ovTitle) .qtabs{gap:6px!important}
body.hud2 .overlay:not(.ovTitle) .qtab,body.hud2 .overlay:not(.ovTitle) .qtabs button{border-radius:999px!important;background:#f1e2c1!important;border:2px solid #dcc49b!important;color:#6e4a2a!important;font-family:Fredoka,Mitr,sans-serif!important;font-weight:600!important}
body.hud2 .overlay:not(.ovTitle) .qtab.on,body.hud2 .overlay:not(.ovTitle) .qtabs button.on{background:linear-gradient(#ffd86b,#f4b23a)!important;border-color:#c2861e!important;color:#4a2a08!important}
body.hud2 .overlay:not(.ovTitle) .card input[type=range]{accent-color:#e0952e}
body.hud2 .overlay:not(.ovTitle) .wi,body.hud2 .overlay:not(.ovTitle) .card .rdList>*,body.hud2 .overlay:not(.ovTitle) .card .gdBody>*{border-color:#e2cfa8!important}
body.hud2 .overlay:not(.ovTitle) .card [style*="color:#fff"],body.hud2 .overlay:not(.ovTitle) .card [style*="color: #fff"]{color:#4a3020!important}
body.hud2 .overlay .card.h2tabbed{padding-top:calc(var(--h2u)*58)!important}
body.hud2 #questOv .card>.h2tab{grid-column:auto!important}
body.hud2 .overlay .card.h2tabbed>.eyebrow{display:none!important}
body.hud2 .overlay .card.h2tabbed>h2{background:none!important;box-shadow:none!important;color:#3d2717!important;text-shadow:none!important;font:700 calc(var(--h2u)*24)/1.2 Fredoka,Mitr,sans-serif!important;margin:0 0 8px!important;padding:0!important;display:block!important}
body.hud2 #bagOv .card.h2tabbed>h2,body.hud2 #guideOv .card.h2tabbed>h2{display:none!important}
body.hud2 .h2tab{position:absolute;left:calc(var(--h2u)*18);top:calc(var(--h2u)*-26);display:flex;align-items:center;gap:calc(var(--h2u)*10);padding:calc(var(--h2u)*7) calc(var(--h2u)*30) calc(var(--h2u)*8) calc(var(--h2u)*14);
  border-radius:calc(var(--h2u)*16) calc(var(--h2u)*30) calc(var(--h2u)*30) calc(var(--h2u)*16);background:linear-gradient(#b7814b,#8e5a2c);color:#fff7e0;text-shadow:0 2px 0 #5a3414;font:700 calc(var(--h2u)*28)/1 Fredoka,Mitr,sans-serif;box-shadow:0 calc(var(--h2u)*4) 0 #5a3414,0 6px 12px rgba(0,0,0,.25);z-index:2}
body.hud2 .h2tab i{width:calc(var(--h2u)*40);height:calc(var(--h2u)*40);display:block;background:#fdf6e7;border-radius:50%;padding:calc(var(--h2u)*5);box-shadow:0 0 0 calc(var(--h2u)*3) #d9a15c}
body.hud2 .h2tab svg{width:100%;height:100%;display:block}
body.hud2 .overlay .card{margin-top:calc(var(--h2u)*30)}
/* quest log: list on the left, the chosen quest on the right (wide screens) */
@media (min-width:760px){body.hud2 #questOv .card{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);column-gap:22px;max-width:min(980px,94vw)!important;width:94vw}
  body.hud2 #questOv .card>*{grid-column:2}body.hud2 #questOv .card>h2:first-of-type{grid-column:1/3}body.hud2 #questOv #qEyebrow{grid-column:1/3}
  body.hud2 #questOv #qTabs{grid-column:1;grid-row:3/span 7;display:flex!important;flex-direction:column;align-items:stretch;max-height:60vh;overflow:auto;align-self:start}
  body.hud2 #questOv #qTabs .qtab{border-radius:14px!important;text-align:left;padding:12px 14px!important;font-size:15px}}
body.hud2 #questOv .qsteps li{color:#4a3020}body.hud2 #questOv .qstatus{background:#ffd86b;color:#4a2a08;border-radius:999px;padding:2px 10px;font-size:13px;margin-left:8px}
body.hud2 #questOv #qTitle{background:none!important;box-shadow:none!important;color:#3d2717!important;text-shadow:none!important;font:700 22px Fredoka,Mitr,sans-serif!important;margin:0 0 4px!important;padding:0!important;display:block}
/* menu sheet (Settings) as a cream card in the middle */
body.hud2 #menuSheet{left:50%!important;right:auto!important;top:50%!important;transform:translate(-50%,-50%);width:min(560px,calc(100vw - 30px))!important;background:linear-gradient(#fffaf0,#f7ebd1)!important;border:4px solid #c09060!important;border-radius:22px!important;
  box-shadow:inset 0 0 0 3px #fffdf6,0 6px 0 #8a5a30,0 12px 30px rgba(0,0,0,.35)!important;padding:16px!important}
body.hud2 #menuSheet .grid{grid-template-columns:repeat(3,1fr)!important}
body.hud2 #menuSheet h4{color:#7a4a22!important;font:700 15px Fredoka,Mitr,sans-serif!important}
body.hud2 #menuSheet .hudBtn{background:#fffaf0!important;border:2px solid #dcc49b!important;border-radius:14px!important;color:#4a3020!important;font:600 13px Fredoka,Mitr,sans-serif!important;box-shadow:0 2px 0 #dcc49b!important}
/* ring menu round Kip */
#h2wheel{position:fixed;inset:0;z-index:60;display:none;background:rgba(30,25,15,.28)}
#h2wheel.on{display:block}
#h2wheel .w{position:absolute;left:50%;top:50%;width:calc(var(--h2u)*400);height:calc(var(--h2u)*400);transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(253,246,231,.95) 0 30%,rgba(253,246,231,.78) 31% 70%,transparent 71%)}
#h2wheel .c{position:absolute;left:50%;top:50%;width:calc(var(--h2u)*124);height:calc(var(--h2u)*124);transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle at 50% 40%,#fdf6e7,#ecd9b3);border:calc(var(--h2u)*4) solid #a8703f;padding:calc(var(--h2u)*14);box-shadow:0 4px 0 #6e4220,0 8px 18px rgba(0,0,0,.25);cursor:pointer}
#h2wheel .it{position:absolute;width:calc(var(--h2u)*104);height:calc(var(--h2u)*104);transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle at 50% 40%,#fffaf0,#f1e2c1);border:calc(var(--h2u)*3) solid #c09060;
  box-shadow:0 3px 0 #8a5a30,0 6px 12px rgba(0,0,0,.2);display:grid;grid-template-rows:1fr auto;justify-items:center;padding:calc(var(--h2u)*12) 0 calc(var(--h2u)*12);cursor:pointer;font:600 calc(var(--h2u)*16)/1 Fredoka,Mitr,sans-serif;color:#4a3020}
#h2wheel .it i{width:calc(var(--h2u)*46);height:calc(var(--h2u)*46)}
#h2wheel .it:active{transform:translate(-50%,-48%)}
/* phones: tighter layout */
@media (max-height:520px),(max-width:700px){#h2quest li{font-size:calc(var(--h2u)*17)}#h2quest .hd b{font-size:calc(var(--h2u)*21)}.h2pill{font-size:calc(var(--h2u)*20)}}
@media (max-width:900px){#h2track{max-width:34vw}}
@media (max-height:520px){#h2quest .obj{display:none}}
`;document.head.appendChild(css);
  // ---- build ----
  const H=document.createElement('div');H.id='hud2';H.hidden=true;H.setAttribute('aria-label','Game HUD');
  const flower='<svg viewBox="0 0 24 24"><g fill="#f58fa0"><circle cx="12" cy="6" r="4.4"/><circle cx="18" cy="10.5" r="4.4"/><circle cx="15.5" cy="17.5" r="4.4"/><circle cx="8.5" cy="17.5" r="4.4"/><circle cx="6" cy="10.5" r="4.4"/></g><circle cx="12" cy="12" r="3.4" fill="#ffd34f"/></svg>';
  H.innerHTML=
    '<div id="h2ring"><span class="n">N</span><span class="fl" style="left:-4px;bottom:22%">'+flower+'</span><span class="fl" style="left:12%;bottom:-6px;transform:scale(.8)">'+flower+'</span></div>'+
    '<div id="h2pills"><div class="h2pill" id="h2time"><i></i><span></span></div><div class="h2pill" id="h2place"><i>'+I.pin+'</i><span></span></div><div class="h2pill pb" id="h2wx"><i></i><span></span></div></div>'+
    '<div id="h2quest" class="pb"><div class="hd"><i>'+I.guide+'</i><b></b></div><ul></ul><div class="carry" hidden></div><div class="go" hidden></div><div class="obj"></div><span class="tg" title="Show or hide">‹</span></div>'+
    '<div id="h2track" class="pb" hidden><div class="tab"><i>'+I.tool+'</i><span class="tt"></span></div><b></b><span class="st"></span></div>'+
    '<div id="h2tr"><div class="h2pill pb" id="h2coins"><i>'+I.coin+'</i><span>0</span></div><div class="h2rb pb" id="h2pause" title="Pause" aria-label="Pause">'+I.pause+'</div><div class="h2rb pb" id="h2gear" title="Menu" aria-label="Menu">'+I.gear+'</div></div>'+
    '<div id="h2bl">'+[['bag','Bag'],['map','Map'],['radio','Radio'],['guide','Guide']].map(([k,t],i)=>'<div class="h2sq pb" data-k="'+k+'"><i>'+I[k]+'</i><b>'+t+'</b>'+(i===0?'<span class="h2badge" hidden></span><span class="h2fl" style="left:-8px;bottom:-6px">'+flower+'</span>':i===3?'<span class="h2fl" style="right:-8px;top:-6px">'+flower+'</span>':'')+'</div>').join('')+'</div>'+
    '<div id="h2photo" class="pb"><i>'+I.cam+'</i><b>Photo</b><span class="h2fl" style="left:-6px;top:4px">'+flower+'</span><span class="h2fl" style="right:-2px;bottom:-4px;transform:scale(.8)">'+flower+'</span></div>';
  app.appendChild(H);
  // the minimap canvas moves into the ring (its click handler moves with it)
  const mm=document.getElementById('mm');if(mm)H.querySelector('#h2ring').appendChild(mm);
  // the walk stick shows a footprint
  const pad=document.getElementById('movePad');if(pad){const nub=pad.querySelector('.nub');if(nub)nub.innerHTML=I.foot;if(!matchMedia('(pointer:coarse)').matches){const k=document.createElement('div');k.className='keys';k.textContent='W A S D';pad.appendChild(k);}}
  // ring menu
  const W=document.createElement('div');W.id='h2wheel';const R=150;
  const items=[['quests','Quests',-90],['bag','Bag',-30],['radio','Radio',30],['guide','Guide',90],['gear','Settings',150],['map','Map',210]];
  W.innerHTML='<div class="w">'+items.map(([k,t,a])=>{const x=50+Math.cos(a*Math.PI/180)*R/4,y=50+Math.sin(a*Math.PI/180)*R/4;return '<div class="it" data-k="'+k+'" style="left:'+x+'%;top:'+y+'%"><i>'+I[k]+'</i><span>'+t+'</span></div>';}).join('')+'<div class="c" title="Close">'+I.kip+'</div></div>';
  document.body.appendChild(W);
  const click=id=>{const b=document.getElementById(id);if(b){b.click();return true;}return false;};
  const openSheet=()=>{const mb=document.getElementById('menuBtn');if(mb)mb.click();};
  const DO={bag:()=>click('bagBtn'),map:()=>{try{openMap();}catch(e){}},radio:()=>click('radioBtn'),guide:()=>click('guideBtn'),quests:()=>click('questBtn'),gear:()=>openSheet()};
  const wheel=on=>W.classList.toggle('on',on);
  W.addEventListener('click',e=>{const it=e.target.closest('.it');wheel(false);if(it&&DO[it.dataset.k])setTimeout(DO[it.dataset.k],0);});
  H.querySelectorAll('.h2sq').forEach(b=>b.addEventListener('click',()=>DO[b.dataset.k]&&DO[b.dataset.k]()));
  H.querySelector('#h2gear').addEventListener('click',()=>wheel(true));
  H.querySelector('#h2pause').addEventListener('click',()=>click('pauseBtn'));
  H.querySelector('#h2coins').addEventListener('click',()=>click('cafeBtn'));
  H.querySelector('#h2wx').addEventListener('click',()=>click('wxBtn'));
  H.querySelector('#h2photo').addEventListener('click',()=>click('camBtn'));
  H.querySelector('#h2track').addEventListener('click',()=>{try{openQuest(S.track);}catch(e){}});
  const qc=H.querySelector('#h2quest');let qMin=false;try{qMin=localStorage.getItem('qc-hud2-qmin')==='1';}catch(e){}
  qc.addEventListener('click',e=>{if(e.target.closest('.tg')){qMin=!qMin;try{localStorage.setItem('qc-hud2-qmin',qMin?'1':'0');}catch(_){}e.stopPropagation();draw(true);return;}try{openQuest('main');}catch(_){}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')wheel(false);});
  // ---- read the game state ----
  const ZNH={island:'Rottnest Island',sp:'South Perth',hi:'Heirisson Island',vp:'Victoria Park',freo:'Fremantle',cbd:'Perth CBD',air:'Perth Airport',srp:'Serpentine Falls'};
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const txt=(el,s)=>{if(el.textContent!==s)el.textContent=s;};
  let last='';
  function draw(force){
    const vis=running&&!overlay&&!(document.getElementById('hud')||{}).hidden&&!(typeof SHOT!=='undefined'&&SHOT)&&!(typeof VISIT!=='undefined'&&VISIT);
    if(H.hidden===vis)H.hidden=!vis;if(!vis)return;
    const t=S.time||0,hh=Math.floor(t/60)%24,mi=Math.floor(t%60);const night=hh<6||hh>=19;
    const tm=(typeof dayLabel==='function'?dayLabel():'Day '+S.day)+'  '+hh+':'+(mi<10?'0':'')+mi;
    let zn='island';try{zn=zoneOf(player.x);}catch(e){}if(player.x>1700&&player.x<1860)zn='srp';
    const Wx=(typeof WEATHERS!=='undefined'&&WEATHERS[S.wx||0])||{icon:'☀',label:''};
    let q=null,tq=null;try{const L=QUESTS().filter(x=>x.open);q=L.find(x=>x.id==='main')||L[0];tq=L.find(x=>x.id===S.track);}catch(e){}
    const ph=(()=>{try{return phase();}catch(e){return'';}})();
    const st=Math.round(S.stamina==null?100:S.stamina);
    const tg=typeof curQuest!=='undefined'?curQuest:null;const dist=tg?Math.round(Math.hypot(tg.x-player.x,tg.z-player.z)*10):null;
    const obj=(()=>{try{return objective();}catch(e){return'';}})();
    const key=[tm,zn,S.wx,S.temp,Math.floor(S.coins),q&&JSON.stringify(q.steps),q&&q.title,tq&&tq.id,tq&&JSON.stringify(tq.steps),dist,tg&&tg.label,ph,st,qMin,player.carry,obj,LANG].join('|');
    if(key===last&&!force)return;last=key;
    // pills
    const ti=H.querySelector('#h2time');ti.querySelector('i').innerHTML=night?I.moon:I.sun;txt(ti.querySelector('span'),tm);
    ti.classList.toggle('cafe',ph==='cafe');
    txt(H.querySelector('#h2place span'),trS(ZNH[zn]||ZN&&ZN[zn]||'Rottnest Island'));
    const wx=H.querySelector('#h2wx');if(wx.dataset.ic!==Wx.icon){wx.dataset.ic=Wx.icon;const ic=wx.querySelector('i');if(/☀/.test(Wx.icon))ic.innerHTML=I.sun;else ic.textContent=Wx.icon;}txt(wx.querySelector('span'),(S.temp!=null?S.temp:25)+'°C');
    wx.classList.toggle('low',st<=30);if(st<=30){txt(wx.querySelector('span'),(S.temp!=null?S.temp:25)+'°C · '+trS('Stamina')+' '+st+'%');}
    // story card
    if(q){qc.hidden=false;qc.classList.toggle('min',qMin);txt(qc.querySelector('.hd b'),trS(q.title));const nx=q.steps.findIndex(x=>!x[1]);
      const steps=q.steps.map((x,i)=>({s:x[0],d:!!x[1],n:i===nx}));let show=steps;if(steps.length>4){const a=Math.max(0,Math.min(nx<0?steps.length-4:nx-1,steps.length-4));show=steps.slice(a,a+4);}
      qc.querySelector('ul').innerHTML=show.map(x=>'<li class="'+(x.d?'done':x.n?'next':'')+'"><span class="ck">'+(x.d?'✓':'')+'</span><span>'+esc(trS(x.s))+'</span></li>').join('');
      txt(qc.querySelector('.tg'),qMin?'›':'‹');}else qc.hidden=true;
    const cr=qc.querySelector('.carry');cr.hidden=!player.carry;if(player.carry){try{txt(cr,'☕ '+trS('Carrying: '+ITEMS[player.carry].name));}catch(e){}}
    txt(qc.querySelector('.obj'),obj?trS(obj):'');qc.querySelector('.obj').hidden=!obj;
    // tracking banner
    const tb=H.querySelector('#h2track');const show=tq&&!(q&&tq.id===q.id);
    {const go=qc.querySelector('.go');const on=q&&tq&&tq.id===q.id&&tg&&dist!=null;go.hidden=!on;if(on)txt(go,'📍 '+trS(tg.label||'')+' · '+dist+' m');}
    if(show){tb.hidden=false;const nx=tq.steps.find(x=>!x[1]);txt(tb.querySelector('.tt'),trS(tq.title));txt(tb.querySelector('b'),trS(nx?nx[0]:'All steps done — reward unlocked!'));
      txt(tb.querySelector('.st'),tg?trS(tg.label||'')+(dist!=null?' · '+dist+' m':''):'');}else tb.hidden=true;
    txt(H.querySelector('#h2coins span'),Math.floor(S.coins||0).toLocaleString('en-AU'));
    // the photo button follows the old one (only shown where a postcard can be taken)
    const cb=document.getElementById('camBtn');H.querySelector('#h2photo').style.display=cb&&cb.hidden?'none':'';
  }
  (function loop(){try{draw();}catch(e){}setTimeout(loop,250);})();
  // wood tab with an icon on the main panels; their own headings become plain titles
  const TABS={questOv:['quests','Quests'],bagOv:['bag','Bag'],guideOv:['guide','Guide'],radioOv:['radio','Radio'],pauseOv:['gear','Settings'],mapOv:['map','Map']};
  Object.keys(TABS).forEach(id=>{const c=document.querySelector('#'+id+' .card');if(!c)return;c.classList.add('h2tabbed');const t=document.createElement('div');t.className='h2tab';t.innerHTML='<i>'+I[TABS[id][0]]+'</i><span>'+TABS[id][1]+'</span>';c.insertBefore(t,c.firstChild);});
  HUD2.draw=draw;HUD2.wheel=wheel;window.__HUD2=HUD2;
})();
