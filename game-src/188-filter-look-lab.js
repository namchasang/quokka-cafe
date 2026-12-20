/* ===== Whole-picture filter sliders (Paul, 20 Dec 2026: 'ทำตัวปรับอื่น เช่น ความอิ่มสี/คอนทราสต์ของทั้งภาพ'; 'ขอ look lab ดู') =====
   Look Lab: ?filter (remembered qc-filter until ?nofilter). FILTER_LIVE=true (live 20 Dec 2026). window.__FILTER
   Two Settings sliders under Vivid colours / Background blur / Outline: Saturation and Contrast, 50-150% (100 = the game as before).
   They drive the post shader's satK / conK (part 010) for every map; saved qc-sat / qc-con. Without ?filter nothing shows and nothing changes.
   Note: while Cinematic mode's own final pass is drawing (COZY, off today) these two do not reach it. */
var FILTER_LIVE=true;
const FILTER=(function(){const q=location.search+location.hash;
  try{if(/[?&#]nofilter\b/.test(q))localStorage.removeItem('qc-filter');else if(/[?&#]filter\b/.test(q))localStorage.setItem('qc-filter','1');}catch(e){}
  let lab=false;try{lab=localStorage.getItem('qc-filter')==='1';}catch(e){}
  const F={lab,on:FILTER_LIVE||lab,sat:1,con:1};if(!F.on)return F;
  const rd=(k)=>{try{const v=parseFloat(localStorage.getItem(k));return v>=.5&&v<=1.5?v:1;}catch(e){return 1;}};
  /* Paul, 20 Dec 2026: Settings keeps only Vivid colours; Saturation/Contrast show and apply only in the ?filter lab */
  if(lab){F.sat=rd('qc-sat');F.con=rd('qc-con');}
  F.apply=()=>{try{post.uniforms.satK.value=F.sat;post.uniforms.conK.value=F.con;}catch(e){}};F.apply();
  if(lab)(function add(n){const a=document.getElementById('vivRow')||document.getElementById('olRow')||document.getElementById('dofRow')||document.getElementById('tiltBtn');if(!a)return n<40?setTimeout(()=>add(n+1),500):0;if(document.getElementById('fltRow'))return;
    const mk=(id,label,key,get,set)=>{const r=document.createElement('div');r.className='panel hudBtn more';r.id=id;r.style.cssText='display:flex;align-items:center;gap:10px';
      r.innerHTML='<span style="flex:none">'+label+'</span><input type="range" min="50" max="150" step="5" style="flex:1;min-width:0;accent-color:#e8893a"><b style="flex:none;min-width:38px;text-align:right;font-weight:600"></b>';
      const sl=r.querySelector('input'),vl=r.querySelector('b');sl.value=Math.round(get()*100);const shw=()=>{vl.textContent=sl.value+'%';};shw();
      ['click','pointerdown','touchstart'].forEach(e=>r.addEventListener(e,ev=>ev.stopPropagation()));
      sl.addEventListener('input',()=>{set(sl.value/100);try{localStorage.setItem(key,String(sl.value/100));}catch(e){}F.apply();shw();});return r;};
    const r1=mk('fltRow','Saturation','qc-sat',()=>F.sat,v=>F.sat=v),r2=mk('fltRow2','Contrast','qc-con',()=>F.con,v=>F.con=v);
    a.parentNode.insertBefore(r1,a.nextSibling);r1.parentNode.insertBefore(r2,r1.nextSibling);})(0);
  return F;})();
window.__FILTER=FILTER;
