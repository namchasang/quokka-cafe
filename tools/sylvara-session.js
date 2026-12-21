import {createRaidCore} from '../game-src/brewmaster/raid-core.js';
import {tune} from '../game-src/brewmaster/silk-rules.js';
// Reusable fixed-step encounter for standalone model lab and local multiplayer.
export function encounter(data,mode,jobs,practice=false,allies=[]){
 const D=tune(data,mode),c=createRaidCore(D,{practice,allies:jobs.length===1?allies:[],kipInv:()=>c.kip.roll>0});
 const b=c.boss;
 if(jobs.length>1)b.hp=b.max=Math.round(b.max*(1+.6*(jobs.length-1)));
 jobs.forEach((job,i)=>{
  const m=i?{...c.kip,id:'p'+i,x:2*i-3}:c.kip;
  if(i)c.M.push(m);
  Object.assign(m,{job,name:['Guardian','Ranger','Tide Mage','Brewmaster'][job],cd:0,roll:0,rollCd:0,delay:0,stance:0,assist:0,flash:0});
 });
 const dt=1/30;
 c.begin();
 function tick(inputs){
  if(c.result)return;
  const dist=(u,v)=>Math.hypot(u.x-v.x,u.z-v.z);
  c.M.forEach((m,i)=>{
   if(m.ally||!c.alive(m))return;
   for(const k of ['cd','roll','rollCd','delay','stance','flash'])m[k]=Math.max(0,m[k]-dt);
   m.def={taken:m.stance?.25:1};if(m.cocoon>0)return;
   const a=inputs[i]||{},j=m.job;
   if(a.roll&&!m.rollCd){m.roll=.34;m.rollCd=1.6}
   const x=Math.max(-1,Math.min(1,Number(a.x)||0)),z=Math.max(-1,Math.min(1,Number(a.z)||0)),speed=dt*m.slow*(m.roll?13:5.8)/Math.max(1,Math.hypot(x,z));
   m.x+=x*speed;m.z+=z*speed;
   const r=Math.hypot(m.x,m.z);if(r>21){m.x*=21/r;m.z*=21/r}
   const f=c.M.find(v=>v!==m&&!v.out&&(v.down||v.cocoon>0)&&dist(v,m)<2.4);
   if(f){m.assist+=dt;if(m.assist>=2){f.hp=Math.max(f.hp,.4);f.down=false;f.cocoon=0;m.assist=0}}else m.assist=0;
   const target=c.st.adds.find(v=>v.alive&&dist(v,m)<4)||b;
   const hit=n=>target===b?c.dmgBoss(n,m.id):c.dmgAdd(target.id,n,m.id);
   const near=dist(m,target)<[4,11,10,12][j];
   if(!m.delay&&near&&!m.roll){m.flash=.16;m.delay=.5;hit([84,71,68,58][j])}
   if(a.skill&&!m.cd){
    if(j===0){m.stance=3;b.aggro=m.id;b.tauntEnd=c.st.t+5}
    if(j===1){if(!near)return;hit(380)}
    if(j===2){if(!near)return;hit(266);c.st.adds.forEach(v=>{if(v.alive&&v!==target)c.dmgAdd(v.id,155,m.id)})}
    if(j===3)c.M.forEach(v=>{if(c.alive(v))v.hp=Math.min(1,v.hp+.26)});
    m.cd=[9,5,6,12][j]
   }
   m.def={taken:m.roll?0.00001:m.stance?.25:1};
   if(c.st.t>0)m.hp=Math.min(1,m.hp+dt*.004)
  });
  c.step(dt);c.drain()
 }
 return {tick,preview:()=>{if(!practice)return;b.air=false;c.dmgBoss(b.hp*.4+b.shield)},state:()=>({members:c.M,boss:b,markers:c.st.markers,adds:c.st.adds,patches:c.st.patches,time:c.st.t,result:c.result&&{...c.result,party:c.M.length,maxHp:b.max}})}
}
