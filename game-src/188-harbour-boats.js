// ---------- harbour upgrades add boats, not jetty pieces (Paul, 14 Dec 2026: 'harbour upgrade ไม่ต้องเปลี่ยนหน้าตา wharf แค่เพิ่มประเภทเรือ') ----------
// The Main Jetty is the Wharf Engine's (part 188-wharf2) and its look belongs to the Wharf Builder. Buying a jetty level no longer
// adds the old T-head / shelter / cruise-berth boxes (applyJetty's jettyParts stay hidden); each level brings a new kind of boat to
// the berths instead: berth 2 a fast catamaran, berth 3 an island tour boat, berth 4 a harbour ferry (Vehicle Engine models at the
// old ferry's size, bow +x like it), level 4 the cruise ferry (the old `ship`). Coins, levels and tourist multipliers are unchanged.
// ?harbourold = old behaviour. window.__HBOATS
(()=>{if(/[?&]harbourold\b/.test(location.search))return;const HB2=window.__HBOATS={on:1,swapped:[]};
  const KINDS=[null,['catamaran',{},10.5],['partyboat',{},11],['ferry',{c:'#f6f2e8'},11.5]];let VE=null;
  function model(i){const K=KINDS[i];if(!K||!window.VehicleEngine)return null;try{VE=VE||VehicleEngine.create({scene,gammaOut:true});const v=VE.add(K[0],0,0,K[1]);
      v.g.parent&&v.g.parent.remove(v.g);v.g.position.set(0,0,0);v.g.rotation.set(0,0,0);const w=new THREE.Group();w.add(v.g);w.position.y=.15;w.updateMatrixWorld(true);const bx=new THREE.Box3().setFromObject(v.g);w.scale.setScalar(K[2]/Math.max(1,bx.max.x-bx.min.x));v.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return w;}catch(e){console.warn('hboats',e);return null;}}
  function swap(){for(let i=1;i<ferries.length&&i<KINDS.length;i++){if(HB2.swapped[i])continue;const g=model(i);if(!g)continue;const f=ferries[i];
      f.children.slice().forEach(c=>{c.visible=false;});f.add(g);HB2.swapped[i]=g;}}
  function hideParts(){try{jettyParts.forEach(g=>{if(g)g.visible=false;});}catch(e){}}
  const _aj=applyJetty;applyJetty=function(){const r=_aj.apply(this,arguments);if(window.__WHARF2&&__WHARF2.on!==false)hideParts();swap();return r;};
  thLoad({'Each upgrade brings a new kind of boat to the Main Jetty, and every boat brings more tourists to your café.':'ทุกการอัปเกรดจะมีเรือแบบใหม่มาเทียบท่า Main Jetty และเรือทุกลำพานักท่องเที่ยวมาที่คาเฟ่มากขึ้น',
    'Level 1 · Fast catamaran':'เลเวล 1 · เรือคาตามารันความเร็วสูง','A fast catamaran joins the island ferry. About 50% more tourists each wave.':'เรือคาตามารันลำเร็วมาเทียบท่าคู่กับเรือเฟอร์รี่ นักท่องเที่ยวเพิ่มขึ้นราว 50% ต่อรอบ',
    'Level 2 · Island tour boat':'เลเวล 2 · เรือทัวร์รอบเกาะ','A big tour boat brings sightseers too. About 90% more tourists.':'เรือทัวร์ลำใหญ่พานักท่องเที่ยวมาด้วย นักท่องเที่ยวเพิ่มขึ้นราว 90%',
    'Level 3 · Harbour ferry':'เลเวล 3 · เรือเฟอร์รี่ลำที่สอง','A second big ferry joins the run: more than double the tourists (2.3×), and Kip’s ferry to Fremantle can dock.':'เรือเฟอร์รี่ลำใหญ่ลำที่สองมาวิ่งด้วย นักท่องเที่ยวมากกว่าเดิมเท่าตัว (2.3×) และเรือของ Kip ไป Fremantle เทียบท่าได้',
    'Level 4 · Cruise ferry':'เลเวล 4 · เรือสำราญ'});
  try{const U=SHOPS.jetty;U.desc='Each upgrade brings a new kind of boat to the Main Jetty, and every boat brings more tourists to your café.';
    const N={j1:['Level 1 · Fast catamaran','A fast catamaran joins the island ferry. About 50% more tourists each wave.'],j2:['Level 2 · Island tour boat','A big tour boat brings sightseers too. About 90% more tourists.'],
      j3:['Level 3 · Harbour ferry','A second big ferry joins the run: more than double the tourists (2.3×), and Kip’s ferry to Fremantle can dock.'],j4:['Level 4 · Cruise ferry',null]};
    U.items.forEach(it=>{const n=N[it.id];if(n){it.name=n[0];if(n[1])it.desc=n[1];}});}catch(e){console.warn('hboats text',e);}
  let tries=0;(function wait(){if(typeof running!=='undefined'&&running){try{applyJetty();}catch(e){}return;}if(++tries<600)setTimeout(wait,500);})();})();
