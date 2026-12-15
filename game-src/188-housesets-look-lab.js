// ---------- Kip's home styles (gem house sets) ----------
// Paul, 14 Dec 2026: 'ทำ shed แบบต่างๆ ขายเป็น gem มีทรงหลายๆ แบบ ทั้ง french riviera, english cottage, queenslanders house หรือ australian modern
// townhouse ลองใช้ engine กับ blender ช่วยกันออกแบบ แต่ละเซทขายรวมเฟอนิเจอเข้าชุด'. Look Lab `?housesets` (HOUSES_LIVE in part 188-garage).
// Four Blender houses (tools/blender/house-sets.py -> lib/models/shop/hs_*.glb, game units, body 3.6 x 2.8 like the shed) replace the
// Garden Engine shed wherever it is built as a home (prop('shed',{home:true}): the Quokka Shed at the farm and Kip's Home by the café),
// so the room, the door, the sign and the collider stay the same. The house shown = `GAR.houseNow()` (owned choice S.garage.house from the
// server's set_hs_* rows, or the session preview GAR.housePv). Each set's furniture is Deco Kit 'g_' pieces (part 188-garage) for the room;
// beds, seats, the cottage range, the ice chest and the kitchen island work like the room's own pieces (QSHED.FUN). window.__HOUSES
(function(){
  if(typeof GARDEN_ENGINE==='undefined'||!GARDEN_ENGINE.create)return;
  const G=()=>window.__GARAGE;
  const HS=window.__HOUSES={built:0};
  const cur=()=>{try{return G()&&G().houseNow?G().houseNow():null;}catch(e){return null;}};HS.cur=cur;
  const _create=GARDEN_ENGINE.create;
  GARDEN_ENGINE.create=function(o){const E=_create.apply(this,arguments),_prop=E.prop;
    E.prop=function(kind,op){const id=kind==='shed'&&op&&op.home?cur():null;if(!id||!G()||!G().inst)return _prop.apply(this,arguments);
      const g=new THREE.Group();g.name='house:'+id;g.userData.house=id;const sc=(op.w||3.6)/3.6;
      G().inst(id).then(m=>{m.scale.set(-sc,sc,sc);/* the game scene is mirrored: turn the house back so it stands as in the showroom */m.traverse(q=>{q.__pxSkip=1;q.__islKeep=1;if(q.isMesh&&!q.userData.ink){q.castShadow=true;q.receiveShadow=true;}});g.add(m);HS.built++;}).catch(e=>console.warn('house',e));
      return g;};
    return E;};
  /* rebuild both doors' outsides when the choice changes */
  function rebuild(){try{QSHED.buildShed&&QSHED.buildShed();}catch(e){}try{const H=window.__KIPHOME;if(H&&H.g&&H.build)H.build();}catch(e){}}
  HS.rebuild=rebuild;
  const wait=()=>{if(!G()){setTimeout(wait,500);return;}const prev=G().onHouse;G().onHouse=()=>{try{prev&&prev();}catch(e){}rebuild();};
    /* an owned house shows once the server says so (qc_me arrives after the island is built) */
    let last=null;setInterval(()=>{const c=cur();if(c!==last){const was=last;last=c;if(was!==null||c)rebuild();}},2000);};
  wait();
  /* the furniture works like the room's own pieces */
  const funs=()=>{try{const F=QSHED.FUN,K=DECOKIT.KINDS;if(!F||!F.BED){setTimeout(funs,800);return;}
    Object.keys(K).forEach(k=>{const f=K[k].fun;if(!f)return;if(f==='bed')F.BED.add(k);else if(f==='seat')F.SEAT.add(k);
      else if(F.ACT){const A={fridge:'kfridge',stove:'kstove',coffee:'kcoffee'}[f];if(A&&F.ACT[A])F.ACT[k]=F.ACT[A];}});}catch(e){setTimeout(funs,800);}};
  setTimeout(funs,1500);
})();
