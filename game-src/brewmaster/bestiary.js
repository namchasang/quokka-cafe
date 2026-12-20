// Battle Journal "Monsters" tab (Paul, 20 Dec 2026: 'เพิ่มหน้าต่าง monster และ boss ใน battle journal เป็นอีก tab ใหม่
// มีลิสต์ monster, boss ข้อมูลพื้นฐานแบบสรุป และปุ่มกด take me there พาเดินไปหาอัตโนมัติ').
// One list built from the real battle tables (levels, HP, drops, maps) so the page never disagrees with the fights.
import {OUTBACK,OUTBACK_ZONES,BOSS_DEFS,BOSS_ZONES} from "./outback.js?faunaTide4";

export const MAP_NAME={fleigh:'Leighton Beach',fsouth:'South Beach',tlow:'Mill Lake',sjar:'Jarrah Forest',tgorge:'Valley Bridge',bsalt:'Salt Lake',bflow:'Wildflower Plains',bdig:'Old Diggings',outpost:'Brick Outpost'};
// Fern trail monsters: scene.js creature(k) = Capy Mushroom, Leaf Boar, Honeybee; the boss is Queen Weaver.
const FERN=[
 {id:'capy',name:'Capy Mushroom',style:'Puffs spore clouds',drop:'Caps',bag:0,maps:['tlow','sjar','tgorge'],color:'#b9783f',
  blurb:'A squat mushroom that stays at range and puffs spore clouds. A gentle first catch on every Fern trail.'},
 {id:'boar',name:'Leaf Boar',style:'Charges in a line',drop:'Leaves',bag:1,maps:['tlow','sjar','tgorge'],color:'#5f8f3c',
  blurb:'Charges straight at Kip. Sidestep the rush, then throw your cups while it turns around.'},
 {id:'bee',name:'Honeybee',style:'Dives from above',drop:'Honey',bag:2,maps:['tlow','sjar','tgorge'],color:'#e0b22e',
  blurb:'Darts about and dives with quick stings. Keep moving and hit it as it lands.'}
];
/* data: the journal's save; ctx: {maplv, hp(e)} from scene.js */
export function buildBestiary(data,ctx){
 /* Old Diggings far side Lv 43-48 and beach monsters (Paul, 20 Dec 2026: Lv 35-50 for levelling) */
 const L={...ctx.maplv,bdig:[ctx.maplv.bdig?.[0]||33,48]},BEACH={fleigh:[0,1],fsouth:[0,1,2]},range=zs=>{const a=zs.map(z=>L[z]).filter(Boolean);return a.length?[Math.min(...a.map(r=>r[0])),Math.max(...a.map(r=>r[1]))]:[1,5]};
 const hpRange=(sp,lv,k)=>[ctx.hp({level:lv[0],k,elite:sp.elite,ob:sp.ob}),ctx.hp({level:lv[1],k,elite:sp.elite,ob:sp.ob})];
 const per=(sp,k,maps,fixed)=>maps.map(z=>{const lv=fixed?[fixed,fixed]:(L[z]||[1,5]);return{z,lv,hp:hpRange(sp,lv,k)}});
 const out=[];
 FERN.forEach(f=>{const lv=range(f.maps);
  out.push({...f,kind:'Monster',lv,byMap:per(f,0,f.maps),hp:hpRange(f,lv,0),got:data.bag?.[f.bag]||0,moves:[f.style]})});
 OUTBACK.forEach((sp,i)=>{
  const maps=sp.map?[sp.map]:[...Object.keys(OUTBACK_ZONES).filter(z=>sp.elite?z==='bdig':OUTBACK_ZONES[z].includes(i)),...(sp.elite?[]:Object.keys(BEACH).filter(z=>BEACH[z].includes(i)))];
  const lv=sp.map?[sp.lv,sp.lv]:sp.elite?[48,48]:range(maps);
  out.push({id:sp.id,shorePack:!!sp.map,name:sp.name,kind:sp.elite?'Elite':'Monster',lv,byMap:per({elite:sp.elite,ob:sp},sp.k,maps,sp.map?sp.lv:sp.elite?48:0),hp:hpRange({elite:sp.elite,ob:sp},lv,sp.k),drop:sp.drop,got:data.ob?.[sp.id]||0,maps,
   moves:Object.values(sp.moves||{}),dodge:sp.dodge||0,color:sp.id==='scuttler'?'#c9a25a':sp.id==='emu'?'#8c5a3a':sp.id==='wombat'?'#7b6a58':'#8a4a2a',
   blurb:{cococrab:'Blue circle south of the surf club. Step back when both claws rise.',
    kitewing:'Southern dunes. Sidestep its dive and approach behind its wings.',
    bubblebell:'South-east blue circle. Leave the violet tide pool before it bursts.',
    shell_otter:'South-east blue circle. Dodge the slide and pull back before the tail sweep.',
    scuttler:'A quick sand crab that pounces out of the dirt and bursts into dust. It sometimes dodges your cups.',
    emu:'A tall scrub bird with a mean kick and a shriek. Hard to hit, it dodges now and then.',
    wombat:'Slow and sturdy. Rolls into you and digs the ground up; plan on a longer fight.',
    goanna:'An armoured elite lizard that lives at the Old Diggings. Tail sweeps and fang snaps hit hard.'}[sp.id]||''});
 });
 out.push({id:'queen',name:'Queen Weaver',kind:'Boss',lv:[26,26],byMap:[{z:'tgorge',lv:[26,26],hp:[ctx.bossHp,ctx.bossHp]}],hp:[ctx.bossHp,ctx.bossHp],drop:'Silk',got:data.bag?.[3]||0,extra:data.thread?'Queen’s Thread ×'+data.thread:'Queen’s Thread (first win)',maps:['tgorge'],
  color:'#6a4f8f',moves:['Silk webs','Thread rush'],blurb:'Waits at the far end of Valley Bridge with her spiderlings on the way. The first boss of the Adventurer trail.'});
 BOSS_DEFS.forEach(b=>{
  const maps=Object.keys(BOSS_ZONES).filter(z=>BOSS_ZONES[z]===b.id);
  out.push({id:b.id,name:b.name,kind:'Boss',lv:[b.lv,b.lv],byMap:maps.map(z=>({z,lv:[b.lv,b.lv],hp:[b.hp,b.hp]})),hp:[b.hp,b.hp],drop:b.drop,got:data.ob?.[b.id]||0,maps,moves:Object.values(b.moves||{}),
   color:b.id==='platycrab'?'#d96a5a':b.id==='thorny_strider'?'#c9b45a':'#c4552a',
   blurb:{galecrest:'North dunes at Leighton Beach. Step into the gold circle and dodge sideways when the ray dives.',
    regent:'East of the South Beach entrance. Step out of Shell Guard, then strike between pulses.',
    platycrab:'A coral-shelled crab at Salt Lake. Claw sweeps, shell slams and a salt burst; it gets wilder in phase III.',
    thorny_strider:'A long-legged spinifex bird at the Wildflower Plains. Watch for the thorn volley and the long-leg dash.',
    goanna_fiend:'The Old Diggings boss. Ember spit and ground slams; the haze thickens in phase II.'}[b.id]||''});
 });
 return out;
}
