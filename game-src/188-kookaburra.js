// ---------- Kookaburra families in the Serpentine trees (Paul, 14 Dec 2026: 'อยากเพิ่มนก kookaburra ให้เกาะตามต้นไม้เป็นครอบครัว และส่งเสียงร้องตอนเช้า') ----------
// Two families of 3-5 laughing kookaburras per Serpentine map (srp camp, sjar Jarrah Forest, srps Park Entrance, sdam Dam Lookout, sscarp Scarp
// Lookout), each sitting in a row on a low dead limb (about 3 units up) that reaches out from a real tree's trunk past its crown's edge towards
// the open camp or the camera side (anything high in a crown is hidden by the 45-degree camera); at the camp only trees on the clearing's far
// (north) edge, which the camera sees across the open ground. Toon 3D birds made here: cream head and belly, dark eye stripe, brown back, blue-flecked wings, barred rufous tail,
// big two-tone bill; juveniles a little smaller and duller. They look about, shuffle, bob their tails.
// Morning chorus: between 5:30 and 8:30 game time each family laughs every 25-45 real seconds (first one 2 s after Kip arrives): heads go back,
// bills open, bodies bounce, tails cock up, and every bird calls with its own pitch and start, so it sounds like a family. The call is made in
// code (WebAudio, like the game's music): low chuckles, a rising 'koo-koo-ka-ka', the loud 'ha-ha-ha' peak, then falling chuckles; louder
// the nearer Kip is, panned left/right by where the family is on screen. Ambient, so it plays even with the radio off.
// Trees: srp = Stream & Falls Engine trunks (CAMPPARK.E.trees, engine units x .55), edge maps = their doc tree list (EDGES.maps[k].d.trees);
// crown height from one ray down onto the map. Look Lab ?kooka (KOOKA_LIVE=false), ?kookanow = call at any hour, ?nokooka = off.
// QA: __KOOKA.call(k) makes the nearest family laugh, __KOOKA.fam(k), __KOOKA.build(k).
var KOOKA_LIVE=true;/* live 14 Dec 2026 (Paul: "ขึ้นเกมได้ แต่ร้องเสียงประมาณ 50%") */
const KOOKA={lab:/[?&#]kooka/.test(location.search+location.hash),now:/[?&#]kookanow\b/.test(location.search+location.hash)};
KOOKA.on=(KOOKA_LIVE||KOOKA.lab)&&!/[?&#]nokooka\b/.test(location.search+location.hash)&&typeof TRIPS!=='undefined';
window.__KOOKA=KOOKA;
if(KOOKA.on)(()=>{try{
  const MAPS=['srp','sjar','srps','sdam','sscarp'];/* srp: out in the forest, away from the camp clearing and the camper van (Paul, 14 Dec 2026: 'ให้ kookaburra อยู่ใน map แต่ไม่ใช่บริเวณที่ camper van อยู่ ให้ไปอยู่ในพื้นที่ป่า') */
  const lin=c=>new THREE.Color(c).convertSRGBToLinear();
  const MAT={};const mat=c=>MAT[c]||(MAT[c]=new THREE.MeshToonMaterial({color:lin(c)}));
  const rnd=s=>()=>{s=(s*16807)%2147483647;return(s-1)/2147483646;};
  /* ---------- one bird; feet at the origin, facing +z ---------- */
  function bird(juv,seed){const r=rnd(seed),g=new THREE.Group(),C={cream:juv?'#e4d8bc':'#f2e8d2',back:juv?'#7a5a3e':'#6a4a30',wing:'#5c4028',blue:juv?'#6f8fa8':'#4f86b8',tail:'#a5542a',bar:'#3a2418',eye:'#2a1a12',bill:'#2c2a28',low:'#d8c8a2'};
    const M=(geo,c,x,y,z,p)=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);(p||g).add(m);m.castShadow=true;return m;};
    const body=new THREE.Group();body.position.y=.17;g.add(body);
    const belly=M(new THREE.SphereGeometry(.19,14,10),C.cream,0,.02,.02,body);belly.scale.set(.95,1.15,.9);
    const back=M(new THREE.SphereGeometry(.185,14,10),C.back,0,.05,-.045,body);back.scale.set(1.02,1.1,.86);
    [-1,1].forEach(sd=>{const w=M(new THREE.SphereGeometry(.13,10,8),C.wing,sd*.15,.03,-.05,body);w.scale.set(.42,1.15,1.1);
      for(let i=0;i<4;i++){const f=M(new THREE.SphereGeometry(.018,6,4),C.blue,sd*.205,-.04+i*.045,.02-i*.025,body);}});
    const tail=new THREE.Group();tail.position.set(0,-.1,-.13);body.add(tail);const tl=M(new THREE.BoxGeometry(.1,.04,.3),C.tail,0,0,-.13,tail);
    for(let i=0;i<4;i++)M(new THREE.BoxGeometry(.102,.042,.02),C.bar,0,0,-.04-i*.07,tail);tail.rotation.x=.75;
    const head=new THREE.Group();head.position.set(0,.25,.03);body.add(head);
    const hs=M(new THREE.SphereGeometry(.13,14,10),C.cream,0,0,0,head);hs.scale.set(1,1,1.05);
    const crown=M(new THREE.SphereGeometry(.105,12,8,0,Math.PI*2,0,1.2),C.back,0,.035,-.025,head);crown.scale.set(1.05,.8,1.1);
    [-1,1].forEach(sd=>{const st=M(new THREE.BoxGeometry(.02,.035,.15),C.eye,sd*.118,.01,.0,head);st.rotation.y=sd*.12;M(new THREE.SphereGeometry(.024,8,6),'#141010',sd*.108,.02,.055,head);
      M(new THREE.SphereGeometry(.009,6,4),'#ffffff',sd*.118,.03,.068,head);});
    const up=M(new THREE.ConeGeometry(.045,.22,8),C.bill,0,-.005,.2,head);up.rotation.x=Math.PI/2;up.scale.set(1,1,.7);
    const jaw=new THREE.Group();jaw.position.set(0,-.03,.1);head.add(jaw);const lo=M(new THREE.ConeGeometry(.038,.19,8),C.low,0,0,.09,jaw);lo.rotation.x=Math.PI/2;lo.scale.set(1,1,.55);
    [-1,1].forEach(sd=>{M(new THREE.CylinderGeometry(.012,.012,.08,5),'#6a6a6a',sd*.05,.04,0);M(new THREE.BoxGeometry(.05,.014,.06),'#6a6a6a',sd*.05,.004,.01);});
    const s=(juv?.82:1)*(1+(r()-.5)*.08)*1.45;g.scale.setScalar(s);
    return {g,body,head,jaw,tail,ph:r()*6.28,look:0,lookT:r()*3,laugh:0,pitch:(juv?1.12:1)*(1+(r()-.5)*.12),juv};}
  /* ---------- a family on a limb ---------- */
  const FAM={};KOOKA.fam=k=>FAM[k];
  /* a dead snag standing out in the open in front of the tree line: grey trunk, a bare cross branch running left-right so the family sits in a row facing the camera (+z) */
  function limb(G,base,gy,y,len,seed){const r=rnd(seed),g=new THREE.Group();g.position.set(base[0],gy,base[1]);g.rotation.y=(r()-.5)*.5;G.add(g);const wood=mat('#8a8278'),dark=mat('#6e665c'),h=y-gy;
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(.09,.17,h+.9,7),wood);tr.position.y=(h+.9)/2;tr.rotation.z=(r()-.5)*.08;tr.castShadow=true;g.add(tr);
    const top=new THREE.Mesh(new THREE.ConeGeometry(.09,.5,6),dark);top.position.set(0,h+1.15,0);top.rotation.z=.25;g.add(top);
    const br=new THREE.Mesh(new THREE.CylinderGeometry(.05,.08,len,7),wood);br.rotation.z=Math.PI/2;br.position.set(0,h,0);br.castShadow=true;g.add(br);
    [[-1,.6],[1,-.5]].forEach(([sd,a])=>{const tw=new THREE.Mesh(new THREE.CylinderGeometry(.02,.04,.6,5),dark);tw.position.set(sd*len*.42,h+.22,0);tw.rotation.z=a;g.add(tw);});
    const st=new THREE.Mesh(new THREE.CylinderGeometry(.04,.06,.5,5),dark);st.position.set(.02,h*.55,0);st.rotation.set(0,0,1.1);g.add(st);
    for(let i=0;i<3;i++){const tf=new THREE.Mesh(new THREE.ConeGeometry(.12,.35,5),mat('#7a8a4a'));tf.position.set((r()-.5)*.6,.15,(r()-.5)*.6);g.add(tf);}
    g.userData.h=h;return g;}
  function family(G,base,gy,y,n,seed){const len=.55+n*.42,L=limb(G,base,gy,y,len,seed),birds=[];const r=rnd(seed+5);
    for(let i=0;i<n;i++){const juv=i>=n-(n>3?2:1);const b=bird(juv,seed*7+i*13);const x=-len*.42+len*.84*(i+.5)/n;b.g.position.set(x,L.userData.h+.06,(r()-.5)*.03);
      b.g.rotation.y=(i%2?-1:1)*(.65+r()*.3);/* three-quarter turns so the brown back, blue wing and eye stripe show from the camera */L.add(b.g);birds.push(b);}
    return {L,birds,next:2+Math.random()*3,dir:[0,1],base:[base[0],base[1]],y};}
  /* ---------- trees per map ---------- */
  const groundAt=(x,z)=>{try{return groundY(x,z);}catch(e){return 0;}};
  const ray=new THREE.Raycaster();
  function crownTop(G,x,z,gy){try{ray.set(new THREE.Vector3(x,gy+60,z),new THREE.Vector3(0,-1,0));ray.far=80;ray.camera=camera;const h=ray.intersectObject(G,true).find(q=>q.object.visible&&!q.object.isSprite&&q.point.y>gy+2.5);return h?h.point.y:null;}catch(e){return null;}}
  /* the game camera can see the perch: nothing between the birds and the camera (it looks from +z, about 45 degrees down) */
  function seen(G,x,y,z){try{const d=new THREE.Vector3(0,CAM_DIR.y,CAM_DIR.z).normalize(),D=Math.min(52,camDist);
      for(const ox of [-.7,0,.7]){ray.set(new THREE.Vector3(x+ox,y+.25,z),d);ray.far=D;ray.camera=camera;const h=ray.intersectObject(G,true).find(q=>q.object.visible&&!q.object.isSprite&&q.distance>.4);if(h)return false;}return true;}catch(e){return true;}}
  function clearAt(k,x,z){try{const K=TRIPS[k]&&TRIPS[k].K;if(K&&K.walk&&!K.walk(x,z))return false;if(K&&K.arrive&&Math.hypot(x-K.arrive[0],z-K.arrive[1])<3.5)return false;
      if(K&&K.van&&Math.hypot(x-K.van[0],z-K.van[1])<5)return false;return true;}catch(e){return true;}}
  function trees(k){const out=[];
    if(k==='srp'){const E=CAMPPARK.E;if(!E||!E.trees)return out;const S=E.root.scale.x,P=E.root.position;const f=CAMPPARK.CK?CAMPPARK.CK.root.position:{x:P.x,z:P.z};
      E.trees.forEach(t=>{const x=P.x+t[0]*S,z=P.z+t[2]*S,ht=t[3]*S;const d=Math.hypot(x-f.x,z-f.z);if(d<20||d>48)return;/* forest only: 20+ from the camp fire, clear of the camper van, Marlo's motorhome and the arrival spot */
        let away=true;try{const K=TRIPS.srp.K,v=window.__CAMPER&&__CAMPER.spot&&__CAMPER.spot();if(v&&Math.hypot(x-v[0],z-v[1])<16)away=false;if(K.van&&Math.hypot(x-K.van[0],z-K.van[1])<14)away=false;if(K.arrive&&Math.hypot(x-K.arrive[0],z-K.arrive[1])<12)away=false;}catch(e){}
        if(away)out.push({x,z,gy:groundAt(x,z),ht,score:Math.abs(d-30)});});}
    else{const C=EDGES.maps&&EDGES.maps[k];if(!C||!C.d)return out;const A=C.d.arrive||[0,0];(C.d.trees||[]).forEach(t=>{const x=C.CX+t.x,z=(C.CZ||0)+t.z;const d=Math.hypot(t.x-A[0],t.z-A[1]);if(d<6||d>30)return;
        out.push({x,z,gy:groundAt(x,z),ht:null,score:d+Math.abs(t.z-A[1])*.3});});}
    return out.sort((a,b)=>a.score-b.score);}
  /* one world-space group per map in the scene (trip groups sit at their own offsets), shown only while Kip is in that map */
  const ROOT={};const R=k=>{if(!ROOT[k]){const g=new THREE.Group();g.name='kooka:'+k;g.__islKeep=1;g.__pxSkip=1;g.visible=false;scene.add(g);ROOT[k]=g;}return ROOT[k];};
  const TRY={};/* an empty try (camp not set up yet, foliage chunks not loaded) is retried every 2 s, up to 15 times */
  function build(k){if(FAM[k])return FAM[k];const T=TRIPS[k];if(!T||!T.built||!T.G)return null;const nw=performance.now();if(TRY[k]&&(nw-TRY[k].t<2000||TRY[k].n>15))return null;TRY[k]={t:nw,n:(TRY[k]?TRY[k].n:0)+1};const list=trees(k);const fams=[];let seed=k.length*977+31;
    for(const t of list){if(fams.length>=2)break;if(fams.some(f=>Math.hypot(f.base[0]-t.x,f.base[1]-t.z)<9))continue;
      let ht=t.ht;if(ht==null){const top=crownTop(T.G,t.x,t.z,t.gy);if(top==null)continue;ht=top-t.gy;}if(ht<4.5)continue;
      /* step out from the trunk towards the open ground (the fire, else the camera) until no crown hangs over the spot */
      let dir;if(t.to){const dx=t.to[0]-t.x,dz=t.to[1]-t.z,l=Math.hypot(dx,dz)||1;dir=[dx/l,dz/l];}else{const a=(seed%2?.45:-.45);dir=[Math.sin(a),Math.cos(a)];}
      let spot=null;for(let d=2.5;d<=12;d+=.75){const x=t.x+dir[0]*d,z=t.z+dir[1]*d,gy=groundAt(x,z);if(t.to&&Math.hypot(x-t.to[0],z-t.to[1])<4)break;if(!clearAt(k,x,z))continue;
        if(seen(T.G,x,gy+2.3,z)){spot={x,z,gy};break;}}
      if(!spot)continue;if(fams.some(f=>Math.hypot(f.base[0]-spot.x,f.base[1]-spot.z)<7))continue;
      const n=3+(seed%3);fams.push(family(R(k),[spot.x,spot.z],spot.gy,spot.gy+2.3,n,seed));seed+=101;}
    if(!fams.length)return null;FAM[k]=fams;return fams;}
  KOOKA.build=build;
  /* ---------- the call (WebAudio) ---------- */
  let AC=null;function ctx(){try{AC=AC||(typeof RADIO!=='undefined'&&RADIO.ctx)||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){AC=null;}return AC;}
  function note(c,out,t,f,len,vol){const o=c.createOscillator(),o2=c.createOscillator(),bp=c.createBiquadFilter(),g=c.createGain();o.type='sawtooth';o2.type='square';
    o.frequency.setValueAtTime(f*.82,t);o.frequency.linearRampToValueAtTime(f*1.06,t+len*.35);o.frequency.linearRampToValueAtTime(f*.9,t+len);o2.frequency.setValueAtTime(f*.41,t);o2.frequency.linearRampToValueAtTime(f*.5,t+len*.4);
    bp.type='bandpass';bp.frequency.value=f*1.6;bp.Q.value=2.2;const g2=c.createGain();g2.gain.value=.25;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(vol*.35,t+len*.55);g.gain.exponentialRampToValueAtTime(.0005,t+len);
    o.connect(bp);o2.connect(g2);g2.connect(bp);bp.connect(g);g.connect(out);o.start(t);o2.start(t);o.stop(t+len+.02);o2.stop(t+len+.02);}
  /* low chuckle -> rising koo-ka -> loud ha-ha peak -> falling chuckle; returns the call's length in seconds */
  function laughSound(c,out,t0,p,vol){let t=t0;const r=Math.random;
    for(let i=0;i<6;i++){note(c,out,t,(560+r()*60)*p,.075,vol*.35);t+=.085+r()*.02;}
    for(let i=0;i<10;i++){const hi=i%2;note(c,out,t,(hi?1250:880)*p*(1+i*.015),.07,vol*(.45+i*.04));t+=.075;}
    for(let i=0;i<16;i++){const hi=i%2;note(c,out,t,(hi?1580:1120)*p*(1+(r()-.5)*.04),.06,vol);t+=.064+(r()-.5)*.01;}
    for(let i=0;i<9;i++){note(c,out,t,(1000-i*48)*p,.08,vol*(.8-i*.08));t+=.1+i*.008;}
    return t-t0;}
  function call(k,fam){const c=ctx();const dPl=Math.hypot(player.x-(fam.base[0]),player.z-(fam.base[1]));const near=Math.max(0,1-dPl/42);
    let pan=0;try{const v=new THREE.Vector3(fam.base[0],fam.y,fam.base[1]).project(camera);pan=Math.max(-.8,Math.min(.8,v.x*(scene.scale.x<0?-1:1)));}catch(e){}
    let len=3.2;if(c&&near>0){const out=c.createGain();out.gain.value=.08*near;/* 50% (Paul, 14 Dec 2026) */let node=out;if(c.createStereoPanner){const sp=c.createStereoPanner();sp.pan.value=pan;out.connect(sp);node=sp;}node.connect(c.destination);
      fam.birds.forEach((b,i)=>{const st=c.currentTime+.05+i*.35+Math.random()*.25;len=Math.max(len,laughSound(c,out,st,b.pitch,.5)+(st-c.currentTime));b.laugh=(st-c.currentTime);b.laughEnd=b.laugh+3.1;});}
    else fam.birds.forEach((b,i)=>{b.laugh=i*.35;b.laughEnd=b.laugh+3.1;});
    fam.t=0;fam.calling=len+.3;}
  KOOKA.laughSound=laughSound;
  KOOKA.call=k=>{const f=(FAM[k]||[]).slice().sort((a,b)=>Math.hypot(player.x-a.base[0],player.z-a.base[1])-Math.hypot(player.x-b.base[0],player.z-b.base[1]))[0];if(f)call(k,f);return !!f;};
  /* ---------- tick ---------- */
  const zone=()=>{try{return zoneOf(player.x);}catch(e){return null;}};
  const morning=()=>{if(KOOKA.now)return true;const h=(S.time/60)%24;return h>=5.5&&h<8.5;};
  let lt=performance.now(),inK=null;
  setInterval(()=>{try{tickK();}catch(e){}},33);KOOKA.tick=()=>tickK();
  function tickK(){const nw=performance.now(),dt=Math.min(.1,(nw-lt)/1000);lt=nw;if(typeof running!=='undefined'&&!running)return;const k=zone();for(const m in ROOT)ROOT[m].visible=m===k;if(!MAPS.includes(k)){inK=null;return;}
    const fams=build(k);if(!fams)return;if(inK!==k){inK=k;fams.forEach((f,i)=>f.next=2+i*6);}
    const mo=morning();
    fams.forEach(f=>{if(f.calling>0){f.calling-=dt;f.t+=dt;}else if(mo){f.next-=dt;if(f.next<=0){f.next=25+Math.random()*20;call(k,f);}}
      f.birds.forEach(b=>{b.ph+=dt;const L=f.calling>0&&f.t>=b.laugh&&f.t<b.laughEnd;const tt=f.t-b.laugh;
        if(L){/* head back, bill open, body bounce, tail cocked */const w=Math.sin(tt*28);b.head.rotation.x=-.55+w*.08;b.jaw.rotation.x=.35+.25*Math.max(0,w);b.body.position.y=.17+Math.abs(Math.sin(tt*14))*.03;b.tail.rotation.x=.2+Math.sin(tt*14)*.15;}
        else{b.lookT-=dt;if(b.lookT<=0){b.look=(Math.random()-.5)*1.6;b.lookT=1.5+Math.random()*4;}b.head.rotation.y+=(b.look-b.head.rotation.y)*Math.min(1,dt*4);
          b.head.rotation.x+=(Math.sin(b.ph*.7)*.08-b.head.rotation.x)*Math.min(1,dt*5);b.jaw.rotation.x*=.8;b.body.position.y=.17;b.tail.rotation.x=.75+Math.sin(b.ph*1.3)*.06;}});});}
  /* the ⏰ morning hint, once per save, the first time a family calls near Kip */
}catch(e){console.error('kooka',e);}})();
