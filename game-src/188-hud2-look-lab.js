// ---------- HUD 2: cosy wood-and-cream HUD (Look Lab ?hud2, Paul 12 Dec 2026: "มีรูป hud กับ layout สามารถปรับตามนี้ได้ไม๊") ----------
// Paul's two mock-ups: round map in a wood ring with time / place / weather pills beside it, the main story card under it, a dark
// tracking banner top centre, coins + pause + settings top right, Bag / Map / Radio / Guide bottom left, Photo + the action button
// bottom right, the round walk stick bottom left (Paul 12 Dec 2026), a ring menu round Kip (opened by the guide-book button top right; Paul 12 Dec 2026: no Bag/Map/Radio/Guide row at the bottom), and every panel (Quests, Bag, Guide, Radio, Settings, pause) in cream cards with wood tabs.
// The old HUD elements stay in the page (their handlers keep working); this part hides them and draws its own pieces that read the
// same state and press the old buttons. ?hud2 = on, ?nohud2 = off when live.
var HUD2_LIVE=true;/* live: Paul, 12 Dec 2026 'ขึ้นเกมได้: hud2' */
// ?hud2 is remembered on this device (the new-game prologue reloads the page without the link's ?), ?nohud2 forgets it
const HUD2={on:(()=>{const u=location.search+location.hash;let m=null;try{if(/[?&#]nohud2\b/.test(u))localStorage.removeItem('qc-hud2');else if(/[?&#]hud2\b/.test(u))localStorage.setItem('qc-hud2','1');m=localStorage.getItem('qc-hud2');}catch(e){}
  return !/[?&#]nohud2\b/.test(u)&&(HUD2_LIVE||m==='1'||/[?&#]hud2\b/.test(u));})()};
if(HUD2.on)(()=>{
  const app=document.getElementById('app')||document.body;document.body.classList.add('hud2');
  {const l=document.createElement('link');l.rel='stylesheet';l.href='game-src/fern-assets/fonts/hud.css';document.head.appendChild(l);}
  // ---- icons (drawn here, no outside art) ----
  const I={
    shop:'<svg viewBox="0 0 48 48"><rect x="8" y="20" width="32" height="20" rx="2" fill="#fbf3e2" stroke="#8a5a35" stroke-width="2.5"/><path d="M6 20l4-10h28l4 10z" fill="#e8584a" stroke="#8a5a35" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 10l-2 10M24 10v10M32 10l2 10" stroke="#fbf3e2" stroke-width="3"/><rect x="14" y="26" width="9" height="14" fill="#3d8fc4" stroke="#8a5a35" stroke-width="2"/><path d="M33 25l3 4-3 4-3-4z" fill="#3fc7d6" stroke="#14707f" stroke-width="1.5" stroke-linejoin="round"/></svg>',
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
body.hud2 #hud .leftcol,body.hud2 #hud .right,body.hud2 #trackBar,body.hud2 #joyHint,body.hud2 #movePad .tip{display:none!important}
body.hud2 #movePad .k{width:calc(var(--h2u)*36)!important;height:calc(var(--h2u)*36)!important;margin:calc(var(--h2u)*-18) 0 0 calc(var(--h2u)*-18)!important;background:rgba(253,246,231,.92)!important;color:#6e4220!important;border:calc(var(--h2u)*2.5) solid #a8703f!important;font:700 calc(var(--h2u)*16)/1 Fredoka,system-ui,sans-serif!important;box-shadow:0 2px 0 #6e4220!important;z-index:2}
body.hud2 #movePad .k.on{background:#ffd86b!important;color:#4a2a08!important}
#h2quest .tm{margin-top:calc(var(--h2u)*8)}#h2quest .tm:empty{display:none}
body.hud2 #takeMeBtn{display:inline-flex!important;align-items:center;gap:6px;margin:0!important;padding:calc(var(--h2u)*7) calc(var(--h2u)*16)!important;border-radius:999px!important;border:2px solid #c2861e!important;background:linear-gradient(#ffe28a,#f5b93c)!important;color:#4a2a08!important;font:700 calc(var(--h2u)*15)/1 Fredoka,Mitr,sans-serif!important;box-shadow:0 3px 0 #9a6414!important;cursor:pointer}
body:has(#fieldBattle:not([hidden])) #toast{top:21%!important;pointer-events:none}
#hud2 #h2photo[hidden]{display:none!important}
body:has(#fieldBattle:not([hidden])) #h2quest{max-width:24vw}
body.hud2 #takeMeBtn[hidden]{display:none!important}
#hud2{position:fixed;inset:0;pointer-events:none;z-index:7;font-family:"Fredoka","Mitr",system-ui,sans-serif;color:var(--h2ink)}
#hud2[hidden]{display:none!important}#hud2 *{box-sizing:border-box}
#hud2 .pb{pointer-events:auto;cursor:pointer;-webkit-tap-highlight-color:transparent}
#hud2 svg{display:block;width:100%;height:100%}
/* round map in a wood ring */
#h2ring{position:absolute;left:calc(env(safe-area-inset-left,0px) + 10px);top:calc(env(safe-area-inset-top,0px) + 10px);width:calc(var(--h2u)*158);height:calc(var(--h2u)*158);border-radius:50%;
  background:radial-gradient(circle,#e8b479 0 62%,#c28246 63% 100%);box-shadow:0 0 0 calc(var(--h2u)*3) #8a5a30,0 calc(var(--h2u)*5) calc(var(--h2u)*12) rgba(0,0,0,.35);padding:calc(var(--h2u)*9);z-index:2}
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
.h2pill.cafe{background:linear-gradient(#fbfff4,#e4f5d2);border-color:#6fa257;box-shadow:0 calc(var(--h2u)*3) 0 #4c7a3a}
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
#h2quest.min{width:max(44px,calc(var(--h2u)*32));height:max(44px,calc(var(--h2u)*32));min-height:0;padding:0;background:none;border:0;box-shadow:none}
#h2quest.min>:not(.tg){display:none!important}
#h2quest.min .tg{top:0;left:0;right:auto;transform:none;width:100%;height:100%;padding:0}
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
#h2coins{height:calc(var(--h2u)*50);padding:0 calc(var(--h2u)*20) 0 calc(var(--h2u)*6);gap:calc(var(--h2u)*8);background:linear-gradient(#fff3c4,#ffd86b);border-color:#b07a45;color:#5a3414;font-size:calc(var(--h2u)*22);box-shadow:0 calc(var(--h2u)*3) 0 #7a4a22,0 4px 10px rgba(0,0,0,.25)}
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
#h2photo{position:absolute;right:calc(env(safe-area-inset-right,0px) + var(--h2u)*150);bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*20);width:calc(var(--h2u)*112);height:calc(var(--h2u)*112);border-radius:50%;
  background:radial-gradient(circle at 50% 40%,#fdf6e7,#ecd9b3);border:calc(var(--h2u)*4) solid #a8703f;box-shadow:inset 0 0 0 calc(var(--h2u)*2) #fffaf0,0 calc(var(--h2u)*4) 0 #6e4220,0 6px 12px rgba(0,0,0,.25);display:grid;grid-template-rows:1fr auto;justify-items:center;padding:calc(var(--h2u)*14) 0 calc(var(--h2u)*14)}
#h2photo i{width:calc(var(--h2u)*52);height:calc(var(--h2u)*52)}#h2photo b{font-size:calc(var(--h2u)*18);font-weight:600}
body.hud2 #movePad{right:auto!important;left:calc(env(safe-area-inset-left,0px) + var(--h2u)*14)!important;bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*14)!important;width:calc(var(--h2u)*172)!important;height:calc(var(--h2u)*172)!important;
  background:radial-gradient(circle,rgba(60,70,60,.42) 0 66%,rgba(40,48,40,.5) 67%)!important;box-shadow:0 0 0 calc(var(--h2u)*5) #a8703f,0 0 0 calc(var(--h2u)*8) #6e4220,0 6px 14px rgba(0,0,0,.3)!important}
body.hud2 #movePad .nub{width:calc(var(--h2u)*70)!important;height:calc(var(--h2u)*70)!important;margin:calc(var(--h2u)*-35) 0 0 calc(var(--h2u)*-35)!important;background:rgba(255,255,255,.16)!important;box-shadow:0 0 0 calc(var(--h2u)*2) rgba(255,255,255,.35)!important;
  display:grid;place-items:center;padding:calc(var(--h2u)*12);box-sizing:border-box!important}
body.hud2 #movePad .nub svg{width:100%;height:100%}
body.hud2 #movePad .keys{position:absolute;left:0;right:0;top:calc(var(--h2u)*-24);text-align:center;font:600 calc(var(--h2u)*12) Fredoka,sans-serif;color:#fff;text-shadow:0 1px 2px #000}
/* action, ride, friend and camera buttons as wood rounds */
body.hud2 #camBtn{display:none!important}
body.hud2 #act{right:calc(env(safe-area-inset-right,0px) + var(--h2u)*16)!important;bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*18)!important;width:calc(var(--h2u)*116)!important;height:calc(var(--h2u)*116)!important;
  background:radial-gradient(circle at 50% 38%,#ffd86b,#f2a93b)!important;border:calc(var(--h2u)*4) solid #a8641f!important;box-shadow:0 calc(var(--h2u)*4) 0 #6e3d10,0 6px 14px rgba(0,0,0,.3)!important;color:#4a2a08!important;font-family:Fredoka,Mitr,sans-serif!important;font-weight:700!important;font-size:calc(var(--h2u)*17)!important}
body.hud2 #act.off{display:none!important}
body.hud2 #act .key{color:#7a4a12!important;border-color:rgba(122,74,18,.4)!important;background:rgba(255,255,255,.35)!important}
body.hud2.combatOnFoot #act{right:calc(env(safe-area-inset-right,0px) + var(--h2u)*174 + 56px)!important;bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*144)!important;width:60px!important;height:60px!important;border-width:3px!important;font-size:11px!important;line-height:1.05!important;padding:0!important;z-index:7}
body.hud2.combatOnFoot #act .key{display:none!important}body.hud2.combatOnFoot #act #actLbl{display:block;max-width:50px;margin:0 auto;word-break:break-word}
body.hud2 #rideBtn,body.hud2 #frBtn{width:calc(var(--h2u)*72)!important;height:calc(var(--h2u)*72)!important;background:radial-gradient(circle at 50% 40%,#fdf6e7,#ecd9b3)!important;border:calc(var(--h2u)*3) solid #a8703f!important;
  box-shadow:0 calc(var(--h2u)*3) 0 #6e4220,0 4px 10px rgba(0,0,0,.25)!important;color:#4a3020!important;font-family:Fredoka,Mitr,sans-serif!important;font-weight:600!important;font-size:calc(var(--h2u)*14)!important}
body.combatOnFoot #rideBtn{visibility:hidden!important;pointer-events:none!important}
body.hud2 #rideBtn small,body.hud2 #frBtn small{color:#8a6a4a!important}
body.hud2 #rideBtn{right:auto!important;left:calc(env(safe-area-inset-left,0px) + var(--h2u)*194)!important;bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*14)!important;width:calc(var(--h2u)*62)!important;height:calc(var(--h2u)*62)!important;z-index:6}
body.hud2 #frBtn{right:calc(env(safe-area-inset-right,0px) + var(--h2u)*170)!important;bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*150)!important;border-color:#e0708a!important;color:#a23a5a!important}
body.hud2 #rot{right:calc(env(safe-area-inset-right,0px) + 10px)!important;bottom:auto!important;top:calc(env(safe-area-inset-top,0px) + var(--h2u)*84)!important;grid-template-columns:repeat(4,calc(var(--h2u)*40))!important;gap:calc(var(--h2u)*6)!important}
body.hud2 #ibmGM.__old{left:auto!important;right:calc(env(safe-area-inset-right,0px) + 10px)!important;transform:none!important;top:calc(env(safe-area-inset-top,0px) + var(--h2u)*134)!important;padding:6px 12px!important;font:700 12px Fredoka,system-ui,sans-serif!important}
body.hud2 #rot button{width:calc(var(--h2u)*40)!important;height:calc(var(--h2u)*40)!important;border-radius:50%!important;background:rgba(253,246,231,.92)!important;border:calc(var(--h2u)*2.5) solid #a8703f!important;color:#6e4220!important;font-size:calc(var(--h2u)*18)!important;padding:0!important}
/* dialogue on parchment */
@media (min-height:521px) and (min-width:900px){body.hud2 #dlg:not([style*=top]){bottom:calc(env(safe-area-inset-bottom,0px) + var(--h2u)*136)!important;max-width:min(760px,calc(100vw - 2*var(--h2u)*420))!important;min-width:min(520px,90vw)}}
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

/* ---- RPG-style Quest and Guide panels (Paul 12 Dec 2026): tabs on top, list left, picture + details right ---- */
body.hud2 #questOv .card.h2rpg,body.hud2 #guideOv .card.h2rpg{width:min(1040px,calc(100vw - 70px))!important;max-width:none!important;height:min(620px,calc(100vh - 40px - var(--h2u)*64));max-height:none!important;display:flex!important;flex-direction:column;overflow:visible!important;padding:calc(var(--h2u)*54) calc(var(--h2u)*20) calc(var(--h2u)*18)!important}
body.hud2 .card.h2rpg>*:not(.h2tab):not(.h2rp):not(.h2x){display:none!important}
.h2x{position:absolute;right:calc(var(--h2u)*-12);top:calc(var(--h2u)*-12);width:calc(var(--h2u)*48);height:calc(var(--h2u)*48);border-radius:50%;border:calc(var(--h2u)*3) solid #fffaf0;background:linear-gradient(#b7814b,#8e5a2c);color:#fff;font:700 calc(var(--h2u)*24)/1 Fredoka,sans-serif;box-shadow:0 3px 0 #5a3414,0 4px 10px rgba(0,0,0,.3);cursor:pointer;z-index:3;display:grid;place-items:center;padding:0}
.h2rp{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:calc(var(--h2u)*14) calc(var(--h2u)*22);font-family:Fredoka,Mitr,sans-serif;color:#4a3020}
.h2rp .ftabs{grid-column:1/-1;display:flex;gap:calc(var(--h2u)*8);flex-wrap:wrap}
.h2rp .ftabs button{border:calc(var(--h2u)*2) solid #e2cfa8;background:#f4e8cf;color:#6e4a2a;border-radius:999px;padding:calc(var(--h2u)*8) calc(var(--h2u)*20);font:600 calc(var(--h2u)*17)/1 Fredoka,Mitr,sans-serif;cursor:pointer;box-shadow:0 2px 0 #e2cfa8}
.h2rp .ftabs button.on{background:linear-gradient(#ffe28a,#f7c34f);border-color:#e0a93a;color:#4a2a08;box-shadow:0 2px 0 #c98f1e}
.h2rp .list{min-height:0;overflow:auto;display:grid;align-content:start;gap:calc(var(--h2u)*8);padding:calc(var(--h2u)*6);border-radius:calc(var(--h2u)*18);background:#f6ebd3;box-shadow:inset 0 0 0 calc(var(--h2u)*2) #ecdbb8}
.h2rp .row{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:calc(var(--h2u)*12);padding:calc(var(--h2u)*10) calc(var(--h2u)*14);border-radius:calc(var(--h2u)*14);background:#fffaf0;border:calc(var(--h2u)*2) solid transparent;cursor:pointer;text-align:left}
.h2rp .row.on{background:linear-gradient(#fff1c2,#ffe49a);border-color:#f0c25a}
.h2rp .row .ic{width:calc(var(--h2u)*48);height:calc(var(--h2u)*48);border-radius:50%;background:#f1e2c1;display:grid;place-items:center;font-size:calc(var(--h2u)*26)}
.h2rp .row b{display:block;font-size:calc(var(--h2u)*17.5);font-weight:600;color:#3d2717;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.h2rp .row small{display:block;font-size:calc(var(--h2u)*14.5);color:#8a6a4a;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.h2rp .row .chev{font-size:calc(var(--h2u)*22);color:#8a6a4a;font-weight:700}
.h2rp .row.plain{grid-template-columns:minmax(0,1fr) auto}.h2rp .row.plain b{font-size:calc(var(--h2u)*18)}
.h2badge2{display:inline-block;padding:calc(var(--h2u)*3) calc(var(--h2u)*12);border-radius:999px;background:#ffd86b;color:#5a3a08;font:600 calc(var(--h2u)*14)/1.3 Fredoka,Mitr,sans-serif;white-space:nowrap}
.h2badge2.side{background:#cfe8f6;color:#1f5a7a}.h2badge2.daily{background:#d9efc8;color:#36692a}.h2badge2.done{background:#e6e0d4;color:#6a5a48}
.h2rp .det{min-height:0;overflow:auto;border-radius:calc(var(--h2u)*18);background:#fffaf0;box-shadow:inset 0 0 0 calc(var(--h2u)*2) #ecdbb8,0 3px 0 #e2cfa8;padding:0 0 calc(var(--h2u)*14);display:flex;flex-direction:column;position:relative}
.h2rp .pic{flex:none;height:calc(var(--h2u)*170);margin:calc(var(--h2u)*10) calc(var(--h2u)*10) 0;border-radius:calc(var(--h2u)*14);background:#bfe3ef url(home-art.webp) center/cover no-repeat;box-shadow:inset 0 0 0 calc(var(--h2u)*3) #fff}
.h2rp .dh{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(var(--h2u)*14) calc(var(--h2u)*20) 0}
.h2rp .dh b{font-size:calc(var(--h2u)*22);font-weight:700;color:#3d2717;line-height:1.2}
.h2rp .giv{padding:calc(var(--h2u)*2) calc(var(--h2u)*20) 0;font-size:calc(var(--h2u)*14);color:#2f86b0;font-weight:600}
.h2rp .ds{padding:calc(var(--h2u)*8) calc(var(--h2u)*20) 0;font-size:calc(var(--h2u)*16);line-height:1.45;color:#4a3020;margin:0}
.h2rp .stp{list-style:none;margin:calc(var(--h2u)*12) calc(var(--h2u)*20) 0;padding:0;display:grid;gap:calc(var(--h2u)*7)}
.h2rp .stp li{display:grid;grid-template-columns:calc(var(--h2u)*26) 1fr;gap:calc(var(--h2u)*10);align-items:center;font-size:calc(var(--h2u)*15.5);color:#6a5038;line-height:1.25}
.h2rp .stp .ck{width:calc(var(--h2u)*24);height:calc(var(--h2u)*24);border-radius:50%;border:calc(var(--h2u)*2.5) solid #b9a58a;background:#fff;display:grid;place-items:center;font-size:calc(var(--h2u)*14);font-weight:700;color:#fff}
.h2rp .stp li.done .ck{background:#4cae4f;border-color:#2f8a35}.h2rp .stp li.next{color:#3d2717;font-weight:600}
.h2rp .ft{margin:auto calc(var(--h2u)*14) 0;padding:calc(var(--h2u)*12) calc(var(--h2u)*6) 0;border-top:calc(var(--h2u)*1.5) solid #ecdbb8;display:flex;align-items:center;gap:calc(var(--h2u)*10);flex-wrap:wrap}
.h2rp .ft .rw{flex:1;min-width:0;display:flex;align-items:center;gap:calc(var(--h2u)*8);font-size:calc(var(--h2u)*15);color:#4a3020}.h2rp .ft .rw b{font-weight:700}
.h2rp .ft .rw i{width:calc(var(--h2u)*22);height:calc(var(--h2u)*22);flex:none}
.h2go{border:none;border-radius:999px;padding:calc(var(--h2u)*11) calc(var(--h2u)*24);background:linear-gradient(#ffe28a,#f5b93c);color:#4a2a08;font:700 calc(var(--h2u)*18)/1 Fredoka,Mitr,sans-serif;box-shadow:0 calc(var(--h2u)*4) 0 #c08518,0 4px 10px rgba(0,0,0,.18);cursor:pointer;display:inline-flex;align-items:center;gap:8px}
.h2go i{width:calc(var(--h2u)*20);height:calc(var(--h2u)*20)}.h2go.off{background:#f1e2c1;color:#6e4a2a;box-shadow:0 calc(var(--h2u)*4) 0 #d4bf96}
.h2rp .gx{padding:calc(var(--h2u)*10) calc(var(--h2u)*20) 0}.h2rp .gx .gdKeys{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;font-size:calc(var(--h2u)*14)}.h2rp .gx .gdKeys b{color:#3d2717}.h2rp .gx .gdKeys span{color:#6a5038}
.h2rp .gx ul{padding-left:18px;margin:4px 0;font-size:calc(var(--h2u)*14.5)}.h2rp .gx .btn{margin-top:8px}
.h2rp .pg{display:flex;align-items:center;justify-content:center;gap:calc(var(--h2u)*12);margin-top:auto;padding-top:calc(var(--h2u)*10);font:600 calc(var(--h2u)*15) Fredoka,sans-serif;color:#6a5038}
.h2rp .pg button{width:calc(var(--h2u)*34);height:calc(var(--h2u)*34);border-radius:50%;border:calc(var(--h2u)*2) solid #e2cfa8;background:#fffaf0;color:#6e4a2a;font:700 calc(var(--h2u)*16)/1 Fredoka,sans-serif;cursor:pointer}
.h2rp .pg button:disabled{opacity:.4}
.h2rp .mascot{position:absolute;right:calc(var(--h2u)*10);bottom:calc(var(--h2u)*8);width:calc(var(--h2u)*64);height:calc(var(--h2u)*64);pointer-events:none}
.h2rp .zf{display:flex;gap:6px;flex-wrap:wrap;padding:2px 2px 4px}.h2rp .zf button{border:2px solid #e2cfa8;background:#fffaf0;border-radius:999px;padding:4px 10px;font:600 12px Fredoka,Mitr,sans-serif;color:#6e4a2a;cursor:pointer}.h2rp .zf button.on{background:#ffe28a;border-color:#e0a93a}
.h2rp .empty{padding:20px;text-align:center;color:#8a6a4a;font-size:calc(var(--h2u)*16)}
@media (max-height:520px){.h2rp{--h2u:.78px}.h2rp .pic{height:calc(var(--h2u)*96)}.h2rp .row .ic{width:calc(var(--h2u)*38);height:calc(var(--h2u)*38);font-size:calc(var(--h2u)*20)}.h2rp .row{padding:calc(var(--h2u)*7) calc(var(--h2u)*10)}}
@media (max-width:640px){.h2rp{grid-template-columns:1fr;grid-template-rows:auto minmax(0,.8fr) minmax(0,1.2fr)}}
/* menu sheet (Settings) as a cream card in the middle */
body.hud2 #menuSheet{left:50%!important;right:auto!important;top:50%!important;transform:translate(-50%,-50%);width:min(900px,calc(100vw - 30px))!important;overflow-x:hidden!important;box-sizing:border-box!important;background:linear-gradient(#fffaf0,#f7ebd1)!important;border:4px solid #c09060!important;border-radius:22px!important;
  box-shadow:inset 0 0 0 3px #fffdf6,0 6px 0 #8a5a30,0 12px 30px rgba(0,0,0,.35)!important;padding:16px!important}
body.hud2 #menuSheet .h2back{position:sticky;top:0;z-index:2;display:inline-flex;align-items:center;gap:6px;margin:0 0 8px;padding:8px 18px;border-radius:999px;border:2px solid #c9a77a;background:#fffaf0;color:#6e4220;font:700 15px Fredoka,Mitr,sans-serif;box-shadow:0 3px 0 #c9a77a;cursor:pointer}
.h2back{display:none}
body.hud2 #menuSheet .grid{grid-template-columns:repeat(4,minmax(0,1fr))!important}
body.hud2 #menuSheet .hudBtn{min-width:0!important;box-sizing:border-box!important}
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
/* tall phones: coins drop under the pause and menu buttons so the pills never run into them */
@media (max-width:560px){#h2tr{flex-wrap:wrap;justify-content:flex-end;width:calc(var(--h2u)*150);row-gap:calc(var(--h2u)*8)}#h2coins{order:2}
  body.hud2 #rot{top:calc(env(safe-area-inset-top,0px) + var(--h2u)*150)!important}body.hud2 #ibmGM.__old{top:calc(env(safe-area-inset-top,0px) + var(--h2u)*206)!important}}
`;document.head.appendChild(css);
  // ---- build ----
  const H=document.createElement('div');H.id='hud2';H.hidden=true;H.setAttribute('aria-label','Game HUD');
  const flower='<svg viewBox="0 0 24 24"><g fill="#f58fa0"><circle cx="12" cy="6" r="4.4"/><circle cx="18" cy="10.5" r="4.4"/><circle cx="15.5" cy="17.5" r="4.4"/><circle cx="8.5" cy="17.5" r="4.4"/><circle cx="6" cy="10.5" r="4.4"/></g><circle cx="12" cy="12" r="3.4" fill="#ffd34f"/></svg>';
  H.innerHTML=
    '<div id="h2ring"><span class="n">N</span><span class="fl" style="left:-4px;bottom:22%">'+flower+'</span><span class="fl" style="left:12%;bottom:-6px;transform:scale(.8)">'+flower+'</span></div>'+
    '<div id="h2pills"><div class="h2pill" id="h2time"><i></i><span></span></div><div class="h2pill" id="h2place"><i>'+I.pin+'</i><span></span></div><div class="h2pill pb" id="h2wx"><i></i><span></span></div></div>'+
    '<div id="h2quest" class="pb"><div class="hd"><i>'+I.guide+'</i><b></b></div><ul></ul><div class="carry" hidden></div><div class="go" hidden></div><div class="tm"></div><div class="obj"></div><button type="button" class="tg" aria-label="Hide tracked quest" aria-expanded="true" title="Hide tracked quest">‹</button></div>'+
    '<div id="h2track" class="pb" hidden><div class="tab"><i>'+I.tool+'</i><span class="tt"></span></div><b></b><span class="st"></span></div>'+
    '<div id="h2tr"><div class="h2pill pb" id="h2coins"><i>'+I.coin+'</i><span>0</span></div><div class="h2rb pb" id="h2pause" title="Pause" aria-label="Pause">'+I.pause+'</div><div class="h2rb pb" id="h2gear" title="Menu" aria-label="Menu">'+I.guide+'</div></div>'+
    /* Paul 12 Dec 2026: no Bag/Map/Radio/Guide buttons on the HUD, they open from the menu (the book button top right) */
    '<div id="h2photo" class="pb" hidden><i>'+I.cam+'</i><b>Photo</b><span class="h2fl" style="left:-6px;top:4px">'+flower+'</span><span class="h2fl" style="right:-2px;bottom:-4px;transform:scale(.8)">'+flower+'</span></div>';
  app.appendChild(H);
  const battleHud=document.createElement('section');
  battleHud.id='h2battleStatus';
  battleHud.setAttribute('aria-label','Battle status');
  battleHud.innerHTML='<div><strong></strong><span></span></div><i class="hp"><b></b></i><i class="sta"><b></b></i><small></small>';
  H.appendChild(battleHud);
  const battleCss=document.createElement('style');
  battleCss.textContent=`
  #h2battleStatus{position:absolute;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 12px);width:min(285px,42vw);background:linear-gradient(#fffdf4,#ffe9b8);color:#4a2a12;border:3px solid #e0903a;border-radius:19px;box-shadow:0 4px #b8641f,0 0 0 1px #fff6 inset;padding:9px 14px;font:800 16px system-ui;pointer-events:none}
  #h2battleStatus>div{display:flex;justify-content:space-between;gap:3px}#h2battleStatus small{font-size:13px;color:#775638}
  #h2battleStatus i{display:block;height:11px;background:#7a4a2a33;border-radius:6px;margin:3px 0;overflow:hidden;box-shadow:0 0 0 1px #c9853f55 inset}
  #h2battleStatus i b{display:block;height:100%;background:linear-gradient(#ff8a6e,#ff4d3d)}#h2battleStatus .sta b{background:linear-gradient(#58e6b8,#12c08a)}#h2battleStatus small{color:#8a5521}
  body.hudOff #h2battleStatus{display:none!important}
  @media(max-width:640px),(max-height:450px){#h2battleStatus{font-size:15px}}
  /* every HUD piece as bright as the battle status card (Paul, 19 Dec 2026) */
  body.hud2 #h2ring{background:radial-gradient(circle,#fffdf4 0 62%,#ffe9b8 63% 100%)!important;box-shadow:0 0 0 calc(var(--h2u)*3) #e0903a,0 calc(var(--h2u)*5) calc(var(--h2u)*12) rgba(0,0,0,.28)!important}
  body.hud2 .h2pill{background:linear-gradient(#fffdf4,#ffe9b8)!important;border-color:#e0903a!important;box-shadow:0 calc(var(--h2u)*3) 0 #b8641f,0 calc(var(--h2u)*4) calc(var(--h2u)*10) rgba(0,0,0,.22)!important;color:#4a2a12!important}
  body.hud2 .h2pill.low{background:linear-gradient(#fff0e8,#ffd2c2)!important;border-color:#e0674e!important}
  body.hud2 #h2coins{background:linear-gradient(#fffbe0,#ffe27a)!important;border-color:#e0903a!important;box-shadow:0 calc(var(--h2u)*3) 0 #b8641f!important}
  body.hud2 .h2rb,body.hud2 #rideBtn,body.hud2 #frBtn,body.hud2 #rot button{background:radial-gradient(circle at 50% 40%,#fffdf4,#ffe9b8)!important;border-color:#e0903a!important;box-shadow:0 calc(var(--h2u)*3) 0 #b8641f,0 4px 10px rgba(0,0,0,.22)!important;color:#4a2a12!important}
  body.hud2 .h2sq,body.hud2 #h2photo{background:linear-gradient(#fffdf4,#ffe9b8)!important;border-color:#e0903a!important;box-shadow:inset 0 0 0 calc(var(--h2u)*2) #fff6,0 calc(var(--h2u)*4) 0 #b8641f,0 6px 12px rgba(0,0,0,.22)!important}
  body.hud2 #movePad{background:radial-gradient(circle,rgba(255,253,244,.94) 0 66%,rgba(255,233,184,.96) 67%)!important;box-shadow:0 0 0 calc(var(--h2u)*5) #e0903a,0 0 0 calc(var(--h2u)*8) #b8641f,0 6px 14px rgba(0,0,0,.25)!important}
  body.hud2 #movePad .k{background:#fffdf4!important;border-color:#e0903a!important;color:#4a2a12!important}
  body.hud2 #movePad .nub{background:rgba(224,144,58,.28)!important}
  body.hud2 #h2track{background:linear-gradient(#fffdf4,#ffe9b8)!important;border-color:#e0903a!important;color:#4a2a12!important;box-shadow:0 calc(var(--h2u)*3) 0 #b8641f,0 4px 10px rgba(0,0,0,.22)!important}
  body.hud2 #h2track .tab{background:linear-gradient(#ffe27a,#f5b93c)!important;border-color:#e0903a!important;color:#4a2a12!important}
  body.hud2 #h2quest{background:linear-gradient(#fffdf4,#ffe9b8)!important;border-color:#e0903a!important}
  `;
  document.head.appendChild(battleCss);
  // the minimap canvas moves into the ring (its click handler moves with it)
  const mm=document.getElementById('mm');if(mm)H.querySelector('#h2ring').appendChild(mm);
  // the walk stick shows a footprint
  const pad=document.getElementById('movePad');if(pad){const nub=pad.querySelector('.nub');if(nub)nub.innerHTML=I.foot;}
  // ring menu
  const W=document.createElement('div');W.id='h2wheel';const R=150;
  /* Paul, 14 Dec 2026: 'เปลี่ยนปุ่ม bag ให้เป็น outfit กดแล้วเข้าไปหน้า outfit ... อีก tab คือ bag': the Bag button is Outfit (the old Style Studio page, part 188-style-studio); the bag is its last tab */
  const OUTFIT_IC='<svg viewBox="0 0 48 48"><path d="M17 7l-11 7 5 9 5-3v21h16V20l5 3 5-9-11-7c-1 4-4 6-7 6s-6-2-7-6z" fill="#3f8f8a" stroke="#7a4a22" stroke-width="2.6" stroke-linejoin="round"/><path d="M17 7c1 4 4 6 7 6s6-2 7-6" fill="none" stroke="#f3ebdd" stroke-width="2.6"/></svg>';
  /* Paul, 17 Dec 2026: 'เพิ่มปุ่ม bag มาอยู่ข้างในเมนูวงกลม' — seven buttons, the real Bag (key bagp) beside Outfit */const items=[['quests','Quests'],['bag',window.__STYLE?'Outfit':'Bag'],['bagp','Job'],['radio','Radio'],['shop','Shop'],['gear','Settings'],['map','Map']].map((o,i)=>[o[0],o[1],-90+i*360/7]);
  W.innerHTML='<div class="w">'+items.map(([k,t,a])=>{const x=50+Math.cos(a*Math.PI/180)*R/4,y=50+Math.sin(a*Math.PI/180)*R/4;return '<div class="it" data-k="'+k+'" style="left:'+x+'%;top:'+y+'%"><i>'+(k==='bag'&&window.__STYLE?OUTFIT_IC:I[k==='bagp'?'bag':k])+'</i><span>'+t+'</span></div>';}).join('')+'<div class="c" title="Close">'+I.kip+'</div></div>';
  document.body.appendChild(W);
  const click=id=>{const b=document.getElementById(id);if(b){b.click();return true;}return false;};
  const openSheet=()=>{const mb=document.getElementById('menuBtn');if(mb)mb.click();};
  // Settings sheet: a Back button on top returns to the ring menu (Paul 12 Dec 2026)
  {const sh=document.getElementById('menuSheet');if(sh&&!sh.querySelector('.h2back')){const b=document.createElement('button');b.type='button';b.className='h2back';b.textContent='‹ Back';
    b.addEventListener('click',e=>{e.stopPropagation();sh.classList.remove('on');const mb=document.getElementById('menuBtn');if(mb)mb.setAttribute('aria-expanded','false');setTimeout(()=>wheel(true),0);});sh.insertBefore(b,sh.firstChild);}}
  const DO={bagp:()=>{try{if(!overlay)openBag();}catch(e){click('bagBtn');}},bag:()=>{const st=window.__STYLE;if(st&&st.open_){if(!overlay)st.open_();}else click('bagBtn');},map:()=>{try{openMap();}catch(e){}},radio:()=>click('radioBtn'),guide:()=>click('guideBtn'),shop:()=>{/* Paul, 13 Dec 2026: 'เปลี่ยนจากปุ่ม guide เป็น shop' (Guide stays in Settings → Play) *//* Paul, 14 Dec 2026: 'กดปุ่ม shop แล้วให้เข้ามาหน้าต่าง kip's garage and shop เลย' (no chooser in between) */try{if(window.__GARAGE&&window.__GARAGE.open_){if(!overlay)window.__GARAGE.open_('veh');}else{const c=window.__CAFEB;if(c&&c.shopAlone)c.shopAlone();}}catch(e){}},quests:()=>click('questBtn'),gear:()=>openSheet()};
  const wheel=on=>W.classList.toggle('on',on);
  W.addEventListener('click',e=>{const it=e.target.closest('.it');wheel(false);if(it&&DO[it.dataset.k])setTimeout(DO[it.dataset.k],0);});
  H.querySelector('#h2gear').addEventListener('click',()=>wheel(true));
  H.querySelector('#h2pause').addEventListener('click',()=>click('pauseBtn'));
  H.querySelector('#h2coins').addEventListener('click',()=>click('cafeBtn'));
  H.querySelector('#h2wx').addEventListener('click',()=>click('wxBtn'));
  H.querySelector('#h2photo').addEventListener('click',()=>click('camBtn'));
  H.querySelector('#h2track').addEventListener('click',()=>{try{openQuest(S.track);}catch(e){}});
  const qc=H.querySelector('#h2quest');let qMin=false;try{qMin=localStorage.getItem('qc-hud2-qmin')==='1';}catch(e){}
  qc.addEventListener('click',e=>{if(e.target.closest('.tg')){qMin=!qMin;try{localStorage.setItem('qc-hud2-qmin',qMin?'1':'0');}catch(_){}e.stopPropagation();draw(true);return;}if(e.target.closest('#takeMeBtn'))return;try{openQuest(qc.dataset.q||'main');}catch(_){}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')wheel(false);});
  // ---- read the game state ----
  const ZNH={island:'Rottnest Island',sp:'South Perth',hi:'Heirisson Island',vp:'Victoria Park',freo:'Fremantle',cbd:'Perth CBD',air:'Perth Airport',srp:'Serpentine Falls'};
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const txt=(el,s)=>{if(el.textContent!==s)el.textContent=s;};
  let last='';
  function draw(force){
    const vis=running&&!overlay&&!(document.getElementById('hud')||{}).hidden&&!(typeof SHOT!=='undefined'&&SHOT)&&!(typeof VISIT!=='undefined'&&VISIT);
    if(H.hidden===vis)H.hidden=!vis;if(!vis)return;
    const live=brewSession?.hud?.(),save=S.fernRun;
    const lv=live?.lv??save?.lv??1, gear=save?.fallsGear;
    const maxHp=live?.maxHp??(100+5*(lv-1)+(gear?.[1]===1?20:0)+(gear?.[5]===1?12:0));
    const hp=Math.ceil(Math.min(maxHp,live?.hp??save?.health??maxHp));
    const stamina=Math.floor(live?.stamina??S.stamina??100);
    const xp=live?.xp??save?.xp??0, maxXp=live?.maxXp??Math.round((60+10*lv+.4*lv*lv)*(1+lv/5)*(1+Math.max(0,lv-26)/24));
    const cameraButton=document.getElementById('camBtn');
    H.querySelector('#h2photo').hidden=!!live?.combat||!cameraButton||cameraButton.hidden||cameraButton.disabled||!cameraButton.classList.contains('ready');
    battleHud.querySelector('strong').textContent=(window.__ALISA&&window.__ALISA.on&&window.__ALISA.ready()?'Alisa':'Kip')+' · Lv. '+lv;
    battleHud.querySelector('span').textContent=hp+'/'+maxHp;
    battleHud.querySelector('.hp b').style.width=(100*hp/maxHp)+'%';
    battleHud.querySelector('.sta b').style.width=stamina+'%';
    battleHud.querySelector('small').textContent='STA '+stamina+' · XP '+(lv>=50?'MAX':xp+'/'+maxXp);
    const t=S.time||0,hh=Math.floor(t/60)%24,mi=Math.floor(t%60);const night=hh<6||hh>=19;
    const tm=(typeof dayLabel==='function'?dayLabel():'Day '+S.day)+'  '+hh+':'+(mi<10?'0':'')+mi;
    let zn='island';try{zn=zoneOf(player.x);}catch(e){}if(player.x>1700&&player.x<1860)zn='srp';
    const Wx=(typeof WEATHERS!=='undefined'&&WEATHERS[S.wx||0])||{icon:'☀',label:''};
    let q=null,tq=null;try{const L=QUESTS().filter(x=>x.open),dn=x=>x.steps.length&&x.steps.every(y=>y[1]);tq=L.find(x=>x.id===S.track&&!dn(x)&&!x.locked)||null;
      /* Paul, 12 Dec 2026: the card stayed on 'Bring Mum & Dad' after it was done and a tracked quest never showed. The card now shows the tracked quest; with none, the main goal while it is unfinished, then the next unfinished quest */
      const mq=L.find(x=>x.id==='main');q=tq||(window.__advPath&&__advPath()?L.find(x=>/^story_adv/.test(x.id)&&!dn(x)):null)||(mq&&!dn(mq)&&!(window.__advPath&&__advPath())?mq:null)||L.find(x=>!dn(x)&&!x.locked&&x.id!=='main')||(mq&&!dn(mq)?mq:null)||null;}catch(e){}
    const ph=(()=>{try{return phase();}catch(e){return'';}})();
    const st=Math.round(S.stamina==null?100:S.stamina);
    const tg=typeof curQuest!=='undefined'?curQuest:null;const remote=tg?.bw&&tg.zone!==zn;const dist=tg?Math.round(Math.hypot(tg.x-player.x,tg.z-player.z)*10):null;
    const obj=tg?.bw?'':(()=>{try{return objective();}catch(e){return'';}})();
    const key=[tm,zn,S.wx,S.temp,Math.floor(S.coins),q&&JSON.stringify(q.steps),q&&q.title,tq&&tq.id,tq&&JSON.stringify(tq.steps),dist,tg&&tg.label,ph,st,qMin,player.carry,obj,LANG].join('|');
    if(key===last&&!force)return;last=key;
    // pills
    const ti=H.querySelector('#h2time');ti.querySelector('i').innerHTML=night?I.moon:I.sun;txt(ti.querySelector('span'),tm);
    ti.classList.toggle('cafe',ph==='cafe');
    txt(H.querySelector('#h2place span'),trS(ZNH[zn]||(typeof TOWN_NAME!=='undefined'&&TOWN_NAME[zn])||ZN&&ZN[zn]||'Rottnest Island'));
    const wx=H.querySelector('#h2wx');if(wx.dataset.ic!==Wx.icon){wx.dataset.ic=Wx.icon;const ic=wx.querySelector('i');if(/☀/.test(Wx.icon))ic.innerHTML=I.sun;else ic.textContent=Wx.icon;}txt(wx.querySelector('span'),(S.temp!=null?S.temp:25)+'°C');
    wx.classList.toggle('low',st<=30);if(st<=30){txt(wx.querySelector('span'),(S.temp!=null?S.temp:25)+'°C · '+trS('Stamina')+' '+st+'%');}
    // story card
    if(q){qc.dataset.q=q.id;qc.hidden=false;qc.classList.toggle('min',qMin);txt(qc.querySelector('.hd b'),trS(q.title));const nx=q.steps.findIndex(x=>!x[1]);
      const steps=q.steps.map((x,i)=>({s:x[0],d:!!x[1],n:i===nx}));let show=steps;if(steps.length>4){const a=Math.max(0,Math.min(nx<0?steps.length-4:nx-1,steps.length-4));show=steps.slice(a,a+4);}
      qc.querySelector('ul').innerHTML=show.map(x=>'<li class="'+(x.d?'done':x.n?'next':'')+'"><span class="ck">'+(x.d?'✓':'')+'</span><span>'+esc(trS(x.s))+'</span></li>').join('');
      const toggle=qc.querySelector('.tg'),action=qMin?'Show tracked quest':'Hide tracked quest';
      txt(toggle,qMin?'›':'‹');toggle.setAttribute('aria-expanded',String(!qMin));toggle.setAttribute('aria-label',action);toggle.title=action;}else qc.hidden=true;
    const cr=qc.querySelector('.carry');cr.hidden=!player.carry;if(player.carry){try{txt(cr,'☕ '+trS('Carrying: '+ITEMS[player.carry].name));}catch(e){}}
    txt(qc.querySelector('.obj'),obj?trS(obj):'');qc.querySelector('.obj').hidden=!obj;
    // tracking banner
    const tb=H.querySelector('#h2track');const show=tq&&!(q&&tq.id===q.id);
    {const go=qc.querySelector('.go');const on=q&&tq&&tq.id===q.id&&tg&&dist!=null;go.hidden=!on;if(on)txt(go,'📍 '+trS(tg.label||'')+(remote?'':(' · '+dist+' m')));}
    if(show){tb.hidden=false;const nx=tq.steps.find(x=>!x[1]);txt(tb.querySelector('.tt'),trS(tq.title));txt(tb.querySelector('b'),trS(nx?nx[0]:'All steps done — reward unlocked!'));
      txt(tb.querySelector('.st'),tg?trS(tg.label||'')+(dist!=null?' · '+dist+' m':''):'');}else tb.hidden=true;
    txt(H.querySelector('#h2coins span'),Math.floor(S.coins||0).toLocaleString('en-AU'));
    {const tb=document.getElementById('takeMeBtn'),slot=qc.querySelector('.tm');if(tb&&tb.parentElement!==slot)slot.appendChild(tb);}
    // the photo button follows the old one (only shown where a postcard can be taken)
  }
  (function loop(){try{draw();}catch(e){}setTimeout(loop,250);})();
  // wood tab with an icon on the main panels; their own headings become plain titles
  const TABS={questOv:['quests','Quests'],bagOv:['bag','Bag'],guideOv:['guide','Guide'],radioOv:['radio','Radio'],pauseOv:['gear','Settings'],mapOv:['map','Map']};
  Object.keys(TABS).forEach(id=>{const c=document.querySelector('#'+id+' .card');if(!c)return;c.classList.add('h2tabbed');const t=document.createElement('div');t.className='h2tab';t.innerHTML='<i>'+I[TABS[id][0]]+'</i><span>'+TABS[id][1]+'</span>';c.insertBefore(t,c.firstChild);});

  // ---- RPG-style Quests panel (Paul 12 Dec 2026): All/Main/Side/Daily/Completed, list left, picture + details right ----
  const PIN='<svg viewBox="0 0 48 48"><path d="M24 44S9 29 9 19a15 15 0 0130 0c0 10-15 25-15 25z" fill="#5a3a08"/><circle cx="24" cy="19" r="6" fill="#ffe28a"/></svg>';
  const kindOf=q=>(q.id==='main'||q.id==='hq'||/^story_/.test(q.id))?'main':/daily|special/i.test(q.id+' '+q.title)?'daily':'side';
  const KLAB={main:'Main',side:'Side',daily:'Daily'};
  const qIcon=q=>{const t=(q.id+' '+q.title).toLowerCase();return q.id==='main'?'⛴️':q.id==='hq'?'☕':/story/.test(t)?'📖':/daily|special/.test(t)?'📅':/shell/.test(t)?'🐚':/fish|boat|jetty|wreck|dive/.test(t)?'🐟':/star/.test(t)?'⭐':/festival|meteor/.test(t)?'🎉':/build|room|house|cottage|bench|planter/.test(t)?'🏠':/garden|crop|seed|grow/.test(t)?'🌱':/friend|chat|talk|tea/.test(t)?'💬':/photo|postcard/.test(t)?'📷':/camp|fire|van/.test(t)?'🏕️':/race|ski/.test(t)?'🏁':/bird|fly|chick/.test(t)?'🐦':'📜';};
  const qDone=q=>q.steps.length&&q.steps.every(x=>x[1]);
  const rwText=r=>r==null?'':typeof r==='string'?r:(r.textContent||String(r));
  let qFilt=null;
  function qCard(){const c=document.querySelector('#questOv .card');if(!c)return null;if(!c.querySelector('.h2rp')){c.classList.add('h2rpg');const x=document.createElement('button');x.type='button';x.className='h2x';x.setAttribute('aria-label','Close');x.textContent='✕';x.onclick=()=>hideOverlays();c.appendChild(x);const r=document.createElement('div');r.className='h2rp';c.appendChild(r);}return c.querySelector('.h2rp');}
  const _rq=renderQuest;
  renderQuest=function(){try{_rq();}catch(e){}
    const R=qCard();if(!R)return;const all=QUESTS().filter(q=>q.open);if(!all.length)return;
    let q=all.find(x=>x.id===qSel)||all[0];
    if(!qFilt)qFilt=qDone(q)?'done':kindOf(q);
    const inF=x=>qFilt==='all'?!qDone(x):qFilt==='done'?qDone(x):kindOf(x)===qFilt&&!qDone(x);
    const L=all.filter(inF);if(!inF(q)&&L.length){q=L[0];qSel=q.id;}
    const F=[['all','All'],['main','Main'],['side','Side'],['daily','Daily'],['done','Completed']];
    const done=qDone(q),tracked=S.track===q.id&&!done,k=done?'done':kindOf(q);const nx=q.steps.findIndex(x=>!x[1]);
    R.innerHTML='<div class="ftabs">'+F.map(([a,b])=>'<button type="button" data-f="'+a+'" class="'+(qFilt===a?'on':'')+'">'+esc(trS(b))+'</button>').join('')+'</div>'+
      '<div class="list">'+(L.length?L.map(x=>{const kk=qDone(x)?'done':kindOf(x);const n=x.steps.find(s=>!s[1]);return '<div class="row'+(x.id===q.id?' on':'')+'" data-q="'+esc(x.id)+'"><span class="ic">'+qIcon(x)+'</span><span><b>'+esc(trS(x.title))+'</b><small>'+esc(trS(n?n[0]:x.giver||''))+'</small></span>'+(kk==='main'||x.id===S.track?'<span class="h2badge2 '+kk+'">'+esc(trS(x.id===S.track&&!qDone(x)?'Tracking':KLAB[kk]||'Done'))+'</span>':'<span></span>')+'<span class="chev">›</span></div>';}).join(''):'<div class="empty">'+esc(trS('Nothing here yet'))+'</div>')+'</div>'+
      '<div class="det"><div class="pic" style="background-position:'+(['50% 40%','20% 60%','80% 50%','35% 80%','65% 25%'][Math.abs([...q.id].reduce((a,c)=>a+c.charCodeAt(0),0))%5])+'"></div>'+
      '<div class="dh"><b>'+esc(trS(q.title))+'</b><span class="h2badge2 '+k+'">'+esc(trS(done?'Done':KLAB[k]))+'</span></div>'+(q.giver?'<div class="giv">'+esc(trS(q.giver))+'</div>':'')+
      '<p class="ds">'+esc(trS(q.desc||''))+'</p><ul class="stp">'+q.steps.map((x,i)=>'<li class="'+(x[1]?'done':i===nx?'next':'')+'"><span class="ck">'+(x[1]?'✓':'')+'</span><span>'+esc(trS(x[0]))+'</span></li>').join('')+'</ul>'+
      '<div class="ft"><div class="rw"><b>'+esc(trS('Reward'))+'</b><i>'+I.coin+'</i><span>'+esc(trS(rwText(q.reward)))+'</span></div>'+(done?'':'<button type="button" class="h2go'+(tracked?' off':'')+'"><i>'+PIN+'</i>'+esc(trS(tracked?'Stop tracking':'Track Quest'))+'</button>')+'</div></div>';
    R.querySelectorAll('.ftabs button').forEach(b=>b.onclick=()=>{qFilt=b.dataset.f;const M=QUESTS().filter(x=>x.open&&(qFilt==='all'?!qDone(x):qFilt==='done'?qDone(x):kindOf(x)===qFilt&&!qDone(x)));if(M.length)qSel=M[0].id;renderQuest();});
    R.querySelectorAll('.row[data-q]').forEach(b=>b.onclick=()=>{qSel=b.dataset.q;renderQuest();R.querySelector('.det').scrollTop=0;});
    const go=R.querySelector('.h2go');if(go)go.onclick=()=>{S.track=S.track===q.id?null:q.id;save();if(S.track)toast('Tracking: '+q.title);renderQuest();draw(true);};};
  {const _oq=openQuest;openQuest=function(id,isNew){qFilt=null;return _oq(id,isNew);};}
  // ---- RPG-style Guide panel: category tabs, topic list left, picture + page right with 1/n paging ----
  let gSel={};
  function gCard(){const c=document.querySelector('#guideOv .card');if(!c)return null;if(!c.querySelector('.h2rp')){c.classList.add('h2rpg');const x=document.createElement('button');x.type='button';x.className='h2x';x.setAttribute('aria-label','Close');x.textContent='✕';x.onclick=()=>hideOverlays();c.appendChild(x);const r=document.createElement('div');r.className='h2rp';c.appendChild(r);}return c.querySelector('.h2rp');}
  const _rg=renderGuide;
  renderGuide=function(){_rg();const R=gCard();if(!R)return;const B=document.getElementById('gdBody'),T=document.getElementById('gdTabs');
    const tabs=[...T.querySelectorAll('button')].map(b=>({b,on:b.classList.contains('on'),t:b.textContent}));
    const cards=[...B.querySelectorAll('.gdC')];const zrow=B.querySelector(':scope>.qtabs');
    const key=guideTab+'|'+(typeof guideZone!=='undefined'?guideZone:'');let i=Math.min(gSel[key]||0,Math.max(0,cards.length-1));
    R.innerHTML='<div class="ftabs"></div><div class="list"></div><div class="det"><div class="pic"></div><div class="dh"><b></b><span class="h2badge2" hidden></span></div><p class="ds"></p><div class="gx"></div><div class="pg"><button type="button" class="pv" aria-label="Previous">‹</button><span></span><button type="button" class="nx" aria-label="Next">›</button></div><span class="mascot">'+I.kip+'</span></div>';
    const ft=R.querySelector('.ftabs');tabs.forEach(t=>{const b=document.createElement('button');b.type='button';b.textContent=t.t;if(t.on)b.className='on';b.onclick=()=>t.b.click();ft.appendChild(b);});
    const L=R.querySelector('.list');
    if(zrow){const z=document.createElement('div');z.className='zf';[...zrow.querySelectorAll('button')].forEach(o=>{const b=document.createElement('button');b.type='button';b.textContent=o.textContent;if(o.classList.contains('on'))b.className='on';b.onclick=()=>o.click();z.appendChild(b);});L.appendChild(z);}
    if(!cards.length){L.insertAdjacentHTML('beforeend','<div class="empty">'+esc(trS('Nothing here yet'))+'</div>');}
    cards.forEach((c,n)=>{const r=document.createElement('div');r.className='row plain'+(n===i?' on':'');const t=c.querySelector('.gdT');const tt=t?t.childNodes[0]&&t.childNodes[0].textContent:'';r.innerHTML='<span><b></b></span><span class="chev">›</span>';r.querySelector('b').textContent=tt||'';r.onclick=()=>{gSel[key]=n;show(n);};L.appendChild(r);});
    const D=R.querySelector('.det');
    function show(n){i=n;gSel[key]=n;[...L.querySelectorAll('.row')].forEach((r,k)=>r.classList.toggle('on',k===n));const c=cards[n];if(!c)return;const t=c.querySelector('.gdT'),tag=t&&t.querySelector('.gdTag');
      D.querySelector('.dh b').textContent=t?(t.childNodes[0]&&t.childNodes[0].textContent||''):'';const bg=D.querySelector('.dh .h2badge2');bg.hidden=!tag;if(tag)bg.textContent=tag.textContent;
      const p=c.querySelector(':scope>p');D.querySelector('.ds').textContent=p?p.textContent:'';
      const gx=D.querySelector('.gx');gx.innerHTML='';[...c.children].forEach(ch=>{if(ch===t||ch===p)return;gx.appendChild(ch);});
      {const GP=['home-art.webp','art/scenes/rottnest-jetty-fishing.webp','art/scenes/rottnest-icecream.webp'],gi=(n+guideTab.length)%GP.length,pc=D.querySelector('.pic');pc.style.backgroundImage='url('+GP[gi]+')';pc.style.backgroundPosition=gi?'50% 55%':['50% 40%','20% 60%','80% 50%'][n%3];}
      D.querySelector('.pg span').textContent=(n+1)+' / '+cards.length;D.querySelector('.pv').disabled=n<=0;D.querySelector('.nx').disabled=n>=cards.length-1;D.scrollTop=0;
      const row=L.querySelectorAll('.row')[n];if(row&&row.scrollIntoView)row.scrollIntoView({block:'nearest'});}
    D.querySelector('.pv').onclick=()=>{if(i>0)show(i-1);};D.querySelector('.nx').onclick=()=>{if(i<cards.length-1)show(i+1);};
    show(i);};
  HUD2.draw=draw;HUD2.wheel=wheel;window.__HUD2=HUD2;
})();
/* Battle maps (Paul, 20 Dec 2026: 'ถ้ามีปุ่ม action ขึ้นใน map ต่อสู้ ให้ย้ายปุ่ม action ไปอยู่ทางซ้ายของปุ่ม auto skill ให้ปุ่มขนาดเท่ากัน'):
   while body.combatOnFoot the action button sits just left of the battle's Auto Skill button (#routine in #fieldBattle's shadow root),
   the same size as it. Placed by measuring that button; falls back to the CSS spot above when it is not there. */
(function actBesideAuto(){
  const act=document.getElementById('act');let last='';
  function step(){
    try{
      if(!document.body.classList.contains('combatOnFoot')){if(last){act.style.removeProperty('left');act.style.removeProperty('top');act.style.removeProperty('right');act.style.removeProperty('bottom');act.style.removeProperty('width');act.style.removeProperty('height');last='';}return;}
      /* talk button by the NPC (Paul, 21 Dec 2026: 'ปุ่มคุยเป็นปุ่มวงกลมเล็กๆ ขนาดเท่าปุ่มสกิล ขึ้นทางขวาของ npc'): when the target is a 'Talk to …' tap point,
         the round action button floats 46 px right of that NPC's screen position instead of sitting by Auto Skill. */
      try{const c=typeof current!=='undefined'?current:null;
        if(c&&/^(Talk|คุย)/i.test(String(c.label||'').replace(/^[^\p{L}]+/u,''))&&!dlgOpen()&&!overlay){/* labels often start with an emoji (💬 / ✅ / ❗) */
          const V=new THREE.Vector3(c.x,(typeof groundY==='function'?groundY(c.x,c.z):0)+1.0,c.z);scene.localToWorld(V);V.project(camera);
          if(V.z<1&&V.z>-1){const w=innerWidth,hh=innerHeight,px=(V.x*.5+.5)*w,py=(-V.y*.5+.5)*hh,s0=56,x0=Math.round(Math.min(w-s0-6,px+46)),y0=Math.round(Math.max(6,Math.min(hh-s0-6,py-s0/2)));
            act.style.setProperty('left',x0+'px','important');act.style.setProperty('top',y0+'px','important');act.style.setProperty('right','auto','important');act.style.setProperty('bottom','auto','important');
            act.style.setProperty('width',s0+'px','important');act.style.setProperty('height',s0+'px','important');last='npc';return;}}
        if(last==='npc')last='';}catch(e){}
      const h=document.getElementById('fieldBattle'),r=h&&h.shadowRoot&&h.shadowRoot.getElementById('routine');
      if(!r||!r.offsetParent){return;}
      const b=r.getBoundingClientRect();if(!b.width)return;
      const s=Math.round(b.width),x=Math.round(b.left-s-8),y=Math.round(b.top+(b.height-s)/2),k=x+','+y+','+s;if(k===last)return;last=k;
      act.style.setProperty('left',x+'px','important');act.style.setProperty('top',y+'px','important');
      act.style.setProperty('right','auto','important');act.style.setProperty('bottom','auto','important');
      act.style.setProperty('width',s+'px','important');act.style.setProperty('height',s+'px','important');
    }catch(e){}
  }
  if(act)setInterval(step,90);
})();
/* Battle buttons skin (Paul, 20 Dec 2026: 'ปรับปุ่ม attack ให้ design สวยประมาณในภาพ', his mock-up: carved wood rings, crossed swords, cream
   uppercase labels, square wood hotbar slots with a number tab). A <style> put into the battle's shadow root (#fieldBattle), so the battle
   module's own file is untouched. Attack = the last #keys button; Auto Skill = #routine; hotbar = #hotbar. */
(function battleSkin(){
  const SW="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g stroke-linecap="round" stroke-linejoin="round"><g><path d="M14 10l26 26" stroke="#3a2210" stroke-width="9"/><path d="M14 10l26 26" stroke="#e9eef2" stroke-width="5"/><path d="M14 10l26 26" stroke="#fff" stroke-width="1.6" opacity=".8"/><path d="M34 42l8-8" stroke="#3a2210" stroke-width="9"/><path d="M34 42l8-8" stroke="#d9a43c" stroke-width="5"/><path d="M42 42l8 8" stroke="#3a2210" stroke-width="8"/><path d="M42 42l8 8" stroke="#8a4f22" stroke-width="4"/></g><g transform="translate(64 0) scale(-1 1)"><path d="M14 10l26 26" stroke="#3a2210" stroke-width="9"/><path d="M14 10l26 26" stroke="#e9eef2" stroke-width="5"/><path d="M14 10l26 26" stroke="#fff" stroke-width="1.6" opacity=".8"/><path d="M34 42l8-8" stroke="#3a2210" stroke-width="9"/><path d="M34 42l8-8" stroke="#d9a43c" stroke-width="5"/><path d="M42 42l8 8" stroke="#3a2210" stroke-width="8"/><path d="M42 42l8 8" stroke="#8a4f22" stroke-width="4"/></g></g></svg>');
  const WOOD='radial-gradient(circle at 50% 32%,#8a5a33 0,#6a4022 46%,#47290f 100%)';
  const css=`
.brewRoot #ui #keys button[aria-label^="Attack"]{background:${WOOD}!important;border:5px solid #d9a64a!important;color:#fff3d0!important;
 box-shadow:0 0 0 3px #4a2a12,0 5px 0 #2c1809,0 8px 12px #0006,inset 0 0 0 3px #7a4a26,inset 0 -6px 12px #0005!important;
 font:900 15px/1 'QCNum','Kanit',system-ui,sans-serif!important;text-transform:uppercase;letter-spacing:.06em;text-shadow:0 2px 0 #2a1608,0 0 4px #2a1608!important;
 display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:1px}
.brewRoot #ui #keys button[aria-label^="Attack"] em{font-size:0!important;display:block!important;width:46px!important;height:40px!important;background:url("${SW}") center/contain no-repeat!important;border:0!important;box-shadow:none!important;margin:0 0 2px}
.brewRoot #ui #keys button[aria-label^="Attack"] em svg{display:none!important}
.brewRoot #ui #keys button[aria-label^="Attack"] small{font:800 10px/1 'QCNum','Kanit',system-ui,sans-serif!important;color:#ffd58a!important;letter-spacing:.08em;margin-top:1px}
.brewRoot #ui #keys button[aria-label^="Attack"]:after{display:none!important}
.brewRoot #ui #keys button[aria-label="Attack · On"]{border-color:#ffd25a!important;box-shadow:0 0 0 3px #4a2a12,0 0 14px 4px #ffcf5a99,0 5px 0 #2c1809,inset 0 0 0 3px #7a4a26!important}
.brewRoot #ui #keys button[aria-label="Attack · On"] small{color:#9cf08a!important}
.brewRoot #ui #automation #routine{width:62px!important;height:62px!important;border-radius:50%!important;padding:0!important;background:${WOOD}!important;border:4px solid #d9a64a!important;
 box-shadow:0 0 0 2px #4a2a12,0 4px 0 #2c1809,0 6px 10px #0006,inset 0 0 0 2px #7a4a26!important;color:#fff3d0!important;
 font:900 11px/1.05 'QCNum','Kanit',system-ui,sans-serif!important;text-transform:uppercase;letter-spacing:.04em;text-shadow:0 2px 0 #2a1608!important;white-space:normal!important}
.brewRoot #ui #automation #routine:before{display:none!important}
.brewRoot #ui #automation #routine.on{border-color:#8fe07a!important;box-shadow:0 0 0 2px #24461b,0 0 12px 3px #8fe07a88,0 4px 0 #2c1809,inset 0 0 0 2px #3f6a2a!important;background:radial-gradient(circle at 50% 32%,#4f7a36,#2d4d1e 60%,#1f3514)!important}
.brewRoot #ui #hotbar{background:none!important;border:0!important;box-shadow:none!important;gap:9px!important;padding:0!important}
.brewRoot #ui #hotbar button{width:54px!important;height:54px!important;border-radius:10px!important;border:4px solid #b98845!important;
 background:radial-gradient(circle at 50% 40%,#6a4528,#3a2310)!important;box-shadow:0 0 0 2px #3a2210,0 4px 0 #24130a,inset 0 0 0 2px #7a5230!important;overflow:visible}
.brewRoot #ui #hotbar button i{left:-6px!important;top:-8px!important;width:18px;height:18px;border-radius:5px;background:#5a3519;border:2px solid #d9a64a;display:grid;place-items:center;color:#fff3d0!important;font:800 11px/1 'QCNum','Kanit',system-ui,sans-serif!important}
.brewRoot #ui #hotbar button.empty{opacity:1!important}.brewRoot #ui #hotbar button.empty:after{content:''!important}
@media(max-width:900px),(max-height:560px){.brewRoot #ui #hotbar button{width:44px!important;height:44px!important}.brewRoot #ui #automation #routine{width:54px!important;height:54px!important;font-size:10px!important}}`;
  setInterval(()=>{try{const h=document.getElementById('fieldBattle'),r=h&&h.shadowRoot;if(!r||r.getElementById('atkSkin'))return;
    const s=document.createElement('style');s.id='atkSkin';s.textContent=css;(r.querySelector('.brewRoot')||r).appendChild(s);}catch(e){}},500);
})();
