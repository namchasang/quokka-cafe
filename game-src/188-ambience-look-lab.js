// ---------- Map ambience, Look Lab (Paul, 20 Dec 2026: 'อยากได้เสียง ambience environment บรรยากาศแต่ละ map') ----------
// `?ambience` (remembered qc-ambience, `?noambience` clears), AMBIENCE_LIVE=false, window.__AMB.
// Original sound made in code (WebAudio), no recordings. Each map zone has a profile (PROF): looping beds (sea waves, wind,
// leaves, creek, town murmur, room tone, cicadas, crickets) mixed by level, plus one-off calls (gulls, bird chirps, crows,
// station chime, distant clink). Night (NIGHT) swaps birds/cicadas for crickets. Profiles crossfade over ~2 s when the map changes.
// Settings gets '🌿 Ambience · Off/Low/Med/High' (saved qc-amb, default Med). Silent while the game is paused, a story/garage
// page is open, the phone is upright or the tab is hidden. `__AMB.render(profile,secs,night)` renders a preview offline (QA).
const AMBIENCE_LIVE=false;
(function(){
  let lab=false;try{const q=location.search+location.hash;if(/[?&#]noambience\b/.test(q))localStorage.removeItem('qc-ambience');else if(/[?&#]ambience\b/.test(q))localStorage.setItem('qc-ambience','1');lab=localStorage.getItem('qc-ambience')==='1';}catch(e){}
  const on=AMBIENCE_LIVE||lab;const AMB=window.__AMB={on};
  /* ---------- profiles: bed levels 0..1 + call rates (calls per minute) ---------- */
  const P={
    sea:   {beds:{waves:1,wind:.35,leaves:.1},calls:{gull:3.2,clink:.4}},
    harbour:{beds:{waves:.6,wind:.3,murmur:.35},calls:{gull:4,clink:1.6}},
    forest:{beds:{wind:.25,leaves:.85,creek:.55},calls:{bird:9,bird2:3}},
    falls: {beds:{leaves:.6,creek:1,wind:.2},calls:{bird:7,bird2:2}},
    lake:  {beds:{leaves:.55,creek:.3,waves:.18,wind:.25},calls:{bird:6,bird2:2,clink:.3}},
    outback:{beds:{wind:.75,cicada:.7},calls:{crow:1.6,bird2:1}},
    salt:  {beds:{wind:1,cicada:.25},calls:{crow:.8}},
    town:  {beds:{murmur:.9,wind:.15},calls:{gull:.8,clink:1.2,bird:1.5}},
    station:{beds:{murmur:.55,hum:.6},calls:{chime:.7,clink:.6}},
    farm:  {beds:{leaves:.6,waves:.35,wind:.3},calls:{bird:6,gull:.8}},
    room:  {beds:{room:.8},calls:{clink:.6}},
    pub:   {beds:{room:.6,murmur:.7},calls:{clink:3}},
    desert:{beds:{wind:.85,cicada:.35},calls:{crow:.6}},
    ride:  {beds:{hum:1,room:.4},calls:{}},
  };
  const ZP={island:'sea',outpost:'harbour',fharb:'harbour',fmole:'harbour',fleigh:'sea',fsouth:'sea',cer2:'harbour',rcoast:'sea',lan2:'sea',
    farm:'farm',srp:'falls',srps:'forest',sjar:'forest',sdam:'lake',sscarp:'forest',tgorge:'falls',tlow:'lake',timber:'forest',fern:'falls',col:'lake',
    brk:'outback',bdig:'outback',bflow:'outback',bsalt:'salt',pin2:'desert',
    freo:'town',cbd:'town',cbd2:'town',cnb:'town',cep:'town',ckp:'forest',sp:'town',vp:'town',hi:'forest',air:'town',airm:'town',
    r2fre:'station',r2cbd:'station',r2vp:'station',r2air:'station',r2brk:'station',r2car:'ride',
    qshed:'room',fernpub:'pub',fmkt:'pub',airarr:'pub'};
  AMB.P=P;AMB.ZP=ZP;
  const LV=[0,.35,.7,1];let lvl=2;try{const v=localStorage.getItem('qc-amb');if(v!=null)lvl=Math.max(0,Math.min(3,+v|0));}catch(e){}
  AMB.level=()=>lvl;
  /* ---------- the sound kit (works on a live or an offline AudioContext) ---------- */
  function noiseBuf(c,secs,brown){const n=Math.floor(c.sampleRate*secs),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);let l=0;
    for(let i=0;i<n;i++){const w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.5;}else d[i]=w;}
    const f=Math.floor(c.sampleRate*.05);for(let i=0;i<f;i++){const k=i/f;d[i]*=k;d[n-1-i]*=k;}return b;}
  function kit(c,dest){
    const K={c,dest,beds:{}};const white=noiseBuf(c,4,false),brown=noiseBuf(c,5,true);
    function src(buf,rate){const s=c.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=rate||1;s.start(0);return s;}
    function lfo(freq,depth,param,type){const o=c.createOscillator();o.type=type||'sine';o.frequency.value=freq;const g=c.createGain();g.gain.value=depth;o.connect(g);g.connect(param);o.start(0);return o;}
    function bed(name,build){const g=c.createGain();g.gain.value=0;g.connect(dest);build(g);K.beds[name]=g;}
    bed('waves',g=>{const s=src(brown,.9),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=650;lfo(.09,300,lp.frequency);
      const a=c.createGain();a.gain.value=.26;lfo(.11,.2,a.gain);lfo(.043,.08,a.gain);s.connect(lp);lp.connect(a);
      const s2=src(white,.7),hp=c.createBiquadFilter();hp.type='bandpass';hp.frequency.value=2200;hp.Q.value=.6;const a2=c.createGain();a2.gain.value=.05;lfo(.11,.05,a2.gain);s2.connect(hp);hp.connect(a2);a2.connect(g);a.connect(g);});
    bed('wind',g=>{const s=src(white,.5),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=520;bp.Q.value=.7;lfo(.06,260,bp.frequency);lfo(.023,120,bp.frequency);
      const a=c.createGain();a.gain.value=.24;lfo(.07,.14,a.gain);s.connect(bp);bp.connect(a);a.connect(g);});
    bed('leaves',g=>{const s=src(white,1),hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=2600;const bp=c.createBiquadFilter();bp.type='peaking';bp.frequency.value=5200;bp.gain.value=4;
      const a=c.createGain();a.gain.value=.035;lfo(.17,.025,a.gain);lfo(.051,.015,a.gain);s.connect(hp);hp.connect(bp);bp.connect(a);a.connect(g);});
    bed('creek',g=>{const s=src(white,1),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1500;bp.Q.value=1.1;lfo(5.3,500,bp.frequency,'triangle');lfo(7.9,320,bp.frequency);
      const a=c.createGain();a.gain.value=.07;lfo(2.7,.025,a.gain);s.connect(bp);bp.connect(a);a.connect(g);
      const s2=src(brown,1.3),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=420;const a2=c.createGain();a2.gain.value=.35;s2.connect(lp);lp.connect(a2);a2.connect(g);});
    bed('murmur',g=>{const s=src(brown,1.1),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=480;bp.Q.value=1.4;lfo(.8,140,bp.frequency);lfo(1.7,90,bp.frequency);
      const a=c.createGain();a.gain.value=.55;lfo(.31,.15,a.gain);s.connect(bp);bp.connect(a);a.connect(g);});
    bed('room',g=>{const s=src(brown,.8),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=180;const a=c.createGain();a.gain.value=.35;s.connect(lp);lp.connect(a);a.connect(g);});
    bed('hum',g=>{[50,100,150].forEach((f,i)=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f;const a=c.createGain();a.gain.value=[.05,.03,.012][i];o.connect(a);a.connect(g);o.start(0);});
      const s=src(brown,.6),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=260;const a=c.createGain();a.gain.value=.25;s.connect(lp);lp.connect(a);a.connect(g);});
    bed('cicada',g=>{const s=src(white,1),bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=4700;bp.Q.value=9;
      const am=c.createGain();am.gain.value=0;lfo(48,.5,am.gain,'square');const sw=c.createGain();sw.gain.value=.55;lfo(.14,.45,sw.gain);
      const a=c.createGain();a.gain.value=.9;s.connect(bp);bp.connect(am);am.connect(sw);sw.connect(a);a.connect(g);});
    bed('crickets',g=>{[4300,4650].forEach((f,i)=>{const o=c.createOscillator();o.type='sine';o.frequency.value=f;const am=c.createGain();am.gain.value=0;
      lfo(28+i*3,.5,am.gain,'square');const gate=c.createGain();gate.gain.value=0;lfo(1.1+i*.37,.5,gate.gain,'square');const a=c.createGain();a.gain.value=.022;
      o.connect(am);am.connect(gate);gate.connect(a);a.connect(g);o.start(0);});});
    /* one-off calls; pan -1..1, vol 0..1 */
    function voice(t,pan,vol){const g=c.createGain();g.gain.value=vol;let n=g;if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;g.connect(p);n=p;}n.connect(dest);return g;}
    K.call={
      gull(t,pan,vol){const out=voice(t,pan,vol*.32);const k=1+Math.floor(Math.random()*3);for(let i=0;i<k;i++){const t0=t+i*.32,o=c.createOscillator(),bp=c.createBiquadFilter(),e=c.createGain();
        o.type='sawtooth';const f=1500+Math.random()*300;o.frequency.setValueAtTime(f*1.25,t0);o.frequency.exponentialRampToValueAtTime(f*.78,t0+.22);bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=2;
        e.gain.setValueAtTime(0,t0);e.gain.linearRampToValueAtTime(.5,t0+.03);e.gain.exponentialRampToValueAtTime(.001,t0+.26);o.connect(bp);bp.connect(e);e.connect(out);o.start(t0);o.stop(t0+.3);}},
      bird(t,pan,vol){const out=voice(t,pan,vol*.16);const k=2+Math.floor(Math.random()*5),base=2800+Math.random()*1600;for(let i=0;i<k;i++){const t0=t+i*(.09+Math.random()*.06),o=c.createOscillator(),e=c.createGain();
        o.type='sine';const f=base*(1+(Math.random()-.5)*.25);o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f*(Math.random()<.5?1.35:.75),t0+.07);
        e.gain.setValueAtTime(0,t0);e.gain.linearRampToValueAtTime(.6,t0+.01);e.gain.exponentialRampToValueAtTime(.001,t0+.08);o.connect(e);e.connect(out);o.start(t0);o.stop(t0+.1);}},
      bird2(t,pan,vol){const out=voice(t,pan,vol*.14);const f=1900+Math.random()*500;[0,.38].forEach((d,i)=>{const t0=t+d,o=c.createOscillator(),e=c.createGain();o.type='sine';
        o.frequency.setValueAtTime(i?f*.84:f,t0);o.frequency.linearRampToValueAtTime(i?f*.8:f*1.05,t0+.28);e.gain.setValueAtTime(0,t0);e.gain.linearRampToValueAtTime(.6,t0+.04);e.gain.exponentialRampToValueAtTime(.001,t0+.32);o.connect(e);e.connect(out);o.start(t0);o.stop(t0+.35);});},
      crow(t,pan,vol){const out=voice(t,pan,vol*.2);const k=2+Math.floor(Math.random()*2);for(let i=0;i<k;i++){const t0=t+i*.42,o=c.createOscillator(),bp=c.createBiquadFilter(),e=c.createGain();o.type='sawtooth';
        o.frequency.setValueAtTime(620,t0);o.frequency.linearRampToValueAtTime(470,t0+.3);bp.type='bandpass';bp.frequency.value=1100;bp.Q.value=3;e.gain.setValueAtTime(0,t0);e.gain.linearRampToValueAtTime(.6,t0+.04);e.gain.exponentialRampToValueAtTime(.001,t0+.34);
        o.connect(bp);bp.connect(e);e.connect(out);o.start(t0);o.stop(t0+.36);}},
      chime(t,pan,vol){const out=voice(t,pan,vol*.12);[[659,0],[523,.42],[784,.84]].forEach(([f,d])=>{const t0=t+d,o=c.createOscillator(),e=c.createGain();o.type='sine';o.frequency.value=f;
        e.gain.setValueAtTime(0,t0);e.gain.linearRampToValueAtTime(.6,t0+.01);e.gain.exponentialRampToValueAtTime(.001,t0+1.1);o.connect(e);e.connect(out);o.start(t0);o.stop(t0+1.2);});},
      clink(t,pan,vol){const out=voice(t,pan,vol*.06);const f=2400+Math.random()*1800;[1,2.76].forEach((h,i)=>{const o=c.createOscillator(),e=c.createGain();o.type='sine';o.frequency.value=f*h;
        e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(i?.25:.6,t+.003);e.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(e);e.connect(out);o.start(t);o.stop(t+.4);});},
    };
    return K;}
  /* profile at a given night value: birds and cicadas give way to crickets */
  function mix(name,night){const p=P[name]||P.room,b={},cl={};const n=night||0;
    for(const k in p.beds)b[k]=p.beds[k];for(const k in p.calls)cl[k]=p.calls[k];
    const out=!/room|pub|station|ride/.test(name);
    if(out){b.crickets=(b.crickets||0)+.9*n;if(b.cicada)b.cicada*=1-n;['bird','bird2','gull'].forEach(k=>{if(cl[k])cl[k]*=1-.85*n;});if(b.murmur)b.murmur*=1-.5*n;}
    return {beds:b,calls:cl};}
  AMB.mix=mix;
  /* ---------- offline preview (QA): returns a WAV as base64 ---------- */
  AMB.render=async function(name,secs,night){secs=secs||20;const sr=44100,c=new OfflineAudioContext(2,sr*secs,sr);const m=c.createGain();m.gain.value=.9;m.connect(c.destination);
    const K=kit(c,m),mx=mix(name,night);for(const k in K.beds){K.beds[k].gain.value=mx.beds[k]||0;}
    for(const k in mx.calls){const per=mx.calls[k];if(!per)continue;let t=Math.random()*6;while(t<secs-1.5){K.call[k](t,Math.random()*1.6-.8,.5+Math.random()*.5);t+=60/per*(.4+Math.random()*1.2);}}
    const buf=await c.startRendering();const L=buf.getChannelData(0),R=buf.getChannelData(1),n=L.length,ab=new ArrayBuffer(44+n*4),v=new DataView(ab);
    const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};w(0,'RIFF');v.setUint32(4,36+n*4,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);
    v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*4,true);
    for(let i=0;i<n;i++){v.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i]))*32767,true);v.setInt16(46+i*4,Math.max(-1,Math.min(1,R[i]))*32767,true);}
    let s='';const u=new Uint8Array(ab);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);};
  if(!on)return;
  /* ---------- live ---------- */
  let C=null,M=null,K=null,cur=null,nextAt={};
  function ctx(){if(C)return C;try{C=(typeof RADIO!=='undefined'&&RADIO.ctx)||new (window.AudioContext||window.webkitAudioContext)();M=C.createGain();M.gain.value=0;M.connect(C.destination);K=kit(C,M);}catch(e){C=null;}return C;}
  const unlock=()=>{if(!ctx())return;if(C.state==='suspended')C.resume();};['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,unlock,{passive:true}));
  function zone(){try{return zoneOf(player.x);}catch(e){return 'island';}}
  function quiet(){try{if(document.hidden)return true;if(typeof PORTRAIT_LOCK!=='undefined'&&PORTRAIT_LOCK)return true;if(!running)return true;
    if(overlay==='title'||overlay==='pause'||overlay==='gar'||overlay==='sty')return true;if(document.querySelector('#storyOv:not([hidden]),#sceneCard.on'))return true;}catch(e){}return false;}
  AMB.state=()=>({zone:zone(),prof:cur,level:lvl,ctx:C&&C.state,master:M&&M.gain.value});
  function tick(){if(!C||C.state!=='running')return;const t=C.currentTime;const z=zone(),pn=ZP[z]||'sea';cur=pn;
    const n=typeof NIGHT==='number'?NIGHT:0;const mx=mix(pn,n);const target=quiet()?0:LV[lvl];
    M.gain.setTargetAtTime(target,t,.6);for(const k in K.beds)K.beds[k].gain.setTargetAtTime(mx.beds[k]||0,t,.8);
    if(!target)return;for(const k in mx.calls){const per=mx.calls[k];if(!per)continue;if(!nextAt[k])nextAt[k]=t+Math.random()*60/per;
      if(t>=nextAt[k]){try{K.call[k](t+.05,Math.random()*1.6-.8,.5+Math.random()*.5);}catch(e){}nextAt[k]=t+60/per*(.4+Math.random()*1.2);}}}
  setInterval(tick,400);
  /* ---------- Settings button ---------- */
  const NAMES=['Off','Low','Med','High'];
  function label(){return '🌿 '+(typeof trS==='function'?trS('Ambience'):'Ambience')+' · '+(typeof trS==='function'?trS(NAMES[lvl]):NAMES[lvl]);}
  function btn(){let b=document.getElementById('ambBtn');if(b){if(b.textContent!==label())b.textContent=label();return;}
    const u=document.getElementById('langBtn')||document.getElementById('hfHide');if(!u)return;b=document.createElement('button');b.id='ambBtn';b.type='button';b.className='panel hudBtn more';b.textContent=label();
    b.onclick=e=>{e.stopPropagation();lvl=(lvl+1)%4;try{localStorage.setItem('qc-amb',lvl);}catch(x){}unlock();b.textContent=label();};u.parentNode.insertBefore(b,u);}
  setInterval(()=>{try{btn();}catch(e){}},1500);
  AMB.set=v=>{lvl=Math.max(0,Math.min(3,v|0));try{localStorage.setItem('qc-amb',lvl);}catch(e){}};
})();
