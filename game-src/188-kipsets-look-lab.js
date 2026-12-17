// ---------- Kip 2 outfit sets (Look Lab ?style; Paul, 14 Dec 2026: 'เอาชุดเข้า style studio เลย ... ชุดของเก่าที่เคยออกแบบไว้ ทำใส่ใน studio ไว้ลองเล่นด้วย') ----------
// Whole outfits made for the new Kip (createKip2 in the Anime Character Engine), tried on in Kip's Style Studio and worn in the game:
//   island  = the Blender-made 'Island Vibes' set (assets/characters/kip/sets/island.glb: flower straw hat, hibiscus shirt over a palm tee,
//             khaki shorts, blue sneakers; textures inside the file, read by the small GLB reader below)
//   barista, daytrip, camp, brick = the four sample outfits of the Kip 3D Look Lab (artifact Fhdki2cR9DjjpnrWVFmDoN), sculpted in code in
//             Kip 2's own units; their hats are the engine's own (sun, beanie, hard).
// K.apply(C,id) dresses any Kip 2 character (the game's Kip, the bike rider, the studio's podium Kip); part 188-anime-cast calls it every
// frame from kip2Sync with K.id (saved by the studio in localStorage 'qc-style'.set). The red scarf stays on with every set.
// Everything is Blender-made (Paul, 14 Dec 2026: 'ทุกชิ้นที่อยู่ใน studio'): K.id is a set id or 'w:{slot:item id,...}' = the Style Studio's
// 38 items worn piece by piece. Each piece is a list of Blender nodes painted by material name (LOOK below): sets/island.glb (the Island
// sample: shirt, shorts, sneakers, straw hat), sets/gems.glb (hoodie, jacket, heart shades; tools/blender/kip_gems.py) and
// sets/wardrobe.glb (neutral shapes for the rest; tools/blender/kip_wardrobe.py). Files load only when a piece from them is worn.
if(STYLE_LIVE||/[?&#]style\b/.test(location.search+location.hash))(()=>{try{
const K={id:'everyday'};window.__KIPSETS=K;const PI=Math.PI,LIT=.62;/* the game adds sun + sky light with no tone mapping: lit colours are stored darker, like Kip 2's own */
K.wearKey=w=>'w:'+JSON.stringify(Object.keys(w||{}).sort().reduce((o,k)=>(o[k]=w[k],o),{}));
try{const j=JSON.parse(localStorage.getItem('qc-style')||'null');if(j&&'set' in j)K.id=j.set||K.wearKey(j.wear);}catch(e){}
const gm=new THREE.DataTexture(new Uint8Array([150,150,150,255,208,208,208,255,255,255,255,255]),3,1,THREE.RGBAFormat);gm.minFilter=gm.magFilter=THREE.NearestFilter;gm.needsUpdate=true;
const col=c=>new THREE.Color(c).multiplyScalar(LIT);
const INK=new THREE.MeshBasicMaterial({color:0x5A3D2B,side:THREE.BackSide});INK.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*0.011;');};INK.customProgramCacheKey=()=>'kipsets-ink';if(window.OLU)OLU.reg(INK,false);
const TM={};const toon=(c,two)=>TM[c+(two?'|2':'')]||(TM[c+(two?'|2':'')]=new THREE.MeshToonMaterial(Object.assign({color:col(c),gradientMap:gm,emissive:0x1a120c},two?{side:THREE.DoubleSide}:{shadowSide:THREE.BackSide})));
const ink=g=>{const l=new THREE.Mesh(g,INK);l.userData.noShadow=1;return l;};
// ---------- pattern cloth ----------
const TX={};function cloth(c,pat,trim){if(!pat||pat==='plain')return null;const key=c+pat+trim;if(TX[key])return TX[key];
  const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.fillStyle=c;g.fillRect(0,0,128,128);g.fillStyle=g.strokeStyle=trim||'#ffffff';let rx=1,ry=1;
  if(pat==='stripes'){g.fillRect(0,16,128,26);g.fillRect(0,80,128,26);ry=3;}
  else if(pat==='check'){g.globalAlpha=.55;g.fillRect(0,0,128,30);g.fillRect(0,64,128,30);g.fillRect(0,0,30,128);g.fillRect(64,0,30,128);g.globalAlpha=1;g.fillStyle='#f4e8c8';g.fillRect(46,0,3,128);g.fillRect(0,46,128,3);rx=8;ry=4;}
  else if(pat==='hibiscus'||pat==='floral'){const fl=(x,y,r)=>{for(let i=0;i<5;i++){const a=i/5*PI*2;g.beginPath();g.ellipse(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,r*.55,r*.38,a,0,PI*2);g.fill();}g.save();g.fillStyle='#f2c230';g.beginPath();g.arc(x,y,r*.25,0,PI*2);g.fill();g.restore();};
    fl(34,34,pat==='floral'?13:20);fl(98,98,pat==='floral'?13:20);rx=6;ry=3;}
  else if(pat==='knit'){g.lineWidth=3;g.globalAlpha=.7;for(let y=8;y<128;y+=16)for(let x=0;x<128;x+=16){g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y+8);g.lineTo(x+16,y);g.stroke();}rx=5;ry=4;}
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
  return TX[key]=new THREE.MeshToonMaterial({color:new THREE.Color(LIT,LIT,LIT),map:t,gradientMap:gm,side:THREE.DoubleSide,emissive:0x1a120c});}
const dk=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k==null?.78:k).getHexString();
// ---------- looks: [file, node, where, paint] rows; where = body | arm (both) | arm1 (right paw) | foot | head | hat (head, hides the tuft) ----------
// paint = {material name: colour, or [colour, pattern, trim]}; unnamed materials keep the file's own colour.
const W='wardrobe',I='island',GM='gems';
function lookOf(id,it){const p=it&&it.patch||{},t=p.top,b=p.bottom,h=p.hat;
  if(t){const M=[t.c,t.pat,t.trim],tr=t.trim||dk(t.c);
    if(id==='shirt_island')return[[I,'body_top','body'],[I,'arm_sleeve','arm']];
    if(t.k==='tee')return[[W,'tee_top','body',{Main:M,Trim:t.pat==='stripes'?t.c:tr}],[W,'tee_sleeve','arm',{Main:M,Trim:t.pat==='stripes'?t.c:tr}]];
    if(t.k==='tank')return[[W,'tank_top','body',{Main:M,Trim:tr}]];
    if(t.k==='shirt'){const e=t.pat==='check'?dk(t.c,.7):dk(t.c,.85);return[[W,'shirt_top','body',{Main:M,Trim:e,Inner:t.c2||'#f6f4ee'}],[W,'shirt_sleeve','arm',{Main:M,Trim:e}]];}
    if(t.k==='sweater')return[[W,'sweater_top','body',{Main:M,Trim:tr}],[W,'sweater_sleeve','arm',{Main:M,Trim:tr}]];
    if(t.k==='hoodie'){const q={Pink:t.c,PinkDark:tr};return[[GM,'hoodie_top','body',id==='hoodie_pink'?null:q],[GM,'hoodie_sleeve','arm',id==='hoodie_pink'?null:q]];}
    if(t.k==='jacket'){const q={Denim:t.c,DenimDark:tr,White:t.c2||'#f6f4ee'};return[[GM,'jacket_top','body',id==='jacket_denim'?null:q],[GM,'jacket_sleeve','arm',id==='jacket_denim'?null:q]];}}
  if(b){if(b.k==='pants'){const q={Main:b.c,Dark:dk(b.c,.7)};return[[W,id==='pants_cargo'?'cargo_bottom':'pants_bottom','body',q],[W,'pants_cuff','foot',q]];}
    if(id==='board_red')return[[W,'board_bottom','body',{Main:b.c,Trim:b.trim||'#f4f0e6'}]];
    return[[I,'body_bottom','body',id==='shorts_gold'?{Khaki:b.c,KhakiDark:dk(b.c,.85),Belt:b.trim,Gold:'#ffffff'}:{Khaki:b.c,KhakiDark:dk(b.c,.8)}]];}
  if(it&&it.slot==='shoes'){if(!p.boots)return[[W,'foot_sandal','foot',{Main:p.sole,Trim:dk(p.sole,.75)}]];
    if(id==='boots_brown')return[[W,'foot_boot','foot',{Main:p.boots,Trim:dk(p.boots,.75),Sole:p.sole}]];
    return[[I,'foot_shoe','foot',{Blue:p.boots,BlueDark:dk(p.boots,.78),Sole:p.sole==='#ffffff'?'#fbfaf6':p.sole}]];}
  if(h){if(h.k==='straw')return[[I,'head_hat','hat',id==='straw_gold'?{Straw:'#ffe08a',Band:h.b,Petal:h.f,Yellow:h.b}:{Band:h.b,Petal:h.f}]];
    return[[W,'head_'+h.k,'hat',{Main:h.c,Trim:h.b||dk(h.c),Pom:h.b||'#f3ebdd'}]];}
  if(p.shades)return[[id==='shades_pink'?GM:W,id==='shades_pink'?'face_hearts':'face_shades','head',id==='shades_pink'?null:{Main:p.shades,Lens:'#15151a'}]];
  if(p.satchel)return[[W,'body_satchel','body',{Main:p.satchel,Trim:dk(p.satchel,.8),Strap:p.strap||'#6a3a22'}]];
  return[];}
// ---------- the sets ----------
const SETS={
 everyday:{apron:true,look:[]},
 brewmaster:{get look(){
  const tier=window.brewOutfitTier?.()||1;
  return ['Shirt','Apron','Belt','Shorts','Satchel','Towel','LeftSleeve','RightSleeve','Kettle',...(tier>1?['Cape']:[])].map(part=>{
   const v=['Apron','Belt','Shorts','Kettle','Cape'].includes(part)?tier:1;
   return ['brew:'+String(v).padStart(2,'0')+'-'+part,part,part==='LeftSleeve'?'arm0':['RightSleeve','Kettle'].includes(part)?'arm1':'body'];
  });
 }},
 barista:{look:[[W,'body_apron','body',{Main:'#F3EBDD',Trim:'#8FA98A'}],[W,'arm_cup','arm1']],steam:1},
 island:{look:[[I,'head_hat','hat'],[I,'body_top','body'],[I,'body_bottom','body'],[I,'arm_sleeve','arm'],[I,'foot_shoe','foot']]},
 daytrip:{look:[[W,'tee_top','body',{Main:['#F6F1E4','stripes','#4F7F8C'],Trim:'#4F7F8C'}],[W,'tee_sleeve','arm',{Main:['#F6F1E4','stripes','#4F7F8C'],Trim:'#4F7F8C'}],
   [I,'body_bottom','body',{Khaki:'#4F7F8C',KhakiDark:'#3d6570'},1.13],[W,'body_satchel','body',{Main:'#A8703F',Trim:'#8A5A3A',Strap:'#8A5A3A'}],[I,'head_hat','hat',{Band:'#C8553D'}],[W,'foot_sandal','foot',{Main:'#A8703F',Trim:'#8A5A3A'}]]},
 camp:{look:[[W,'vest_top','body',{Main:'#D9822B',Trim:'#B5651D'}],[W,'cargo_bottom','body',{Main:'#6F7F4A',Dark:'#56633a'}],[W,'pants_cuff','foot',{Main:'#6F7F4A',Dark:'#56633a'}],
   [W,'body_pack','body',{Main:'#6F7F4A',Trim:'#56633a',Dark:'#3d4a2a',Roll:'#4F7F8C'}],[W,'head_beanie','hat',{Main:'#C8553D',Trim:'#F3EBDD',Pom:'#F3EBDD'}],[W,'foot_boot','foot',{Main:'#7a4a26',Trim:'#5a361c',Sole:'#3a2a1a'}]]},
 brick:{look:[[W,'tee_top','body',{Main:'#f6f4ee',Trim:'#dcd8cc'}],[W,'tee_sleeve','arm',{Main:'#f6f4ee',Trim:'#dcd8cc'}],[W,'hivis_top','body',{Main:'#F28C28',Trim:'#EDEFEA'}],[W,'pants_bottom','body',{Main:'#3a4a6a',Dark:'#28344c'}],[W,'pants_cuff','foot',{Main:'#3a4a6a',Dark:'#28344c'}],
   [W,'head_hard','hat',{Main:'#F4C430',Trim:'#E0A800'}],[W,'foot_boot','foot',{Main:'#7a4a26',Trim:'#5a361c',Sole:'#3a2a1a'}]]}};
K.SETS=SETS;K.lookOf=lookOf;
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
        const M=mats[pr.material]||toon('#cccccc',true),m=new THREE.Mesh(geo,M);m.userData.glb=1;g.add(m);if(!url.includes('/brewmaster/')&&!/Button|Yellow|Gold/.test(M.name)){const l=ink(geo);l.userData.glb=1;m.add(l);}});
      G.nodes[n.name]=g;});G.done=true;}).catch(e=>{console.warn('kip set',e);G.fail=true;});return G;}
// ---------- dress / undress ----------
const FILE=f=>f.startsWith('brew:')
  ?new URL('game-src/brewmaster/gear/'+f.slice(5)+'.glb?v=couture1',document.baseURI).href
  :'assets/characters/kip/sets/'+f+'.glb';
const mark=n=>n.traverse(x=>{x.__pxSkip=1;x.__islKeep=1;if(x.isMesh){const ns=!!x.userData.noShadow;x.castShadow=!ns;x.receiveShadow=!ns;}});
const itemOf=id=>{const S=window.__STYLE;return S&&S.BY&&S.BY[id]||null;};
function paint(n,q){if(!q)return;n.traverse(o=>{if(!o.isMesh||!o.material||o.material===INK)return;const v=q[o.material.name];if(v==null)return;
    if(Array.isArray(v)){const m=cloth(v[0],v[1],v[2]);if(m){o.material=m;return;}}const m=o.material.clone();m.name=o.material.name;m.color.copy(col(Array.isArray(v)?v[0]:v));if(o.material.name!=='Straw')m.map=null;o.material=m;});}
function resolve(id){if(SETS[id])return{look:SETS[id].look,apron:!!SETS[id].apron,steam:!!SETS[id].steam,scarf:'#C8553D',acc:null};
  let w={};try{w=JSON.parse(id.slice(2))||{};}catch(e){}const out={look:[],apron:!w.top&&!w.bottom,scarf:'#C8553D',acc:null};/* the café apron only while Kip wears no top and no bottom */
  Object.keys(w).forEach(slot=>{const it=itemOf(w[slot]);if(!it)return;if(it.patch&&it.patch.scarf){out.scarf=it.patch.scarf;return;}out.look=out.look.concat(lookOf(w[slot],it));});
  /* trousers go over the top (Paul, 14 Dec 2026: 'แก้ให้กางเกงทับเสื้อ'): a closed top (tee, tank, sweater, hoodie) is tucked in, so the bottom is drawn a little wider round Kip's middle and hides the top's hem; open shirts and jackets still hang over */
  const tp=w.top&&itemOf(w.top),tk=tp&&tp.patch&&tp.patch.top&&tp.patch.top.k;if(w.bottom&&tk&&TUCK[tk])out.look.forEach(l=>{if(l[2]==='body'&&/_bottom$/.test(l[1]))l[4]=TUCK[tk];});return out;}
const TUCK={tee:1.13,tank:1.12,sweater:1.25,hoodie:1.22};
K.apply=function(C,id){if(!C||!C.kip2||!C.arms)return;const st=C.__ks||(C.__ks={id:null,nodes:[]}),isW=typeof id==='string'&&id.slice(0,2)==='w:'&&!!window.__STYLE,want=SETS[id]||isW?id:null;
  const tier=want==='brewmaster'?window.brewOutfitTier?.()||1:0;
  if(st.id!==want||tier!==st.brewTier){
    if(st.brewTier&&!tier)C.arms.forEach((a,i)=>a.position.set(i?.15:-.15,.4,.05));
    st.brewTier=tier;
st.nodes.forEach(n=>{if(n.parent)n.parent.remove(n);});st.nodes=[];st.id=want;st.ready=false;st.steam=null;st.hat=null;st.r=null;st.pend=null;}
  if(!want){C.wear({bare:false,scarf:'#C8553D'});return;}
  if(!st.r){st.r=resolve(want);st.pend=st.r.look.slice();st.wantHat=st.r.look.some(l=>l[2]==='hat');}
  if(st.pend.length)st.pend=st.pend.filter(l=>{const F=glb(FILE(l[0]));if(!F.done)return true;const src=F.nodes[l[1]];if(!src)return false;
      const to=l[2]==='body'?[C.body]:l[2]==='arm'?C.arms:l[2]==='arm0'?[C.arms[0]]:l[2]==='arm1'?[C.arms[1]]:l[2]==='foot'?C.feet:[C.head];
      to.forEach(parent=>{const n=src.clone();if(l[4])n.scale.set(l[4],1,l[4]);paint(n,l[3]);mark(n);parent.add(n);st.nodes.push(n);if(l[2]==='hat')st.hat=n;
        if(l[1]==='arm_cup'&&st.r.steam){st.steam=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.014,10,8),new THREE.MeshBasicMaterial({color:0xFFFDF6,transparent:true,opacity:.7,depthWrite:false}));m.userData.noShadow=1;m.__pxSkip=1;const g=new THREE.Group();g.position.set(0,-.17,.035);g.rotation.x=1.1;g.add(m);parent.add(g);st.nodes.push(g);return m;});}});return false;});
  if(tier)C.arms.forEach((arm,i)=>arm.position.set(i?.18:-.18,.4,.119));
  st.ready=!st.pend.length;const hard=!!C.__hard;/* Big Mick's hard hat wins in Brick Town */
  C.wear({apron:st.r.apron,hat:hard?'hard':null,acc:null,bare:st.wantHat&&!hard&&!!st.hat,scarf:st.r.scarf});if(st.hat)st.hat.visible=!hard;
  if(st.steam){const t=performance.now()/1000;st.steam.forEach((m,i)=>{const k=(t*.5+i/3)%1;m.position.set(Math.sin(k*6+i)*.012,.07+k*.12,0);m.material.opacity=.7*(1-k);m.scale.setScalar(.7+k);});}};
K.cur=()=>K.id==='everyday'?null/* everyday = Kip as the game dresses him (S.outfit: bought aprons, hats, the Supporter set) */:SETS[K.id]?K.id:(typeof K.id==='string'&&K.id.slice(0,2)==='w:'&&window.__STYLE?K.id:null);
K.preload=id=>{try{resolve(id).look.forEach(l=>glb(FILE(l[0])));}catch(e){}};K.ready=(C)=>!!(C&&C.__ks&&C.__ks.ready);
if(SETS[K.id])K.preload(K.id);
console.log('KIP SETS (Look Lab) on',K.id);
}catch(e){console.warn('kip sets',e);}})();
