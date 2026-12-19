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
// Style read from the Fern monsters (Capy Mushroom, Leaf Boar, Honeybee, Queen Weaver): a chibi animal, head as big as the body and
// sitting low in front, big glossy dark eyes with two white highlights, pink blush, a cream muzzle and chest collar, round ears,
// four stubby legs with cream feet, warm saturated fur, and one costume piece that says what it is (cap, leaves, wings, crown).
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
  function flat(parent,geo,hex,pos,scl,rot){ // unlit face bits (eyes, blush, highlights), no outline
    const m=new T.Mesh(paint(geo,hex,pos,scl,rot),env.eyes);parent.add(m);return m;
  }
  const S=(r=1)=>new T.SphereGeometry(r,20,14),CO=(r,h,n=8)=>new T.ConeGeometry(r,h,n),CY=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n);
  const body=new T.Group(),head=new T.Group();g.add(body);body.add(head);parts.body=body;parts.head=head;
  // the chibi face on a head of radius R: eyes at the front, blush, muzzle, nose, smile
  function face(R,o={}){
    const e=new T.Group();head.add(e);parts.eyes=e;
    const ex=R*.4,ey=R*.06,ez=R*.86,er=R*.2;
    for(const s of [-1,1]){
      flat(e,S(er),o.eye||0x3a2218,[s*ex,ey,ez],[.82,1.12,.5],[0,s*.35,0]);
      flat(e,S(er*.34),0xffffff,[s*ex-s*er*.12+er*.12,ey+er*.42,ez+er*.28],[1,1,.6]);
      flat(e,S(er*.16),0xffffff,[s*ex-er*.22,ey-er*.4,ez+er*.3],[1,1,.6]);
      flat(head,S(R*.15),o.blush||0xf08a86,[s*R*.66,-R*.16,R*.66],[1,.62,.3],[0,s*.8,0]);
      if(o.brow)flat(e,CY(er*.12,er*.12,er*1.3,5),0x3a2218,[s*ex,ey+er*1.45,ez-R*.02],[1,1,.5],[0,0,Math.PI/2-s*o.brow]);
    }
    add(head,S(R*.34),o.muzzle||0xf6dfb4,[0,-R*.28,R*.78],[1.15,.82,.85]);
    flat(head,S(R*.07),0x3a2218,[0,-R*.17,R*1.06],[1.4,1,.9]);
    flat(head,new T.TorusGeometry(R*.1,R*.018,6,12,Math.PI),0x3a2218,[0,-R*.3,R*1.02],[1,1,1],[.2,0,Math.PI]);
  }
  // four stubby legs with cream feet (Fern: identical short stubs)
  function leg(x,z,y0,u,fur,foot){
    const l=new T.Group();l.position.set(x,y0,z);body.add(l);
    add(l,CY(.09*u,.08*u,.24*u),fur,[0,-.12*u,0]);add(l,S(.115*u),foot,[0,-.24*u,.03*u],[1,.7,1.25]);legs.push(l);return l;
  }
  const ear=(R,s,x,y,z,fur,inner,k=1)=>{add(head,S(R*.3*k),fur,[s*x,y,z],[.9,1,.6]);flat(head,S(R*.18*k),inner,[s*x,y-R*.02,z+R*.1],[.9,1,.4])};
  const horn=(par,x,y,z,R,r,col,rot)=>add(par,new T.TorusGeometry(R,r,10,16,Math.PI*.85),col,[x,y,z],[1,1,1],rot||[0,0,0]);
  const FUR=0xe08a4a,FUR2=0xc96a38,CREAM=0xf6dfb4,PINK=0xf3a6a0;
  if(id==='hopper'){
    const gr=0x9cc05c,dk=0xe8a24a;
    add(body,S(.36),gr,[0,.38,-.04],[1,.92,1.2]);add(body,S(.3),CREAM,[0,.3,.1],[.9,.7,.9]);
    head.position.set(0,.42,.4);add(head,S(.36),gr);face(.36,{eye:0x3a2a14});
    for(const s of [-1,1]){const an=new T.Group();an.position.set(s*.14,.3,.0);head.add(an);parts['ant'+s]=an;
      add(an,CY(.018,.014,.5,6),dk,[s*.1,.25,0],null,[0,0,-s*.3]);add(an,S(.06),0xf0a030,[s*.2,.5,0])}
    for(const s of [-1,1]){add(body,S(.22),dk,[s*.3,.5,-.3],[.55,.15,1.3],[.2,s*.25,s*.5]);add(body,S(.2),0xd9b64a,[s*.32,.28,-.3],[.7,1,1.1]) } // wings + big hind thighs
    for(const s of [-1,1]){leg(s*.24,.2,.2,1,dk,CREAM);leg(s*.3,-.3,.2,1.1,dk,CREAM)}
    const tail=new T.Group();tail.position.set(0,.3,-.5);body.add(tail);parts.tail=tail;add(tail,CO(.1,.24,6),dk,[0,0,-.1],null,[-Math.PI/2,0,0]);
  }else if(id==='python'){
    const tan=0xe8b866,band=0xb8763a;
    [[.5,.16,0],[.36,.38,.4],[.26,.58,.9]].forEach(([R,y,rot],i)=>{
      add(body,new T.TorusGeometry(R,.17-i*.015,14,24),i===1?band:tan,[0,y,-.05],[1,1,1],[Math.PI/2,0,rot]);
    });
    add(body,S(.3),CREAM,[0,.22,.3],[1.1,.5,.9]);
    head.position.set(0,.46,.5);add(head,S(.36),tan,[0,0,0],[1.05,.95,1]);face(.36,{eye:0x2a2010,muzzle:CREAM});
    for(let k=0;k<4;k++)flat(head,S(.05),band,[(k-1.5)*.1,.3,-.05],[1.3,.5,1]);
    for(const s of [-1,1])add(head,CO(.05,.17,6),band,[s*.2,.32,-.06],null,[-.2,0,-s*.5]);
    flat(head,S(.035),0xe0504a,[0,-.4,.52],[1.3,.5,2.2]);
    const tail=new T.Group();tail.position.set(0,.16,-.55);body.add(tail);parts.tail=tail;add(tail,CO(.14,.5,9),tan,[0,0,-.22],null,[-Math.PI/2,0,0]);
  }else if(id==='bandicoot'){
    const gold=0xb99a78;
    add(body,S(.38),gold,[0,.4,-.04],[1,.95,1.15]);add(body,S(.3),CREAM,[0,.3,.1],[.9,.7,.9]);
    head.position.set(0,.43,.4);add(head,S(.36),gold,null,[1,.95,.98]);face(.36);
    add(head,CO(.13,.3,10),CREAM,[0,-.08,.58],null,[Math.PI/2,0,0]); // long snout
    for(const s of [-1,1])ear(.36,s,.24,.36,-.06,gold,PINK,1.25);
    for(const s of [-1,1])for(const z of [.22,-.24]){const l=leg(s*.25,z,.2,1,FUR2,CREAM);for(let c=-1;c<=1;c++)add(l,CO(.016,.09,4),0xfff2d8,[c*.04,-.26,.14],null,[Math.PI/2+.4,0,0])}
    const tail=new T.Group();tail.position.set(0,.3,-.48);body.add(tail);parts.tail=tail;add(tail,CO(.07,.5,6),PINK,[0,0,-.24],null,[-Math.PI/2,0,0]);
  }else if(id==='strider'){
    const f=0xe0794a,horn_=0xf0e4c4;
    add(body,S(.44),f,[0,.55,-.08],[1,.95,1.25]);add(body,S(.34),CREAM,[0,.42,.1],[.9,.75,.9]);
    for(let i=0;i<9;i++){const x=(i%3-1)*.14;add(body,CO(.06,.3,5),i%2?0xd98a2c:0xf2c860,[x,.9-Math.abs(x)*.5,-.4+(i/3|0)*.2],null,[-.5,0,x*1.5])} // spinifex spikes
    head.position.set(0,.6,.5);add(head,S(.4),f,null,[1,.97,1]);face(.4,{brow:.2});
    for(const s of [-1,1]){ear(.4,s,.28,.4,-.04,f,PINK,1.3);horn(head,s*.15,.34,-.02,.3,.05,horn_,[0,s*.55,s*.2])}
    for(const s of [-1,1])for(const z of [.28,-.34]){leg(s*.3,z,.26,1.3,FUR2,CREAM)}
    const tail=new T.Group();tail.position.set(0,.5,-.6);body.add(tail);parts.tail=tail;
    add(tail,CO(.16,.9,8),f,[0,-.05,-.4],null,[-Math.PI/2,-.15,0]);add(tail,S(.12),0xf2c860,[0,-.12,-.88]);
  }else{ // megaroo: the strider's chibi plan, huge, glaring, with big horns and shoulder bones
    const skin=0xe58a64,dark=0xb85c3c,bone=0xf3e8cc;
    add(body,S(.46),skin,[0,.56,-.08],[1,.98,1.25]);add(body,S(.36),CREAM,[0,.42,.1],[.9,.75,.9]);
    for(let i=0;i<7;i++)add(body,CO(.07,.3,6),bone,[0,.98-Math.abs(i-3)*.03,-.5+i*.14],null,[-.4,0,0]);
    for(const s of [-1,1]){add(body,S(.2),bone,[s*.4,.8,.1],[1,.7,1]);for(let k=0;k<3;k++)add(body,CO(.05,.2,6),bone,[s*(.4+k*.04),.92+k*.04,.1-k*.05],null,[0,0,-s*.5])}
    head.position.set(0,.64,.52);add(head,S(.42),skin,null,[1,.97,1]);face(.42,{brow:.45,eye:0x2a1410});
    for(const s of [-1,1]){ear(.42,s,.3,.4,-.04,skin,PINK,1.3);horn(head,s*.16,.36,-.02,.4,.075,bone,[0,s*.5,s*.25])}
    for(const s of [-1,1])for(const z of [.3,-.34])leg(s*.32,z,.28,1.35,dark,CREAM);
    const tail=new T.Group();tail.position.set(0,.55,-.64);body.add(tail);parts.tail=tail;
    add(tail,CO(.2,.95,9),skin,[0,-.05,-.42],null,[-Math.PI/2,-.15,0]);for(let i=0;i<4;i++)add(tail,CO(.05,.16,6),bone,[0,.16,-(.15+i*.2)],null,[-.3,0,0]);
    g.scale.setScalar(4);
  }
  if(id!=='megaroo')head.scale.setScalar(1.2);
  return {g,parts,legs};
}
