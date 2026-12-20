// ---------- Adventurer / Brewmaster quest in the quest log (Paul, 17 Dec 2026: 'เพิ่ม take me there ให้ quest brewmaster ทั้งหมด และ track quest ได้') ----------
// BW01 (part 039) had no entry in the quest log, so it could not be tracked and Take me there had nothing to aim at. This adds one quest,
// 'story_adventurer', to QUESTS() for the brew account only: one step per BW01 stage (done when the stage has passed). trackTarget('story_adventurer')
// finds the right tap point in the zone Kip is in (stationmaster, train, Ted, Moss, board) via the shared field objective.
// Paul, 19 Dec 2026: this is the Adventurer quest (the BW01 name stays only in the code and the save). Ned and Mara are gone: Stationmaster Ted
// (Brick Town) and Barkeep Moss (the pub) take their lines; Ted's tap point opens the quest step while the quest waits at step 3.
const BWQ_LIVE=!/[?&#]nobwquest\b/.test(location.search+location.hash);
if(BWQ_LIVE)(()=>{
  const ST=['คุยกับ Fenn นายสถานีที่ Fremantle Station เพื่อเลือก Adventurer','ขึ้นรถไฟสายสีแดง (ชานชาลา 2) ไป Brick Town','ออกจากสถานีไปคุยกับ Ted นายสถานีใน Brick Town','ไปพบ Moss ที่ Adventurer Pub · Fern Falls','ฝึกสู้ที่ Valley Bridge เก็บ Bitter Bean 3 เมล็ด (ปุ่มถ้วยหรือ J)','ส่ง Bitter Bean ให้ Moss','ชง Beginner Flat White ที่กระดานในผับ'];
  /* required Kip level per chapter (Paul, 20 Dec 2026: last quest at Lv 46; was 45 until Paul changed it the same day). Boss levels from combat-data.json: Platycrab 8, Weaver 26 (scene.js gate), Thorny-Strider 34, Goanna-Fiend 44 */
  const ADVLV={0:1,1:1,2:1,3:5,4:7,5:26,6:32,7:42,8:46};
  const HUNTS=[[3,'Friends at the Bar · your pub friend joins'],[4,'The Salt Lake Guardian · Platycrab (boss Lv 8)'],[5,'The Bridge Weaver · Queen Weaver (boss Lv 26)'],[6,'Plains Hunt · Thorny-Strider (boss Lv 34)'],[7,'Diggings Danger · Goanna-Fiend (boss Lv 44)'],[8,'Guild Hero · the last chapter']];
  const kLv=()=>{try{return S.fernRun?.lv||1;}catch(e){return 1;}};
  const mine=()=>{try{return typeof AUTH!=='undefined'&&AUTH.user&&typeof FERN!=='undefined'&&AUTH.user===FERN.brewAccount;}catch(e){return false;}};
  const stage=()=>{try{return BW01.stage();}catch(e){return 0;}};
  const _Q=QUESTS;
  QUESTS=function(){const L=_Q.apply(this,arguments);if(!mine())return L;const n=stage();
    /* stage s finishes step s for 0-3; stages 4-6 are the trial (beans), 7 hand in, 8 brew, 9 done */
    const fin=[1,2,3,4,7,8,9],steps=ST.map((t,i)=>[t,n>=fin[i]]);
    if(n>=4&&n<=6)steps[4][0]='Valley Bridge · Threadling · Bitter Bean '+(n-4)+'/3';
    /* chapters (Paul, 20 Dec 2026: 'ทำระบุ chapter ในหน้า main quest'; contract 11c: Prelude + Ch 1-8) */
    /* level per chapter (Paul, 20 Dec 2026: 'ให้แต่ละเควสผูกกับ level ไปเรื่อยๆ จนถึงเควสสุดท้ายเล่นได้ที่ LV.45'): bosses in level order, not any order */
    const CH=['Prelude','Prelude','Prelude','Ch 1','Ch 2','Ch 2','Ch 2'];steps.forEach((st,i)=>{st[0]=CH[i]+' · Lv 1 · '+st[0];});
    const head=n<3?'Prelude · Lv 1: The road to the pub':n===3?'Ch 1/8 · Lv 1: Welcome to the Pub':n<9?'Ch 2/8 · Lv 1: First Light Fight':'Ch 2/8 done · Ch 3 (Lv '+ADVLV[3]+') coming soon';
    L.push({id:'story_adventurer',title:'⚔️ Adventurer · '+head,giver:'Moss · Adventurer Pub',desc:'Choose the Adventurer path, take the red train to Brick Town, meet Stationmaster Ted, then Moss at the Adventurer Pub in Fern Falls. Train at Valley Bridge, collect three Bitter Beans and brew your first Beginner Flat White to become a Brewmaster. The first boss, Queen Weaver, waits at the Valley Bridge.',steps,reward:'Brewmaster',open:true});
    /* limited opening (Paul, 19 Dec 2026): the other guild hunts wait */
    L.push({id:'story_hunts_soon',title:'⚔️ Adventurer · Ch 3-8 · coming soon · up to Lv 46',giver:'Moss · Adventurer Pub',desc:'The next chapters open soon, one after another as Kip levels up. Each chapter needs the level shown; the last one, Guild Hero, opens at Lv 46 once all four bosses are beaten. Your level now: Lv '+kLv()+'. Queen Weaver can already be fought at the Valley Bridge.',steps:HUNTS.map(h=>['Ch '+h[0]+' · Lv '+ADVLV[h[0]]+' · '+h[1],false]),reward:'Guild rewards',open:true,locked:true});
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
  window.__BWQUEST={stage,mine,ADVLV,HUNTS};
})();
