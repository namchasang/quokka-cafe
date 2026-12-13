// ---------- Ted's errand opens Brick Outpost (Paul, 13 Dec 2026: 'Ted ฝากเอาอิฐไปส่งที่ท่าเรือแล้วเปิดทางให้ เอาแบบนี้') ----------
// Side quest 'sq_outpost' (Brick Town): Stationmaster Ted asks Kip to take 10 bricks to Harbour Master Hattie at Brick Outpost.
// Kip hands Ted the bricks, Ted lets him on the Outpost shuttle (EDGES.open('outpost'), the shuttle at the station front unlocks),
// Kip rides out and gives the bricks to Hattie at the brick wharf: coins, and the Outpost stays open for good.
// Ted's step only starts once Kip has his hi-vis vest (met Ted) and has met Foreman Ruby. ?nooutpostq = off.
(()=>{if(/[?&#]nooutpostq\b/.test(location.search+location.hash))return;
(function wait(){if(!window.__BRICKQ||typeof SIDEQ==='undefined'||!window.__OUTPOST){setTimeout(wait,600);return;}init();})();
function init(){try{
  const BQ=window.__BRICKQ,ID='sq_outpost',NEED=10,OCX=2830,HAT=[OCX+7.2,5.4];
  const H=()=>BQ.H(),st=()=>(S.sq&&S.sq[ID])||0,set=i=>{S.sq=S.sq||{};S.sq[ID]=i;};
  const ok=()=>{try{return !!(H().vest&&localStorage.getItem('qc-brick-on'));}catch(e){return false;}};
  const open=()=>{try{if(typeof EDGES!=='undefined'&&EDGES.open)EDGES.open('outpost');else{S.edgeOpen=S.edgeOpen||{};S.edgeOpen.outpost=1;}}catch(e){S.edgeOpen=S.edgeOpen||{};S.edgeOpen.outpost=1;}};
  try{if(typeof EDGES!=='undefined'&&EDGES.lockMsg)EDGES.lockMsg.outpost='🔒 The Brick Outpost shuttle is for freight runs. Talk to Stationmaster Ted by Brick Town Station.';}catch(e){}
  const tedAt=()=>{try{return BQ.NPC.ted.x!=null?[BQ.NPC.ted.x,BQ.NPC.ted.z]:BQ.NPC.ted.where();}catch(e){return [1942.4,-21.4];}};
  const Q={id:ID,title:'Bricks for the Outpost',giver:'Stationmaster Ted',zone:'brk',mood:'heart',coins:120,
    desc:'The harbour at Brick Outpost is building a new wharf and Ted has promised them a load of Brick Town bricks. He can’t leave the station, so he asks Kip to take 10 bricks out on the freight shuttle.',
    steps:[{l:'Talk to Stationmaster Ted at Brick Town Station',zone:'brk',tp:()=>tedAt(),chk:()=>false},
      {get l(){const n=BQ.brickGet();return 'Bring Ted 10 bricks ('+Math.min(NEED,n)+'/'+NEED+' 🧱 · make them at the kilns)';},zone:'brk',tp:()=>tedAt(),chk:()=>false},
      {l:'Ride the shuttle to Brick Outpost and give the bricks to Harbour Master Hattie',zone:'outpost',tp:()=>{try{return zoneOf(player.x)==='outpost'?HAT:[1949.5,-21.9];}catch(e){return HAT;}},chk:()=>false}],
    outro:'Brick Outpost is open: the shuttle runs from the front of Brick Town Station, and the ferry at the Outpost goes home to Rottnest.'};
  SIDEQ.push(Q);
  const done=()=>{const pay=rw(Q.coins);S.coins+=pay;S.earned=(S.earned||0)+pay;set(Q.steps.length);if(S.track==='sq_'+ID||S.track===ID)S.track=null;try{save();}catch(e){}return pay;};
  function talkTed(){const i=st();
    if(i===0){set(1);try{save();}catch(e){}
      say([{who:'Stationmaster Ted',text:'Kip! Just the quokka. The harbour master out at Brick Outpost is building a new wharf, and I promised her a load of our bricks.'},
        {who:'Stationmaster Ted',text:'Trouble is, I can’t leave the station. Bring me 10 bricks and I’ll put you on the freight shuttle with them. Ruby’s kilns will sort you out.'}]);return;}
    if(i===1){const n=BQ.brickGet();if(n<NEED){say([{who:'Stationmaster Ted',text:'Got '+n+' so far? Need '+NEED+' for the harbour. The kilns down the main street will get you there.'}]);return;}
      BQ.addBricks(-NEED);try{H().made=(H().made||0)+NEED;}catch(e){}/* handing them over doesn't undo bricks Kip made */
      set(2);open();try{save();}catch(e){}
      say([{who:'Stationmaster Ted',text:'Ten good ones. I’ll load them in the shuttle’s goods van. Here’s your pass: the Outpost shuttle leaves from right here at the station front.'},
        {who:'Stationmaster Ted',text:'Ask for Hattie at the brick wharf. Tell her Ted says the next load is on the 5:15.'}]);return;}
    say([{who:'Stationmaster Ted',text:i===2?'The Outpost shuttle is at the station front. Hattie’s waiting at the brick wharf.':'Hattie sent a postcard: the new wharf is going up a treat. Thanks again, Kip.'}]);}
  function talkHattie(){const i=st();
    if(i===2){const pay=done();open();
      say([{who:'Harbour Master Hattie',text:'Bricks from Ted! You’re a lifesaver, love. That’s the last row of the new wharf sorted.'},
        {who:'Harbour Master Hattie',text:'Come and go as you like now: the shuttle runs back to Brick Town, and our ferry sails home to Rottnest.'},
        {who:'\u{1F49B} Side quest complete',text:Q.title+' · +'+pay+' coins. '+Q.outro}]);return;}
    say([{who:'Harbour Master Hattie',text:(a=>a[Math.random()*a.length|0])(['Mind the crane, love. It swings wider than you’d think.','Barge goes out with the tide. Bricks to half the coast, these days.','Ted still running that station like a Swiss watch? Thought so.'])}]);}
  /* Hattie on the brick wharf (Anime owl in a navy cap and hi-vis), drawn while Kip is at the Outpost */
  let HC=null,lt=performance.now();
  function makeHattie(){if(HC||typeof ANIME_CHARS==='undefined')return;try{const C0=ANIME_CHARS.CAST;const sp=JSON.parse(JSON.stringify(C0.hoot||C0.nonna||C0.bob));sp.name='Hattie';
      sp.acc=Object.assign({},sp.acc,{hivis:true,hat:{k:'captain',c:'#2a3a5a',b:'#f2c230'}});
      const C=ANIME_CHARS.create(sp,{gammaOut:true});C.root.traverse(q=>{q.__pxSkip=1;if(q.isMesh)q.castShadow=true;});C.root.scale.setScalar(1.4*.95/(sp.h||1.6));
      let y=0;try{y=groundY(HAT[0],HAT[1]);}catch(e){}C.root.position.set(HAT[0],y,HAT[1]);C.root.rotation.y=.3;scene.add(C.root);HC=C;}catch(e){console.warn('hattie',e);}}
  setInterval(()=>{try{const here=zoneOf(player.x)==='outpost';if(here&&!HC&&TRIPS.outpost&&TRIPS.outpost.built)makeHattie();
    if(HC){HC.root.visible=here;if(here){const nw=performance.now();HC.update(Math.min(.2,(nw-lt)/1000),0);lt=nw;try{HC.root.position.y=groundY(HAT[0],HAT[1]);}catch(e){}}}}catch(e){}},100);
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(VISIT)return T;const z=zoneOf(player.x);
    if(z==='brk'&&ok()){const t=T.find(t=>t&&t.label==='Talk to Stationmaster Ted');if(t&&st()<3){t.label=st()<2?'Talk to Stationmaster Ted · ❗ an errand':'Talk to Stationmaster Ted';const old=t.act;t.act=()=>{if(st()<3&&(st()>0||ok()))talkTed();else old();};}}
    if(z==='outpost')T.push({x:HAT[0],z:HAT[1],r:2.4,label:st()===2?'🧱 Give Hattie the bricks':'Talk to Harbour Master Hattie',act:talkHattie});}catch(e){}return T;};
  window.__OUTPOSTQ={st,set,talkTed,talkHattie,Q};
}catch(e){console.warn('outpost quest',e);}}
})();
