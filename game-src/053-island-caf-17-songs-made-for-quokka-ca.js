// ---------- Island Café: 17 songs made for Quokka Cafe and Kip the Barista, played from music/*.mp3 (Paul, Dec 2026) ----------
// A file station next to the generated ones: the default radio station. Songs stream from music/ (the service worker leaves them alone),
// through RADIO.master when the page is served over http(s), or straight from the audio element when opened as a local file.
const FSTN={island:{list:[
 {t:'Island Café Main Theme',f:'01-island-cafe-main-theme.mp3'},
 {t:'Busy Morning',f:'02-busy-morning.mp3'},
 {t:'Rush',f:'03-rush.mp3'},
 {t:'Mediterranean Harbour',f:'04-mediterranean-harbour.mp3'},
 {t:'Mediterranean Harbourside',f:'05-mediterranean-harbourside.mp3'},
 {t:'Campsite Serenade',f:'06-campsite-serenade.mp3'},
 {t:'Campsite Chill',f:'07-campsite-chill.mp3'},
 {t:'Campsite in Japan',f:'08-campsite-in-japan.mp3'},
 {t:'Sunset at the Docks',f:'09-sunset-at-the-docks.mp3'},
 {t:'Till We Meet Again',f:'10-till-we-meet-again.mp3'},
 {t:'I Miss You over Quokka Island',f:'11-i-miss-you-over-quokka-island.mp3'},
 {t:'Two Paths, One Dawn',f:'12-two-paths-one-dawn.mp3'},
 {t:'We Got Each Other Through the Darkest Day',f:'13-we-got-each-other.mp3'},
 {t:'Rain on the Window',f:'14-rain-on-the-window.mp3'},
 {t:'Late Night by the Sea',f:'15-late-night-by-the-sea.mp3'},
 {t:'You Are Not Here Anymore',f:'16-you-are-not-here-anymore.mp3'},
 {t:'Island Lullaby',f:'17-island-lullaby.mp3'}]}};
const FMUS={el:null,g:null,i:-1,on:false};
const FM_LVL=.4;// songs are mastered louder than the generated stations
function fmEl(){if(FMUS.el)return FMUS.el;const a=new Audio();a.preload='auto';a.addEventListener('ended',()=>{if(FMUS.on)fmGo(FMUS.i+1);});FMUS.el=a;
  if(RADIO.ctx&&location.protocol!=='file:'){try{const s=RADIO.ctx.createMediaElementSource(a);const g=RADIO.ctx.createGain();g.gain.value=FM_LVL;s.connect(g);g.connect(RADIO.master);FMUS.g=g;}catch(e){FMUS.g=null;}}
  fmVol();return a;}
function fmVol(){if(FMUS.el&&!FMUS.g)FMUS.el.volume=Math.max(0,Math.min(1,RADIO.vol*.9*FM_LVL));}
function fmList(){return FSTN[RADIO.st]?FSTN[RADIO.st].list:FSTN.island.list;}
function fmGo(i,quiet){const L=fmList();FMUS.i=((i%L.length)+L.length)%L.length;const a=fmEl();a.src='music/'+L[FMUS.i].f;FMUS.on=true;const p=a.play();if(p&&p.catch)p.catch(()=>{});
  try{localStorage.setItem('quokka-radio-song',String(FMUS.i));}catch(e){}if(!quiet&&running)toast('\u266b Now playing: '+L[FMUS.i].t,2.6);try{if(overlay==='radio')renderRadio();}catch(e){}}
function fmStart(){if(FMUS.on&&FMUS.el&&!FMUS.el.paused)return;if(FMUS.i<0){let s=0;try{const v=localStorage.getItem('quokka-radio-song');if(v!=null)s=(+v+1)||0;}catch(e){}fmGo(s);}else{FMUS.on=true;const p=fmEl().play();if(p&&p.catch)p.catch(()=>{});}}
function fmStop(){FMUS.on=false;if(FMUS.el&&!FMUS.el.paused)FMUS.el.pause();}
{const _play=radioPlay;radioPlay=function(st,keepPl){if(FSTN[st||RADIO.st]===undefined)fmStop();_play(st,keepPl);if(FSTN[RADIO.st]&&RADIO.ctx)fmStart();};}
{const _sch=radioSchedule;radioSchedule=function(){if(FSTN[RADIO.st])return;_sch();};}
{const _vol=radioVol;radioVol=function(v){_vol(v);fmVol();};}
{const _ren=renderRadio;renderRadio=function(){_ren();if(!FSTN[RADIO.st])return;const n=$('#rdNow');if(!n)return;const L=fmList(),k=Math.max(0,FMUS.i),tr=L[k];n.innerHTML='';
  const sp=document.createElement('span');sp.textContent='\u266b Song '+(k+1)+'/'+L.length+' \u00b7 '+tr.t+'  ';n.appendChild(sp);
  [['\u23ee','Previous song',-1],['\u23ed','Next song',1]].forEach(([g,l,d])=>{const b=document.createElement('button');b.type='button';b.className='btn ghost';b.style.padding='2px 10px';b.style.marginLeft='6px';b.textContent=g;b.setAttribute('aria-label',l);b.onclick=()=>{fmGo(k+d);};n.appendChild(b);});};}
document.addEventListener('visibilitychange',()=>{if(!FMUS.el)return;if(document.hidden){if(!FMUS.el.paused)FMUS.el.pause();}else if(FMUS.on&&FSTN[RADIO.st]){const p=FMUS.el.play();if(p&&p.catch)p.catch(()=>{});}});
// ---------- Dream Code: visit a friend's island (no server) ----------
let VISIT=null;
const DREAM_KEYS=['day','cafeLv','cafeStyle','cafeStyles','outfit','ward','plots','props','rooms','furn','biz','jetty','ferryco','wish','staff','pc','menu','unlock','fr','museum','bundles','stars','fdex','bugs','fos','servedTotal','parentsDay','ownBike'];
async function b64Pack(str){const bytes=new TextEncoder().encode(str);let out=bytes,tag='0';
  try{if(window.CompressionStream){const cs=new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));out=new Uint8Array(await new Response(cs).arrayBuffer());tag='1';}}catch(e){out=bytes;tag='0';}
  let bin='';out.forEach(b=>bin+=String.fromCharCode(b));return tag+btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
async function b64Unpack(s){const tag=s[0];let b=s.slice(1).replace(/-/g,'+').replace(/_/g,'/');while(b.length%4)b+='=';const bin=atob(b);const bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  if(tag==='1'){const ds=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return new TextDecoder().decode(await new Response(ds).arrayBuffer());}return new TextDecoder().decode(bytes);}
