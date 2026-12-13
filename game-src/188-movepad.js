// ---------- Move pad (Paul, 7 Dec 2026: 'ล่างซ้ายของเกมส์เรา ทำ guide ให้เห็นว่าต้องกดปุ่มไหนเพื่อบังคับทิศทาง') ----------
// A round pad in the bottom-left corner shows how to walk: W A S D round a compass on a computer (each letter lights up while its key
// or arrow key is held), arrows on a phone. It is also a joystick: drag inside it to walk (the same joyId/joyV the floating stick uses).
// Hidden in menus, studio mode and photo mode. ?nopad = off.
const MOVEPAD={on:!/[?&#]nopad\b/.test(location.search+location.hash)};
if(MOVEPAD.on){
  const touch=matchMedia('(pointer:coarse)').matches;
  const st=document.createElement('style');st.textContent=
    '#movePad{position:fixed;left:16px;bottom:28px;width:132px;height:132px;border-radius:50%;z-index:30;touch-action:none;user-select:none;'+
    'background:radial-gradient(circle,rgba(28,38,66,.55) 0 58%,rgba(20,28,52,.72) 59%);box-shadow:0 0 0 3px rgba(226,194,124,.85),0 4px 12px rgba(0,0,0,.35)}'+
    '#movePad .k{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;display:flex;align-items:center;justify-content:center;'+
    'font:800 15px "Pixelify Sans",system-ui,sans-serif;color:#f6ecd6;background:rgba(15,22,44,.85);box-shadow:0 0 0 2px rgba(226,194,124,.7);transition:background .08s,transform .08s}'+
    '#movePad .k.on{background:#e2c27c;color:#1b2440;transform:scale(1.12)}'+
    '#movePad .nub{position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;'+
    'background:radial-gradient(circle at 40% 35%,#8fd0e8,#2f78a8 70%);box-shadow:0 0 0 3px rgba(226,194,124,.8),0 2px 6px rgba(0,0,0,.4)}'+
    '#movePad .tip{position:absolute;left:0;right:0;bottom:-18px;text-align:center;font:600 11px system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000}'+
    'body.studio #movePad{display:none}';
  document.head.appendChild(st);
  const pad=document.createElement('div');pad.id='movePad';pad.hidden=true;
  const K={w:[50,13,touch?'▲':'W',['w','arrowup']],a:[13,50,touch?'◀':'A',['a','arrowleft']],d:[87,50,touch?'▶':'D',['d','arrowright']],s:[50,87,touch?'▼':'S',['s','arrowdown']]};
  const el={};Object.keys(K).forEach(k=>{const [x,y,t]=K[k];const e=document.createElement('div');e.className='k';e.style.left=x+'%';e.style.top=y+'%';e.textContent=t;pad.appendChild(e);el[k]=e;});
  const nub=document.createElement('div');nub.className='nub';pad.appendChild(nub);
  const tip=document.createElement('div');tip.className='tip';tip.textContent=touch?'Drag to walk':'Walk: W A S D';pad.appendChild(tip);
  document.body.appendChild(pad);
  let pid=null;const R=50;
  const setV=e=>{const r=pad.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const L=Math.hypot(dx,dy);if(L>R){dx*=R/L;dy*=R/L;}
    nub.style.transform='translate('+dx+'px,'+dy+'px)';joyV={x:dx/R,y:dy/R};};
  pad.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(!running||overlay)return;pid=e.pointerId;joyId='pad'+pid;try{pad.setPointerCapture(pid);}catch(_){}setV(e);});
  pad.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;e.preventDefault();e.stopPropagation();setV(e);});
  const end=e=>{if(e.pointerId!==pid)return;pid=null;if(typeof joyId==='string'&&joyId.startsWith('pad')){joyId=null;joyV={x:0,y:0};}nub.style.transform='';};
  pad.addEventListener('pointerup',end);pad.addEventListener('pointercancel',end);
  (function loop(){try{const show=running&&!overlay&&!VISIT&&!(typeof SHOT!=='undefined'&&SHOT);if(pad.hidden===show)pad.hidden=!show;
      const v=pid!==null?joyV:{x:0,y:0};Object.keys(K).forEach(k=>{const on=K[k][3].some(q=>keys.has(q))||(k==='w'&&v.y<-.4)||(k==='s'&&v.y>.4)||(k==='a'&&v.x<-.4)||(k==='d'&&v.x>.4);el[k].classList.toggle('on',on);});}catch(e){}
    requestAnimationFrame(loop);})();
}
