// ---------- Kip's café made in Blender (Look Lab ?cafeglb, trial 6 Dec 2026) ----------
// Paul asked whether the blender-skills pack helps this game: trial on Kip's café. The model is built headless by
// tools/blender/kip_cafe.py (Blender's Python module) and exported as lib/models/cafe/kip-cafe.glb; it has the same
// footprint as the café of part 017 and sits in CAFE_PX.g in its place. The game has no glTF loader (three r128 build),
// so a small GLB reader below takes positions, normals, indices and flat colours (no textures needed). Off unless ?cafeglb.
var CAFEGLB_LIVE=false;
const CAFEGLB={on:CAFEGLB_LIVE||/[?&#]cafeglb\b/.test(location.search+location.hash),g:null,hid:[]};
CAFEGLB.read=function(buf){
  const dv=new DataView(buf);if(dv.getUint32(0,true)!==0x46546C67)throw new Error('not glb');
  let off=12,json=null,bin=null;while(off<buf.byteLength){const len=dv.getUint32(off,true),type=dv.getUint32(off+4,true);
    if(type===0x4E4F534A)json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off+8,len)));else if(type===0x004E4942)bin=buf.slice(off+8,off+8+len);off+=8+len;}
  const acc=i=>{const a=json.accessors[i],bv=json.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],o=(bv.byteOffset||0)+(a.byteOffset||0);
    const T={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];return new T(bin.slice(o,o+a.count*n*T.BYTES_PER_ELEMENT));};
  /* glTF colours are linear; the game paints in sRGB numbers (no output conversion), so convert back */
  const s=v=>v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055;
  const mats=(json.materials||[]).map(m=>{const p=m.pbrMetallicRoughness||{},c=p.baseColorFactor||[1,1,1,1],e=m.emissiveFactor||[0,0,0];
    const lit=e[0]+e[1]+e[2]>.05;return lit?new THREE.MeshBasicMaterial({color:new THREE.Color(s(e[0]),s(e[1]),s(e[2]))}):new THREE.MeshLambertMaterial({color:new THREE.Color(s(c[0]),s(c[1]),s(c[2]))});});
  const root=new THREE.Group();
  const node=(ni,parent)=>{const nd=json.nodes[ni],o=new THREE.Group();if(nd.translation)o.position.fromArray(nd.translation);if(nd.rotation)o.quaternion.fromArray(nd.rotation);if(nd.scale)o.scale.fromArray(nd.scale);
    if(nd.mesh!=null)json.meshes[nd.mesh].primitives.forEach(p=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(acc(p.attributes.POSITION),3));
      if(p.attributes.NORMAL!=null)g.setAttribute('normal',new THREE.BufferAttribute(acc(p.attributes.NORMAL),3));else g.computeVertexNormals();if(p.indices!=null)g.setIndex(new THREE.BufferAttribute(acc(p.indices),1));
      const m=new THREE.Mesh(g,p.material!=null?mats[p.material]:new THREE.MeshLambertMaterial());m.castShadow=true;m.receiveShadow=true;o.add(m);});
    (nd.children||[]).forEach(c=>node(c,o));parent.add(o);};
  (json.scenes[json.scene||0].nodes||[]).forEach(n=>node(n,root));return root;};
if(CAFEGLB.on&&typeof CAFE_PX!=='undefined'&&CAFE_PX){
  fetch('./lib/models/cafe/kip-cafe.glb').then(r=>{if(!r.ok)throw new Error('glb '+r.status);return r.arrayBuffer();}).then(buf=>{
    const m=CAFEGLB.read(buf);m.name='cafeGlb';m.scale.x=-1;/* the island scene is mirrored: mirror the model back so its sign reads right */m.traverse(o=>{o.__islKeep=1;o.__pxSkip=1;});
    /* the kit café's own pieces go away; the Blender café takes their place in the same group */
    CAFE_PX.g.children.slice().forEach(o=>{if(o.visible){o.visible=false;CAFEGLB.hid.push(o);}});
    CAFE_PX.g.add(m);CAFEGLB.g=m;console.log('cafeglb in',CAFEGLB.hid.length);
  }).catch(e=>console.warn('cafeglb',e));
}
