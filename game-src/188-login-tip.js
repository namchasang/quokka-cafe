/* Login tip (Paul, 19 Dec 2026: 'เพิ่มข้อความแนะนำให้ login เพื่อกันเซฟหาย'; part 188-login-tip, ?nologintip = off, window.__LOGINTIP).
   Players who are not signed in play with a save that lives only in this browser (the slot save, which also holds the
   Battle Journal progress S.fernRun: level, xp, drops). Once the game is calm, from day 2 (or after serving 10), a small
   card says so and offers 'Sign in with Google' (opens the Account panel) or 'Later'. Shown at most once every 7 real
   days (localStorage qc-login-tip = RDAY of last show); 'Don't remind me' stops it for good. Never shown when signed in. */
(function(){
if(/[?&]nologintip\b/.test(location.search)||typeof ACCT_ON==='undefined'||!ACCT_ON)return;
const KEY='qc-login-tip',ld=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}},st=v=>{try{localStorage.setItem(KEY,String(v))}catch(e){}};
const ov=document.createElement('div');ov.id='loginTipOv';ov.hidden=true;
ov.style.cssText='position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(20,14,8,.45)';
ov.innerHTML='<div style="max-width:min(420px,88vw);background:#fff6e4;border:3px solid #8a5a2b;border-radius:16px;padding:18px 20px;color:#4a2f14;font:15px/1.45 Kanit,system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.4)">'
 +'<div style="font-weight:700;font-size:18px;margin-bottom:6px">💾 Keep your progress safe</div>'
 +'<div>Right now your game is saved only in this browser. If you clear your browser data or switch phone or computer, it is gone. Sign in with Google to back it up to the cloud, including your Battle Journal level, XP and drops.</div>'
 +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button data-a="go" style="flex:1;padding:9px 12px;border:0;border-radius:10px;background:#d98a2b;color:#fff;font:inherit;font-weight:700">Sign in with Google</button>'
 +'<button data-a="later" style="padding:9px 12px;border:2px solid #8a5a2b;border-radius:10px;background:transparent;color:inherit;font:inherit">Later</button></div>'
 +'<button data-a="never" style="margin-top:8px;border:0;background:none;color:#8a5a2b;font:inherit;font-size:13px;text-decoration:underline">Don\'t remind me</button></div>';
document.body.appendChild(ov);
const close=()=>{ov.hidden=true};
ov.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(e.target===ov||a==='later'){close();return}
  if(a==='never'){st('never');close();return}
  if(a==='go'){close();try{openAcct()}catch(err){}}});
function eligible(){const d=ld();if(d==='never')return false;if(AUTH.s||AUTH.user)return false;
  if(d!==null&&RDAY()-Number(d)<7)return false;return (S.day||1)>1||(S.servedTotal||0)>=10}
let calm=0;
setInterval(()=>{try{if(!running||VISIT||LIVE||transit||!ov.hidden){calm=0;return}
  let dlg=false;try{dlg=dlgOpen()}catch(e){dlg=ui.dlg&&!ui.dlg.hidden}
  if(overlay||dlg||document.body.classList.contains('photo')||!eligible()){calm=0;return}
  if(++calm>=12){calm=0;st(RDAY());ov.hidden=false}}catch(e){}},1000);
window.__LOGINTIP={show:()=>{ov.hidden=false},eligible,reset:()=>{try{localStorage.removeItem(KEY)}catch(e){}}};
})();
