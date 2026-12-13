// ---------- Main theme + radio tip (Paul, 13 Dec 2026: 'ช่วงเปิดเกมกับ prologue กับตอนเข้าเกมแล้ว ให้เปิดเพลง main theme (เพลงที่ 1)
// แล้วมีกล่องข้อความแนะนำ radio ว่าเปิดปิดได้ จากนั้นค่อยแนะนำ main quest ต่อ') ----------
// 1. Title screen and the story pages: the Island Café Main Theme (song 1) starts at the first tap or key (browsers block sound before one).
// 2. Entering the game: the theme keeps playing (or starts from song 1); coming back from the Island Builder leaves the radio as it was.
// 3. A radio tip card (once per device, 'qc-radio-tip'): music comes from Kip's radio, keep it on or turn it off, where to find it later.
//    On a new game it comes after Kip's opening lines and before the main quest card (openQuest('main',true)).
// Radio turned off by the player ('off') is respected everywhere. ?notheme = old behaviour.
var THEME_LIVE=true;
if(THEME_LIVE&&!/[?&#]notheme\b/.test(location.search+location.hash))(()=>{try{
const TH={tipShown:false};window.__THEME=TH;
const fromBuilder=/\/lib\/engines\/editor\//.test(document.referrer||'');
const off=()=>{try{return RADIO.st==='off';}catch(e){return true;}};
function playTheme(){if(off())return;try{if(!(FMUS.on&&FMUS.i===0&&FMUS.el&&!FMUS.el.paused)){radioPlay();fmGo(0,true);}}catch(e){}}
TH.play=playTheme;TH.qaStart=d=>startGame(d);TH.state=()=>({i:FMUS.i,on:FMUS.on,src:FMUS.el&&FMUS.el.src,running,tip:!ov.hidden,radio:RADIO.st});/* QA */
// 1. title screen / story pages: first gesture before the game runs
function first(){removeEventListener('pointerdown',first,true);removeEventListener('keydown',first,true);if(!running&&!fromBuilder)playTheme();}
addEventListener('pointerdown',first,true);addEventListener('keydown',first,true);
// 2. entering the game
{const _sg=startGame;startGame=function(data){TH.newGame=!data;const r=_sg.apply(this,arguments);if(!fromBuilder)setTimeout(playTheme,450);
  if(data&&!seen())setTimeout(()=>{if(running&&!overlay)showTip();},2600);return r;};}
// 3. radio tip
const seen=()=>{try{return localStorage.getItem('qc-radio-tip')==='1';}catch(e){return true;}};
const css=document.createElement('style');css.textContent=`
#rtipOv{position:fixed;inset:0;z-index:95;display:grid;place-items:center;background:rgba(20,16,12,.35);font-family:Fredoka,Mitr,system-ui,sans-serif}
#rtipOv[hidden]{display:none}
#rtipOv .c{width:min(380px,calc(100vw - 32px));background:linear-gradient(#fdf7ea,#f4e6c8);border:3px solid #b07a45;border-radius:18px;box-shadow:inset 0 0 0 2px #fffaf0,0 4px 0 #7a4a22,0 10px 24px rgba(0,0,0,.3);padding:16px 18px 14px;color:#3d2717;text-align:center}
#rtipOv .ic{font-size:40px;line-height:1}#rtipOv h3{margin:6px 0 4px;font-size:20px}#rtipOv p{margin:6px 0;font-size:14px;line-height:1.45}
#rtipOv .now{display:inline-block;margin:4px 0 8px;padding:4px 10px;border-radius:12px;background:#25324d;color:#ffe9b0;font-size:12px}
#rtipOv .b{display:flex;gap:8px;margin-top:10px}#rtipOv button{flex:1;font:inherit;font-weight:700;font-size:15px;border:0;border-radius:12px;padding:10px 8px;cursor:pointer}
#rtipOv .on{background:linear-gradient(#ffd96a,#f6b93a);color:#4a2e1a;box-shadow:0 3px 0 #c8801a}#rtipOv .no{background:#efe2c8;color:#5a3a22;box-shadow:0 3px 0 #d8c4a0}`;
document.head.appendChild(css);
const ov=document.createElement('div');ov.id='rtipOv';ov.hidden=true;
ov.innerHTML='<div class="c" role="dialog" aria-label="Island Café Radio"><div class="ic">📻</div><h3>Island Café Radio</h3><div class="now">♫ Now playing: Island Café Main Theme</div>'+
 '<p>The music comes from Kip’s radio. You can turn it on or off any time: tap the book button at the top right, then <b>Radio</b>.</p>'+
 '<div class="b"><button type="button" class="no">🔇 Turn it off</button><button type="button" class="on">🎵 Keep the music</button></div></div>';
document.body.appendChild(ov);
let after=null;
function done(keep){ov.hidden=true;try{localStorage.setItem('qc-radio-tip','1');}catch(e){}
  if(!keep){try{radioPlay('off');}catch(e){}try{toast('Radio off · turn it back on from the book button → Radio',3);}catch(e){}}
  const f=after;after=null;if(f)setTimeout(f,150);}
ov.querySelector('.on').onclick=()=>done(true);ov.querySelector('.no').onclick=()=>done(false);
function showTip(next){TH.tipShown=true;after=next||null;ov.querySelector('.now').style.display=off()?'none':'';ov.hidden=false;}
TH.showTip=showTip;
// new game: Kip's lines -> radio tip -> main quest card
{const _oq=openQuest;openQuest=function(id,isNew){if(id==='main'&&isNew&&TH.newGame&&!seen()&&!TH.tipShown){const a=arguments,t=this;showTip(()=>_oq.apply(t,a));return;}return _oq.apply(this,arguments);};}
console.log('THEME intro on');
}catch(e){console.warn('theme intro',e);}})();
