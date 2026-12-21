// Guardian skill visuals (Paul, 21 Dec 2026: 'vfx สกิลของ guardian ไม่ขึ้นในเกมจริง').
// Shield Rush: gold dash streaks + shock ring. Acorn Guard: shield dome that follows Kip and flashes on a block.
// Thornwave: rings + thorns bursting from the ground. Heroic Stand: light pillar, rising rings, barrier bubble.
export function createGuardianFx({T,scene,p,emit,V}){
 const live=[],pi=Math.PI;
 const G={spike:new T.ConeGeometry(.2,1,6),ring:new T.RingGeometry(.84,1,56),disc:new T.CircleGeometry(1,40),
  dome:new T.SphereGeometry(1,28,14,0,pi*2,0,pi/2),pillar:new T.CylinderGeometry(1,1,1,36,1,true),plane:new T.PlaneGeometry(1,1)};
 const mat=(c,o,wire)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,wireframe:!!wire});
 const flat=m=>{m.rotation.x=-pi/2;return m};
 let guard=null;
 function add(mesh,life,update,o={}){
  const a={mesh,life,age:-(o.delay||0),update,follow:o.follow||null,mats:o.mats||[mesh.material],base:o.base??(mesh.material&&mesh.material.opacity)};
  mesh.visible=a.age>=0;if(o.at)mesh.position.copy(o.at);scene.add(mesh);live.push(a);return a;
 }
 const fade=(a,k,lo)=>{const f=k<lo?1:1-(k-lo)/(1-lo);for(const m of a.mats)m.opacity=a.base*f};
 function spark(q,c,n,up,spread){for(let i=0;i<n;i++){const t=Math.random()*pi*2,r=Math.random()*spread;
  emit(q,i%3?c:0xfff1bf,new V(Math.cos(t)*r,up*(.5+Math.random()),Math.sin(t)*r),.05+Math.random()*.08,.4+Math.random()*.45)}}
 function ringFx(at,r,color,life,delay=0,o=.9){
  const m=flat(new T.Mesh(G.ring,mat(color,o)));
  add(m,life,(a,k)=>{m.scale.setScalar(r*(.15+.85*Math.sin(k*pi/2)));fade(a,k,.35)},{at:at.clone().add(new V(0,.14,0)),delay});
 }
 function dome(color,rim,life,radius,o){
  const g=new T.Group();
  g.add(new T.Mesh(G.dome,mat(color,o.fill)));g.add(new T.Mesh(G.dome,mat(rim,o.wire,true)));g.add(flat(new T.Mesh(G.ring,mat(rim,o.ring))));
  const mats=g.children.map(c=>c.material),bases=mats.map(m=>m.opacity);
  return add(g,life,(a,k)=>{
   const pop=Math.min(1,a.age/.2),s=radius*(1-Math.pow(1-pop,3))*(1+.025*Math.sin(a.age*9)+(a.hit>0?.06:0));
   a.hit=Math.max(0,(a.hit||0)-1/60);g.scale.setScalar(Math.max(.01,s));g.rotation.y=a.age*.7;
   const f=(k<.82?1:1-(k-.82)/.18)*(1+(a.hit>0?1.6:0));mats.forEach((m,i)=>m.opacity=Math.min(1,bases[i]*f));
  },{follow:p,mats});
 }
 return {
  rush(from,to,target,color=0xf1ad52){
   const d=to.clone().sub(from);d.y=0;const len=Math.max(.8,d.length()),yaw=Math.atan2(d.x,d.z)-pi/2,mid=from.clone().lerp(to,.5);
   [[.55,.6,.6],[.85,.25,.42],[.3,.85,.34]].forEach(([y,h,o],i)=>{
    const m=new T.Mesh(G.plane,mat(i===1?0xfff1bf:color,o));m.rotation.y=yaw;m.scale.set(len+1.2,h,1);
    add(m,.42,(a,k)=>{m.scale.x=(len+1.2)*(1-.4*k);fade(a,k,.2)},{at:mid.clone().add(new V(0,y,0))});
   });
   spark(from,color,10,2,.8);
   const hit=target||to;ringFx(hit,2.1,0xfff1bf,.45);ringFx(hit,1.3,color,.35,.05);spark(hit,color,18,4,2.4);
  },
  guard(seconds,color=0xeccc73){
   if(guard)guard.life=Math.min(guard.life,guard.age+.05);
   ringFx(p,2.2,color,.5);spark(p,color,14,3,1.4);
   guard=dome(0x5aa7d4,color,seconds,1.45,{fill:.2,wire:.55,ring:.8});
  },
  blocked(){if(guard&&guard.age>=0&&guard.age<guard.life)guard.hit=.28;spark(p.clone().add(new V(0,1,0)),0xfff1bf,8,2,1.6)},
  wave(center,radius=3,color=0x83c48b){
   const c=center.clone();
   ringFx(c,radius+.4,color,.6);ringFx(c,radius,0xd9ffb0,.5,.12,.7);ringFx(c,radius*.6,color,.4,.22,.6);
   for(let i=0;i<16;i++){
    const t=i/16*pi*2+(i%2)*.16,r=radius*(i%2?.95:.62),h=i%2?1.15:.8;
    const m=new T.Mesh(G.spike,mat(i%3?color:0xd9ffb0,.85));
    add(m,.7,(a,k)=>{const g=k<.25?k/.25:1,out=k<.6?1:1-(k-.6)/.4;m.scale.set(1,Math.max(.01,h*g*out),1);m.position.y=c.y+.14+m.scale.y*.5;fade(a,k,.55)},
     {at:new V(c.x+Math.cos(t)*r,c.y+.2,c.z+Math.sin(t)*r),delay:.04+(r/radius)*.14});
   }
   spark(c.clone().add(new V(0,.2,0)),color,22,5,radius*.8);
  },
  stand(color=0xf1cf81,barrierSeconds=6){
   const c=p.clone();
   const pil=new T.Mesh(G.pillar,mat(color,.4));
   add(pil,1.1,(a,k)=>{const g=Math.min(1,k/.18);pil.scale.set(1.15*(1-.25*k),4.2*g,1.15*(1-.25*k));pil.position.y=c.y+pil.scale.y*.5;fade(a,k,.45)},{at:c});
   const core=new T.Mesh(G.pillar,mat(0xfff7d6,.5));
   add(core,.9,(a,k)=>{const g=Math.min(1,k/.15);core.scale.set(.5*(1-.5*k),4.6*g,.5*(1-.5*k));core.position.y=c.y+core.scale.y*.5;fade(a,k,.4)},{at:c});
   for(let i=0;i<3;i++){const m=flat(new T.Mesh(G.ring,mat(i%2?0xfff1bf:color,.85)));
    add(m,.9,(a,k)=>{m.position.y=c.y+.15+k*3.4;m.scale.setScalar(1.7*(1-.35*k));fade(a,k,.4)},{at:c,delay:i*.18})}
   ringFx(c,2.6,color,.6);spark(c,color,26,6,1.3);
   dome(0xf1cf81,0xfff1bf,barrierSeconds,1.6,{fill:.1,wire:.3,ring:.5});
  },
  // ---- Ranger ----
  // a fast streak from Kip to the target (arrow / bolt / pearl): a glowing head, a tail, a hit burst
  shot(from,to,color,o={}){
   const a0=from.clone().add(new V(0,.9,0)),b0=to.clone().add(new V(0,.7,0)),d=b0.clone().sub(a0),len=d.length()||1,yaw=Math.atan2(d.x,d.z)-pi/2;
   const head=new T.Mesh(G.disc,mat(0xffffff,.95));head.scale.setScalar(o.size||.22);
   const tail=new T.Mesh(G.plane,mat(color,.6));tail.rotation.y=yaw;tail.rotation.z=Math.atan2(d.y,Math.hypot(d.x,d.z));
   const life=Math.max(.14,Math.min(.4,len/28));
   add(head,life,(a,k)=>{head.position.copy(a0).lerp(b0,k);head.lookAt(head.position.clone().add(new V(0,1,0)));fade(a,k,.8)},{at:a0});
   add(tail,life+.12,(a,k)=>{const e=Math.min(1,k*(life+.12)/life),h=Math.max(0,e-.3);tail.position.copy(a0).lerp(b0,(e+h)/2);tail.scale.set(Math.max(.1,len*(e-h)),o.w||.12,1);fade(a,k,.5)},{at:a0});
   const hitAt=to.clone();
   add(new T.Group(),life,(a,k)=>{if(!a.done&&k>=.99){a.done=1;ringFx(hitAt,o.ring||1,color,.35);spark(hitAt,color,o.n||10,3,1.2)}},{mats:[],base:0});
  },
  // Ranger skill 2: bursting net / trap ring that slows
  net(center,r=3,color=0x7fd17a){
   ringFx(center,r,color,.8);ringFx(center,r*.65,0xeaffc8,.6,.1,.7);
   for(let i=0;i<6;i++){const t=i/6*pi*2,m=new T.Mesh(G.plane,mat(color,.5));m.rotation.x=-pi/2;m.rotation.z=t;
    add(m,.9,(a,k)=>{m.scale.set(r*2*Math.min(1,k*5),.05,1);fade(a,k,.5)},{at:center.clone().add(new V(0,.16,0))})}
   spark(center,color,18,3,r*.7);
  },
  // Ranger skill 3: long piercing lance of light
  lance(from,dir,len,color=0x8be0ff){
   const m=new T.Mesh(G.plane,mat(color,.8)),core=new T.Mesh(G.plane,mat(0xffffff,.9));
   const yaw=Math.atan2(dir.x,dir.z)-pi/2,mid=from.clone().addScaledVector(dir,len/2).add(new V(0,.8,0));
   for(const [q,h] of [[m,.5],[core,.14]]){q.rotation.y=yaw;add(q,.4,(a,k)=>{const e=Math.min(1,k*4);q.scale.set(len*e,h*(1-k*.6),1);q.position.copy(from).addScaledVector(dir,len*e/2).add(new V(0,.8,0));fade(a,k,.35)},{at:mid})}
   for(let i=1;i<=5;i++)ringFx(from.clone().addScaledVector(dir,len*i/5),.7,color,.3,i*.04,.6);
   spark(from,color,12,2,1);
  },
  // Ranger skill 4 / any hop: dust ring + streak behind
  hop(from,to,color=0xfff1bf){ringFx(from,1.3,color,.35);spark(from,color,8,1.5,1);ringFx(to,.9,color,.3,.1,.6)},
  // ---- Tide Mage ----
  // whirlpool: layered spinning rings for `secs`
  whirl(center,r=2.8,secs=2.5,color=0x27b7e8){
   const g=new T.Group();
   for(let i=0;i<4;i++){const m=flat(new T.Mesh(G.ring,mat(i%2?0xb1f6ff:color,.7)));m.scale.setScalar(.4+i*.22);m.position.y=.14+i*.03;m.userData.s=(i%2?-1:1)*(2+i);g.add(m)}
   const arm=[];for(let i=0;i<3;i++){const sp=new T.Mesh(G.disc,mat(0xd8fbff,.8));sp.scale.setScalar(.12);g.add(sp);arm.push(sp)}
   const mats=g.children.map(c=>c.material),bases=mats.map(m=>m.opacity);
   add(g,secs,(a,k)=>{const pop=Math.min(1,a.age/.3),f=k<.8?1:1-(k-.8)/.2;
    g.children.forEach((c,i)=>{if(i<4){c.scale.setScalar((.4+i*.22)*r*pop);c.rotation.z=a.age*c.userData.s}});
    arm.forEach((sp,i)=>{const t=a.age*4+i*2.1,rr=r*(.9-(a.age*.6%1)*.7);sp.position.set(Math.cos(t)*rr,.3+Math.sin(t*1.7)*.15,Math.sin(t)*rr)});
    mats.forEach((m,i)=>m.opacity=bases[i]*f)},{at:center,mats});
   ringFx(center,r+.3,color,.5);
  },
  // Tide skill 3: shells rain down then splash
  shells(center,r=3,color=0xe4c0ff){
   ringFx(center,r,color,.7,.3);
   for(let i=0;i<10;i++){const t=Math.random()*pi*2,q=Math.sqrt(Math.random())*r*.9,x=center.x+Math.cos(t)*q,z=center.z+Math.sin(t)*q,dl=Math.random()*.35;
    const m=new T.Mesh(new T.ConeGeometry(.16,.4,5),mat(i%2?color:0xffffff,.9));
    add(m,.5,(a,k)=>{m.position.y=center.y+4*(1-Math.min(1,k*1.6))+.2;m.rotation.x=pi;if(k*1.6>=1&&!a.s){a.s=1;spark(new V(x,center.y,z),color,4,2,.5)}fade(a,k,.7)},{at:new V(x,center.y+4,z),delay:dl})}
   spark(center,color,20,5,r*.7);
  },
  // Tide skill 4: green-teal healing spring pulses (call for each pulse)
  spring(center,r=2.5,color=0x77f2ce){
   ringFx(center,r,color,.8);ringFx(center,r*.6,0xeafff6,.6,.1,.7);
   const m=new T.Mesh(G.pillar,mat(color,.3));add(m,.8,(a,k)=>{m.scale.set(r*.9,2.6*Math.min(1,k*5),r*.9);m.position.y=center.y+m.scale.y/2;fade(a,k,.4)},{at:center});
   for(let i=0;i<10;i++){const t=Math.random()*pi*2,q=Math.random()*r*.8;emit(center.clone().add(new V(Math.cos(t)*q,.2,Math.sin(t)*q)),i%2?color:0xfff7d6,new V(0,2.2+Math.random(),0),.07,.8+Math.random()*.4)}
  },
  update(dt){
   for(let i=live.length-1;i>=0;i--){
    const a=live[i];a.age+=dt;if(a.age<0)continue;a.mesh.visible=true;
    if(a.age>=a.life){scene.remove(a.mesh);for(const m of a.mats)m.dispose();live.splice(i,1);if(guard===a)guard=null;continue}
    if(a.follow)a.mesh.position.set(a.follow.x,a.follow.y+.14,a.follow.z);
    a.update(a,a.age/a.life);
   }
  },
  reset(){for(const a of live.splice(0)){scene.remove(a.mesh);for(const m of a.mats)m.dispose()}guard=null}
 };
}
