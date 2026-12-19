// Skinned boss models (Platycrab, Thorny-Strider, Goanna-Fiend) for the field battle.
// The game has no glTF loader, so this reads the binary .glb files from assets/monsters/ itself:
// nodes -> Bone/Group tree, one skinned mesh (POSITION, NORMAL, COLOR_0, JOINTS_0, WEIGHTS_0),
// and the shared clip names from the export standard (idle, walk, run, attack1..3, heavy, telegraph,
// hit, knockback, defeat, special_*). Colour handling matches scene.js readGuardian (vertex colours
// to display space, x .64 so the lit toon material does not blow out).
const COMP={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
const NUM={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16};

export function parseGLB(buf){
 const dv=new DataView(buf),len=dv.getUint32(12,true);
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,len)));
 const bin=28+len;
 // Copy each accessor into an aligned typed array (bufferView offsets are not always multiples of 4).
 function read(i){
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],n=NUM[a.type],T=COMP[a.componentType];
  const off=bin+(v.byteOffset||0)+(a.byteOffset||0),stride=v.byteStride||0,size=T.BYTES_PER_ELEMENT*n;
  const out=new T(a.count*n);
  if(!stride||stride===size)out.set(new T(buf.slice(off,off+a.count*size)));
  else for(let k=0;k<a.count;k++){
   const e=new T(buf.slice(off+k*stride,off+k*stride+size));out.set(e,k*n)
  }
  const div=a.normalized?(T===Uint8Array?255:T===Uint16Array?65535:T===Int8Array?127:T===Int16Array?32767:1):1;
  return {array:out,n,count:a.count,type:a.type,div}
 }
 return {doc,read}
}

export function buildBossModel(T,buf,env){
 const {doc,read}=parseGLB(buf),skin=doc.skins?.[0],joints=new Set(skin?.joints||[]);
 const nodes=doc.nodes.map((n,i)=>{
  const o=joints.has(i)?new T.Bone():new T.Group();
  o.name=n.name||('node'+i);
  if(n.matrix)o.applyMatrix4(new T.Matrix4().fromArray(n.matrix));
  else{
   if(n.translation)o.position.fromArray(n.translation);
   if(n.rotation)o.quaternion.fromArray(n.rotation);
   if(n.scale)o.scale.fromArray(n.scale)
  }
  return o
 });
 doc.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>nodes[i].add(nodes[c])));
 const root=new T.Group();root.name='boss';
 for(const i of doc.scenes[doc.scene||0].nodes)root.add(nodes[i]);
 const meshNode=doc.nodes.findIndex(n=>n.mesh!=null);
 let skeleton=null;
 if(meshNode>=0){
  const bones=skin.joints.map(i=>nodes[i]),ibm=read(skin.inverseBindMatrices).array;
  skeleton=new T.Skeleton(bones,bones.map((_,i)=>new T.Matrix4().fromArray(ibm,i*16)));
  root.updateMatrixWorld(true);// glTF: skinned meshes bind with their own world matrix (same as GLTFLoader)
  // Primitive 0 = Body (toon, vertex colours), primitive 1 = Glow (eyes, embers, salt: unlit and bright).
  for(const prim of doc.meshes[doc.nodes[meshNode].mesh].primitives){
   const at=prim.attributes,geo=new T.BufferGeometry();
   const pos=read(at.POSITION),nor=read(at.NORMAL),col=read(at.COLOR_0),idx=read(prim.indices),glow=prim.material===1;
   geo.setAttribute('position',new T.BufferAttribute(pos.array,3));
   geo.setAttribute('normal',new T.BufferAttribute(nor.array,3));
   const c=new Float32Array(col.count*3);
   for(let i=0;i<col.count;i++)for(let k=0;k<3;k++)c[i*3+k]=Math.min(1,Math.pow(col.array[i*col.n+k]/col.div,1/2.2)*(glow?1:(env.lit??.64)));
   geo.setAttribute('color',new T.BufferAttribute(c,3));
   geo.setIndex(new T.BufferAttribute(idx.array,1));
   const j=read(at.JOINTS_0),w=read(at.WEIGHTS_0);
   geo.setAttribute('skinIndex',new T.BufferAttribute(Uint16Array.from(j.array),4));
   geo.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(w.array,v=>v/w.div),4));
   const mesh=new T.SkinnedMesh(geo,glow?env.glow:env.mat);
   mesh.frustumCulled=false;mesh.castShadow=!glow;
   nodes[meshNode].add(mesh);mesh.updateMatrixWorld(true);mesh.bind(skeleton,mesh.matrixWorld.clone());
   if(!glow){
    const ink=new T.SkinnedMesh(geo,env.ink);ink.frustumCulled=false;
    nodes[meshNode].add(ink);ink.updateMatrixWorld(true);ink.bind(skeleton,ink.matrixWorld.clone())
   }
  }
 }
 // Animations: translation / rotation / scale tracks by node name.
 const clips={};
 for(const a of doc.animations||[]){
  const tracks=[];
  for(const ch of a.channels){
   const s=a.samplers[ch.sampler],t=read(s.input).array,v=read(s.output).array,name=nodes[ch.target.node].name;
   const prop={translation:'position',rotation:'quaternion',scale:'scale'}[ch.target.path];
   if(!prop)continue;
   const Track=prop==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
   tracks.push(new Track(name+'.'+prop,t,v))
  }
  clips[a.name]=new T.AnimationClip(a.name,-1,tracks)
 }
 const mixer=new T.AnimationMixer(root),actions={};
 for(const k in clips)actions[k]=mixer.clipAction(clips[k]);
 const box=new T.Box3();
 root.updateMatrixWorld(true);
 box.setFromObject(root);
 return {root,mixer,clips,actions,cur:'',box}
}

// Play one clip by name with a short cross-fade. loop clips repeat; the rest clamp on their last pose.
const LOOPS={idle:1,walk:1,run:1,telegraph:1};
export function playClip(T,m,name,seconds){
 const a=m.actions[name]||m.actions.idle;if(!a)return;
 const key=m.actions[name]?name:'idle';
 if(m.cur===key&&!m.restart)return;
 const prev=m.actions[m.cur];
 a.reset();a.setLoop(LOOPS[key]?T.LoopRepeat:T.LoopOnce,Infinity);a.clampWhenFinished=!LOOPS[key];
 a.setEffectiveTimeScale(seconds?Math.max(.4,Math.min(2.5,a.getClip().duration/seconds)):1);
 a.setEffectiveWeight(1);a.fadeIn(.14).play();
 if(prev&&prev!==a)prev.fadeOut(.14);
 m.cur=key;m.restart=false
}
