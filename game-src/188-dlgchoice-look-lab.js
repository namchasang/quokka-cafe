// ---------- Answer buttons in the talk box (Paul, 20 Dec 2026: 'ให้เลือกตอบเป็นปุ่มคำตอบ แบบไหน ขอดู') ----------
// Look Lab `?dlgchoice` (remembered qc-dlgchoice, `?nodlgchoice` clears), DLGCHOICE_LIVE=false, window.__DLGCHOICE.
// A say() line may carry `choices:[{icon,label,sub,disabled,act}]`: the line shows with answer buttons under its text inside the
// same talk box; tapping the box or Space does not move on, only a button (or keys 1-9). Used by Stationmaster Fenn's
// 'Where to today?' (part 188-newgame-freo) instead of the separate 'Two ways to start' window while the lab is on.
const DLGCHOICE_LIVE=false;
(function(){
  const DC=window.__DLGCHOICE={pending:null};
  let lab=false;try{const q=location.search;if(/[?&]nodlgchoice/.test(q))localStorage.removeItem('qc-dlgchoice');else if(/[?&]dlgchoice/.test(q))localStorage.setItem('qc-dlgchoice','1');lab=localStorage.getItem('qc-dlgchoice')==='1';}catch(e){}
  DC.on=DLGCHOICE_LIVE||lab;
  const st=document.createElement('style');st.textContent=
    '#dlgCh{display:flex;flex-direction:column;gap:8px;margin-top:12px}'
   +'#dlgCh button{all:unset;box-sizing:border-box;display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:10px;width:100%;padding:9px 12px;border-radius:14px;cursor:pointer;'
   +'background:linear-gradient(#fffdf6,#f6e7c6);border:2px solid #c08a52;box-shadow:inset 0 0 0 2px #fffaf0,0 3px 0 #8a5a2e;color:#3d2717;font:600 15px var(--ui,inherit);transition:transform .08s}'
   +'#dlgCh button:hover,#dlgCh button:focus-visible{background:linear-gradient(#fff6d8,#ffe2a0);border-color:#e0903a}'
   +'#dlgCh button:active{transform:translateY(2px);box-shadow:inset 0 0 0 2px #fffaf0,0 1px 0 #8a5a2e}'
   +'#dlgCh button[disabled]{opacity:.55;cursor:default;filter:grayscale(.4)}'
   +'#dlgCh .ic{font-size:22px;text-align:center}#dlgCh .lb{display:block;font-weight:700;font-size:15px;line-height:1.2}'
   +'#dlgCh small{display:block;font-weight:400;font-size:12px;opacity:.78;margin-top:2px;line-height:1.25}'
   +'#dlgCh .k{width:22px;height:22px;border-radius:50%;background:#c08a52;color:#fffaf0;font:700 12px/22px var(--ui,inherit);text-align:center}'
   +'#dlg.hasCh{cursor:default!important}#dlg.hasCh .more{display:none!important}body.dlgChoosing #act,body.dlgChoosing #h2act{visibility:hidden!important}';
  document.head.appendChild(st);
  function box(){let b=document.getElementById('dlgCh');if(!b){b=document.createElement('div');b.id='dlgCh';ui.dlg.appendChild(b);}return b;}
  function clear(){DC.pending=null;const b=document.getElementById('dlgCh');if(b)b.remove();ui.dlg.classList.remove('hasCh');document.body.classList.remove('dlgChoosing');}
  function pick(i){const p=DC.pending;if(!p)return;const c=p[i];if(!c||c.disabled)return;clear();dlgQ=[];const d=dlgDone;dlgDone=null;ui.dlg.hidden=true;try{c.act&&c.act();}catch(e){console.warn(e);}void d;}
  DC.pick=pick;
  const _nl=nextLine;nextLine=function(){if(DC.pending)return;/* only a button moves on */
    const l=dlgQ[0];_nl.apply(this,arguments);
    if(l&&l.choices&&!ui.dlg.hidden){DC.pending=l.choices;const b=box();ui.dlg.classList.add('hasCh');document.body.classList.add('dlgChoosing');
      b.innerHTML=l.choices.map((c,i)=>'<button type="button" data-i="'+i+'"'+(c.disabled?' disabled':'')+'><span class="ic">'+(c.icon||'')+'</span><span><span class="lb">'+c.label+'</span>'+(c.sub?'<small>'+c.sub+'</small>':'')+'</span><span class="k">'+(i+1)+'</span></button>').join('');
      b.querySelectorAll('button').forEach(x=>{x.addEventListener('pointerdown',e=>{e.stopPropagation();});x.onclick=e=>{e.stopPropagation();pick(+x.dataset.i);};});}};
  const _say=say;say=function(){clear();return _say.apply(this,arguments);};
  addEventListener('keydown',e=>{if(!DC.pending||ui.dlg.hidden)return;const n=parseInt(e.key,10);if(n>=1&&n<=DC.pending.length){e.preventDefault();e.stopPropagation();pick(n-1);}else if(e.key===' '||e.key==='Enter'||e.key==='e'||e.key==='E'){e.preventDefault();e.stopPropagation();}},true);
})();
