// ---------- Wharf forecourt (Paul, 13 Dec 2026: 'ลองลบ roundabout ออก แล้วตกแต่งพื้นที่หน้าท่าเรือให้สวยแนวเกาะท่องเที่ยว ขอดู looklab') ----------
// Look Lab ?wharfplaza (or #wharfplaza); WHARFPLAZA_LIVE turns it on for everyone; ?nowharfplaza = off.
// The Island Builder map's turning circle in front of the wharf (doc.culs, the 'roundabout') is dropped before the island is built
// (IBMAP.docHooks, part 188-ibmap), and a holiday-island forecourt is laid between the road end and the wharf boardwalk: limestone
// pavers with a compass mosaic, a carved timber welcome sign, flower boxes either side of the boardwalk, a bike rack, a surfboard rack, flower boxes and lantern posts (all Deco Kit pieces, like the Café Builder).
// Kip walks on it (groundY gives the paving height); the big pieces block. It follows the wharf when the Wharf Builder moves it.
var WHARFPLAZA_LIVE=true;/* live 13 Dec 2026 'ขึ้นเกมได้: wharfplaza' */
const WPZ={treeR:11,grassD:4.4,on:(WHARFPLAZA_LIVE||/[?&#]wharfplaza\b/.test(location.search+location.hash))&&!/[?&#]nowharfplaza\b/.test(location.search+location.hash),g:null};window.__WPZ=WPZ;
if(WPZ.on)(()=>{
  const toG=(xb,zb)=>[-38-xb/.855,-.5+zb/.855];
  try{(IBMAP.docHooks=IBMAP.docHooks||[]).push(doc=>{const J=JETTY,jz=(J.z1+J.z2)/2;WPZ.dropped=[];
    doc.culs=(doc.culs||[]).filter(q=>{const g=toG(q.x,q.z),far=Math.hypot(g[0]-J.x2,g[1]-jz)>16;if(!far)WPZ.dropped.push(q);return far;});
    /* no trees on the forecourt (Paul, 13 Dec 2026: 'ลบ ... ต้นไม้ออก') */WPZ.droppedTrees=[];let C=null;try{C=JSON.parse(localStorage.getItem('qc-wpz-c')||'null');}catch(e){}doc.trees=(doc.trees||[]).filter(q=>{const g=toG(q.x,q.z),far=Math.hypot(g[0]-J.x2,g[1]-jz)>WPZ.treeR&&!(C&&Math.hypot(g[0]-C[0],g[1]-C[1])<C[2]);if(!far)WPZ.droppedTrees.push(q.k);return far;});});}catch(e){console.warn('wharfplaza hook',e);}
  /* limestone pavers in a running bond, a little warm variation, plus a compass-rose mosaic for the middle */
  function paverTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#cdbd9c';x.fillRect(0,0,256,256);
    const C=['#ece1c8','#e4d6b6','#efe6d2','#dccbaa','#e8dcc0'];let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let row=0;row<8;row++){const off=row%2?32:0;for(let col=-1;col<5;col++){const px=col*64+off,py=row*32;x.fillStyle=C[Math.floor(r()*C.length)];x.fillRect(px+2,py+2,60,28);
      x.fillStyle='rgba(120,100,70,.08)';for(let k=0;k<6;k++)x.fillRect(px+4+r()*54,py+4+r()*22,2,2);}}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;return t;}
  function roseTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),m=128;
    x.fillStyle='#e8dcc0';x.beginPath();x.arc(m,m,124,0,7);x.fill();x.lineWidth=10;x.strokeStyle='#c4683e';x.beginPath();x.arc(m,m,116,0,7);x.stroke();
    x.lineWidth=4;x.strokeStyle='#2e7d8c';x.beginPath();x.arc(m,m,100,0,7);x.stroke();
    for(let k=0;k<8;k++){const a=k*Math.PI/4,L=k%2?62:96,w=k%2?12:20;x.fillStyle=k%2?'#2e7d8c':(k%4?'#e0a83a':'#c4683e');x.beginPath();x.moveTo(m+Math.cos(a)*L,m+Math.sin(a)*L);
      x.lineTo(m+Math.cos(a+Math.PI/2)*w,m+Math.sin(a+Math.PI/2)*w);x.lineTo(m,m);x.lineTo(m+Math.cos(a-Math.PI/2)*w,m+Math.sin(a-Math.PI/2)*w);x.closePath();x.fill();}
    x.fillStyle='#f4ecd8';x.beginPath();x.arc(m,m,14,0,7);x.fill();x.fillStyle='#c4683e';x.beginPath();x.arc(m,m,7,0,7);x.fill();
    return new THREE.CanvasTexture(c);}
  const M=c=>new THREE.MeshLambertMaterial({color:new THREE.Color(c)});
  let built=null,slab=null,cols=[];
  function clear(){if(built){scene.remove(built);built=null;}cols.forEach(c=>{const i=colliders.indexOf(c);if(i>=0)colliders.splice(i,1);});cols=[];slab=null;}
  function build(){const W=__WHARF2&&__WHARF2.W,p=__WHARF2&&__WHARF2.p;if(!W||!p)return false;clear();
    const s=W.spots.shore,ux=-Math.cos(p.a),uz=-Math.sin(p.a),vx=-uz,vz=ux;/* u: inland from the wharf, v: along the shore */
    /* only over the white sand (Paul, 13 Dec 2026: 'ให้ถึงแค่แนวหาดทรายสีขาว ไม่ล้ำเข้ามาถึงร้าน cafe'): from just above the waterline to where the grass starts */
    const LD=(u)=>{try{return IBMAP.landD(s[0]+ux*u,s[1]+uz*u);}catch(e){return 3;}};
    let uIn=0;while(uIn<2.5&&LD(uIn+.25)<WPZ.grassD)uIn+=.25;let uSea=uIn-1;while(uSea>-6&&LD(uSea-.25)>.9)uSea-=.25;
    const DEP=Math.max(3.5,uIn-uSea),WID=7,cu=(uIn+uSea)/2,c0=[s[0]+ux*cu,s[1]+uz*cu];WPZ.span=[uSea,uIn];
    const L=(du,dv)=>[c0[0]+ux*du+vx*dv,c0[1]+uz*du+vz*dv];
    const hs=[];for(let du=-DEP/2;du<=DEP/2;du+=1)for(let dv=-WID/2;dv<=WID/2;dv+=1){const q=L(du,dv);hs.push(_gy(q[0],q[1]));}hs.sort((a,b)=>a-b);let top=Math.min(hs[hs.length-1]+.06,1.7);/* above the road strip that ran to the old turning circle */
    const G=new THREE.Group();G.name='wharfplaza';G.__islKeep=1;G.position.set(c0[0],top,c0[1]);G.rotation.y=-Math.atan2(uz,ux);scene.add(G);built=G;WPZ.g=G;
    /* paving: slab with a rounded limestone edge, mosaic in the middle */
    const tx=paverTex();tx.repeat.set(WID/2.2,DEP/2.2);
    const sl=new THREE.Mesh(new THREE.BoxGeometry(DEP,1.2,WID),[M('#bfae8c'),M('#bfae8c'),new THREE.MeshLambertMaterial({map:tx}),M('#bfae8c'),M('#bfae8c'),M('#bfae8c')]);sl.position.y=-.6;sl.receiveShadow=true;G.add(sl);
    [-1,1].forEach(sd=>{const k=new THREE.Mesh(new THREE.BoxGeometry(DEP,.16,.28),M('#f0e8d6'));k.position.set(0,.04,sd*(WID/2-.14));k.receiveShadow=true;G.add(k);});
    const ro=new THREE.Mesh(new THREE.CircleGeometry(Math.min(1.5,DEP/2-.5),40),new THREE.MeshLambertMaterial({map:roseTex()}));ro.rotation.x=-Math.PI/2;ro.position.set(0,.012,0);ro.receiveShadow=true;G.add(ro);
    slab={c0,ux,uz,vx,vz,DEP,WID,top};WPZ.slab=slab;try{localStorage.setItem('qc-wpz-ib',JSON.stringify({c:c0,u:[ux,uz],dep:DEP,wid:WID}));}catch(e){}/* the Island Builder draws it too */
    /* the boardwalk's rope posts and ropes stop at the paving (Paul, 13 Dec 2026: 'เอารั้วของทางเดินไม้ wharf ที่ซ้อนกับพื้นของ wharf plaza ออก') */
    try{const WR=__WHARF2.W&&__WHARF2.W.root;if(WR){WR.updateMatrixWorld(true);const v=new THREE.Vector3();let n=0;
      WR.traverse(o=>{if(!o.isMesh||!o.geometry)return;const g=o.geometry,P=g.parameters||{};
        const rope=g.type==='TubeGeometry',post=g.type==='CylinderGeometry'&&Math.abs((P.height||0)-.7)<.02&&(P.radiusTop||1)<.065;if(!rope&&!post)return;
        if(!g.boundingSphere)g.computeBoundingSphere();v.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);if(o.parent)scene.worldToLocal(v);
        const dx=v.x-c0[0],dz=v.z-c0[1],lu=dx*ux+dz*uz,lv=dx*vx+dz*vz;if(Math.abs(lu)<=DEP/2+.5&&Math.abs(lv)<=WID/2+.5){o.visible=false;o.__wpzHid=1;n++;}});
      WPZ.hidRopes=n;}}catch(e){console.warn('wpz ropes',e);}
    /* pieces from the Deco Kit (local frame: +x inland, z along the shore) */
    const DK=DECOKIT.create({gammaOut:true});
    const put=(k,lx,lz,rot,col,sc,opt,solid)=>{let g;try{g=DK.build(k,col||(DECOKIT.KINDS[k]&&DECOKIT.KINDS[k].def),opt);}catch(e){return null;}
      g.position.set(lx,0,lz);g.rotation.y=rot||0;if(sc)g.scale.setScalar(sc);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});G.add(g);
      if(solid){const w=L(lx,lz);const r=solid;const cbox={x1:w[0]-r,x2:w[0]+r,z1:w[1]-r,z2:w[1]+r};colliders.push(cbox);cols.push(cbox);}return g;};
    /* the boardwalk comes in at lx -DEP/2, lz 0; no tables, umbrellas, palms or flower boxes (Paul, 13 Dec 2026) */
    [[-DEP/2+.35,-WID/2+.35],[-DEP/2+.35,WID/2-.35],[DEP/2-.35,-WID/2+.35],[DEP/2-.35,WID/2-.35]].forEach(q=>put('lantern',q[0],q[1],0,null,null,null,.18));
    put('bikes',.2,WID/2-.55,0,'#2e7d8c',null,null,.6);put('surf',.2,-WID/2+.55,Math.PI,null,null,null,.5);
    put('icebox',DEP/2-.6,WID/2-1.6,-Math.PI/2,'#3aa3a8');
    try{IBMAP.keepClear(c0[0],c0[1],Math.hypot(DEP,WID)/2+1.5);}catch(e){}
    /* builder trees on the forecourt (Paul, 13 Dec 2026: 'ลบต้นไม้ในรูปออก'): remember where it is so the doc hook drops them, rebuild the island once if any stand there now */
    try{const R=Math.hypot(DEP,WID)/2+2;localStorage.setItem('qc-wpz-c',JSON.stringify([c0[0],c0[1],R]));
      const hit=(IBMAP.doc.trees||[]).some(q=>{const g=IBMAP.toGame(q.x,q.z);return Math.hypot(g[0]-c0[0],g[1]-c0[1])<R;});
      if(hit&&!WPZ.reloaded&&IBMAP.reload){WPZ.reloaded=1;setTimeout(()=>{try{IBMAP.reload();}catch(e){}},300);}}catch(e){}
    WPZ.W=W;return true;}
  /* walk on the paving */
  const inSlab=(x,z)=>{if(!slab)return false;const dx=x-slab.c0[0],dz=z-slab.c0[1],lu=dx*slab.ux+dz*slab.uz,lv=dx*slab.vx+dz*slab.vz;return Math.abs(lu)<=slab.DEP/2&&Math.abs(lv)<=slab.WID/2;};
  const _gy=groundY;groundY=function(x,z){if(x<99.5&&inSlab(x,z)){const h=_gy(x,z);return Math.max(h,slab.top);}return _gy(x,z);};
  /* only the forecourt's own pieces block on the paving: an invisible collider of the old hidden island scenery sat on the compass rose (Paul, 13 Dec 2026: 'เดินผ่านลายวงกลมบนพื้นได้ ตอนนี้เหมือนติดอะไรซักอย่าง') */
  const hitCol=(x,z)=>{try{for(const o of cols)if(x>o.x1-.15&&x<o.x2+.15&&z>o.z1-.15&&z<o.z2+.15)return true;}catch(e){}return false;};
  const _bl=blocked;blocked=function(x,z){if(x<99.5&&inSlab(x,z))return hitCol(x,z);return _bl(x,z);};
  (function wait(){try{if(running&&typeof IBMAP!=='undefined'&&IBMAP.done&&window.__WHARF2&&__WHARF2.W&&WPZ.W!==__WHARF2.W)build();}catch(e){console.warn('wharfplaza',e);}setTimeout(wait,1200);})();
  let lt=0;(function vis(){requestAnimationFrame(vis);if(!built)return;let on=true;try{on=zoneOf(camTarget.x)==='island';}catch(e){}built.visible=on;})();
})();
