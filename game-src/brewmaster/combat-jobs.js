// A job is a loadout, never a second character or account.
export const jobKeys=['guardian','ranger','tide','brew'];
const gates=[8,15,22,1];
const teachers=['Mudge · Brick Outpost','Quill · Jarrah Forest','Coral · Mill Lake'];
// short name, key, glyph, tint, seconds, stamina, name, raw value, reach, per-rank
export const jobMoves=[
 [
  ['Rush','1','➤','#f1ad52',6,18,'Shield Rush',22,5.2,5],
  ['Guard','2','⬟','#eccc73',10,20,'Acorn Guard',0,0,0],
  ['Wave','3','✦','#83c48b',9,24,'Thornwave',30,3,5],
  ['Stand','4','♥','#f1cf81',18,0,'Heroic Stand',28,0,2],
  ['Sword','J','⚔','#fff1bc',.4,0,'Shortsword',16,2.5,0]
 ],[
  ['Twin','1','➹','#ffca63',5,16,'Quickdraw',17,9,2],
  ['Vine','2','❧','#83d85d',10,22,'Snarevine',24,9,4],
  ['Bloom','3','✦','#50dfc7',8,26,'Piercing Bloom',38,10,4],
  ['Step','4','↶','#98cdfa',9,14,'Skipper’s Step',12,9,4],
  ['Arc','J','➤','#f0d777',.49,0,'Boomerang',12,9,0]
 ],[
  ['Bolt','1','◆','#58eaff',4,14,'Tidal Bolt',26,8,5],
  ['Vortex','2','◎','#27b7e8',11,26,'Whirlpool',36,8,5],
  ['Shell','3','✧','#e4c0ff',9,28,'Shellfall',44,8,5],
  ['Spring','4','✚','#77f2ce',16,24,'Healing Spring',8,0,2],
  ['Pearl','J','●','#b1f6ff',.52,0,'Pearl Shot',10,8,0]
 ]
];
export function available(link,job){
 return job===3 || (Number.isInteger(job)&&job>=0&&job<3&&!!link?.unlocked(jobKeys[job]));
}
export function loadout(data,defaults){
 const key=jobKeys[data.job];
 if(!data.jobKits||typeof data.jobKits!=='object'||Array.isArray(data.jobKits))data.jobKits={};
 if(typeof data.jobKits[key]!=='object'||Array.isArray(data.jobKits[key]))delete data.jobKits[key];
 const kit=data.jobKits[key]??={};
 const order=a=>Array.isArray(a)&&a.length===4&&[0,1,2,3].every(n=>a.includes(n));
 if(!Number.isInteger(kit.index)||kit.index<0||kit.index>2)kit.index=0;
 if(!Array.isArray(kit.sets)||kit.sets.length!==3)kit.sets=[defaults(),defaults(),defaults()];
 for(let i=0;i<3;i++){
  const s=kit.sets[i];
  if(!order(s?.order)||!Array.isArray(s?.enabled)||s.enabled.length!==4)kit.sets[i]=defaults();
  else if(!order(s.bar))s.bar=[0,1,2,3];
 }
 kit.ranks=Array.from({length:4},(_,i)=>Math.max(1,Math.min(3,kit.ranks?.[i]|0)));
 return kit;
}
export function jobPicker(sheet,link,names,active){
 const card=document.createElement('section');
 card.className='card';card.id='battleJobs';
 const title=document.createElement('strong');
 title.textContent=names[active]+' · '+(link.weapon(jobKeys[active])||(active===3?'Ceramic Cup':jobMoves[active][4][6]));
 card.append(title);
 const grid=document.createElement('div');
 grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px';
 for(const j of [3,0,1,2]){
  const ok=available(link,j),b=document.createElement('button');
  b.type='button';b.dataset.switchJob=j;b.disabled=!ok;
  b.setAttribute('aria-pressed',String(j===active));
  b.style.cssText='min-height:44px;white-space:normal;border:1px solid #bb945c;border-radius:10px;padding:6px;font-weight:bold;background:'+(j===active?'#205449;color:#fff4cf':'#fff1cf;color:#4f3525');
  b.textContent=(j===active?'✓ ':'')+names[j];
  const note=document.createElement('small');note.style.cssText='display:block;font-size:11px;color:inherit';
  note.textContent=ok?(link.weapon(jobKeys[j])||(j===3?'Ceramic Cup':names[j])):'Quest Lv. '+gates[j]+' · '+teachers[j];
  b.append(note);grid.append(b);
 }
 card.append(grid);sheet.prepend(card);
}
export function jobIcon(job,n){
 return '<span class="badge skill-art" style="display:block;aspect-ratio:1;background:url('+new URL('combat-hud.png',import.meta.url).href+') '+(n*25)+'% '+(job*100/3)+'% / 500% 400%"></span>';
}

// The field owns HP, cooldowns, enemy state and rewards. Only transient effects live here.
export function createActions({p,foes,now,hit,restore,fx,move,protect,jfx,arms}){
 let effects=[],guardEnd=0,reduction=0,barrier=0,barrierEnd=0,chain=0,chainEnd=0;
 const marks=new WeakMap(),wet=new WeakMap(),slows=new WeakMap();
 function nearby(center,r,fn){
  for(const f of foes)if(f.hp>0&&f.root.visible&&f.p.distanceTo(center)<=r)fn(f);
 }
 function repeat(count,delay,fn){effects.push({count,delay,at:now()+delay,fn})}
 function release(j,n,e,rank,base,second){
  const t=now(),color=parseInt(jobMoves[j][n][3].slice(1),16);
  if(second&&!(j===1&&n===0))return;
  if(j===0&&n===1){
   guardEnd=t+2+.08*(rank-1);reduction=.6+.05*(rank-1);if(jfx)jfx.guard(2+.08*(rank-1),color);else fx(p,1.65,color);return;
  }
  if(j===0&&n===3){
   barrier=18+2*(rank-1);barrierEnd=t+6;restore(base);if(jfx)jfx.stand(color,6);else fx(p,2,color);return;
  }
  if(j===0&&n===2){if(jfx)jfx.wave(p,3,color);else fx(p,3,color);nearby(p,3,f=>hit(f,n,base));return}
  if(j===2&&n===3){
   const center=p.clone();if(jfx)jfx.spring(center,2.5,color);else fx(center,2.5,color);
   repeat(3,1,()=>{if(jfx)jfx.spring(center,2.5,color);else fx(center,2.5,color);if(center.distanceTo(p)<=2.5)restore(base)});return;
  }
  if(!e||e.hp<=0||!e.root.visible)return;
  const center=e.p.clone(),dir=center.clone().sub(p);dir.y=0;
  const distance=dir.length();dir.normalize();
  if(j===0){
   if(n===0){const from0=p.clone();move(dir,Math.min(4,Math.max(0,distance-1.2)));if(jfx)jfx.rush(from0,p.clone(),e.p,color);else fx(e.p,.9,color)}
   if(p.distanceTo(e.p)>2.7)return;
   if(n===4){chain=t<chainEnd?(chain+1)%3:0;chainEnd=t+.95;base*=[16,20,31][chain]/16;const w=arms&&arms.family();if(w)arms.fx.slash(w,p,e.p,chain,e.k===3)}/* raid weapon: its own cut */
   hit(e,n,base);return
  }
  if(j===1){
   if(n===1){
    if(jfx){jfx.shot(p,center,color,{ring:1.2});jfx.net(center,3,color)}else fx(center,3,color);
    nearby(center,3,f=>{if(hit(f,n,base)){marks.set(f,t+4);if(f.k!==3)slows.set(f,t+1.2+.15*(rank-1))}});
   }else if(n===2){
    let first=true,lanced=0;
    for(const f of [e,...foes.filter(v=>v!==e)]){
     if(f.hp<=0||!f.root.visible)continue;
     if(!lanced&&jfx){lanced=1;jfx.lance(p,dir,10,color)}
     const delta=f.p.clone().sub(p),along=delta.dot(dir);
     if(along<0||along>10||delta.addScaledVector(dir,-along).length()>1.12)continue;
     const marked=marks.get(f)>t;
     if(hit(f,n,base*(marked?1.35:1)*(first?1:24/38))){first=false;marks.delete(f);fx(f.p,.8,color)}
    }
   }else{
    if(n===3){const h0=p.clone();move(dir.negate(),2);protect(.35);if(jfx)jfx.hop(h0,p.clone(),color)}
    const w=n===4&&arms&&arms.family();
    if(w)arms.fx.boomerang(w,p,e.p,()=>p,e.k===3);
    else if(n!==3&&jfx)jfx.shot(p,e.p,color,{size:n===4?.16:.22,ring:.7,n:6});
    if(hit(e,n,base*(n===4?1.8:1))&&second)marks.set(e,t+4);
    if(!w)fx(e.p,.64,color)
   }
   return;
  }
  if(n===1){
   if(jfx){jfx.shot(p,center,color,{ring:.8});jfx.whirl(center,2.8,2.5,color)}
   repeat(5,.5,()=>{if(!jfx)fx(center,2.8,color);nearby(center,2.8,f=>{
    if(hit(f,n,base/5))wet.set(f,now()+1.6);
   })});
  }else if(n===2){
   if(jfx)jfx.shells(center,3,color);else fx(center,3,color);nearby(center,3,f=>{if(hit(f,n,base*(wet.get(f)>t?1.25:1)))wet.delete(f)});
  }else{
   const w=n===4&&arms&&arms.family();
   if(w)arms.fx.orb(w,p,center,e.k===3);
   else if(jfx)jfx.shot(p,center,color,{size:n===4?.16:.24,ring:.8});else fx(center,.78,color);
   if(hit(e,n,base*(n===4?(wet.get(e)>t?2.7:2.15):1))&&n===0){wet.set(e,t+2);if(e.k!==3)slows.set(e,t+2)}
  }
 }
 return {
  release,
  slow:f=>slows.get(f)>now(),
  clearEnemy(f){marks.delete(f);wet.delete(f);slows.delete(f)},
  reset(){jfx&&jfx.reset();arms&&arms.fx.reset();effects=[];guardEnd=barrierEnd=chainEnd=barrier=0;for(const e of foes)this.clearEnemy(e)},
  tick(){for(const a of effects)if(now()>=a.at){a.fn();a.at+=a.delay;a.count--}effects=effects.filter(a=>a.count)},
  block(loss){
   if(now()<guardEnd){loss=Math.ceil(loss*(1-reduction));jfx&&jfx.blocked()}
   if(now()<barrierEnd){const absorbed=Math.min(loss,barrier);loss-=absorbed;barrier-=absorbed}
   return loss
  }
 };
}
