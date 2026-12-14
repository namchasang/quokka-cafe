// ---------- Kip 2 outfit sets (Look Lab ?style; Paul, 14 Dec 2026: 'เอาชุดเข้า style studio เลย ... ชุดของเก่าที่เคยออกแบบไว้ ทำใส่ใน studio ไว้ลองเล่นด้วย') ----------
// Whole outfits made for the new Kip (createKip2 in the Anime Character Engine), tried on in Kip's Style Studio and worn in the game:
//   island  = the Blender-made 'Island Vibes' set (assets/characters/kip/sets/island.glb: flower straw hat, hibiscus shirt over a palm tee,
//             khaki shorts, blue sneakers; textures inside the file, read by the small GLB reader below)
//   barista, daytrip, camp, brick = the four sample outfits of the Kip 3D Look Lab (artifact Fhdki2cR9DjjpnrWVFmDoN), sculpted in code in
//             Kip 2's own units; their hats are the engine's own (sun, beanie, hard).
// K.apply(C,id) dresses any Kip 2 character (the game's Kip, the bike rider, the studio's podium Kip); part 188-anime-cast calls it every
// frame from kip2Sync with K.id (saved by the studio in localStorage 'qc-style'.set). The red scarf stays on with every set.
if(STYLE_LIVE||/[?&#]style\b/.test(location.search+location.hash))(()=>{try{
const K={id:'everyday'};window.__KIPSETS=K;const PI=Math.PI,LIT=.62;/* the game adds sun + sky light with no tone mapping: lit colours are stored darker, like Kip 2's own */
try{const j=JSON.parse(localStorage.getItem('qc-style')||'null');if(j&&'set' in j)K.id=j.set;}catch(e){}
const gm=new THREE.DataTexture(new Uint8Array([150,150,150,255,208,208,208,255,255,255,255,255]),3,1,THREE.RGBAFormat);gm.minFilter=gm.magFilter=THREE.NearestFilter;gm.needsUpdate=true;
const col=c=>new THREE.Color(c).multiplyScalar(LIT);
const INK=new THREE.MeshBasicMaterial({color:0x5A3D2B,side:THREE.BackSide});INK.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*0.011;');};INK.customProgramCacheKey=()=>'kipsets-ink';
const TM={};const toon=(c,two)=>TM[c+(two?'|2':'')]||(TM[c+(two?'|2':'')]=new THREE.MeshToonMaterial(Object.assign({color:col(c),gradientMap:gm,emissive:0x1a120c},two?{side:THREE.DoubleSide}:{shadowSide:THREE.BackSide})));
const ink=g=>{const l=new THREE.Mesh(g,INK);l.userData.noShadow=1;return l;};
// part(geometry, colour, parent, pos, scale, rot, {cloth, noLine, flat, op})
function part(g,c,parent,p,s,r,o){o=o||{};if(s)g.scale(s[0],s[1],s[2]);
  const m=new THREE.Mesh(g,o.flat?new THREE.MeshBasicMaterial({color:new THREE.Color(c),transparent:o.op!=null,opacity:o.op==null?1:o.op,depthWrite:o.op==null}):toon(c,o.cloth));
  if(p)m.position.set(p[0],p[1],p[2]);if(r)m.rotation.set(r[0],r[1],r[2]);if(o.flat)m.userData.noShadow=1;parent.add(m);if(!o.flat&&!o.noLine)m.add(ink(g));return m;}
const sph=r=>new THREE.SphereGeometry(r==null?1:r,24,16);
const shell=(a0,a1,gap)=>new THREE.SphereGeometry(1,30,18,PI/2+(gap||0),PI*2-(gap||0)*2,a0,a1-a0);
// ---------- the sets ----------
const SETS={
 everyday:{wear:{apron:true,hat:null}},
 barista:{wear:{apron:true,hat:null},build(C,G,st){/* the coffee cup in his right paw, with steam */
   const cup=G(C.arms[1]);cup.position.set(0,-.17,.035);cup.rotation.x=1.1;
   part(new THREE.CylinderGeometry(.042,.033,.085,18),'#FBF7EE',cup);part(new THREE.CylinderGeometry(.0415,.037,.04,18),'#8FA98A',cup,[0,-.002,0],[1.04,1,1.04],null,{noLine:true});
   part(new THREE.CylinderGeometry(.046,.046,.014,18),'#FBF7EE',cup,[0,.048,0]);
   st.steam=[0,1,2].map(()=>part(sph(.014),'#FFFDF6',cup,[0,.08,0],null,null,{flat:true,op:.7}));}},
 daytrip:{wear:{apron:false,hat:'sun'},build(C,G){/* striped tee and a satchel; the straw hat is the engine's */
   const b=G(C.body);part(shell(.72,2.25),'#F6F1E4',b,[0,.29,0],[.2,.245,.196],null,{cloth:true});
   [.36,.29,.22].forEach((y,i)=>part(new THREE.TorusGeometry([.192,.203,.196][i],.011,8,32),'#4F7F8C',b,[0,y,0],[1,1,.975],[PI/2,0,0],{noLine:true}));
   part(new THREE.TorusGeometry(.215,.011,8,32),'#8A5A3A',b,[0,.31,0],[1,1,.95],[PI/2,.75,0],{noLine:true});
   part(new THREE.BoxGeometry(.09,.085,.05),'#A8703F',b,[-.2,.19,.06],null,[0,.3,.1]);}},
 camp:{wear:{apron:false,hat:'beanie'},build(C,G){/* puffer vest, backpack with a bedroll; the beanie is the engine's */
   const b=G(C.body);part(shell(.72,2.05,.2),'#D9822B',b,[0,.29,0],[.208,.25,.204],null,{cloth:true});
   [.36,.29,.22].forEach((y,i)=>part(new THREE.TorusGeometry([.2,.211,.204][i],.006,6,32,PI*2-.5),'#B5651D',b,[0,y,0],[1,1,.98],[PI/2,0,PI/2-.25+PI/2+.5],{noLine:true}));
   part(new THREE.BoxGeometry(.2,.2,.1),'#6F7F4A',b,[0,.33,-.225]);part(new THREE.CylinderGeometry(.045,.045,.24,14),'#4F7F8C',b,[0,.46,-.225],null,[0,0,PI/2]);}},
 brick:{wear:{apron:false,hat:'hard'},build(C,G){/* hi-vis vest with reflective bands; the hard hat is the engine's */
   const b=G(C.body);part(shell(.72,2.05,.16),'#F28C28',b,[0,.29,0],[.206,.25,.202],null,{cloth:true});
   [.345,.235].forEach((y,i)=>part(new THREE.TorusGeometry([.205,.207][i],.013,6,32),'#EDEFEA',b,[0,y,0],[1,1,.98],[PI/2,0,0],{noLine:true}));}},
 island:{wear:{apron:false,hat:null,bare:true},glb:'assets/characters/kip/sets/island.glb'}};
K.SETS=SETS;
// ---------- a small GLB reader with textures (the Garage's reader has none) ----------
const GL={};
function glb(url){let G=GL[url];if(G)return G;G=GL[url]={done:false,nodes:{}};
  fetch(url).then(r=>{if(!r.ok)throw new Error(url+' '+r.status);return r.arrayBuffer();}).then(buf=>{const dv=new DataView(buf),jl=dv.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,20,jl))),b0=20+jl+8;
    const acc=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType],off=b0+(v.byteOffset||0)+(a.byteOffset||0);
      return new T(buf.slice(off,off+a.count*n*T.BYTES_PER_ELEMENT));};
    const texs={},tex=i=>{if(texs[i])return texs[i];const im=J.images[J.textures[i].source],v=J.bufferViews[im.bufferView],t=new THREE.Texture();t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;
      const img=new Image();img.onload=()=>{t.image=img;t.needsUpdate=true;};img.src=URL.createObjectURL(new Blob([new Uint8Array(buf,b0+(v.byteOffset||0),v.byteLength)],{type:im.mimeType||'image/png'}));return texs[i]=t;};
    const mats=(J.materials||[]).map(m=>{const p=m.pbrMetallicRoughness||{},f=p.baseColorFactor||[1,1,1,1],M=new THREE.MeshToonMaterial({color:new THREE.Color(f[0],f[1],f[2]).convertLinearToSRGB().multiplyScalar(LIT),gradientMap:gm,side:THREE.DoubleSide,emissive:0x1a120c});
      if(p.baseColorTexture)M.map=tex(p.baseColorTexture.index);M.name=m.name||'';return M;});
    J.nodes.forEach(n=>{if(n.mesh==null)return;const g=new THREE.Group();J.meshes[n.mesh].primitives.forEach(pr=>{const geo=new THREE.BufferGeometry(),A=pr.attributes;
        geo.setAttribute('position',new THREE.BufferAttribute(acc(A.POSITION),3));if(A.NORMAL!=null)geo.setAttribute('normal',new THREE.BufferAttribute(acc(A.NORMAL),3));else geo.computeVertexNormals();
        if(A.TEXCOORD_0!=null)geo.setAttribute('uv',new THREE.BufferAttribute(acc(A.TEXCOORD_0),2));if(pr.indices!=null)geo.setIndex(new THREE.BufferAttribute(acc(pr.indices),1));
        const M=mats[pr.material]||toon('#cccccc',true),m=new THREE.Mesh(geo,M);m.userData.glb=1;g.add(m);if(!/Button|Yellow|Gold/.test(M.name)){const l=ink(geo);l.userData.glb=1;m.add(l);}});
      G.nodes[n.name]=g;});G.done=true;}).catch(e=>{console.warn('kip set',e);G.fail=true;});return G;}
// ---------- dress / undress ----------
const mark=n=>n.traverse(x=>{x.__pxSkip=1;x.__islKeep=1;if(x.isMesh){const ns=!!x.userData.noShadow;x.castShadow=!ns;x.receiveShadow=!ns;}});
K.apply=function(C,id){if(!C||!C.kip2||!C.arms)return;const st=C.__ks||(C.__ks={id:null,nodes:[]}),s=SETS[id]||null,want=s?id:null;
  if(st.id!==want){st.nodes.forEach(n=>{if(n.parent)n.parent.remove(n);n.traverse(o=>{if(o.isMesh&&!o.userData.glb&&o.geometry)o.geometry.dispose();});});st.nodes=[];st.id=want;st.ready=false;st.steam=null;st.hat=null;}
  if(!s){C.wear({bare:false});return;}
  if(!st.ready){
    if(s.glb){const G=glb(s.glb);if(G.done){const put=(name,parent,hat)=>{const src=G.nodes[name];if(!src||!parent)return;const n=src.clone();mark(n);parent.add(n);st.nodes.push(n);if(hat)st.hat=n;};
        put('head_hat',C.head,1);put('body_top',C.body);put('body_bottom',C.body);C.arms.forEach(a=>put('arm_sleeve',a));C.feet.forEach(f=>put('foot_shoe',f));st.ready=true;}}
    else{if(s.build)s.build(C,parent=>{const g=new THREE.Group();parent.add(g);st.nodes.push(g);return g;},st);st.nodes.forEach(mark);st.ready=true;}}
  const hard=!!C.__hard;/* Big Mick's hard hat wins in Brick Town */
  C.wear({apron:!!s.wear.apron,hat:hard?'hard':(s.wear.hat||null),acc:null,bare:!!s.wear.bare&&!hard&&st.ready});if(st.hat)st.hat.visible=!hard;
  if(st.steam){const t=performance.now()/1000;st.steam.forEach((m,i)=>{const k=(t*.5+i/3)%1;m.position.set(Math.sin(k*6+i)*.012,.07+k*.12,0);m.material.opacity=.7*(1-k);m.scale.setScalar(.7+k);});}};
K.cur=()=>SETS[K.id]?K.id:null;K.preload=id=>{const s=SETS[id];if(s&&s.glb)glb(s.glb);};K.ready=(C)=>!!(C&&C.__ks&&C.__ks.ready);
if(K.cur())K.preload(K.id);
console.log('KIP SETS (Look Lab) on',K.id);
}catch(e){console.warn('kip sets',e);}})();
