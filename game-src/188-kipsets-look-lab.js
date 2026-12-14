// ---------- Kip 2 outfit sets (Look Lab ?style; Paul, 14 Dec 2026: 'เอาชุดเข้า style studio เลย ... ชุดของเก่าที่เคยออกแบบไว้ ทำใส่ใน studio ไว้ลองเล่นด้วย') ----------
// Whole outfits made for the new Kip (createKip2 in the Anime Character Engine), tried on in Kip's Style Studio and worn in the game:
//   island  = the Blender-made 'Island Vibes' set (assets/characters/kip/sets/island.glb: flower straw hat, hibiscus shirt over a palm tee,
//             khaki shorts, blue sneakers; textures inside the file, read by the small GLB reader below)
//   barista, daytrip, camp, brick = the four sample outfits of the Kip 3D Look Lab (artifact Fhdki2cR9DjjpnrWVFmDoN), sculpted in code in
//             Kip 2's own units; their hats are the engine's own (sun, beanie, hard).
// K.apply(C,id) dresses any Kip 2 character (the game's Kip, the bike rider, the studio's podium Kip); part 188-anime-cast calls it every
// frame from kip2Sync with K.id (saved by the studio in localStorage 'qc-style'.set). The red scarf stays on with every set.
// Single pieces (Paul, 14 Dec 2026: Blender for gem items and sets, code for the rest): K.id may also be 'w:{slot:item id,...}' = the Style
// Studio's 38 items worn piece by piece on Kip 2. The 31 coin items are sculpted here in code from their patch (top, bottom, shoes, hat,
// shades, scarf, satchel); the 7 gem items are Blender nodes (GEM below): sets/island.glb (shirt, and recoloured shorts, sneakers, straw hat)
// and sets/gems.glb (Candy Hoodie, Denim Jacket, Heart Shades; tools/blender/kip_gems.py).
if(STYLE_LIVE||/[?&#]style\b/.test(location.search+location.hash))(()=>{try{
const K={id:'everyday'};window.__KIPSETS=K;const PI=Math.PI,LIT=.62;/* the game adds sun + sky light with no tone mapping: lit colours are stored darker, like Kip 2's own */
K.wearKey=w=>'w:'+JSON.stringify(Object.keys(w||{}).sort().reduce((o,k)=>(o[k]=w[k],o),{}));
try{const j=JSON.parse(localStorage.getItem('qc-style')||'null');if(j&&'set' in j)K.id=j.set||K.wearKey(j.wear);}catch(e){}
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
// ---------- single pieces, from a Style Studio item's patch ----------
const TX={};function cloth(c,pat,trim){if(!pat||pat==='plain')return toon(c,true);const key=c+pat+trim;if(TX[key])return TX[key];
  const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.fillStyle=c;g.fillRect(0,0,128,128);g.fillStyle=g.strokeStyle=trim||'#ffffff';let rx=1,ry=1;
  if(pat==='stripes'){g.fillRect(0,16,128,26);g.fillRect(0,80,128,26);ry=3;}
  else if(pat==='check'){g.globalAlpha=.55;g.fillRect(0,0,128,30);g.fillRect(0,64,128,30);g.fillRect(0,0,30,128);g.fillRect(64,0,30,128);g.globalAlpha=1;g.fillStyle='#f4e8c8';g.fillRect(46,0,3,128);g.fillRect(0,46,128,3);rx=8;ry=4;}
  else if(pat==='hibiscus'||pat==='floral'){const fl=(x,y,r)=>{for(let i=0;i<5;i++){const a=i/5*PI*2;g.beginPath();g.ellipse(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,r*.55,r*.38,a,0,PI*2);g.fill();}g.save();g.fillStyle=pat==='floral'?'#f2c230':'#f6c93a';g.beginPath();g.arc(x,y,r*.25,0,PI*2);g.fill();g.restore();};
    fl(34,34,pat==='floral'?13:20);fl(98,98,pat==='floral'?13:20);rx=6;ry=3;}
  else if(pat==='knit'){g.lineWidth=3;g.globalAlpha=.7;for(let y=8;y<128;y+=16)for(let x=0;x<128;x+=16){g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y+8);g.lineTo(x+16,y);g.stroke();}rx=5;ry=4;}
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
  return TX[key]=new THREE.MeshToonMaterial({color:new THREE.Color(LIT,LIT,LIT),map:t,gradientMap:gm,side:THREE.DoubleSide,emissive:0x1a120c});}
const pm=(g,m,parent,p,s,r,noLine)=>{if(s)g.scale(s[0],s[1],s[2]);const x=new THREE.Mesh(g,m);if(p)x.position.set(p[0],p[1],p[2]);if(r)x.rotation.set(r[0],r[1],r[2]);parent.add(x);if(!noLine)x.add(ink(g));return x;};
const dome=()=>new THREE.SphereGeometry(1,28,12,0,PI*2,0,PI/2),cyl=(a,b,h,open)=>new THREE.CylinderGeometry(a,b,h,24,1,!!open);
const PIECE={
 top(C,G,t){const b=G(C.body),M=cloth(t.c,t.pat,t.trim),k=t.k,open=k==='shirt'||k==='jacket',long=k==='hoodie'||k==='jacket'||k==='sweater',tr=t.trim||t.c;
   if(open){pm(shell(.74,2.2),toon(t.c2||'#f6f4ee',true),b,[0,.29,0],[.2,.245,.196],null,true);pm(shell(.72,2.12,k==='jacket'?.24:.2),M,b,[0,.29,0],[.209,.252,.205]);
     [-1,1].forEach(sd=>pm(sph(),toon(k==='jacket'?tr:t.c,true),b,[.062*sd,.435,.155],[.04,.02,.024],[.5,.5*sd,.5*sd]));
     if(k==='jacket')pm(new THREE.TorusGeometry(.212,.012,8,32,PI*2-.5),toon(tr),b,[0,.158,0],[1,1,.97],[PI/2,0,PI/2+.25],true);}
   else if(k==='tank'){pm(shell(.9,2.25),M,b,[0,.29,0],[.204,.248,.2]);pm(new THREE.TorusGeometry(.165,.009,8,32),toon(tr),b,[0,.444,0],[1,1,.97],[PI/2,0,0],true);}
   else{const big=k==='hoodie'||k==='sweater';pm(shell(.72,big?2.32:2.22),M,b,[0,.29,0],big?[.21,.254,.206]:[.205,.249,.201]);
     if(big)pm(new THREE.TorusGeometry(.148,.014,8,32),toon(tr),b,[0,.118,0],[1,1,.97],[PI/2,0,0],true);
     if(k==='hoodie'){pm(sph(),M,b,[0,.455,-.15],[.13,.062,.08],[-.35,0,0]);pm(new THREE.SphereGeometry(1,16,8,PI/2-.55,1.1,1.72,.42),toon(tr,true),b,[0,.29,0],[.218,.262,.214]);
       [-1,1].forEach(sd=>pm(cyl(.005,.005,.08),toon('#fff4f8'),b,[.04*sd,.39,.185],null,[.25,0,0],true));}
     if(k==='tee')pm(new THREE.TorusGeometry(.152,.008,8,32),toon(tr),b,[0,.452,0],[1,1,.97],[PI/2,0,0],true);}
   if(k!=='tank')C.arms.forEach(a=>{const g=G(a);pm(sph(),M,g,[0,.004,0],[.048,.034,.048]);
     if(long){pm(cyl(.047,.048,.11,true),M,g,[0,-.05,0]);pm(new THREE.TorusGeometry(.046,.009,8,18),toon(tr),g,[0,-.108,0],null,[PI/2,0,0],true);}
     else{pm(cyl(.046,.052,.058,true),M,g,[0,-.026,0]);if(k==='tee')pm(new THREE.TorusGeometry(.052,.006,6,18),toon(tr),g,[0,-.055,0],null,[PI/2,0,0],true);}});},
 bottom(C,G,t){const b=G(C.body),M=toon(t.c,true),pants=t.k==='pants';
   pm(shell(1.92,2.78),M,b,[0,.29,0],[.203,.249,.199]);[-1,1].forEach(sd=>pm(new THREE.SphereGeometry(1,20,12,0,PI*2,1.15,PI-1.15),M,b,[.115*sd,.165,-.03],[.118,.143,.158]));
   pm(new THREE.TorusGeometry(.19,.011,8,32),toon(t.trim||t.c),b,[0,.207,0],[1,1,.97],[PI/2,0,0],!!t.trim);
   if(pants)C.feet.forEach(f=>pm(sph(),M,G(f),[0,.012,-.07],[.068,.046,.085]));},
 shoes(C,G,t){C.feet.forEach(f=>{const g=G(f);if(t.boots){pm(sph(),toon(t.boots),g,[0,.005,.004],[.068,.043,.154]);pm(sph(),toon(t.sole||'#ffffff'),g,[0,-.026,.004],[.071,.012,.158]);
       pm(sph(),toon(t.sole||'#ffffff'),g,[0,.002,.118],[.058,.03,.042],null,true);[.02,.05].forEach(z=>pm(new THREE.BoxGeometry(.05,.006,.012),toon('#f6f4ee'),g,[0,.047-z*.1,z],null,null,true));}
     else{pm(sph(),toon(t.sole),g,[0,-.028,.004],[.072,.011,.16]);pm(new THREE.TorusGeometry(.064,.008,8,18),toon(t.sole),g,[0,-.012,.05],[1,.66,1],null,true);}});},
 hat(C,G,t,st){const g=G(C.head),k=t.k,c=t.c,b=t.b||t.c;st.hat=g;
   if(k==='straw'||k==='ranger'){const h=new THREE.Group();h.position.set(0,.325,0);h.rotation.set(-.12,0,.06);g.add(h);pm(cyl(.27,.27,.012),toon(c),h);
     if(k==='straw'){pm(cyl(.12,.135,.1),toon(c),h,[0,.05,0]);pm(cyl(.137,.139,.03),toon(b),h,[0,.022,0],null,null,true);for(let i=0;i<5;i++){const a=i/5*PI*2;pm(sph(.02),toon(t.f||'#fff6e0'),h,[.1+Math.cos(a)*.022,.03+Math.sin(a)*.022,.1],[1,1,.5],null,true);}pm(sph(.012),toon('#f6c93a'),h,[.1,.03,.11],null,null,true);}
     else{pm(cyl(.1,.14,.1),toon(c),h,[0,.05,0]);pm(sph(),toon(c),h,[0,.1,0],[.1,.03,.1]);pm(cyl(.142,.144,.022),toon(b),h,[0,.018,0],null,null,true);}}
   else if(k==='cap'){pm(dome(),toon(c),g,[0,.255,0],[.2,.14,.195]);pm(sph(),toon(b),g,[0,.262,.2],[.12,.01,.1]);pm(sph(.02),toon(b),g,[0,.396,0],null,null,true);}
   else if(k==='bucket'){pm(dome(),toon(c),g,[0,.262,0],[.196,.125,.19]);pm(cyl(.196,.265,.062,true),toon(c,true),g,[0,.246,0]);pm(new THREE.TorusGeometry(.193,.012,8,28),toon(b),g,[0,.28,0],[1,1,.97],[PI/2,0,0],true);}
   else if(k==='beanie'){pm(dome(),toon(c),g,[0,.25,-.005],[.2,.15,.19]);pm(new THREE.TorusGeometry(.192,.022,10,28),toon(b),g,[0,.255,-.005],[1,1,.95],[PI/2,0,0]);pm(sph(.04),toon(b),g,[0,.415,-.005]);}
   else if(k==='helmet'){pm(dome(),toon(c),g,[0,.245,0],[.21,.165,.208]);[-1,0,1].forEach(i=>pm(sph(),toon(b),g,[.075*i,.4-.022*Math.abs(i),0],[.018,.012,.1],null,true));pm(sph(),toon(c),g,[0,.262,.19],[.1,.012,.05]);}
   else if(k==='bandana'){pm(dome(),toon(c),g,[0,.268,-.01],[.207,.118,.2],[-.16,0,0]);[-1,1].forEach(sd=>pm(new THREE.ConeGeometry(.026,.09,8),toon(c),g,[.03*sd,.262,-.215],[1,1,.4],[-1.9,0,.5*sd]));pm(sph(.022),toon(c),g,[0,.285,-.2]);}},
 bag(C,G,t){const b=G(C.body);pm(new THREE.TorusGeometry(.222,.011,8,32),toon(t.strap||'#6a3a22'),b,[0,.31,0],[1,1,.95],[PI/2,.75,0],true);pm(new THREE.BoxGeometry(.09,.085,.05),toon(t.satchel),b,[-.208,.19,.06],null,[0,.3,.1]);
   pm(new THREE.BoxGeometry(.092,.04,.052),toon(t.strap||'#6a3a22'),b,[-.209,.215,.061],null,[0,.3,.1],true);}};
// the 7 gem items: Blender nodes, some recoloured by material name
const GEM={shirt_island:{f:'island',body:['body_top'],arm:'arm_sleeve'},hoodie_pink:{f:'gems',body:['hoodie_top'],arm:'hoodie_sleeve'},jacket_denim:{f:'gems',body:['jacket_top'],arm:'jacket_sleeve'},
 shorts_gold:{f:'island',body:['body_bottom'],tint:{Khaki:'#e8b83a',KhakiDark:'#c8962a',Belt:'#fff4d0',Gold:'#ffffff'}},snk_red:{f:'island',foot:'foot_shoe',tint:{Blue:'#d8322a',BlueDark:'#a8241e'}},
 straw_gold:{f:'island',head:'head_hat',hat:1,tint:{Straw:'#ffe08a',Band:'#d84a3a',Petal:'#ffd23a',Yellow:'#d84a3a'}},shades_pink:{f:'gems',head:'face_hearts'}};
const FILE=f=>'assets/characters/kip/sets/'+f+'.glb';K.GEM=GEM;
const itemOf=id=>{const S=window.__STYLE;return S&&S.BY&&S.BY[id]||null;};
function tinted(n,tint){if(!tint)return;n.traverse(o=>{if(o.isMesh&&o.material&&tint[o.material.name]){const m=o.material.clone();m.name=o.material.name;m.color.copy(col(tint[m.name]));o.material=m;}});}
function wearBuild(C,st,w){const G=parent=>{const g=new THREE.Group();parent.add(g);st.nodes.push(g);return g;};const out={apron:true,hat:null,acc:null,bare:false,scarf:'#C8553D'};st.pend=[];
  Object.keys(w).forEach(slot=>{const id=w[slot],it=itemOf(id);if(!it)return;const p=it.patch||{},gm_=GEM[id];
    if(slot==='top')out.apron=false;if(slot==='hat')out.bare=true;if(p.scarf)out.scarf=p.scarf;
    if(gm_){st.pend.push(()=>{const F=glb(FILE(gm_.f));if(!F.done)return false;const put=(name,parent)=>{const src=F.nodes[name];if(!src||!parent)return;const n=src.clone();tinted(n,gm_.tint);mark(n);parent.add(n);st.nodes.push(n);if(gm_.hat)st.hat=n;};
        (gm_.body||[]).forEach(n=>put(n,C.body));if(gm_.arm)C.arms.forEach(a=>put(gm_.arm,a));if(gm_.foot)C.feet.forEach(f=>put(gm_.foot,f));if(gm_.head)put(gm_.head,C.head);return true;});return;}
    if(slot==='top'&&p.top)PIECE.top(C,G,p.top);else if(slot==='bottom'&&p.bottom)PIECE.bottom(C,G,p.bottom);else if(slot==='shoes')PIECE.shoes(C,G,p);
    else if(slot==='hat'&&p.hat)PIECE.hat(C,G,p.hat,st);else if(slot==='face'&&p.shades)out.acc='shades';else if(slot==='bag'&&p.satchel)PIECE.bag(C,G,p);});
  st.nodes.forEach(mark);st.w=out;}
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
K.apply=function(C,id){if(!C||!C.kip2||!C.arms)return;const st=C.__ks||(C.__ks={id:null,nodes:[]}),isW=typeof id==='string'&&id.slice(0,2)==='w:'&&!!window.__STYLE,s=isW?null:(SETS[id]||null),want=s||isW?id:null;
  if(st.id!==want){st.nodes.forEach(n=>{if(n.parent)n.parent.remove(n);n.traverse(o=>{if(o.isMesh&&!o.userData.glb&&o.geometry)o.geometry.dispose();});});st.nodes=[];st.id=want;st.ready=false;st.steam=null;st.hat=null;st.pend=null;st.w=null;}
  if(isW){if(!st.w){let w={};try{w=JSON.parse(id.slice(2))||{};}catch(e){}wearBuild(C,st,w);}
    if(st.pend&&st.pend.length)st.pend=st.pend.filter(f=>!f());st.ready=!st.pend.length;
    const o=st.w,hd=!!C.__hard;C.wear({apron:o.apron,hat:hd?'hard':null,acc:o.acc,bare:o.bare&&!hd,scarf:o.scarf});if(st.hat)st.hat.visible=!hd;return;}
  if(!s){C.wear({bare:false,scarf:'#C8553D'});return;}
  if(!st.ready){
    if(s.glb){const G=glb(s.glb);if(G.done){const put=(name,parent,hat)=>{const src=G.nodes[name];if(!src||!parent)return;const n=src.clone();mark(n);parent.add(n);st.nodes.push(n);if(hat)st.hat=n;};
        put('head_hat',C.head,1);put('body_top',C.body);put('body_bottom',C.body);C.arms.forEach(a=>put('arm_sleeve',a));C.feet.forEach(f=>put('foot_shoe',f));st.ready=true;}}
    else{if(s.build)s.build(C,parent=>{const g=new THREE.Group();parent.add(g);st.nodes.push(g);return g;},st);st.nodes.forEach(mark);st.ready=true;}}
  const hard=!!C.__hard;/* Big Mick's hard hat wins in Brick Town */
  C.wear({apron:!!s.wear.apron,hat:hard?'hard':(s.wear.hat||null),acc:null,bare:!!s.wear.bare&&!hard&&st.ready,scarf:'#C8553D'});if(st.hat)st.hat.visible=!hard;
  if(st.steam){const t=performance.now()/1000;st.steam.forEach((m,i)=>{const k=(t*.5+i/3)%1;m.position.set(Math.sin(k*6+i)*.012,.07+k*.12,0);m.material.opacity=.7*(1-k);m.scale.setScalar(.7+k);});}};
K.cur=()=>SETS[K.id]?K.id:(typeof K.id==='string'&&K.id.slice(0,2)==='w:'&&window.__STYLE?K.id:null);K.preload=id=>{const s=SETS[id];if(s&&s.glb)glb(s.glb);};K.ready=(C)=>!!(C&&C.__ks&&C.__ks.ready);
if(SETS[K.id])K.preload(K.id);
console.log('KIP SETS (Look Lab) on',K.id);
}catch(e){console.warn('kip sets',e);}})();
