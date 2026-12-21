// Sylvara • local Y up, face +Z. Rigid shell plates follow articulated pivots.
export function queen(T){
 const root=new T.Group(), parts=[],legs=[],night=0x281639,plum=0x663e89,gold=0xf2ad55,milk=0xffe6e6,jade=0x62ffcb;
 const joint=(name,p,x,y,z)=>{const o=new T.Group();o.name=name;o.position.set(x,y,z);p.add(o);return o};
 function plate(p,c,x,y,z,w,h,d,a=0,type=0){
  const o=joint('shell',p,x,y,z);o.rotation.z=a;o.scale.set(w,h,d);parts.push({o,c,type});return o
 }
 const body=joint('Thorax',root,0,1.52,0),head=joint('Mask',body,0,.28,.97);
 plate(body,night,0,0,0,1.18,.86,1.25);
 const sac=joint('Abdomen',body,0,.6,-1.34);
 plate(sac,plum,0,0,0,1.41,1.36,1.65);
 for(let i=0;i<12;i++){
  const f=joint('Filigree',sac,0,0,0);f.rotation.y=i*Math.PI/6;
  plate(f,gold,0,0,0,.028,1.391,1.69).scale.z*=1-.145*Math.sin(f.rotation.y)**2;
  plate(f,0xcd8cff,0,1.24,.67,.123,.26,.12,0,1).rotation.x=.5;
 }
 plate(head,milk,0,0,0,1.13,.86,.92);
 for(const s of [-1,1]){
  for(let i=0;i<6;i++)plate(head,i%2?0xffe2cd:0xc69cbd,s*(.56+i*.115),-.65+i*.15,-.16,.26,.64,.36,-s*(.68+i*.19),1);
  for(const [x,y,z,r] of [[.47,.03,.77,.315],[.23,.416,.77,.114],[.515,.423,.67,.093]]){
   plate(head,night,s*x,y,z,r*1.09,r*1.25,r,-s*.55);
   plate(head,jade,s*x,y,z+.075,r*.84,r,r,-s*.55);
   plate(head,night,s*x,y,z+r+.066,r*.23,r*.65,r*.12);
   plate(head,0xffffff,s*x-.05,y+.09,z+r+.08,.056,.056,.043);
  }
  plate(head,plum,s*.38,-.56,.79,.154,.377,.155,s*.38,2);
  plate(head,gold,s*.38,-.46,.8,.18,.065,.175,s*.38);
 }
 for(let i=-3;i<=3;i++){
  const h=.71-.118*Math.abs(i),x=i*.307;
  plate(head,gold,x,.73,.44-x*x*.31,.254,.37,.17,-x*.67,1);
  plate(head,0xdc84ff,x,.91+h*.45,.46-x*x*.31,.149,h,.138,-x*.67,1);
  plate(head,gold,x,.67,.59-x*x*.31,.145,.12,.09);
 }
 plate(head,0xb94bea,0,.255,.921,.122,.27,.111,0,1);
 for(const s of [-1,1])for(let i=0;i<4;i++){
  const hip=joint('Hip.'+s+'.'+i,body,s*.67,0,.74-i*.58);
  const yaw=.88-i*.565;
  hip.rotation.y=-s*yaw;
  const knee=joint('Knee.'+s+'.'+i,hip,1.84*s,1.13,0);
  plate(hip,night,.92*s,.565,0,.243,1.187,.23,-s*1.02);
  plate(hip,plum,.98*s,.65,0,.19,1.09,.227,-s*1.02);
  plate(knee,gold,0,0,0,.267,.267,.267);
  plate(knee,0xdd81ff,0,.163,0,.136,.34,.136,-s*.45,1);
  plate(knee,night,.53*s,-1.29,0,.245,1.5,.222,s*.38,2);
  for(let j=0;j<3;j++)plate(knee,gold,s*(.082+j*.268),-.2-j*.65,0,.252-j*.055,.058,.245-j*.055,s*.38);
  legs.push({hip,knee,yaw,s,i});
 }
 return {root,parts,pose(t,b,cast,death=0){
  const v=b.moving?1:0,load=cast?Math.sin(Math.PI*(1-cast.t/cast.tele)):0;
  body.position.y=1.52+.065*Math.sin(t*3)+load*.38-death*1.16;
  body.rotation.x=-load*.24+death*.44;head.rotation.z=.055*Math.sin(t*2);
  sac.rotation.x=.09*Math.sin(t*3-.6)+load*.2;
  for(const {hip,knee,s,i,yaw} of legs){
   const step=t*8+i*Math.PI+(s<0?Math.PI:0);
   hip.rotation.y=-s*(yaw+v*.16*Math.cos(step));
   hip.rotation.z=s*(v*.19*Math.max(0,Math.sin(step))+(i===0?load*.6:0)+.023*Math.sin(t*3+i)-death*.6);
   knee.rotation.z=s*(.07*Math.sin(t*3+i)-.32*load+death*1.15)
  }
 }};
}
export function grove(T,G,CX,gy){
 const q=queen(T),V=T.Vector3,geo=[new T.SphereGeometry(1,14,10),new T.OctahedronGeometry(),new T.CylinderGeometry(1,.035,2,9)];
 const mats=[new T.MeshStandardMaterial({roughness:.34,metalness:.26}),new T.MeshBasicMaterial(),new T.MeshStandardMaterial({roughness:.4})];
 const batches=[];
 function batch(parts,parent,dynamic=false){
  for(let type=0;type<3;type++){
   const list=parts.filter(a=>a.type===type);if(!list.length)continue;
   const mesh=new T.InstancedMesh(geo[type],mats[type],list.length);
   mesh.frustumCulled=false;parent.add(mesh);
   list.forEach(({o,c},i)=>{mesh.setColorAt(i,new T.Color(c));mesh.setMatrixAt(i,o.matrixWorld)});
   batches.push({mesh,list:dynamic?list:null})
  }
 }
 const model=new T.Group();model.scale.setScalar(.62);G.add(model);batch(q.parts,model,true);
 const env=[],lines=[],stars=[];
 function stone(c,x,y,z,w,h,d,type=0){
  const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrixWorld();env.push({o,c,type})
 }
 for(let i=0;i<72;i++){
  const a=i*Math.PI/36,r=23.6+.7*Math.sin(i*71),x=CX+r*Math.sin(a),z=r*Math.cos(a),y=gy(x,z);
  if(z>0&&Math.abs(x)<5)continue;
  const h=.46+.24*Math.sin(13*i);
  stone(0xc5eee6,x,y+h,z,.084,h,.084);
  stone(i%2?0xeb8dd4:0x53dfcd,x,y+2*h,z,.54,.32,.54);
  stone(0xffdd98,x,y+2*h+.29,z,.07,.13,.07,1);
  if(i%4===0)stone(0x8872e5,x,y+1.35,z,.46,1.86,.46,1);
  for(let k=0;k<6;k++)stars.push(x+Math.cos(k*71)*6,y+k,z+Math.sin(k*22)*5);
 }
 for(let i=0;i<24;i++)for(let j=0;j<4;j++){
  const pt=(k,r)=>{const x=CX+Math.sin(k*Math.PI/12)*r,z=Math.cos(k*Math.PI/12)*r;return [x,gy(x,z)+.084,z]};
  const r=21-j*1.28;
  lines.push(...pt(i,r),...pt(i+.5,r-.48),...pt(i+.5,r-.48),...pt(i+1,r));
  if(!j)lines.push(...pt(i,21),...pt(i,16));
 }
 batch(env,G);
 function dust(cls,points,mat){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  const m=new cls(g,mat);G.add(m);return m
 }
 const web=dust(T.LineSegments,lines,new T.LineBasicMaterial({color:0x90ece3,transparent:true,opacity:.42,depthWrite:false}));
 const glitter=dust(T.Points,stars,new T.PointsMaterial({color:0xffe696,size:.133,transparent:true,depthWrite:false}));


 const sigil=[];
 for(let layer=1;layer<=5;layer++){
  const radius=[0,3.3,7.6,7.79,12.6,16][layer];
  for(let i=0;i<192;i++){
   function at(t){const a=t*Math.PI/96,r=radius+(layer%2?.31*Math.cos(12*a):0),x=Math.cos(a)*r,z=Math.sin(a)*r;return [x,gy(CX+x,z)+.055,z]}
   sigil.push(...at(i),...at(i+1));
   if(layer===2&&i%8===0)sigil.push(...at(i),...at(i).map((v,k)=>k===1?v:v*1.1))
  }
 }
 const seal=dust(T.LineSegments,sigil,new T.LineBasicMaterial({color:0xa7eeec,transparent:true,opacity:.33,depthWrite:false}));seal.position.x=CX;
 const shade=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({color:0x100520,transparent:true,opacity:.5,depthWrite:false}));
 shade.rotation.x=-Math.PI/2;shade.scale.set(1.7,1.24,1);G.add(shade);
 const light=new T.PointLight(0x79ffc7,2,9);G.add(light);
 const halo=new T.Mesh(new T.RingGeometry(.95,1,72),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,color:0xffcf78}));
 halo.rotation.x=-Math.PI/2;G.add(halo);
 let wave=0,time=0,death=0;
 return {burst(){wave=.55},tick(dt,b,pos,cast,won){
  time+=dt;wave=Math.max(0,wave-dt);if(won)death=Math.min(1,death+dt);
  model.position.copy(pos);model.rotation.y=b.rot;model.visible=death<1;
  q.pose(time,b,cast,death);q.root.updateMatrixWorld(true);
  for(const {mesh,list} of batches)if(list){list.forEach(({o},i)=>mesh.setMatrixAt(i,o.matrixWorld));mesh.instanceMatrix.needsUpdate=true}
  glitter.position.y=Math.sin(time)*.62;glitter.material.opacity=.78+.2*Math.sin(time*2);
  web.material.color.setHex([0,0x68f8ce,0x97c7ff,0xc57bff,0xff6082][b.phase]);
  shade.position.set(pos.x,gy(pos.x,pos.z)+.065,pos.z);shade.visible=model.visible;seal.material.color.copy(web.material.color);
  light.color.copy(web.material.color);light.position.copy(pos);light.position.y+=3;light.position.z+=2;light.intensity=2+wave*10;
  halo.position.copy(pos);halo.position.y+=.16;halo.scale.setScalar(1+(.55-wave)*8);halo.material.opacity=wave*1.6;
 },dispose(){
  for(const {mesh} of batches){mesh.parent.remove(mesh);mesh.dispose?.()}
  for(const o of [web,glitter,halo,seal,shade]){G.remove(o);o.geometry.dispose();o.material.dispose()}
  G.remove(model,light);[...geo,...mats].forEach(x=>x.dispose())
 }}
}
