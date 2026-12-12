// ---------- Brick Town (Paul, 12 Dec 2026: "เอา bricktown ขึ้นเกมจริง") ----------
// The outback mining town from the Brick Town Look Lab (artifact Pd1KDhT1aUJLJR1pd5BR6p, Paul's impression art) as its own map,
// like the Serpentine camp: zone 'brk', x 1911..2039. Red dirt, a terraced open pit with yellow haul trucks, the heritage main street
// (town hall with a clock tower, corner hotel, shops with tin verandahs), headframe, chimney, water tower, the brickworks with domed
// kilns (bricks for Rottnest), Brick Town Station and the short shuttle line north to Brick Outpost (the port, coming soon).
// No sea here, so no water engine: a light map. Mist walls close the edges like the camp.
// Train stations are their own module (Paul, 12 Dec 2026: another chat builds the train system): this map only gives its station
// entrance, registered as a stop 'brk' on the existing city train line (HUBS.train.stops), so stations everywhere list Brick Town and
// the station here lists the rest. Arriving builds the map first (tripEnsure).
var BRICK_LIVE=true;/* live: Paul, 12 Dec 2026 'เอา bricktown ขึ้นเกมจริง'; ?nobrick turns it off */
const BRICK={on:BRICK_LIVE&&!/[?&#]nobrick\b/.test(location.search+location.hash),lab:/[?&#]brick[12]?\b/.test(location.search+location.hash),v2:!/[?&#]brick1\b/.test(location.search+location.hash)/* the detailed town is live (Paul, 12 Dec 2026 'ขึ้นเกมได้'); ?brick1 = first version */,CX:1975,CZ:0};
if(BRICK.on&&typeof TRIPS!=='undefined'&&TRIP_ON)(()=>{try{
  const k='brk',CX=BRICK.CX,CZ=BRICK.CZ,T=TRIPS[k]={x1:CX-64,x2:CX+64,z1:-46,z2:46,tour:null,name:'Brick Town',title:'Brick Town',bg:'#c8784c'};
  const G=new THREE.Group();G.name='trip_'+k;G.visible=false;scene.add(G);T.G=G;
  const STX=CX-30,STZ=-23.4;/* in front of the station building */
  const K={id:k,x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2,walk:()=>false,h:()=>0,arrive:[STX,STZ+1.5],van:[STX,STZ],targets:null,tick:null,
    zone:{rects:[[T.x1,T.z1,T.x2,T.z2,T.bg]],labels:[[T.title,CX-26,CZ+2,1]]}};T.K=K;T.built=false;
  ZONE_DEF[k]={B:{x1:T.x1,x2:T.x2,z1:T.z1,z2:T.z2},title:T.title,eb:'Mining town · end of the line',bg:T.bg,rects:K.zone.rects,labels:K.zone.labels};SAFE_SPOTS[k]=[K.arrive];TOWN_NAME[k]=T.title;
  // the station entrance: one more stop on the city train line
  try{if(typeof HUBS!=='undefined'&&HUBS.train&&!HUBS.train.stops[k])HUBS.train.stops[k]={n:'Brick Town Station',x:STX,z:STZ};}catch(e){}
  TRIP_BUILD[k]=function(G,K){
    if(BRICK.v2&&typeof window.BRICK2_BUILD==='function'&&typeof MINEKIT_ENGINE!=='undefined'){try{window.BRICK2_BUILD(G,K,{CX,CZ,STX,STZ});BRICK.built=true;return;}catch(e){console.error('brick2',e);}}
    const V=(x,y,z)=>new THREE.Vector3(x,y,z);let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
    const R0=new THREE.Group();R0.name='brickTown';R0.position.set(CX,0,CZ);R0.__pxSkip=1;G.add(R0);G.__pxSkip=1;
    const gtex=(()=>{const d=new Uint8Array([120,120,120,255,195,195,195,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
    const MC={};const M=c=>MC[c]||(MC[c]=new THREE.MeshToonMaterial({color:c,gradientMap:gtex}));
    function add(g,col,x,y,z,o={}){const m=new THREE.Mesh(g,typeof col==='number'?M(col):col);m.position.set(x,y,z);if(o.ry)m.rotation.y=o.ry;if(o.rx)m.rotation.x=o.rx;if(o.rz)m.rotation.z=o.rz;
      m.castShadow=o.cast!==false;m.receiveShadow=true;(o.parent||R0).add(m);return m;}
    const box=(w,h,d,col,x,y,z,o)=>add(new THREE.BoxGeometry(w,h,d),col,x,y+h/2,z,o);
    const cyl=(r1,r2,h,col,x,y,z,o={})=>add(new THREE.CylinderGeometry(r1,r2,h,o.seg||14,1,!!o.open),col,x,y+h/2,z,o);
    const ball=(r,col,x,y,z,o)=>add(new THREE.SphereGeometry(r,12,10),col,x,y,z,o);
    // ---------- red-dirt ground with a pit cut out ----------
    const PIT={x:22,z:4,r:17};
    {const g=new THREE.PlaneGeometry(140,104,70,52);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=[];const c=new THREE.Color();
     for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const n=Math.sin(x*.07+z*.05)*.5+Math.sin(x*.19-z*.13)*.25;
       const d=Math.hypot(x-PIT.x,z-PIT.z);let y=n*.35;if(d<PIT.r+1.5)y=0;p.setY(i,y);
       const k=.5+n*.3+(rnd()-.5)*.12;c.setRGB(.74+k*.08,.46+k*.07,.3+k*.04);if(d<PIT.r+4)c.setRGB(.84,.62,.42);col.push(c.r,c.g,c.b);}
     g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
     // cut the pit out of the ground: drop every triangle whose centre lies inside the pit rim
     const ng=g.toNonIndexed(),P=ng.attributes.position,Cc=ng.attributes.color,np=[],nc=[];
     for(let t=0;t<P.count;t+=3){let cx=0,cz=0;for(let j=0;j<3;j++){cx+=P.getX(t+j);cz+=P.getZ(t+j);}if(Math.hypot(cx/3-PIT.x,cz/3-PIT.z)<PIT.r-.2)continue;
       for(let j=0;j<3;j++){np.push(P.getX(t+j),P.getY(t+j),P.getZ(t+j));nc.push(Cc.getX(t+j),Cc.getY(t+j),Cc.getZ(t+j));}}
     const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(np,3));gg.setAttribute('color',new THREE.Float32BufferAttribute(nc,3));gg.computeVertexNormals();
     add(gg,new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gtex}),0,0,0,{cast:false});}
    
    // ---------- open pit: stepped benches down to a grey floor ----------
    {const steps=7,dh=1.25;const bands=[0xd9a05e,0xc98a4e,0xe2b77a,0xb98d68,0xa8a39a,0x9b968e,0x8c8780];
     for(let i=0;i<steps;i++){const r=PIT.r-i*2.2,y=-i*dh;
       add(new THREE.CylinderGeometry(r,r-.5,dh,48,1,true),new THREE.MeshToonMaterial({color:bands[i],gradientMap:gtex,side:THREE.BackSide}),PIT.x,y-dh/2,PIT.z,{cast:false});
       const ring=add(new THREE.RingGeometry(r-2.2,r-.5,48),bands[Math.min(i+1,steps-1)],PIT.x,y-dh+.01,PIT.z,{cast:false,rx:-Math.PI/2});ring.material=M(bands[Math.min(i+1,steps-1)]);ring.material.side=THREE.DoubleSide;}
     const fl=add(new THREE.CircleGeometry(PIT.r-steps*2.2,40),0x7d7a76,PIT.x,-steps*dh+.02,PIT.z,{cast:false,rx:-Math.PI/2});}
    {const rim=add(new THREE.RingGeometry(PIT.r-.45,PIT.r+2.4,64),0xd8a06a,PIT.x,.03,PIT.z,{cast:false,rx:-Math.PI/2});rim.material=new THREE.MeshToonMaterial({color:0xd6a06c,gradientMap:gtex,side:THREE.DoubleSide});}
    // haul road spiralling down, and the yellow trucks on it
    const HAUL=(()=>{const pts=[];const n=140;for(let i=0;i<=n;i++){const t=i/n;const a=-.4+t*Math.PI*3.4;const r=PIT.r-1.2-t*13.4;const y=-t*8.6+.3;pts.push(V(PIT.x+Math.cos(a)*r,y,PIT.z+Math.sin(a)*r));}return new THREE.CatmullRomCurve3(pts);})();
    add(new THREE.TubeGeometry(HAUL,300,.32,4),0xc8a273,0,0,0,{cast:false});
    const trucks=[];for(let i=0;i<4;i++){const g=new THREE.Group();R0.add(g);box(1.3,.6,.8,0xf2c230,0,0,0,{parent:g});box(.5,.5,.75,0xe0ac1c,.55,.6,0,{parent:g});
      [-.4,.4].forEach(x=>[-1,1].forEach(s=>{add(new THREE.CylinderGeometry(.22,.22,.15,10),0x2b2b2b,x,.1,s*.42,{parent:g,rx:Math.PI/2});}));trucks.push({g,u:i/4,dir:i%2?1:-1});}
    // mullock heaps (flat-topped mesas) behind the pit
    [[46,-12,11,4.2],[58,8,9,3.4],[34,-24,8,3]].forEach(([x,z,r,h])=>{cyl(r*.72,r,h,0xc77a4e,x,0,z,{seg:28});cyl(r*.72,r*.72,.06,0xd08b5c,x,h,z,{seg:28,cast:false});});
    // processing plant: tanks, sheds, conveyor
    [[45,14],[47.6,14],[50.2,14],[52.8,14]].forEach(([x,z])=>{cyl(1.1,1.1,2.4,0xe8e4dc,x,0,z);cyl(1.15,1.15,.15,0xbdb7ae,x,2.4,z);});
    box(4,2.6,3,0xcfd3d6,42,0,18);box(4.2,.2,3.2,0x8a9298,42,2.6,18);cyl(.9,.6,3.6,0xb6bcc0,39.4,0,19,{});
    add(new THREE.BoxGeometry(9,.25,.6),0x6d747a,37,3,15.5,{ry:.35,rz:.3});
    // dust plumes
    const dust=[];for(let i=0;i<3;i++){const m=ball(1.6,new THREE.MeshToonMaterial({color:0xe9c9a2,transparent:true,opacity:.35,gradientMap:gtex}),0,0,0,{cast:false});dust.push({m,ph:i*2.1,x:[18,30,50][i],z:[0,-6,-14][i]});}
    
    // ---------- town: heritage main street ----------
    const ST={x:-22,z:6};// main street runs along x
    box(56,.05,4.4,0x8a8580,ST.x,0,ST.z,{cast:false});for(let i=0;i<14;i++)box(1.6,.02,.18,0xf2efe6,ST.x-26+i*4,.06,ST.z,{cast:false});
    box(4.4,.05,40,0x8a8580,-24,0,ST.z-12,{cast:false});
    function shop(x,z,w,d,h,wall,roof,side){const g=new THREE.Group();g.position.set(x,0,z);R0.add(g);
      box(w,h,d,wall,0,0,0,{parent:g});box(w+.2,.25,d+.2,roof,0,h,0,{parent:g});
      // parapet front and a verandah over the footpath
      box(w,.6,.15,wall,0,h,side*(d/2),{parent:g});box(w,.12,1.4,0xb9bec2,0,h*.55,side*(d/2+.7),{parent:g});
      [-w/2+.2,0,w/2-.2].forEach(px=>cyl(.06,.06,h*.55,0xf6f1e6,px,0,side*(d/2+1.35),{parent:g}));
      box(w*.7,h*.28,.05,0x3d6f8e,0,h*.12,side*(d/2+.03),{parent:g,cast:false});return g;}
    const walls=[0xe9c99a,0xd98f6a,0xf0dfc0,0xc96b4c,0xe6b98a,0xf3e6cf,0xd7a06f];
    for(let i=0;i<9;i++){const x=-44+i*4.4;if(i===4)continue;shop(x,ST.z-4.6,3.8,4,2.6+(i%3)*.5,walls[i%7],0x8f969b,1);}
    for(let i=0;i<9;i++){const x=-44+i*4.4;if(i===3||i===4)continue;shop(x,ST.z+4.6,3.8,4,2.4+(i%2)*.7,walls[(i+3)%7],[0xb34a32,0x8f969b][i%2],-1);}
    // town hall with a clock tower
    {const x=-26.4,z=ST.z-5.4;box(7,3.6,5,0xe8cf8e,x,0,z);box(7.3,.35,5.3,0xc9573c,x,3.6,z);box(2.2,4.2,2.2,0xedd69a,x,3.6,z+1.4);
     add(new THREE.CylinderGeometry(.75,.75,.1,24),0xffffff,x,6.2,z+2.52,{rx:Math.PI/2,cast:false});add(new THREE.ConeGeometry(1.5,1.6,4),0xc9573c,x,8.6,z+1.4,{ry:Math.PI/4});}
    // the hotel on the corner: two storeys, wrap-around balcony
    {const x=-30.8,z=ST.z+5.6;box(7,4.6,5,0xe3c08c,x,0,z);box(7.4,.3,5.4,0xc9573c,x,4.6,z);box(7.6,.12,1.3,0x8a4a2a,x,2.3,z-3.15);box(7.6,.14,1.3,0xb34a32,x,4.4,z-3.15);
     for(let k=0;k<6;k++)cyl(.06,.06,4.4,0xf6f1e6,x-3.6+k*1.44,0,z-3.75);box(7.6,.5,.06,0xf6f1e6,x,2.45,z-3.78,{cast:false});}
    // homes with tin roofs on the back streets
    for(let i=0;i<46;i++){const x=-50+rnd()*38,z=rnd()<.5?-12-rnd()*16:16+rnd()*14;if(Math.abs(x+24)<3.5)continue;
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=(rnd()<.5?0:Math.PI/2);R0.add(g);box(2.2,1.3,1.8,[0xf1e7d2,0xe3c9a6,0xd9b48c][i%3],0,0,0,{parent:g});
      add(new THREE.CylinderGeometry(.01,1.6,.8,4,1),[0xa7aeb3,0xb34a32,0x8f969b][i%3],0,1.7,0,{parent:g,ry:Math.PI/4}).scale.set(1,1,.8);}
    // mine headframe, chimney, water tower
    {const x=-40,z=-18,h=9;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>add(new THREE.BoxGeometry(.25,h,.25),0x4a3a30,x+a*1.2*.6,h/2,z+b*1.2*.6,{rz:-a*.06,rx:b*.06}));
     for(let k=1;k<5;k++)box(1.9-k*.15,.15,1.9-k*.15,0x4a3a30,x,k*2,z);add(new THREE.CylinderGeometry(.8,.8,.2,16),0x2f2f2f,x,h+.2,z,{rx:Math.PI/2});box(3.4,2.2,2.6,0xb85a3a,x+3.4,0,z);
     add(new THREE.BoxGeometry(.12,6,.12),0x4a3a30,x+2,4,z,{rz:.7});}
    cyl(.65,.95,11,0xa9492e,-12,0,-20);cyl(.75,.75,.3,0x7d3420,-12,11,-20);
    {const x=-6,z=-15;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>add(new THREE.BoxGeometry(.18,5,.18),0x6b5a4c,x+a*.9,2.5,z+b*.9));cyl(1.5,1.5,1.8,0x9fb0b6,x,5,z);add(new THREE.ConeGeometry(1.6,.7,16),0x87979d,x,7.15,z);}
    
    // ---------- brick works (the island's job in the game: bricks for Rottnest) ----------
    const BW={x:-6,z:26};
    box(16,.05,12,0xd99a66,BW.x,0,BW.z,{cast:false});
    add(new THREE.CylinderGeometry(4,2.4,1.2,24,1,true),new THREE.MeshToonMaterial({color:0xa9492e,gradientMap:gtex,side:THREE.DoubleSide}),BW.x-9,-.4,BW.z+6,{cast:false});
    const smoke=[];[[-3,0],[1,0],[5,0]].forEach(([dx,dz],i)=>{const x=BW.x+dx,z=BW.z+dz-2;const d=add(new THREE.SphereGeometry(1.6,16,10,0,Math.PI*2,0,Math.PI/2),0xb24a2c,x,0,z);
      box(.7,.8,.25,0x3a2a22,x,0,z+1.45);cyl(.22,.25,2.4,0x7c3a24,x,1.2,z);
      for(let k=0;k<3;k++){const m=ball(.5,new THREE.MeshToonMaterial({color:0xf2f2f2,transparent:true,opacity:.6,gradientMap:gtex}),x,0,z,{cast:false});smoke.push({m,x,z,ph:i+k/3});}});
    for(let i=0;i<10;i++){const x=BW.x-5+(i%5)*2.2,z=BW.z+3+Math.floor(i/5)*1.6;for(let h=0;h<4;h++)box(1.6,.28,1,h%2?0xc0432a:0xcf5333,x,h*.29,z);}
    box(4,2.2,3,0x9a7a58,BW.x+6.5,0,BW.z+3);box(4.3,.2,3.3,0x8f969b,BW.x+6.5,2.2,BW.z+3);
    // a flatbed loaded with bricks heading for the station
    const flat=new THREE.Group();R0.add(flat);box(2.4,.5,1,0x4d7b9a,0,0,0,{parent:flat});box(.8,.7,.95,0x3d6a88,1,.5,0,{parent:flat});for(let k=0;k<3;k++)box(.45,.3,.8,0xc9452b,-.2-k*.5,.5,0,{parent:flat});
    const LANE=new THREE.CatmullRomCurve3([V(BW.x+3,.1,BW.z-2),V(BW.x+4,.1,BW.z-10),V(-14,.1,ST.z+2.6),V(-24,.1,ST.z+1),V(-24,.1,-10),V(-30,.1,-26)]);
    add(new THREE.TubeGeometry(LANE,80,.9,4),0xb98b5c,0,-.55,0,{cast:false});
    
    // ---------- railway from Perth: the line's new stop ----------
    const RAIL=new THREE.CatmullRomCurve3([V(-110,.15,-30),V(-70,.15,-30),V(-45,.15,-29),V(-20,.15,-29),V(0,.15,-31),V(20,.15,-36),V(60,.15,-42),V(110,.15,-44)]);
    add(new THREE.TubeGeometry(RAIL,260,.4,5),0x8c7a6a,0,0,0,{cast:false});add(new THREE.TubeGeometry(RAIL,260,.16,5),0x3b4a5c,0,.12,0,{cast:false});
    {const x=-30,z=-26.2;box(10,.35,2,0xe9e4da,x,0,z);box(7,2.4,3,0xe8cf9a,x,0,z+2.4);box(7.4,.3,3.4,0xb34a32,x,2.4,z+2.4);box(9,.12,2.2,0xb9bec2,x,1.9,z);
     for(let k=0;k<4;k++)cyl(.06,.06,1.9,0xf6f1e6,x-4+k*2.66,0,z-.8);}
    
    // short shuttle line north to Brick Outpost (the port), so players can come by sea too
    const SPUR=new THREE.CatmullRomCurve3([V(-24,.15,-29.4),V(-20,.15,-36),V(-14,.15,-48),V(-10,.15,-62),V(-9,.15,-76)]);
    add(new THREE.TubeGeometry(SPUR,120,.4,5),0x8c7a6a,0,0,0,{cast:false});add(new THREE.TubeGeometry(SPUR,120,.16,5),0x3b4a5c,0,.12,0,{cast:false});
    {const p=SPUR.getPoint(1);box(2.6,1.2,.4,0xffffff,p.x,0,p.z+1.5);box(2.4,.5,.1,0x2f6f9a,p.x,.8,p.z+1.28,{cast:false});}
    const shut=[];for(let i=0;i<2;i++){const g=new THREE.Group();R0.add(g);box(3.2,1.2,1.4,0xb8412c,0,0,0,{parent:g});box(3.22,.22,1.42,0xf2e3c0,0,.8,0,{parent:g});shut.push(g);}
    const train={cars:[],u:.0,dwell:0};const RL=RAIL.getLength();
    for(let i=0;i<3;i++){const g=new THREE.Group();R0.add(g);box(4,1.3,1.5,0xf3f5f7,0,0,0,{parent:g});box(4.02,.25,1.52,0xf2b233,0,.45,0,{parent:g});box(4.02,.2,1.52,0x2f6f9a,0,.9,0,{parent:g});train.cars.push(g);}
    const stnU=(()=>{let b=0,bd=1e9;for(let i=0;i<=800;i++){const d=RAIL.getPoint(i/800).distanceTo(V(-30,.15,-29));if(d<bd){bd=d;b=i/800;}}return b;})();
    
    // ---------- bush: gums, saltbush, spinifex ----------
    function gum(x,z,s){cyl(.12*s,.2*s,1.6*s,0xd9cbb5,x,0,z);[[0,0],[.6,.3],[-.5,.2]].forEach(([a,b])=>ball(.75*s,0x6f8f5a,x+a*s,1.9*s+b*s,z+b*s*.6));}
    for(let i=0;i<90;i++){const x=-60+rnd()*120,z=-44+rnd()*88;
      if(Math.hypot(x-PIT.x,z-PIT.z)<PIT.r+3||Math.abs(z-ST.z)<10&&x>-50&&x<0||Math.hypot(x-BW.x,z-BW.z)<10||Math.abs(z+31)<4||(z<-28&&Math.abs(x-(-24+(-28-z)*.33))<4)||Math.hypot(x-50,z-4)<14)continue;
      if(rnd()<.35)gum(x,z,.7+rnd()*.6);else{const m=ball(.5+rnd()*.4,[0x9aa58a,0x8a9a7a,0xb0a878][i%3],x,.25,z,{});m.scale.y=.6;}}
    // lookout hill where Kip rides in (like the picture)
    {const x=-58,z=34;const m=cyl(9,13,3,0xc8784c,x,0,z,{seg:28});m.scale.z=.7;
     const k=new THREE.Group();k.position.set(x+3,3,z-3);R0.add(k);ball(.55,0xb08560,0,1.25,0,{parent:k});ball(.4,0xb08560,0,1.85,.15,{parent:k});box(.6,.5,.35,0x6b4a30,0,1.1,-.35,{parent:k});
     add(new THREE.TorusGeometry(.35,.07,8,16),0x2b2b2b,0,.35,.6,{parent:k,ry:Math.PI/2});add(new THREE.TorusGeometry(.35,.07,8,16),0x2b2b2b,0,.35,-.6,{parent:k,ry:Math.PI/2});
     box(.25,.06,1.3,0x2f8fb7,0,.55,0,{parent:k});k.rotation.y=-.9;}
    
    R0.traverse(o=>{o.__pxSkip=1;});
    [trucks.map(t=>t.g),[flat],train.cars,shut].flat().forEach(g=>g.traverse(o=>{o.__dyn=1;}));
    dust.forEach(d=>d.m.__dyn=1);smoke.forEach(s=>s.m.__dyn=1);
    // mist round the map, like the camp: an opaque grey-white wall just past the edge Kip can reach
    {const H0=-20,H1=140,mk=(w)=>{const g=new THREE.PlaneGeometry(w,H1-H0,1,8);const c=[],P=g.attributes.position;for(let i=0;i<P.count;i++){const t=(P.getY(i)+(H1-H0)/2)/(H1-H0);const v=new THREE.Color(0xd9c2a8).lerp(new THREE.Color(0xf4ece2),Math.min(1,t*1.6));c.push(v.r,v.g,v.b);}
        g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.FrontSide}));};
      const HX=63.5,HZ=46.5,mist=new THREE.Group();mist.__pxSkip=1;G.add(mist);
      [[0,-1,HX*2],[0,1,HX*2],[1,0,HZ*2],[-1,0,HZ*2]].forEach(([dx,dz,w])=>{const m=mk(w+2);m.position.set(CX+dx*HX,(H0+H1)/2,CZ+dz*HZ);m.rotation.y=dx?(dx>0?-Math.PI/2:Math.PI/2):(dz>0?Math.PI:0);m.__pxSkip=1;mist.add(m);});}
    // Kip: the red-dirt ground, round the pit (not into it), round the mesas and the lookout hill, never through buildings or trunks
    const nz=(lx,lz)=>(Math.sin(lx*.07+lz*.05)*.5+Math.sin(lx*.19-lz*.13)*.25)*.35;
    K.h=(x,z)=>{const lx=x-CX,lz=z-CZ;if(Math.hypot(lx-PIT.x,lz-PIT.z)<PIT.r+1.5)return 0;return nz(lx,lz);};
    const BIG=[[46,-12,11.5],[58,8,9.5],[34,-24,8.5],[-58,34,11,.7]];
    const SOL=[];{const bb=new THREE.Box3(),sz=new THREE.Vector3();R0.updateMatrixWorld(true);R0.traverse(o=>{if(!o.isMesh||o.__dyn)return;const m=o.material;if(m&&m.transparent)return;
      bb.setFromObject(o);bb.getSize(sz);if(sz.y<.9||bb.min.y>1.2||Math.max(sz.x,sz.z)>14||Math.max(sz.x,sz.z)<.05)return;SOL.push([bb.min.x-.15,bb.min.z-.15,bb.max.x+.15,bb.max.z+.15]);});}
    K.walk=(x,z)=>{const lx=x-CX,lz=z-CZ;if(Math.abs(lx)>61||Math.abs(lz)>44)return false;if(Math.hypot(lx-PIT.x,lz-PIT.z)<PIT.r+.6)return false;
      for(const c of BIG)if(Math.hypot(lx-c[0],(lz-c[1])/(c[3]||1))<c[2])return false;for(const s of SOL)if(x>s[0]&&x<s[2]&&z>s[1]&&z<s[3])return false;return true;};
    K.arrive=[STX,STZ+1.5];SAFE_SPOTS[k]=[K.arrive];
    const place=(o,c,u,flip)=>{const p=c.getPointAt(u),t=c.getTangentAt(u);o.position.copy(p);o.rotation.y=Math.atan2(-t.z,t.x)+(flip?Math.PI:0);};
    let tt=0;K.tick=(dt)=>{dt=Math.min(.05,dt||.016);tt+=dt;
      trucks.forEach(t=>{t.u+=dt*.025*t.dir;if(t.u>1)t.u-=1;if(t.u<0)t.u+=1;place(t.g,HAUL,t.u,t.dir<0);t.g.position.y+=.35;});
      {const k=(tt*.035)%2,u=k<1?k:2-k;place(flat,LANE,Math.min(.99,Math.max(.01,u)),k>=1);flat.position.y=.15;}
      if(train.dwell>0)train.dwell-=dt;else{const prev=train.u;train.u+=dt*7/RL;if(prev<stnU&&train.u>=stnU){train.u=stnU;train.dwell=3;}if(train.u>1)train.u=0;}
      train.cars.forEach((c,i)=>{place(c,RAIL,Math.min(.999,Math.max(.001,train.u-i*4.3/RL)),false);c.position.y=.3;});
      {const k=(tt*.03)%2,u=k<1?k:2-k;shut.forEach((g,i)=>{place(g,SPUR,Math.min(.99,Math.max(.01,u-(k<1?1:-1)*i*.06)),k>=1);g.position.y=.3;});}
      smoke.forEach(s=>{const f=(tt*.25+s.ph)%1;s.m.position.set(s.x+f*1.2,3.4+f*3,s.z-f*.5);s.m.scale.setScalar(.6+f*1.6);s.m.material.opacity=.6*(1-f);});
      dust.forEach(d=>{const f=(tt*.12+d.ph)%1;d.m.position.set(d.x+f*6,1+f*7,d.z-f*2);d.m.scale.setScalar(1+f*2.5);d.m.material.opacity=.32*(1-f);});
    };
    const W=(lx,lz)=>[CX+lx,CZ+lz];
    K.targets=TT=>{for(let i=TT.length-1;i>=0;i--)if(/^Tour van|^Ask the guide/.test(TT[i].label||''))TT.splice(i,1);
      {const [x,z]=W(PIT.x-PIT.r-1.6,PIT.z);TT.push({x,z,r:2.2,label:'Open-pit lookout',act:()=>toast('⛏️ The open pit: yellow trucks crawl up the spiral road with clay and stone for the brickworks.',3.4)});}
      {const [x,z]=W(BW.x,BW.z-4);TT.push({x,z,r:2.4,label:'Brickworks',act:()=>toast('🧱 Brickworks: fresh red bricks, fired in the domed kilns and sent to build Rottnest.',3.4)});}
      {const [x,z]=W(-26.4,ST.z-1.8);TT.push({x,z,r:2,label:'Town hall',act:()=>toast('🕰️ Brick Town hall. The clock is always five minutes fast, the locals say.',3)});}
      {const p=SPUR.getPoint(.06);const [x,z]=W(p.x+1.4,p.z);TT.push({x,z,r:1.6,label:'Shuttle to Brick Outpost · coming soon',act:()=>toast('🚆 The shuttle to Brick Outpost (the port) opens soon.',2.6)});}};
    BRICK.built=true;window.__BRICK=BRICK;};
  // arriving by train builds the town first, then the train system places Kip at the station
  {const w=()=>{if(typeof hubGo!=='function'){setTimeout(w,500);return;}const _hg=hubGo;hubGo=function(mode,z){if(z===k)try{tripEnsure(k);}catch(e){}return _hg.apply(this,arguments);};};w();}
  // on board a city train: a stop without a city-train platform (Brick Town) gets there the station way, so the fare is never lost
  {const w=()=>{if(typeof mtrGo!=='function'){setTimeout(w,500);return;}const _mg=mtrGo;mtrGo=function(from,to,i){try{if(!MTR.st[to]){MTR.menuFor=null;if(MTR.st[from])MTR.st[from].hold=false;return hubGo('train',to);}}catch(e){}return _mg.apply(this,arguments);};};w();}
  BRICK.enter=function(){if(transit||VISIT)return;try{tripEnsure(k);}catch(e){}transit=true;fadeTarget=.95;toast('Train to Brick Town…',1.8);
    setTimeout(()=>{player.bike=false;player.carry=null;player.lying=false;player.x=K.arrive[0];player.z=K.arrive[1];try{player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);}catch(e){}updateCamera(0,true);hideOverlays();fadeTarget=0;transit=false;S.seenZ=S.seenZ||{};S.seenZ[k]=1;toast('Brick Town',2.4);},800);};
  (function go(){if(!BRICK.lab)return;/* ?brick drops Kip at Brick Town once the game runs */try{if(running&&!overlay&&!dlgOpen()&&!transit&&typeof player!=='undefined'&&!BRICK.went&&(typeof IBMAP==='undefined'||!IBMAP.on||IBMAP.done)){BRICK.went=1;BRICK.enter();return;}}catch(e){}setTimeout(go,800);})();
  window.__BRICK=BRICK;
}catch(e){console.error('brick town',e);}})();
