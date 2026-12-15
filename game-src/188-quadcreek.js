/* Serpentine: the quad-bike strip becomes a stream and pond with a wooden fishing bridge (Paul, 15 Dec 2026:
   'ตรงพื้นดินที่ quadbike อยู่ให้ทำเป็นลำธารกับแอ่งน้ำแทน แล้วสร้างสะพานไม้เพื่อวิ่งเชื่อมจากพื้นดินจากซ้ายไปทางขวา และให้เป็นจุดตกปลา').
   Look Lab: ?quadcreek (remembered qc-quadcreek, ?noquadcreek clears). It lowers the camp map's ground between the falls pool and the lower
   stream, lays a water sheet in the hollow, a plank bridge (walkable through K.walk/K.h) and a fishing tap point. */
var QUADCREEK_LIVE=false;
(function(){
  const q=location.search+location.hash;if(/[?&#]noquadcreek\b/.test(q))try{localStorage.removeItem('qc-quadcreek');}catch(e){}
  let flag=false;try{flag=!!localStorage.getItem('qc-quadcreek');}catch(e){}
  const QC={on:QUADCREEK_LIVE||/[?&#]quadcreek\b/.test(q)||flag,built:false,CX:46,CZ:10.3,RX:11.5,RZ:3.6,BZ:10.4,BX0:32,BX1:60,BW:.85};window.__QUADCREEK=QC;
  if(/[?&#]quadcreek\b/.test(q))try{localStorage.setItem('qc-quadcreek','1');}catch(e){}
  if(!QC.on)return;
  const sm=t=>t*t*(3-2*t);
  const ell=(lx,lz,k)=>{const a=(lx-QC.CX)/(QC.RX*k),b=(lz-QC.CZ)/(QC.RZ*k);return a*a+b*b;};
  function build(){
    const E=CAMPPARK.E,K=TRIPS.srp&&TRIPS.srp.K;if(!E||!K||QC.built)return;QC.built=true;const S=CAMPPARK.S;
    const lv=(x,z)=>{const v=E.levelAt(x,z);return v==null?null:v;};
    const WN=lv(QC.CX,6)??E.gAt(QC.CX,6)+.5,WS=lv(QC.CX,15)??WN-.5;QC.WN=WN;QC.WS=WS;
    const wl=z=>WN+(WS-WN)*Math.max(0,Math.min(1,(z-7)/8));
    /* 1. the ground: lower it into a hollow */
    const gm=E.LAY.ground.children[0],P=gm.geometry.attributes.position;
    for(let k=0;k<P.count;k++){const x=P.getX(k),z=P.getZ(k),d=ell(x,z,1.35);if(d>=1)continue;
      const e=ell(x,z,1);const w=e<1?1:1-Math.min(1,(Math.sqrt(d)-1/1.35)/(1-1/1.35));const f=e<1?1:sm(Math.max(0,w));
      const tgt=wl(z)-.6-.5*Math.max(0,1-e);P.setY(k,P.getY(k)+(Math.min(P.getY(k),tgt)-P.getY(k))*f);}
    P.needsUpdate=true;gm.geometry.computeVertexNormals();
    /* gAt for the walk height: sample the lowered mesh through the engine's gAt, then take the lower of the two */
    const hole=(lx,lz)=>{const e=ell(lx,lz,1);return e<1?wl(lz)-.6:null;};
    /* 2. water sheet */
    const L2=c=>c.convertSRGBToLinear();const root=new THREE.Group();root.name='quadcreek';root.__pxSkip=1;E.root.add(root);
    const geo=new THREE.CircleGeometry(1,40);geo.rotateX(-Math.PI/2);const wp=geo.attributes.position;
    for(let i=0;i<wp.count;i++){const x=QC.CX+wp.getX(i)*QC.RX*1.04,z=QC.CZ+wp.getZ(i)*QC.RZ*1.04;wp.setXYZ(i,x,wl(z)+.02,z);}
    const wm=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:L2(new THREE.Color(0x2fa7a6)),transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));wm.renderOrder=3;root.add(wm);QC.sheet=wm;wm.visible=!!QC.SHEET;/* Paul, 15 Dec 2026: the blue disc under the bridge; the engine's own water shows through */
    const rg=new THREE.Group();root.add(rg);rg.visible=!!QC.SHEET;QC.rings=[];
    for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.RingGeometry(.9,1,28),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.0,depthWrite:false,side:THREE.DoubleSide}));r.rotation.x=-Math.PI/2;r.renderOrder=4;rg.add(r);QC.rings.push(r);}
    /* 3. bridge */
    const deckY=lx=>{const gA=E.gAt(QC.BX0,QC.BZ),gB=E.gAt(QC.BX1,QC.BZ),mid=wl(QC.BZ)+.55,e0=QC.BX0+4.5,e1=QC.BX1-4.5;
      if(lx<e0)return gA+(mid-gA)*sm(Math.max(0,(lx-QC.BX0)/(e0-QC.BX0)));if(lx>e1)return gB+(mid-gB)*sm(Math.max(0,(QC.BX1-lx)/(QC.BX1-e1)));return mid;};
    QC.deckY=deckY;
    const wood=new THREE.MeshLambertMaterial({color:L2(new THREE.Color(0xb08a62))}),wood2=new THREE.MeshLambertMaterial({color:L2(new THREE.Color(0x9a8468))}),rope=new THREE.MeshLambertMaterial({color:L2(new THREE.Color(0xd9c9a0))});
    const br=new THREE.Group();br.name='plankBridge';root.add(br);const pl=new THREE.BoxGeometry(.4,.1,QC.BW*2),post=new THREE.BoxGeometry(.12,.9,.12),rail=new THREE.BoxGeometry(1,.06,.06);
    const n=Math.round((QC.BX1-QC.BX0)/.44);const mp=new THREE.InstancedMesh(pl,wood,n);const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),U=new THREE.Vector3(1,1,1);
    for(let i=0;i<n;i++){const x=QC.BX0+(i+.5)*(QC.BX1-QC.BX0)/n,y=deckY(x),sl=(deckY(x+.2)-deckY(x-.2))/.4;Q.setFromAxisAngle(new THREE.Vector3(0,0,1),Math.atan(sl));V.set(x,y,QC.BZ+((i*7)%5-2)*.012);mp.setMatrixAt(i,M.compose(V,Q,U));}
    mp.castShadow=mp.receiveShadow=true;br.add(mp);
    for(const sd of [-1,1]){const zz=QC.BZ+sd*(QC.BW+.05);for(let x=QC.BX0+.6;x<=QC.BX1-.5;x+=2.4){const y=deckY(x);const p=new THREE.Mesh(post,wood2);p.position.set(x,y+.45,zz);p.castShadow=true;br.add(p);
        /* piles down into the water */const pil=new THREE.Mesh(new THREE.BoxGeometry(.16,2.2,.16),wood2);pil.position.set(x,y-1.1,zz);br.add(pil);}
      const xs=[];for(let x=QC.BX0+.6;x<=QC.BX1-.5;x+=.6)xs.push(x);for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1],ya=deckY(a)+.78,yb=deckY(b)+.78;const r=new THREE.Mesh(rail,rope);r.scale.x=Math.hypot(b-a,yb-ya);r.position.set((a+b)/2,(ya+yb)/2,zz);r.rotation.z=Math.atan2(yb-ya,b-a);br.add(r);}}
    /* bench-sized landing at the middle, a lantern post and a small sign */
    {const mx=QC.CX,my=deckY(mx);const lp=new THREE.Mesh(new THREE.BoxGeometry(.1,1.5,.1),wood2);lp.position.set(mx+1.4,my+.75,QC.BZ-QC.BW-.05);br.add(lp);
     const lamp=new THREE.Mesh(new THREE.BoxGeometry(.28,.34,.28),new THREE.MeshBasicMaterial({color:0xffd37a}));lamp.position.set(mx+1.4,my+1.62,QC.BZ-QC.BW-.05);br.add(lamp);QC.lamp=lamp;}
    /* 4. walking: the pond blocks everything except the planks */
    const onBr=(lx,lz)=>lx>=QC.BX0-.2&&lx<=QC.BX1+.2&&Math.abs(lz-QC.BZ)<=QC.BW+.15;
    QC.onBr=onBr;/* Paul, 15 Dec 2026 'สะพานเดินแล้วตก': the swim float reads E.inWater, so the deck is dry */{const _iw=E.inWater;E.inWater=function(lx,lz){if(onBr(lx,lz))return false;return _iw.apply(this,arguments);};}const _w=K.walk;K.walk=(x,z)=>{const lx=(x-CAMPPARK.CX)/S,lz=(z-CAMPPARK.CZ)/S;if(ell(lx,lz,1.03)<1&&!onBr(lx,lz))return false;return _w(x,z);};
    const _h=K.h;K.h=(x,z)=>{const lx=(x-CAMPPARK.CX)/S,lz=(z-CAMPPARK.CZ)/S;if(onBr(lx,lz)&&ell(lx,lz,1.2)<1)return S*deckY(lx);const h=hole(lx,lz);if(h!=null)return S*Math.min(h,E.gAt(lx,lz));return _h(x,z);};
    /* 5. fishing spot in the middle of the bridge */
    const [fx,fz]=[CAMPPARK.CX+QC.CX*S,CAMPPARK.CZ+QC.BZ*S];QC.spot={x:fx,z:fz,zone:'srp',name:'the plank bridge',creek:true};
    const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(zoneOf(player.x)==='srp'&&unlocked('fishing'))T.push({x:fx,z:fz,r:1.6,label:'Fish from the plank bridge',act:()=>startFishing(QC.spot)});}catch(e){}return T;};
    QC.tick=t=>{QC.rings.forEach((r,i)=>{const u=((t*.35+i/3)%1);r.position.set(QC.CX+Math.sin(i*2.1)*QC.RX*.45,wl(QC.CZ)+.05,QC.CZ+Math.cos(i*2.1)*QC.RZ*.4);r.scale.setScalar(.3+u*1.6);r.material.opacity=.35*(1-u);});};
  }
  /* build when the camp map exists */
  const _bt0=buildTargets;buildTargets=function(){const T=_bt0.apply(this,arguments);try{if(!QC.built&&CAMPPARK.E&&TRIPS.srp&&TRIPS.srp.K&&zoneOf(player.x)==='srp')build();}catch(e){console.warn('quadcreek',e);}return T;};
  (function loop(){requestAnimationFrame(loop);if(QC.built&&QC.tick&&zoneOf(player.x)==='srp')QC.tick(performance.now()/1000);})();
})();
