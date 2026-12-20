// ---------- Adventurer / Brewmaster quest in the quest log (Paul, 17 Dec 2026: 'เพิ่ม take me there ให้ quest brewmaster ทั้งหมด และ track quest ได้') ----------
// BW01 (part 039) had no entry in the quest log, so it could not be tracked and Take me there had nothing to aim at. This adds one quest,
// 'story_adventurer', to QUESTS() for the brew account only: one step per BW01 stage (done when the stage has passed). trackTarget('story_adventurer')
// finds the right tap point in the zone Kip is in (stationmaster, train, Ted, Moss, board) via the shared field objective.
// Paul, 19 Dec 2026: this is the Adventurer quest (the BW01 name stays only in the code and the save). Ned and Mara are gone: Stationmaster Ted
// (Brick Town) and Barkeep Moss (the pub) take their lines; Ted's tap point opens the quest step while the quest waits at step 3.
const BWQ_LIVE=!/[?&#]nobwquest\b/.test(location.search+location.hash);
if(BWQ_LIVE)(()=>{
  const ST=['คุยกับนายสถานีที่ Fremantle Station เพื่อเลือก Adventurer','ขึ้นรถไฟสายสีแดง (ชานชาลา 2) ไป Brick Town','ออกจากสถานีไปคุยกับ Ted นายสถานีใน Brick Town','ไปพบ Moss ที่ Adventurer Pub · Fern Falls','ฝึกสู้ที่ Valley Bridge เก็บ Bitter Bean 3 เมล็ด (ปุ่มถ้วยหรือ J)','ส่ง Bitter Bean ให้ Moss','ชง Beginner Flat White ที่กระดานในผับ'];
  const mine=()=>{try{return typeof AUTH!=='undefined'&&AUTH.user&&typeof FERN!=='undefined'&&AUTH.user===FERN.brewAccount;}catch(e){return false;}};
  const stage=()=>{try{return BW01.stage();}catch(e){return 0;}};
  const _Q=QUESTS;
  QUESTS=function(){const L=_Q.apply(this,arguments);if(!mine())return L;const n=stage();
    /* stage s finishes step s for 0-3; stages 4-6 are the trial (beans), 7 hand in, 8 brew, 9 done */
    const fin=[1,2,3,4,7,8,9],steps=ST.map((t,i)=>[t,n>=fin[i]]);
    if(n>=4&&n<=6)steps[4][0]='Valley Bridge · Threadling · Bitter Bean '+(n-4)+'/3';
    /* chapters (Paul, 20 Dec 2026: 'ทำระบุ chapter ในหน้า main quest'; contract 11c: Prelude + Ch 1-8) */
    const CH=['Prelude','Prelude','Prelude','Ch 1','Ch 2','Ch 2','Ch 2'];steps.forEach((st,i)=>{st[0]=CH[i]+' · '+st[0];});
    const head=n<3?'Prelude: The road to the pub':n===3?'Ch 1/8: Welcome to the Pub':n<9?'Ch 2/8: First Light Fight':'Ch 2/8 done · Ch 3 coming soon';
    L.push({id:'story_adventurer',title:'⚔️ Adventurer · '+head,giver:'Moss · Adventurer Pub',desc:'Choose the Adventurer path, take the red train to Brick Town, meet Stationmaster Ted, then Moss at the Adventurer Pub in Fern Falls. Train at Valley Bridge, collect three Bitter Beans and brew your first Beginner Flat White to become a Brewmaster. The first boss, Queen Weaver, waits at the Valley Bridge.',steps,reward:'Brewmaster',open:true});
    /* limited opening (Paul, 19 Dec 2026): the other guild hunts wait */
    L.push({id:'story_hunts_soon',title:'⚔️ Adventurer · Ch 3-8 · coming soon',giver:'Moss · Adventurer Pub',desc:'The next chapters open soon. Chapters 4 to 7 can be done in any order; Chapter 8 opens when all four bosses are beaten. Queen Weaver can already be fought at the Valley Bridge.',steps:[['Ch 3 · Friends at the Bar · your pub friend joins',false],['Ch 4 · The Salt Lake Guardian · Platycrab',false],['Ch 5 · Diggings Danger · Goanna-Fiend',false],['Ch 6 · Plains Hunt · Thorny-Strider',false],['Ch 7 · The Bridge Weaver · Queen Weaver',false],['Ch 8 · Guild Hero',false]],reward:'Guild rewards',open:true,locked:true});
    return L;};
  const _tt=trackTarget;
  trackTarget=function(id){
    if(id==='story_hunts_soon')return null;
    if(id!=='story_adventurer')return _tt.apply(this,arguments);
    return mine()?brewGoal():null;
  };
  setInterval(()=>{try{if(S&&S.track==='bw_brew')S.track='story_adventurer';}catch(e){}},2000);
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);
    try{if(mine()&&brewAllowed()&&stage()===2&&zoneOf(player.x)==='brk'){const t=T.find(t=>t&&t.label==='Talk to Stationmaster Ted');
      if(t){const old=t.act;t.act=()=>{if(!(S.brick&&S.brick.vest))return old();BW01.log();};}}}catch(e){}return T;};
  window.__BWQUEST={stage,mine};
})();
