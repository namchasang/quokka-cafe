// ---------- Adventurer / Brewmaster quest in the quest log (Paul, 17 Dec 2026: 'เพิ่ม take me there ให้ quest brewmaster ทั้งหมด และ track quest ได้') ----------
// BW01 (part 039) had no entry in the quest log, so it could not be tracked and Take me there had nothing to aim at. This adds one quest,
// 'story_adventurer', to QUESTS() for the brew account only: one step per BW01 stage (done when the stage has passed). trackTarget('story_adventurer')
// finds the right tap point in the zone Kip is in (stationmaster, train, Ned, Mara, board) via the shared field objective.
const BWQ_LIVE=!/[?&#]nobwquest\b/.test(location.search+location.hash);
if(BWQ_LIVE)(()=>{
  const ST=['คุยกับนายสถานีที่ Fremantle Station เพื่อเลือก Adventurer','ขึ้นรถไฟสายสีแดง (ชานชาลา 2) ไป Brick Town','คุยกับ Ned นายสถานี Brick Town','ไปพบ Mara ที่ Adventurer Pub · Fern Falls','ฝึกสู้ที่ Valley Bridge เก็บ Bitter Bean 3 เมล็ด (ปุ่มถ้วยหรือ J)','ส่ง Bitter Bean ให้ Mara','ชง Beginner Flat White ที่กระดานในผับ'];
  const mine=()=>{try{return typeof AUTH!=='undefined'&&AUTH.user&&typeof FERN!=='undefined'&&AUTH.user===FERN.brewAccount;}catch(e){return false;}};
  const stage=()=>{try{return BW01.stage();}catch(e){return 0;}};
  const _Q=QUESTS;
  QUESTS=function(){const L=_Q.apply(this,arguments);if(!mine())return L;const n=stage();
    /* stage s finishes step s for 0-3; stages 4-6 are the trial (beans), 7 hand in, 8 brew, 9 done */
    const fin=[1,2,3,4,7,8,9],steps=ST.map((t,i)=>[t,n>=fin[i]]);
    if(n>=4&&n<=6)steps[4][0]='Valley Bridge · Threadling · Bitter Bean '+(n-4)+'/3';
    L.push({id:'story_adventurer',title:'☕ Adventurer · first coffee after the journey',giver:'Mara · Adventurer Pub',desc:'Choose the Adventurer path, take the red train to Brick Town, meet Ned, then Mara at the Adventurer Pub in Fern Falls. Train at Valley Bridge, collect three Bitter Beans and brew your first Beginner Flat White to become a Brewmaster.',steps,reward:'Brewmaster',open:true});
    return L;};
  const _tt=trackTarget;
  trackTarget=function(id){
    if(id!=='story_adventurer')return _tt.apply(this,arguments);
    return mine()?brewGoal():null;
  };
  setInterval(()=>{try{if(S&&S.track==='bw_brew')S.track='story_adventurer';}catch(e){}},2000);
  window.__BWQUEST={stage,mine};
})();
