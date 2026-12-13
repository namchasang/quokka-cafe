// ---------- The island train runs on the Island Builder's railway (Paul, 5 Dec 2026: 'เกมจริงรถไฟไม่วิ่งบนราง') ----------
// The Quokka Express still followed the old island's track (WEST.rail, warped from the old map), while the rails on screen are the
// builder map's (doc.rail). Once the island map is built (and after every rebuild) the train's track becomes the builder railway
// in game coordinates, the old track meshes leave the scene, the station tap points move to its ends, and riding the train starts
// and ends at those stations. ?oldrail = the old track.
var TRAINRAIL_LIVE=true;
if(TRAINRAIL_LIVE&&!/[?&#]oldrail\b/.test(location.search+location.hash))(()=>{
  let key='';
  function swap(){let D=null;try{if(!IBMAP.done)return;D=IBMAP.doc;}catch(e){return;}if(!D||!D.rail||D.rail.length<2||typeof WEST==='undefined')return;
    const k=JSON.stringify(D.rail);if(k===key&&WEST.__brail)return;key=k;
    const P=D.rail.map(p=>IBMAP.toGame(p[0],p[1])),R=[];for(let i=0;i<P.length-1;i++){const[a,b]=[P[i],P[i+1]],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5));for(let j=0;j<n;j++)R.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}R.push(P[P.length-1].slice());
    /* the end nearer Kip's café is the Settlement end (index 0) */
    try{const c=IW(0,0);if(Math.hypot(R[R.length-1][0]-c.x,R[R.length-1][1]-c.z)<Math.hypot(R[0][0]-c.x,R[0][1]-c.z))R.reverse();}catch(e){}
    WEST.rail=R;WEST.__brail=1;
    try{if(typeof ISL!=='undefined'&&ISL.rail&&ISL.rail.meshes)ISL.rail.meshes.forEach(m=>{if(m.parent)m.parent.remove(m);});}catch(e){}
    try{if(WEST.train){const p=R[0];WEST.train.position.x=p[0];WEST.train.position.z=p[1];}}catch(e){}
    try{if(window.__TRFIX)__TRFIX.setup();}catch(e){}}
  setInterval(()=>{try{swap();}catch(e){console.warn('train rail',e);}},1500);
  /* riding the train: from the station by one end to the other */
  if(typeof trainRide==='function'){const _tr=trainRide;trainRide=function(dest){const s=window.__TRFIX&&__TRFIX.st;if(!WEST.__brail||!s)return _tr.apply(this,arguments);
    const R=WEST.rail,a=[s.settle.x,s.settle.z],b=[s.oliver.x,s.oliver.z];const pts=dest==='oliver'?[a].concat(R,[b]):[b].concat(R.slice().reverse(),[a]);
    WEST.riding=true;toast('All aboard the Quokka Express! · '+FARE_RIDE+' coins',2.2);startCine();
    rideAlong(pts,WEST.train,4.5,()=>{WEST.riding=false;try{const e=dest==='oliver'?'oliver':'settle';WEST.callTo(e);WEST.ph=WEST.call.tp;WEST.call.hold=12;}catch(e){}
      const q=dest==='oliver'?s.oliver:s.settle;player.x=q.x;player.z=q.z;S.qg=S.qg||{};S.qg.train=1;save();},.4);};}
})();
