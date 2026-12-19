// ---------- Columbus Town Look Lab (Paul, 19 Dec 2026: 'ขอดู look lab columbus town'; design doc claude/quokka-cafe-columbus-zone-maps.md) ----------
// Open the game with ?edge=col (Look Lab, edges on): Kip lands at the west gate of the safe hub town. First pass from Paul's art, built only from
// engine pieces and simple shapes: lake on the east with a lighthouse and jetties, glass conservatory town hall with a dome, octagonal plaza with a
// clock-tower fountain, canal with a bridge and a turning watermill, slate-roofed houses, watchtower, cable car line over the hills, snowy peaks.
// The keep on the island is an ORIGINAL design (the castle in the art resembles a real one, so it is not copied). No monsters here (safe town).
// COLUMBUS_LIVE=false: Look Lab only, nothing in the real game points here yet.
var COLUMBUS_LIVE=false;
if(typeof EDGES!=='undefined'&&EDGES.on)(()=>{try{
  const rnd=(seed)=>{let s=seed;return()=>{s=(s*16807)%2147483647;return s/2147483647;};};
  const PAL={g0:'#5d7c4e',g1:'#6a8a58',g2:'#789862',g3:'#86a06c',g4:'#94a878',dry:'#a9a078',dirt:'#76593f',rock:'#8d8f92',path:'#bdb4a2',pathE:'#a69c88',gravel:'#aaa59a',sandW:'#cfd2c4',sand:'#dcdccf',sandB:'#c3c6b8'};
  const LK={x:40,z:4,rx:20,rz:32};/* lake ellipse (local units) */
  const lakeD=(lx,lz)=>Math.hypot((lx-LK.x)/LK.rx,(lz-LK.z)/LK.rz)-1;
  const ISL={x:46,z:-8,r:5.5};
  const hAt=(lx,lz)=>{if(Math.hypot(lx-ISL.x,lz-ISL.z)<ISL.r)return 2.7;const d=lakeD(lx,lz);if(d<0)return Math.max(-2.6,d*6);
    let h=d<.22?-.3+d/.22*2.35:2.05;if(h>=2.05){h+=Math.max(0,-lz-38)*.2+Math.max(0,-lx-40)*.18+Math.max(0,lz-44)*.1;}return h;};
  const SLATE='#46566a',WALLS=['#d9ccb0','#cdb89a','#d6c4a8','#c4b8a4','#dccfb6'];
  const glass=(op)=>new THREE.MeshLambertMaterial({color:'#9fd6cc',transparent:true,opacity:op==null?.34:op,side:THREE.DoubleSide,depthWrite:false});
  const brass=new THREE.MeshLambertMaterial({color:'#c8a24a'}),stone=new THREE.MeshLambertMaterial({color:'#b9b2a2'}),iron=new THREE.MeshLambertMaterial({color:'#4f5c58'});
  const mesh=(par,geo,mat,x,y,z,o)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);o=o||{};if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;m.castShadow=!o.noShadow;m.receiveShadow=true;par.add(m);return m;};
  const clockTex=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#efe6cf';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.strokeStyle='#4a3a22';x.lineWidth=5;x.stroke();
    for(let i=0;i<12;i++){const a=i/12*6.283;x.beginPath();x.moveTo(64+Math.sin(a)*50,64-Math.cos(a)*50);x.lineTo(64+Math.sin(a)*58,64-Math.cos(a)*58);x.lineWidth=4;x.stroke();}
    x.lineWidth=6;x.beginPath();x.moveTo(64,64);x.lineTo(64,28);x.stroke();x.lineWidth=4;x.beginPath();x.moveTo(64,64);x.lineTo(88,74);x.stroke();return new THREE.CanvasTexture(c);};
  const cobble=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#b9b09c';x.fillRect(0,0,128,128);const r=rnd(7);
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){const g=150+r()*40;x.fillStyle='rgb('+g+','+(g-6)+','+(g-18)+')';x.fillRect(i*16+(j%2)*8,j*16,15,15);}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,5);return t;};
  const trees=(()=>{const r=rnd(77),t=[];const kinds=['fir','fir','fir','pep','wattle'];for(let i=0;i<150;i++){const x=-47+r()*94,z=-47+r()*94;
      if(lakeD(x,z)<.3||Math.hypot(x-ISL.x,z-ISL.z)<ISL.r+1)continue;if(x>-46&&x<24&&z>-34&&z<40&&!(Math.abs(z)>36))continue;/* the town stays clear */t.push({k:kinds[i%kinds.length],x,z,s:.8+r()*.7});}[[-27,36.6,'pep'],[-13.6,37,'wattle'],[2,36.8,'pep'],[-39,36.4,'wattle'],[13.6,-10.6,'pep'],[13.6,13,'wattle'],[-41,-8,'pep']].forEach(([x,z,k])=>t.push({k,x,z,s:.75}));return t;})();
  let WHEEL=null,CABIN=null,LANTERN=null,KEEPLIGHT=null;
  /* a glass barrel vault along x with iron ribs */
  const vault=(R,x,z,len,w,h)=>{const g=new THREE.CylinderGeometry(w/2,w/2,len,24,1,true,0,Math.PI);const m=mesh(R,g,glass(.32),x,0,z,{rz:Math.PI/2,ry:0,noShadow:true});m.scale.set(h/(w/2),1,1);
    /* the cylinder's half-circle faces up after this turn; ribs every 3 units */
    for(let i=0;i<=len;i+=3){const rg=new THREE.TorusGeometry(w/2,.07,6,20,Math.PI);const rb=mesh(R,rg,iron,x-len/2+i,0,z,{noShadow:true});rb.scale.set(1,h/(w/2),1);rb.rotation.y=Math.PI/2;}
    mesh(R,new THREE.BoxGeometry(len,.5,.5),stone,x,.25,z-w/2);mesh(R,new THREE.BoxGeometry(len,.5,.5),stone,x,.25,z+w/2);return m;};
  const C0=EDGEMAP.make({id:'col',cx:7420,half:50,title:'Columbus Town',eb:'The safe town under glass',bg:'#7f98a8',palette:PAL,sea:true,WL:-1.4,arrive:[-42,2],hAt,
    paths:[{pts:[[-47,2],[-28,2],[-8,2]],w:2.4},{pts:[[-8,2],[-8,-14]],w:2.4},{pts:[[-8,2],[-8,13]],w:2.4},{pts:[[-8,19],[-8,44]],w:2.2},{pts:[[-8,2],[20,2]],w:2}],
    trees,fol:{tuft:.35,flower:.25,bush:.3,tree:0},life:{gull:4,butterfly:2,deer:2},
    keepOut:(x,z)=>x>-46&&x<24&&z>-34&&z<40,
    build:(R,C)=>{
      /* round 2 (Paul, 19 Dec 2026: 'ขอ looklab columbus town'): a dense old town from the Timber Kit Engine (stone ground floors, half-timbered uppers, slate roofs, turrets), cobbled streets, a market on the square */
      const KIT=(typeof TIMBERKIT!=='undefined')?TIMBERKIT.create({gammaOut:true,heightAt:(x,z)=>C.gH(x,z),quality:(()=>{const q=String((typeof GFX!=='undefined'&&GFX.level)||'high').toLowerCase();return q[0]==='l'?0:q[0]==='m'?1:2;})(),seed:7420}):null;C.KIT=KIT;
      const HS=(x,z,rot,o)=>{if(KIT)KIT.house(Object.assign({x,z,rot,w:5.4,d:4.8,floors:2,base:'stone',upper:'timber',roof:'gable',roofMat:'slate',flowers:true,stone:'#c4beb0',plaster:WALLS[Math.abs(Math.round(x*3+z))%5]},o||{}));};
      try{const wl=C.I&&C.I.E&&C.I.E.wl;if(wl)['kelp','searocks','jellyfish','stingray','shells'].forEach(n=>wl.setLayer(n,false));}catch(e){}
      /* paved plaza (octagon) with the clock-tower fountain */
      {const pm=new THREE.MeshLambertMaterial({map:cobble()});mesh(R,new THREE.CylinderGeometry(11,11,.12,8),pm,-8,.06,2,{noShadow:true});
        mesh(R,new THREE.CylinderGeometry(4.2,4.4,.7,8),stone,-8,.4,2);mesh(R,new THREE.CylinderGeometry(3.6,3.6,.16,8),new THREE.MeshLambertMaterial({color:'#6fb0c8'}),-8,.74,2,{noShadow:true});
        for(const [dx,dz] of [[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]])mesh(R,new THREE.BoxGeometry(.35,5.4,.35),brass,-8+dx,3.2,2+dz);
        mesh(R,new THREE.BoxGeometry(3.2,.4,3.2),brass,-8,6,2);mesh(R,new THREE.BoxGeometry(2.6,2.4,2.6),new THREE.MeshLambertMaterial({color:'#d8cdb0'}),-8,7.4,2);
        const ct=clockTex(),cm=new THREE.MeshBasicMaterial({map:ct});for(const [ry,dx,dz] of [[0,0,1.32],[Math.PI,0,-1.32],[Math.PI/2,1.32,0],[-Math.PI/2,-1.32,0]]){const p=mesh(R,new THREE.PlaneGeometry(1.9,1.9),cm,-8+dx,7.4,2+dz,{ry,noShadow:true});}
        mesh(R,new THREE.ConeGeometry(2.2,2.4,4),new THREE.MeshLambertMaterial({color:'#4f8f86'}),-8,9.8,2,{ry:Math.PI/4});C.solid(-12.4,-2.4,-3.6,6.4);}
      /* the grand conservatory town hall: a central dome, two glass wings, brass trim */
      {const baseM=new THREE.MeshLambertMaterial({color:'#cfc6b0'});
        mesh(R,new THREE.CylinderGeometry(7.4,7.6,2.2,24),baseM,-9,1.1,-21);mesh(R,new THREE.SphereGeometry(7,28,14,0,Math.PI*2,0,Math.PI/2),glass(.36),-9,2.2,-21,{noShadow:true});
        for(let i=0;i<12;i++){const a=i/12*Math.PI;const rb=mesh(R,new THREE.TorusGeometry(7,.09,6,24,Math.PI),iron,-9,2.2,-21,{noShadow:true});rb.rotation.y=a;}
        mesh(R,new THREE.CylinderGeometry(.9,1.4,2.2,10),brass,-9,10.1,-21);mesh(R,new THREE.SphereGeometry(.9,10,8),brass,-9,11.6,-21);
        mesh(R,new THREE.BoxGeometry(5,3.4,1),baseM,-9,1.7,-14.4);mesh(R,new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:clockTex()}),-9,4.4,-13.85,{noShadow:true});
        vault(R,-27,-21,22,9,5.5);vault(R,9,-21,22,9,5.5);
        [[-38.5,-21],[19.5,-21]].forEach(([x,z])=>mesh(R,new THREE.SphereGeometry(4.5,16,10,0,Math.PI*2,0,Math.PI/2),glass(.34),x,.3,z,{noShadow:true}));
        C.solid(-39,-26,21,-15.5);}
      /* canal across the south of the plaza, one bridge, a turning watermill where it enters the lake */
      {const wm=new THREE.MeshLambertMaterial({color:'#5f9db8',transparent:true,opacity:.9});mesh(R,new THREE.BoxGeometry(56,.12,3.2),wm,-12,.02,16,{noShadow:true});
        mesh(R,new THREE.BoxGeometry(56,.6,.5),stone,-12,.3,14.2);mesh(R,new THREE.BoxGeometry(56,.6,.5),stone,-12,.3,17.8);C.solid(-40,14.4,-10.6,17.6);C.solid(-5.4,14.4,16,17.6);
        C.deck(-10.6,14,-5.4,18,.3);for(const z of [14.1,17.9])mesh(R,new THREE.BoxGeometry(5.2,.9,.2),new THREE.MeshLambertMaterial({color:'#8a6a44'}),-8,.8,z);
        const mill=new THREE.Group();mill.position.set(14,0,21);R.add(mill);mesh(mill,new THREE.BoxGeometry(5.4,3.4,4.2),new THREE.MeshLambertMaterial({color:'#cdbfa2'}),0,1.7,0);mesh(mill,new THREE.ConeGeometry(4.2,2.2,4),new THREE.MeshLambertMaterial({color:SLATE}),0,4.5,0,{ry:Math.PI/4});
        WHEEL=new THREE.Group();WHEEL.position.set(0,1.9,-2.7);mill.add(WHEEL);for(let i=0;i<8;i++){const b=mesh(WHEEL,new THREE.BoxGeometry(.22,4,.5),new THREE.MeshLambertMaterial({color:'#7a5a38'}),0,0,0,{noShadow:true});b.rotation.z=i/8*Math.PI;}
        mesh(WHEEL,new THREE.TorusGeometry(2,.1,6,20),iron,0,0,0,{noShadow:true});C.solid(11,17.6,17,24);}
      /* streets: cobbled lanes on the old gravel lines */
      if(KIT){[[[-45,2],[-19,2],3.4],[[3,2],[17,2],3],[[-8,-9],[-8,-13.6],3],[[-8,18.2],[-8,45],3],[[17,-12],[17,13],2.6],[[-40,31],[10,31],2.8]].forEach(([a,b,w])=>KIT.lane([a,b],{w,wall:false}));
        /* main street, north side (fronts face the camera) */
        HS(-37,-3.6,0,{turret:'l',dormers:1});HS(-30.4,-3.6,0,{floors:3,upper:'plaster',dormers:1,w:5.2});HS(-23.8,-3.6,0,{base:'plaster',balcony:true,roofMat:'shingle'});
        /* main street, south side: low shops that never hide the street */
        HS(-36,9.8,Math.PI,{floors:1,w:6,d:4.4,upper:'plaster'});HS(-27.6,9.8,Math.PI,{floors:1,w:5.2,d:4.4,roofMat:'shingle'});HS(-21,9.8,Math.PI,{floors:1,w:4.6,d:4.4});
        /* east of the square: the inn with a turret and a gallery, a low shop across the lake road */
        HS(9.6,-6.8,0,{floors:3,w:7.4,d:5.4,turret:'r',balcony:true,dormers:2,upper:'timber'});HS(9,9.6,Math.PI,{floors:1,w:5.6,d:4.4,upper:'plaster'});
        /* the residential row south of the canal, its own lane in front */
        [[-37,0],[-30,1],[-23,2],[-16,3],[0,4],[7,5]].forEach(([x,i])=>HS(x,26.4,0,{floors:i%3===1?3:2,upper:i%2?'plaster':'timber',turret:i===2?'r':i===4?'l':null,dormers:i%2,roofMat:i===3?'shingle':'slate',w:5.2+(i%2)*.6}));
        /* the market on the square */
        KIT.stall(-16.2,8.2,.6,{col:'#c84a3a'});KIT.stall(.2,8.2,-.6,{col:'#3a7aa8'});KIT.stall(-17.6,-2.2,1.57,{col:'#d8a03a'});KIT.stall(1.6,-2.2,-1.57,{col:'#5a8a3a'});
        KIT.bench(-13,-6.6,0);KIT.bench(-3,-6.6,0);KIT.bench(-8,11.2,Math.PI);KIT.well(-16.4,-7.2);KIT.cart(2.4,-7,.5);KIT.barrel(-14.4,9.6);KIT.barrel(-13.7,10.1);KIT.crate(1.9,10,.7);KIT.crate(2.6,9.4,.6);
        /* lake promenade */
        KIT.bench(18.7,-4,Math.PI/2);KIT.bench(18.7,7,Math.PI/2);[[18.6,-10],[18.6,1.6],[18.6,12],[-18,31.9],[-2,31.9],[-34,31.9],[-45.4,5.4],[-45.4,-1.4]].forEach(([x,z])=>KIT.lantern(x,z));
        /* the west gate: a hanging town sign and a low stone wall either side */
        KIT.gateSign('WELCOME TO|COLUMBUS TOWN',-44.2,2,Math.PI/2);KIT.wall([[-45.2,-12],[-45.2,-.4]],{h:1.6});KIT.wall([[-45.2,4.4],[-45.2,13.4]],{h:1.6});}
      /* watchtower on the wall corner */
      {mesh(R,new THREE.CylinderGeometry(1.9,2.3,9,14),stone,-42,4.5,16);mesh(R,new THREE.CylinderGeometry(2.6,2.2,1.2,14),stone,-42,9.6,16);mesh(R,new THREE.ConeGeometry(2.8,3,14),new THREE.MeshLambertMaterial({color:SLATE}),-42,11.7,16);C.solid(-44.4,13.6,-39.6,18.4);
        for(let x=-46;x<=-24;x+=2.2)mesh(R,new THREE.BoxGeometry(2,1.3,.7),stone,x,.65,20);C.solid(-46,19.6,-23,20.4);}
      /* lakeshore: lighthouse, jetties with boats */
      {const lh=new THREE.Group();lh.position.set(22.5,0,31);R.add(lh);mesh(lh,new THREE.CylinderGeometry(1.3,2,11,14),new THREE.MeshLambertMaterial({color:'#e6dfd0'}),0,5.5,0);
        mesh(lh,new THREE.CylinderGeometry(1.7,1.7,.5,14),iron,0,11.2,0);LANTERN=mesh(lh,new THREE.CylinderGeometry(1,1,1.6,12),new THREE.MeshBasicMaterial({color:'#ffe9a0',transparent:true,opacity:.55}),0,12.1,0,{noShadow:true});
        mesh(lh,new THREE.ConeGeometry(1.5,1.4,12),new THREE.MeshLambertMaterial({color:'#8a2f2a'}),0,13.6,0);C.solid(20.7,29.2,24.3,32.8);
        const wood=C.planks(4,12,'#a8804e','#6e4e2e');for(const [z,len] of [[17,13],[10,10]]){C.bx(R,len,.18,2.2,wood,22+len/2,.1,z);C.deck(22,z-1.1,22+len,z+1.1,.2);for(let i=0;i<4;i++)C.cy(R,.12,2.4,'#5e4430',23+i*(len-2)/3,-.9,z+1.05,.15);}
        [[33,18.6,0],[30,8.8,.3]].forEach(([x,z,ry],i)=>{const b=new THREE.Group();b.position.set(x,-1.2,z);b.rotation.y=ry;R.add(b);const m=mesh(b,new THREE.SphereGeometry(1,12,8),new THREE.MeshLambertMaterial({color:i?'#f2c230':'#e8402e'}),0,0,0);m.scale.set(2.1,.3,.5);});}
      /* the island keep: an original design, square tower, round stair tower with a red cone, low wall, a few pines */
      {const k=new THREE.Group();k.position.set(ISL.x,2.6,ISL.z);R.add(k);const sm=new THREE.MeshLambertMaterial({color:'#8d8f92'});
        mesh(k,new THREE.BoxGeometry(4.2,7,4.2),sm,0,3.5,0);for(const [dx,dz] of [[-1.8,-1.8],[1.8,-1.8],[-1.8,1.8],[1.8,1.8]])mesh(k,new THREE.BoxGeometry(.8,.9,.8),sm,dx,7.4,dz);
        mesh(k,new THREE.CylinderGeometry(1.3,1.5,9,14),sm,2.9,4.5,1.2);mesh(k,new THREE.ConeGeometry(1.9,2.8,14),new THREE.MeshLambertMaterial({color:'#9a3a2a'}),2.9,10.4,1.2);
        mesh(k,new THREE.BoxGeometry(8,1.4,.6),sm,0,.7,-3.4);KEEPLIGHT=mesh(k,new THREE.BoxGeometry(.5,.8,.1),new THREE.MeshBasicMaterial({color:'#ffd27a'}),0,5,2.15,{noShadow:true});}
      /* the cable car: a line up the north-west hill with a cabin that rides it */
      {const a=[-40,2.6,-34],b=[-34,15,-48];const len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const cab=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,len,4),iron);cab.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);cab.lookAt(b[0],b[1],b[2]);cab.rotateX(Math.PI/2);R.add(cab);
        mesh(R,new THREE.BoxGeometry(.4,6,.4),iron,a[0],a[1]-.3,a[2]);mesh(R,new THREE.BoxGeometry(.4,8,.4),iron,b[0],b[1]-4,b[2]);
        CABIN=new THREE.Group();R.add(CABIN);CABIN.userData={a,b};mesh(CABIN,new THREE.BoxGeometry(1.6,1.2,1.2),new THREE.MeshLambertMaterial({color:'#e8a02e'}),0,-1.1,0);mesh(CABIN,new THREE.BoxGeometry(1.2,.7,1),glass(.5),0,-1.1,0,{noShadow:true});mesh(CABIN,new THREE.BoxGeometry(.1,.7,.1),iron,0,-.4,0);}
      /* snowy peaks behind the north edge */
      [[-38,-49,9,14],[-14,-50,10,18],[12,-49,8,13],[34,-50,9,16],[-47,-40,7,12]].forEach(([x,z,r,h])=>{mesh(R,new THREE.ConeGeometry(r,h,7),new THREE.MeshLambertMaterial({color:'#7e868c'}),x,h/2,z,{noShadow:true});mesh(R,new THREE.ConeGeometry(r*.46,h*.4,7),new THREE.MeshLambertMaterial({color:'#f2f5f7'}),x,h*.8,z,{noShadow:true});});
      /* lamps along the streets, exit signposts at the four edges */
      [[-20,2],[4,2],[-8,-8],[-8,10],[-20,12],[0,12],[-8,24],[-8,36]].forEach(([x,z])=>C.prop('lamp',x,z,{}));
      [[-46,-2,['CABLE-CAR','FOOT'],1.57],[-2,-45,['GLACIER','PASS'],0],[-2,45,['FERN','GORGE'],3.14],[44,-30,['LAKE','SHORE'],-1.57]].forEach(([x,z,t,r])=>{try{C.prop('sign',x,z,{text:t,rot:r,w:2.4});}catch(e){}});
      if(KIT){R.add(KIT.finish());KIT.solids.forEach(q=>C.solids.push(q));}},
    targets:(TT,C)=>{TT.push({x:C.CX-41,z:5.4,r:2.2,label:'🚉 Back to Fremantle Station',act:()=>{try{RAIL2.enter('fre');}catch(e){toast('Fremantle Station is not ready',2);}}});TT.push({x:C.CX-8,z:7,r:2.4,label:'⛲ Clock-tower fountain',act:()=>say([{who:'Kip',text:'A brass clock tower in a fountain, and it keeps real time. The whole square smells of wet stone.'}])});
      TT.push({x:C.CX-9,z:-12.5,r:2.4,label:'🏛️ Conservatory town hall',act:()=>say([{who:'Kip',text:'Glass vaults and a dome, with ferns growing inside. The guild board and the inn will go here.'}])});
      TT.push({x:C.CX+22,z:27,r:2.4,label:'💡 Lighthouse',act:()=>say([{who:'Kip',text:'Its lamp comes on at dusk. Across the water there is a keep on a little island.'}])});},
    tick:(dt,t,C,nt)=>{try{if(C.KIT)C.KIT.tick(dt,{dark:typeof nt==='number'?nt:(typeof NIGHT!=='undefined'?NIGHT:0),wind:.4});}catch(e){}try{if(WHEEL)WHEEL.rotation.z-=dt*.9;if(CABIN){const a=CABIN.userData.a,b=CABIN.userData.b,u=(Math.sin(t*.12)+1)/2;CABIN.position.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u);}
      const n=typeof nt==='number'?nt:(typeof NIGHT!=='undefined'?NIGHT:0);if(LANTERN)LANTERN.material.opacity=.25+.7*n;if(KEEPLIGHT)KEEPLIGHT.visible=n>.2;}catch(e){}}});
  try{window.__WORLD&&__WORLD.add({id:'col',zone:'col',kind:'town',tier:'free',status:'lab',lab:'?edge=col',soon:'Columbus Town opens soon',unlock:'always',region:'hills',gates:[],name:{en:'Columbus Town',th:'เมืองโคลัมบัส'}});}catch(e){}
  window.__COLUMBUS={live:COLUMBUS_LIVE,C:C0};
}catch(e){console.error('columbus look lab',e);}})();
