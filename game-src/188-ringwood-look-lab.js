// Ring menu medallion (Paul, 20 Dec 2026: 'แก้เมนู hud setting ให้เปนแบบภาพ ... แต่ปรับใช้โทนสีเดิม ขอ looklab', from his carved-wood medallion picture).
// Look Lab `?ringwood` (remembered in localStorage 'qc-ringwood', `?noringwood` clears). A skin over HUD 2's ring menu (#h2wheel, part 188-hud2): a round wooden
// disc with a hanging brass ring and cord, oak leaves and brass straps between the buttons, seven cream buttons in wood rings with a cream scroll label over
// the lower edge, and Kip in the centre inside a beaded brass ring. Colours stay the HUD 2 cream / wood / orange set. Nothing in the menu's logic changes.
// RINGWOOD_LIVE=true (live 20 Dec 2026, Paul: ขึ้นเกมได้). ?noringwood clears only the device lab flag. window.__RINGWOOD.
var RINGWOOD_LIVE=true;
(function(){
  let on=false;
  try{const q=location.search;if(/[?&]ringwood\b/.test(q))localStorage.setItem('qc-ringwood','1');if(/[?&]noringwood\b/.test(q))localStorage.removeItem('qc-ringwood');on=RINGWOOD_LIVE||localStorage.getItem('qc-ringwood')==='1';}catch(e){}
  const API=window.__RINGWOOD={on:()=>on,set(v){on=!!v;try{if(v)localStorage.setItem('qc-ringwood','1');else localStorage.removeItem('qc-ringwood');}catch(e){}apply();}};
  const N=7,RAD=150,BOX=440;
  const css=`
  body.ringWood #h2wheel .w{width:calc(var(--h2u)*${BOX});height:calc(var(--h2u)*${BOX});overflow:visible;
    background:radial-gradient(circle at 50% 38%,#d6a066 0 0,#c48f55 0 45%,#a8703f 46% 100%),#a8703f;
    box-shadow:0 0 0 calc(var(--h2u)*7) #7a4a22,0 0 0 calc(var(--h2u)*11) #e0903a,0 0 0 calc(var(--h2u)*14) #6e4220,0 calc(var(--h2u)*10) calc(var(--h2u)*26) rgba(0,0,0,.4)}
  body.ringWood #h2wheel .w:before{content:'';position:absolute;inset:0;border-radius:50%;pointer-events:none;
    background:repeating-linear-gradient(97deg,rgba(110,66,32,.0) 0 9px,rgba(110,66,32,.13) 10px 11px,rgba(255,226,170,.10) 12px 13px,rgba(110,66,32,0) 14px 24px);
    -webkit-mask:radial-gradient(circle,#000 0 99%,transparent 100%);mask:radial-gradient(circle,#000 0 99%,transparent 100%)}
  body.ringWood #h2wheel .w>svg.rw{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
  body.ringWood #h2wheel .it,body.ringWood #h2wheel .c{box-sizing:border-box}
  body.ringWood #h2wheel .it{width:calc(var(--h2u)*96);height:calc(var(--h2u)*96);padding:calc(var(--h2u)*10) 0 calc(var(--h2u)*20);
    background:radial-gradient(circle at 50% 38%,#fffdf4,#f6e8c8 70%,#ecd6a8);border:calc(var(--h2u)*5) solid #8a5a30;
    box-shadow:0 0 0 calc(var(--h2u)*3) #e0903a,0 calc(var(--h2u)*4) 0 calc(var(--h2u)*3) #6e4220,0 calc(var(--h2u)*8) calc(var(--h2u)*12) rgba(0,0,0,.35),inset 0 0 calc(var(--h2u)*8) rgba(138,90,48,.25);z-index:2}
  body.ringWood #h2wheel .it i{width:calc(var(--h2u)*44);height:calc(var(--h2u)*44);margin-top:calc(var(--h2u)*-4)}
  body.ringWood #h2wheel .it span{position:absolute;left:50%;bottom:calc(var(--h2u)*-12);transform:translateX(-50%);white-space:nowrap;
    padding:calc(var(--h2u)*3) calc(var(--h2u)*12);font:700 calc(var(--h2u)*15)/1.1 Fredoka,Mitr,sans-serif;color:#4a3020;
    background:linear-gradient(#fffaf0,#f3e1b8);border:calc(var(--h2u)*2.5) solid #a8703f;border-radius:calc(var(--h2u)*7);box-shadow:0 calc(var(--h2u)*3) 0 #6e4220}
  body.ringWood #h2wheel .it:active{transform:translate(-50%,-47%)}
  body.ringWood #h2wheel .c{width:calc(var(--h2u)*118);height:calc(var(--h2u)*118);padding:calc(var(--h2u)*16);z-index:3;
    background:radial-gradient(circle at 50% 38%,#fffdf4,#f3e1b8);border:calc(var(--h2u)*5) solid #8a5a30;
    box-shadow:0 0 0 calc(var(--h2u)*4) #e0903a,0 0 0 calc(var(--h2u)*7) #6e4220,0 calc(var(--h2u)*8) calc(var(--h2u)*16) rgba(0,0,0,.4)}
  body.ringWood #h2wheel .c:before{content:'';position:absolute;inset:calc(var(--h2u)*-20);border-radius:50%;pointer-events:none;
    background:repeating-conic-gradient(#f6c44f 0 3.2deg,transparent 3.2deg 10deg);
    -webkit-mask:radial-gradient(circle,transparent 0 69%,#000 70% 79%,transparent 80%);mask:radial-gradient(circle,transparent 0 69%,#000 70% 79%,transparent 80%)}
  body.ringWood #h2wheel .c:after{content:'';position:absolute;inset:calc(var(--h2u)*-26);border-radius:50%;pointer-events:none;border:calc(var(--h2u)*3) solid #6e4220;box-shadow:0 0 0 calc(var(--h2u)*3) #e0903a}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  // decoration: leaves, brass straps, hanging ring + cord, all in HUD 2 colours (viewBox = the disc in px at --h2u 1)
  function deco(){
    const lf='<path d="M0 -17C10 -13 12 -5 8 -1C14 3 12 11 4 12C6 17 0 22 0 22C0 22 -6 17 -4 12C-12 11 -14 3 -8 -1C-12 -5 -10 -13 0 -17Z" fill="#d89a3c" stroke="#7a4a22" stroke-width="2.2" stroke-linejoin="round"/><path d="M0 -12V18" stroke="#7a4a22" stroke-width="1.6" fill="none"/>';
    let s='<svg class="rw" viewBox="0 0 '+BOX+' '+BOX+'" xmlns="http://www.w3.org/2000/svg">';
    s+='<path d="M258 -6C282 -2 300 12 304 38" fill="none" stroke="#6e4220" stroke-width="9" stroke-linecap="round"/><path d="M258 -6C282 -2 300 12 304 38" fill="none" stroke="#c48f55" stroke-width="4.5" stroke-dasharray="3 5" stroke-linecap="round"/>';
    s+='<circle cx="220" cy="-22" r="20" fill="none" stroke="#6e4220" stroke-width="10"/><circle cx="220" cy="-22" r="20" fill="none" stroke="#f6c44f" stroke-width="5.5"/>';
    s+='<path d="M206 -4h28l5 14h-38z" fill="#e0903a" stroke="#6e4220" stroke-width="3" stroke-linejoin="round"/><circle cx="220" cy="-6" r="4" fill="#fffdf4" stroke="#6e4220" stroke-width="2"/>';
    s+='<circle cx="220" cy="220" r="205" fill="none" stroke="#7a4a22" stroke-width="3" opacity=".55"/><circle cx="220" cy="220" r="196" fill="none" stroke="#ffe2aa" stroke-width="1.6" opacity=".35"/>';
    for(let i=0;i<N;i++){
      const a=(-90+(i+.5)*360/N)*Math.PI/180,deg=a*180/Math.PI;
      const sx=220+Math.cos(a)*RAD,sy=220+Math.sin(a)*RAD,lx=220+Math.cos(a)*188,ly=220+Math.sin(a)*188;
      s+='<g transform="translate('+sx.toFixed(1)+' '+sy.toFixed(1)+') rotate('+(deg+90).toFixed(1)+')"><rect x="-6" y="-17" width="12" height="34" rx="4" fill="#e0903a" stroke="#6e4220" stroke-width="2.6"/><circle cy="-8" r="2.2" fill="#fffdf4" stroke="#6e4220" stroke-width="1"/><circle cy="8" r="2.2" fill="#fffdf4" stroke="#6e4220" stroke-width="1"/></g>';
      s+='<g transform="translate('+lx.toFixed(1)+' '+ly.toFixed(1)+') rotate('+(deg+90-28).toFixed(1)+') scale(.9)">'+lf+'</g><g transform="translate('+lx.toFixed(1)+' '+ly.toFixed(1)+') rotate('+(deg+90+28).toFixed(1)+') scale(.9)">'+lf+'</g>';
    }
    return s+'</svg>';
  }
  function place(W,onFlag){
    const its=W.querySelectorAll('.it');
    its.forEach((it,i)=>{
      if(onFlag){if(it.dataset.l0===undefined){it.dataset.l0=it.style.left;it.dataset.t0=it.style.top;}
        const a=(-90+i*360/N)*Math.PI/180;it.style.left=(50+Math.cos(a)*RAD/BOX*100).toFixed(2)+'%';it.style.top=(50+Math.sin(a)*RAD/BOX*100).toFixed(2)+'%';}
      else if(it.dataset.l0!==undefined){it.style.left=it.dataset.l0;it.style.top=it.dataset.t0;}
    });
    const w=W.querySelector('.w');if(!w)return;let d=w.querySelector('svg.rw');
    if(onFlag&&!d){w.insertAdjacentHTML('afterbegin',deco());}
    if(!onFlag&&d)d.remove();
  }
  function apply(){document.body.classList.toggle('ringWood',on);const W=document.getElementById('h2wheel');if(W)place(W,on);}
  const t0=setInterval(()=>{if(document.getElementById('h2wheel')&&document.body.classList.contains('hud2')){apply();clearInterval(t0);}},600);
  if(on)console.log('Ring menu medallion skin ready');
})();
