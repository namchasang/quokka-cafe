// ---------- Side quest 'Gone Fishing' (Paul, 13 Dec 2026: 'ระบบรองให้เป็น side quest ทั้งหมด') ----------
// Fishing, Gus's boats and selling fish left Island life (main) and live here: talk to Gus (he lends the rod, part 188-rod-from-gus),
// take a boat out, catch a fish, sell fish at the Fresh Market. Moved on only by this part (chk false). ?nogofish = off.
(()=>{if(/[?&#]nogofish\b/.test(location.search+location.hash))return;
  const ID='gofish',HW=()=>{S.howto=S.howto||{};return S.howto;};
  const gusAt=()=>{try{return[gus.mesh.position.x,gus.mesh.position.z];}catch(e){return null;}};
  const freshAt=()=>{try{const F=window.__FRESH;return F&&F.on&&F.front?[F.front[0],F.front[1]]:null;}catch(e){return null;}};
  const Q={id:ID,title:'Gone Fishing',giver:'Gus',coins:60,zone:'island',mood:'heart',
    desc:'Gus has lent Kip his old rod. Take one of his boats out, land a fish and sell it to Sandy at the Fresh Market.',
    steps:[{l:'Talk to Gus at the Main Jetty',tp:gusAt},{l:'Take a boat out (Talk to Gus · boats)',tp:gusAt},{l:'Catch a fish (Fish here at the water, or from the boat)',tp:()=>null},{l:'Sell fish at the Fresh Market',tp:freshAt}],
    outro:'Sandy says your fish is the freshest on the island. Gus’s boats and the fishing spots are yours any time.'};
  Q.steps.forEach(s=>{s.zone='island';s.chk=()=>false;});SIDEQ.push(Q);
  const done=[()=>!!S.rodGus,()=>!!HW().boat,()=>Object.keys(S.fdex||{}).some(k=>S.fdex[k]>0),()=>(HW().soldFish||0)>0];
  setInterval(()=>{try{if(!running||VISIT)return;S.sq=S.sq||{};let i=S.sq[ID]||0;if(i>=Q.steps.length)return;let moved=false;
    while(i<Q.steps.length&&done[i]()){i++;moved=true;}if(!moved)return;S.sq[ID]=i;
    if(i>=Q.steps.length){const pay=rw(Q.coins);S.coins+=pay;if(S.track==='sq_'+ID)S.track=null;if(!overlay&&!dlgOpen())say([{who:'💛 Side quest complete',text:Q.title+' · +'+pay+' coins. '+Q.outro}]);else toast('Side quest complete: '+Q.title+' · +'+pay,3);}
    save();}catch(e){}},1500);
  const _tg=sqTarget;sqTarget=function(id){if(id!==ID)return _tg.apply(this,arguments);const s=Q.steps[(S.sq&&S.sq[ID])||0];const P=s&&s.tp();return P?{x:P[0],z:P[1],label:s.l}:null;};
  window.__GOFISH=Q;
})();
