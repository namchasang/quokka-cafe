// Raid weapons (Paul, 23 Dec 2026: 'ออกแบบอาวุธที่จะดรอปจาก boss raid ให้ทุกอาชีพ ให้อาวุธมี vfx เวลาโจมตีปกติ').
// One family per raid boss, four forms per family: the weapon in Kip's hand always takes the form of the job he is using.
// Everything is sculpted in code (no files to load). A family = colours + a blade outline + a crest + a shard + a slash style + a ground mark,
// so a new raid boss needs one more entry in FAMILIES. Used by scene.js (the game) and raidlab.html (the Look Lab page).
export const FAMILIES={
 silk:{boss:'Sylvara',names:['Silkguard','Thornwing','Lunar Spindle','Dew Kettle'],style:0,
  body:0x6a45a0,deep:0x2c1a48,trim:0xf2c266,pale:0xf8e9f4,a:0xc77dff,b:0x7dffd6,lite:0xfff0ff},
 thorn:{boss:'Thorny-Strider',names:['Bramblewall','Spinifex Crescent','Stormroot Staff','Greenbriar Kettle'],style:1,
  body:0x7d6a3c,deep:0x3c3420,trim:0xc9ae62,pale:0xe6e6b4,a:0x3df08a,b:0xc8ff5a,lite:0xf2ffd8},
 ember:{boss:'Goanna-Fiend',names:['Cinderplate','Fireflick','Magma Sceptre','Ember Kettle'],style:2,
  body:0x6a4a42,deep:0x2a1a1a,trim:0xf0b040,pale:0xffdf9a,a:0xff6a1e,b:0xffd54a,lite:0xfff3c8},
 gale:{boss:'Vaelwing',names:['Galeguard','Skyfeather','Tempest Rod','Cloud Kettle'],style:3,
  body:0x4478bc,deep:0x1f3a6a,trim:0xe3ebf2,pale:0xf6fbff,a:0x3fd2ff,b:0xc8f8ff,lite:0xffffff},
 coral:{boss:'Maristelle',names:['Reefguard','Shellwing','Tidecrown Staff','Foam Kettle'],style:4,
  body:0xe8667f,deep:0x2a6f84,trim:0xf6d79a,pale:0xfff0e8,a:0x35e0d6,b:0xffa6c0,lite:0xf4fffb},
 frost:{boss:'Old Hoarfrost',names:['Winterguard','Snowfall Crescent','Hoarfrost Staff','Frostcap Kettle'],style:5,
  body:0x7cb0e0,deep:0x2f4f86,trim:0xe6f1ff,pale:0xffffff,a:0x3a9df0,b:0xa8e4ff,lite:0xeefaff}
};
export const familyOf=name=>{for(const k in FAMILIES)if(FAMILIES[k].names.includes(name))return k;return null};

const PI=Math.PI,sin=Math.sin,cos=Math.cos;

/* ---------- sculpting ---------- */
function sculptor(T,lit){
 const out={solid:[],glow:[]},m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s3=new T.Vector3(),p3=new T.Vector3();
 let base=new T.Matrix4();
 function add(g,c,p=[0,0,0],r=[0,0,0],s=1,glow=false){
  g=g.index?g.toNonIndexed():g;p=p||[0,0,0];r=r||[0,0,0];
  s=Array.isArray(s)?s:[s,s,s];
  m4.compose(p3.set(...p),q.setFromEuler(e.set(...r)),s3.set(...s)).premultiply(base);
  const n=new T.Matrix3().getNormalMatrix(m4),P=g.attributes.position,N=g.attributes.normal,col=new T.Color(c);
  if(!glow)col.multiplyScalar(lit);
  const L=out[glow?'glow':'solid'];
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m4);const a=[v.x,v.y,v.z];v.fromBufferAttribute(N,i).applyMatrix3(n).normalize();L.push(...a,v.x,v.y,v.z,col.r,col.g,col.b)}
 }
 const K={add,at(p,r,s,fn){const keep=base.clone();s=Array.isArray(s)?s:[s,s,s];base.multiply(new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(...s)));fn();base=keep},
  ball:(c,p,s,r,g)=>add(new T.SphereGeometry(1,14,10),c,p,r,s,g),
  octa:(c,p,s,r,g)=>add(new T.OctahedronGeometry(1),c,p,r,s,g),
  cone:(c,p,s,r,g,n=6)=>add(new T.ConeGeometry(1,1,n),c,p,r,s,g),
  rod:(c,p,s,r,g,n=10)=>add(new T.CylinderGeometry(1,1,1,n),c,p,r,s,g),
  box:(c,p,s,r,g)=>add(new T.BoxGeometry(1,1,1),c,p,r,s,g),
  ring:(c,p,R,t,r,g,arc=PI*2)=>add(new T.TorusGeometry(R,t,6,arc<6?18:30,arc),c,p,r,1,g),
  tube:(c,pts,t,g,seg=22)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),seg,t,6,false),c,[0,0,0],[0,0,0],1,g),
  lathe:(c,pts,g)=>add(new T.LatheGeometry(pts.map(a=>new T.Vector2(...a)),24),c,[0,0,0],[0,0,0],1,g),
  slab(c,pts,depth,g,z=0,bev=.008){const s=new T.Shape(pts.map(a=>new T.Vector2(...a)));const geo=new T.ExtrudeGeometry(s,{depth,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:1,steps:1,curveSegments:4});geo.translate(0,0,-depth/2+z);add(geo,c,[0,0,0],[0,0,0],1,g)}
 };
 function mesh(list,mat){
  const n=list.length/9,P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);
  for(let i=0;i<n;i++)for(let k=0;k<3;k++){P[i*3+k]=list[i*9+k];N[i*3+k]=list[i*9+3+k];C[i*3+k]=list[i*9+6+k]}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));
  return new T.Mesh(g,mat);
 }
 /* the ink line: the same shape pushed out along normals averaged where faces meet, so sharp edges do not split */
 function inkGeo(list,push){
  const n=list.length/9,map=new Map(),P=new Float32Array(n*3),key=i=>Math.round(list[i*9]*2e3)+','+Math.round(list[i*9+1]*2e3)+','+Math.round(list[i*9+2]*2e3);
  for(let i=0;i<n;i++){const k=key(i),a=map.get(k)||[0,0,0];a[0]+=list[i*9+3];a[1]+=list[i*9+4];a[2]+=list[i*9+5];map.set(k,a)}
  for(let i=0;i<n;i++){const a=map.get(key(i)),l=Math.hypot(...a)||1;for(let k=0;k<3;k++)P[i*3+k]=list[i*9+k]+a[k]/l*push}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));return g;
 }
 return {K,out,mesh,inkGeo};
}

/* blade outline of a family: t 0 (grip) .. 1 (tip) -> [centre offset, half width left, half width right], in units of the blade's own width */
const EDGE={
 silk:t=>{const w=Math.pow(sin(PI*Math.min(1,.16+t*.84)),.62)*(1-t*.35);return [.95*sin(PI*t*.72)*t,w*.62,w*.82]},
 thorn:t=>{const b=t*5.2%1,w=(1-t*.72)*(t>.96?.3:1);return [.12*sin(t*9),w*(.52+.62*b),w*(.52+.62*((t*5.2+.5)%1))]},
 ember:t=>{const w=t<.74?.62+.42*t:(1-t)/.26*.93;return [0,w*(1-.12*(t*6%1>.5)),w*(1-.12*((t*6+.5)%1>.5))]},
 gale:t=>{const f=1-(t*5%1)*.34,w=sin(PI*Math.min(1,.2+t*.8));return [.72*t*t,w*.42,w*1.18*f]},
 coral:t=>{const w=(1-Math.pow(t,3))*.68;return [.24*sin(t*PI*4),w,w]},
 frost:t=>{const w=t<.3?.45+t*1.9:(1-t)/.7*1.02;return [0,w*(1-.2*(t*4%1>.62)),w*(1-.2*((t*4+.4)%1>.62))]}
};
function blade(K,F,fam,L,W,depth){
 const n=26,out=(k,l0,l1)=>{const a=[],b=[];for(let i=0;i<=n;i++){const t=l0+(l1-l0)*i/n,[c,l,r]=EDGE[fam](t);a.push([(c-l*k)*W,t*L]);b.push([(c+r*k)*W,t*L])}return a.concat(b.reverse())};
 K.slab(F.pale,out(1,0,1),depth*.55);              /* bright cutting edge */
 K.slab(F.body,out(.68,0,.93),depth);              /* coloured body */
 K.slab(F.a,out(.2,.06,.84),depth*1.75,true,0,.003); /* the core that glows through both faces */
}
/* the family's sign, about 1 unit in radius, facing +z */
const CREST={
 silk(K,F){
  const o=[];for(let i=0;i<=22;i++){const a=.62+i/22*(PI*2-1.24);o.push([sin(a)*1,cos(a)*1])}
  for(let i=22;i>=0;i--){const a=.62+i/22*(PI*2-1.24);o.push([sin(a)*.74,cos(a)*.74+.24])}
  K.slab(F.trim,o,.16);
  for(let i=0;i<7;i++){const a=-1.5+i*.5;K.rod(F.b,[sin(a)*.4,cos(a)*.4+.05,.02],[.014,.72,.014],[0,0,-a],true,4)}
  for(const r of [.36,.6])K.ring(F.b,[0,.05,.02],r,.012,[0,0,.05],true,PI);
  K.octa(F.a,[0,.12,.12],[.2,.42,.17],0,true);K.octa(F.pale,[-.95,-.2,0],[.09,.2,.09],[0,0,.4]);K.octa(F.pale,[.95,-.2,0],[.09,.2,.09],[0,0,-.4]);
 },
 thorn(K,F){
  for(let i=0;i<10;i++){const a=i*PI/5,h=i%2?.62:.98;K.cone(i%2?F.trim:F.body,[sin(a)*h*.62,cos(a)*h*.62,0],[.15,h,.12],[0,0,-a],false,5)}
  for(let i=0;i<5;i++){const a=.3+i*PI*.4;K.cone(F.a,[sin(a)*.5,cos(a)*.5,.1],[.07,.5,.07],[0,0,-a],true,5)}
  K.ring(F.deep,[0,0,.06],.36,.1);K.octa(F.b,[0,0,.14],[.24,.3,.2],0,true);
 },
 ember(K,F){
  for(let i=0;i<9;i++){const a=i*PI*2/9,h=i%2?.55:.8;
   const s=[[-.16,0],[-.13,h*.5],[.09,h],[.04,h*.62],[.16,h*.45],[.16,0]];
   K.at([sin(a)*.36,cos(a)*.36,0],[0,0,-a],1,()=>{K.slab(i%2?F.b:F.a,s,.1,true,0,.01)})}
  K.rod(F.trim,[0,0,0],[.52,.2,.52],[PI/2,0,0],false,18);K.rod(F.deep,[0,0,.06],[.4,.16,.4],[PI/2,0,0],false,18);
  K.octa(F.b,[0,0,.18],[.2,.3,.15],0,true);
 },
 gale(K,F){
  const sp=[];for(let i=0;i<=26;i++){const a=i/26*PI*3.2,r=.12+.5*i/26;sp.push([cos(a)*r,sin(a)*r-.02,.08])}
  K.tube(F.trim,sp,.055,false,40);
  for(const s of [-1,1])for(let i=0;i<4;i++){const a=s*(.55+i*.36),h=1.02-i*.15;K.ball(i%2?F.pale:F.body,[sin(a)*h*.72,cos(a)*h*.62-.05,-.03*i],[.13,h*.46,.06],[0,0,-a])}
  K.ball(F.a,[0,0,.12],.2,0,true);
 },
 coral(K,F){
  for(let i=0;i<7;i++){const a=(i-3)*.36,h=1-Math.abs(i-3)*.07;K.ball(i%2?F.pale:F.body,[sin(a)*h*.5,cos(a)*h*.5-.25,0],[.15,h*.55,.12],[0,0,-a])}
  K.ball(F.trim,[0,-.38,.02],[.3,.16,.14]);
  for(const s of [-1,1]){K.tube(F.trim,[[s*.2,-.4,0],[s*.62,-.22,.02],[s*.82,.12,0],[s*1.02,.36,0]],.055,false,12);K.tube(F.trim,[[s*.68,-.12,0],[s*.95,-.12,.02],[s*1.12,.02,0]],.04,false,8)}
  K.ball(F.b,[0,-.12,.2],.21,0,true);K.ring(F.a,[0,-.12,.17],.3,.03,0,true);
 },
 frost(K,F){
  for(let i=0;i<6;i++){const a=i*PI/3;K.at([0,0,0],[0,0,-a],1,()=>{
   K.octa(F.pale,[0,.52,0],[.1,.5,.09]);K.octa(F.a,[0,.5,.02],[.045,.44,.11],0,true);
   for(const s of [-1,1])K.octa(F.body,[s*.16,.62,0],[.05,.24,.05],[0,0,-s*.95]);
  })}
  K.octa(F.a,[0,0,.06],[.22,.22,.2],[0,0,.4],true);K.ring(F.trim,[0,0,0],.3,.045);
 }
};
/* rim pieces of the shield */
const RIM={silk:(K,F,i)=>i%2?K.octa(F.a,[0,.06,0],[.028,.075,.028],0,true):K.octa(F.trim,[0,.03,0],[.035,.06,.03]),
 thorn:(K,F,i)=>K.cone(i%3?F.body:F.trim,[0,.07,0],[.042,.17,.035],[0,0,.3],false,5),
 ember:(K,F,i)=>i%2?K.cone(F.a,[0,.05,0],[.04,.13,.03],0,true,5):K.box(F.deep,[0,.02,0],[.12,.08,.06]),
 gale:(K,F,i)=>K.ball(i%2?F.pale:F.body,[.03,.05,-.01],[.05,.105,.02],[0,0,-.7]),
 coral:(K,F,i)=>K.ball(i%2?F.pale:F.body,[0,.02,0],[.062,.07,.04]),
 frost:(K,F,i)=>K.octa(i%2?F.pale:F.body,[0,.05,0],[.035,i%2?.12:.08,.035])};
const GEM={silk:(K,F,s)=>K.octa(F.a,[0,0,0],[s*.7,s*1.2,s*.7],0,true),thorn:(K,F,s)=>K.cone(F.a,[0,s*.3,0],[s*.7,s*2,s*.7],0,true,5),ember:(K,F,s)=>K.octa(F.b,[0,0,0],[s,s,s],0,true),
 gale:(K,F,s)=>K.ball(F.a,[0,0,0],[s*.8,s,s*.8],0,true),coral:(K,F,s)=>K.ball(F.b,[0,0,0],s*.9,0,true),frost:(K,F,s)=>K.octa(F.a,[0,0,0],[s*.7,s*1.35,s*.7],[0,.4,0],true)};

const FORM={
 sword(K,F,fam){
  K.rod(F.deep,[0,0,0],[.026,.2,.026]);for(let i=0;i<4;i++)K.ring(F.trim,[0,-.07+i*.045,0],.027,.006,[PI/2,0,0]);
  K.at([0,-.135,0],[0,0,0],1,()=>GEM[fam](K,F,.045));
  K.at([0,.135,0],[0,0,0],1,()=>{for(const s of [-1,1]){K.tube(F.trim,[[0,0,0],[s*.08,.005,0],[s*.145,.05,0]],.02,false,10);K.at([s*.155,.07,0],[0,0,-s*.5],1,()=>GEM[fam](K,F,.028))}K.ball(F.trim,[0,0,0],[.05,.035,.04])});
  K.at([0,.15,0],[0,0,0],1,()=>blade(K,F,fam,.86,.085,.034));
 },
 shield(K,F,fam){
  K.at([0,0,0],[PI/2,0,0],1,()=>{K.lathe(F.deep,[[0,-.02],[.2,-.02],[.33,-.045],[.345,-.02],[.33,.0]]);K.lathe(F.body,[[.335,-.012],[.28,.04],[.17,.075],[0,.09]])});
  K.ring(F.trim,[0,0,0],.335,.026);K.ring(F.trim,[0,0,.052],.235,.012);
  const n=fam==='coral'?16:fam==='gale'?18:14;for(let i=0;i<n;i++){const a=i/n*PI*2;K.at([sin(a)*.345,cos(a)*.345,0],[0,0,-a],1,()=>RIM[fam](K,F,i))}
  K.at([0,0,.092],[0,0,0],.205,()=>CREST[fam](K,F));
 },
 boomerang(K,F,fam){
  for(const s of [-1,1])K.at([0,0,0],[0,s>0?0:PI,0],1,()=>K.at([.015,-.03,0],[0,0,-1.02],1,()=>blade(K,F,fam,.52,.095,.036)));
  K.ball(F.trim,[0,.01,0],[.085,.07,.045]);K.at([0,.02,.03],[0,0,0],.115,()=>CREST[fam](K,F));K.at([0,.02,-.03],[0,PI,0],.115,()=>CREST[fam](K,F));
 },
 staff(K,F,fam){
  K.rod(F.deep,[0,0,0],[.024,1.18,.024]);
  const sp=[];for(let i=0;i<=40;i++){const a=i*.62;sp.push([cos(a)*.03,-.5+i*.0265,sin(a)*.03])}K.tube(F.trim,sp,.007,false,90);
  for(const y of [-.44,-.12,.12,.5])K.ring(F.trim,[0,y,0],.031,.011,[PI/2,0,0]);
  K.at([0,-.63,0],[PI,0,0],1,()=>GEM[fam](K,F,.045));
  K.cone(F.trim,[0,.58,0],[.06,.12,.06],[PI,0,0],false,8);
  /* the head sits on the cup: crests that are short below their middle sit lower */
   K.at([0,{gale:.735,coral:.765,frost:.8}[fam]||.83,0],[0,0,0],.235,()=>{CREST[fam](K,F);K.at([0,0,0],[0,PI,0],1,()=>CREST[fam](K,F))});
 },
 kettle(K,F,fam){
  K.lathe(F.body,[[0,-.13],[.1,-.13],[.155,-.08],[.17,-.01],[.15,.06],[.1,.105]]);
  K.lathe(F.trim,[[.098,.1],[.112,.108],[.098,.122]]);K.lathe(F.deep,[[.105,-.135],[.118,-.125],[.105,-.112]]);
  K.lathe(F.a,[[.158,-.075],[.166,-.06],[.17,-.045],[.1705,-.03]],true);
  K.lathe(F.pale,[[.1,.118],[.075,.15],[.03,.168],[0,.17]]);K.at([0,.2,0],[0,0,0],1,()=>GEM[fam](K,F,.036));
  K.tube(F.trim,[[.13,-.05,0],[.2,-.02,0],[.235,.06,0],[.285,.105,0]],.024,false,14);K.ball(F.a,[.292,.112,0],.022,0,true);
  K.tube(F.deep,[[-.13,.06,0],[-.235,.085,0],[-.255,-.01,0],[-.15,-.07,0]],.02,false,16);
  for(const s of [1,-1])K.at([0,-.005,s*.158],[0,s>0?0:PI,0],.095,()=>CREST[fam](K,F));
 }
};
const JOBFORM=['sword','boomerang','staff','kettle'];

/* ---------- models: one set of geometry per family + form, shared by every Kip on screen ---------- */
export function createArmory(T,{lit=.62,ink=.0085}={}){
 const cache=new Map();
 const ramp=new T.DataTexture(new Uint8Array([140,140,140,255,205,205,205,255,255,255,255,255]),3,1,T.RGBAFormat);ramp.needsUpdate=true;
 const solid=new T.MeshToonMaterial({vertexColors:true,gradientMap:ramp,emissive:0x1c1418,side:T.DoubleSide,shadowSide:T.BackSide});
 const glow=new T.MeshBasicMaterial({vertexColors:true}),line=new T.MeshBasicMaterial({color:0x4a3040,side:T.BackSide});
 function geo(fam,form){
  const k=fam+':'+form;if(cache.has(k))return cache.get(k);
  const S=sculptor(T,lit),F=FAMILIES[fam];FORM[form](S.K,F,fam);
  const a=S.mesh(S.out.solid,solid).geometry,b=S.mesh(S.out.glow,glow).geometry,c=S.inkGeo(S.out.solid,ink);
  const r={a,b,c};cache.set(k,r);return r;
 }
 function make(fam,form,{outline=true}={}){
  const g=new T.Group(),G=geo(fam,form),m=new T.Mesh(G.a,solid);m.castShadow=true;g.add(m,new T.Mesh(G.b,glow));
  if(outline)g.add(new T.Mesh(G.c,line));g.name='raid-'+fam+'-'+form;
  g.traverse(x=>{x.__pxSkip=1;x.__islKeep=1});return g;
 }
 /* a crest or a gem alone, for projectiles and the lab */
 FORM.crest=(K,F,fam)=>CREST[fam](K,F);FORM.gem=(K,F,fam)=>GEM[fam](K,F,1);
 return {make,geo,pulse(t){const k=.86+.14*sin(t*3.1);glow.color.setRGB(k,k,k)},
  dispose(){cache.forEach(r=>{r.a.dispose();r.b.dispose();r.c.dispose()});cache.clear();[solid,glow,line,ramp].forEach(x=>x.dispose())}};
}

/* Where each form sits on Kip 2 (units of his arm groups: the paw is at 0,-.135,0). arm 0 = left, 1 = right. */
export const GRIP={
 sword:{arm:1,p:[.01,-.15,.03],r:[1.5,1.35,0],s:.86},
 shield:{arm:0,p:[-.045,-.13,.075],r:[.62,-.42,0],s:.8},
 boomerang:{arm:1,p:[.05,-.16,.05],r:[1.15,1.25,-.5],s:.95},
 staff:{arm:1,p:[.035,-.145,.02],r:[.95,0,.12],s:.92},
 kettle:{arm:1,p:[.03,-.2,.1],r:[.95,-.9,0],s:.92}
};
/* put the family's weapon for `job` into an actor's paws; call it every frame, it only works when something changed */
export function createWielder(T,armory){
 const worn=new Map();
 return {
  wear(actor,job,fam,hide=false){
   let w=worn.get(actor);
   if(!fam){if(w&&w.key){w.parts.forEach(g=>g.parent&&g.parent.remove(g));w.key=null;w.parts=[]}return null}
   if(!w)worn.set(actor,w={key:null,parts:[]});
   const key=fam+job;
   if(w.key!==key){
    w.parts.forEach(g=>g.parent&&g.parent.remove(g));w.parts=[];w.key=key;
    for(const form of job===0?['sword','shield']:[JOBFORM[job]]){
     const G=GRIP[form],m=armory.make(fam,form);m.position.set(...G.p);m.rotation.set(...G.r);m.scale.setScalar(G.s);
     actor.arms[G.arm].add(m);w.parts.push(m);
    }
   }
   w.parts[0].visible=!hide;return w;
  },
  drop(actor){this.wear(actor,0,null);worn.delete(actor)},clear(){for(const a of [...worn.keys()])this.drop(a)}
 };
}

/* ---------- normal-attack effects ---------- */
/* Premultiplied blending: the effect covers what is behind it a little and adds light on top, so it reads on pale sand and on the dark raid floor. */
export function createArmsFx({T,scene,emit=()=>{},armory}){
 const V=T.Vector3,live=[],pools={};
 const blend={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
 const HASH='float h1(float n){return fract(sin(n*91.7)*4375.5);}float n1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}';
 /* a slash: a strip bent into a crescent in the vertex shader; a = colours, style = how the family's edge looks */
 const slashGeo=new T.PlaneGeometry(1,1,44,4);
 function slashMat(){return new T.ShaderMaterial({...blend,depthTest:false,uniforms:{k:{value:0},a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()},span:{value:2.4},r:{value:1.6},w:{value:.7},st:{value:0},dir:{value:1}},
  vertexShader:`varying vec2 q;uniform float span,r,w,dir,k;void main(){q=uv;float t=(uv.x-.5)*span*dir;float wd=w*pow(max(0.,sin(3.14159*clamp(uv.x,.0,1.))),.55);
   float rr=r*(1.+.16*k)-wd*(1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(sin(t)*rr,0.,cos(t)*rr,1.);}`,
  fragmentShader:`varying vec2 q;uniform float k,st;uniform vec3 a,b,c;${HASH}
   void main(){float u=q.x,v=q.y,f=k*1.95;
    float on=smoothstep(f,f-.07,u)*smoothstep(f-1.3,f-.35,u);
    float edge=smoothstep(.0,.18,v)*(1.-smoothstep(.93,1.,v)),hot=smoothstep(.62,.95,v),pat=1.,white=0.;
    if(st<.5){float l=abs(fract(v*5.+.25*sin(u*9.))-.5)*2.;pat=.62+.75*smoothstep(.55,.95,l);white=step(.985,h1(floor(u*70.)+floor(v*9.)*7.));}
    else if(st<1.5){float j=abs(fract(u*11.)-.5)*2.;edge*=1.-smoothstep(.62+.36*j,.66+.36*j,v);pat=.5+.6*j;hot=smoothstep(.3,.9,v)*j;}
    else if(st<2.5){float n=n1(u*13.-k*9.)*.6+n1(u*31.+v*6.-k*17.)*.4;edge=smoothstep(.05+.55*n,.35+.55*n,v)*(1.-smoothstep(.95,1.,v));hot=smoothstep(.55,.9,v-.25*n);}
    else if(st<3.5){float d1=exp(-120.*(v-.86)*(v-.86)),d2=exp(-160.*(v-.5)*(v-.5)),d3=exp(-190.*(v-.24)*(v-.24));edge=clamp(d1+.75*d2+.5*d3,0.,1.);hot=d1;pat=.75+.4*n1(u*26.-k*20.);}
    else if(st<4.5){float s=.84+.07*sin(u*34.+k*20.);edge=smoothstep(.0,.3,v)*(1.-smoothstep(s,s+.05,v));white=smoothstep(s-.2,s-.03,v)*(.5+.5*n1(u*60.));pat=.55+.4*v;}
    else{float id=floor(u*13.+v*3.);pat=.4+.85*h1(id);white=smoothstep(.92,1.,h1(id+3.))*.8;hot=smoothstep(.7,.9,v);}
    float fade=1.-smoothstep(.62,1.,k);float al=on*edge*pat*fade;
    float head=on*smoothstep(f-.2,f-.03,u)*edge;
    vec3 col=mix(a,b,v)*(.75+.5*pat)+c*(.7*hot+white)*on;
    gl_FragColor=vec4(col*al*.86+c*head*.4*fade,clamp(al*.66,0.,1.));}`})}
 /* ground marks: one painted picture per family */
 const marks={};
 function mark(fam){
  if(marks[fam])return marks[fam];
  const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.translate(128,128);x.strokeStyle=x.fillStyle='#fff';x.lineCap='round';x.lineWidth=4;
  const circ=(r,w)=>{x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,PI*2);x.stroke()};
  if(fam==='silk'){for(let i=0;i<12;i++){x.rotate(PI/6);x.lineWidth=2.4;x.beginPath();x.moveTo(0,-12);x.lineTo(0,-116);x.stroke()}
   for(let j=1;j<=5;j++){x.lineWidth=j===5?4:2.2;x.beginPath();for(let i=0;i<=12;i++){const a=i*PI/6,r=j*22;if(!i)x.moveTo(sin(a)*r,-cos(a)*r);else{const m=a-PI/12;x.quadraticCurveTo(sin(m)*r*.84,-cos(m)*r*.84,sin(a)*r,-cos(a)*r)}}x.stroke()}}
  else if(fam==='thorn'){circ(70,5);for(let i=0;i<14;i++){x.rotate(PI/7);x.beginPath();x.moveTo(-9,-66);x.quadraticCurveTo(-2,-92,i%2?14:4,i%2?-120:-104);x.quadraticCurveTo(8,-88,9,-66);x.fill();x.beginPath();x.moveTo(-5,-60);x.lineTo(2,-34);x.lineTo(6,-60);x.fill()}}
  else if(fam==='ember'){circ(52,7);for(let i=0;i<11;i++){x.rotate(PI*2/11);const h=i%2?118:92;x.beginPath();x.moveTo(-15,-58);x.bezierCurveTo(-18,-86,4,-84,2,-h);x.bezierCurveTo(16,-92,18,-76,13,-58);x.fill()}for(let i=0;i<7;i++){x.rotate(PI*2/7);x.lineWidth=3;x.beginPath();x.moveTo(0,-8);x.lineTo(6,-24);x.lineTo(-3,-44);x.stroke()}}
  else if(fam==='gale'){for(let j=0;j<3;j++){x.rotate(PI*2/3);for(let k=0;k<3;k++){x.lineWidth=7-k*2;x.beginPath();for(let i=0;i<=30;i++){const a=i/30*2.6+k*.22,r=20+i/30*96-k*9;const X=sin(a)*r,Y=-cos(a)*r;i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}}}
  else if(fam==='coral'){for(let j=0;j<3;j++){x.lineWidth=6-j*1.4;x.beginPath();for(let i=0;i<=96;i++){const a=i/96*PI*2,r=112-j*32+5*sin(a*(10-j*2));i?x.lineTo(sin(a)*r,cos(a)*r):x.moveTo(sin(a)*r,cos(a)*r)}x.stroke()}for(let i=0;i<16;i++){const a=i*2.4,r=30+(i*37)%80;x.lineWidth=2.4;x.beginPath();x.arc(sin(a)*r,cos(a)*r,3+i%4*2,0,PI*2);x.stroke()}}
  else for(let i=0;i<6;i++){x.rotate(PI/3);x.lineWidth=7;x.beginPath();x.moveTo(0,0);x.lineTo(0,-116);x.stroke();x.lineWidth=5;for(const [y,l] of [[-44,20],[-70,28],[-94,18]]){x.beginPath();x.moveTo(-l,y-l*.8);x.lineTo(0,y);x.lineTo(l,y-l*.8);x.stroke()}}
  const t=new T.CanvasTexture(c);t.minFilter=T.LinearFilter;t.generateMipmaps=false;return marks[fam]=t;
 }
 const plane=new T.PlaneGeometry(2,2);
 const markMat=()=>new T.ShaderMaterial({...blend,uniforms:{map:{value:null},a:{value:new T.Color()},c:{value:new T.Color()},k:{value:0}},
  vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 q;uniform sampler2D map;uniform vec3 a,c;uniform float k;void main(){float r=length(q);if(r>1.)discard;float m=texture2D(map,q*.5+.5).a;
   float open=smoothstep(k*3.2,k*3.2-.25,r),front=exp(-60.*(r-k*3.)*(r-k*3.)),fade=1.-smoothstep(.45,1.,k);
   float al=(m*open+front*.55+.16*open*(1.-r))*fade;gl_FragColor=vec4(mix(a,c,m*.55+front*.4)*al,al*.5);}`});
 /* light: a soft round glow that faces the camera */
 const gc=document.createElement('canvas');gc.width=gc.height=64;{const x=gc.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.18,'#ffffffd0');g.addColorStop(.45,'#ffffff48');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,64,64)}
 const gt=new T.CanvasTexture(gc);
 /* a ribbon that follows a moving head: tapered, turned to the camera (its direction is read when a ribbon is drawn and used on the next frame) */
 const RN=26,eye=new V(0,.6,.8),tmp=new V(),inv=new T.Matrix4();
 const look=(r,s,c)=>{inv.copy(scene.matrixWorld).invert();c.getWorldDirection(tmp).negate().transformDirection(inv);eye.copy(tmp)};
 function ribbon(){const g=new T.BufferGeometry(),P=new T.BufferAttribute(new Float32Array(RN*6),3),U=new Float32Array(RN*4),ix=[];
  for(let i=0;i<RN;i++){U.set([i/(RN-1),0,i/(RN-1),1],i*4);if(i<RN-1){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
  g.setAttribute('position',P);g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(ix);
  const m=new T.Mesh(g,new T.ShaderMaterial({...blend,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},f:{value:1}},
   vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 q;uniform vec3 a,b;uniform float f;void main(){float y=abs(q.y*2.-1.),e=1.-y*y,al=e*pow(1.-q.x,1.3)*smoothstep(0.,.07,q.x)*f;vec3 col=mix(a,b,(1.-smoothstep(0.,.42,q.x))*(1.-y)*.85);gl_FragColor=vec4(col*al*1.2,al*.6);}'}));
  m.frustumCulled=false;m.userData.pts=[];m.onBeforeRender=look;return m}
 const dummy=new T.Object3D(),X=new V(),Y=new V(),Z=new V(),basis=new T.Matrix4();
 const MAKE={
  slash:()=>{const m=new T.Mesh(slashGeo,slashMat());m.frustumCulled=false;m.onBeforeRender=look;return m},mark:()=>{const m=new T.Mesh(plane,markMat());m.rotation.x=-PI/2;return m},ribbon,
  light:()=>new T.Sprite(new T.SpriteMaterial({map:gt,blending:T.AdditiveBlending,transparent:true,depthWrite:false})),
  crown:()=>{const g=new T.CylinderGeometry(1,.62,1,28,3,true);const P=g.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i)+.5,a=Math.atan2(P.getX(i),P.getZ(i));P.setY(i,y*(1+.34*sin(a*7)*y))}
   return new T.Mesh(g,new T.ShaderMaterial({...blend,uniforms:{a:{value:new T.Color()},c:{value:new T.Color()},f:{value:1}},vertexShader:'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float h;uniform vec3 a,c;uniform float f;void main(){float al=(.25+.75*h)*f;gl_FragColor=vec4(mix(a,c,h*h)*al,al*.55);}'}))}
 };
 const take=k=>{const a=pools[k]||(pools[k]=[]),m=a.pop()||MAKE[k]();m.userData.pool=k;m.renderOrder=k==='mark'?1:3;m.visible=true;m.traverse(x=>{x.__pxSkip=1;x.__islKeep=1});scene.add(m);return m};
 const give=m=>{scene.remove(m);m.visible=false;const k=m.userData.pool;if(k)pools[k].push(m)};
 /* shards and heads: per family */
 function shardsFor(fam){const key='sh'+fam;if(!MAKE[key])MAKE[key]=()=>{const m=new T.InstancedMesh(armory.geo(fam,'gem').b,new T.MeshBasicMaterial({vertexColors:true}),12);m.frustumCulled=false;return m};return take(key)}
 function headFor(fam,form){const key='hd'+fam+form;if(!MAKE[key])MAKE[key]=()=>armory.make(fam,form,{outline:form!=='crest'&&form!=='gem'});return take(key)}
 const add=(m,life,fn,delay=0)=>{const a={m,life,t:-delay,fn};m.visible=!delay;live.push(a);return a};
 const C=(u,c)=>u.value.set(c);
 function slash(F,at,yaw,o){const m=take('slash'),u=m.material.uniforms;C(u.a,F.a);C(u.b,F.b);C(u.c,F.lite);u.st.value=F.style;u.span.value=o.span||2.5;u.r.value=o.r||1.7;u.w.value=o.w||1.05;u.dir.value=o.dir||1;u.k.value=0;
  m.position.copy(at);m.position.y+=o.y||.66;
  /* the plane of the cut leans towards the camera, so it never shows edge-on whichever way Kip faces; roll alternates the hits */
  Z.set(sin(yaw),0,cos(yaw));Y.set(eye.x,eye.y+(o.flat?3:.75),eye.z).normalize();X.crossVectors(Y,Z).normalize();Z.crossVectors(X,Y).normalize();basis.makeBasis(X,Y,Z);m.quaternion.setFromRotationMatrix(basis);if(o.roll)m.rotateZ(o.roll);
  add(m,o.life||.34,k=>{u.k.value=k;if(o.fly)m.position.addScaledVector(o.fly,.016)},o.delay)}
 function ground(F,fam,at,r,life=.7,delay=0){const m=take('mark'),u=m.material.uniforms;u.map.value=mark(fam);C(u.a,F.a);C(u.c,F.lite);u.k.value=0;m.position.copy(at);m.position.y+=.15;m.rotation.z=Math.random()*6;m.scale.setScalar(r);
  add(m,life,k=>{u.k.value=k;m.rotation.z+=.012},delay)}
 function light(c,at,s,life=.22,o=1,delay=0){const m=take('light');m.material.color.set(c);m.position.copy(at);add(m,life,k=>{m.scale.setScalar(s*(.55+.75*k));m.material.opacity=o*(1-k)*(1-k)},delay);return m}
 function shards(F,fam,at,n,power=1){const m=shardsFor(fam),list=[];for(let i=0;i<12;i++){const a=i/n*PI*2+Math.random(),q=.6+Math.random();list.push({v:new V(sin(a)*2.6*q*power,2.2+2.6*Math.random()*power,cos(a)*2.6*q*power),p:new V(0,0,0),r:Math.random()*6,s:i<n?.05+.06*Math.random():0})}
  m.position.copy(at);let last=0;add(m,.6,k=>{const dt=(k-last)*.6;last=k;list.forEach((s,i)=>{s.v.y-=11*dt;s.p.addScaledVector(s.v,dt);dummy.position.copy(s.p);dummy.rotation.set(s.r+k*9,s.r*2,k*7);dummy.scale.setScalar(Math.max(.0001,s.s*(1-k)));dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.instanceMatrix.needsUpdate=true})}
 function sparks(F,at,n,up=2.5){for(let i=0;i<n;i++){const a=Math.random()*PI*2,r=1.4+Math.random()*1.8;emit(at,[F.a,F.b,F.lite][i%3],new V(cos(a)*r,up*(.4+Math.random()),sin(a)*r),.04+Math.random()*.05,.28+Math.random()*.3)}}
 function follow(rb,F,wide){const u=rb.material.uniforms;C(u.a,F.a);C(u.b,F.lite);u.f.value=1;rb.userData.pts.length=0;rb.position.set(0,0,0);
  const put=()=>{const L=rb.userData.pts,P=rb.geometry.attributes.position;
   for(let i=0;i<RN;i++){const c=L[Math.min(i,L.length-1)],n=L[Math.min(i+1,L.length-1)],o=L[Math.max(0,Math.min(i-1,L.length-1))],x=o.x-n.x,y=o.y-n.y,z=o.z-n.z;
    let a=y*eye.z-z*eye.y,b=z*eye.x-x*eye.z,d=x*eye.y-y*eye.x;const l=Math.hypot(a,b,d)||1,w=wide*(1-i/RN*.7)/l;a*=w;b*=w;d*=w;
    P.setXYZ(i*2,c.x+a,c.y+b,c.z+d);P.setXYZ(i*2+1,c.x-a,c.y-b,c.z-d)}P.needsUpdate=true};
  return (q,more)=>{const L=rb.userData.pts;L.unshift(q.clone());if(L.length>RN)L.pop();if(!more)put()}}
 function impact(F,fam,at,o={}){const q=at.clone();q.y+=o.y??.75;light(F.lite,q,o.s||1.5,.2,.95);light(F.a,q,(o.s||1.5)*1.7,.32,.6);shards(F,fam,q,o.n||7,o.power||1);sparks(F,q,o.k||7);ground(F,fam,at,o.r||1.15,o.life||.6)}

 /* big = a boss: the hit shows on the side Kip strikes from, and larger, so the body does not hide it */
 const face=(from,to,big)=>{const q=to.clone(),x=from.x-to.x,z=from.z-to.z,l=Math.hypot(x,z)||1,d=Math.min(l*.6,big?1.7:.25);q.x+=x/l*d;q.z+=z/l*d;return q};
 const grow=(o,big)=>big?{...o,s:(o.s||1.5)*1.35,r:(o.r||1.15)*1.5,power:(o.power||1)*1.25}:o;
 let boomOut=0;
 const api={
  /* job 0: three-hit chain. Every form keeps the family's own edge, so the same swing looks like silk, thorns, fire, wind, surf or ice. */
  slash(fam,from,to,step=0,big=false){const F=FAMILIES[fam],yaw=Math.atan2(to.x-from.x,to.z-from.z);
   if(step===0)slash(F,from,yaw,{dir:1,roll:.22,life:.4});
   else if(step===1){slash(F,from,yaw,{dir:-1,roll:-.22,r:1.8,life:.4});}
   else{slash(F,from,yaw,{dir:1,roll:.4,r:2.05,w:1.05,span:2.9});slash(F,from,yaw,{dir:-1,roll:-.4,r:2.05,w:1.05,span:2.9,delay:.05});slash(F,from,yaw,{dir:1,r:2.35,w:.5,span:6.1,life:.46,delay:.1,y:.3,flat:1})}
   impact(F,fam,face(from,to,big),grow(step===2?{s:2.2,n:12,k:14,r:1.7,life:.8,power:1.35}:{},big));},
  /* job 1: the boomerang itself flies out on a curve, cuts, and comes back to the paw */
  boomerang(fam,from,to,get,big=false){const F=FAMILIES[fam],m=headFor(fam,'boomerang'),r1=take('ribbon'),r2=take('ribbon'),f1=follow(r1,F,.17),f2=follow(r2,{...F,a:F.b},.07);
   const a=from.clone(),b=to.clone();a.y+=.75;b.y+=.8;const d=b.clone().sub(a),len=Math.hypot(d.x,d.z)||1,sx=-d.z/len,sz=d.x/len,out=Math.max(.13,Math.min(.28,len/30)),back=out*1.5+.08,life=out+back;let hit=0;boomOut++;
   const q=new V(),tip=new V(),tip2=new V();m.scale.setScalar(1.25);let was=0;
   const where=t=>{let bow;
    if(t<out){const f=t/out;q.copy(a).lerp(b,f);bow=sin(PI*f)*Math.min(1.5,len*.2)}
    else{const f=(t-out)/back,h=get?get():from;tip.copy(h);tip.y+=.75;q.copy(b).lerp(tip,f*f*(3-2*f));bow=-sin(PI*f)*Math.min(2.1,len*.3)}
    q.x+=sx*bow;q.z+=sz*bow;return q};
   add(m,life,k=>{const t=k*life;if(!hit&&t>=out){hit=1;impact(F,fam,face(from,to,big),grow({s:1.35,n:6,r:1},big))}
    const n=Math.max(1,Math.min(8,Math.ceil((t-was)/.011)));for(let i=1;i<=n;i++){const g=was+(t-was)*i/n,w=g*34;where(g);f1(q,i<n);f2(tip2.set(q.x+cos(w)*.42,q.y,q.z+sin(w)*.42),i<n)}was=t;m.position.copy(q);m.rotation.set(-PI/2+.28,0,t*34)}).end=()=>{boomOut=Math.max(0,boomOut-1);light(F.lite,q,.8,.16,.8)};
   for(const rb of [r1,r2])add(rb,life+.16,k=>{rb.material.uniforms.f.value=1-Math.max(0,k*(life+.16)-life)/.16});
   light(F.a,a,1.1,.16,.8)},
  get flying(){return boomOut>0},
  /* job 2: the family's crest as a small orb with two threads winding round its path, then the ground mark opens */
  orb(fam,from,to,big=false){const F=FAMILIES[fam],m=headFor(fam,'crest'),h=take('light'),r1=take('ribbon'),r2=take('ribbon'),f1=follow(r1,F,.1),f2=follow(r2,{...F,a:F.b},.1);
   const a=from.clone(),b=to.clone();a.y+=1.25;b.y+=.8;const d=b.clone().sub(a),len=d.length()||1,life=Math.max(.16,Math.min(.38,len/26)),hx=-d.z/(Math.hypot(d.x,d.z)||1),hz=d.x/(Math.hypot(d.x,d.z)||1),q=new V(),w=new V();let was=0;
   m.scale.setScalar(.27);h.material.color.set(F.a);h.material.opacity=.9;h.scale.setScalar(1.25);light(F.lite,a,1.3,.2,.9);sparks(F,a,4,1.5);
   add(m,life,k=>{q.copy(a).lerp(b,k);q.y+=sin(PI*k)*.35;m.position.copy(q);m.rotation.set(-.5,0,k*11);h.position.copy(q);
    for(let i=3;i>=0;i--){const g=was+(k-was)*(1-i/4),s=g*13;q.copy(a).lerp(b,g);q.y+=sin(PI*g)*.35;w.set(q.x+hx*cos(s)*.3,q.y+sin(s)*.3,q.z+hz*cos(s)*.3);f1(w,i);w.set(q.x-hx*cos(s)*.3,q.y-sin(s)*.3,q.z-hz*cos(s)*.3);f2(w,i)}was=k}).end=()=>impact(F,fam,face(from,to,big),grow({s:1.9,n:9,k:9,r:1.3,life:.75},big));
   add(h,life,()=>{});for(const rb of [r1,r2])add(rb,life+.18,k=>{rb.material.uniforms.f.value=1-Math.max(0,k*(life+.18)-life)/.18})},
  /* job 3: a glowing drop from the kettle; scene.js moves it (its own cup flight), or `pour` flies it alone for the lab */
  drop(fam){const F=FAMILIES[fam],m=headFor(fam,'gem'),h=take('light'),rb=take('ribbon'),f=follow(rb,F,.15);m.scale.setScalar(.12);h.material.color.set(F.a);h.material.opacity=.95;h.scale.setScalar(1);let done=0,s=0;
   const A=add(m,9,()=>{}),B=add(h,9,()=>{}),D=add(rb,9,()=>{});
   return {move(q){if(done)return;s+=.4;m.position.copy(q);m.rotation.set(s,s*.7,0);h.position.copy(q);f(q)},
    hit(q,from,big){if(done)return;done=1;A.t=B.t=9;D.life=.18;D.t=0;D.fn=k=>{rb.material.uniforms.f.value=1-k};if(q)api.splash(fam,from?face(from,q,big):q,big?1.35:1)}}},
  splash(fam,to,big=1){const F=FAMILIES[fam],m=take('crown'),u=m.material.uniforms;C(u.a,F.a);C(u.c,F.lite);m.position.copy(to);m.position.y+=.12;
   add(m,.42,k=>{const o=1-Math.pow(1-k,3);m.scale.set((.35+.8*o)*big,1.05*sin(PI*Math.min(1,k*1.05))*big+.001,(.35+.8*o)*big);u.f.value=1-k*k});impact(F,fam,to,{s:1.5*big,n:8,k:9,r:1.2*big,y:.5})},
  pour(fam,from,to){const d=api.drop(fam),a=from.clone(),b=to.clone();a.y+=1;b.y+=.76;const life=.16+a.distanceTo(b)*.041,q=new V(),g=take('light');g.material.opacity=0;add(g,life,k=>{q.copy(a).lerp(b,k);q.y+=4*k*(1-k)*.85;d.move(q)}).end=()=>d.hit(to)},
  attack(fam,job,from,to,step,get,big){if(job===0)api.slash(fam,from,to,step,big);else if(job===1)api.boomerang(fam,from,to,get,big);else if(job===2)api.orb(fam,from,to,big);else api.pour(fam,from,to)},
  update(dt){for(let i=live.length-1;i>=0;i--){const a=live[i];if(!a)continue;a.t+=dt;if(a.t<0)continue;a.m.visible=true;const k=Math.min(1,a.t/a.life);a.fn(k);if(k>=1){live.splice(i,1);give(a.m);if(a.end)a.end()}}},
  reset(){for(const a of live.splice(0))give(a.m);boomOut=0},
  /* draw every kind once, tiny, so the first real hit does not wait for shaders */
  warm(fam,at){const F=FAMILIES[fam];for(const k of ['slash','mark','light','ribbon','crown']){const m=take(k);m.position.copy(at);m.scale.setScalar(.001);add(m,.12,()=>{})}mark(fam);return F},
  count:()=>live.length
 };
 return api;
}
