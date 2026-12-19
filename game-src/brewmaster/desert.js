// Desert Grasslands biome monsters (Paul, 19 Dec 2026, from the Desert Grasslands production sheet, restyled to the Fern monsters):
// round fat body, huge round head with no neck, four short legs, flat dark eyes, one signature feature, pastel flat colours,
// the same 3-step toon + brown outline as scene.js. Same build contract as outback.js: buildDesert(T,id,env) -> {g,parts,legs}.
// Lab only for now (monsterlab.html): not assigned to a battle map yet.
export const DESERT=[
  {id:'hopper',name:'Spinifex Hopper',k:2,dodge:.25,hpx:.8,xp:22,coins:3,drop:'Spinifex Leg',moves:{dive:'Jumping Spike'}},
  {id:'python',name:'Desert Thorn-Python',k:1,hpx:1.1,xp:30,coins:4,drop:'Thorn Scale',moves:{rush:'Constrict'}},
  {id:'bandicoot',name:'Yellow-Clay Bandicoot',k:1,dodge:.25,hpx:.9,xp:26,coins:3,drop:'Clay Claw',moves:{rush:'Burrow Dash'}},
  {id:'strider',name:'Spinifex Thorny-Strider',k:1,elite:true,dodge:.15,hpx:2.6,rx:1.35,xp:95,coins:12,drop:'Grass-Blade Spike',moves:{rush:'Spike Leap'}},
  {id:'megaroo',name:'Alpha Dune-Tyrant Megaroo',k:3,boss:true,lv:46,hp:14200,rx:1.5,drop:'Dune Horn',moves:{fan:'Horn Gore',sweep:'Seismic Stomp',web:'Dust Vortex',rush:'Tyrant Charge'}}
];
const LIT=.66;
export function buildDesert(T,id,env){
  const g=new T.Group(),parts={},legs=[];
  const rgb=h=>[(h>>16&255)/255*LIT,(h>>8&255)/255*LIT,(h&255)/255*LIT];
  function paint(geo,hex,pos,scl,rot){
    geo.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...(pos||[0,0,0])),new T.Quaternion().setFromEuler(new T.Euler(...(rot||[0,0,0]))),new T.Vector3(...(scl||[1,1,1]))));
    const n=geo.attributes.position.count,c=new Float32Array(n*3),[r,gg,b]=rgb(hex);
    for(let i=0;i<n;i++){c[i*3]=r;c[i*3+1]=gg;c[i*3+2]=b}
    geo.setAttribute('color',new T.BufferAttribute(c,3));return geo;
  }
  function add(parent,geo,hex,pos,scl,rot){
    const m=new T.Mesh(paint(geo,hex,pos,scl,rot),env.mat);m.castShadow=true;m.receiveShadow=true;
    m.add(new T.Mesh(geo,env.ink));parent.add(m);return m;
  }
  const S=(r=1)=>new T.SphereGeometry(r,16,12),CO=(r,h,n=7)=>new T.ConeGeometry(r,h,n),CY=(a,b,h,n=10)=>new T.CylinderGeometry(a,b,h,n);
  const body=new T.Group(),head=new T.Group();g.add(body);body.add(head);parts.body=body;parts.head=head;
  // the Fern legs: four identical short stubs hanging from a hip pivot
  function leg(x,y,z,u,hex,toe){
    const l=new T.Group();l.position.set(x,y,z);body.add(l);
    add(l,CY(.08*u,.065*u,.2*u),hex,[0,-.1*u,0]);add(l,S(.1*u),toe||hex,[0,-.2*u,.03*u],[1,.7,1.3]);legs.push(l);return l;
  }
  // flat dark eyes with one highlight, like the Fern face plate
  function eyes(x,y,z,r,hex=0x241812){
    const e=new T.Group();e.position.set(0,y,z);head.add(e);
    for(const s of [-1,1]){
      const m=new T.Mesh(paint(S(r),hex,[s*x,0,0],[.8,1.15,.5]),env.eyes);e.add(m);
      const sh=new T.Mesh(paint(S(r*.3),0xffffff,[s*x+r*.22,r*.35,r*.4]),env.eyes);e.add(sh);
    }
    parts.eyes=e;
  }
  const horn=(par,s,x,y,z,R,r,col,rot)=>{ // curved horn: an arc of a torus
    const m=add(par,new T.TorusGeometry(R,r,8,14,Math.PI*.9),col,[x,y,z],[1,1,1],rot||[0,0,0]);return m};
  if(id==='hopper'){
    const tan=0xe6c46a,light=0xf3e2a0,leaf=0xcfae52;
    add(body,S(.34),tan,[0,.4,0],[1,.92,1.35]);add(body,S(.3),light,[0,.3,.06],[1,.7,1.25]);
    for(const s of [-1,1])add(body,S(.3),leaf,[s*.2,.62,-.06],[.55,.16,1.2],[0,0,s*.35]); // wing covers
    for(let i=0;i<5;i++)add(body,CO(.045,.2,5),0xb9954a,[0,.66-Math.abs(i-2)*.03,-.28+i*.14],null,[0,0,0]); // spinifex spikes
    head.position.set(0,.5,.46);
    add(head,S(.3),tan,[0,0,.05],[1,.95,.95]);add(head,S(.14),light,[0,-.1,.28],[1.1,.7,.7]);
    for(const s of [-1,1]){const an=new T.Group();an.position.set(s*.12,.24,.1);head.add(an);
      add(an,CY(.014,.01,.5,6),0x8a6a36,[s*.1,.25,.04],null,[0,0,-s*.35]);add(an,S(.045),0xe86a3a,[s*.21,.5,.06]);parts['ant'+s]=an}
    eyes(.15,.06,.26,.075);
    // big folded hind legs (thighs) + four short stubs, like the sheet's strong jumping legs
    for(const s of [-1,1]){const th=add(body,S(.18),0xd8b45a,[s*.3,.38,-.24],[.6,1.1,.8],[0,0,s*.25]);add(body,CY(.04,.03,.34,8),0x9a7a3a,[s*.34,.16,-.4],null,[.7,0,s*.1]);
      leg(s*.26,.22,.24,.9,0xc9a050);}
    for(const s of [-1,1])leg(s*.22,.22,-.05,.9,0xc9a050);
    const tail=new T.Group();tail.position.set(0,.36,-.5);body.add(tail);parts.tail=tail;add(tail,CO(.1,.3,6),leaf,[0,0,-.12],null,[-Math.PI/2,0,0]);
  }else if(id==='python'){
    const tan=0xe3c985,spot=0xa8743c,belly=0xf5e6b8;
    // three chubby stacked coils
    [[.0,.2,.5,0],[.0,.52,.4,.5],[.0,.8,.3,1.1]].forEach(([x,y,R,rot],i)=>{
      add(body,new T.TorusGeometry(R,.17-i*.02,12,22),i===1?0xcfa468:tan,[x,y,0],[1,1,1],[Math.PI/2,0,rot]);
      for(let k=0;k<7;k++){const a=k/7*Math.PI*2+rot;add(body,S(.09),i===1?0xf0dca0:spot,[Math.cos(a)*R,y+.13-i*.02,Math.sin(a)*R],[1.3,.55,1.1])}
    });
    add(body,S(.22),belly,[0,.16,.45],[1.1,.5,1]);
    // raised neck + big round head
    const neck=new T.Group();neck.position.set(0,.95,0);body.add(neck);parts.neck=neck;
    add(neck,CY(.17,.2,.36),tan,[0,.12,0]);
    head.position.set(0,1.28,.0);
    add(head,S(.3),tan,[0,0,.05],[1.1,.9,1.15]);add(head,S(.15),belly,[0,-.1,.27],[1.2,.6,.8]);
    for(const s of [-1,1])add(head,CO(.05,.16,5),0xb98a50,[s*.18,.24,-.08],null,[-.3,0,-s*.5]); // thorn horns
    add(head,S(.03),0xe0504a,[0,-.12,.44],[1.2,.5,2]);
    eyes(.16,.08,.27,.07,0x3a2410);
    const tail=new T.Group();tail.position.set(0,.2,-.5);body.add(tail);parts.tail=tail;add(tail,CO(.14,.55,8),tan,[0,0,-.26],null,[-Math.PI/2,0,0]);
    for(let i=0;i<5;i++)add(body,CO(.04,.14,5),0xb98a50,[Math.cos(i*1.3)*.4,.55+i*.07,Math.sin(i*1.3)*.4]);
  }else if(id==='bandicoot'){
    const gold=0xe3b45a,light=0xf4d58f,pink=0xe9a2a0;
    add(body,S(.4),gold,[0,.42,0],[1,.95,1.2]);add(body,S(.3),light,[0,.32,.1],[1,.7,1]);
    head.position.set(0,.55,.45);
    add(head,S(.3),gold,[0,0,.05],[1,.95,1]);
    add(head,CO(.14,.42,9),light,[0,-.06,.4],null,[Math.PI/2,0,0]); // the long snout
    add(head,S(.04),0x2a1a14,[0,-.05,.62]);
    for(const s of [-1,1]){add(head,CO(.1,.3,7),gold,[s*.18,.3,-.04],[.8,1,.5],[0,0,-s*.2]);add(head,CO(.06,.2,6),pink,[s*.18,.28,.0],[.6,1,.4],[0,0,-s*.2])}
    eyes(.14,.06,.25,.065);
    for(const s of [-1,1])for(const z of [.24,-.24]){const l=leg(s*.26,.22,z,1,0xd0a048,light);for(let c=-1;c<=1;c++)add(l,CO(.018,.1,4),0xf6ecd0,[c*.045,-.22,.12],null,[Math.PI/2+.5,0,0])} // razor claws
    const tail=new T.Group();tail.position.set(0,.3,-.5);body.add(tail);parts.tail=tail;add(tail,CO(.07,.55,6),pink,[0,0,-.27],null,[-Math.PI/2,0,0]);
  }else if(id==='strider'){
    const f=0xe0b658,pale=0xf1d99a,horn_=0xcdb887;
    // upright round kangaroo-antelope: big pear body, big head with long curved horns, strong hind legs, short arms, spiky back
    add(body,S(.5),f,[0,.95,0],[.9,1.05,.95]);add(body,S(.38),pale,[0,.85,.18],[.9,1,.7]);
    for(let i=0;i<14;i++){const a=i*.55,r=.48;add(body,CO(.05,.24,5),0xb98a3a,[Math.sin(a)*.25,.95+Math.cos(a)*.5,-.2-Math.abs(Math.sin(a))*.2],null,[Math.PI+Math.cos(a)*.5,0,-Math.sin(a)*.6])}
    head.position.set(0,1.62,.2);
    add(head,S(.34),f,[0,0,.04],[1,.98,1]);add(head,S(.16),pale,[0,-.1,.3],[1.1,.7,.9]);add(head,S(.045),0x2a1a14,[0,-.08,.46]);
    for(const s of [-1,1]){horn(head,s,s*.14,.2,-.02,.28,.045,horn_,[0,s*.4,s*.2+(s<0?0:0)]);add(head,S(.1),f,[s*.26,.3,-.06],[.7,1.3,.5],[0,0,-s*.5])}
    eyes(.15,.07,.3,.07);
    for(const s of [-1,1]){ // strong hind legs (the walking pair) and short arms
      const hl=leg(s*.32,.5,-.05,2.2,0xc79c44,f);add(hl,S(.2),f,[0,.04,-.02],[.8,1.1,.9]);
      add(body,CY(.06,.05,.3,8),0xc79c44,[s*.42,.9,.38],null,[.8,0,s*.3]);add(body,S(.07),0x7a5a2a,[s*.46,.78,.52]);}
    const tail=new T.Group();tail.position.set(0,.55,-.45);body.add(tail);parts.tail=tail;
    add(tail,CO(.2,1.3,9),f,[0,-.05,-.62],null,[-Math.PI/2,-.2,0]);add(tail,CO(.1,.5,7),0xb98a3a,[0,-.1,-1.4],null,[-Math.PI/2,0,0]);
  }else{ // megaroo boss: burly horned dune tyrant, bipedal
    const u=2.4,skin=0xd9926c,dark=0xa8603f,belly=0xf0c8a0,bone=0xf0e6cf;
    add(body,S(.5*u),skin,[0,.95*u,0],[1,1.1,.95]);add(body,S(.38*u),belly,[0,.85*u,.2*u],[.9,1.05,.7]);
    for(let i=0;i<8;i++)add(body,CO(.06*u,.28*u,6),bone,[0,(.95+.5-i*.045)*u*.99,(-.28-i*.08)*u],null,[-.5,0,0]); // dorsal spikes
    for(const s of [-1,1]){add(body,S(.24*u),bone,[s*.5*u,1.35*u,.02*u],[1,.7,1]);for(let k=0;k<3;k++)add(body,CO(.06*u,.24*u,6),bone,[s*(.5+k*.04)*u,(1.5+k*.05)*u,(.0-k*.07)*u],null,[0,0,-s*.5])} // shoulder pads
    head.position.set(0,1.78*u,.2*u);
    add(head,S(.36*u),skin,[0,0,.04*u],[1,.98,1]);add(head,S(.18*u),belly,[0,-.1*u,.32*u],[1.1,.7,.9]);
    const jaw=new T.Group();jaw.position.set(0,-.2*u,.1*u);head.add(jaw);parts.jaw=jaw;add(jaw,S(.2*u),dark,[0,-.02*u,.18*u],[1,.4,1]);
    for(const s of [-1,1]){horn(head,s,s*.15*u,.22*u,-.02*u,.36*u,.06*u,bone,[0,s*.5,s*.3]);add(head,S(.1*u),skin,[s*.28*u,.3*u,-.06*u],[.7,1.3,.5],[0,0,-s*.5])}
    eyes(.16*u,.08*u,.32*u,.075*u,0x2a1410);
    for(const s of [-1,1]){leg(s*.34*u,.55*u,-.05*u,5,dark,skin);add(body,CY(.09*u,.07*u,.32*u,10),dark,[s*.5*u,.88*u,.36*u],null,[.8,0,s*.3]);add(body,S(.1*u),skin,[s*.52*u,.74*u,.52*u])}
    const tail=new T.Group();tail.position.set(0,.6*u,-.5*u);body.add(tail);parts.tail=tail;
    add(tail,CO(.24*u,1.4*u,9),skin,[0,-.05*u,-.66*u],null,[-Math.PI/2,-.2,0]);
    for(let i=0;i<5;i++)add(tail,CO(.05*u,.2*u,6),bone,[0,.2*u,-(.2+i*.22)*u],null,[-.3,0,0]);
  }
  return {g,parts,legs};
}
