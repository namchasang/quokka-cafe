// ---------- Café HQ: Rottnest only, decorating in its own box (Paul, 13 Dec 2026: 'เอา cafe สาขาอื่นออก ให้เหลือแค่ rottnest
// ส่วนปุ่ม cafe builder กับ deco shop แยกหมวดให้ชัดเจน') ----------
// The branch tabs (Geordie Bay, South Perth, Victoria Park, Fremantle, Perth CBD) are gone from Café HQ and branch lots no longer
// show 'for sale' tap points; a branch someone already owns keeps its till tap point in its town. The Café Builder and Deco Shop
// buttons sit in a 'Decorate your café' box under the title instead of among the tabs. The teleport button hides while Kip is
// already at the café. ?branches = old Café HQ.
var HQROT_LIVE=true;
if(HQROT_LIVE&&!/[?&#]branches\b/.test(location.search+location.hash)){
  const css=document.createElement('style');css.textContent=
    '#cafeOv #cfTabs{display:none!important}'+
    '#cf2Sets{display:none!important}'+
    '#cfDeco{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 12px;padding:12px;border-radius:16px;background:#f6ebd3;box-shadow:inset 0 0 0 2px #ecdbb8}'+
    '#cfDeco h3{grid-column:1/-1;margin:0;font:700 13px Fredoka,Mitr,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#a0661e}'+
    '#cfDeco button{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:10px;text-align:left;padding:10px 12px;border-radius:14px;border:2px solid #e2cfa8;background:#fffaf0;cursor:pointer;box-shadow:0 3px 0 #d9c39a;color:#3d2717;font:700 15px Fredoka,Mitr,sans-serif}'+
    '#cfDeco button i{font-style:normal;font-size:26px;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:#ffe9b8}'+
    '#cfDeco button.shop i{background:#dff3e4}#cfDeco button small{display:block;font:500 12px Fredoka,Mitr,sans-serif;color:#8a6a4a;margin-top:2px}'+
    '#cfDeco button:active{transform:translateY(2px);box-shadow:0 1px 0 #d9c39a}'+
    '@media (max-width:420px){#cfDeco{grid-template-columns:1fr}}'+'#cafeOv .card{box-sizing:border-box!important;max-height:calc(100dvh - 24px)!important;display:flex!important;flex-direction:column;overflow:hidden!important}'+'#cafeOv .card>*{flex:0 0 auto}'+'#cafeOv .card>.gdBody{flex:1 1 auto!important;min-height:0;max-height:none!important;overflow-y:auto!important;scrollbar-width:none}'+'#cafeOv .card>.gdBody::-webkit-scrollbar{display:none}'+'@media (max-height:760px){#cfDeco{padding:8px;gap:6px;margin:4px 0 8px}#cfDeco button{padding:6px 10px}#cfDeco button i{width:34px;height:34px;font-size:20px}#cfDeco button small{display:none}}';
  document.head.appendChild(css);
  const tr=s=>typeof trS==='function'?trS(s):s;
  const _rt=renderHQTabs;renderHQTabs=function(){try{if(hqTab!=='main'&&hqTab!=='wish'&&!(brState(hqTab)||{}).own)hqTab='main';}catch(e){hqTab='main';}const r=_rt.apply(this,arguments);
    try{const card=document.querySelector('#cafeOv .card');let box=document.getElementById('cfDeco');
      if(!box){box=document.createElement('div');box.id='cfDeco';const t=document.getElementById('cfTabs');t.parentNode.insertBefore(box,t.nextSibling);}
      box.hidden=!!VISIT;if(!VISIT){
        box.innerHTML='<h3></h3><button type="button" class="cb"><i>🎨</i><span><b></b><small></small></span></button><button type="button" class="shop"><i>🛒</i><span><b></b><small></small></span></button>';
        box.querySelector('h3').textContent=tr('Decorate your café');
        box.querySelector('.cb b').textContent=tr('Café Builder');box.querySelector('.cb small').textContent=tr('Place and arrange your pieces');
        box.querySelector('.shop b').textContent=tr('Deco Shop');box.querySelector('.shop small').textContent=tr('Buy new pieces for the café');
        const old=id=>document.getElementById(id);
        box.querySelector('.cb').onclick=()=>{const b=old('hq-cafeb');if(b)b.click();};
        const sb=old('hq-cafeshop');box.querySelector('.shop').hidden=!sb;box.querySelector('.shop').onclick=()=>{const b=old('hq-cafeshop');if(b)b.click();};
        if(!old('hq-cafeb'))box.hidden=true;}}catch(e){}
    return r;};
  /* Paul, 13 Dec 2026: umbrella seat sets and island businesses are hidden in Café HQ (sets already bought stay out front, owned tills still pay) */
  if(typeof renderWish==='function'){const _rw=renderWish;renderWish=function(){const r=_rw.apply(this,arguments);try{const L=document.getElementById('wishList');
      L.querySelectorAll('[id^="bizbuy-"]').forEach((b,i)=>{const d=b.closest('.wi');if(!d)return;if(i===0){const e=d.previousElementSibling;if(e&&e.classList.contains("eyebrow"))e.style.display="none";}d.style.display="none";});}catch(e){}return r;};}
  /* the teleport button stays only when Kip is away from the café */
  if(typeof hqTpButton==='function'){const _tp=hqTpButton;hqTpButton=function(){const r=_tp.apply(this,arguments);try{const b=document.getElementById('cfTp');if(b&&b.disabled)b.hidden=true;}catch(e){}return r;};}
  /* branch lots that are not owned no longer offer themselves */
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{for(let i=T.length-1;i>=0;i--){const l=String(T[i].label||'');
      if(/^Caf(é|e) lot for sale/i.test(l))T.splice(i,1);}}catch(e){}return T;};
  try{thLoad({'Decorate your café':'แต่งคาเฟ่ของคุณ','Place and arrange your pieces':'วางและจัดของตกแต่ง','Buy new pieces for the café':'ซื้อของตกแต่งใหม่ให้คาเฟ่'});}catch(e){}
}
