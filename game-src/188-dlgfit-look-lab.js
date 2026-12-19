/* NPC dialog box that fits its text (Paul, 19 Dec 2026: 'กล่องบทสนทนา NPC ปรับความสูงตามจำนวนบรรทัด'; Look Lab ?dlgfit, remembered qc-dlgfit, ?nodlgfit clears; DLGFIT_LIVE=false) */
(function(){
var DLGFIT_LIVE=false;
var on=DLGFIT_LIVE;
try{const q=location.search;if(/[?&]nodlgfit\b/.test(q))localStorage.removeItem('qc-dlgfit');else if(/[?&]dlgfit\b/.test(q))localStorage.setItem('qc-dlgfit','1');if(localStorage.getItem('qc-dlgfit')==='1')on=true;}catch(e){}
if(!on)return;
window.__DLGFIT={on:true};
const st=document.createElement('style');
st.textContent='body #dlg p{min-height:0!important;line-height:1.55;max-height:min(44vh,260px);overflow-y:auto;scrollbar-width:none}'
+'body #dlg p::-webkit-scrollbar{display:none}'
+'body #dlg{padding-bottom:22px!important;width:fit-content;min-width:min(300px,86vw);max-width:min(640px,calc(100vw - 24px))}'
+'body.hud2 #dlg{padding-bottom:calc(var(--h2u,1px)*26)!important}';
document.head.appendChild(st);
})();
