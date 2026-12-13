// ---------- Easier fishing: wait for the float, then tap (Look Lab ?fish2, Paul 5 Dec 2026: '1+2') ----------
// Paul: 'ระบบตกปลาในเกมรู้สึกมันยากไป'. The hold-to-lift bar is replaced by two steps:
//  1. the bite: cast, the float bobs (one or two little nibbles), then it goes under with a plop and a big "!"; tap in time and the
//     fish is on. Common fish (★1-2) are caught right there. Tapping on a nibble only says "wait for the big dip", nothing is lost.
//  2. the fight, rare fish only (★3+, tour-boat and deep-sea fish): a needle sweeps a bar, tap when it is in the green: 2 hits for ★3,
//     3 for ★4, 4 for a legend; the green gets narrower and the needle faster with rarer fish. Two misses and it gets away.
// A missed fish can be cast for again on the spot ('Cast again'). The fish pool, rewards, museum and quests are the old ones
// (startFishing picks the fish, endFishing pays out). Same button and Space key as before: a press is a tap.
var FISH2_LIVE=true;/* live (Paul, 5 Dec 2026: 'ขึ้นเกมได้'); ?nofish2 = the old hold-to-lift bar */
const FISH2={on:(FISH2_LIVE||/[?&#]fish2\b/.test(location.search+location.hash))&&!/[?&#]nofish2\b/.test(location.search+location.hash)};
window.__FISH2=FISH2;
if(FISH2.on)(()=>{
  let AC=null;const tone=(f,d,type,vol,slide)=>{try{AC=AC||(typeof RADIO!=='undefined'&&RADIO.ctx)||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
    o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);g.gain.setValueAtTime(vol||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02);}catch(e){}};
  const plop=()=>{tone(420,.18,'sine',.16,140);setTimeout(()=>tone(900,.08,'triangle',.06),60);},tick=()=>tone(1200,.05,'square',.05),good=()=>{tone(660,.1,'triangle',.1);setTimeout(()=>tone(990,.14,'triangle',.1),90);},bad=()=>tone(220,.22,'sawtooth',.06,120);
  const setUI=(name,hint,btn)=>{if(name!=null)$('#fsName').textContent=name;if(hint!=null)$('#fsHint').textContent=hint;if(btn!=null){const b=$('#fsReel');b.textContent=btn;b.disabled=false;}};
  const rare=f=>f.r>=3||f.boat||f.deep;
  const _sf=startFishing;startFishing=function(spot){_sf.apply(this,arguments);const g=fishG;if(!g||g.done)return;
    const c=$('#fsCanvas');c.width=300;c.height=190;c.style.imageRendering='auto';
    const rod=S.bundles&&S.bundles.ocean?1.25:1,r=g.f.r||1;
    Object.assign(g,{m2:'wait',t2:0,wait:1.4+Math.random()*2.4,nib:Math.random()<.65?[.35+Math.random()*.25]:[],win:Math.max(.45,1.05-r*.13)*rod,prevHold:false,
      hits:0,need:g.f.legend?4:r>=4?3:rare(g.f)?2:0,miss:0,nx:0,nd:1,speed:.75+r*.22,zone:Math.max(.12,.3-(r-3)*.06)*rod,zc:.5,flash:0,msg:''});
    if(g.nib.length&&Math.random()<.4)g.nib.push(g.nib[0]+.5+Math.random()*.4);g.nib=g.nib.map(v=>v*g.wait);
    setUI('Waiting for a bite at '+spot.name+'…','Watch the float. Tap when it goes right under!','Tap!');};
  const _ft=fishTick;fishTick=function(dt){const g=fishG;if(!g||g.done)return;if(!g.m2)return _ft.apply(this,arguments);
    g.t2+=dt;const tap=g.hold&&!g.prevHold;g.prevHold=g.hold;if(g.flash>0)g.flash-=dt;
    if(g.m2==='wait'){if(g.nib.length&&g.t2>=g.nib[0]&&!g.nibT){g.nibT=.3;tick();}if(g.nibT>0){g.nibT-=dt;if(g.nibT<=0){g.nib.shift();g.nibT=0;}}
      if(tap){g.msg='Not yet… wait for the big dip!';g.flash=1;}
      if(g.t2>=g.wait){g.m2='bite';g.t2=0;plop();setUI('Something bit!','Tap now!',null);}}
    else if(g.m2==='bite'){if(tap){if(g.need){g.m2='fight';g.t2=0;g.nx=0;g.zc=.25+Math.random()*.5;good();setUI(g.f.name.replace(/\s*\(.*\)$/,'')+' is fighting!','Tap when the needle is in the green: '+g.need+' good taps.',null);}else{good();fish2End(true);}}
      else if(g.t2>g.win){bad();fish2Miss('Too slow, it got away…','The float goes right under for a moment: tap the instant you see the "!"');}}
    else if(g.m2==='fight'){g.nx+=g.nd*g.speed*dt;if(g.nx>=1){g.nx=1;g.nd=-1;}if(g.nx<=0){g.nx=0;g.nd=1;}
      if(tap){if(Math.abs(g.nx-g.zc)<=g.zone/2){g.hits++;good();g.flash=.35;g.msg='Good!';if(g.hits>=g.need){fish2End(true);return;}g.zc=g.zone/2+Math.random()*(1-g.zone);g.speed*=1.12;}
        else{g.miss++;bad();g.flash=.5;g.msg='Missed!';if(g.miss>=2){fish2Miss('The line went slack, it got away…','Rare fish fight hard. Tap when the needle is inside the green.');return;}}}}
    draw2();};
  function fish2End(ok){const g=fishG;g.m2='done';endFishing(ok);draw2();const b=$('#fsReel');b.textContent='Cast again';b.disabled=false;g.again=true;}
  function fish2Miss(name,hint){const g=fishG;g.m2='done';g.done=true;setUI(name,hint,'Cast again');g.again=true;try{save();}catch(e){}draw2();}
  /* 'Cast again' on the same spot */document.addEventListener('pointerdown',e=>{if(e.target&&e.target.id==='fsReel'&&fishG&&fishG.again&&fishG.spot){const sp=fishG.spot;e.stopImmediatePropagation();fishG=null;setTimeout(()=>{try{hideOverlays();}catch(_){}startFishing(sp);},30);}},true);
  addEventListener('keydown',e=>{if(overlay==='fish'&&(e.key===' '||e.key==='e')&&fishG&&fishG.again&&fishG.spot){const sp=fishG.spot;e.preventDefault();e.stopImmediatePropagation();fishG=null;setTimeout(()=>{try{hideOverlays();}catch(_){}startFishing(sp);},30);}},true);
  function draw2(){const g=fishG;if(!g)return;const c=$('#fsCanvas'),x=c.getContext('2d'),W=c.width,H=c.height,T=performance.now()/1000;
    const sky=x.createLinearGradient(0,0,0,H*.38);sky.addColorStop(0,'#bfe3f2');sky.addColorStop(1,'#e8f4f2');x.fillStyle=sky;x.fillRect(0,0,W,H*.38);
    const sea=x.createLinearGradient(0,H*.38,0,H);sea.addColorStop(0,'#5fc4cf');sea.addColorStop(1,'#1d6f96');x.fillStyle=sea;x.fillRect(0,H*.38,W,H*.62);
    x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;for(let i=0;i<5;i++){const y=H*.45+i*22;x.beginPath();for(let k=0;k<=W;k+=10)x.lineTo(k,y+Math.sin(k*.05+T*1.4+i)*3);x.stroke();}
    const fx=W/2,wy=H*.56;let dip=0;if(g.m2==='wait')dip=Math.sin(T*3)*2+(g.nibT>0?6:0);else if(g.m2==='bite')dip=22;else if(g.m2==='fight')dip=14+Math.sin(T*9)*5;
    x.strokeStyle='rgba(40,40,40,.55)';x.lineWidth=1.2;x.beginPath();x.moveTo(W*.1,0);x.quadraticCurveTo(W*.3,wy-50,fx,wy+dip-10);x.stroke();
    if(g.m2!=='done'||true){const r0=(g.m2==='bite'?18:8)+((T*30)%14);x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2;x.beginPath();x.ellipse(fx,wy+4,r0,r0*.32,0,0,6.283);x.stroke();}
    x.save();x.translate(fx,wy+dip);x.fillStyle='#f4f2ea';x.beginPath();x.arc(0,-2,7,Math.PI,0);x.fill();x.fillStyle='#e0434f';x.beginPath();x.arc(0,-2,7,0,Math.PI);x.fill();x.fillStyle='#333';x.fillRect(-1,-16,2,9);x.restore();
    if(g.m2==='bite'){x.fillStyle='#ffd34d';x.strokeStyle='#5a3a10';x.lineWidth=3;x.font='bold 46px system-ui';x.textAlign='center';x.strokeText('!',fx,wy-30);x.fillText('!',fx,wy-30);
      const k=Math.max(0,1-g.t2/g.win);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(W*.25,H-16,W*.5,8);x.fillStyle='#ffd34d';x.fillRect(W*.25,H-16,W*.5*k,8);}
    if(g.m2==='fight'){const bx=20,bw=W-40,by=14,bh=22;x.fillStyle='rgba(15,42,68,.85)';x.fillRect(bx-4,by-4,bw+8,bh+8);x.fillStyle='#e8735a';x.fillRect(bx,by,bw,bh);
      x.fillStyle='#86d06a';x.fillRect(bx+(g.zc-g.zone/2)*bw,by,g.zone*bw,bh);x.fillStyle='#fff';x.fillRect(bx+g.nx*bw-2,by-6,4,bh+12);
      for(let i=0;i<g.need;i++){x.fillStyle=i<g.hits?'#ffd34d':'rgba(255,255,255,.35)';x.beginPath();x.arc(W/2-(g.need-1)*10+i*20,by+bh+16,6,0,6.283);x.fill();}
      for(let i=0;i<2;i++){x.fillStyle=i<g.miss?'#e8735a':'rgba(255,255,255,.2)';x.fillRect(W-30+i*10,by+bh+11,7,10);}}
    if(g.flash>0&&g.msg){x.globalAlpha=Math.min(1,g.flash*2);x.fillStyle='#fff';x.strokeStyle='#123';x.lineWidth=3;x.font='bold 18px system-ui';x.textAlign='center';x.strokeText(g.msg,W/2,H*.32);x.fillText(g.msg,W/2,H*.32);x.globalAlpha=1;}
    if(g.m2==='done'&&g.f){x.fillStyle='rgba(255,255,255,.9)';x.font='bold 15px system-ui';x.textAlign='center';x.fillText(g.again?'Tap "Cast again" to try once more':'',W/2,H-10);}}
})();
