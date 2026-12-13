// ---------- Quokka Village (inland bush, where quokkas gather most) ----------
const VILLAGE={x:24,z:5};
(()=>{const V=VILLAGE;const plaza=new THREE.Mesh(new THREE.CircleGeometry(2.1,24),lmat(pathC,[2,2]));plaza.rotation.x=-Math.PI/2;plaza.position.set(V.x,groundY(V.x,V.z)+.03,V.z);plaza.receiveShadow=true;scene.add(plaza);
  // campfire
  for(let i=0;i<5;i++){const a=i/5*6.283;const st=new THREE.Mesh(new THREE.DodecahedronGeometry(.13),new THREE.MeshLambertMaterial({color:0x9a958a}));st.position.set(V.x+Math.cos(a)*.38,groundY(V.x,V.z)+.08,V.z+Math.sin(a)*.38);scene.add(st);}
  [0,1.2].forEach(a=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.6,6),new THREE.MeshLambertMaterial({color:0x6b4428}));l.rotation.z=Math.PI/2;l.rotation.y=a;l.position.set(V.x,groundY(V.x,V.z)+.1,V.z);scene.add(l);});
  const fc=mk(12,16),fx=fc.getContext('2d');[['#ff8a2a',[[3,6,6,10]]],['#ffd34d',[[4,9,4,7]]],['#fff3c0',[[5,12,2,3]]]].forEach(([c,rs])=>{fx.fillStyle=c;rs.forEach(q=>fx.fillRect(...q));});fx.fillStyle='#ff8a2a';fx.fillRect(5,3,2,3);fx.fillRect(2,8,1,4);fx.fillRect(9,7,1,5);
  const fire=new THREE.Mesh(new THREE.PlaneGeometry(.45,.6),new THREE.MeshBasicMaterial({map:ctex(fc),transparent:true,alphaTest:.3,side:THREE.DoubleSide}));fire.geometry.translate(0,.3,0);fire.position.set(V.x,groundY(V.x,V.z)+.05,V.z);scene.add(fire);BB.push(fire);window.__vfire=fire;
  col(V.x-.45,V.z-.45,V.x+.45,V.z+.45);
  // teepees
  const tp=(c1,c2)=>{const c=mk(32,32),x=c.getContext('2d');x.fillStyle='#efe2c4';x.fillRect(0,0,32,32);x.fillStyle=c1;x.fillRect(0,10,32,3);x.fillRect(0,22,32,2);x.fillStyle=c2;for(let i=0;i<32;i+=4){x.fillRect(i,14,2,2);x.fillRect(i+2,18,2,2);}x.fillStyle='#d8c8a4';for(let i=0;i<40;i++)x.fillRect(Math.random()*32|0,Math.random()*32|0,1,1);return ctex(c);};
  [[-3.4,-1.2,'#c8344a','#2f78a8'],[-2.6,2.2,'#3e7d5c','#e8a33a'],[3.2,2.4,'#9478d4','#ef7d5e']].forEach(([dx,dz,c1,c2])=>{const x=V.x+dx,z=V.z+dz,gy=groundY(x,z);const cone=new THREE.Mesh(new THREE.ConeGeometry(.95,2.2,10,1,true),new THREE.MeshLambertMaterial({map:tp(c1,c2),side:THREE.DoubleSide}));cone.position.set(x,gy+1.1,z);cone.castShadow=true;scene.add(cone);
    for(let i=0;i<4;i++){const a=i/4*6.283+.4;const pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.7,5),new THREE.MeshLambertMaterial({color:0x6b4428}));pole.position.set(x+Math.cos(a)*.12,gy+2.35,z+Math.sin(a)*.12);pole.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4);scene.add(pole);}
    const door=new THREE.Mesh(new THREE.PlaneGeometry(.5,.8),new THREE.MeshLambertMaterial({color:0x3a2a20,side:THREE.DoubleSide}));door.position.set(x,gy+.4,z+.62);door.rotation.x=-.36;scene.add(door);col(x-.7,z-.7,x+.7,z+.7);});
  // Spanish colonial cottages, like old Fremantle
  const arch=()=>{const c=mk(16,24),x=c.getContext('2d');x.fillStyle='#5a3a22';x.beginPath();x.moveTo(1,24);x.lineTo(1,8);x.arc(8,8,7,Math.PI,0);x.lineTo(15,24);x.fill();x.fillStyle='#7a5032';x.fillRect(3,10,10,13);x.fillStyle='#ffd34d';x.fillRect(11,16,1,1);return ctex(c);};
  [[3.6,-1.6],[0,-3],[-0.2,3.4]].forEach(([dx,dz],i)=>{const x=V.x+dx,z=V.z+dz,gy=groundY(x,z);const g=bld(x,z,2.1,1.6,1.5,'#f6f0e2',{win:false,roof:'#c2603a',roofH:.65,noCol:true});g.position.y=gy;
    const d=new THREE.Mesh(new THREE.PlaneGeometry(.55,.85),new THREE.MeshLambertMaterial({map:arch(),transparent:true,alphaTest:.5}));d.position.set(0,.43,.81);g.add(d);// door, windows and pot ride with the cottage (the island warp moved them apart)
    [-.65,.65].forEach(o=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(.32,.42),new THREE.MeshLambertMaterial({color:0x2f78a8}));w.position.set(o,.85,.81);g.add(w);const s=new THREE.Mesh(new THREE.PlaneGeometry(.12,.44),new THREE.MeshLambertMaterial({color:0x3e7d5c}));s.position.set(o-.24,.85,.812);g.add(s);});
    const pot=new THREE.Mesh(new THREE.CylinderGeometry(.14,.1,.22,8),new THREE.MeshLambertMaterial({color:0xc2603a}));pot.position.set(.42,.11,.98);g.add(pot);col(x-1.05,z-.8,x+1.05,z+.8);});
  signPost(V.x-1.4,V.z+4.4,makeSign(['QUOKKA','VILLAGE'],48,20,'#5a3a22','#f5ecd8'),1.1,.5);})();
const VILLAGE_ELDER={x:VILLAGE.x+1.5,z:VILLAGE.z+.6};
// Paul (Nov 2026): a pine forest in and around Quokka Village. Placed after the island grows (world spacing), on open grass only:
// clear of the plaza, cottages, teepees, paths, the railway and water. The 3D tree layer turns each one into a leaf-card pine.
islandLate(()=>{const V=VILLAGE,PV=treeVariants.find(v=>v.w<3.2)||treeVariants[treeVariants.length-1],r=mulberry32(2611);let n=0;
  const railD=(x,z)=>{const R=typeof WEST!=='undefined'&&WEST.rail;if(!R)return 99;let d=99;for(let k=1;k<R.length;k++)d=Math.min(d,segD(x,z,R[k-1][0],R[k-1][1],R[k][0],R[k][1]));return d;};
  for(let i=0;i<3000&&n<70;i++){const a=r()*6.283,d=3.4+Math.sqrt(r())*14,x=V.x+Math.cos(a)*d,z=V.z+Math.sin(a)*d;
    if(railD(x,z)<3.2||trees.some(t=>t.m.visible!==false&&Math.hypot(x-t.m.position.x,z-t.m.position.z)<1.7))continue;
    if(!islSiteOK(x,z,.3,.3,{path:1.1,land:1.4,pad:.7}))continue;
    const s=.85+r()*.5;const g=new THREE.PlaneGeometry(PV.w*1.2*s,PV.h*1.25*s);g.translate(0,PV.h*1.25*s/2,0);const m=new THREE.Mesh(g,PV.m);m.customDepthMaterial=PV.d;m.castShadow=true;m.position.set(x,0,z);if(r()<.5)m.scale.x=-1;scene.add(m);BB.push(m);
    trees.push({x,z,m,v:PV,fade:false,pine:1});col(x-.2,z-.1,x+.2,z+.1);n++;}
  VILLAGE.pines=n;});

const elder=spriteMesh(quokkaFrames('#f5ecd8',.82),1.05,1.05);elder.position.set(VILLAGE_ELDER.x,groundY(VILLAGE_ELDER.x,VILLAGE_ELDER.z),VILLAGE_ELDER.z);scene.add(elder);blob(.8).position.set(VILLAGE_ELDER.x,groundY(VILLAGE_ELDER.x,VILLAGE_ELDER.z)+.03,VILLAGE_ELDER.z);
// ---------- café cash register with card reader ----------
const REG={x:3.35,z:-2.55};
(()=>{box(.62,.9,.62,lmat(counterC,[1,1]),REG.x,.45,REG.z);box(.42,.14,.3,new THREE.MeshLambertMaterial({color:0x2a2a30}),REG.x-.05,.97,REG.z);
  const t=new THREE.Group();const body=new THREE.Mesh(new THREE.BoxGeometry(.16,.06,.26),new THREE.MeshLambertMaterial({color:0x1d1d24}));t.add(body);const scr=new THREE.Mesh(new THREE.PlaneGeometry(.12,.09),new THREE.MeshBasicMaterial({color:0x4a7aa8}));scr.rotation.x=-Math.PI/2+.5;scr.position.set(0,.04,-.05);t.add(scr);t.position.set(REG.x+.15,.95,REG.z+.18);t.rotation.x=.25;scene.add(t);window.__eftScr=scr;
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(.55,.2),new THREE.MeshBasicMaterial({map:makeSign(['TAP HERE'],40,10,'#1d3a6e','#ffffff')}));sg.position.set(REG.x,.62,REG.z+.315);scene.add(sg);col(REG.x-.31,REG.z-.31,REG.x+.31,REG.z+.31);})();
let eftFlash=0;
