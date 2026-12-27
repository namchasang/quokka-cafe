/* Raid bosses 4 to 6 and what every raid shares: three phases per boss, great moves no other boss has, friends with a job to do,
   moves that can always be walked out of, and a count of what was dodged. Loads after js/cards.js and js/pals.js (their lists of animals must not see the three new names) and before js/room.js.
   Colours on the ground: red = leave, blue = safe, yellow = somebody must stand here. */
(()=>{'use strict';
const T3=THREE,{V,lin,clamp,mix,sst,angD,PI,P,cam,C,S,U,K,M,G}=Q,SV=Q.SV,TAU=PI*2,A8=Q.A8,hyp=Math.hypot;
const RED='#ff5638',SAFE='#59d9ff',HERE='#ffd86b';
/* ---------- the three new bosses: models of the field bosses, bigger, with names and habits of their own ---------- */
const L=M.L,kin=(id,src,o)=>{L[id]=Object.assign({},L[src],o,{id,src});};
kin('vaelwing','galecrest',{th:'เวลวิง เจ้าพายุ',en:'Vaelwing',h:1.65,fly:1.1,sp:4.2,c:'#7ad8ff'});
kin('maristelle','regent',{th:'มาริสเตล มงกุฎใต้คลื่น',en:'Maristelle',h:3.1,sp:3.1,c:'#ff9fc8'});
kin('hoarfrost','frost',{th:'เฒ่าฮอร์ฟรอสต์',en:'Old Hoarfrost',h:3.3,sp:3.2,c:'#8fe6ff'});
const load0=M.load;M.load=(ids,go)=>load0(ids.map(k=>L[k].src||k),()=>{const J=window.MONP||{};ids.forEach(k=>{const s=L[k].src;if(s&&J[s]&&!J[k])J[k]=J[s];});go();});
/* pictures of the field boss stand in for the new one */const mo0=Q.mo;if(mo0)Q.mo=(k,c)=>mo0(L[k]&&L[k].src||k,c);
Object.assign(Q.RAIDS,{skybreak:{boss:'vaelwing',lv:48,name:'ผาลมแตก',by:'เวลวิง'},tidalcourt:{boss:'maristelle',lv:50,name:'ลานน้ำขึ้น',by:'มาริสเตล'},stillwater:{boss:'hoarfrost',lv:50,name:'หุบหิมะนิ่ง',by:'เฒ่าฮอร์ฟรอสต์'}});
if(Q.LINK)for(const k of['skybreak','tidalcourt','stillwater'])Q.LINK[k]=['pub'];
Object.assign(Q.MECH,{
 skybreak:[['โคมลมสามดวง','นางบินหนีขึ้นฟ้า ยืนในวงเหลืองจนโคมติดครบสามดวง ลมจะดันตัวออก ให้เดินต้านไว้'],['กำแพงลม','พื้นแดงทั้งลาน วิ่งไปหลบหลังเสาหินในวงสีฟ้า'],['ขนนกพัด','ยืนในช่องว่าง พอชุดแรกลงแล้วขยับไปแทนที่ช่องที่เพิ่งโดน']],
 tidalcourt:[['มุกหาคู่','ดูลายมุกบนหัว แล้วเข้าวงที่ลายเดียวกันก่อนคลื่นซัด'],['เกราะหอย','ด้านหน้าตีไม่เข้า อ้อมไปตีข้างหลัง'],['น้ำวน','วิ่งออกสวนแรงดูด อย่ายืนร่ายเวทยาว ๆ']],
 stillwater:[['ลำดับหิมะ','จำเลขบนพื้นให้ครบ แล้วเดินไปทีละช่องตามลำดับ'],['ยะเยือก','ยืนนิ่งนานจะแข็ง ขยับเท้าสลับกับร่ายเวท หรือยืนข้างเตาที่ติดไฟ'],['พาถ่านไปจุดเตา','หยิบถ่านแดงแล้ววิ่งไปเตาที่มีลูกศรชี้ บอสจะละลายไปส่วนหนึ่ง']]});
{const gm=Q.MECH.crucible[3];if(gm)for(const k of['skybreak','tidalcourt','stillwater'])Q.MECH[k].push(gm);}
/* ---------- numbers per arena: hp and dm multiply what js/raid.js sets, per difficulty ---------- */
const TUNE=Q.R2T={
 silkarena:{hp:[1,1,1.4],dm:[1,1,3.0]},thornplains:{hp:[1,1,1.42],dm:[1,1,2.6]},crucible:{hp:[1,1,1.25],dm:[1,1,1.12]},
 skybreak:{hp:[1.5,1.4,2.35],dm:[1,1,4.0]},tidalcourt:{hp:[1.5,1.4,2.25],dm:[1,1,4.9]},stillwater:{hp:[1.5,1.4,2.5],dm:[1,1,4.4]}};
/* extra health per friend who comes along */
const PALHP=.10;
/* ---------- small tools ---------- */
const T=Q.tools,circ=(x,z,r,i,c)=>({k:0,x,z,r,i:i||0,c:c||RED}),line=(x,z,a,wd,l,c)=>({k:1,x:x+Math.sin(a)*l/2,z:z+Math.cos(a)*l/2,ry:a,w:wd,l,c:c||RED}),cone=(x,z,a,r,arc,c)=>({k:2,x,z,ry:a,r,arc,c:c||RED});
const by=(w,a)=>a[w.rmd];
/* the heaviest blows never take a healthy player down in one go */const cap=(w,d,m)=>Math.min(d,(m||100)/(w.rdmg||1));
/* how long a person needs to see it, move the thumb, turn and run d metres; and while a spell still holds the feet, that much more. No move may give less than this */
const root=()=>Math.min(1,Math.max(0,P.lock||0)),need=d=>.86+Math.max(0,d)/5.4,fair=(t,d)=>Math.max(t,need(d)+root());
const at=(o,a,d)=>({x:o.x+Math.sin(a)*d,z:o.z+Math.cos(a)*d}),dirTo=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),dist=(a,b)=>hyp(a.x-b.x,a.z-b.z);
const pick=a=>a[Math.random()*a.length|0];
const MKm=(w,q,o)=>{const m=K.mark(w,q.k,q.x,q.z,q.k===1?q.w/2:q.r,{c:q.c,l:q.k===1?q.l:0,ry:q.ry||0,inner:q.i?q.i/q.r:0,arc:q.arc});m.material.uniforms.uP.value=o&&o.p!=null?o.p:1;if(o&&o.a)m.material.uniforms.uA.value=o.a;m.renderOrder=o&&o.ro||6;return m;};
const pillar=(w,x,z,r,c,h)=>{const b=new T3.Mesh(new T3.CylinderGeometry(r*.96,r*.96,h||5,36,1,true).translate(0,(h||5)/2,0),new T3.MeshBasicMaterial({color:lin(c),transparent:true,opacity:.20,side:T3.DoubleSide,depthWrite:false,blending:T3.AdditiveBlending}));b.position.set(x,w.h(x,z),z);return w.add(b);};
const drop=(w,...a)=>a.flat(9).forEach(o=>{if(o&&o.isObject3D){w.g.remove(o);if(o.material&&!o.material.__keep)o.material.dispose();}});
/* over the tide the marks float on the water */
const mark0=K.mark;K.mark=(w,k,x,z,r,o)=>{const m=mark0(w,k,x,z,r,o);if(w&&w.a8&&w.a8.lv!=null)m.material.uniforms.uY.value=Math.max(0,w.a8.lv+.03);return m;};
/* ---------- one fight ---------- */
const run=w=>w&&w.r2;
const set0=Q.raidSet;Q.raidSet=w=>{if(w.r2)tidy(w);const hp=set0(w),t=TUNE[w.id]||{hp:[1,1,1],dm:[1,1,1]},n=Q.palList().length;w.rdmg*=by(w,t.dm);
 w.r2={w,B:BOSS[w.id]||null,t:0,g:0,ph:1,L:[],hz:[],lanes:[],pt:[],pals:[],cast:'',st:{n:0,hit:0,by:{},cur:null,me:0,fr:0},push:null,pull:null,taunt:0,heal:8,last:[],end:[],run0:w.def.run00===undefined?w.def.run00=w.def.run||0:w.def.run00,cam0:w.def.cam00||(w.def.cam00=w.def.camFD||11.5),self:0,txt:'',ex:0,hand:0,co:null};
 return hp*by(w,t.hp)*(1+PALHP*n);};
/* do something t seconds from now, on the clock of the fight */
const later=(r,t,f)=>r.L.push([r.t+t,f]);
/* whom the boss looks at: the player, or the friend who is calling it */
const foe=r=>{const co=Q.coFoe&&Q.coFoe(r);if(co)return co;const k=r.taunt>0&&r.pals.find(p=>p.role==='tank'&&!(p.down>0));/* or the Guardian who walks beside the one who is played */return r.kt>0&&Q.buddy?Q.buddy:k||P;};
/* tick: burns and winds, they never make a wound */const hurt=(r,d,name,tick)=>{const h=G.hp,c=r.cast;if(name)r.cast=name;const y=Q.hurtMe(d,r.m,tick);if(G.hp<h-.01){took(r,name||c,h-G.hp);r.self+=h-G.hp;}r.cast=c;return y;};
const took=(r,n,v)=>{r.st.by[n]=(r.st.by[n]||0)+v;if(r.st.cur&&!r.st.cur.hit){r.st.cur.hit=1;r.st.hit++;}};
const begin=(r,n)=>{r.cast=n;r.st.n++;r.st.cur={n,hit:0};};
/* a point to run to: an arrow at the edge of the picture when it cannot be seen. kind: safe, here, coal */
const point=(r,x,z,kind,o)=>{const p=Object.assign({x,z,kind,r:1.5},o);r.pt.push(p);return p;};
const unpoint=(r,...p)=>{r.pt=r.pt.filter(q=>!p.includes(q));};
/* standing or moving danger that stays on the ground */
function hazard(r,o){const w=r.w,h=Object.assign({t:0,life:6,wait:0,tick:0,dmg:9,vx:0,vz:0,c:RED},o);h.M=MKm(w,circ(h.x,h.z,h.r,0,h.c),{p:0,ro:4});if(h.make){h.O=h.make(w,h);w.add(h.O);}r.hz.push(h);return h;}
function hazards(r,dt){const w=r.w;for(let i=r.hz.length-1;i>=0;i--){const h=r.hz[i];h.t+=dt;const on=h.t>=h.wait,u=h.M.material.uniforms;u.uP.value=on?1:h.t/h.wait;if(on){if(h.seek){const a=Math.atan2(h.vx,h.vz),b=dirTo(h,P),n=a+clamp(angD(b,a),-h.seek*dt,h.seek*dt),v=hyp(h.vx,h.vz);h.vx=Math.sin(n)*v;h.vz=Math.cos(n)*v;}h.x+=h.vx*dt;h.z+=h.vz*dt;if(hyp(h.x,h.z)>19){const n=hyp(h.x,h.z);h.vx-=2*h.vx*h.x*h.x/n/n;h.vz-=2*h.vz*h.z*h.z/n/n;h.x*=19/n;h.z*=19/n;}h.tick-=dt;if(h.tick<=0&&hyp(P.x-h.x,P.z-h.z)<h.r&&!w.rend){h.tick=h.every||.8;hurt(r,h.dmg,h.name,1);}}
  const out=h.life-h.t;u.uA.value=Math.min(1,out*2);h.M.position.x=h.x;h.M.position.z=h.z;if(h.O){h.O.position.set(h.x,w.h(h.x,h.z),h.z);h.step&&h.step(h,dt,on);}if(out<=0){drop(w,h.M,h.O);r.hz.splice(i,1);}}}
/* the same arena used again: everything back in its place */
const tidy=w=>{const r=w.r2,a=w.a8;if(w.U){w.U.end&&w.U.end();w.U=null;}clear(r);r.end.forEach(e=>e());r.pals.forEach(p=>{if(p.a.root.parent)p.a.root.parent.remove(p.a.root);drop(w,p.bl,p.ring);});if(a&&a.braziers)a.braziers.forEach(b=>{b.lit=0;b.f.forEach(o=>o&&(o.visible=false));if(b.g)b.g.visible=false;});if(a&&a.lv!=null){a.lv=-.3;}};
const clear=r=>{r.hz.forEach(h=>drop(r.w,h.M,h.O));r.hz.length=0;r.lanes.forEach(l=>drop(r.w,l.M));r.lanes.length=0;r.pt.length=0;r.L.length=0;r.push=r.pull=null;r.w.def.run=r.run0;r.w.def.camFD=r.cam0;if(r.guard)endGuard(r);if(r.chill)r.chill=null;if(r.coal)endCoal(r);};
/* damage that is not a spell stops where the boss raises its guard */
const chip=(m,d)=>{if(m.gd>0)return 0;const g=Q.gate?Q.gate(m):null,lo=g!=null?g*m.max:1,v=Math.max(0,Math.min(d,m.hp-lo));m.hp-=v;m.flash=1;return v;};
/* a funnel of wind */
const funnel=c=>()=>{const g=new T3.Group();for(let i=0;i<5;i++){const m=new T3.Mesh(new T3.TorusGeometry(.42+i*.30,.10+i*.035,6,20),new T3.MeshBasicMaterial({color:lin(c),transparent:true,opacity:.42-.04*i,depthWrite:false}));m.rotation.x=PI/2;m.position.y=.25+i*.62;g.add(m);}g.userData.__f=1;return g;};
const spin=(h,dt,on)=>{h.O.children.forEach((m,i)=>{m.position.x=Math.sin(h.t*5+i*.9)*.12*(i+1);m.position.z=Math.cos(h.t*5+i*.9)*.12*(i+1);m.scale.setScalar(on?1:.35+.65*h.t/h.wait);});if(on&&Math.random()<.5)Q.fx(h.x+(Math.random()-.5)*2,h.O.position.y+Math.random()*2.6,h.z+(Math.random()-.5)*2,(Math.random()-.5)*3,1.5,(Math.random()-.5)*3,{k:'mist',s:.6,l:.6,g:0,c:'#e8fbff',a:.35,grow:.5});};

/* ---------- moves: each one marks the ground, says its name and how long the boss is busy ---------- */
const lat=(m,t,arc,r)=>{const d=dist(m,t);return Math.min(d*Math.sin(arc)+.3,Math.max(0,r-d)+.3);};
const MV={
 /* the wind */
 wing(m,w,r){const f=foe(r),a=dirTo(m,f),t=fair(by(w,[1.5,1.35,1.2]),lat(m,f,.62,8.6));Q.mark(m,cone(m.x,m.z,a,8.6,.62),0,t,13);return['ปีกกวาด',t+.4,'Slam'];},
 dive(m,w,r){const f=foe(r),a=dirTo(m,f),l=clamp(dist(m,f)+7,12,19),t=fair(by(w,[1.3,1.15,1.0]),1.7),q=line(m.x,m.z,a,2.8,l);Q.mark(m,q,0,t,15,()=>{m.rush={a,l:l-3,t:0,d:.34};/* the wake carries whoever runs in it */const s=line(q.x-Math.sin(a)*l/2,q.z-Math.cos(a)*l/2,a,2.8,l,'#7df0ff');r.lanes.push({q:s,t:4.5,M:MKm(w,s,{a:.5,ro:3})});});return['พุ่งเฉือนลม',t+.8,'Dive'];},
 wall(m,w,r){const u=dirTo(m,P)+(Math.random()-.5)*.5,sf=A8.pillars.map(p=>({...at(p,u,2.35),r:1.8}));let d=1e9,b=null;sf.forEach(s=>{const e=dist(P,s)-s.r+1.3;if(e<d){d=e;b=s;}});const t=fair(by(w,[3.2,2.9,2.6]),d),q=circ(0,0,25);q.safe=sf;const V0=sf.map(s=>[MKm(w,circ(s.x,s.z,s.r,0,SAFE)),pillar(w,s.x,s.z,s.r,'#6fdcff')]),pt=point(r,b.x,b.z,'safe',{r:b.r});r.wind={a:u,k:.4};
  Q.mark(m,q,0,t,cap(w,21));later(r,t+.05,()=>{drop(w,V0);unpoint(r,pt);r.wind=null;for(let i=0;i<60;i++){const x=(Math.random()-.5)*34,z=(Math.random()-.5)*34;Q.fx(x,w.h(x,z)+Math.random()*2.4,z,Math.sin(u)*22,0,Math.cos(u)*22,{k:i%3?'mist':'glow',s:i%3?1.1:.2,l:.5,g:0,c:'#eafcff',a:.5,grow:.3});}});r.end.push(()=>{drop(w,V0);r.wind=null;});return['กำแพงลม · หลบหลังเสาหิน',t+.7,'Crest'];},
 twins(m,w,r){const n=by(w,[2,2,3]),f=foe(r),a0=dirTo(m,f),v=by(w,[2.3,2.8,3.3]);for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*1.5,p=at(m,a,3.4),b=dirTo(p,f)+(i-(n-1)/2)*.35;hazard(r,{x:p.x,z:p.z,r:1.9,wait:1.5,life:8,vx:Math.sin(b)*v,vz:Math.cos(b)*v,seek:.30,dmg:9,every:1.2,name:'พายุคู่',make:funnel('#dff7ff'),step:spin});}return['พายุคู่ · เดินอ้อม อย่าวิ่งนำ',1.7,'Cross'];},
 feather(m,w,r){const f=foe(r),a=dirTo(m,f),t=fair(by(w,[1.55,1.35,1.2]),1.6),t2=fair(by(w,[1.2,1.05,.95]),1.9);for(let i=0;i<4;i++)Q.mark(m,cone(m.x,m.z,a+(i-1.5)*.56,15,.155),0,t,13);for(let i=0;i<5;i++)Q.mark(m,cone(m.x,m.z,a+(i-2)*.56,15,.155,'#ffb43a'),t,t2,13);return['ขนนกพัด · สลับช่อง',t+t2+.35,'Fan'];},
 /* the tide */
 crown(m,w,r){const f=foe(r),d=dist(m,f),t=fair(by(w,[1.6,1.4,1.25]),5.7-d),t2=fair(by(w,[1.3,1.15,1.0]),clamp(d-4.6,1.6,3));Q.mark(m,circ(m.x,m.z,5.7),0,t,15);Q.mark(m,circ(m.x,m.z,13,5.7,'#ff9a3a'),t,t2,15);/* legend: the blow sends two small whirlpools after whoever stands there */if(w.rmd===2)later(r,t+.1,()=>{for(const k of[-1,1]){const p=at(m,dirTo(m,P)+k*1.1,2.6),b=dirTo(p,P)+k*.3;hazard(r,{x:p.x,z:p.z,r:1.7,wait:1.4,life:8.5,vx:Math.sin(b)*3.3,vz:Math.cos(b)*3.3,seek:.46,dmg:9,every:1.1,name:'วังน้ำวน',make:funnel('#7fe0f0'),step:spin});}});return['มงกุฎกระแทก · ออกแล้วเข้า',t+t2+.4,'Slam'];},
 guard(m,w,r){const D=new T3.Mesh(new T3.SphereGeometry(2.5,24,12,PI*.13,PI*.74,PI*.12,PI*.42),new T3.MeshPhongMaterial({color:lin('#f3c9ec'),specular:0xffffff,shininess:90,transparent:true,opacity:.62,side:T3.DoubleSide,depthWrite:false}));D.renderOrder=4;w.add(D);r.guard={t:by(w,[8,8,9]),n:by(w,[6,8,10]),b:.9,D};return['เกราะหอย · อ้อมไปตีข้างหลัง',by(w,[8,8,9]),'Shell'];},
 flood(m,w,r){const n=by(w,[4,3,3]),L0=A8.mounds.slice(),i0=L0.indexOf(L0.slice().sort((a,b)=>dist(P,a)-dist(P,b))[0]);const sf=(n===4?L0:L0.filter((_,i)=>i!==(w.rmd===2?i0:(i0+2)%4))).map(p=>({x:p.x,z:p.z,r:2.35})),b=sf.slice().sort((a,c)=>dist(P,a)-dist(P,c))[0],t=fair(by(w,[3.2,2.9,2.6]),dist(P,b)-b.r),q=circ(0,0,25);q.safe=sf;const V0=sf.map(s=>[MKm(w,circ(s.x,s.z,s.r,0,SAFE)),pillar(w,s.x,s.z,s.r,'#6fdcff')]),pt=point(r,b.x,b.z,'safe',{r:b.r});r.tide=.86;Q.mark(m,q,0,t,cap(w,22));const off=()=>{drop(w,V0);unpoint(r,pt);};later(r,t+.05,()=>{off();r.tide=r.ph>1?.30:-.3;});r.end.push(off);return['คลื่นท่วม · ขึ้นเนินทราย',t+.7,'Tide'];},
 hearts(m,w,r){const n=by(w,[2,2,3]),hp=by(w,[64,76,86])*Q.kml(m.lv),a0=dirTo(m,P);r.hearts=[];for(let i=0;i<n;i++){const a=a0+(i-(n-1)/2)*(n===2?1.15:.85),p=at(m,a,n===3&&i===1?6.2:4.8),h=hyp(p.x,p.z);if(h>17){p.x*=17/h;p.z*=17/h;}r.hearts.push(heart(r,p.x,p.z,hp,m.lv));}Q.setTgt(r.hearts.slice().sort((a,b)=>dist(P,a)-dist(P,b))[0]);r.ht=by(w,[11,10,10]);return['หัวใจปะการัง · ทุบก่อนนางฟื้น',1.0,'Pearl'];},
 whirl(m,w,r){const t=4.0;r.pull={x:m.x,z:m.z,v:by(w,[2.1,2.6,3.1]),t};Q.mark(m,circ(m.x,m.z,5.2),0,t,cap(w,21));later(r,t,()=>{r.pull=null;});return['น้ำวน · วิ่งออกสวนแรงดูด',t+.5,'Whirl'];},
 rhythm(m,w,r){const n=by(w,[4,5,6]),t=fair(by(w,[1.55,1.4,1.25]),dist(m,P)<5.8?6-dist(m,P):Math.min(2.6,dist(m,P)-5.4)),t2=fair(by(w,[1.25,1.1,.9]),1.6);let f=Math.random()<.5;for(let i=0;i<n;i++){Q.mark(m,f?circ(m.x,m.z,5.8):circ(m.x,m.z,14,5.8,'#ff9a3a'),i?t+(i-1)*t2:0,i?t2:t,12);f=!f;}return['จังหวะคลื่น · เข้าออกสลับกัน',t+(n-1)*t2+.35,'Crest'];},
 /* the frost */
 antler(m,w,r){const f=foe(r),a=dirTo(m,f),t=fair(by(w,[1.5,1.35,1.2]),lat(m,f,.72,8));Q.mark(m,cone(m.x,m.z,a,8,.72),0,t,14);return['เขากวาด',t+.4,'Claw'];},
 trail(m,w,r){const n=by(w,[7,8,10]),g=by(w,[.46,.42,.38]),t0=by(w,[1.2,1.05,.95]);for(let i=0;i<n;i++)later(r,i*g,()=>{if(m.st!=='dead')Q.mark(m,circ(P.x,P.z,1.9),0,fair(t0,2.05),11);});return['น้ำแข็งไล่หลัง · อย่าหยุดเดิน',n*g+fair(t0,2.05)*.6,'Blizzard'];},
 chill(m,w,r){r.chill={t:by(w,[8,9,10]),v:0,M:MKm(w,circ(P.x,P.z,1.0,.62,'#8fe6ff'),{p:0,ro:5})};return['ยะเยือก · ขยับเท้าไว้',.9,'Howl'];},
 coal(m,w,r){const un=w.a8.braziers.filter(b=>!b.lit);if(!un.length||r.coal)return MV.antler(m,w,r);const a=dirTo(m,P)+(Math.random()<.5?1:-1)*(1.0+Math.random()*.5),p=at({x:0,z:0},a,5.6),b=un.slice().sort((x,y)=>dist(p,y)-dist(p,x))[0];const O=new T3.Group(),k=new T3.Mesh(new T3.IcosahedronGeometry(.34,0),new T3.MeshBasicMaterial({color:lin('#ff8a3a')}));k.position.y=.42;O.add(k);O.position.set(p.x,w.h(p.x,p.z),p.z);w.add(O);const F=K.fire(w,p.x,w.h(p.x,p.z)+.3,p.z,1.0);r.coal={x:p.x,z:p.z,b,t:by(w,[17,15,14]),O,F,has:0,M:MKm(w,circ(p.x,p.z,1.3,0,HERE),{p:.5}),N:MKm(w,circ(b.x,b.z,2.3,0,HERE),{p:.5}),pt:point(r,p.x,p.z,'coal',{r:1.0})};return['พาถ่านไปจุดเตา',.8,'Howl'];},
 eyes(m,w,r){const n=by(w,[3,3,4]),t=fair(by(w,[1.45,1.25,1.1]),2.0),g=t+.62;r.ghost=1;const one=i=>{if(m.st==='dead')return;const a=Math.random()*TAU;let p=at(P,a,15);const h=hyp(p.x,p.z);if(h>17.5){p.x*=17.5/h;p.z*=17.5/h;}m.x=p.x;m.z=p.z;const b=dirTo(p,P);m.yaw=b;const l=Math.min(34,dist(p,P)+13);r.glare=t+.1;Q.mark(m,line(p.x,p.z,b,3.2,l),0,t,16,()=>{r.ghost=0;m.rush={a:b,l:l-4,t:0,d:.42};later(r,.45,()=>{if(i<n-1)r.ghost=1;});});};for(let i=0;i<n;i++)later(r,.35+i*g,()=>one(i));r.end.push(()=>{r.ghost=0;});return['ตาในหมอก · หลบออกข้าง',.35+n*g+.3,'Howl'];}
};
/* ---------- a heart of coral that heals the queen ---------- */
const heartS=(()=>{const h=new T3.Shape();h.moveTo(0,-.62);h.bezierCurveTo(-.30,-.34,-.74,-.08,-.70,.30);h.bezierCurveTo(-.67,.66,-.20,.74,0,.36);h.bezierCurveTo(.20,.74,.67,.66,.70,.30);h.bezierCurveTo(.74,-.08,.30,-.34,0,-.62);const g=new T3.ExtrudeGeometry(h,{depth:.16,bevelEnabled:true,bevelThickness:.16,bevelSize:.10,bevelSegments:4,curveSegments:12});g.translate(0,0,-.08);g.__keep=1;return g;})();
const heartG=()=>{const G0=new T3.Group(),B=new K.Batch(),p=K.mat('plain'),m=new T3.Mesh(heartS,new T3.MeshPhongMaterial({color:lin('#ff5f98'),emissive:lin('#8a1840'),specular:0xffd0e0,shininess:70}));m.position.y=1.42;m.castShadow=true;G0.add(m);G0.userData.h=m;for(let i=0;i<6;i++){const a=i/6*TAU;B.beam(p,[[Math.cos(a)*.16,0,Math.sin(a)*.16],[Math.cos(a)*.50,.36,Math.sin(a)*.50],[Math.cos(a)*(.62+.12*(i%2)),.78+.22*(i%2),Math.sin(a)*(.62+.12*(i%2))]],.13,.13,{c:i%2?'#ffb0a8':'#ff8f9c'});}G0.add(B.finish(null));return G0;};
function heart(r,x,z,hp,lv){const w=r.w,root=heartG(),y=w.h(x,z);root.position.set(x,y,z);w.add(root);const q={id:'heart',D:{th:'หัวใจปะการัง',c:'#ff9fc8',h:1.6,sp:0},lv,x,z,y,hx:x,hz:z,yaw:0,st:'chase',t:0,hp,max:hp,cd:9,wind:0,flash:0,top:2.1,d:99,hot:99,wet:0,still:1,shield:0,bl:{visible:false}};
 q.m={r:.6,root,body:{children:[{},{},{}]},mat:{},clipNames:[],dispose(){w.g.remove(root);},step(m,dt,TT){m.hot=9;m.d=hyp(P.x-x,P.z-z);if(m.st==='dead'){m.t+=dt;root.scale.setScalar(Math.max(.01,1-m.t*3));if(m.t>.4){w.g.remove(root);m.gone=1;}return;}root.rotation.y=dirTo(m,C.position);root.userData.h.scale.setScalar(1+.12*Math.max(0,Math.sin(TT*5))+m.flash*.15);},broke(m){m.t=0;m.pop=1;Q.snd.play('win');for(let i=0;i<14;i++)Q.fx(x,y+1,z,(Math.random()-.5)*5,1+Math.random()*4,(Math.random()-.5)*5,{k:'star',s:.15,l:.8,g:-4,c:'#ffc0dc'});const n=(r.hearts||[]).find(h=>h.st!=='dead');Q.setTgt(n||r.m);}};return Q.put(q);}
function heartsStep(r,dt){if(!r.hearts)return;const m=r.m,al=r.hearts.filter(h=>h.st!=='dead');r.ht-=dt;if(!al.length){r.hearts=null;Q.toast('ทุบหัวใจครบแล้ว นางเสียจังหวะ');m.busy=0;m.stun=Math.max(m.stun||0,2.2);return;}if(r.ht<=0){const k=by(r.w,[.025,.03,.035])*al.length;m.hp=Math.min(m.max,m.hp+m.max*k);Q.pop(m.x,m.y+m.top,m.z,'ฟื้นพลัง '+Math.round(k*100)+'%','al');al.forEach(h=>{h.st='dead';h.t=0;});Q.setTgt(m);r.hearts=null;}}
/* ---------- the shell: nothing gets through from the front ---------- */
const inFront=m=>Math.abs(angD(dirTo(m,P),m.yaw))<1.25;
function endGuard(r){if(r.guard){drop(r.w,r.guard.D);r.guard=null;}}
function guardStep(m,w,r,dt){const g=r.guard;g.t-=dt;g.b-=dt;const f=foe(r),tr=by(w,[.40,.50,.60])*(f===P?1:2.4);m.yaw+=clamp(angD(dirTo(m,f),m.yaw),-tr*dt,tr*dt);m.mv=0;const p=at(m,m.yaw,0);g.D.position.set(p.x,m.y,p.z);g.D.rotation.y=m.yaw;g.D.material.opacity=.5+.14*Math.sin(r.t*5);
 if(g.b<=0&&g.t>1.2){g.b=by(w,[2.3,2.0,1.7]);begin(r,'พ่นฟอง');Q.mark(m,circ(P.x,P.z,2.0),0,fair(by(w,[1.3,1.15,1.05]),2.0),11);}
 if(g.n<=0){endGuard(r);m.busy=0;m.stun=3;m.brk=Math.max(1,m.brk-20);Q.pop(m.x,m.y+m.top,m.z,'เกราะแตก!','ul');Q.snd.play('big');Q.bossCast('เกราะแตก ตีแรงขึ้น 50%');return;}
 if(g.t<=0){endGuard(r);m.busy=.3;m.hp=Math.min(m.max,m.hp+m.max*.015);}}
/* ---------- the cold: stand still too long and freeze ---------- */
function chillStep(w,r,dt){const c=r.chill;if(!c)return;c.t-=dt;const warm=w.a8&&w.a8.braziers&&w.a8.braziers.some(b=>b.lit&&dist(P,b)<3.8),mv=P.sp>.8||P.dash>0||warm;c.v=clamp(c.v+(mv?-dt/.55:dt/by(w,[2.3,2.0,1.7])),0,1);const u=c.M.material.uniforms;c.M.position.x=P.x;c.M.position.z=P.z;u.uP.value=c.v;u.uA.value=.35+.65*c.v;if(c.v>=1){c.v=0;P.lock=1.0;Q.pop(P.x,P.y+1.7,P.z,'แข็ง!','me');begin(r,'ยะเยือก');hurt(r,14,'ยะเยือก',1);for(let i=0;i<12;i++)Q.fx(P.x+(Math.random()-.5),P.y+Math.random()*1.4,P.z+(Math.random()-.5),0,.6,0,{k:'star',s:.14,l:.9,g:0,c:'#cdf3ff'});}if(c.t<=0||w.rend){drop(w,c.M);r.chill=null;}}
/* ---------- the coal ---------- */
function endCoal(r){const c=r.coal;if(!c)return;drop(r.w,c.O,c.F,c.M,c.N);unpoint(r,c.pt);r.coal=null;}
function coalStep(m,w,r,dt){const c=r.coal;if(!c)return;c.t-=dt;const y=w.h(c.x,c.z);if(!c.has){if(dist(P,c)<1.35&&G.hp>0){c.has=1;c.hp=G.hp;drop(w,c.M);unpoint(r,c.pt);c.pt=point(r,c.b.x,c.b.z,'here',{r:2.0});Q.snd.play('coin');Q.toast('ถือถ่านแล้ว วิ่งไปเตาที่ลูกศรชี้');}}
 else{c.x=P.x;c.z=P.z;c.O.position.set(P.x,P.y+1.9,P.z);if(G.hp<c.hp-8){c.has=0;unpoint(r,c.pt);c.O.position.set(c.x,y,c.z);c.M=MKm(w,circ(c.x,c.z,1.3,0,HERE),{p:.5});c.pt=point(r,c.x,c.z,'coal',{r:1.0});Q.toast('โดนแล้วถ่านหลุดมือ เก็บใหม่');}else{c.hp=Math.max(c.hp,G.hp);
   if(dist(P,c.b)<2.4){const b=c.b;b.lit=1;b.f.forEach(o=>o&&(o.visible=true));if(b.g)b.g.visible=true;endCoal(r);Q.snd.play('win');const d=chip(m,m.max*by(w,[.05,.045,.04]));_pop(m.x,m.y+m.top,m.z,'ละลาย '+Math.round(d).toLocaleString(),'ul');m.busy=0;m.stun=Math.max(m.stun||0,by(w,[3,2.6,2.2]));Q.MK.forEach(k=>{if(k.m===m&&!k.hit){k.t=99;k.hit=1;}});r.ghost=0;Q.toast('จุดเตาติดแล้ว ยืนข้างเตาจะไม่แข็ง');for(let i=0;i<24;i++)Q.fx(b.x,b.y+1.3,b.z,(Math.random()-.5)*4,1+Math.random()*4,(Math.random()-.5)*4,{k:'star',s:.16,l:.9,g:-3,c:'#ffc46b'});return;}}}
 if(c.F){c.F.position.set(c.O.position.x,c.O.position.y+.28,c.O.position.z);}c.O.children[0].rotation.y+=dt*2;if(c.t<=0){endCoal(r);Q.toast('ถ่านดับเสียก่อน');}}

/* ---------- great moves ---------- */
/* symbols for the pearls: a shape and a colour each, so either one is enough to read it */
const SYM=[['ดาว','#ffd24a'],['จันทร์','#b79bff'],['หอย','#54e0c8']];
const symPath=(c,i,s)=>{c.beginPath();if(i===0){for(let k=0;k<10;k++){const a=k*PI/5-PI/2,r=k%2?s*.42:s;c[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r);}c.closePath();}else if(i===1){c.arc(0,0,s*.95,.55,TAU-.55);c.arc(s*.50,0,s*.72,TAU-.95,.95,true);c.closePath();}else{c.moveTo(0,s*.85);for(let k=0;k<=6;k++){const a=PI+k*PI/6;c.lineTo(Math.cos(a)*s,Math.sin(a)*s*.95-(k%2?0:s*.06)+s*.15);}c.closePath();}};
const symT=SYM.map((q,i)=>{const t=Q.cnv(256,256,c=>{c.translate(128,128);symPath(c,i,88);c.lineJoin='round';c.lineWidth=26;c.strokeStyle='#1a1230';c.stroke();c.fillStyle=q[1];c.fill();c.lineWidth=8;c.strokeStyle='#fff';c.stroke();if(i===2){c.lineWidth=7;for(let k=-2;k<3;k++){c.beginPath();c.moveTo(0,70);c.lineTo(k*34,-46+Math.abs(k)*12);c.stroke();}}});t.__keep=1;return t;});Q.R2SYM={SYM,path:symPath};
const decalG=new T3.PlaneGeometry(1,1);decalG.rotateX(-PI/2);decalG.__keep=1;
const decal=(w,t,x,z,s,ry)=>{const m=new T3.Mesh(decalG,new T3.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false}));m.position.set(x,Math.max(w.h(x,z),w.a8&&w.a8.lv||0)+.12,z);m.scale.set(s,1,s);m.rotation.y=ry||0;m.renderOrder=7;return w.add(m);};
const numT={};const num=n=>numT[n]||(numT[n]=(()=>{const t=Q.cnv(256,256,c=>{c.translate(128,128);c.beginPath();c.arc(0,0,100,0,TAU);c.fillStyle='rgba(8,34,60,.82)';c.fill();c.lineWidth=12;c.strokeStyle='#9fe9ff';c.stroke();c.fillStyle='#fff';c.font='700 150px "IBM Plex Sans Thai",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,0,10);});t.__keep=1;return t;})());
const ULT2={
 /* the queen of the wind leaves the ground; three lamps call her back down */
 skybreak(m,w,r){const T0=by(w,[30,27,25]),v=by(w,[1.1,1.5,1.9]),hold=2.0,lamps=w.a8.lamps,q=A8.lamps.map((p,i)=>({x:p.x,z:p.z,r:2.3,v:0,L:lamps[i],M:MKm(w,circ(p.x,p.z,2.3,0,HERE),{p:0}),b:pillar(w,p.x,p.z,2.3,HERE,4)}));let wa=Math.random()*TAU,wt=5,gt=2.6,al=0;lamps.forEach(l=>l.ball.material.color.copy(lin('#3d5563')));m.shield=1;m.busy=T0+9;m.x*=.3;m.z*=.3;const pt=point(r,0,0,'here',{r:1.6});clearSoft(r);
  const nx=()=>{let o=q.filter(l=>l.v<hold);if(!o.length)return null;/* a friend already stands in that one: show the player another */const f=o.filter(l=>!l.fr);if(f.length)o=f;const D=l=>dist(P,l)-(l.v>.05?3:0);return o.sort((a,b)=>D(a)-D(b))[0];};
  return{t:T0,name:'โคมลมสามดวง',tip:()=>`ติดแล้ว ${q.filter(l=>l.v>=hold).length}/3`,lamps:q,hold,end(){q.forEach(l=>drop(w,l.M,l.b));unpoint(r,pt);r.push=null;r.wind=null;m.shield=0;m.up=0;},step(dt){al=Math.min(1,al+dt*1.4);m.up=5.2*sst(0,1,al);m.shield=1;m.yaw+=dt*.8;wt-=dt;if(wt<=0){wt=5;wa+=(Math.random()<.5?1:-1)*(1.2+Math.random());}r.push={x:Math.sin(wa)*v,z:Math.cos(wa)*v};r.wind={a:wa,k:1};
    for(const l of q){const on=l.v<hold&&(dist(P,l)<l.r||l.co);if(l.v<hold){l.v=clamp(l.v+(on?dt:-dt*by(w,[0,.10,.18])),0,hold);const h=r.pals.find(p=>p.role==='dps'&&!(p.down>0)&&dist(p,l)<l.r);l.fr=!!h&&!on;if(h&&!on)l.v=Math.min(hold,l.v+dt*(h.net?1.25:.45));if(l.v>=hold){l.L.ball.material.color.copy(lin('#ffe9a0'));Q.snd.play('win');drop(w,l.b);l.M.material.uniforms.uC.value.copy(lin('#8dffce'));for(let i=0;i<18;i++)Q.fx(l.L.px,l.L.y+3.3,l.L.pz,(Math.random()-.5)*4,(Math.random()-.5)*4,(Math.random()-.5)*4,{k:'star',s:.18,l:.9,g:0,c:'#ffe9a0'});}}l.M.material.uniforms.uP.value=l.v/hold;}
    const n=nx();if(!n){this.end();lamps.forEach(l=>later(r,8,()=>l.ball.material.color.copy(lin('#3d5563'))));m.brk=0;Q.boom(circ(m.x,m.z,6),'#bff0ff');Q.broke(m);return true;}pt.x=n.x;pt.z=n.z;
    gt-=dt;if(gt<=0&&this.t>1.6){gt=by(w,[4.2,3.5,3.0]);begin(r,'ลมเฉือน');const l=40,x=P.x-Math.sin(wa)*l/2,z=P.z-Math.cos(wa)*l/2;Q.mark(m,line(x,z,wa,2.6,l),0,fair(by(w,[1.5,1.35,1.2]),1.6),12);}
    if(this.t<=0){this.end();begin(r,this.name);hurt(r,cap(w,60,150),this.name);cam.shake=.3;Q.boom(circ(0,0,16),'#bff0ff');m.hp=Math.min(m.max,m.hp+m.max*.04);m.busy=1.2;return true;}}};},
 /* pearls: stand in the ring that carries your own sign */
 tidalcourt(m,w,r){const N=by(w,[3,3,4]),R=1.75;let n=0,ok=0,wt=0,T0=0,my=0,rg=[],sw=0,pt=null;m.busy=99;m.x*=.25;m.z*=.25;r.tide=.30;clearSoft(r);const pal=[0,1,2],me=new T3.Sprite(new T3.SpriteMaterial({map:symT[0],depthTest:false,transparent:true}));me.scale.set(.95,.95,1);me.renderOrder=20;w.add(me);
  const take=k=>{my=k;me.material.map=symT[k];r.sym=k;const c=rg.find(q=>q.k===k);if(pt)unpoint(r,pt);pt=point(r,c.x,c.z,'safe',{r:R,hide:w.rmd>0});return c;};
  const round=()=>{n++;const o=pal.slice().sort(()=>Math.random()-.5);/* in front of the player, all three in view on a tall screen */let a0=dirTo(P,m);if(dist(P,m)<3)a0=dirTo(P,{x:0,z:0});const mk=d=>[-.72,0,.72].map((s,i)=>{const p=at(P,a0+s,d+(i===1?1.1:0));return{x:p.x,z:p.z,k:o[i]};});let L0=mk(5.4);const bad=()=>L0.some(q=>hyp(q.x,q.z)>18.4||w.solids.some(s=>hyp(s[0]-q.x,s[1]-q.z)<s[2]+.6));for(let k=0;k<12&&bad();k++){a0+=.55;L0=mk(5.4);}
   rg=L0.map(q=>({...q,M:MKm(w,circ(q.x,q.z,R,0,SYM[q.k][1])),D:decal(w,symT[q.k],q.x,q.z,2.3,cam.yaw)}));const c=take(pick(pal));T0=wt=fair(by(w,[3.3,2.9,2.6]),dist(P,c)-R);sw=w.rmd===2&&n>1?1:0;begin(r,'มุกหาคู่');const q=circ(0,0,25);q.safe=[{x:c.x,z:c.z,r:R}];r.pq=q;Q.mark(m,q,0,wt,cap(w,26,110));r.pm=Q.MK[Q.MK.length-1];Q.snd.play('boss');};
  const wipe=()=>{rg.forEach(q=>drop(w,q.M,q.D));rg=[];if(pt)unpoint(r,pt);pt=null;};round();
  return{t:99,name:'มุกหาคู่',tip:()=>`เข้าวงลาย${SYM[my][0]} ${n}/${N}`,end(){wipe();drop(w,me);r.sym=null;r.tide=r.ph>1?.30:-.3;},step(dt){this.t=wt;wt-=dt;me.position.set(P.x,P.y+2.35+.06*Math.sin(r.t*5),P.z);
    /* legend: the sign changes once while the wave is on its way */if(sw&&wt<T0*.62){sw=0;const o=pal.filter(k=>k!==my),c=take(pick(o));r.pq.safe[0].x=c.x;r.pq.safe[0].z=c.z;const nd=need(dist(P,c)-R);if(wt<nd){const k=r.pm;k.wind+=nd-wt;wt=nd;}Q.pop(P.x,P.y+2.2,P.z,'ลายเปลี่ยน!','ul');Q.snd.play('coin');}
    if(wt<=0){const c=rg.find(q=>q.k===my);if(c&&dist(P,c)<R+.05)ok++;wipe();if(n>=N){this.end();m.busy=.5;if(ok>=N-(w.rmd===0?1:0)){m.brk=0;Q.broke(m);}else m.hp=Math.min(m.max,m.hp+m.max*.025);return true;}round();}}};},
 /* six slices of snow: remember the order, then walk it */
 stillwater(m,w,r){const N=by(w,[3,4,5]),R=20,show=by(w,[.85,.75,.65]),T0=by(w,[2.6,2.3,2.05]),sq=[];m.busy=99;m.x=0;m.z=0;clearSoft(r);let c0=Math.round((dirTo({x:0,z:0},P)+PI)/TAU*6);const ang=i=>(i%6)/6*TAU-PI;for(let i=0;i<N;i++){const s=i?(w.rmd===2?pick([1,-1]):pick([1,-1,1,-1,2])):pick([0,1,-1]);c0=(c0+s+12)%6;sq.push(c0);}
  let st=0,k=-1,wt=.7,V0=[],pt=null;const mid=i=>at({x:0,z:0},ang(i),6.2);r.order={n:N,at:0};
  const off=()=>{V0.forEach(o=>drop(w,o));V0=[];if(pt)unpoint(r,pt);pt=null;};
  return{t:99,name:'ลำดับหิมะ',tip:()=>st?`เดินไปช่อง ${Math.max(1,Math.min(N,k+1))}`:`จำไว้ ${Math.max(1,k+1)}/${N}`,seq:sq,end(){off();r.order=null;},step(dt){this.t=st?wt:N;m.mv=0;m.x*=.8;m.z*=.8;wt-=dt;if(!st){if(wt<=0){k++;if(k<N){const p=mid(sq[k]);V0.push(MKm(w,cone(0,0,ang(sq[k]),13,PI/6-.03,SAFE),{a:.8}),decal(w,num(k+1),p.x,p.z,2.6,cam.yaw));Q.snd.play('coin');wt=show;r.order.at=k+1;}else{off();st=1;k=-1;wt=.45;r.order.go=1;}}return;}
    if(wt<=0){k++;off();if(k>=N){this.end();m.busy=.5;m.brk=0;Q.broke(m);return true;}begin(r,'ลำดับหิมะ');r.order.at=k;const p=mid(sq[k]);pt=point(r,p.x,p.z,'safe',{r:1.9,hide:w.rmd>0});/* red on every other slice; the walk to the next one always fits in it */const a=dirTo({x:0,z:0},P),d=Math.max(0,Math.abs(angD(ang(sq[k]),a))-PI/6)*Math.min(8,Math.max(4,hyp(P.x,P.z)))+.5,wn=fair(by(w,[1.9,1.7,1.55]),d),wait=Math.max(0,T0-wn);for(let i=0;i<6;i++)if(i!==sq[k])Q.mark(m,cone(0,0,ang(i),R,PI/6),wait,wn,cap(w,20));wt=wait+wn+.08;if(w.rmd===0)V0.push(MKm(w,cone(0,0,ang(sq[k]),13,PI/6-.03,SAFE),{a:.8}));}}};}
};
const clearSoft=r=>{r.hz.forEach(h=>h.life=Math.min(h.life,h.t+.4));if(r.chill)r.chill.t=0;if(r.coal)endCoal(r);if(r.hearts){r.hearts.forEach(h=>{if(h.st!=='dead'){h.st='dead';h.t=0;}});r.hearts=null;Q.setTgt(r.m);}};
/* ---------- who does what in which phase ---------- */
const BOSS={
 skybreak:{name:['ลมทะเล','ลมขวาง','ตาพายุ'],ph:[['wing','dive','wing','dive'],['wall','twins','wing','dive','feather'],['dive','feather','twins','wall','feather','wing']],gap:[1.15,.95,.62],keep:4.2,ult:'skybreak'},
 tidalcourt:{name:['น้ำลง','น้ำขึ้น','กระแสวน'],ph:[['crown','guard','crown'],['flood','hearts','crown','guard'],['whirl','rhythm','flood','hearts','rhythm','crown']],phL:[['crown','rhythm','guard','crown'],['flood','rhythm','hearts','crown','whirl','guard'],['whirl','rhythm','flood','crown','hearts','rhythm']],gap:[1.1,.95,.65],keep:2.6,ult:'tidalcourt'},
 stillwater:{name:['หิมะแรก','น้ำแข็งดำ','ม่านขาว'],ph:[['antler','trail','antler'],['coal','chill','antler','trail'],['eyes','coal','trail','chill','antler']],gap:[1.15,.95,.65],keep:2.8,ult:'stillwater'}};
Q.R2B=BOSS;Q.R2V=MV;Q.R2U=ULT2;
const CL={Slam:['Crash','Slam','Bash'],Dive:['Dive','Rush'],Crest:['Crest','Wave'],Cross:['Cross','Wind'],Fan:['Fan','Cross'],Shell:['Shell','Guard','Conch'],Tide:['Tide','Wave'],Pearl:['Pearl'],Whirl:['Whirl','Tide'],Claw:['Claw'],Blizzard:['Bliz'],Howl:['Howl','Roar','Bliz']};
const play=(m,k)=>{const n=m.m.clipNames||[],w=CL[k]||[];const c=w.map(q=>n.find(x=>x.includes(q))).find(Boolean)||n.filter(x=>!/Idle|Stride/.test(x))[r9++%Math.max(1,n.length-2)];if(c&&m.m.play)m.m.play(c,1.1);};let r9=0;
const step0=Q.raidStep,SOFT={guard:1,hearts:1,coal:1,chill:1};
Q.raidStep=(m,dt,w)=>{const r=run(w);if(!r||!r.B)return step0?step0(m,dt,w):false;if(!w.raidOn||w.rend)return true;const B=r.B,f=m.hp/m.max;
 if(w.U){const u=w.U;u.t-=dt;m.hot=9;m.ug=1;const tip=`${u.name} · ${u.tip()}${u.t<90?' · '+Math.max(0,Math.ceil(u.t)):''}`;if(tip!==w.utip){w.utip=tip;Q.bossCast(tip,1);}m.mv=0;m.wind=Math.min(1,m.wind+dt);if(u.step(dt)){w.U=null;w.utip='';m.ug=0;m.cd=Math.max(m.cd,.6);nextPhase(m,w,r);}return true;}
 /* the great move at the end of each phase */const gate=[.70,.36,w.rmd?.12:-1];if(r.g<3&&f<gate[r.g]&&!r.guard&&!m.rush){r.g++;Q.MK.forEach(k=>{if(k.m===m&&!k.hit){k.t=99;k.hit=1;}});r.end.forEach(e=>e());r.end=[];r.L.length=0;r.ghost=0;r.pull=null;m.gd=0;r.co=null;const u=ULT2[B.ult](m,w,r);w.U=u;Q.toast(u.name+' · '+u.tip());Q.snd.play('boss');play(m,'Howl');return true;}
 /* the guard every great boss raises twice: js/play.js keeps the rules, here it is only asked for */{const g=Q.gate(m);if(g!=null&&!(m.gd>0)&&!r.guard&&m.hp<=g*m.max+1)Q.guard(m);}
 if(m.rush){const q=m.rush;q.t+=dt;const v=q.l/q.d*dt,nx=m.x+Math.sin(q.a)*v,nz=m.z+Math.cos(q.a)*v;m.yaw=q.a;if(hyp(nx,nz)<19&&w.walk(nx,nz)){m.x=nx;m.z=nz;}if(q.t>q.d)m.rush=null;return true;}
 if(r.guard){guardStep(m,w,r,dt);if(!r.guard)m.cd=.7;return true;}
 if(m.busy>0){m.busy-=dt;m.wind=Math.min(1,m.wind+dt*1.4);m.mv=0;if(m.busy<=0){m.wind=0;m.cd=B.gap[r.ph-1]*by(w,[1.05,.85,.5]);r.end.forEach(e=>e());r.end=[];/* only steps taken with the thumb or the roll button count, not wind, pull or a walk to the target */m.co=r.co==null?null:r.hand-r.co>.8?G.own-1:G.own;r.co=null;Q.readMove(m);}return true;}
 const t=foe(r),a=dirTo(m,t),d=dist(m,t);m.yaw+=angD(a,m.yaw)*Math.min(1,dt*3.4);if(d>B.keep+m.m.r){const v=m.D.sp*1.05*dt,nx=m.x+Math.sin(m.yaw)*v,nz=m.z+Math.cos(m.yaw)*v;if(w.walk(nx,nz)){m.x=nx;m.z=nz;}w.push(m,m.m.r*.5);m.mv=1;}else m.mv=0;m.cd-=dt;
 if(m.cd<=0){const L0=(w.rmd===2&&B.phL||B.ph)[r.ph-1];let k=L0[m.pi++%L0.length];/* while the guard is up only moves that can be read clean */for(let i=0;i<L0.length&&(k===r.last[0]&&L0.length>2||m.gd>0&&SOFT[k]);i++)k=L0[m.pi++%L0.length];r.last=[k];const q=MV[k](m,w,r),n=q[0].split(' · ')[0];begin(r,n);m.busy=q[1];m.wind=0;r.co=SOFT[k]?null:r.hand;m.chit=0;m.cdg=0;play(m,q[2]);Q.bossCast(m.gd>0?n+' · หลบอีก '+m.gd+' ท่า':q[0],m.gd>0);}
 return true;};
function nextPhase(m,w,r){if(r.ph<3){r.ph=Math.min(3,r.g+1);if(r.g>2)return;m.pi=0;const n=r.B.name[r.ph-1];Q.toast(`ช่วงที่ ${r.ph} · ${n}${r.ph===3?' · ท่าจะต่อกันถี่ขึ้น':' · มีท่าใหม่แล้ว'}`);Q.snd.play('boss');if(w.id==='tidalcourt')r.tide=.30;if(w.id==='stillwater'&&r.ph===3)r.fog=1;}}
/* ---------- the three older bosses: every mark leaves time to see it, turn and run out ----------
   Looked at when a mark appears: if the player stands in it, the way out is measured, and the blow waits for as long as that walk takes. */
const inMark=(q,x,z)=>{const a=P.x,b=P.z;P.x=x;P.z=z;const v=Q.hitIn(q);P.x=a;P.z=b;return v;};
const wayOut=(w,L)=>{if(!L.some(k=>Q.hitIn(k.q)))return 0;for(let q=.4;q<10;q+=.4)for(let i=0;i<16;i++){const a=i*TAU/16,x=P.x+Math.sin(a)*q,z=P.z+Math.cos(a)*q;if(hyp(x,z)<20&&w.walk(x,z)&&!L.some(k=>inMark(k.q,x,z)))return q;}return 0;};
function fairMarks(r,w,m){if(r.B||w.U||!Q.R2FAIR)return;const nw=Q.MK.filter(k=>k.m===m&&!k.f9&&k.t>=0&&!k.q.safe);if(!nw.length)return;nw.forEach(k=>k.f9=1);const on=Q.MK.filter(k=>k.m===m&&!k.hit&&k.t>=0&&!k.q.safe),d=wayOut(w,on);if(!d)return;const ex=clamp(need(d+.25)+root()-Math.min(...nw.map(k=>k.wind-k.t)),0,2.4-r.ex);if(ex<=.01)return;r.ex+=ex;nw.forEach(k=>k.wind+=ex);Q.MK.forEach(k=>{if(k.m===m&&k.t<0)k.t-=ex;});if(m.busy>0)m.busy+=ex;}
Q.R2FAIR=1;
/* ---------- Crucible on Legend has patterns of its own ---------- */
const PT=Q.PT,PALE='#fff0b8',ROSE='#ffb0e0',pool=(r,x,z)=>{const o=r.hz.filter(h=>h.lava);if(o.length>=5)o[0].life=Math.min(o[0].life,o[0].t+.4);hazard(r,{x,z,r:3.0,wait:.05,life:10,dmg:9,name:'บ่อลาวา',c:'#ffd27a',lava:1});};
Object.assign(PT,{
 slam2:(m,s)=>{const r=run(Q.w),x=P.x,z=P.z,t=fair(1.25*s,4.2);m.m.play&&m.m.play('Ground Slam',1.1);Q.mark(m,circ(x,z,4.2,0,PALE),0,t,16,()=>pool(r,x,z));return['ทุบพื้น · ทิ้งบ่อลาวา',t+.35];},
 tail2:(m,s)=>{m.m.play&&m.m.play('Tail Lash',1.1);const d=dist(m,P),t=fair(1.1*s,5.8-d),t2=fair(1.05*s,clamp(d-4.6,1.8,3));Q.mark(m,circ(m.x,m.z,5.8,0,PALE),0,t,13);Q.mark(m,circ(m.x,m.z,12.5,5.8,ROSE),t,t2,13);return['หางฟาด · ออกแล้วเข้า',t+t2+.3];},
 run2:(m,s)=>{const r=run(Q.w),n=9,g=.40,t=fair(1.1*s,2.15);m.m.play&&m.m.play('Ember Spit',1);for(let i=0;i<n;i++)later(r,i*g,()=>{if(m.st!=='dead'&&!Q.w.U)Q.mark(m,circ(P.x,P.z,2.0,0,PALE),0,fair(1.1*s,2.15),12);});return['ลูกไฟไล่หลัง · อย่าหยุดเดิน',n*g+t*.5];},
 cross3:(m,s)=>{const a=T.toP(m);m.m.play&&m.m.play('Ground Slam',1);const t=fair(1.25*s,3.0),t2=fair(1.1*s,2.6);[0,1,2].forEach(i=>[0,PI/2].forEach(d=>Q.mark(m,{k:1,x:0,z:0,ry:a+d+i*PI/4,w:3.4,l:46,c:i%2?ROSE:PALE},i?t+(i-1)*t2:0,i?t2:t,16)));return['กากบาทเพลิงสามจังหวะ',t+2*t2+.3];},
 charge2:(m,s)=>{const r=run(Q.w),t=fair(1.05*s,2.0);const go=i=>{if(m.st==='dead'||Q.w.U)return;const a=T.toP(m),x=m.x,z=m.z;Q.mark(m,line(x,z,a,3.2,16,PALE),0,t,16,()=>{T.dashTo(m,a,13);if(i)[4,9].forEach(d=>pool(r,x+Math.sin(a)*d,z+Math.cos(a)*d));});};go(0);later(r,t+.55,()=>go(1));m.m.play&&m.m.play('Fiend Charge',1);return['พุ่งเพลิงสองจังหวะ',2*t+1.0];}});
{const base=Q.SETS.fiend,leg=['tail2','slam2','run2','cross3','charge2'];Object.defineProperty(Q.SETS,'fiend',{configurable:true,enumerable:true,get:()=>{const w=Q.w;return w&&w.raid&&w.id==='crucible'&&w.rmd===2?leg:base;}});}
/* what an older boss is doing now, taken from the line under its name */
const cast0=Q.bossCast;Q.bossCast=(t,h)=>{const r=run(Q.w),n=String(t).split(' · ')[0];if(r&&!r.B&&!/^การ์ดของบอส|เสียหลัก|พายุผ่านไป|เตาดับลง/.test(n))r.txt=n;return cast0(t,h);};

/* ---------- damage seen through the numbers on the screen: the shell, the friends' share, who did how much ---------- */
const _pop=Q.pop;Q.pop=(x,y,z,t,c)=>{const w=Q.w,r=run(w),m=r&&r.m;if(m&&w.raidOn&&x===m.x&&z===m.z&&/^[\d,.\s]+$/.test(t)){const d=+String(t).replace(/[^\d]/g,''),al=c==='al';
  if(r.guard){if(inFront(m)){m.hp=Math.min(m.max,m.hp+d);return _pop(x,y,z,'ป้องกัน','al');}if(!al)r.guard.n--;}
  if(al)r.st.fr+=d;else r.st.me+=d;}
 return _pop(x,y,z,t,c);};

/* ---------- friends: Lukas draws the boss, Heejin does damage, the partner heals ---------- */
const ROLE=Q.R2R={lukas:{n:'ลูคัส',role:'tank',t:'ดึงบอส',d:'ตะโกนเรียกบอสเป็นช่วง ๆ ท่าที่เล็งตัวจะไปลงที่เขาแทน',c:'#ff9a4a'},heejin:{n:'อีจิน',role:'dps',t:'ทำดาเมจ',d:'ยิงสายฟ้าใส่บอส ทุบผลึกกับหัวใจให้ก่อน และช่วยจุดโคม',c:'#c9a6ff'}};
/* who comes along: SV.rp, one or both. SV.pal of js/pals.js stays the first of them, and what is said to a friend in the pub counts here too */
const met=k=>!!(SV.free||SV.flags&&SV.flags['pal_'+k]);Q.palMet=met;
Q.palList=()=>{if((SV.pal||null)!==(SV.rk||null)||!SV.rp){SV.rk=SV.pal||null;SV.rp=SV.pal?[SV.pal]:[];}return SV.rp.filter(k=>ROLE[k]&&met(k)&&!Q.inTeam(k));};
Q.palPick=k=>{const L=Q.palList().slice(),i=L.indexOf(k);if(i<0)L.push(k);else L.splice(i,1);SV.rp=L;SV.pal=SV.rk=L[0]||null;Q.save();};
/* a friend's body, made by js/pals.js, with the few things a fight asks for */
const PB={},EL={lukas:'ember',heejin:'thorn'},pf=V(),pt9=V();
if(!Q.palBody&&Q.palMake)Q.palBody=(id,go)=>Q.palMake(id).then(a=>{if(!a)return go(null);let o=PB[id];if(!o){const c=a.C,q=[];o=PB[id]={id,root:a.root,q,rel:n=>c.casts[n]&&c.casts[n].rel||.3,act(){c.stand(null);c.face('happy');setTimeout(()=>c.face(null),1400);},
  cast(n,t,hit,big){c.stand(null);const k=c.casts[n]?n:'pearl';c.cast(k,o.f=!o.f);q.push({t:-o.rel(k),m:t,hit,big});},
  update(dt,sp,down){if(down!==o.dn){o.dn=down;c.stand(down?'think':null);c.face(down?'doubt':null);}c.update(dt,sp);for(let i=q.length-1;i>=0;i--){const e=q[i],el=EL[id],m=e.m;e.t+=dt;if(e.t<0)continue;if(!e.go){e.go=1;pf.copy(c.hand('R'));pf.y-=1.25;pt9.set(m.x,m.y+(m.D.fly||0)+(m.up||0),m.z);if(el==='thorn')Q.armFx.slash('thorn',pf,pt9,0,true);else Q.armFx.orb(el,pf,pt9,true);e.l=el==='thorn'?.06:clamp(pf.distanceTo(pt9)/22,.2,.44);}if(e.t>=e.l){q.splice(i,1);if(m.st!=='dead'){e.hit();if(e.big)Q.armFx.splash(el,pt9.set(m.x,m.y,m.z).clone(),1.4);}}}}};}o.q.length=0;go(o);});
function addPals(r){const w=r.w;if(!Q.palBody)return;Q.palList().forEach((id,i)=>Q.palBody(id,a=>{if(Q.w!==w||!a)return;const s=i?-1:1,x=P.x+s*2,z=P.z+1.2,p={id,a,role:ROLE[id].role,x,z,y:w.h(x,z),yaw:P.yaw,v:0,cd:1+i*.4,sp:4,big:6,down:0,lock:0,tc:by(w,[9,10,11]),th:0,side:s,gx:x,gz:z};a.root.visible=true;S.add(a.root);p.bl=K.blob(w,x,p.y,z,.34);r.pals.push(p);}));}
function palStep(r,p,dt){if(p.net)return Q.coPal(r,p,dt);/* js/coop.js */const w=r.w,m=r.m,a=p.a,on=w.raidOn&&!w.rend&&m.st!=='dead';p.cd-=dt;p.big-=dt;p.lock-=dt;p.th-=dt;if(p.down>0){p.down-=dt;if(p.down<=0)Q.fx(p.x,p.y+1,p.z,0,1,0,{k:'star',s:.2,l:.8,g:0,c:'#8dffce'});}
 const tk=p.role==='tank';if(on&&tk&&!(p.down>0)&&!(Q.isWarden&&Q.isWarden())/* the boss looks at the Guardian already */){p.tc-=dt;if(p.tc<=0&&!w.U){p.tc=by(w,[15,17,19]);r.taunt=by(w,[6.5,6,5.5]);p.ring=MKm(w,circ(p.x,p.z,1.3,.72,'#ffb04a'),{p:1});_pop(p.x,p.y+2.1,p.z,'มาทางนี้!','ul');Q.snd.play('boss');a.act&&a.act('call');}}
 if(p.ring){p.ring.position.x=p.x;p.ring.position.z=p.z;if(r.taunt<=0){drop(w,p.ring);p.ring=null;}}
 if(p.th<=0){p.th=.22;const lamps=w.U&&w.U.lamps;let g=null;
  /* out of the marks first */const act=Q.MK.filter(k=>!k.hit&&k.t>-.2&&k.wind-k.t<1.3&&inMark(k.q,p.x,p.z));if(act.length){if(p.luck==null)p.luck=Math.random()<.78;if(p.luck){const sf=act.find(k=>k.q.safe);if(sf){const s=sf.q.safe.slice().sort((u,v)=>dist(p,u)-dist(p,v))[0];g={x:s.x+.5*p.side,z:s.z+.5};}else for(let q=1.5;q<9&&!g;q+=1.5)for(let i=0;i<10;i++){const b=i*.628+p.side,x=p.x+Math.sin(b)*q,z=p.z+Math.cos(b)*q;if(hyp(x,z)<18.5&&!act.some(k=>inMark(k.q,x,z))){g={x,z};break;}}}}else p.luck=null;
  if(!g&&lamps&&!tk){const o=lamps.filter(l=>l.v<w.U.hold&&dist(P,l)>l.r+1).sort((u,v)=>dist(P,v)-dist(P,u))[0];if(o)g={x:o.x,z:o.z};}
  if(!g){if(tk&&on){const c=r.taunt>0?dirTo(m,P)+PI*.8:dirTo(m,P)+1.1*p.side;g=at(m,c,3.4+m.m.r);}else{const b=P.yaw+PI+p.side*.75;g=at(P,b,2.3);}}if(hyp(g.x,g.z)>18.6){const k=18.6/hyp(g.x,g.z);g.x*=k;g.z*=k;}p.gx=g.x;p.gz=g.z;p.far=dist(p,g)>.7;}
 let sp=0;const dx=p.gx-p.x,dz=p.gz-p.z,d=hyp(dx,dz);if(d>.4&&(p.far||d>1.2)&&!(p.down>0)&&!(p.lock>0)){sp=Math.min(6.2,d*2.6+.6);p.yaw+=angD(Math.atan2(dx,dz),p.yaw)*Math.min(1,dt*10);const nx=p.x+Math.sin(p.yaw)*sp*dt,nz=p.z+Math.cos(p.yaw)*sp*dt;if(w.walk(nx,nz)){p.x=nx;p.z=nz;}else if(w.walk(nx,p.z))p.x=nx;else if(w.walk(p.x,nz))p.z=nz;w.push(p,.28);}else p.far=false;
 /* blows go through the same door as everybody's: guard, shield and all */if(on&&!(p.down>0)&&p.cd<=0&&sp<.8&&!(p.lock>0)){let t=m;const o=Q.mobs.find(q=>q.still&&q.st!=='dead');if(o&&!tk)t=o;const rg=tk?5.5+t.m.r:12;if(!(t.shield>0)&&dist(p,t)<rg){p.yaw=dirTo(p,t);const S0=tk?['jab','trail','bonfire']:['spark','volt','storm'],big=p.big<=0,n=big?S0[p.n9=((p.n9||0)%2)+1]:S0[0];if(big)p.big=tk?8:7;p.cd=big?2.2:tk?1.0:.75;p.lock=a.rel?a.rel(n)+.2:.4;a.cast(n,t,()=>palHit(r,t,big?(tk?'bolt':'shell'):'pearl',p.id),big);}}
 for(const k of Q.MK)if(k.hit&&!k['p'+p.id]){k['p'+p.id]=1;if(k.t<k.wind+.1&&inMark(k.q,p.x,p.z)&&!(p.down>0)){p.down=tk?2.5:4;_pop(p.x,p.y+1.9,p.z,'เซ!','al');}}
 p.y+=(w.floor(p.x,p.z,p.y)-p.y)*Math.min(1,dt*14);p.v+=(sp-p.v)*Math.min(1,dt*8);if(sp<.1&&on&&!(p.lock>0))p.yaw+=angD(dirTo(p,m),p.yaw)*Math.min(1,dt*4);a.root.position.set(p.x,p.y,p.z);a.root.rotation.y=p.yaw;p.bl.position.set(p.x,p.y+.03,p.z);if(!window.__fast)a.update(dt,p.down>0?0:p.v<.3?0:p.v<3.4?1:2,p.down>0);}
function palHit(r,t,n,id){if(t.st==='dead'||r.w.rend)return;Q.hurtMob(t,n,false,{el:Q.kit(id).el});}
/* whatever of the boss stands between the eye and the player turns to glass, so nobody loses sight of the hero or of the rings on the ground */
function glass(r,dt){const m=r.m,q=m.m,g=q.G&&q.G.g,me=q.body.children[1];if(!g||!q.mat||!me)return;const b=g.boundingBox||(g.computeBoundingBox(),g.boundingBox),s=q.S*.42,cs=Math.cos(m.yaw),sn=Math.sin(m.yaw),ax=(b.max.x-b.min.x)*s,ay=Math.max(.4,(b.max.y-b.min.y)*s),az=(b.max.z-b.min.z)*s,cy=m.y+q.body.position.y+(b.max.y+b.min.y)*q.S/2,L=(x,y,z)=>{const u=x-m.x,v=z-m.z;return[(u*cs-v*sn)/ax,(y-cy)/ay,(u*sn+v*cs)/az];},E=L(C.position.x,C.position.y,C.position.z);let n=0;for(const h of[.3,1,1.6]){const e=L(P.x,P.y+h,P.z),x=e[0]-E[0],y=e[1]-E[1],z=e[2]-E[2],a=x*x+y*y+z*z,h2=E[0]*x+E[1]*y+E[2]*z,D=h2*h2-a*(E[0]*E[0]+E[1]*E[1]+E[2]*E[2]-1);if(D>0){const k=(-h2-Math.sqrt(D))/a;if(k>0&&k<.96)n++;}}
 r.gl=clamp((r.gl||0)+(n?dt*5:-dt*4),0,1);const on=r.gl>.01&&m.st!=='dead';q.mat.transparent=on;q.mat.opacity=on?1-.68*r.gl:1;me.renderOrder=on?8:0;if(on&&r.gl>.35)q.body.children[2].visible=false;}
/* a Guardian beside the leader: the boss is his */
function wardenStep(w,r,dt){r.kt=Math.max(0,(r.kt||0)-dt);if(!Q.isWarden||!Q.isWarden()||!w.raidOn||w.rend||w.U||G.hp<=0)return;/* he holds it from the first moment to the last (Paul, 27 Dec); the shout is only heard now and then */r.kt=1;if(Q.buddy)Q.buddy.tnt=Q.G.T+1;r.kc=(r.kc==null?1.2:r.kc)-dt;if(r.kc>0)return;r.kc=16;Q.guardCall(1);}
/* the partner's hands: a little health back when it is needed */
function healStep(r,dt){const w=r.w,B=Q.buddy;r.heal-=dt;if(r.heal>0||!w.raidOn||w.rend||G.hp<=0||G.hp>by(w,[62,55,48])||!B)return;r.heal=by(w,[15,18,22]);const v=by(w,[18,15,12]);G.hp=Math.min(100,G.hp+v);Q.bars();Q.pop(P.x,P.y+1.8,P.z,'+'+Math.round(v*Q.st().HP/100),'he');Q.snd.play('heal');r.healed=(r.healed||0)+1;if(!window.__fast&&Q.kit(B.a.id).heal){B.a.cast('spring');B.lock=.9;}for(let i=0;i<16;i++)Q.fx(P.x+(Math.random()-.5),P.y+Math.random()*.6,P.z+(Math.random()-.5),0,1+Math.random()*1.6,0,{k:'star',s:.13,l:1,g:0,c:'#8dffce'});}

/* the raid staffs of the three new arenas are the ones the field bosses carry; the first win in an arena always brings one home */
const arm0=Q.armDrop,ARMBY={skybreak:'galecrest',tidalcourt:'regent',stillwater:'frost'};if(arm0)Q.armDrop=(by9,md,lv)=>{const k=ARMBY[by9];if(!k)return arm0(by9,md,lv);const R=SV.raid[by9],n=R?R.win.reduce((a,b)=>a+b,0):0,ow=SV.r2&&SV.r2.got;if(n<=1||ow&&ow[by9]){if(ow)delete ow[by9];const e=Object.keys(Q.ARM).find(q=>Q.ARM[q].by===k);if(e&&SV.arm&&SV.arm[e])SV.arm[e].m=3;}return arm0(k,md,lv);};
/* no single blow takes a healthy player all the way down: from nine tenths of life or more, a breath is left */
const faint0=Q.raidFaint;Q.raidFaint=()=>{const w=Q.w,r=run(w);if(r&&!w.rend&&r.hp0>=90){r.hp0=0;G.hp=7;G.inv=1.1;G.wd=1;G.wt=G.T+14;if(G.auto0)Q.setAuto(true);Q.bars();_pop(P.x,P.y+2.2,P.z,'เกือบไม่รอด!','me');return true;}return faint0();};
/* ---------- every step of a raid ---------- */
const st1=Q.step;Q.step=dt=>{const w0=Q.w,r=run(w0),h0=G.hp;
 if(r&&Q.mode==='play'&&w0.raid&&!w0.rend){r.t+=dt;if(!r.m&&w0.bossM){r.m=w0.bossM;if(r.B&&r.m.m.r>2.3)r.m.m.r=2.3;addPals(r);}
  /* wind and water move the feet */const p=r.push||null,q=r.pull;if(G.hp>0&&P.dash<=0){let vx=0,vz=0;if(p){vx=p.x;vz=p.z;}if(q){const d=hyp(q.x-P.x,q.z-P.z)||1;if(d>1.2){vx+=(q.x-P.x)/d*q.v;vz+=(q.z-P.z)/d*q.v;}}if(vx||vz){const nx=P.x+vx*dt,nz=P.z+vz*dt;if(w0.walk(nx,nz)){P.x=nx;P.z=nz;}w0.push(P,.3);}}
  let fast=0;for(let i=r.lanes.length-1;i>=0;i--){const l=r.lanes[i];l.t-=dt;if(Q.hitIn(l.q))fast=1;l.M.material.uniforms.uA.value=Math.min(.5,l.t*.4);if(l.t<=0){drop(w0,l.M);r.lanes.splice(i,1);}}w0.def.run=fast?7.2:r.run0;}
 const x0=P.x,z0=P.z,by0=!!Q.steer()||P.dash>0;if(r)r.hp0=G.hp;st1(dt);const w=Q.w;if(!r||w!==w0||!r.m)return;if(by0){const q=hyp(P.x-x0,P.z-z0);if(q<3)r.hand+=q;}
 glass(r,dt);if(w.rend){if(!r.done){r.done=1;/* the blow that ended it counts too */{const lost=h0-G.hp-r.self;r.self=0;if(w.lost&&lost>.01)took(r,r.cast,lost);}clear(r);r.end.forEach(e=>e());r.end=[];r.ghost=0;}r.pals.forEach(p=>palStep(r,p,dt));tideStep(w,r,dt);return;}if(Q.mode!=='play')return;
 /* what hit and what was dodged */{/* an older boss puts its marks down before the new name is read */const nw=r.B?r.cast:w.U&&w.U!==r.u9?w.U.name:r.m.pi!==r.pi9&&r.txt||r.cast;for(const k of Q.MK)if(!k.nm)k.nm=nw;}{const lost=h0-G.hp-r.self;r.self=0;if(lost>.01){const k=Q.MK.find(q=>q.hit&&!q.cnt&&q.t<q.wind+.2);took(r,k?k.nm:r.cast,lost);}}
 /* older bosses: a new move, a new great move */if(!r.B){if(r.m.pi!==r.pi9){r.pi9=r.m.pi;r.ex=0;if(r.txt)begin(r,r.txt);}if(w.U&&w.U!==r.u9){r.u9=w.U;begin(r,w.U.name);/* a great move never asks anyone to walk through lava left from before */r.hz.forEach(h=>h.life=Math.min(h.life,h.t+.5));}fairMarks(r,w,r.m);}
 /* thrown off balance: whatever it was doing ends here */if(r.B){const s=r.m.stun>0;if(s&&!r.st9){r.L.length=0;r.end.forEach(e=>e());r.end=[];r.ghost=0;r.pull=null;if(w.id==='tidalcourt'&&!w.U)r.tide=r.ph>1?.30:-.3;}r.st9=s;}for(const k of Q.MK)if(k.hit)k.cnt=1;
 for(let i=0;i<r.L.length;i++)if(r.L[i][0]<=r.t){const f=r.L[i][1];r.L.splice(i--,1);f();}
 r.taunt=Math.max(0,r.taunt-dt);wardenStep(w,r,dt);hazards(r,dt);chillStep(w,r,dt);coalStep(r.m,w,r,dt);heartsStep(r,dt);r.pals.forEach(p=>palStep(r,p,dt));healStep(r,dt);tideStep(w,r,dt);r.self=0;
 /* the ghost in the snow: only the eyes show */if(r.ghost!=null&&r.m.m.root){const g=r.ghost&&r.m.st!=='dead';if(g){r.m.m.root.visible=false;r.m.bl.visible=false;}if(g&&r.glare>0){r.glare-=dt;const s=Math.cos(r.m.yaw),c=-Math.sin(r.m.yaw);for(const k of[-.34,.34])Q.fx(r.m.x+s*k+Math.sin(r.m.yaw)*1.1,r.m.y+1.7,r.m.z+c*k+Math.cos(r.m.yaw)*1.1,0,0,0,{k:'glow',s:.5,l:.12,g:0,c:'#ffd27a'});}}
 {const wide=w.U||r.wind||w.id==='tidalcourt'&&r.tide>.5,z=wide?(C.aspect<1?16:13.5):r.cam0;w.def.camFD+=(z-w.def.camFD)*Math.min(1,dt*2.5);}
 if(w.id==='stillwater'){const f=S.fog,k=Math.min(1,dt*.8);f.near+=((r.fog?9:26)-f.near)*k;f.far+=((r.fog?42:120)-f.far)*k;}
 if(r.wind&&Math.random()<.5*r.wind.k+.2){const x=P.x+(Math.random()-.5)*16,z=P.z+(Math.random()-.5)*16;Q.fx(x,w.h(x,z)+.2+Math.random()*2,z,Math.sin(r.wind.a)*13,0,Math.cos(r.wind.a)*13,{k:'mist',s:.45,l:.55,g:0,c:'#f2fdff',a:.45,grow:.2});}
 if(r.pull&&Math.random()<.6){const a=Math.random()*TAU,d=4+Math.random()*7;Q.fx(r.pull.x+Math.sin(a)*d,w.h(r.pull.x,r.pull.z)+.3,r.pull.z+Math.cos(a)*d,-Math.sin(a)*5+Math.cos(a)*5,.2,-Math.cos(a)*5-Math.sin(a)*5,{k:'bubble',s:.18,l:.8,g:0,c:'#c9faff'});}};
function tideStep(w,r,dt){const a=w.a8;if(!a||!a.tide)return;const t=r.tide==null?-.3:r.tide;a.lv+=clamp(t-a.lv,-dt*.8,dt*.55);a.tide.position.y=a.lv;for(const k of Q.MK)if(k.M)k.M.material.uniforms.uY.value=Math.max(0,a.lv+.03);}
/* old age: the last boss does not die, he falls asleep */
Q.on('raidwin',id=>{if(id==='stillwater')Q.toast('เฒ่าฮอร์ฟรอสต์หลับแล้ว ฤดูหนาวสุดท้ายผ่านไป');});
Q.raid2={run,foe,need,fair,ROLE,TUNE,hazard,later};
})();
