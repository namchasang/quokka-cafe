// Outback biome monsters (Brick Town group maps: Salt Lake, Wildflower Plains, Old Diggings, Brick Outpost).
// Paul, 19 Dec 2026, from the "Outback Biome production sheet": Sand-Scuttler, Scrub-Emu, Bush-Wombat
// (normal), Ironbark Goanna-Brute (elite) and Goliath Red-Ridge Megalania (boss). Built in code from toon
// shapes with vertex colours so scene.js can use its own toon material (one emissive for the hit flash).
// Each species maps to one of scene.js's four behaviour classes `k` (0 puff, 1 rush, 2 dive, 3 boss).
export const OUTBACK_ZONES={
  bsalt:[0,2,1],          // pass-through map: light monsters + Bush-Wombat
  bflow:[0,2,1],
  outpost:[0,2],
  bdig:[2,1,0]            // plus one elite and the boss, placed far from the arrival spot
};
export const OUTBACK=[
  {id:'scuttler',name:'Sand-Scuttler',k:2,dodge:.25,hpx:.8,xp:22,coins:3,drop:'Horned Scale',combo:['dive','puff'],moves:{dive:'Sand Pounce',puff:'Dust Burst'}},
  {id:'emu',name:'Scrub-Emu',k:1,dodge:.25,hpx:.95,xp:32,coins:4,drop:'Red Plume',combo:['rush','fan'],moves:{rush:'Scrub Kick',fan:'Shriek'}},
  {id:'wombat',name:'Bush-Wombat',k:0,hpx:1.5,xp:28,coins:4,drop:'Spiny Quill',combo:['rush','web'],cloud:0xd9833a,moves:{rush:'Roll Bash',web:'Earth Dig'}},
  {id:'goanna',name:'Ironbark Goanna-Brute',k:1,elite:true,dodge:.15,hpx:2.6,rx:1.35,xp:95,coins:12,drop:'Ironbark Plate',combo:['rush','sweep','fan'],moves:{rush:'Armor Crush',sweep:'Tail Sweep',fan:'Fang Snap'}},
  {id:'cococrab',name:'Cococrab',map:'fleigh',lv:38,k:0,hpx:1.25,xp:30,drop:'Coconut Shard',combo:['sweep','rush'],moves:{sweep:'Coconut Clap',rush:'Side Scuttle'},cloud:0xff8742},
  {id:'kitewing',name:'Kitewing',map:'fleigh',lv:41,k:2,hpx:.9,xp:30,drop:'Kite Plume',combo:['dive','fan'],moves:{dive:'Kite Dive',fan:'Gust Fan'},cloud:0x62e7ff},
  {id:'bubblebell',name:'Bubblebell',map:'fsouth',lv:44,k:0,hpx:1,xp:30,drop:'Bubble Jelly',combo:['web','puff'],moves:{web:'Tide Pool',puff:'Bubble Pop'},cloud:0xbf94ff},
  {id:'shell_otter',name:'Shell Otter',map:'fsouth',lv:48,k:1,hpx:1.2,xp:30,drop:'Rose Shell',combo:['rush','sweep'],moves:{rush:'Shell Slide',sweep:'Tail Splash'},cloud:0xffabc1}
];
const LIT=.66;
// One vertex-colour batch per moving joint. Local forward is +Z.
function shoreModel(T,id,mat){
 const batches=new Map(),legs=[],parts={};
 function joint(parent,x=0,y=0,z=0){
  const j=new T.Group();j.position.set(x,y,z);parent?.add(j);return j
 }
 const g=joint(),h=parts.head=joint(g),cream=0xffedbc,ink=0x271732,gold=0xffaa32;
 function oval(j,c,x,y,z,u,v,w,roll=0,pitch=0){
  let q=batches.get(j);if(!q)batches.set(j,q={p:[],n:[],c:[],i:[]});
  const geo=new T.SphereGeometry(1,u+v+w>.8?20:10,u+v+w>.8?14:8);
  geo.scale(u,v,w);geo.rotateZ(roll);geo.rotateX(pitch);geo.translate(x,y,z);
  const a=geo.attributes,base=q.p.length/3,col=new T.Color(c);
  for(let i=0;i<a.position.count;i++){
   const f=.81+.19*a.normal.getY(i);
   q.c.push(col.r*f,col.g*f,col.b*f)
  }
  q.p.push(...a.position.array);q.n.push(...a.normal.array);
  for(const i of geo.index.array)q.i.push(base+i);
  geo.dispose()
 }
 function face(y,z,x){
  const eyes=parts.eyes=joint(h,0,y,z);
  for(const s of [-1,1]){
   oval(eyes,ink,s*x,0,0,.066,.093,.055);
   oval(eyes,0xffffff,s*x-.015,.036,.047,.023,.026,.014);
   oval(eyes,0xa85a40,s*x,-.047,.043,.031,.015,.009);
   oval(h,0xff816f,s*(x+.07),y-.078,z-.034,.073,.032,.04)
  }
 }
 const crab=id==='cococrab',bird=id==='kitewing',bell=id==='bubblebell';
 if(crab){
  h.position.y=.44;
  oval(h,0xa6412b,0,.13,-.09,.51,.43,.48);
  oval(h,0xff643a,0,0,.15,.47,.29,.39);
  oval(h,cream,0,-.12,.28,.32,.159,.26);face(.035,.51,.164);
  for(const s of [-1,1]){
   for(let n=0;n<3;n++){
    const leg=joint(g,s*.31,.28,.23-n*.23);legs.push(leg);
    oval(leg,0xd33e32,s*.13,-.105,0,.095,.228,.083,s*.74)
   }
   const claw=parts['claw'+s]=joint(h,s*.4,0,.2);
   oval(claw,0xff582e,s*.21,.04,.13,.191,.21,.17);
   oval(claw,gold,s*.28,.188,.137,.1,.155,.14,-s*.3);
   oval(claw,cream,s*.11,.153,.157,.061,.108,.097,s*.38);
   oval(h,0x72bc38,s*.14,.587,-.04,.236,.064,.098,s*.55)
  }
  for(let i=0;i<3;i++)oval(h,0xffbf70,.105*(i-1),.432+(i%2)*.046,.198,.045,.044,.041)
 }else if(bird){
  h.position.set(0,.15,.22);
  oval(g,0x237987,0,0,-.09,.325,.31,.48);
  oval(h,cream,0,0,0,.336,.325,.316);face(.02,.278,.137);
  oval(h,gold,0,-.05,.348,.106,.061,.119);
  for(const s of [-1,1]){
   oval(h,0x18aed0,s*.1,.293,-.073,.07,.09,.23,0,.51);
   oval(g,0x146597,s*.097,0,-.54,.093,.043,.361,0,.22);
   const wing=parts['fin'+s]=joint(g,s*.21,.05,0);
   for(let i=0;i<6;i++)oval(wing,[0x155381,0x1995b1,0x65dad3,cream,gold,cream][i],s*(.28+.04*i),.015*i,.15-i*.098,.34+.03*i,.053,.119,s*(.18-.059*i))
  }
 }else if(bell){
  oval(h,0x8761c9,0,0,0,.45,.36,.45);
  oval(h,0x71e2eb,0,.094,0,.44,.353,.44);face(.027,.412,.144);
  for(let i=0;i<10;i++){
   const x=Math.sin(i*.628),z=Math.cos(i*.628);
   oval(h,i%2?0xe89aec:0xffd8fa,x*.392,-.125,z*.392,.152,.11,.144);
   const arm=joint(h,x*.295,-.16,z*.295);legs.push(arm);
   oval(arm,0xad78dc,0,-.128,0,.044,.19+.035*(i%3),.044);
   oval(arm,0xffcc84,0,-.303-.035*(i%3),0,.06,.069,.06)
  }
  oval(h,0xffffff,-.142,.349,.195,.088,.039,.07);
  oval(h,0xb8ffff,.04,.46,-.04,.086,.086,.086)
 }else{
  h.position.set(0,.794,.086);
  oval(g,0x92452b,0,.398,0,.323,.39,.305);
  oval(g,cream,0,.388,.157,.243,.315,.176);
  oval(h,0xc26a33,0,0,0,.401,.355,.355);face(.028,.321,.15);
  for(const s of [-1,1]){
   oval(h,0x793622,s*.306,.237,-.04,.121,.123,.089);
   oval(h,0xf89668,s*.306,.237,.004,.078,.077,.068);
   oval(h,cream,s*.079,-.073,.313,.116,.093,.081);
   for(let n=0;n<3;n++)oval(h,cream,s*.254,-.072+n*.029,.269,.153,.005,.005,s*(n-1)*.17);
   const leg=joint(g,s*.176,.172,.04);legs.push(leg);
   oval(leg,0x653128,0,-.075,.049,.136,.095,.174);
   oval(g,0x763626,s*.216,.43,.238,.093,.176,.099,s*.45)
  }
  for(let n=-2;n<=2;n++)oval(g,n%2?0xff8294:0xffcab3,.052*n,.389,.355,.047,.14,.036,-n*.345);
  oval(h,ink,0,-.039,.393,.057,.038,.035);
  parts.tail=joint(g,0,.202,-.213);oval(parts.tail,0x88432c,0,0,-.26,.123,.102,.362,0,.16)
 }
 for(const [j,q] of batches){
  const geo=new T.BufferGeometry();
  for(const [key,arr] of [['position',q.p],['normal',q.n],['color',q.c]])geo.setAttribute(key,new T.Float32BufferAttribute(arr,3));
  geo.setIndex(q.i);j.add(new T.Mesh(geo,mat))
 }
 return {g,parts,legs}
}

export function buildOutback(T,id,env){
  if(OUTBACK.some(s=>s.id===id&&s.map))return shoreModel(T,id,env.mat);
  const g=new T.Group(),parts={},legs=[],tailBits=[];
  const rgb=h=>[(h>>16&255)/255*LIT,(h>>8&255)/255*LIT,(h&255)/255*LIT];
  function paint(geo,hex,pos,scl,rot){
    const m=new T.Matrix4().compose(new T.Vector3(...(pos||[0,0,0])),new T.Quaternion().setFromEuler(new T.Euler(...(rot||[0,0,0]))),new T.Vector3(...(scl||[1,1,1])));
    geo.applyMatrix4(m);
    const n=geo.attributes.position.count,c=new Float32Array(n*3),[r,gg,b]=rgb(hex);
    for(let i=0;i<n;i++){c[i*3]=r;c[i*3+1]=gg;c[i*3+2]=b}
    geo.setAttribute('color',new T.BufferAttribute(c,3));
    return geo;
  }
  function add(parent,geo,hex,pos,scl,rot){
    const mesh=new T.Mesh(paint(geo,hex,pos,scl,rot),env.mat);
    mesh.castShadow=true;mesh.receiveShadow=true;
    mesh.add(new T.Mesh(geo,env.ink));
    parent.add(mesh);return mesh;
  }
  const S=(r=1)=>new T.SphereGeometry(r,14,10),CO=(r,h,n=8)=>new T.ConeGeometry(r,h,n),CY=(a,b,h,n=8)=>new T.CylinderGeometry(a,b,h,n),BX=(x,y,z)=>new T.BoxGeometry(x,y,z);
  const body=new T.Group(),head=new T.Group();g.add(body);body.add(head);
  parts.body=body;parts.head=head;
  // legs hang from a hip pivot so pose() can swing them
  function leg(parent,x,y,z,len,rad,hex,toe){
    const l=new T.Group();l.position.set(x,y,z);parent.add(l);
    add(l,CY(rad,rad*.8,len,8),hex,[0,-len/2,0]);
    if(toe)add(l,S(rad*1.3),toe,[0,-len,rad*.7],[1,.6,1.6]);
    legs.push(l);return l;
  }
  function eyes(x,y,z,r,hex=0x1a1210,gap){
    const e=new T.Group();e.position.set(0,y,z);head.add(e);
    for(const s of [-1,1]){
      const m=new T.Mesh(S(r),env.eyes);paint(m.geometry,hex,[s*x,0,0]);e.add(m);
      const sh=new T.Mesh(S(r*.32),env.eyes);paint(sh.geometry,0xffffff,[s*x+r*.3,r*.35,r*.7]);e.add(sh);
    }
    parts.eyes=e;
  }
  if(id==='scuttler'){
    add(body,S(1),0xb8452d,[0,.2,0],[.34,.15,.46]);
    add(body,S(1),0xe6b27a,[0,.12,.02],[.3,.1,.42]);
    for(let i=0;i<5;i++)add(body,CO(.045,.16,6),0xe0a45a,[(i%2?.06:-.06),.34-i*.01,.2-i*.11],null,[-.2,0,0]);
    for(let i=0;i<4;i++)for(const s of [-1,1])add(body,CO(.035,.1,6),0xd9a05a,[s*.3,.2,.18-i*.12],null,[0,0,-s*1.2]);
    head.position.set(0,.22,.46);
    add(head,S(1),0xb8452d,[0,0,.04],[.17,.12,.2]);
    add(head,S(1),0xc4553a,[0,-.03,.17],[.1,.06,.1]);
    for(const s of [-1,1]){add(head,CO(.04,.2,6),0xe8d3a8,[s*.1,.12,-.04],null,[-.5,0,-s*.5]);add(head,CO(.03,.12,6),0xe8d3a8,[s*.15,.07,-.03],null,[-.3,0,-s*1.0])}
    eyes(.075,.06,.13,.032,0x201408);
    const tail=new T.Group();tail.position.set(0,.18,-.42);body.add(tail);parts.tail=tail;
    add(tail,CO(.1,.62,7),0xa63c27,[0,0,-.28],null,[-Math.PI/2,0,0]);
    for(const s of [-1,1]){leg(body,s*.3,.2,.2,.2,.045,0x9c3a26,0xc77a4e);leg(body,s*.3,.2,-.2,.2,.045,0x9c3a26,0xc77a4e)}
  }else if(id==='emu'){
    add(body,S(1),0x9c3b2e,[0,.98,0],[.34,.32,.5]);
    for(let i=0;i<22;i++){const a=i*2.4,z=((i%11)-5)*.095;add(body,CO(.075,.34,5),i%2?0x7a2a22:0xb94f38,[Math.sin(a)*.3,.98+Math.abs(Math.cos(a))*.2,z],null,[Math.PI+Math.sin(a)*.4,0,-Math.sin(a)*.5])}
    add(body,S(1),0x7a2a22,[0,1.08,-.55],[.2,.22,.2]);
    for(const s of [-1,1])add(body,S(1),0x8e3328,[s*.3,1.0,-.04],[.08,.2,.34],[0,0,s*.35]);
    // neck and head
    add(body,CY(.07,.1,.62,8),0x9a6a50,[0,1.42,.34],null,[.55,0,0]);
    head.position.set(0,1.78,.55);
    add(head,S(1),0xa67a60,[0,0,0],[.1,.1,.13]);
    add(head,CO(.045,.22,6),0xd8c8a0,[0,-.02,.2],null,[Math.PI/2,0,0]);
    for(let i=0;i<4;i++)add(head,CO(.025,.12,5),0xd85a3a,[(i-1.5)*.04,.1,-.06],null,[-.3,0,(i-1.5)*.3]);
    eyes(.075,.03,.08,.03,0x201208);
    leg(body,-.17,.82,0,.82,.045,0x8a7f72,0x6e645a);leg(body,.17,.82,0,.82,.045,0x8a7f72,0x6e645a);
    for(const s of [-1,1])for(let i=0;i<3;i++)add(body,CO(.012,.14,4),0x4a4036,[s*.17+(i-1)*.035,.04,.12],null,[Math.PI/2,0,0]);
  }else if(id==='wombat'){
    add(body,S(1),0x8a4a3a,[0,.46,0],[.5,.42,.64]);
    for(let r=0;r<5;r++)for(let i=-3;i<=3;i++){
      const x=i*.12*(1-r*.08),z=.4-r*.17;
      add(body,CO(.06,.3-r*.02,6),r%2?0xb5503a:0xc86146,[x,.82-Math.abs(i)*.06-r*.01,z],null,[-.15+r*.1,0,i*.18]);
    }
    head.position.set(0,.48,.62);
    add(head,S(1),0x9a5a46,[0,0,.04],[.26,.23,.26]);
    add(head,S(1),0x6b3a2e,[0,-.06,.24],[.15,.1,.1]);
    add(head,S(1),0x2a1a16,[0,-.02,.33],[.07,.045,.04]);
    for(const s of [-1,1])add(head,S(1),0x7a3a2c,[s*.16,.2,-.04],[.06,.07,.04]);
    eyes(.12,.07,.2,.03,0x120c0a);
    for(const s of [-1,1])for(const z of [.3,-.3]){const l=leg(body,s*.34,.3,z,.3,.09,0x7a3a2c);for(let c=-1;c<=1;c++)add(l,CO(.018,.1,4),0xf0e0c0,[c*.045,-.31,.1],null,[Math.PI/2+.5,0,0])}
    add(body,S(1),0x6b3a2e,[0,.34,-.62],[.14,.1,.1]);
  }else{
    // heavy monitor lizards: goanna brute (elite) and Megalania (boss). `big` scales the same plan.
    const big=id==='megalania',u=big?2.2:1;
    const base=big?0x8c4a2a:0x6f5a3c,dark=big?0x5c2e1c:0x4a3b28,belly=big?0xe8a050:0xb89a6a;
    add(body,S(1),base,[0,.5*u,0],[.52*u,.44*u,1.25*u]);
    add(body,S(1),belly,[0,.34*u,.1*u],[.44*u,.3*u,1.1*u]);
    // armour scutes down the back
    for(let r=0;r<9;r++)for(const s of [-1,0,1]){
      const z=(1.0-r*.25)*u,x=s*.24*u;
      add(body,BX(.2*u,.07*u,.2*u),r%2?dark:(big?0x7a3e22:0x5a4a32),[x,.82*u-Math.abs(s)*.07*u,z],null,[.1*(r-4)*.08,s*.2,s*.15]);
      if(big&&s===0)add(body,CO(.09*u,.3*u,6),0xc07a3a,[0,.95*u,z],null,[0,0,0]);
    }
    if(big)for(let r=0;r<5;r++)add(body,S(.1*u),0xff7a2a,[(r%2?.2:-.2)*u,.64*u,(.9-r*.45)*u],[1,.6,1.3]);
    head.position.set(0,.6*u,1.2*u);
    add(head,S(1),base,[0,0,.28*u],[.28*u,.24*u,.5*u]);
    add(head,S(1),belly,[0,-.12*u,.3*u],[.22*u,.1*u,.44*u],[.1,0,0]);
    add(head,S(1),dark,[0,.1*u,.05*u],[.26*u,.12*u,.3*u]);
    const jaw=new T.Group();jaw.position.set(0,-.14*u,.1*u);head.add(jaw);parts.jaw=jaw;
    add(jaw,S(1),big?0xc4784a:0x8a6a48,[0,-.02*u,.3*u],[.2*u,.07*u,.42*u],[.12,0,0]);
    for(let i=0;i<5;i++)for(const s of [-1,1]){add(jaw,CO(.025*u,.1*u,5),0xf2ead6,[s*.14*u,.04*u,(.12+i*.1)*u]);add(head,CO(.025*u,.1*u,5),0xf2ead6,[s*.16*u,-.12*u,(.2+i*.1)*u],null,[Math.PI,0,0])}
    eyes(.16*u,.14*u,.2*u,.045*u,big?0xff8a1a:0xe0a020);
    // thick splayed legs
    for(const s of [-1,1]){
      leg(body,s*.52*u,.45*u,.65*u,.45*u,.13*u,base,dark);
      leg(body,s*.52*u,.45*u,-.55*u,.45*u,.13*u,base,dark);
    }
    // long tail
    const tail=new T.Group();tail.position.set(0,.5*u,-1.15*u);body.add(tail);parts.tail=tail;
    add(tail,CO(.38*u,2.6*u,9),base,[0,0,-1.25*u],null,[-Math.PI/2,0,0]);
    add(tail,CO(.3*u,2.3*u,9),belly,[0,-.1*u,-1.1*u],[1,.45,1],[-Math.PI/2,0,0]);
    for(let i=0;i<5;i++)add(tail,BX(.18*u,.08*u,.2*u),dark,[0,.34*u-i*.04*u,-(.3+i*.38)*u]);
    if(big){
      // seismic mace-tail
      add(tail,S(.5),0x6a5a48,[0,0,-2.65*u],[1,1,1.1]);
      for(let i=0;i<10;i++){const a=i/10*Math.PI*2;add(tail,CO(.11*u,.4*u,6),0xd8c8a0,[Math.cos(a)*.5*u,Math.sin(a)*.5*u,-2.65*u],null,[0,0,a-Math.PI/2])}
      add(tail,CO(.14*u,.4*u,6),0xd8c8a0,[0,0,-3.1*u],null,[-Math.PI/2,0,0]);
    }
  }
  return {g,parts,legs};
}

// Bosses with their own skinned Blender models (assets/monsters/<glb>.glb, shared clip names).
// Numbers come from data/combat-data.json (bosses). `anim` maps scene.js attack kinds to clips;
// `scale` is the load scale (Goanna-Fiend uses its data field load_scale .7 on top of the base).
// Goanna-Fiend replaces the generic Megalania boss at Old Diggings (Paul, 19 Dec 2026 09:57).
export const BOSS_DEFS=[
  {id:'galecrest',name:'Galecrest Ray',k:3,boss:true,glb:'galecrest-fine-v2',scale:1,lv:44,hp:13400,drop:'Gale Pearl',rx:1.3,cloud:0x63dfed,
   combo:['rush','fan','web','fan'],moves:{rush:'Wind Dive',fan:'Crosswind',web:'Crest Wave'},phases:['','II ยท Crosswinds','III ยท High Surf']},
  {id:'regent',name:'Coral Regent',k:3,boss:true,glb:'regent-fine-v2',scale:1,lv:50,hp:15000,drop:'Coral Crown',rx:1.4,cloud:0xff9896,
   combo:['fan','sweep','web','sweep'],moves:{fan:'Pearl Tide',sweep:'Shell Guard',web:'Foam Pulse'},phases:['','II ยท Pearl Reef','III ยท Spring Tide']},
  {id:'platycrab',name:'Coral-Shell Platycrab',k:3,boss:true,glb:'platycrab',scale:1.4,lv:8,hp:4400,drop:'Salt Crystal',rx:1.3,cloud:0xf2f4ff,
   anim:{fan:'attack1',sweep:'attack2',web:'special_salt_burst',rush:'heavy'},
   moves:{fan:'Claw Sweep',sweep:'Shell Slam',web:'Salt Burst',rush:'Pincer Rush'},phases:['','II · Salt Storm','III · Shell Frenzy']},
  {id:'thorny_strider',name:'Spinifex Thorny-Strider',k:3,boss:true,glb:'thorny-strider',scale:1,lv:34,hp:11100,drop:'Spinifex Thorn',rx:1.2,cloud:0xd9c86a,
   anim:{fan:'attack1',sweep:'attack2',web:'special_thorn_volley',rush:'heavy'},
   moves:{fan:'Beak Fan',sweep:'Stilt Stomp',web:'Thorn Volley',rush:'Long-Leg Dash'},phases:['','II · Thorn Rain','III · Spinifex Frenzy']},
  {id:'goanna_fiend',name:'Ironbark Goanna-Fiend',k:3,boss:true,glb:'goanna-fiend',scale:1.8,lv:44,hp:13400,drop:'Ironbark Plate',rx:1.5,cloud:0xff8a3a,
   anim:{fan:'attack1',sweep:'attack2',web:'special_ember_spit',rush:'heavy'},
   moves:{fan:'Tail Lash',sweep:'Ground Slam',web:'Ember Spit',rush:'Fiend Charge'},phases:['','II · Ember Haze','III · Ironbark Frenzy']}
];
// Which boss stands on which battle map. The Valley Bridge spider is the existing Queen Weaver model.
export const BOSS_ZONES={fleigh:'galecrest',fsouth:'regent',bsalt:'platycrab',bflow:'thorny_strider',bdig:'goanna_fiend'};
