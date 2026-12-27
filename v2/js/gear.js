/* The staff itself: it floats beside the leader in a fight, points the way when a spell goes out, and raid staffs throw their own element.
   Models, materials and elements: js/arms.js (made in the game's raid weapon forge). */
(()=>{'use strict';const T3=THREE,{V,clamp,P,G,S,cam}=Q,SV=Q.SV,FM=ARMS.FAMILIES;
/* where each family falls, its name and what every fifth hit does */
const AR=Q.ARM={silk:{n:'คทาปั่นใยจันทร์',f:'Lunar Spindle',by:'silkarena',e:'ใยจันทร์',c:'#c77dff',t:'ใยจันทร์พันเป้าหมาย ช้าลงและเปียก 3 วินาที'},thorn:{n:'คทารากพายุ',f:'Stormroot Staff',by:'thornplains',e:'สายฟ้าหนาม',c:'#3df08a',t:'สายฟ้ากระโดดไปหาอีกสองตัวใกล้ ๆ'},ember:{n:'คทาหัวใจแม็กมา',f:'Magma Sceptre',by:'crucible',e:'ไฟ',c:'#ff7a2e',t:'เป้าหมายติดไฟ โดนต่ออีกสามครั้ง'},gale:{n:'คทาหางลม',f:'Tempest Rod',by:'galecrest',e:'ลม',c:'#3fd2ff',t:'ปุ่มหลบพร้อมใช้ทันที และเติมพลังดาวตก'},coral:{n:'คทามงกุฎน้ำขึ้น',f:'Tidecrown Staff',by:'regent',e:'คลื่น',c:'#35e0d6',t:'ฟื้นพลังชีวิต 3%'},frost:{n:'คทาเกล็ดน้ำแข็งเก่า',f:'Hoarfrost Staff',by:'frost',e:'น้ำแข็ง',c:'#6fc0ff',t:'เป้าหมายแข็งชั่วครู่ จ่าฝูงเสียสมดุลเร็วขึ้น'}};
const BY={};for(const k in AR)BY[AR[k].by]=k;
Q.mkArm=(w,r,lv)=>{const i=Q.mkItem('staff',r,lv);i.w=w;i.n=AR[w].n;return i;};
/* the first win always brings the staff home; after that it is luck, with a promise every third time */
Q.armDrop=(by,md,lv)=>{const w=BY[by];if(!w)return null;SV.arm=SV.arm||{};const a=SV.arm[w]||(SV.arm[w]={n:0,m:0});a.m++;if(a.n&&a.m<3&&Math.random()>[.25,.35,.5][md])return null;a.n++;a.m=0;return Q.mkArm(w,3+md,lv);};
const sc0=Q.score;Q.score=i=>sc0(i)+(i&&i.w?45:0);
const eqF=()=>{const i=Q.eq('staff');return i&&i.w||null;};
/* ---------- models ---------- */
const arm=ARMS.createArmory(T3,{detail:.62}),fg=ARMS.createForge(T3,.62),own=fg.material({a:0x8fd0ff,b:0xc8b0ff}),GE={};/* the sword of the Guardian (js/guard.js) comes from the same forge */Q.smith={arm,fg,own};
const model=i=>{const g=new T3.Group();let m;if(i.w)m=arm.make(i.w,'staff');else{const k=i.r;if(!GE[k]){const s=fg.sculptor();ARMS.itemMade(s.K,'staff',k);GE[k]=s.done(true);}m=new T3.Mesh(GE[k],own);}m.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.add(m);return g;};
const H=new T3.Group();H.visible=false;S.add(H);let cur=null,key='',on=0,ph=0,pt=0,ptN='',from=V(),tip=V(),bs=V(),want=V(),vel=V(),yaw=0;
const swapTo=()=>{const b9=bearer(),i=b9?Q.eqOf(b9.id,'staff'):Q.eq('staff'),k=i?(i.w||'r'+i.r):'';if(k===key)return;key=k;if(cur){H.remove(cur);cur=null;}if(i){cur=model(i);H.add(cur);}};
const FX2=ARMS.createArmsFx({T:T3,scene:S,armory:arm,FAMILIES:FM});Q.armFx=FX2;
const mv=()=>{const j=Q.stick&&Q.stick();return !!j;};
/* what is shown. Alisa holds it (Paul, 27 Dec): the fist closes round the shaft, it stands upright between two spells and points at the target when one leaves. It is hers also while somebody else leads.
   A small paw cannot reach round it: for Kip it floats beside the shoulder */
const hB=V(),hD=V(),hZ=V(),hF=V(),UPY=V(0,1,0),hQ=new T3.Quaternion(),hP=new T3.Quaternion(),hR=new T3.Quaternion(),hM=new T3.Matrix4(),hX=V();let hd=0,hWho=null;
const own9=id=>{const k=Q.kit(id);return k&&k.el==='water'&&!k.own;},bearer=()=>{const a=Q.lead,b=Q.buddy&&Q.buddy.a;return own9(a.id)?a:b&&b.id==='alisa'&&own9('alisa')?b:null;};
const fist=(C,k)=>{const g=C.groups,m=(r,v)=>{r.z+=(v-r.z)*k;};for(let i=0;i<4;i++){if(!g['Rf'+i])return;m(g['Rf'+i].rotation,1.22*(1+(i-1)*.05));m(g['Rg'+i].rotation,1.38);}if(g.Rt)m(g.Rt.rotation,.46);if(g.Ru)m(g.Ru.rotation,.42);};
function hold(a,dt,u,k){const C=a.C,g=C.groups,b=g.RH,y=a.root.rotation.y;a.root.updateMatrixWorld(true);hF.set(Math.sin(y),0,Math.cos(y));hX.set(Math.cos(y),0,-Math.sin(y));
 /* the way it stands: upright, a little forward and outward; a spell throws the head at the target */want.copy(UPY).addScaledVector(hF,.16+u*1.35).addScaledVector(hX,-.13*(1-u)+Math.sin(ph*1.3)*.012).normalize();if(hWho!==a){hWho=a;hD.copy(want);}hD.lerp(want,1-Math.exp(-dt*(u>0?20:10))).normalize();
 /* the wrist turns until the shaft lies in the fist */b.getWorldQuaternion(hQ);hZ.set(0,0,1).applyQuaternion(hQ);hP.setFromUnitVectors(hZ,hD);hR.set(0,0,0,1).slerp(hP,.82*k);hQ.premultiply(hR);b.parent.getWorldQuaternion(hP).invert();b.quaternion.copy(hP.multiply(hQ));fist(C,k);b.updateMatrixWorld(true);
 hB.copy(C.hand('R'));/* its own frame: up along the way it stands, its face to the front */hZ.copy(hF).addScaledVector(hD,-hF.dot(hD)).normalize();if(hZ.lengthSq()<.2)hZ.copy(UPY);hX.crossVectors(hD,hZ);hM.makeBasis(hX,hD,hZ);H.quaternion.setFromRotationMatrix(hM);H.position.copy(hB);}
function follow(dt){const w=Q.w,st=Q.mode==='stage'&&Q.gearShow,a=bearer();const show=!!cur&&!!a&&!(typeof Q.cutting==="function"?Q.cutting():Q.cutting)&&a.root.visible&&(st||Q.mode==='play'&&w&&w.def.fight&&!Q.fly&&(Q.fightOn||pt>0));on+=((show?1:0)-on)*(1-Math.exp(-dt*(show?7:9)));H.visible=on>.02;if(!H.visible||!a)return H.visible=!!a&&H.visible;const r=a.root.position,k=a.id==='kip',y=a.root.rotation.y,hh=k?.80:1.02,sc=(k?.60:.80);ph+=dt;pt=Math.max(0,pt-dt);
 const u=pt>0?Math.sin(Math.min(1,(1-pt/.46)*1.0)*Math.PI):0;if(!k&&a.C&&a.C.hand&&a.C.groups&&a.C.groups.RH){hold(a,dt,a===Q.lead?u:0,Math.min(1,on*1.15));if(cur){cur.rotation.set(0,0,0);cur.position.set(0,.02,0);cur.scale.setScalar(sc*on);}yaw=y;return;}hWho=null;
 const sx=k?-.46:-.50,fz=-.20+u*.62,ox=sx*(1-u*.35),oy=hh+Math.sin(ph*1.7)*.035+u*.22;want.set(r.x+Math.cos(y)*ox+Math.sin(y)*fz,r.y+oy,r.z-Math.sin(y)*ox+Math.cos(y)*fz);
 if(on<.12||H.position.distanceTo(want)>3)H.position.copy(want);else H.position.lerp(want,1-Math.exp(-dt*(u>0?16:9)));
 yaw+=Q.angD(y,yaw)*(1-Math.exp(-dt*10));H.rotation.set(0,yaw,0);if(cur){cur.position.set(0,0,0);cur.rotation.set(.10+u*.95,Math.sin(ph*.9)*.35*(1-u),(.10+Math.sin(ph*1.3)*.03)*(1-u));cur.scale.setScalar(sc*on);}}
Q.gearHead=v=>{v.set(0,.84,0);return cur?cur.localToWorld(v):null;};
/* ---------- the pearl of a raid staff: a globe of its element, hits when it lands ---------- */
const Lq=[];Q.armCast=(a,t,c,n)=>{pt=.46;ptN=n;const f=(i=>i&&i.w||null)(Q.eqOf(a&&a.id||Q.G.lead,'staff'));if(n!=='pearl'||!f)return false;Lq.push({t:-c.rel*.72,f,m:t,c,go:0});return true;};
let cnt=0;const hot=[];/* fists and revolvers carry the staff's element too */Q.armTick=m=>{const f=eqF();if(f&&++cnt%5===0)fifth(f,m);};
function flow(dt){for(let i=Lq.length-1;i>=0;i--){const q=Lq[i];q.t+=dt;if(q.t<0)continue;if(q.m.st==='dead'&&!q.go){Lq.splice(i,1);continue;}if(!q.go){q.go=1;const h=cur&&H.visible?Q.gearHead(from):null;if(!h)from.set(P.x,P.y+1.2,P.z);from.y-=1.25;tip.set(q.m.x,q.m.y+(q.m.D.fly||0),q.m.z);const d=Math.hypot(tip.x-from.x,tip.y+.8-from.y-1.25,tip.z-from.z);q.l=clamp(d/22,.2,.44);FX2.orb(q.f,from,tip,!!(q.m.boss||q.m.raid));Q.armSnd&&Q.armSnd(q.f);}
  if(q.t>=q.l){Lq.splice(i,1);if(q.m.st==='dead')continue;q.c.onHit('pearl',{m:q.m});if(++cnt%5===0)fifth(q.f,q.m);}}
 for(let i=hot.length-1;i>=0;i--){const b=hot[i];b.t-=dt;if(b.t>0)continue;b.t=.55;if(b.m.st==='dead'||--b.n<0){hot.splice(i,1);continue;}Q.hurtMob(b.m,'arm');for(let k=0;k<5;k++)Q.fx(b.m.x+(Math.random()-.5)*.7,b.m.y+.5+Math.random()*.6,b.m.z+(Math.random()-.5)*.7,0,1.6,0,{k:'glow',s:.2,l:.5,g:-1,c:'#ff8a3a'});}}
/* every fifth hit: the element shows what it can do */
function fifth(f,m){tip.set(m.x,m.y,m.z);FX2.splash(f,tip.clone(),m.boss||m.raid?1.5:1.1);Q.pop(m.x,m.y+m.top+.2,m.z,AR[f].e+'!','ul');if(m.st!=='dead')Q.hurtMob(m,'arm');if(m.st==='dead')return;
 if(f==='silk'){m.wet=Math.max(m.wet||0,3);if(!m.boss)m.cd+=.8;}else if(f==='thorn'){Q.mobs.filter(o=>o!==m&&o.st!=='dead'&&!(o.shield>0)&&Math.hypot(o.x-m.x,o.z-m.z)<6).sort((a,b)=>a.d-b.d).slice(0,2).forEach(o=>{const a=V(m.x,m.y,m.z),b=V(o.x,o.y,o.z);FX2.slash('thorn',a,b,0);Q.hurtMob(o,'arm');});}else if(f==='ember'){const h=hot.find(q=>q.m===m);if(h)h.n=3;else hot.push({m,n:3,t:.5});}else if(f==='gale'){Q.cds.dash=0;Q.energy(4);}else if(f==='coral'){if(G.hp<=0)return;G.hp=Math.min(100,G.hp+3);Q.bars();Q.pop(P.x,P.y+1.6,P.z,'+'+Math.round(.03*Q.st().HP),'he');}else if(f==='frost'){if(m.boss){/* a guard is not worn down, it has to be read */if(m.brk!=null&&!(m.stun>0)&&!(m.gd>0)&&!m.ug){m.brk-=5;if(m.brk<=0)Q.broke(m);}}else if(!m.still){m.dz=.9;m.busy=0;m.rush=null;m.cd=Math.max(m.cd,.4);m.wet=Math.max(m.wet||0,1.8);Q.MK.forEach(k=>{if(k.m===m&&!k.hit){k.t=99;k.hit=1;}});}}}
Q.armStep=dt=>{swapTo();follow(dt);if(Q.mode!=='menu')flow(dt);FX2.update(dt);arm.pulse(ph);fg.clock.value=ph%600;};
const step0=Q.step;Q.step=dt=>{step0(dt);Q.armStep(dt);};
let warm='';Q.on('map',()=>{FX2.reset();Lq.length=hot.length=0;const f=eqF(),w=Q.w;if(f&&w&&w.def.fight&&warm!==f){warm=f;FX2.warm(f,V(P.x,P.y+1,P.z),2);}});
/* raids and field bosses */
Q.on('kill',(m,w)=>{if(m.raid||!m.boss||!BY[m.id])return;const i=Q.armDrop(m.id,0,m.lv);if(i)Q.addItem(i);});
})();
