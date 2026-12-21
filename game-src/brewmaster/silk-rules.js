export const modes=['Normal','Hard','Mythic'];
export function tune(src,difficulty){
 const d=structuredClone(src),k=Math.max(0,modes.indexOf(difficulty));
 d.boss='Sylvara';d.name='Silk Arena · '+modes[k];d.hpMul*=[1,1.26,1.5][k];
 d.phases.forEach((p,i)=>{p.name=['Dewfall','The tangled court','Moonless bloom','Crown of dusk'][i];p.speed*=1+.055*k});
 d.attacks.bombs.n+=k*2;d.attacks.weblines.n+=k;d.attacks.weblines2.n+=k;
 d.shield.time-=k*2;d.patches.every-=k;d.enrage.at+=k*60;
 if(k)d.phases[1].attacks.push('bombs');
 if(k===2)d.phases[3].attacks.push('bombs');
 return d
}
// Isolated LookLab inventory. No account balances or live drops.
export function specimen(r,mode,job,rand=Math.random){
 if(!r.win||r.practice)return '';
 const tokens=1+Math.max(0,modes.indexOf(mode)),weapon=['Silkguard','Thornwing','Lunar Spindle','Dew Kettle'][job]||'Dew Kettle';
 const items=['Moon silk','Raid token × '+tokens];
 for(const [name,chance] of [[weapon,.05],['Empress card',.03],['Gossamer cape',.02],['Tiny Syl',.01],['Moon aura',.005]])if(rand()<chance)items.push(name);
 try{
  const key='qc.sylvara.lab.1',s=JSON.parse(localStorage.getItem(key)||'{}');
  s.tokens=(s.tokens||0)+tokens;s.silk=(s.silk||0)+1;
  s.best??={};s.best[mode]=Math.min(s.best[mode]??Infinity,r.time);
  s.collection=[...new Set([...(s.collection||[]),...items.slice(2)])];
  localStorage.setItem(key,JSON.stringify(s))
 }catch{}
 return items.join(' · ')
}
export function soundscape(){
 let ctx,bus,next=0,beat=0;
 function tone(f,end,length,volume,offset=0,kind='sine'){
  if(!ctx||ctx.state!=='running')return;
  const a=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+offset;
  a.type=kind;a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(end,t+length);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+length);
  a.connect(g);g.connect(bus);a.start(t);a.stop(t+length+.02)
 }
 return {
  enable(){if(!globalThis.AudioContext)return false;
   if(!ctx){ctx=new AudioContext();bus=ctx.createGain();bus.connect(ctx.destination);bus.gain.value=.4}
   ctx.resume().catch(()=>{});return true},
  tick(phase){if(!ctx||ctx.currentTime<next)return;
   const f=[146.83,220,293.66,349.23,261.63,220,196,164.81][beat++%8];
   tone(f,f*.998,1.6,.069);tone(f*2,f*2,1,.031,.12);
   if(beat%2===1)tone(96,40,.38,.16);next=ctx.currentTime+.69-phase*.069
  },
  cue(type){if(type==='cast')tone(215,740,.72,.13,0,'triangle');
   if(type==='impact'){tone(148,31,.55,.46);tone(710,92,.21,.105,0,'triangle')}
   if(type==='phase'||type==='win')[293.66,440,587,880].forEach((v,i)=>tone(v,v,1.95,.18,i*.135))
  },close(){ctx?.close().catch(()=>{});ctx=null;next=0}
 }
}
