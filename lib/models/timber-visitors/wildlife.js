(()=>{
const T=THREE,pi=Math.PI;
let time=0;
function group(x=0,y=0,z=0,parent){
 const g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g
}
function readGuardian(encoded){
 const bytes=Uint8Array.from(atob(encoded),v=>v.charCodeAt(0)),size=new DataView(bytes.buffer).getUint32(12,true);
 const doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+size)));
 function attribute(i){
  const a=doc.accessors[i],off=28+size+doc.bufferViews[a.bufferView].byteOffset;
  return a.type==='SCALAR'?new T.BufferAttribute(new Uint16Array(bytes.buffer,off,a.count),1):
   new T.BufferAttribute(new Float32Array(bytes.buffer,off,a.count*3),3)
 }
 return doc.nodes.map(node=>{
  const m=doc.meshes[node.mesh].primitives[0],geo=new T.BufferGeometry();
  geo.setAttribute('position',attribute(m.attributes.POSITION));geo.setIndex(attribute(m.indices));
  const colors=attribute(m.attributes.COLOR_0);
  const lit=node.name!=='eyes'&&!node.name.startsWith('wing');
  for(let i=0;i<colors.array.length;i++)colors.array[i]=Math.pow(colors.array[i],1/2.2)*(lit?.64:1);
  geo.setAttribute('color',colors);geo.computeVertexNormals();
  return {node,geo}
 })
}
const guardianModels=[];
const fernRamp=new T.DataTexture(new Uint8Array([150,150,150,255,208,208,208,255,255,255,255,255]),3,1,T.RGBAFormat);
fernRamp.minFilter=fernRamp.magFilter=T.NearestFilter;
fernRamp.needsUpdate=true;
const fernInk=new T.MeshBasicMaterial({color:0x5a3d2b,side:T.BackSide});
fernInk.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normal*0.008;');
};
fernInk.customProgramCacheKey=()=>'fern-ink';
const fernEyes=new T.MeshBasicMaterial({vertexColors:true});
function creature(k){
 const root=group(),g=group(0,0,0,root),parts={},legs=[];
 const mat=new T.MeshToonMaterial({vertexColors:true,gradientMap:fernRamp,emissive:0x1a120c});
 for(const {node,geo} of (guardianModels[k]??=readGuardian(window.TimberVisitorModels[k]))){
  const wing=node.name.startsWith('wing'),m=new T.Mesh(geo,wing?new T.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.77,depthWrite:false,side:T.DoubleSide,emissive:0x225555}):mat);
  m.position.fromArray(node.translation);g.add(m);parts[node.name]=m;
  if(node.name==='eyes')m.material=fernEyes;
  else if(!wing)m.add(new T.Mesh(geo,fernInk));
  if(node.name.startsWith('leg'))legs.push(m)
 }
 for(const key of ['eyes','crown','cap'])if(parts[key]){
  parts[key].position.sub(parts.head.position);
  parts.head.add(parts[key])
 }
 root.scale.setScalar([.92,1.03,.78,1.62][k]);shadow(root);
 return {root,g,k,parts,legs,mat,p:root.position}
}
function pose(e,i,moving){
 const {g,k,parts,legs}=e,w=e.wind>0?1-e.wind/e.duration:0,b=Math.sin(time*4+i);
 g.position.y=k===2?.74+.13*b:(moving?.055:.023)*(1+b);
 g.rotation.z=(moving?.045:.016)*b;
 g.scale.y=1-.14*w+(e.flash>0?-.1:.018*b);
 e.mat.emissive.setHex(e.flash>0?0x99664a:0x000000);
 if(e.flash<=0)e.mat.emissive.setRGB(.1+w*.42,.07+w*.12,.046+w*.035);
 const blink=(time+i*1.17+k*.68)%(3.2+k*.33);
 parts.eyes.scale.y=e.flash>0?.11:Math.min(1,.08+Math.abs(blink-.13)*12);
 parts.head.rotation.x=.035*b+w*.32-(e.rush>0?.25:0);
 parts.head.rotation.z=.046*Math.sin(time*2+i)*(1-w);
 legs.forEach((leg,j)=>leg.rotation.x=(moving?.52:.055)*Math.sin(time*12+pi*((j%2)^+(leg.position.x>0))));
 if(k===0)parts.cap.scale.setScalar(1+.28*w+.026*b);
 if(k===2)for(const s of [-1,1])parts['wing'+s].rotation.z=s*Math.sin(time*36)*.53;
 if(k===3){parts.crown.position.y=.34+.026*b+.15*w;g.rotation.x=-w*.16}
}
// Passive wildlife. Only the map owns these meshes, never the combat or collision systems.
// Entries are [species, local x, local z, horizontal drift, depth drift].
const habitats={
 tgorge:[[1,-1.85,36,.64,1.22],[2,1.65,25,.68,1.32],[0,-1.3,-26,.5,1.3],[3,29.3,32.7,1.1,1.05],[2,-3.1,-36,.74,.95]],
 tlow:[[0,2.65,36,.64,1.08],[2,-.85,34,.87,.8],[1,9.5,16,.95,.58],[0,1.35,5,.65,.62],[1,.1,-26,.6,1],[2,4.6,-15,.78,.71]],
 sjar:[[0,-2.1,36,.53,.83],[2,-1,24,.65,.8],[1,2,10,.7,1.05],[0,-2,-23,.59,.86],[2,3.7,-11,.78,.82],[1,-7,-36,.54,1]],
 sscarp:[[2,36,-1.55,.95,.51],[1,23,1.55,.91,.5],[0,6,-.5,.69,.68],[0,29,-1.5,.76,.53],[2,13,1.7,.85,.57]],
 sdam:[[0,-36,-1.65,.7,.51],[1,-26,1.64,.89,.57],[2,-16,-8,.67,1.12],[2,-31,-1.3,.73,.59],[0,-16,11,.42,.97]]
};
const residents=new WeakMap();
const disc=new T.CircleGeometry(1,28),shade=new T.MeshBasicMaterial({color:0x311c27,transparent:true,opacity:.16,depthWrite:false});
function shadow(root){
 const m=new T.Mesh(disc,shade);
 m.rotation.x=-pi/2;m.position.y=.042;m.scale.set(.64,.48,1);root.add(m)
}
function spawn(C,site,i){
 const [k,x,z,rx,rz]=site;
 const e=creature(k);
 e.root.name=['Capy Mushroom','Leaf Boar','Honeybee','Queen Weaver'][k];
 e.root.scale.setScalar([.33,.41,.275,.53][k]);
 e.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1});
 const X=C.CX+x,Z=C.CZ+z;
 e.root.position.set(X,C.K.h(X,Z),Z);
 C.T.G.add(e.root);
 return Object.assign(e,{X,Z,rx,rz,phase:i*1.84+k,clock:i*1.24,flash:0,wind:0,rush:0})
}
window.TimberVisitors=(C,dt,player)=>{
 const sites=habitats[C.k];
 if(!sites)return;
 let list=residents.get(C.T.G);
 if(!list){list=[];residents.set(C.T.G,list)}
 dt=Math.min(.08,dt);
 sites.forEach((site,i)=>{
  const d=Math.hypot(player.x-C.CX-site[1],player.z-C.CZ-site[2]);
  if(d>23){if(list[i])list[i].root.visible=false;return}
  const e=list[i]||(list[i]=spawn(C,site,i)),m=e.root,p=m.position;
  m.visible=true;
  time=e.clock+=dt;
  const dx=player.x-p.x,dz=player.z-p.z;
  const watching=dx*dx+dz*dz<8.4;
  let moving=false,angle=.36*Math.sin(time*.87+e.k);
  if(watching)angle=Math.atan2(dx,dz);
  else if(e.k===2||Math.sin(time*.73+i)>.05){
   e.phase+=dt*[.58,.73,.99,.39][e.k];
   const x=e.X+e.rx*Math.sin(e.phase),z=e.Z+e.rz*Math.cos(e.phase);
   const ax=x-p.x,az=z-p.z,dist=Math.hypot(ax,az),step=Math.min(1,dt*(e.k===2?1.38:.67)/Math.max(.001,dist));
   const nx=p.x+ax*step,nz=p.z+az*step;
   if(C.K.walk(nx,nz)&&dist>.001){
    p.set(nx,C.K.h(nx,nz),nz);angle=Math.atan2(ax,az);moving=true
   }
  }
  const turn=angle-m.rotation.y;
  m.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*4);
  pose(e,i,moving);
  if(watching)e.parts.head.rotation.z+=.14;
  if(e.k===2)e.g.position.y+=1.72; // Preserve flight height at half size.
 })
};
})();
