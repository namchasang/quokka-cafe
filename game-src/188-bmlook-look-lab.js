// ---------- Rottnest drawn like the Island Builder (Look Lab ?bmlook, Paul 5 Dec 2026) ----------
// Paul: 'map ในเกมมันไม่สวยเท่า builder เลย แก้ได้ไม๊ ถ้าแก้ไม่ได้ลบเลย แล้วเอา map ใน island builder มาใช้แทนเลย'.
// The game drew the island's land with the engines but kept its own sea (SEA4: a seabed and beach from the old island, foam, a dark
// tideline) and repainted the grass (lushisland). Here the island is drawn the way the builder draws it:
//  - the Terrain Engine draws the beaches and the seabed itself (IslandMap landOnly off, part 188-ibmap);
//  - its own Water Sea instance made like the builder's (ground:null, the builder's wave run-up and wet sand), over the builder heights;
//  - the lush ground repaint is off (part 188-lushisland), so grass and sand are the Terrain Engine's own, like the builder.
// SEA4 still runs for gameplay (sea level, boats, fishing, swimming); only its water and seabed meshes hide on Rottnest.
/* close-up ground detail like the camp's (Look Lab ?grounddetail, Paul 6 Dec 2026: 'ทำเลย') */
var GDETAIL_LIVE=true/* live (Paul, 6 Dec 2026: 'ขึ้นเกมได้'); ?nodetail = off */,GDETAIL=(GDETAIL_LIVE||/[?&#]grounddetail\b/.test(location.search+location.hash))&&!/[?&#]nodetail\b/.test(location.search+location.hash);
if(typeof BMLOOK!=='undefined'&&BMLOOK)(()=>{
  const BM={on:true};window.__BMLOOK=BM;let sea=null,st=null;const sd=new THREE.Vector3(),sc=new THREE.Color(),sk=new THREE.Color();
  function build(){const I=IBMAP.I,K=IBMAP.K,CX=IBMAP.CX,CZ=IBMAP.CZ,L=SEA4.L,R=130/K;
    const hAt=(xw,z)=>{const m=IBMAP.toMap(-xw,z);return I.heightAt(m[0],m[1])/K;};
    const B={x0:-(CX+R),z0:CZ-R,w:2*R,h:2*R};
    const gq=String((typeof GFX!=='undefined'&&GFX.level)||'').toLowerCase();
    sea=WaterSea.create({renderer,scene,camera,heightAt:hAt,bounds:B,heightRes:gq.startsWith('l')?[384,384]:[640,640],ground:null,level:L,run:.2,wetScale:.3,/* a little run-up on the sand, never across the lawn */size:B.w,meshSize:260,
      meshSeg:gq.startsWith('l')?160:gq.startsWith('m')?240:360});
    sea.mesh.name='bmSea';sea.mesh.__islKeep=1;sea.mesh.visible=false;BM.sea=sea;console.log('BMLOOK sea built');}
  function pre(){if(!sea)return;const on=scene.scale.x<0&&zoneOf(camTarget.x)==='island';
    if(on!==st){st=on;sea.mesh.visible=on;}if(!on)return;
    [SEA4.sea&&SEA4.sea.mesh,SEA4.bed,SEA4.bed2].forEach(o=>{if(o)o.visible=false;});
    sd.copy(sun.position).sub(sun.target.position);sd.x*=scene.scale.x;sc.copy(sun.color).multiplyScalar(sun.intensity);sk.copy(hemi.color).multiplyScalar(hemi.intensity);try{sea.setSun(sd,sc,sk);sea.setQuality(SEA4.q);}catch(e){}
    const stp=260/360;sea.mesh.position.set(Math.round(camTarget.x/stp)*stp,0,Math.round(camTarget.z/stp)*stp);sea.pre(performance.now()/1000);}
  (function wait(){if(typeof IBMAP==='undefined'||!IBMAP.done||typeof SEA4==='undefined'||!SEA4.pre||!SEA4.sea||typeof WaterSea==='undefined'){setTimeout(wait,400);return;}
    /* no grass on the ground (Paul, 6 Dec 2026: 'ทำไมยังไม่เอาหญ้าที่พื้นออกใน map rottnest'): the lush part that switched the tall grass off
       does not run with this look, so every small ground plant layer goes off here: tufts, flowers, wildflowers, reeds, heath, litter and
       falling leaves; the terrain's pebbles too. Bushes, saplings and trees stay (they come from the builder map). */
    try{const F=IBMAP.I.E&&IBMAP.I.E.fol;if(F&&F.setLayer)['tufts','flowers','wildflowers','reeds','heath','litter','fallingleaves'].forEach(n=>{try{F.setLayer(n,false);}catch(e){}});
      const T=IBMAP.I.E&&IBMAP.I.E.terr;if(T&&T.setLayer){T.setLayer('pebbles',false);if(GDETAIL)T.setLayer('detail',true);}}catch(e){}
    if(!IBMAP.__bmGrassHook&&IBMAP.reload){IBMAP.__bmGrassHook=1;const r0=IBMAP.reload;IBMAP.reload=function(){const v=r0.apply(this,arguments);setTimeout(function k(){try{if(!IBMAP.done)return setTimeout(k,500);const F=IBMAP.I.E.fol;['tufts','flowers','wildflowers','reeds','heath','litter','fallingleaves'].forEach(n=>F.setLayer(n,false));if(GDETAIL)IBMAP.I.E.terr.setLayer('detail',true);}catch(e){}},500);return v;};}
    try{build();}catch(e){console.error('bmlook',e);return;}SEA4.sea.pre=()=>{};/* the old sea's render pass is not drawn any more: skip it (speed on phones) */const p0=SEA4.pre;SEA4.pre=function(){p0();try{pre();}catch(e){}};})();
})();
