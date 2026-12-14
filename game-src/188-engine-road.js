// ---------- Road Engine (Paul Perth Library, lib/engines/road/road.js), embedded for the engine-built maps. Re-embed after engine changes. ----------
/* Road Engine (Paul Perth Library, Nov 2026) — a road network as real 3D for three.js r128.
   const N=RoadEngine.create({scene,heightAt});
   N.road(pts,{type:'street'|'arterial'|'highway'|'lane'|'country'|'gravel',lanes,kerb:true,footpath:true,median:false})  -> id   (create option roundabouts:false = plain crossroads only)
   N.culdesac(x,z)   a turning circle (ring round a small island, white kerbs) at the road end nearest x,z
   N.roundabout(x,z)   a roundabout where 3+ roads meet near x,z, any type, sized from the widest road
   N.bridge(pts,{height,type})   N.build()   // finds junctions, cuts the roads back, fills each junction with its own pad,
                                             // adds zebra crossings on streets, stop lines, kerb returns and a roundabout where 4+ meet
   Smooth driving (default; smooth:false keeps raw ground): 1 sample the ground along each road every 2 units, 2 average over ~20 units,
   3 limit the grade (maxGrade, default 6%) with no sudden changes, 4 cars and ribbons follow that profile, 5 N.groundAt(x,z,ground) cuts/fills
   the land to the road bed (+1.5 shoulder) and blends back over 5 units, 6 irons out small bumps for 10 more units so hills stay broad.
   N.roadWorks({types,endOk}) after build(): a road-work barricade, cones and a 'ROAD WORK' diamond sign at every dead end (a road end with
   no junction and no cul-de-sac): an unfinished road (Paul, 12 Dec 2026). types = road types to mark, endOk(x,z) = the host says that end is fine
   (it meets a path, a building, the rail...). Returns how many ends got one; N.works is the group.
   N.cars(n) adds simple traffic that drives the lanes (left-hand traffic, Australia).  N.update(t,dt)
   Roads are smooth Catmull-Rom ribbons that follow the ground (or ramp up to bridge decks), with painted lines drawn into one
   asphalt texture per road type: centre line (dashed or double), lane lines, edge lines; kerbs and footpaths are raised strips. */
(function(g){
/* gammaOut (create option): the host renders straight to the screen with no sRGB output step (a game in gamma space); colours and
   textures then skip the sRGB->linear step so everything looks the same as in the lab. */
let GAMMA=false;const ENC=()=>GAMMA?THREE.LinearEncoding:THREE.sRGBEncoding;const L2=c=>GAMMA?c:c.convertSRGBToLinear();
const TY={street:{lanes:2,lw:1.5,line:'dash',kerb:.12,foot:1.2},arterial:{lanes:4,lw:1.6,line:'double',kerb:.14,foot:1.6,median:false},highway:{lanes:4,lw:1.8,line:'double',kerb:0,foot:0,median:true},lane:{lanes:2,lw:1.2,line:'none',kerb:.08,foot:0},
  /* island road: narrow, no centre line, no kerbs, sandy shoulders (Rottnest style, bikes and the loop bus) */island:{lanes:2,lw:1.3,line:'none',kerb:0,foot:0,shoulder:'#e4d8b8',color:'#76797b',edge:false},
  /* country highway (Paul, 14 Dec 2026, road trip north): two lanes, dashed centre, white edge lines, no kerbs, gravel shoulders */country:{lanes:2,lw:1.7,line:'dash',kerb:0,foot:0,shoulder:'#cbbd98',shoulderW:.6},
  /* gravel track (the Pinnacles loop drive): packed yellow-grey gravel, no lines */gravel:{lanes:2,lw:1.4,line:'none',kerb:0,foot:0,shoulder:'#e2c27e',shoulderW:.4,color:'#c8ad78',edge:false},
  /* island bike path: one wide red-brown lane, thin sandy edges (Rottnest photos, Nov 2026) */bikepath:{lanes:1,lw:1.3,line:'none',kerb:0,foot:0,shoulder:'#e8dcc0',shoulderW:.3,color:'#a87c72',edge:false}};
const lin=c=>L2(new THREE.Color(c));
function asphalt(t){const S=4,w=64*S,h=t.lanes*16*S,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=t.color||'#55585c';x.fillRect(0,0,w,h);let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<w*h/60;i++){x.fillStyle=r()<.5?'rgba(30,32,36,.25)':'rgba(140,142,146,.22)';x.fillRect(r()*w,r()*h,1+r()*2*S/4,1+r()*2*S/4);}
  const L=(y,dash,col,wd)=>{x.fillStyle=col;if(dash)for(let k=0;k<w;k+=32*S)x.fillRect(k,y-wd/2,18*S,wd);else x.fillRect(0,y-wd/2,w,wd);};const lh=h/t.lanes;
  if(t.edge!==false){L(2*S,false,'#f2efe6',1.5*S);L(h-2*S,false,'#f2efe6',1.5*S);}
  for(let i=1;i<t.lanes;i++){const y=i*lh;if(i===t.lanes/2){if(t.line==='double'){L(y-1.6*S,false,'#f2c94a',1.4*S);L(y+1.6*S,false,'#f2c94a',1.4*S);}else if(t.line==='dash')L(y,true,'#f2efe6',1.4*S);}else L(y,true,'#f2efe6',1.2*S);}
  const tx=new THREE.CanvasTexture(c);tx.wrapS=THREE.RepeatWrapping;tx.anisotropy=8;tx.encoding=ENC();return tx;}
/* road-work kit: orange-and-white striped barricade across the road, cones in front, a 'ROAD WORK' diamond on a post (Australian style) */
const RWM={};const rwMat=(k,mk)=>RWM[k+GAMMA]||(RWM[k+GAMMA]=mk());
function rwTex(draw,w,h){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=ENC();t.anisotropy=4;return t;}
function rwBarrier(G,x,y,z,a,W){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=a;G.add(g);const BW=W+.5;
  const stripe=rwMat('st',()=>new THREE.MeshLambertMaterial({map:rwTex((c,w,h)=>{c.fillStyle='#f6f2e8';c.fillRect(0,0,w,h);c.fillStyle='#f07a1e';for(let i=-h;i<w;i+=32){c.beginPath();c.moveTo(i,h);c.lineTo(i+16,h);c.lineTo(i+16+h,0);c.lineTo(i+h,0);c.fill();}},256,16)}));
  const leg=rwMat('lg',()=>new THREE.MeshLambertMaterial({color:lin('#e9e6de')})),dark=rwMat('dk',()=>new THREE.MeshLambertMaterial({color:lin('#3a3c40')}));
  const cone=rwMat('cn',()=>new THREE.MeshLambertMaterial({color:lin('#f07a1e')})),band=rwMat('bd',()=>new THREE.MeshLambertMaterial({color:lin('#f6f2e8')}));
  const lamp=rwMat('lp',()=>new THREE.MeshBasicMaterial({color:lin('#ffb020')}));
  const add=(geo,m,px,py,pz)=>{const q=new THREE.Mesh(geo,m);q.position.set(px,py,pz);q.castShadow=true;q.receiveShadow=true;g.add(q);return q;};
  /* barricade: two striped boards on A-frame legs */
  const bd=new THREE.BoxGeometry(BW,.16,.05),uv=bd.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*BW/2);stripe.map.wrapS=THREE.RepeatWrapping;[.5,.85].forEach(h=>add(bd,stripe,0,h,0));
  [-BW/2+.12,BW/2-.12].forEach(lx=>{[-1,1].forEach(sd=>{const l=add(new THREE.BoxGeometry(.06,1,.06),leg,lx,.48,sd*.12);l.rotation.x=sd*.22;});
    add(new THREE.CylinderGeometry(.07,.07,.06,10),lamp,lx,1.0,0);add(new THREE.BoxGeometry(.08,.06,.08),dark,lx,.95,0);});
  /* cones on the way in (traffic comes from -z) */
  const cg=new THREE.ConeGeometry(.16,.5,10),bg=new THREE.CylinderGeometry(.1,.12,.08,10),pg=new THREE.BoxGeometry(.34,.04,.34);
  [[-W*.3,-1.0],[0,-1.3],[W*.3,-1.0]].forEach(([cx,cz])=>{add(pg,dark,cx,.02,cz);add(cg,cone,cx,.29,cz);add(bg,band,cx,.32,cz);});
  /* the sign: on a post at the kerb, facing the traffic */
  const sx=BW/2+.35;add(new THREE.CylinderGeometry(.04,.04,1.6,8),leg,sx,.8,-.4);
  const sm=rwMat('sg',()=>new THREE.MeshLambertMaterial({transparent:true,alphaTest:.5,side:THREE.DoubleSide,map:rwTex((c,w,h)=>{c.translate(w/2,h/2);c.rotate(Math.PI/4);c.fillStyle='#1c1c1c';c.fillRect(-w*.34,-h*.34,w*.68,h*.68);
    c.fillStyle='#f28c28';c.fillRect(-w*.32,-h*.32,w*.64,h*.64);c.rotate(-Math.PI/4);c.fillStyle='#1c1c1c';c.font='900 30px Arial,sans-serif';c.textAlign='center';c.fillText('ROAD',0,-4);c.fillText('WORK',0,26);},128,128)}));
  const sp=add(new THREE.PlaneGeometry(.9,.9),sm,sx,1.5,-.43);sp.rotation.y=Math.PI;sp.__rwSign=1;return g;}
function create(o){GAMMA=!!(o&&o.gammaOut);const scene=o.scene,H=o.heightAt||(()=>0),roads=[],bridges=[],group=new THREE.Group();group.name='roads';scene.add(group);const M={},cars=[];
  /* keyed by type and colour: a road may carry its own colour (op.color), e.g. a sandy country lane */const mat=(k,c)=>M[k+(c||'')]||(M[k+(c||'')]=new THREE.MeshLambertMaterial({map:asphalt(c?Object.assign({},TY[k]||TY.street,{color:c}):(TY[k]||TY.street)),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  const plain=c=>M[c]||(M[c]=new THREE.MeshLambertMaterial({color:lin(c)}));
  function ribbon(cv,t0,t1,off0,off1,y0,yfn,uScale,material,vSpan){const L=cv.getLength()*(t1-t0),N=Math.max(2,Math.ceil(L/.5)),P=[],U=[],I=[];let acc=0,prev=null;
    for(let i=0;i<=N;i++){const t=Math.min(1,Math.max(0,t0+(t1-t0)*i/N))/* float error past 1 gave NaN points */,p=cv.getPointAt(t),tg=cv.getTangentAt(t);if(prev)acc+=p.distanceTo(prev);prev=p.clone();const nx=-tg.z,nz=tg.x,y=yfn(p,t);
      P.push(p.x+nx*off0,y+y0,p.z+nz*off0,p.x+nx*off1,y+y0,p.z+nz*off1);U.push(acc/uScale,vSpan[0],acc/uScale,vSpan[1]);}
    for(let i=0;i<N;i++){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
    const m=new THREE.Mesh(g,material);m.receiveShadow=true;m.material.side=THREE.DoubleSide;group.add(m);return m;}
  function wall(cv,t0,t1,off,h,y0,yfn,col){/* a kerb face or a footpath edge */return ribbonV(cv,t0,t1,off,h,y0,yfn,col);}
  function ribbonV(cv,t0,t1,off,h,y0,yfn,col){const L=cv.getLength()*(t1-t0),N=Math.max(2,Math.ceil(L/.5)),P=[],I=[];for(let i=0;i<=N;i++){const t=Math.min(1,Math.max(0,t0+(t1-t0)*i/N))/* float error past 1 gave NaN points */,p=cv.getPointAt(t),tg=cv.getTangentAt(t),nx=-tg.z,nz=tg.x,y=yfn(p,t);P.push(p.x+nx*off,y+y0,p.z+nz*off,p.x+nx*off,y+y0+h,p.z+nz*off);}
    for(let i=0;i<N;i++){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,plain(col));m.material.side=THREE.DoubleSide;m.castShadow=true;group.add(m);return m;}
  /* ---- detail layers (each a group; api.setLayer(name,on)) ---- */
  const LY={},LAYERS=['patches','cracks','manholes','arrows','parking','signs','lights','catseyes','leaves','skids','headlights'];
  const lg=n=>LY[n]||(LY[n]=(()=>{const g=new THREE.Group();g.name='road-'+n;group.add(g);return g;})());
  let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  const ctex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=ENC();t.anisotropy=4;return t;};
  const dmat=(t,op)=>new THREE.MeshLambertMaterial(Object.assign({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6},op||{}));
  const at=(r,t,s)=>{const p=r.cv.getPointAt(t),tg=r.cv.getTangentAt(t),nx=-tg.z,nz=tg.x;return{x:p.x+nx*s,z:p.z+nz*s,y:r.yfn(p,t),a:-Math.atan2(tg.z,tg.x),nx,nz};};
  const decal=(L,m,w,h,P,rot,lift)=>{const d=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);d.rotation.order='YXZ';d.rotation.set(-Math.PI/2,P.a+(rot||0),0);d.position.set(P.x,P.y+(lift||.045),P.z);d.receiveShadow=true;lg(L).add(d);return d;};
  const nearJ=(J,P,R)=>J.some(j=>Math.hypot(j.c.x-P.x,j.c.z-P.z)<Math.max(R,(j.R||0)+3.5));
  function decor(J){
    const T={patch:ctex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,32,8,32,32,31);g.addColorStop(0,'rgba(48,50,54,.85)');g.addColorStop(.8,'rgba(52,54,58,.7)');g.addColorStop(1,'rgba(52,54,58,0)');x.fillStyle=g;x.beginPath();for(let i=0;i<12;i++){const a=i/12*6.28,r=22+Math.sin(i*2.3)*7;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r);}x.fill();}),
      crack:ctex(128,32,(x,w,h)=>{x.strokeStyle='rgba(28,28,30,.8)';x.lineWidth=1.4;for(let k=0;k<3;k++){x.beginPath();let y=16;x.moveTo(0,y);for(let i=0;i<=128;i+=8){y+=(Math.sin(i*.7+k*3)*4);x.lineTo(i,Math.max(2,Math.min(30,y)));}x.stroke();}}),
      man:ctex(64,64,(x)=>{x.fillStyle='#3a3c40';x.beginPath();x.arc(32,32,30,0,6.28);x.fill();x.strokeStyle='#6a6c70';x.lineWidth=3;x.stroke();x.strokeStyle='#4c4e52';x.lineWidth=2;for(let i=-24;i<=24;i+=6){x.beginPath();x.moveTo(32+i,8);x.lineTo(32+i,56);x.stroke();}}),
      arrow:ctex(32,96,(x)=>{x.fillStyle='rgba(242,239,230,.92)';x.fillRect(12,30,8,62);x.beginPath();x.moveTo(16,2);x.lineTo(30,32);x.lineTo(2,32);x.fill();}),
      bay:ctex(64,128,(x)=>{x.strokeStyle='rgba(242,239,230,.9)';x.lineWidth=4;x.beginPath();x.moveTo(2,0);x.lineTo(2,128);x.moveTo(62,0);x.lineTo(62,128);x.stroke();}),
      leaf:ctex(64,64,(x)=>{for(let i=0;i<40;i++){x.fillStyle=['#b06a2a','#c89a3a','#8a5a2a','#a87a3a'][i%4];x.save();x.translate(8+Math.random()*48,8+Math.random()*48);x.rotate(Math.random()*6);x.beginPath();x.ellipse(0,0,4,2,0,0,6.28);x.fill();x.restore();}}),
      skid:ctex(128,16,(x)=>{const g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,'rgba(20,20,22,0)');g.addColorStop(.3,'rgba(20,20,22,.55)');g.addColorStop(1,'rgba(20,20,22,.1)');x.fillStyle=g;x.fillRect(0,2,128,4);x.fillRect(0,10,128,4);})};
    const M={patch:dmat(T.patch),crack:dmat(T.crack),man:dmat(T.man,{transparent:false}),arrow:dmat(T.arrow),bay:dmat(T.bay),leaf:dmat(T.leaf),skid:dmat(T.skid)};
    roads.forEach((r,ri)=>{const L=r.cv.getLength(),W=r.W,t=r.t;
      /* patches + cracks: worn asphalt */
      for(let d=6;d<L-6;d+=7+rnd()*9){const s=(rnd()-.5)*(W-1.2);const P=at(r,d/L,s);if(nearJ(J,P,W/2+2))continue;if(rnd()<.55)decal('patches',M.patch,1+rnd()*1.8,1+rnd()*1.4,P,rnd()*3);else decal('cracks',M.crack,2+rnd()*2.5,.5,P,(rnd()-.5)*.8,.047);}
      /* manholes on streets and arterials */
      if(r.type==='street'||r.type==='arterial')for(let d=14;d<L-8;d+=22+rnd()*10){const P=at(r,d/L,(rnd()<.5?-1:1)*t.lw*.5);if(!nearJ(J,P,W/2+2))decal('manholes',M.man,.75,.75,P,0,.05);}
      /* lane arrows into each junction */
      /* lane arrows: in the approach lane, past the zebra crossing so nothing overlaps */J.forEach(j=>(j.exits||[]).forEach(e=>{if(e.k!==ri||r.type==='lane'||r.type==='island')return;const sd2=e.dir,t2=e.t+sd2*5.2/L;if(t2<.01||t2>.99)return;const lane=t.lw*(t.lanes/4+.5);const P=at(r,t2,lane*(sd2>0?1:-1)*-1);decal('arrows',M.arrow,.45,1.4,P,sd2>0?-Math.PI/2:Math.PI/2,.05);}));
      /* skid marks near junctions on arterials */
      if(r.type==='arterial'||r.type==='highway')for(let d=10;d<L-10;d+=30+rnd()*25){const P=at(r,d/L,(rnd()-.5)*W*.5);decal('skids',M.skid,3+rnd()*2,.35,P,(rnd()-.5)*.2,.048);}
      /* no parking-bay lines on streets (Paul, 14 Dec 2026: 'เส้นสีขาวที่เป็นช่องจอดรถบนถนนให้เอาออกจากเกมเลย') */
      /* gutter leaves along kerbs */
      if(t.kerb)for(let d=3;d<L-3;d+=3+rnd()*6){[-1,1].forEach(sg=>{if(rnd()<.5)return;const P=at(r,d/L,sg*(W/2-.35));decal('leaves',M.leaf,.9+rnd()*.8,.5,P,rnd()*.6,.052);});}
      /* cat's eyes: small studs on the centre line that glow at night */
      if(r.type==='highway'||r.type==='arterial'){const g=new THREE.InstancedMesh(new THREE.BoxGeometry(.18,.05,.12),new THREE.MeshBasicMaterial({color:0xf6e8a0}),Math.ceil(L/4));let n=0;const o=new THREE.Object3D();for(let d=2;d<L-2;d+=4){const P=at(r,d/L,0);if(nearJ(J,P,W/2+1.5))continue;o.position.set(P.x,P.y+.06,P.z);o.rotation.set(0,P.a,0);o.updateMatrix();g.setMatrixAt(n++,o.matrix);}g.count=n;lg('catseyes').add(g);g.userData.cat=1;}
    });
    /* signs at junction entries: give-way triangles on minor arms, stop on lanes */
    const post=(P,kind)=>{const G=new THREE.Group();const p=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,2.2,6),plain('#9aa0a6'));p.position.y=1.1;G.add(p);let face;
      if(kind==='stop'){face=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.04,8),plain('#c8344a'));face.rotation.x=Math.PI/2;face.rotation.y=Math.PI/8;}
      else if(kind==='giveway'){face=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.04,3),plain('#f4f2ec'));face.rotation.x=Math.PI/2;face.rotation.z=Math.PI/2;const rim=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.03,3),plain('#c8344a'));rim.rotation.copy(face.rotation);rim.position.z=-.02;G.add(rim);}
      else{face=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.04,20),plain('#f4f2ec'));face.rotation.x=Math.PI/2;const rim=new THREE.Mesh(new THREE.TorusGeometry(.32,.04,6,20),plain('#c8344a'));rim.position.z=.03;G.add(rim);}
      face.position.y=2.1;G.add(face);G.children.forEach(c=>{if(c!==p&&c!==face)c.position.y=2.1;});G.position.set(P.x,P.y,P.z);G.rotation.y=P.a+Math.PI/2;G.traverse(c=>c.castShadow=true);lg('signs').add(G);};
    J.forEach(j=>{const main=Math.max(...j.roads.map(([k])=>roads[k].t.lanes));j.roads.forEach(([k,tt])=>{const r=roads[k];const L=r.cv.getLength();if(r.t.lanes>=main&&r.type!=='lane')return;[-1,1].forEach(sg=>{const t2=tt+sg*(r.W/2+3)/L;if(t2<0||t2>1)return;const P=at(r,t2,(r.W/2+.6)*-sg);post(P,r.type==='lane'?'stop':'giveway');});});});
    /* speed sign once per long road */
    roads.forEach(r=>{if(r.bridge||r.cv.getLength()<40)return;const P=at(r,.2,r.W/2+.8);post(P,'speed');});
    /* traffic lights at busy junctions without a roundabout */
    lights.length=0;J.forEach(j=>{if(j.arms<3||!j.roads.some(([k])=>roads[k].type==='arterial'))return;if(j.round)return;j.roads.forEach(([k,tt],ai)=>{const r=roads[k],L=r.cv.getLength();[-1,1].forEach(sg=>{const t2=tt+sg*(r.W/2+1.6)/L;if(t2<0||t2>1)return;const P=at(r,t2,(r.W/2+.5)*-sg);
      const G=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,3,8),plain('#2a2a30'));pole.position.y=1.5;G.add(pole);const hd=new THREE.Mesh(new THREE.BoxGeometry(.32,.9,.3),plain('#2a2a30'));hd.position.y=3.1;G.add(hd);
      const bulbs=['#e03a3a','#f2b23a','#3ac860'].map((c,i)=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),new THREE.MeshBasicMaterial({color:lin(c)}));b.position.set(0,3.4-i*.3,.16);G.add(b);return b;});
      G.position.set(P.x,P.y,P.z);G.rotation.y=P.a+(sg>0?Math.PI/2:-Math.PI/2);G.traverse(c=>c.castShadow=true);lg('lights').add(G);lights.push({bulbs,phase:ai%2});});});});
    /* headlights: a small light cone in front of each car, shown at night */
    cars.forEach(c=>addLamps(c));
    LAYERS.forEach(n=>lg(n));}
  const lights=[];let night=0;
  const glow=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,240,190,.9)');g.addColorStop(1,'rgba(255,240,190,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
  function addLamps(c){if(c.lamps)return;const m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.6),new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.rotation.x=-Math.PI/2;m.position.set(2.6,.08,0);c.C.add(m);c.lamps=m;lg('headlights').add(new THREE.Object3D());}
  const FR=[],CU=[];const api={roads,
    roadWorks(op){op=op||{};const J=api._J,pa=api._prof;if(!J)return 0;if(api.works){group.remove(api.works);}const g=new THREE.Group();g.name='roadworks';group.add(g);api.works=g;let n=0;
      roads.forEach((r,k)=>{if(r.bridge||(op.types&&!op.types.includes(r.type)))return;const L=r.cv.getLength();if(L<3)return;
        [0,1].forEach(t=>{if(J.some(j=>j.roads.some(([kk,tt])=>kk===k&&(t?tt>.98:tt<.02))))return;const e=r.cv.getPointAt(t);if(op.endOk&&op.endOk(e.x,e.z))return;
          const u=t?1-Math.min(.45,1/L):Math.min(.45,1/L),p=r.cv.getPointAt(u),tg=r.cv.getTangentAt(u),sg=t?1:-1;
          rwBarrier(g,p.x,r.prof?pa(r,u):H(p.x,p.z),p.z,Math.atan2(tg.x*sg,tg.z*sg),r.W||r.t.lanes*r.t.lw);n++;});});
      /* a host that mirrors the map (the game) would show the sign's words back to front: flip them back */
      api.fixMirror=()=>{try{g.updateMatrixWorld(true);const neg=g.matrixWorld.determinant()<0;g.traverse(q=>{if(q.__rwSign)q.scale.x=neg?-1:1;});}catch(e){}};api.fixMirror();return n;},
    /* a turning circle at a road end near x,z (Paul, 14 Nov 2026: roundabouts only at the end of a road, as a cul-de-sac): a ring one road wide
       round a small island, white kerbs, sized from the road */culdesac(x,z){CU.push([x,z]);},
    /* a roundabout where roads meet near x,z (3+ arms, any road type): sized from the widest road so the ring is one road wide and
       the white kerbs follow it (Paul, 14 Nov 2026) */roundabout(x,z){FR.push([x,z]);},
    road(pts,op){op=op||{};const t=Object.assign({},TY[op.type||'street'],op);const r={pts,t,type:op.type||'street',cv:new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal'),bridge:null};roads.push(r);return roads.length-1;},
    /* ground that fits the roads: inside the road + 1.5 shoulder the ground sits just under the road; it blends back to the
       natural ground over 'blend' units. Junction pads flatten a disc. Use it as the heightAt of terrain, plants, props, buildings. */
    /* the top of the road surface at x,z (highest road or junction pad under that point), or null off the roads: what wheels stand on */
    surfaceAt(x,z){if(!api.junctions)return null;let top=null;
      for(const r of roads){if(r.bridge||!r.prof)continue;const W=r.W/2+.15;if(x<r.bb[0]-W-2||x>r.bb[2]+W+2||z<r.bb[1]-W-2||z>r.bb[3]+W+2)continue;
        let bd=1e9,bi=0;for(let i=0;i<=r.n;i++){const p=r.pts[i],d=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z);if(d<bd){bd=d;bi=i;}}if(bd>(W+3)*(W+3))continue;
        const a=r.pts[Math.max(0,bi-1)],b=r.pts[Math.min(r.n,bi+1)],vx=b.x-a.x,vz=b.z-a.z,l2=vx*vx+vz*vz||1e-6;let t=((x-a.x)*vx+(z-a.z)*vz)/l2;t=Math.max(0,Math.min(1,t));
        if(Math.hypot(a.x+vx*t-x,a.z+vz*t-z)>W)continue;const ti=(Math.max(0,bi-1)+t*(Math.min(r.n,bi+1)-Math.max(0,bi-1)))/r.n;
        if(r.kept&&!r.kept.some(([k0,k1])=>ti>=k0-.01&&ti<=k1+.01))continue;const y=r.prof0(r,ti)+.03;if(top===null||y>top)top=y;}
      for(const j of api.junctions){if(j.y==null)continue;if(Math.hypot(j.c.x-x,j.c.z-z)<j.R+.1&&(top===null||j.y>top))top=j.y;}return top;},
    groundAt(x,z,g0,blend){if(!api.junctions)return g0;blend=blend||5;let best=0,tgt=g0,dmin=1e9;
      for(const r of roads){if(r.bridge||!r.prof)continue;const W=r.W/2+1.5,ex=W+blend,ex2=ex+10;if(x<r.bb[0]-ex2||x>r.bb[2]+ex2||z<r.bb[1]-ex2||z>r.bb[3]+ex2)continue;
        let bd=1e9,bi=0;for(let i=0;i<=r.n;i++){const p=r.pts[i],d=(p.x-x)*(p.x-x)+(p.z-z)*(p.z-z);if(d<bd){bd=d;bi=i;}}
        const a=r.pts[Math.max(0,bi-1)],b=r.pts[Math.min(r.n,bi+1)],vx=b.x-a.x,vz=b.z-a.z,l2=vx*vx+vz*vz||1e-6;let t=((x-a.x)*vx+(z-a.z)*vz)/l2;t=Math.max(0,Math.min(1,t));
        const d=Math.hypot(a.x+vx*t-x,a.z+vz*t-z),ti=(Math.max(0,bi-1)+t*(Math.min(r.n,bi+1)-Math.max(0,bi-1)))/r.n;dmin=Math.min(dmin,d-W-blend);if(d>ex)continue;
        const w=d<W?1:.5+.5*Math.cos(Math.PI*(d-W)/blend),rt=r.prof0(r,ti)-.03;if(w>best+1e-6||(w>=best-1e-6&&rt<tgt)){best=w;tgt=rt;}}
      /* junction disc: never lifts the ground above a road arm that passes through it (that buried the downhill arms) */
      for(const j of api.junctions){if(j.y==null)continue;const d=Math.hypot(j.c.x-x,j.c.z-z),W=j.R+1.5;if(d>W+blend)continue;const w=d<W?1:.5+.5*Math.cos(Math.PI*(d-W)/blend),jt=j.y-.065;
        if(best>.5){if(jt<tgt)tgt=jt;best=Math.max(best,w);}else if(w>best){best=w;tgt=jt;}}
      /* step 6: next to the road corridor, iron out small bumps (local average) so the land rolls in broad, gentle hills */
      if(dmin<10&&best<1){const k=3,gl=(g0+H(x+k,z)+H(x-k,z)+H(x,z+k)+H(x,z-k)+H(x+2*k,z)+H(x-2*k,z)+H(x,z+2*k)+H(x,z-2*k))/9,w2=dmin<=0?1:.5+.5*Math.cos(Math.PI*Math.min(1,dmin/10));g0=g0+(gl-g0)*w2;}
      return g0+(tgt-g0)*best;},
    bridge(pts,op){const id=api.road(pts,op);roads[id].bridge=Object.assign({height:4},op);return id;},
    build(){/* junctions: crossings, T-junctions (a road that ends at the side of another) and corners all join.
         Each junction is one pad that follows the ground; road ends tuck under it; kerbs and footpaths run round it
         as a ring with gaps for each arm, so road, kerb and footpath are one piece. Four or more arms with an arterial: roundabout. */
      roads.forEach(r=>{r.W=r.t.lanes*r.t.lw;});
      const J=[],N=120;/* samples and boxes once per road (same results; a whole-map network of 600+ roads went from a minute to under a second) */
      roads.forEach(r=>{const S=[];let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;for(let k=0;k<=N;k++){const p=r.cv.getPointAt(k/N);S.push(p);x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);}r.S=S;r.sb=[x0,z0,x1,z1];});
      roads.forEach((a,ia)=>roads.forEach((b,ib)=>{if(ib<=ia)return;{const m=1.2+a.W/2+b.W/2+.8;if(a.sb[0]>b.sb[2]+m||b.sb[0]>a.sb[2]+m||a.sb[1]>b.sb[3]+m||b.sb[1]>a.sb[3]+m)return;}let best=1e9,ta=0,tb=0;const B=b.S;
        for(let i=0;i<=N;i++){const p=a.S[i];for(let k=0;k<=N;k++){const d=p.distanceToSquared(B[k]);if(d<best){best=d;ta=i/N;tb=k/N;}}}
        const endA=ta<.02||ta>.98,endB=tb<.02||tb>.98,allow=1.2+(endA?b.W/2+.4:0)+(endB?a.W/2+.4:0);
        if(Math.sqrt(best)>allow)return;const lift=r=>r.bridge&&(t=>Math.min(t,1-t)*r.cv.getLength()>8);if((a.bridge&&lift(a)(ta))||(b.bridge&&lift(b)(tb)))return;
        const pa=a.cv.getPointAt(ta),pb=b.cv.getPointAt(tb);const c=endA&&!endB?pb.clone():endB&&!endA?pa.clone():pa.clone().add(pb).multiplyScalar(.5);
        const near=J.find(j=>j.c.distanceTo(c)<Math.max(3,(a.W+b.W)/4));
        if(near){[[ia,ta],[ib,tb]].forEach(e=>{if(!near.roads.some(q=>q[0]===e[0]))near.roads.push(e);});}else J.push({c,roads:[[ia,ta],[ib,tb]]});}));
      CU.forEach(([x,z])=>{let best=null,bd=8;roads.forEach((r,k)=>{if(r.bridge)return;[0,1].forEach(t=>{const p=r.cv.getPointAt(t),d=Math.hypot(p.x-x,p.z-z);if(d<bd){bd=d;best={k,t,p};}});});if(!best)return;
        const r=roads[best.k],tg=r.cv.getTangentAt(best.t),s0=best.t?1:-1,ir=Math.max(.9,r.W*.35),R=ir+r.W;const c=new THREE.Vector3(best.p.x+tg.x*s0*R*.75,0,best.p.z+tg.z*s0*R*.75);J.push({c,roads:[[best.k,best.t]],cul:{ir,R}});});
      J.forEach(j=>{j.arms=j.roads.reduce((n,[ri,t])=>n+(t<.02||t>.98?1:2),0);j.W=Math.max(...j.roads.map(([k])=>roads[k].W));
        j.round=o.roundabouts!==false&&j.arms>=4&&j.W>=5&&j.roads.some(([k])=>roads[k].type==='arterial');j.R=j.round?j.W/2+2.8:j.W/2+1.6;j.exits=[];
        if(j.cul){j.round=true;j.forced=true;j.ir=j.cul.ir;j.R=j.cul.R;}
        if(j.arms>=3&&FR.some(p=>Math.hypot(p[0]-j.c.x,p[1]-j.c.z)<Math.max(6,j.W*1.5))){j.round=true;j.forced=true;j.ir=Math.max(1.2,j.W*.6);j.R=j.ir+j.W;}});
      /* smooth height profile per road: sample the ground every 2 units, average over ~20 units, limit the grade (6%),
         then pull each road to its junction height so pads are level with every arm. Cars and the ribbons follow this,
         not the raw ground, so driving is smooth; groundAt() lets the terrain fit itself to the roads. */
      const G6=(o.maxGrade||.06),SM=o.smooth!==false;
      roads.forEach(r=>{const L=r.cv.getLength(),n=Math.max(2,Math.ceil(L/2)),h=[],pts=[];for(let i=0;i<=n;i++){const p=r.cv.getPointAt(i/n);pts.push(p);h.push(H(p.x,p.z));}
        if(SM){const box=(a,R)=>a.map((_,i)=>{let s=0,c=0;for(let k=Math.max(0,i-R);k<=Math.min(a.length-1,i+R);k++){s+=a[k];c++;}return s/c;});const sR=r.t.smoothR!=null?r.t.smoothR:5;/* per road: smoothR (box radius in 2-unit steps) and maxGrade, e.g. a short road bridge over a railway */let g=box(box(h,sR),sR);const st=(r.t.maxGrade||G6)*L/n;
          for(let i=1;i<g.length;i++)g[i]=Math.max(g[i-1]-st,Math.min(g[i-1]+st,g[i]));for(let i=g.length-2;i>=0;i--)g[i]=Math.max(g[i+1]-st,Math.min(g[i+1]+st,g[i]));r.prof=box(g,2);}else r.prof=h;
        r.pts=pts;r.n=n;let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);});r.bb=[x0,z0,x1,z1];});
      const profAt=(r,t)=>{const f=Math.max(0,Math.min(1,t))*r.n,i=Math.min(r.n-1,Math.floor(f)),u=f-i;return r.prof[i]*(1-u)+r.prof[i+1]*u;};api._J=J;api._prof=profAt;
      /* level every junction with all its arms, all at once (doing it one junction at a time left steps where two junctions sit close on one road):
         1 each pad takes the mean height of its arms, 2 neighbouring pads on one road are relaxed so the road between them stays under the grade cap,
         3 each road is pinned flat across every pad it meets and runs straight between pads closer than two blend lengths, else eases back over 12 units */
      if(SM){const BL=12;J.forEach(j=>{j.y=j.roads.reduce((s,[k,tt])=>s+profAt(roads[k],tt),0)/j.roads.length;});
        const pins=roads.map(()=>[]);J.forEach(j=>j.roads.forEach(([k,tt])=>pins[k].push({j,tt})));pins.forEach((P,k)=>P.sort((a,b)=>a.tt-b.tt));
        for(let it=0;it<8;it++)pins.forEach((P,k)=>{const L=roads[k].cv.getLength(),g=(roads[k].t.maxGrade||G6)*1.0;for(let i=1;i<P.length;i++){const a=P[i-1].j,b=P[i].j;if(a===b)continue;const gap=Math.max(.5,(P[i].tt-P[i-1].tt)*L-a.R-b.R),lim=g*gap+.02,d=b.y-a.y;if(Math.abs(d)>lim){const m=(Math.abs(d)-lim)/2*Math.sign(d);a.y+=m;b.y-=m;}}});
        roads.forEach((r,k)=>{const P=pins[k];if(!P.length)return;const L=r.cv.getLength(),o=r.prof.slice(),Z=P.map(p=>({a:p.tt-p.j.R/L,b:p.tt+p.j.R/L,y:p.j.y})).sort((p,q)=>p.a-q.a);
          r.prof=o.map((v,i)=>{const t=i/r.n;for(const z of Z)if(t>=z.a&&t<=z.b)return z.y;let pv=null,nx=null;for(const z of Z){if(z.b<t)pv=z;if(z.a>t&&!nx)nx=z;}
            if(pv&&nx&&(nx.a-pv.b)*L<2*BL){const u=(t-pv.b)/(nx.a-pv.b);return pv.y+(nx.y-pv.y)*u;}
            let y=v;if(pv){const d=(t-pv.b)*L;if(d<BL){const w=.5+.5*Math.cos(Math.PI*d/BL);y=v+(pv.y-v)*w;}}
            if(nx){const d=(nx.a-t)*L;if(d<BL){const w=.5+.5*Math.cos(Math.PI*d/BL);y=y+(nx.y-y)*w;}}return y;});});}
      roads.forEach(r=>{r.prof0=profAt;});
      /* walk along a road from its junction point until it leaves a circle of radius rad */
      const leave=(r,t0,dir,c,rad)=>{const L=r.cv.getLength(),dt=.2/L;let t=t0;for(let n=0;n<4000;n++){const p=r.cv.getPointAt(Math.min(1,Math.max(0,t)));if(Math.hypot(p.x-c.x,p.z-c.z)>=rad)return t;t+=dir*dt;if(t<=0)return 0;if(t>=1)return 1;}return t;};
      /* T-junctions and plain crossroads (not roundabouts): the widest road that runs through stays whole; every other arm stops at
         its edge, and each corner gets a rounded asphalt fillet with a kerb and footpath that bend round it into the main footpath.
         Junctions where every road ends (corners) keep the round pad. */
      const TA=roads.map(()=>[]),TK=roads.map(()=>[]);
      const X2=(ax,az,bx,bz)=>ax*bz-az*bx;
      const meet=(px,pz,dx,dz,qx,qz,ex,ez)=>{const d=X2(dx,dz,ex,ez);if(Math.abs(d)<.08)return null;const u=X2(qx-px,qz-pz,ex,ez)/d;return{x:px+dx*u,z:pz+dz*u};};
      J.forEach(j=>{if(j.round)return;const thr=j.roads.filter(([k,tt])=>tt>.02&&tt<.98&&!roads[k].bridge);if(!thr.length)return;
        const [mk,mt]=thr.sort((a,b)=>roads[b[0]].W-roads[a[0]].W)[0],M0=roads[mk],Lm=M0.cv.getLength();const c=M0.cv.getPointAt(mt),tg=M0.cv.getTangentAt(mt);const m={x:tg.x,z:tg.z},nm={x:-tg.z,z:tg.x},Wm=M0.W;
        const tee={main:mk,arms:[],corners:[]};j.tee=tee;j.c=c.clone();
        j.roads.forEach(([k,tt])=>{if(k===mk)return;const r=roads[k],L=r.cv.getLength(),dirs=tt<.02?[1]:tt>.98?[-1]:[-1,1];
          dirs.forEach(dir=>{const q=r.cv.getPointAt(Math.max(0,Math.min(1,tt+dir*Math.min(.5,6/L))));let ax=q.x-c.x,az=q.z-c.z;const al=Math.hypot(ax,az)||1;ax/=al;az/=al;
            const na={x:-az,z:ax},s=Math.sign(ax*nm.x+az*nm.z)||1,Wa=r.W,rc=Math.max(1.3,Math.max(r.t.foot||0,M0.t.foot||0)+.7);let dK=0;const kT=[],mouth=[];
            [-1,1].forEach(e=>{const A0x=c.x+na.x*e*Wa/2,A0z=c.z+na.z*e*Wa/2,B0x=c.x+nm.x*s*Wm/2,B0z=c.z+nm.z*s*Wm/2;const P=meet(A0x,A0z,ax,az,B0x,B0z,m.x,m.z);
              const O=meet(c.x+na.x*e*(Wa/2+rc),c.z+na.z*e*(Wa/2+rc),ax,az,c.x+nm.x*s*(Wm/2+rc),c.z+nm.z*s*(Wm/2+rc),m.x,m.z);if(!P||!O)return;
              const T1={x:O.x-na.x*e*rc,z:O.z-na.z*e*rc},T2={x:O.x-nm.x*s*rc,z:O.z-nm.z*s*rc};dK=Math.max(dK,(T1.x-c.x)*ax+(T1.z-c.z)*az);kT.push((T2.x-c.x)*m.x+(T2.z-c.z)*m.z);
              mouth.push([P,T1]);tee.corners.push({P,O,T1,T2,rc,kerb:Math.max(r.t.kerb||0,M0.t.kerb||0),foot:Math.max(r.t.foot||0,M0.t.foot||0)});});
            const dA=Math.max(.3,(Wm/2-.06)/Math.max(.35,Math.abs(ax*nm.x+az*nm.z)));const ta=tt+dir*dA/L,tk=tt+dir*Math.max(dK,dA)/L;
            TA[k].push(dir>0?[tt-(tt<.02?1:0),ta]:[ta,tt+(tt>.98?1:0)]);TK[k].push(dir>0?[tt-(tt<.02?1:0),tk,0]:[tk,tt+(tt>.98?1:0),0]);
            j.exits.push({k,t:Math.max(0,Math.min(1,tk)),dir});
            if(mouth.length===2){const[a1,b1]=mouth[0],[a2,b2]=mouth[1],ex=.6;/* the arm mouth from the main edge to where the kerbs start, a little past both */tee.mouths=(tee.mouths||[]).concat([[{x:a1.x-ax*.3,z:a1.z-az*.3},{x:b1.x+ax*ex,z:b1.z+az*ex},{x:b2.x+ax*ex,z:b2.z+az*ex},{x:a2.x-ax*.3,z:a2.z-az*.3}]]);}
            if(kT.length===2){const lo=Math.min(...kT),hi=Math.max(...kT);TK[mk].push([mt+lo/Lm,mt+hi/Lm,s]);}});});});
      roads.forEach((r,ri)=>{const t=r.t,W=r.W,L=r.cv.getLength();const cutA=TA[ri].slice(),cutK=TK[ri].slice();
        J.forEach(j=>j.roads.forEach(([k,tt])=>{if(k!==ri||j.tee)return;
          /* the arm's edge meets the pad circle where the centreline is sqrt(R^2-(W/2)^2) from the centre: asphalt starts .5 inside that
             (fully under the pad, no grass gap at the corners), kerbs and footpaths start exactly there so they meet the kerb ring */
          const rin=Math.sqrt(Math.max(.25,j.R*j.R-(W/2)*(W/2)));const lo=leave(r,tt,-1,j.c,Math.max(.3,rin-.5)),hi=leave(r,tt,1,j.c,Math.max(.3,rin-.5));cutA.push([lo,hi]);cutK.push([leave(r,tt,-1,j.c,rin),leave(r,tt,1,j.c,rin)]);
          if(lo>0)j.exits.push({k,t:leave(r,tt,-1,j.c,j.R),dir:-1});if(hi<1)j.exits.push({k,t:leave(r,tt,1,j.c,j.R),dir:1});}));
        const brH=r.bridge?r.bridge.height:0;const yfn=(p,tt)=>{const g0=profAt(r,tt);if(!brH)return g0;const ramp=Math.min(1,Math.min(tt,1-tt)*L/12);return Math.max(g0,g0+brH*Math.sin(ramp*Math.PI/2));};
        const keep=cuts=>{const out=[];let s0=0;/* cuts outside 0..1 or NaN (a road that hairpins through its own junction) are clamped/dropped, never drawn past the curve's ends */cuts.filter(c=>isFinite(c[0])&&isFinite(c[1])).map(([a,b])=>[Math.max(0,Math.min(1,a)),Math.max(0,Math.min(1,b))]).sort((a,b)=>a[0]-b[0]).forEach(([a,b])=>{if(a>s0)out.push([s0,a]);s0=Math.max(s0,b);});if(s0<1)out.push([s0,1]);return out.filter(([a,b])=>b-a>.002&&a>=0&&b<=1);};
        r.kept=keep(cutA);r.kept.forEach(([a,b])=>{ribbon(r.cv,a,b,-W/2,W/2,.03,yfn,8,mat(r.type,r.t.color!==(TY[r.type]||{}).color?r.t.color:''),[0,1]);if(t.shoulder)[-1,1].forEach(sd=>ribbon(r.cv,a,b,sd*W/2,sd*(W/2+(t.shoulderW||1)),.02,yfn,2,plain(t.shoulder),[0,1]));if(t.median)ribbon(r.cv,a,b,-.4,.4,.08,yfn,2,plain('#6a8a50'),[0,1]);
          if(brH){[-1,1].forEach(sd=>wall(r.cv,a,b,sd*(W/2+.2),.9,.03,yfn,'#d8d4cc'));const Lb=r.cv.getLength();for(let s=.1;s<.9;s+=10/Lb){const p=r.cv.getPointAt(s),y=yfn(p,s);if(y-H(p.x,p.z)<1)continue;const pier=new THREE.Mesh(new THREE.BoxGeometry(1,y,W*.8),plain('#bcb6aa'));pier.position.set(p.x,y/2,p.z);const tg=r.cv.getTangentAt(s);pier.rotation.y=-Math.atan2(tg.z,tg.x);pier.castShadow=true;group.add(pier);}}});
        if(t.kerb)[-1,1].forEach(sd=>keep(cutK.filter(q=>!q[2]||q[2]===sd)).forEach(([a,b])=>{wall(r.cv,a,b,sd*W/2,t.kerb,.0,yfn,'#c8c4ba');if(t.foot)ribbon(r.cv,a,b,sd*W/2,sd*(W/2+t.foot),t.kerb+.01,yfn,2,plain('#cfc9bc'),[0,1]);}));
        r.yfn=yfn;});
      /* ground-following strips round a junction: a flat ring (r0..r1) or a kerb face at r0, between two angles */
      const arc=(c,r0,r1,a0,a1,y0,y1,col,vertical)=>{const n=Math.max(2,Math.ceil((a1-a0)*r1/.4)),P=[],I=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,ca=Math.cos(a),sa=Math.sin(a);const x0=c.x+ca*r0,z0=c.z+sa*r0,x1=c.x+ca*r1,z1=c.z+sa*r1;
          if(vertical){const y=SM&&c.__y!=null?c.__y:H(x0,z0);P.push(x0,y+y0,z0,x0,y+y1,z0);}else P.push(x0,(SM&&c.__y!=null?c.__y:H(x0,z0))+y0,z0,x1,(SM&&c.__y!=null?c.__y:H(x1,z1))+y0,z1);}
        for(let i=0;i<n;i++){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,plain(col));m.material.side=THREE.DoubleSide;m.receiveShadow=true;if(vertical)m.castShadow=true;group.add(m);return m;};
      const padMat=new THREE.MeshLambertMaterial({color:lin('#55585c'),polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
      /* the pad takes the colour of the junction's widest road, so an island-road junction is not darker than its roads (Paul, 14 Nov 2026) */const PMS={},pm=j=>{let best=null;j.roads.forEach(([k])=>{const r=roads[k];if(!best||r.W>best.W)best=r;});const c=(best&&best.t.color)||'#55585c';return PMS[c]||(PMS[c]=new THREE.MeshLambertMaterial({color:lin(c),polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));};
      J.forEach(j=>{if(!j.tee)return;const y=(SM?j.y:H(j.c.x,j.c.z));j.y=y+.035;
        (j.tee.mouths||[]).forEach(Q=>{const P=[],yy=SM?y:H(j.c.x,j.c.z);Q.forEach(q=>P.push(q.x,yy+.031,q.z));const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();const mm=new THREE.Mesh(g,pm(j));mm.material.side=THREE.DoubleSide;mm.receiveShadow=true;group.add(mm);});
        j.tee.corners.forEach(C=>{const O=C.O,yy=SM?y:H(C.P.x,C.P.z);let a1=Math.atan2(C.T1.z-O.z,C.T1.x-O.x),a2=Math.atan2(C.T2.z-O.z,C.T2.x-O.x),d=a2-a1;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
          /* asphalt fillet: fan from the corner point P over the arc */const n=10,P=[C.P.x,yy+.032,C.P.z],I=[];for(let i=0;i<=n;i++){const a=a1+d*i/n;P.push(O.x+Math.cos(a)*C.rc,yy+.032,O.z+Math.sin(a)*C.rc);if(i)I.push(0,i,i+1);}
          const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const fm=new THREE.Mesh(g,pm(j));fm.material.side=THREE.DoubleSide;fm.receiveShadow=true;group.add(fm);
          const a0=d<0?a1+d:a1,a3=d<0?a1:a1+d,oc={x:O.x,z:O.z,__y:SM?yy:null};
          if(C.kerb){arc(oc,C.rc,C.rc,a0,a3,0,C.kerb,'#c8c4ba',true);if(C.foot)arc(oc,Math.max(.05,C.rc-C.foot),C.rc,a0,a3,C.kerb+.01,0,'#cfc9bc',false);}});
        j.exits.forEach(e=>{const r=roads[e.k];if(r.type!=='street'&&r.type!=='arterial')return;const L=r.cv.getLength();const t2=e.t+e.dir*1.2/L;if(t2<0||t2>1)return;const p=r.cv.getPointAt(t2),tg=r.cv.getTangentAt(t2),nx=-tg.z,nz=tg.x;
          for(let s=-r.W/2+.3;s<r.W/2-.2;s+=.6){const st=new THREE.Mesh(new THREE.PlaneGeometry(.35,1.4),new THREE.MeshLambertMaterial({color:0xf2efe6,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));st.rotation.x=-Math.PI/2;st.rotation.z=-Math.atan2(tg.z,tg.x)+Math.PI/2;st.position.set(p.x+nx*s,r.yfn(p,t2)+.05,p.z+nz*s);group.add(st);}});});
      J.forEach(j=>{if(j.tee)return;const c=j.c,R=j.R;if(SM)c.__y=j.y;
        /* the pad: a disc whose every vertex sits on the ground, so it meets the road ends on slopes too */
        const pg=new THREE.CircleGeometry(R,Math.max(28,Math.ceil(R*8)),0,Math.PI*2).rotateX(-Math.PI/2);const pp=pg.attributes.position;for(let i=0;i<pp.count;i++)pp.setY(i,(SM?j.y:H(c.x+pp.getX(i),c.z+pp.getZ(i)))+.035);pg.computeVertexNormals();
        const pad=new THREE.Mesh(pg,pm(j));pad.position.set(c.x,0,c.z);pad.receiveShadow=true;group.add(pad);if(!SM)j.y=H(c.x,c.z);const jy=j.y;j.y=jy+.035;
        /* arm gaps (angles where asphalt enters) */
        const spans=j.exits.map(e=>{const r=roads[e.k],p=r.cv.getPointAt(e.t),a=Math.atan2(p.z-c.z,p.x-c.x),h=Math.asin(Math.min(.99,(r.W/2)/R));return[a-h,a+h,r];});
        let kerb=Math.max(0,...j.roads.map(([k])=>roads[k].t.kerb||0)),foot=Math.max(0,...j.roads.map(([k])=>roads[k].t.foot||0)),fc='#cfc9bc';
        /* roads without a kerb (island roads, country lanes) still give their pad a low kerb and a white footpath ring in their shoulder width, so a pad never ends in bare grass (Paul, 14 Nov 2026) */
        if(!foot){const sh=j.roads.map(([k])=>roads[k].t).filter(t=>t.shoulder||t.type!=='bikepath');kerb=Math.max(kerb,.08);foot=Math.max(1,...sh.map(t=>(t.shoulderW||1)*1.2));fc='#ece6d6';}if(j.cul){foot=Math.min(foot,.35);fc='#ffffff';}/* a turning circle: just a white kerb strip, as wide as the road's edge */
        if(kerb&&spans.length){spans.sort((a,b)=>a[0]-b[0]);for(let i=0;i<spans.length;i++){let a0=spans[i][1],a1=spans[(i+1)%spans.length][0];if(i===spans.length-1)a1+=Math.PI*2;if(a1-a0<.02)continue;
          arc(c,R,R,a0,a1,0,kerb,j.forced?'#ffffff':'#e8e4dc',true);if(foot)arc(c,R,R+foot,a0,a1,kerb+.01,0,fc,false);}}
        if(j.round){const ir=j.ir||j.W*.3;const ig=new THREE.CylinderGeometry(ir,ir+.1,.2,32);const isl=new THREE.Mesh(ig,plain('#6a8a50'));isl.position.set(c.x,j.y+.1,c.z);isl.receiveShadow=true;group.add(isl);
          /* flower bed on the island (Paul, 13 Dec 2026: 'เขียวๆตรงกลาง roundabout ใส่ flowerplot ลงไป', from his photo of a planted roundabout):
             a terracotta paver band inside the kerb, dark mulch, a ring of mixed flowers, low shrubs and a small feature tree in the middle.
             Look Lab: on with create option flowerIslands:true, window.ROAD_FLOWERS=true or ?flowerbed / #flowerbed; off (plain lawn) otherwise. */
          if(o.flowerIslands===true||(o.flowerIslands!==false&&typeof window!=='undefined'&&(window.ROAD_FLOWERS===true||/[?&#]flowerbed\b/.test(location.search+location.hash))))try{isl.material=plain('#9a4a2c');/* red earth (Paul, 13 Dec 2026: 'ลองปรับให้เป็นดินแดงๆ') */const top=j.y+.2,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(Math.abs(Math.round(c.x*73+c.z*131))+7);
            const band=new THREE.Mesh(new THREE.RingGeometry(ir*.8,ir+.02,40),plain('#d98a5a'));band.rotation.x=-Math.PI/2;band.position.set(c.x,top+.006,c.z);band.receiveShadow=true;group.add(band);
            {const nC=Math.round(ir*ir*40)+20,cl=new THREE.InstancedMesh(new THREE.CircleGeometry(.05,5),new THREE.MeshLambertMaterial({color:0xffffff}),nC),q2=new THREE.Object3D(),CL=['#7e3a22','#b2583a','#8c4428','#c06a46'];
              for(let i=0;i<nC;i++){const a2=rnd()*Math.PI*2,rr=ir*.78*Math.sqrt(rnd());q2.position.set(c.x+Math.cos(a2)*rr,top+.004,c.z+Math.sin(a2)*rr);q2.rotation.set(-Math.PI/2,0,rnd()*6);const sc=.6+rnd()*1.4;q2.scale.set(sc,sc,sc);q2.updateMatrix();cl.setMatrixAt(i,q2.matrix);cl.setColorAt(i,plain(CL[i%4]).color);}
              cl.instanceMatrix.needsUpdate=true;if(cl.instanceColor)cl.instanceColor.needsUpdate=true;cl.receiveShadow=true;group.add(cl);}
            const FC=['#e8344e','#f06aa0','#c42a3a','#9a5ad0','#f6f2ee','#f08a3a','#d84a8a','#7a58c8'],nF=Math.max(60,Math.min(420,Math.round(ir*ir*70)));
            const fl=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1,0),new THREE.MeshLambertMaterial({color:0xffffff}),nF),q=new THREE.Object3D();
            for(let i=0;i<nF;i++){const a2=rnd()*Math.PI*2,rr=ir*(.3+.48*Math.sqrt(rnd()));q.position.set(c.x+Math.cos(a2)*rr,top+.09+rnd()*.08,c.z+Math.sin(a2)*rr);const sc=.8+rnd()*.7;q.scale.set(sc,sc*.8,sc);q.updateMatrix();fl.setMatrixAt(i,q.matrix);fl.setColorAt(i,plain(FC[Math.floor(rnd()*FC.length)]).color);}
            fl.instanceMatrix.needsUpdate=true;if(fl.instanceColor)fl.instanceColor.needsUpdate=true;group.add(fl);
            const nL=Math.round(nF*.45),lf=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.12,0),plain('#3f7a3a'),nL);
            for(let i=0;i<nL;i++){const a2=rnd()*Math.PI*2,rr=ir*(.34+.44*Math.sqrt(rnd()));q.position.set(c.x+Math.cos(a2)*rr,top+.03,c.z+Math.sin(a2)*rr);q.scale.set(1.2,.55,1.2);q.updateMatrix();lf.setMatrixAt(i,q.matrix);}
            lf.instanceMatrix.needsUpdate=true;group.add(lf);
            const SC=['#2f6a34','#3a7a3a','#7a2a34','#4a8a3a'],nS=Math.max(3,Math.round(ir*3.2));
            for(let i=0;i<nS;i++){const a2=i/nS*Math.PI*2+rnd()*.4,rr=ir*(.2+rnd()*.1),sh=new THREE.Mesh(new THREE.IcosahedronGeometry(ir*.11+.08,1),plain(SC[i%SC.length]));sh.position.set(c.x+Math.cos(a2)*rr,top+ir*.06+.04,c.z+Math.sin(a2)*rr);sh.scale.y=.7;sh.castShadow=true;group.add(sh);}
            if(ir>=.6){const th=Math.min(2.4,ir*1.1+.5),tr=new THREE.Mesh(new THREE.CylinderGeometry(.05,.08,th,6),plain('#5a4232'));tr.position.set(c.x,top+th/2,c.z);tr.castShadow=true;group.add(tr);
              const CC=['#c9c84a','#a8b83a','#e0a040'];for(let k=0;k<4;k++){const cr=Math.min(1.3,Math.max(.45,ir*.42))*(1-k*.12),cn=new THREE.Mesh(new THREE.IcosahedronGeometry(cr,1),plain(CC[k%3]));cn.position.set(c.x+(rnd()-.5)*cr*.6,top+th+cr*.2+k*cr*.32,c.z+(rnd()-.5)*cr*.6);cn.scale.y=.55;cn.castShadow=true;group.add(cn);}}
          }catch(e){console.warn('road flower island',e);}
          arc(c,ir+.1,ir+.1,0,Math.PI*2,0,.2,j.forced?'#ffffff':'#e8e4dc',true);
          /* painted circulating lane line and give-way lines at each entry */
          const dash=new THREE.MeshLambertMaterial({color:0xf2efe6,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5});const mr=(ir+R)/2;for(let a=0;a<Math.PI*2;a+=.35){const d=new THREE.Mesh(new THREE.PlaneGeometry(.7,.12),dash);d.rotation.order='YXZ';d.rotation.set(-Math.PI/2,-a-Math.PI/2,0);const x=c.x+Math.cos(a)*mr,z=c.z+Math.sin(a)*mr;d.position.set(x,H(x,z)+.05,z);group.add(d);}
          spans.forEach(([a0,a1])=>{const am=(a0+a1)/2,x=c.x+Math.cos(am)*(R-.35),z=c.z+Math.sin(am)*(R-.35),w=(a1-a0)*R*.5;for(let s=-w/2;s<w/2;s+=.5){const px=x-Math.sin(am)*(s+.12),pz=z+Math.cos(am)*(s+.12);const d=new THREE.Mesh(new THREE.PlaneGeometry(.3,.15),dash);d.rotation.order='YXZ';d.rotation.set(-Math.PI/2,-am,0);d.position.set(px,H(px,pz)+.05,pz);group.add(d);}});}
        /* zebra crossings just outside the pad on streets */
        j.exits.forEach(e=>{const r=roads[e.k];if(r.type!=='street'&&r.type!=='arterial')return;const L=r.cv.getLength();const t2=e.t+e.dir*1.4/L;if(t2<0||t2>1)return;const p=r.cv.getPointAt(t2),tg=r.cv.getTangentAt(t2),nx=-tg.z,nz=tg.x;
          for(let s=-r.W/2+.3;s<r.W/2-.2;s+=.6){const st=new THREE.Mesh(new THREE.PlaneGeometry(.35,1.4),new THREE.MeshLambertMaterial({color:0xf2efe6,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));st.rotation.x=-Math.PI/2;st.rotation.z=-Math.atan2(tg.z,tg.x)+Math.PI/2;st.position.set(p.x+nx*s,r.yfn(p,t2)+.05,p.z+nz*s);group.add(st);}});});
      api.junctions=J;decor(J);return J;},
    cars(n){const cols=['#c8344a','#f4f2ec','#2f6a74','#e8b860','#3e7d5c','#1d3a6e','#9aa0a6','#2a2a30'];for(let i=0;i<n;i++){const r=roads[i%roads.length];if(!r||r.bridge&&r.bridge.noCars)continue;const C=new THREE.Group(),c=cols[i%cols.length];
        const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,.55,1),plain(c));b.position.y=.45;b.castShadow=true;C.add(b);const top=new THREE.Mesh(new THREE.BoxGeometry(1.2,.45,.9),plain('#2b3a4c'));top.position.set(-.15,.92,0);C.add(top);
        [[.7,.45],[.7,-.45],[-.7,.45],[-.7,-.45]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.16,10),plain('#1d1d22'));w.rotation.x=Math.PI/2;w.position.set(x,.22,z);C.add(w);});group.add(C);
        const cc={C,r,t:Math.random(),dir:i%2?1:-1,v:(r.type==='highway'?9:5)*(.8+Math.random()*.4)};cars.push(cc);if(api.junctions)addLamps(cc);}},
    get roads(){return roads;},/* for the Vehicle Engine: each road's curve (cv), type (t), height line (yfn) */
    setLayer(n,on){lg(n).visible=!!on;},layers:LAYERS,
    set night(v){night=v;},get night(){return night;},
    update(t,dt){const ph=Math.floor(t/6)%2,am=(t%6)>4.8;lights.forEach(L=>{const go=(ph===L.phase);L.bulbs[0].visible=!go;L.bulbs[1].visible=go&&am;L.bulbs[2].visible=go&&!am;});const hv=night>.3&&LY.headlights&&LY.headlights.visible;cars.forEach(c=>{if(c.lamps)c.lamps.visible=!!hv;});if(LY.catseyes)LY.catseyes.children.forEach(g=>g.material.color.setScalar(night>.3?1:.55));cars.forEach(c=>{const L=c.r.cv.getLength();c.t+=c.dir*c.v*dt/L;if(c.t>1||c.t<0){c.dir*=-1;c.t=Math.max(0,Math.min(1,c.t));}const p=c.r.cv.getPointAt(c.t),tg=c.r.cv.getTangentAt(c.t),nx=-tg.z,nz=tg.x,lane=(c.r.t.lw*(c.r.t.lanes/4+.5))*(c.dir>0?-1:1);/* drive on the left */
      c.C.position.set(p.x+nx*lane,c.r.yfn?c.r.yfn(p,c.t):0,p.z+nz*lane);c.C.rotation.y=-Math.atan2(tg.z,tg.x)+(c.dir<0?Math.PI:0);});},group};return api;}
g.RoadEngine={create,TYPES:Object.keys(TY)};})(typeof window!=='undefined'?window:this);
