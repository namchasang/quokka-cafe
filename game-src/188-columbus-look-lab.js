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
  const SLATE='#55677d',WALLS=['#d9ccb0','#cdb89a','#d6c4a8','#c4b8a4','#dccfb6'];
  /* the game's shade side is nearly black on plain materials, so every surface here keeps 30% of its own colour in the shade */
  const LIFTS=[],LK0=.17;const M=c=>{const m=new THREE.MeshLambertMaterial({color:c,emissive:new THREE.Color(c),emissiveIntensity:LK0});LIFTS.push(m);return m;};
  const lift=m=>{m.emissive=new THREE.Color('#ffffff');m.emissiveMap=m.map;m.emissiveIntensity=LK0;LIFTS.push(m);return m;};
  const brass=M('#c9a44c'),stone=M('#b9b2a2'),stoneD=M('#9f988a'),iron=M('#3f5650'),teal=M('#4f8f86'),floorM=M('#3c5a3e'),water=new THREE.MeshLambertMaterial({color:'#5fa3bf',emissive:new THREE.Color('#5fa3bf'),emissiveIntensity:.17,transparent:true,opacity:.92});
  const mesh=(par,geo,mat,x,y,z,o)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);o=o||{};if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;m.castShadow=!o.noShadow;m.receiveShadow=true;par.add(m);return m;};
  /* glass with iron glazing bars: a pane picture repeated over the vaults and domes */
  const paneTex=(rx,ry)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(150,214,200,.36)';x.fillRect(0,0,64,64);
    const g=x.createLinearGradient(0,0,64,64);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(.55,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
    x.strokeStyle='rgba(46,78,74,.96)';x.lineWidth=6;x.strokeRect(0,0,64,64);x.lineWidth=2;x.beginPath();x.moveTo(32,0);x.lineTo(32,64);x.stroke();
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return t;};
  const glassM=(rx,ry)=>new THREE.MeshLambertMaterial({map:paneTex(rx,ry),transparent:true,side:THREE.DoubleSide,depthWrite:false,emissive:new THREE.Color('#244a44'),emissiveIntensity:.55});
  /* a stone wall with tall arched windows (the conservatory's side walls and the dome's drum) */
  const archM=(rep)=>{const c=document.createElement('canvas');c.width=128;c.height=160;const x=c.getContext('2d');x.fillStyle='#cfc6b0';x.fillRect(0,0,128,160);x.fillStyle='#bdb49e';x.fillRect(0,0,128,10);x.fillRect(0,146,128,14);
    const P=()=>{x.beginPath();x.moveTo(20,146);x.lineTo(20,70);x.arc(64,70,44,Math.PI,0);x.lineTo(108,146);x.closePath();};
    x.globalCompositeOperation='destination-out';P();x.fill();x.globalCompositeOperation='source-over';x.fillStyle='rgba(150,214,200,.42)';P();x.fill();
    x.strokeStyle='#2e4e4a';x.lineWidth=6;P();x.stroke();x.lineWidth=3;x.beginPath();x.moveTo(64,26);x.lineTo(64,146);x.moveTo(20,70);x.lineTo(108,70);x.moveTo(20,110);x.lineTo(108,110);x.stroke();
    const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.repeat.set(rep,1);return lift(new THREE.MeshLambertMaterial({map:t,transparent:true,side:THREE.DoubleSide}));};
  /* dressed stone blocks for walls, gates, towers and the bastion */
  const SM=(rx,ry,base)=>{const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');x.fillStyle='#8f8878';x.fillRect(0,0,128,64);const r=rnd(19);
    for(let j=0;j<4;j++)for(let i=-1;i<4;i++){const g=r()*22-11,b=base||[190,182,164];x.fillStyle='rgb('+(b[0]+g|0)+','+(b[1]+g|0)+','+(b[2]+g|0)+')';x.fillRect(i*32+(j%2)*16+1,j*16+1,30,14);}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return lift(new THREE.MeshLambertMaterial({map:t}));};
  const clockTex=()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#c9a44c';x.fillRect(0,0,128,128);x.fillStyle='#f3ead2';x.beginPath();x.arc(64,64,56,0,7);x.fill();x.strokeStyle='#4a3a22';x.lineWidth=5;x.stroke();
    for(let i=0;i<12;i++){const a=i/12*6.283;x.beginPath();x.moveTo(64+Math.sin(a)*46,64-Math.cos(a)*46);x.lineTo(64+Math.sin(a)*54,64-Math.cos(a)*54);x.lineWidth=4;x.stroke();}
    x.lineWidth=6;x.beginPath();x.moveTo(64,64);x.lineTo(64,26);x.stroke();x.lineWidth=4;x.beginPath();x.moveTo(64,64);x.lineTo(88,74);x.stroke();return new THREE.CanvasTexture(c);};
  const cobble=(rep)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#b9b09c';x.fillRect(0,0,128,128);const r=rnd(7);
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){const g=158+r()*38;x.fillStyle='rgb('+g+','+(g-6)+','+(g-18)+')';x.fillRect(i*16+(j%2)*8,j*16,15,15);}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep||6,rep||6);return t;};
  const trees=(()=>{const r=rnd(77),t=[];const kinds=['fir','fir','fir','pep','wattle'];for(let i=0;i<170;i++){const x=-47+r()*94,z=-47+r()*94;
      if(lakeD(x,z)<.3||Math.hypot(x-ISL.x,z-ISL.z)<ISL.r+1)continue;if(x>-46&&x<24&&z>-34&&z<46)continue;/* the town stays clear */t.push({k:kinds[i%kinds.length],x,z,s:.8+r()*.7});}
    [[-27,36.2,'pep'],[-14,35.6,'wattle'],[3,36,'pep'],[-39,36.4,'wattle'],[-41,-2.6,'pep'],[-20.6,-10,'pep'],[4.6,-10,'wattle'],[21,43,'fir'],[14,44,'fir']].forEach(([x,z,k])=>t.push({k,x,z,s:.72}));return t;})();
  let WHEEL=null,CABIN=null,LANTERN=null,KEEPLIGHT=null,FOAM=null;
  const C0=EDGEMAP.make({id:'col',cx:7420,half:50,title:'Columbus Town',eb:'The safe town under glass',bg:'#7f98a8',palette:PAL,sea:true,WL:-1.4,arrive:[-42,2],hAt,
    paths:[{pts:[[-47,2],[-28,2],[-8,2]],w:2.4},{pts:[[-8,2],[-8,-14]],w:2.4},{pts:[[-8,2],[-8,13]],w:2.4},{pts:[[-8,19],[-8,46]],w:2.2},{pts:[[-8,2],[17,2]],w:2}],
    trees,fol:{tuft:.3,flower:.3,bush:.3,tree:0},life:{gull:4,butterfly:2,deer:2},
    keepOut:(x,z)=>x>-46&&x<24&&z>-34&&z<46,
    build:(R,C)=>{
      try{const wl=C.I&&C.I.E&&C.I.E.wl;if(wl)['kelp','searocks','jellyfish','stingray','shells'].forEach(n=>wl.setLayer(n,false));}catch(e){}
      /* round 3 (Paul, 19 Dec 2026, his design sheet: 'ปรับให้สมจริงเหมือนภาพออกแบบ'): the conservatory wraps three sides of the square (dome, four glass halls, corner rotundas, a glass arch on the lake road), the brass clock tower stands in a tiered fountain, the residential quarter sits inside a buttressed stone wall with two arched gates, the canal ends in an aqueduct and a weir, the lighthouse stands on a round stone bastion */
      const KIT=(typeof TIMBERKIT!=='undefined')?TIMBERKIT.create({gammaOut:true,heightAt:(x,z)=>C.gH(x,z),quality:(()=>{const q=String((typeof GFX!=='undefined'&&GFX.level)||'high').toLowerCase();return q[0]==='l'?0:q[0]==='m'?1:2;})(),seed:7420}):null;C.KIT=KIT;
      const HS=(x,z,rot,o)=>{if(KIT)KIT.house(Object.assign({x,z,rot,w:5.4,d:4.8,floors:2,base:'stone',upper:'stone',roof:'gable',roofMat:'slate',roofCol:SLATE,dormers:1,flowers:true,stone:'#b6bdc8',plaster:WALLS[Math.abs(Math.round(x*3+z))%5]},o||{}));};
      const rr=rnd(31);
      /* plants seen through the glass */
      const plants=(g,len,w,n)=>{const im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.6,1),M('#4f8f4a'),n),pm=new THREE.InstancedMesh(new THREE.ConeGeometry(.95,1.7,7),M('#3c7a44'),Math.ceil(n/3)),d=new THREE.Object3D();
        for(let i=0;i<n;i++){d.position.set((rr()-.5)*(len-1.6),.45+rr()*.4,(rr()-.5)*(w-1.6));const k=.7+rr()*1;d.scale.set(k,k*.85,k);d.updateMatrix();im.setMatrixAt(i,d.matrix);}
        for(let i=0;i<pm.count;i++){d.position.set((rr()-.5)*(len-2),1.9+rr()*.8,(rr()-.5)*(w-2.4));d.scale.setScalar(.8+rr()*.6);d.updateMatrix();pm.setMatrixAt(i,d.matrix);}g.add(im,pm);};
      /* one glass hall: stone plinth, arched window walls, a barrel vault with iron ribs, a ridge; ax 'x' or 'z' */
      const hall=(cx,cz,len,w,ax)=>{const g=new THREE.Group();g.position.set(cx,0,cz);if(ax==='z')g.rotation.y=Math.PI/2;R.add(g);const wh=2.7,vh=3.3,y0=.7;
        mesh(g,new THREE.BoxGeometry(len,.1,w-.3),floorM,0,.06,0,{noShadow:true});plants(g,len,w,Math.round(len*1.3));
        for(const s of[-1,1]){mesh(g,new THREE.BoxGeometry(len+.5,y0,.55),SM(len/2,.7),0,y0/2,s*w/2);mesh(g,new THREE.PlaneGeometry(len,wh),archM(Math.round(len/2.3)),0,y0+wh/2,s*w/2,{noShadow:true});mesh(g,new THREE.BoxGeometry(len+.4,.2,.34),iron,0,y0+wh,s*w/2);}
        const v=mesh(g,new THREE.CylinderGeometry(w/2,w/2,len,22,1,true,0,Math.PI),glassM(9,Math.round(len/1.5)),0,y0+wh,0,{rz:Math.PI/2,noShadow:true});v.scale.set(vh/(w/2),1,1);
        for(let i=0;i<=len+.01;i+=len/Math.round(len/3)){const rb=mesh(g,new THREE.TorusGeometry(w/2,.075,6,22,Math.PI),iron,-len/2+i,y0+wh,0,{ry:Math.PI/2,noShadow:true});rb.scale.set(1,vh/(w/2),1);}
        mesh(g,new THREE.BoxGeometry(len,.16,.22),iron,0,y0+wh+vh,0,{noShadow:true});
        for(const s of[-1,1]){const e=mesh(g,new THREE.CircleGeometry(w/2,18,0,Math.PI),glassM(5,3),s*len/2,y0+wh,0,{ry:Math.PI/2,noShadow:true});e.scale.set(1,vh/(w/2),1);mesh(g,new THREE.PlaneGeometry(w,wh),archM(Math.round(w/2.3)),s*len/2,y0+wh/2,0,{ry:Math.PI/2,noShadow:true});}
        if(ax==='z')C.solid(cx-w/2-.3,cz-len/2-.3,cx+w/2+.3,cz+len/2+.3);else C.solid(cx-len/2-.3,cz-w/2-.3,cx+len/2+.3,cz+w/2+.3);};
      /* a round glass house: stone ring, glazed drum, ribbed dome, lantern; big = the town hall dome */
      const rotunda=(x,z,r,big)=>{const g=new THREE.Group();g.position.set(x,0,z);R.add(g);const dh=big?3.6:2.7,y0=big?1:.7;
        mesh(g,new THREE.CylinderGeometry(r+.35,r+.5,y0,28,1,true),stone,0,y0/2,0);mesh(g,new THREE.CylinderGeometry(r-.2,r-.2,.1,24),floorM,0,.06,0,{noShadow:true});plants(g,r*1.3,r*1.3,Math.round(r*3));
        mesh(g,new THREE.CylinderGeometry(r,r,dh,28,1,true),archM(Math.round(r*2.2)),0,y0+dh/2,0,{noShadow:true});mesh(g,new THREE.TorusGeometry(r,.16,6,28),iron,0,y0+dh,0,{rx:Math.PI/2,noShadow:true});
        const dm=mesh(g,new THREE.SphereGeometry(r,30,12,0,Math.PI*2,0,Math.PI/2),glassM(Math.round(r*3.4),6),0,y0+dh,0,{noShadow:true});dm.scale.y=.86;
        for(let i=0;i<(big?8:4);i++){const rb=mesh(g,new THREE.TorusGeometry(r,.085,6,24,Math.PI),iron,0,y0+dh,0,{ry:i/(big?8:4)*Math.PI,noShadow:true});rb.scale.y=.86;}
        const ty=y0+dh+r*.86;mesh(g,new THREE.CylinderGeometry(r*.17,r*.2,r*.22,10,1,true),glassM(8,1),0,ty+r*.08,0,{noShadow:true});const cp=mesh(g,new THREE.SphereGeometry(r*.23,12,8,0,Math.PI*2,0,Math.PI/2),teal,0,ty+r*.19,0);mesh(g,new THREE.CylinderGeometry(.05,.09,r*.28,6),brass,0,ty+r*.19+r*.3,0);
        C.solid(x-r*.8,z-r*.8,x+r*.8,z+r*.8);return g;};
      /* the grand conservatory town hall: north range, two wings, corner rotundas */
      hall(-27,-22,24,9,'x');hall(8,-22,17,9,'x');hall(-35,-15.5,13,8,'z');hall(12.5,-15.5,13,8,'z');
      rotunda(-35,-22,5.2);rotunda(12.5,-22,5.2);rotunda(-35,-8,4.3);rotunda(12.5,-8,4.3);
      {const d=rotunda(-8,-22,7.4,true);const pm=M('#d2c8b0');/* the entrance porch with the town clock */
        mesh(R,new THREE.BoxGeometry(6,4.4,2),pm,-8,2.2,-14.2);mesh(R,new THREE.BoxGeometry(6.6,.35,2.5),stoneD,-8,4.5,-14.2);const pd=mesh(R,new THREE.CylinderGeometry(2.2,2.2,2.1,3,1),pm,-8,5.2,-14.2,{rx:Math.PI/2,rz:Math.PI/2});pd.scale.set(.55,1,1);
        mesh(R,new THREE.PlaneGeometry(1.7,1.7),new THREE.MeshBasicMaterial({map:clockTex()}),-8,5.05,-13.12,{noShadow:true});
        for(const dx of[-1.9,0,1.9]){mesh(R,new THREE.PlaneGeometry(1.2,2.2),M('#3a3128'),-8+dx,1.2,-13.18,{noShadow:true});mesh(R,new THREE.CircleGeometry(.6,12,0,Math.PI),M('#3a3128'),-8+dx,2.3,-13.18,{noShadow:true});}
        for(let i=0;i<3;i++)mesh(R,new THREE.BoxGeometry(6.6-i*.5,.14,.5),stone,-8,.07+i*.14,-12.7+i*-.25,{noShadow:true});C.solid(-11.2,-15.4,-4.8,-13);}
      /* the glass arch over the lake road, with two red banners */
      {const g=new THREE.Group();g.position.set(7.4,0,2);R.add(g);for(const sx of[-1.6,1.6])for(const sz of[-3.4,3.4])mesh(g,new THREE.BoxGeometry(1,3.6,1),stone,sx,1.8,sz);
        const v=mesh(g,new THREE.CylinderGeometry(3.9,3.9,4.2,22,1,true,0,Math.PI),glassM(9,3),0,3.6,0,{rz:Math.PI/2,noShadow:true});v.scale.set(.95,1,1);
        for(const sx of[-2.1,0,2.1]){const rb=mesh(g,new THREE.TorusGeometry(3.9,sx?.16:.09,6,22,Math.PI),iron,sx,3.6,0,{ry:Math.PI/2,noShadow:true});rb.scale.y=.95;}
        for(const sz of[-3.4,3.4])mesh(g,new THREE.PlaneGeometry(.9,2.6),new THREE.MeshLambertMaterial({color:'#b23a2e',side:THREE.DoubleSide}),-2.16,2.1,sz,{ry:Math.PI/2,noShadow:true});
        C.solid(5.2,-2,9.6,-.8);C.solid(5.2,4.8,9.6,6);}
      /* the octagonal square: paving, a pale ring, clipped garden beds, two long pools, the clock tower in its fountain */
      {mesh(R,new THREE.CylinderGeometry(12.6,12.6,.12,8),lift(new THREE.MeshLambertMaterial({map:cobble(7)})),-8,.06,2,{ry:Math.PI/8,noShadow:true});
        mesh(R,new THREE.RingGeometry(5.6,6.3,40),M('#d6cdb8'),-8,.13,2,{rx:-Math.PI/2,noShadow:true});mesh(R,new THREE.RingGeometry(10.4,10.9,8),M('#d6cdb8'),-8,.13,2,{rx:-Math.PI/2,rz:Math.PI/8,noShadow:true});
        for(let i=0;i<8;i++){const a=i/8*6.283+Math.PI/8;if(Math.abs(Math.sin(a))<.25||Math.abs(Math.cos(a))<.25)continue;const x=-8+Math.sin(a)*8.4,z=2+Math.cos(a)*8.4;
          mesh(R,new THREE.BoxGeometry(3.6,.3,1.7),M('#5f9450'),x,.2,z,{ry:a,noShadow:true});mesh(R,new THREE.BoxGeometry(3.9,.18,2),stone,x,.1,z,{ry:a,noShadow:true});for(const k of[-1.1,1.1])mesh(R,new THREE.ConeGeometry(.42,1.3,8),M('#3f7a42'),x+Math.cos(a)*k,.95,z-Math.sin(a)*k);}
        for(const px of[-15.5,-.5]){mesh(R,new THREE.BoxGeometry(5.2,.3,2.2),stone,px,.15,-10.6);mesh(R,new THREE.BoxGeometry(4.6,.06,1.6),water,px,.32,-10.6,{noShadow:true});C.solid(px-2.6,-11.7,px+2.6,-9.5);}
        mesh(R,new THREE.CylinderGeometry(4.7,4.9,.6,24),stone,-8,.3,2);mesh(R,new THREE.CylinderGeometry(4.2,4.2,.08,24),water,-8,.62,2,{noShadow:true});
        mesh(R,new THREE.CylinderGeometry(2.7,2.9,1.2,16),stone,-8,.6,2);mesh(R,new THREE.CylinderGeometry(2.3,2.3,.08,16),water,-8,1.22,2,{noShadow:true});mesh(R,new THREE.CylinderGeometry(1.9,2,1.5,8),M('#cdbf9a'),-8,.75,2);
        for(const [dx,dz] of [[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]]){mesh(R,new THREE.BoxGeometry(.46,6,.46),brass,-8+dx,4.5,2+dz);mesh(R,new THREE.BoxGeometry(.7,.3,.7),brass,-8+dx,1.65,2+dz);}
        for(const [ry,dx,dz] of [[0,0,1.2],[0,0,-1.2],[Math.PI/2,1.2,0],[Math.PI/2,-1.2,0]]){mesh(R,new THREE.TorusGeometry(1.0,.13,6,14,Math.PI),brass,-8+dx,6.2,2+dz,{ry,noShadow:true});mesh(R,new THREE.BoxGeometry(2.6,.22,.22),brass,-8+dx,3.6,2+dz,{ry,noShadow:true});}
        mesh(R,new THREE.BoxGeometry(3.3,.4,3.3),brass,-8,7.6,2);mesh(R,new THREE.BoxGeometry(2.8,2.8,2.8),M('#d9c98e'),-8,9.2,2);
        const cm=new THREE.MeshBasicMaterial({map:clockTex()});for(const [ry,dx,dz] of [[0,0,1.42],[Math.PI,0,-1.42],[Math.PI/2,1.42,0],[-Math.PI/2,-1.42,0]])mesh(R,new THREE.PlaneGeometry(2.3,2.3),cm,-8+dx,9.2,2+dz,{ry,noShadow:true});
        mesh(R,new THREE.BoxGeometry(3.5,.34,3.5),brass,-8,10.75,2);mesh(R,new THREE.CylinderGeometry(1.25,1.4,1.1,8),teal,-8,11.45,2);const cu=mesh(R,new THREE.SphereGeometry(1.6,14,8,0,Math.PI*2,0,Math.PI/2),teal,-8,12,2);cu.scale.y=1.15;mesh(R,new THREE.CylinderGeometry(.05,.1,1.3,6),brass,-8,14.4,2);mesh(R,new THREE.SphereGeometry(.2,8,6),brass,-8,15.1,2);
        C.solid(-12.9,-2.9,-3.1,6.9);}
      /* canal across the south of the square, a bridge, the aqueduct to the lake and the weir, a turning watermill */
      {mesh(R,new THREE.BoxGeometry(60.5,.12,3.2),water,-9.75,.02,16,{noShadow:true});mesh(R,new THREE.BoxGeometry(56,.6,.5),stone,-12,.3,14.2);mesh(R,new THREE.BoxGeometry(56,.6,.5),stone,-12,.3,17.8);C.solid(-40,14.4,-10.6,17.6);C.solid(-5.4,14.4,20.6,17.6);
        for(const z of[14.2,17.8])mesh(R,new THREE.BoxGeometry(4.6,2.6,.55),stone,18.2,-.7,z);for(const x of[17,19.4])mesh(R,new THREE.BoxGeometry(.7,2.4,3.4),stoneD,x,-1.3,16);
        {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([20.5,.06,14.5, 20.5,.06,17.5, 22.3,-1.32,17.7, 22.3,-1.32,14.3, 20.5,.06,14.5, 22.3,-1.32,17.7],3));g.computeVertexNormals();
          FOAM=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:'#dff2f7',transparent:true,opacity:.85,side:THREE.DoubleSide}));R.add(FOAM);}
        mesh(R,new THREE.CircleGeometry(2.2,14),new THREE.MeshBasicMaterial({color:'#dff1f6',transparent:true,opacity:.55}),23.6,-1.36,16,{rx:-Math.PI/2,noShadow:true});
        C.deck(-10.6,14,-5.4,18,.3);for(const z of [14.1,17.9])mesh(R,new THREE.BoxGeometry(5.2,.9,.2),M('#8a6a44'),-8,.8,z);
        const mill=new THREE.Group();mill.position.set(14,0,21.4);R.add(mill);
        WHEEL=new THREE.Group();WHEEL.position.set(0,1.9,-2.7);mill.add(WHEEL);for(let i=0;i<8;i++){const b=mesh(WHEEL,new THREE.BoxGeometry(.22,4,.5),M('#7a5a38'),0,0,0,{noShadow:true});b.rotation.z=i/8*Math.PI;}
        mesh(WHEEL,new THREE.TorusGeometry(2,.1,6,20),iron,0,0,0,{noShadow:true});mesh(WHEEL,new THREE.TorusGeometry(1.1,.07,6,16),iron,0,0,0,{noShadow:true});}
      /* the walled residential quarter south of the canal: a buttressed stone wall, two arched gates, slate-roofed stone houses, two long pools */
      {const wallX=(x1,x2,z,out)=>{const L=x2-x1;mesh(R,new THREE.BoxGeometry(L,2.4,.7),SM(L/2.6,2.4),(x1+x2)/2,1.2,z);mesh(R,new THREE.BoxGeometry(L+.1,.22,.95),stoneD,(x1+x2)/2,2.5,z);for(let x=x1+1.4;x<x2-.6;x+=3.6)mesh(R,new THREE.BoxGeometry(.9,1.9,.6),stoneD,x,.95,z+out*.6);C.solid(x1,z-.45,x2,z+.45);};
        const wallZ=(z1,z2,x,out)=>{const L=z2-z1;mesh(R,new THREE.BoxGeometry(.7,2.4,L),SM(L/2.6,2.4),x,1.2,(z1+z2)/2);mesh(R,new THREE.BoxGeometry(.95,.22,L+.1),stoneD,x,2.5,(z1+z2)/2);for(let z=z1+1.4;z<z2-.6;z+=3.6)mesh(R,new THREE.BoxGeometry(.6,1.9,.9),stoneD,x+out*.6,.95,z);C.solid(x-.45,z1,x+.45,z2);};
        const gate=(x,z)=>{for(const s of[-1,1]){mesh(R,new THREE.BoxGeometry(1.4,3.8,1.4),SM(.6,3.6),x+s*2.5,1.9,z);mesh(R,new THREE.BoxGeometry(1.6,.3,1.6),stoneD,x+s*2.5,3.95,z);C.solid(x+s*2.5-.8,z-.8,x+s*2.5+.8,z+.8);}
          mesh(R,new THREE.BoxGeometry(6.4,1,1.1),SM(2.4,1),x,4.3,z);mesh(R,new THREE.BoxGeometry(6.8,.26,1.4),stoneD,x,4.93,z);mesh(R,new THREE.TorusGeometry(1.8,.34,6,16,Math.PI),stoneD,x,2.6,z,{noShadow:true});};
        wallX(-45.4,-11.1,20.6,-1);wallX(-4.9,10.9,20.6,-1);wallX(-45.4,-11.1,42.8,1);wallX(-4.9,10.9,42.8,1);wallZ(20.6,42.8,-45.4,-1);wallZ(24.2,42.8,10.9,1);gate(-8,20.6);gate(-8,42.8);
        for(const px of[-27,4]){mesh(R,new THREE.BoxGeometry(9,.3,2.6),stone,px<0?px:3,.15,38.6);mesh(R,new THREE.BoxGeometry(8.4,.06,2),water,px<0?px:3,.32,38.6,{noShadow:true});C.solid((px<0?px:3)-4.5,37.3,(px<0?px:3)+4.5,39.9);}}
      if(KIT){[[[-45,2],[-20.4,2],3.4],[[4.4,2],[17,2],3],[[-8,-10.4],[-8,-12.8],3.2],[[-8,18.2],[-8,46],3],[[17,-2],[17,13],2.6],[[-43,31],[9,31],2.8]].forEach(([a,b,w])=>KIT.lane([a,b],{w,wall:false}));
        /* main street: stone town houses north, low shops south that never hide the street */
        HS(14,21.6,0,{w:5.6,d:4.4,floors:2,upper:'stone',dormers:0,flowers:false});/* the watermill */
        HS(-24.4,-3.8,0,{turret:'l',floors:3,w:5});HS(-18.6,-3.8,0,{upper:'plaster',balcony:true,w:5});
        HS(-36,9.8,Math.PI,{floors:1,w:6,d:4.4,upper:'plaster',dormers:0});HS(-27.6,9.8,Math.PI,{floors:1,w:5.2,d:4.4,dormers:0});
        /* inside the wall */
        [[-38,0],[-31.4,1],[-24.8,2],[-18.2,3],[-.6,4],[5.6,5]].forEach(([x,i])=>HS(x,26.6,0,{floors:i%3===1?3:2,upper:i%2?'plaster':'stone',turret:i===2?'r':null,dormers:1+i%2,w:5+(i%2)*.5}));
        /* outside the wall by the lake: red tile roofs */
        HS(17.4,39.4,0,{roofMat:'tile',roofCol:'#a9563e',upper:'plaster'});HS(23.6,41.6,-.4,{roofMat:'tile',roofCol:'#b4654a',floors:3,w:5});HS(-41,-12,Math.PI/2,{roofMat:'tile',roofCol:'#a9563e',upper:'plaster',w:5});
        /* the market on the square */
        KIT.stall(-17.4,9.4,.7,{col:'#c84a3a'});KIT.stall(1.4,9.4,-.7,{col:'#3a7aa8'});KIT.bench(-13.2,-7.4,0);KIT.bench(-2.8,-7.4,0);KIT.bench(-8,12.4,Math.PI);KIT.cart(-18.6,-8.4,.5);KIT.barrel(-15.4,10.6);KIT.barrel(-14.7,11.1);KIT.crate(2.9,11,.7);
        KIT.bench(18.6,5,Math.PI/2);KIT.bench(18.6,10,Math.PI/2);[[18.5,-1.4],[18.5,7.4],[18.5,13],[-18,32.2],[-2,32.2],[-34,32.2],[4,32.2]].forEach(([x,z])=>KIT.lantern(x,z));
        KIT.gateSign('WELCOME TO|COLUMBUS TOWN',-43.6,2,Math.PI/2);}
      /* a glass pavilion on the square's lake side */
      {const g=rotunda(9.6,10.6,3,false);}
      /* watchtower on the wall corner */
      {mesh(R,new THREE.CylinderGeometry(2,2.4,9,14),SM(6,8),-45.2,4.5,20.6);mesh(R,new THREE.CylinderGeometry(2.7,2.3,1.2,14),stoneD,-45.2,9.6,20.6);mesh(R,new THREE.ConeGeometry(2.9,3.2,14),M(SLATE),-45.2,11.8,20.6);C.solid(-47.6,18.2,-42.8,23);}
      /* lakeshore: a quay kerb with lamps, the lighthouse on its round stone bastion, jetties with boats */
      {mesh(R,new THREE.BoxGeometry(.6,1.6,15),stone,19.3,-.2,5.5);
        const lh=new THREE.Group();lh.position.set(25.6,0,31);R.add(lh);mesh(lh,new THREE.CylinderGeometry(4.3,4.6,2.6,22),SM(10,2.4),0,-.7,0);mesh(lh,new THREE.CylinderGeometry(4,4,.1,22),lift(new THREE.MeshLambertMaterial({map:cobble(3)})),0,.62,0,{noShadow:true});mesh(lh,new THREE.TorusGeometry(4.3,.2,6,24),stoneD,0,.75,0,{rx:Math.PI/2,noShadow:true});
        mesh(lh,new THREE.CylinderGeometry(1.25,1.95,10,14),SM(5,9,[204,196,178]),0,5.6,0);for(const y of[3.4,6.8])mesh(lh,new THREE.TorusGeometry(1.62-(y-3.4)*.068,.09,6,16),stoneD,0,y,0,{rx:Math.PI/2,noShadow:true});
        mesh(lh,new THREE.CylinderGeometry(1.9,1.5,.5,14),iron,0,10.8,0);mesh(lh,new THREE.TorusGeometry(1.9,.06,5,16),iron,0,11.6,0,{rx:Math.PI/2,noShadow:true});
        LANTERN=mesh(lh,new THREE.CylinderGeometry(1,1,1.7,12),new THREE.MeshBasicMaterial({color:'#ffe9a0',transparent:true,opacity:.55}),0,11.9,0,{noShadow:true});mesh(lh,new THREE.ConeGeometry(1.5,1.5,12),M('#3f6f68'),0,13.5,0);mesh(lh,new THREE.SphereGeometry(.16,6,5),brass,0,14.35,0);C.solid(21.2,26.6,30,35.4);
        const wood=C.planks(4,12,'#a8804e','#6e4e2e');for(const [z,len] of [[23.4,10],[9.4,10]]){C.bx(R,len,.18,2.2,wood,21.6+len/2,.1,z);C.deck(21.6,z-1.1,21.6+len,z+1.1,.2);for(let i=0;i<4;i++)C.cy(R,.12,2.4,'#5e4430',22.6+i*(len-2)/3,-.9,z+1.05,.15);}
        [[30.5,25,0],[29.6,7.8,.3],[33,11.2,-.2]].forEach(([x,z,ry],i)=>{const b=new THREE.Group();b.position.set(x,-1.2,z);b.rotation.y=ry;R.add(b);const m=mesh(b,new THREE.SphereGeometry(1,12,8),M(['#e8402e','#f2c230','#2e7fb8'][i]),0,0,0);m.scale.set(2.1,.3,.5);});}
      /* the island keep: an original design, square tower, round stair tower with a red cone, low wall */
      {const k=new THREE.Group();k.position.set(ISL.x,2.6,ISL.z);R.add(k);const sm=M('#d8d4c8');
        mesh(k,new THREE.BoxGeometry(4.6,5.4,3.6),sm,0,2.7,0);mesh(k,new THREE.BoxGeometry(5,2.6,4),M(SLATE),0,6.2,0).scale.set(1,1,.6);mesh(k,new THREE.BoxGeometry(2.4,9,2.4),sm,-1.6,4.5,-.4);mesh(k,new THREE.ConeGeometry(2,3,4),M(SLATE),-1.6,10.5,-.4,{ry:Math.PI/4});
        mesh(k,new THREE.CylinderGeometry(1.1,1.2,10.5,14),sm,2.6,5.25,1);mesh(k,new THREE.ConeGeometry(1.5,3,14),M(SLATE),2.6,12,1);mesh(k,new THREE.CylinderGeometry(.8,.85,7,12),sm,-3,3.5,1.6);mesh(k,new THREE.ConeGeometry(1.1,2.2,12),M('#9a3a2a'),-3,8.1,1.6);
        mesh(k,new THREE.BoxGeometry(9,1.4,.6),M('#b9b2a2'),0,.7,3);KEEPLIGHT=mesh(k,new THREE.BoxGeometry(.5,.8,.1),new THREE.MeshBasicMaterial({color:'#ffd27a'}),0,3.4,1.86,{noShadow:true});}
      /* the cable car: a line up the north-west hill with a cabin that rides it */
      {const a=[-43,2.6,-36],b=[-36,15,-48.5];const len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const cab=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,len,4),iron);cab.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);cab.lookAt(b[0],b[1],b[2]);cab.rotateX(Math.PI/2);R.add(cab);
        mesh(R,new THREE.BoxGeometry(.4,6,.4),iron,a[0],a[1]-.3,a[2]);mesh(R,new THREE.BoxGeometry(.4,8,.4),iron,b[0],b[1]-4,b[2]);
        CABIN=new THREE.Group();R.add(CABIN);CABIN.userData={a,b};mesh(CABIN,new THREE.BoxGeometry(1.6,1.2,1.2),M('#e8a02e'),0,-1.1,0);mesh(CABIN,new THREE.BoxGeometry(1.2,.7,1),glassM(2,1),0,-1.1,0,{noShadow:true});mesh(CABIN,new THREE.BoxGeometry(.1,.7,.1),iron,0,-.4,0);}
      /* snowy peaks behind the north and east edges */
      [[-38,-50,10,16],[-16,-51,11,20],[8,-50,9,15],[30,-51,10,18],[-48,-40,7,12],[49,-34,8,14],[50,-8,7,11]].forEach(([x,z,r,h])=>{mesh(R,new THREE.ConeGeometry(r,h,7),M('#7e868c'),x,h/2,z,{noShadow:true});mesh(R,new THREE.ConeGeometry(r*.46,h*.4,7),M('#f2f5f7'),x,h*.8,z,{noShadow:true});});
      /* lamps along the streets, exit signposts at the edges */
      [[-22,3.9],[-30,3.9],[-38,3.9],[-8,24],[-8,36.4],[14,3.9]].forEach(([x,z])=>C.prop('lamp',x,z,{}));
      [[-46,-4,['CABLE-CAR','FOOT'],1.57],[-2,-45,['GLACIER','PASS'],0],[-3.6,46,['FERN','GORGE'],3.14],[44,-30,['LAKE','SHORE'],-1.57]].forEach(([x,z,t,r])=>{try{C.prop('sign',x,z,{text:t,rot:r,w:2.4});}catch(e){}});
      if(KIT){R.add(KIT.finish());KIT.solids.forEach(q=>C.solids.push(q));}},
    targets:(TT,C)=>{TT.push({x:C.CX-41,z:5.4,r:2.2,label:'🚉 Back to Fremantle Station',act:()=>{try{RAIL2.enter('fre');}catch(e){toast('Fremantle Station is not ready',2);}}});
      TT.push({x:C.CX-8,z:8.4,r:2.4,label:'⛲ Clock-tower fountain',act:()=>say([{who:'Kip',text:'A brass clock tower in a fountain, and it keeps real time. The whole square smells of wet stone.'}])});
      TT.push({x:C.CX-8,z:-11.6,r:2.4,label:'🏛️ Conservatory town hall',act:()=>say([{who:'Kip',text:'Glass vaults and a dome, with ferns growing inside. The guild board and the inn will go here.'}])});
      TT.push({x:C.CX+20,z:25.4,r:2.6,label:'💡 Lighthouse',act:()=>say([{who:'Kip',text:'Its lamp comes on at dusk. Across the water there is a keep on a little island.'}])});},
    tick:(dt,t,C,nt)=>{try{if(C.KIT)C.KIT.tick(dt,{dark:typeof nt==='number'?nt:(typeof NIGHT!=='undefined'?NIGHT:0),wind:.4});}catch(e){}try{if(WHEEL)WHEEL.rotation.z-=dt*.9;if(FOAM)FOAM.material.opacity=.7+.15*Math.sin(t*6);if(CABIN){const a=CABIN.userData.a,b=CABIN.userData.b,u=(Math.sin(t*.12)+1)/2;CABIN.position.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u);}
      const n=typeof nt==='number'?nt:(typeof NIGHT!=='undefined'?NIGHT:0);const lk=LK0*(1-.85*Math.min(1,Math.max(0,n)));if(Math.abs(lk-(C.__lk||0))>.004){C.__lk=lk;LIFTS.forEach(m=>m.emissiveIntensity=lk);water.emissiveIntensity=lk;}if(LANTERN)LANTERN.material.opacity=.25+.7*n;if(KEEPLIGHT)KEEPLIGHT.visible=n>.2;}catch(e){}}});
  try{window.__WORLD&&__WORLD.add({id:'col',zone:'col',kind:'town',tier:'free',status:'lab',lab:'?edge=col',soon:'Columbus Town opens soon',unlock:'always',region:'hills',gates:[],name:{en:'Columbus Town',th:'เมืองโคลัมบัส'}});}catch(e){}
  window.__COLUMBUS={live:COLUMBUS_LIVE,C:C0};
}catch(e){console.error('columbus look lab',e);}})();
