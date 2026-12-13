// ---------- Camera tilt (Paul, 29 Nov 2026 Tree Lab tilt; 5 Dec 2026: 'ลอคให้เลือกมุมกล้องก้มเงยได้ 40-45 องศา') ----------
// The camera looks down between 40 and 45 degrees, never outside it, on every map. The player picks the tilt:
//  - menu ☰ → Settings → "Camera tilt 45°" steps 45 → 44 → 43 → 42 → 41 → 40 → 45;
//  - two fingers sliding up/down on the screen, or the [ and ] keys, move it smoothly inside 40-45.
// Saved on the device as 'qc-tilt' (default 45). Distance, zoom buttons and turning stay as they were. ?oldcam = the old tilt.
var CAMLOCK_LIVE=true;
const CAMTILT={min:40,max:45,deg:45};window.__CAMTILT=CAMTILT;
if(CAMLOCK_LIVE&&!/[?&#]oldcam\b/.test(location.search+location.hash)&&typeof CAM_DIR!=='undefined')(()=>{
  try{const v=parseFloat(localStorage.getItem('qc-tilt'));if(v>=CAMTILT.min&&v<=CAMTILT.max)CAMTILT.deg=v;}catch(e){}
  const btns=[];
  function set(d,keep){d=Math.max(CAMTILT.min,Math.min(CAMTILT.max,d));CAMTILT.deg=d;const r=d*Math.PI/180;CAM_DIR.set(0,Math.sin(r),Math.cos(r));
    btns.forEach(b=>{b.textContent='Camera tilt '+Math.round(d)+'°';});if(!keep)try{localStorage.setItem('qc-tilt',String(+d.toFixed(2)));}catch(e){}}
  CAMTILT.set=set;set(CAMTILT.deg,true);
  /* menu button (lands in Settings) */
  function addBtn(){const u=document.getElementById('unstuckBtn');if(!u)return setTimeout(addBtn,500);const b=document.createElement('button');b.className='panel hudBtn more';b.id='tiltBtn';b.type='button';
    b.title='Camera tilt: 40-45 degrees';b.onclick=()=>{const d=Math.round(CAMTILT.deg);set(d<=CAMTILT.min?CAMTILT.max:d-1);try{toast('📐 Camera tilt '+Math.round(CAMTILT.deg)+'°',1.4);}catch(e){}};btns.push(b);u.parentNode.insertBefore(b,u.nextSibling);/* next to Unstuck, like Graphics: inside the menu's Settings */set(CAMTILT.deg,true);}
  addBtn();
  /* two fingers up/down */
  let ty=null;const midY=t=>(t[0].clientY+t[1].clientY)/2;
  addEventListener('touchstart',e=>{if(e.touches.length===2)ty=midY(e.touches);},{passive:true});
  addEventListener('touchmove',e=>{if(e.touches.length!==2||ty===null)return;const y=midY(e.touches),dy=y-ty;if(Math.abs(dy)>2){set(CAMTILT.deg+dy/40);ty=y;}},{passive:true});
  addEventListener('touchend',e=>{if(e.touches.length<2)ty=null;},{passive:true});
  addEventListener('keydown',e=>{if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='['){set(CAMTILT.deg-1);}else if(e.key===']'){set(CAMTILT.deg+1);}});
})();
