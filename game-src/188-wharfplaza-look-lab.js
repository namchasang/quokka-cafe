// ---------- Wharf forecourt (Paul, 13 Dec 2026: 'ลองลบ roundabout ออก แล้วตกแต่งพื้นที่หน้าท่าเรือให้สวยแนวเกาะท่องเที่ยว ขอดู looklab') ----------
// Look Lab ?wharfplaza (or #wharfplaza); WHARFPLAZA_LIVE turns it on for everyone; ?nowharfplaza = off.
// The Island Builder map's turning circle in front of the wharf (doc.culs, the 'roundabout') is dropped before the island is built
// (IBMAP.docHooks, part 188-ibmap), and a holiday-island forecourt is laid between the road end and the wharf boardwalk: limestone
// pavers with a compass mosaic, a carved timber welcome sign, potted palms either side of the boardwalk, shade sails, picnic tables
// under striped umbrellas, a bike rack, a surfboard rack, flower boxes and lantern posts (all Deco Kit pieces, like the Café Builder).
// Kip walks on it (groundY gives the paving height); the big pieces block. It follows the wharf when the Wharf Builder moves it.
var WHARFPLAZA_LIVE=false;
const WPZ={on:(WHARFPLAZA_LIVE||/[?&#]wharfplaza\b/.test(location.search+location.hash))&&!/[?&#]nowharfplaza\b/.test(location.search+location.hash),g:null};window.__WPZ=WPZ;
if(WPZ.on)(()=>{
  const toG=(xb,zb)=>[-38-xb/.855,-.5+zb/.855];
  try{(IBMAP.docHooks=IBMAP.docHooks||[]).push(doc=>{const J=JETTY,jz=(J.z1+J.z2)/2;WPZ.dropped=[];
    doc.culs=(doc.culs||[]).filter(q=>{const g=toG(q.x,q.z),far=Math.hypot(g[0]-J.x2,g[1]-jz)>16;if(!far)WPZ.dropped.push(q);return far;});});}catch(e){console.warn('wharfplaza hook',e);}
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
    const DEP=8,WID=9,c0=[s[0]+ux*(DEP/2-1.2),s[1]+uz*(DEP/2-1.2)];
    const L=(du,dv)=>[c0[0]+ux*du+vx*dv,c0[1]+uz*du+vz*dv];
    const hs=[];for(let du=-DEP/2;du<=DEP/2;du+=1)for(let dv=-WID/2;dv<=WID/2;dv+=1){const q=L(du,dv);hs.push(_gy(q[0],q[1]));}hs.sort((a,b)=>a-b);let top=Math.min(hs[Math.floor(hs.length*.7)]+.16,1.7);/* above the road strip that ran to the old turning circle */
    const G=new THREE.Group();G.name='wharfplaza';G.__islKeep=1;G.position.set(c0[0],top,c0[1]);G.rotation.y=-Math.atan2(uz,ux);scene.add(G);built=G;WPZ.g=G;
    /* paving: slab with a rounded limestone edge, mosaic in the middle */
    const tx=paverTex();tx.repeat.set(WID/2.2,DEP/2.2);
    const sl=new THREE.Mesh(new THREE.BoxGeometry(DEP,.5,WID),[M('#bfae8c'),M('#bfae8c'),new THREE.MeshLambertMaterial({map:tx}),M('#bfae8c'),M('#bfae8c'),M('#bfae8c')]);sl.position.y=-.25;sl.receiveShadow=true;G.add(sl);
    [-1,1].forEach(sd=>{const k=new THREE.Mesh(new THREE.BoxGeometry(DEP,.16,.28),M('#f0e8d6'));k.position.set(0,.04,sd*(WID/2-.14));k.receiveShadow=true;G.add(k);});
    const ro=new THREE.Mesh(new THREE.CircleGeometry(1.7,40),new THREE.MeshLambertMaterial({map:roseTex()}));ro.rotation.x=-Math.PI/2;ro.position.set(.3,.012,0);ro.receiveShadow=true;G.add(ro);
    slab={c0,ux,uz,vx,vz,DEP,WID,top};
    /* pieces from the Deco Kit (local frame: +x inland, z along the shore) */
    const DK=DECOKIT.create({gammaOut:true});
    const put=(k,lx,lz,rot,col,sc,opt,solid)=>{let g;try{g=DK.build(k,col||(DECOKIT.KINDS[k]&&DECOKIT.KINDS[k].def),opt);}catch(e){return null;}
      g.position.set(lx,0,lz);g.rotation.y=rot||0;if(sc)g.scale.setScalar(sc);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});G.add(g);
      if(solid){const w=L(lx,lz);const r=solid;const cbox={x1:w[0]-r,x2:w[0]+r,z1:w[1]-r,z2:w[1]+r};colliders.push(cbox);cols.push(cbox);}return g;};
    /* the boardwalk comes in at lx -DEP/2, lz 0: palms either side of it */
    put('palm',-DEP/2+.7,-2.3,0,null,1.15,null,.45);put('palm',-DEP/2+.7,2.3,0,null,1.15,null,.45);
    put('flowers',-DEP/2+.6,-3.6,Math.PI/2,'#e65a7a');put('flowers',-DEP/2+.6,3.6,Math.PI/2,'#f0a030');
    /* welcome sign facing the camera, on the shore side corner */
    const sg=put('signwood',DEP/2-1.2,-WID/2+1.2,0,'#8a5a32',1.25,{text:'ROTTNEST ISLAND',sub:'Welcome · Main Jetty'},.35);if(sg){sg.rotation.y=-G.rotation.y+(WPZ.signRot||0);sg.scale.x*=-1;}/* face the camera (south); the island scene is mirrored */
    /* shade sails over two picnic tables */
    const sail=(cx,cz,col)=>{const P=[[cx-1.6,cz-1.4,2.9],[cx+1.7,cz-1.1,2.5],[cx,cz+1.8,2.7]];P.forEach(q=>{const po=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,q[2]+.1,8),M('#e8e6e0'));po.position.set(q[0],q[2]/2,q[1]);po.castShadow=true;G.add(po);});
      const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.Float32BufferAttribute([P[0][0],P[0][2]-.05,P[0][1],P[1][0],P[1][2]-.05,P[1][1],P[2][0],P[2][2]-.05,P[2][1]],3));gm.computeVertexNormals();
      const sm=new THREE.Mesh(gm,new THREE.MeshLambertMaterial({color:new THREE.Color(col),side:THREE.DoubleSide}));sm.castShadow=true;G.add(sm);};
    put('picnic',2.4,3.1,Math.PI/2,'#b07c4c',null,null,.8);put('umbn',2.4,3.1,0,'#3aa3a8',null,null,.15);
    put('picnic',2.4,-2.9,Math.PI/2,'#b07c4c',null,null,.8);put('umbn',2.4,-2.9,0,'#e24a4a',null,null,.15);
    /* bikes and boards by the road end, lanterns on the corners, flower boxes along the road side */
    put('bikes',DEP/2-.6,-.2,Math.PI/2,'#2e7d8c',null,null,.6);put('surf',-1.4,WID/2-.6,-Math.PI/2,null,null,null,.5);
    [[-DEP/2+.4,-WID/2+.4],[-DEP/2+.4,WID/2-.4],[DEP/2-.4,-WID/2+.4],[DEP/2-.4,WID/2-.4]].forEach(q=>put('lantern',q[0],q[1],0,null,null,null,.18));
    put('planter',.9,-WID/2+.6,0,'#c4683e',null,null,.4);
    put('icebox',-1.6,-2.2,Math.PI/2,'#3aa3a8');put('icebox',-1.6,2.2,-Math.PI/2,'#e0a83a');
    try{IBMAP.keepClear(c0[0],c0[1],Math.hypot(DEP,WID)/2+.5);}catch(e){}
    WPZ.W=W;return true;}
  /* walk on the paving */
  const inSlab=(x,z)=>{if(!slab)return false;const dx=x-slab.c0[0],dz=z-slab.c0[1],lu=dx*slab.ux+dz*slab.uz,lv=dx*slab.vx+dz*slab.vz;return Math.abs(lu)<=slab.DEP/2&&Math.abs(lv)<=slab.WID/2;};
  const _gy=groundY;groundY=function(x,z){if(x<99.5&&inSlab(x,z)){const h=_gy(x,z);return Math.max(h,slab.top);}return _gy(x,z);};
  (function wait(){try{if(running&&typeof IBMAP!=='undefined'&&IBMAP.done&&window.__WHARF2&&__WHARF2.W&&WPZ.W!==__WHARF2.W)build();}catch(e){console.warn('wharfplaza',e);}setTimeout(wait,1200);})();
  let lt=0;(function vis(){requestAnimationFrame(vis);if(!built)return;let on=true;try{on=zoneOf(camTarget.x)==='island';}catch(e){}built.visible=on;})();
})();
