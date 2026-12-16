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
// Local pack centres, species (0 capy, 1 boar, 2 bee), optional group size.
const packs={
 tgorge:[[-3,36,1],[2,25,2],[-9,24,0],[-1,-25,0],[-4,-36,2],[6,-31,1]],
 tlow:[[3,36,0],[0,27,2],[10,16,1],[2,5,0],[0,-26,1],[4,-15,2],[-3,-37,0,3],[14,17,2,3]],
 sjar:[[-2,36,0],[-4,24,2],[2,10,1],[-2,-23,0],[4,-11,2],[-7,-36,1],[12,9,0],[-13,16,1],[14,-17,2]],
 sscarp:[[36,-2,2],[23,2,1],[6,-1,0],[29,-2,0],[13,2,2],[1,11,1]],
 sdam:[[-36,-2,0],[-26,2,1],[-16,-8,2],[-31,-5,2],[-16,11,0],[-24,15,1]]
};
function habitat(C){
 const sites=[];
 function clear(x,z){
  const X=C.CX+x,Z=C.CZ+z;
  return C.K.walk(X,Z)&&sites.every(s=>Math.hypot(x-s[1],z-s[2])>1.48)
 }
 packs[C.k].forEach(([cx,cz,k,count=4],j)=>{
  for(let n=0;n<count;n++){
   for(let t=0;t<120;t++){
    const angle=j*1.41+n*2*pi/count+t*2.4,r=1.6+t*.064;
    const x=cx+r*Math.sin(angle),z=cz+r*Math.cos(angle);
    if(!clear(x,z))continue;
    sites.push([k,x,z,.43+.09*(n%2),.48]);break
   }
  }
 });
 if(C.k==='tgorge')sites.push([3,29.3,32.7,1.1,1.05]);
 return sites
}
const residents=new WeakMap();
const disc=new T.CircleGeometry(1,28),shade=new T.MeshBasicMaterial({color:0x311c27,transparent:true,opacity:.16,depthWrite:false});
function shadow(root){
 const m=new T.Mesh(disc,shade);
 m.rotation.x=-pi/2;m.position.y=.042;m.scale.set(.64,.48,1);root.add(m)
}
function spawn(C,site,i){
 const [k,x,z,rx,rz]=site;
 const e=creature(k);
 e.root.userData.trailId=C.k+'-'+i;
 e.root.userData.onDefeated=()=>{
  if(!e.root.visible)return;
  e.root.visible=false;
  e.returnAt=Date.now()+(k===3?1800000:5000+Math.random()*5000);
 };
 e.root.name=['Capy Mushroom','Leaf Boar','Honeybee','Queen Weaver'][k];
 e.root.scale.setScalar([.33,.41,.275,.53][k]);
 e.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1});
 const X=C.CX+x,Z=C.CZ+z;
 e.root.position.set(X,C.K.h(X,Z),Z);
 C.T.G.add(e.root);
 return Object.assign(e,{X,Z,rx,rz,phase:i*1.84+k,clock:i*1.24,flash:0,wind:0,rush:0})
}
window.TimberVisitors=(C,dt,player)=>{
 if(!packs[C.k])return;
 let state=residents.get(C.T.G);
 if(!state){state={sites:habitat(C),list:[]};residents.set(C.T.G,state)}
 const {sites,list}=state,now=Date.now();
 const frameTime=Math.min(.08,dt);
 sites.forEach((site,i)=>{
  let dt=frameTime;
  const d=Math.hypot(player.x-C.CX-site[1],player.z-C.CZ-site[2]);
  if(d>(site[0]===3?23:16)){if(list[i])list[i].root.visible=false;return}
  if(list[i]?.returnAt>now)return;
  const e=list[i]||(list[i]=spawn(C,site,i)),m=e.root,p=m.position;
  if(e.returnAt){p.set(e.X,C.K.h(e.X,e.Z),e.Z);e.returnAt=0}
  const visible=m.visible;
  m.visible=true;
  if(visible&&d>10&&e.clock!==i*1.24){
   e.elapsed=(e.elapsed||0)+dt;
   if(e.elapsed<.075)return;
   dt=Math.min(.12,e.elapsed);e.elapsed=0
  }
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
