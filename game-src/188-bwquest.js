// ---------- Adventurer / Brewmaster quest in the quest log (Paul, 17 Dec 2026: 'เพิ่ม take me there ให้ quest brewmaster ทั้งหมด และ track quest ได้') ----------
// BW01 (part 039) had no entry in the quest log, so it could not be tracked and Take me there had nothing to aim at. This adds one quest,
// 'bw_brew', to QUESTS() for the brew account only: one step per BW01 stage (done when the stage has passed). trackTarget('bw_brew')
// finds the right tap point in the zone Kip is in (stationmaster, train, Ned, Mara, board) by label from buildTargets().
const BWQ_LIVE=!/[?&#]nobwquest\b/.test(location.search+location.hash);
if(BWQ_LIVE)(()=>{
  const ST=['คุยกับนายสถานีที่ Fremantle Station เพื่อเลือก Adventurer','ขึ้นรถไฟสายสีแดง (ชานชาลา 2) ไป Brick Town','คุยกับ Ned นายสถานี Brick Town','ไปพบ Mara ที่ Adventurer Pub · Fern Falls','ฝึกสู้ที่ Valley Bridge เก็บ Bitter Bean 3 เมล็ด (ปุ่มถ้วยหรือ J)','ส่ง Bitter Bean ให้ Mara','ชง Beginner Flat White ที่กระดานในผับ'];
  const mine=()=>{try{return typeof AUTH!=='undefined'&&AUTH.user&&typeof FERN!=='undefined'&&AUTH.user===FERN.brewAccount;}catch(e){return false;}};
  const stage=()=>{try{return BW01.stage();}catch(e){return 0;}};
  const _Q=QUESTS;
  QUESTS=function(){const L=_Q.apply(this,arguments);if(!mine())return L;const n=stage();
    /* stage s finishes step s for 0-3; stages 4-6 are the trial (beans), 7 hand in, 8 brew, 9 done */
    const fin=[1,2,3,4,7,8,9],steps=ST.map((t,i)=>[t,n>=fin[i]]);
    L.push({id:'bw_brew',title:'☕ Adventurer · first coffee after the journey',giver:'Mara · Adventurer Pub',desc:'Choose the Adventurer path, take the red train to Brick Town, meet Ned, then Mara at the Adventurer Pub in Fern Falls. Train at Valley Bridge, collect three Bitter Beans and brew your first Beginner Flat White to become a Brewmaster.',steps,reward:'Brewmaster',open:true});
    return L;};
  const WANT=[/นายสถานี|stationmaster/i,/train|platform|ชานชาลา|brick town|shuttle|red line/i,/Ned/i,/Mara|board|กระดาน/i,null,null,null,/Mara|board|กระดาน/i,/Mara|board|กระดาน|brew/i];
  const ZONE_OF=[['r2fre'],['r2fre'],['r2brk'],['fernpub'],null,null,null,['fernpub'],['fernpub']];
  function find(re){let T=[];try{T=buildTargets();}catch(e){}let b=null,bd=1e9;T.forEach(o=>{if(o.disabled||!isFinite(o.x)||!re.test(o.label||''))return;const d=Math.hypot(o.x-player.x,o.z-player.z);if(d<bd){bd=d;b=o;}});return b;}
  const _tt=trackTarget;
  trackTarget=function(id){if(id!=='bw_brew')return _tt.apply(this,arguments);
    if(!mine())return null;const n=stage();if(n>=9||n<0)return null;let z='';try{z=zoneOf(player.x);}catch(e){}
    /* the stage's own place first */
    let re=WANT[n>=4&&n<=6?3:n];const want=ZONE_OF[n];
    if(!want){/* trial: the fight starts from the Bag at the bridge; walk Kip to Fern Falls' valley bridge gate if there is one */
      const t=find(/bridge|valley|trial|board/i);return t?{x:t.x,z:t.z,label:t.label}:null;}
    if(want.includes(z)&&re){const t=find(re);if(t)return{x:t.x,z:t.z,label:t.label};return null;}
    /* wrong map: point at the way there from the map Kip is in */
    if(n===3&&z==='fern'){const t=find(/pub|Adventurer|ผับ/i);if(t)return{x:t.x,z:t.z,label:t.label};}
    if(n===2&&z==='brk'){const t=find(/Enter .*Station|station|สถานี/i);if(t)return{x:t.x,z:t.z,label:t.label};}
    if(n<=1&&z==='island'){const t=find(/Gus/i);if(t)return{x:t.x,z:t.z,label:t.label};}
    return null;};
  window.__BWQUEST={stage,mine};
})();
