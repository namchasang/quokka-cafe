// ---------- Busy Perth: a dense city in the Perth main map and its edge maps (Look Lab with ?cbd2 / ?edges; Paul, 13 Dec 2026:
// 'perth map กับ edge map ขอตึกเยอะๆ แน่นๆ รถคนเยอะๆ เหมือน Perth CBD ของจริง') ----------
// Adds to the maps of parts 188-cbd2 and 188-edgemaps2 before they are built (their defs are changed, their own code is not):
//   cbd2  a skyline of glass towers behind Perth Station (three rows north of the walkable city, a gap in the middle for the
//         Northbridge gate), towers at the east end and by the quay, a taxi rank and buses at the station forecourt,
//         11 cars and buses on the two streets, footpaths for a crowd (walkers, joggers, cyclists, people sitting).
//   cnb   Northbridge as a real street map (ground + Life, it was an indoor floor with nobody in it): taller shopfronts, a
//         mid-rise row behind the lanes, James Street with traffic, a crowd in the lanes.
//   cep   apartment towers round East Perth Cove and along its east side, Royal Street with traffic, more joggers and cyclists.
//   ckp   Kings Park stays a park: more people (walkers, joggers, picnics, people sitting on the lawns), no buildings.
// Every building stands outside the streets and the walkable paths; trees that would sit inside a new building are dropped.
// ?nodense = the maps as before. Graphics Low builds one tower row and fewer people.
var PERTHDENSE_LIVE=false;
const PDENSE={on:!/[?&#]nodense\b/.test(location.search+location.hash)&&typeof EDGES!=='undefined'&&EDGES.on};
window.__PDENSE=PDENSE;
if(PDENSE.on)(()=>{try{
  const q=()=>String((typeof GFX!=='undefined'&&GFX.level)||'high').toLowerCase()[0];
  const GL=['#86a8c4','#5f87a8','#9ab8c8','#4e6878','#7aa0b0','#a8c0cc','#3e5a6e'],FR=['#c8d2d8','#d8d0c0','#9aa4ac','#e8e4dc','#6e7880'];
  const r0=s=>()=>{s=(s*16807)%2147483647;return s/2147483647;};
  const inBox=(x,z,b,m)=>x>b[0]-(m||0)&&x<b[2]+(m||0)&&z>b[1]-(m||0)&&z<b[3]+(m||0);
  /* run extra(C) right after a map's own build; mutate its def first */
  const after=(k,prep,extra)=>{const C=EDGES.maps[k];if(!C||!C.d||typeof TRIP_BUILD==='undefined'||!TRIP_BUILD[k])return;try{prep&&prep(C,C.d);}catch(e){console.warn('dense prep',k,e);}
    const b0=TRIP_BUILD[k];TRIP_BUILD[k]=function(G,K){const r=b0.apply(this,arguments);try{extra(C);}catch(e){console.warn('dense',k,e);}try{C.R.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;});}catch(e){}console.log('DENSE '+k+' '+(C.denseN||0)+' buildings');return r;};};
  /* a tower / slab / mid-rise from the Building Kit; boxes kept for the tree filter */
  const tower=(C,o)=>{const r=C.rnd||(C.rnd=r0(o.x*31+o.z*17+7|0||5));const st=o.style||'tower';
    const op=Object.assign({rot:0,style:st,glass:GL[(r()*GL.length)|0],frame:FR[(r()*FR.length)|0],crown:['flat','stepped','slant','flat','spire'][(r()*5)|0],podium:st==='tower'&&r()<.6,bands:r()<.4},o);
    try{C.BK.build(op);}catch(e){return;}if(o.solid!==false)C.solid(o.x-o.w/2-.3,o.z-o.d/2-.3,o.x+o.w/2+.3,o.z+o.d/2+.3);C.denseN=(C.denseN||0)+1;};
  const dropTrees=(d,boxes)=>{if(d.trees&&d.trees.length)d.trees=d.trees.filter(t=>!boxes.some(b=>inBox(t.x,t.z,b,1.2)));};
  const addLife=(d,o)=>{d.life=Object.assign({},d.life||{},o);};
  const drive=(C,N,kinds,roads)=>kinds.forEach((k,i)=>{const v=C.veh(k,0,0,{});try{if(v)C.V.drive(v,N,{road:roads[i%roads.length],t:((i*.173)+.05)%1,dir:i%2?1:-1,speed:/bus/.test(k)?2.2:2.6+(i%3)*.4});}catch(e){}});

  /* ======================= Perth CBD (cbd2) ======================= */
  {const SKY=[];const low=q()==='l';
    /* three rows of towers behind the station (z -30 is the edge of the walkable city); x -5..5 stays open for the Northbridge gate */
    [[-34,6,[3,6],['heritage','slab','tower']],[-43,8,[12,22],['tower','slab']],[-53,9,[18,30],['tower']]].forEach(([z,d,fl,styles],ri)=>{if(low&&ri)return;const r=r0(ri*97+11);
      for(let x=-27;x<=52;){const w=6+r()*3;const cx=x+w/2;if(cx>-6&&cx<6){x=6;continue;}const st=styles[(r()*styles.length)|0];
        SKY.push({x:cx,z,w,d,floors:st==='heritage'?3:Math.round(fl[0]+r()*(fl[1]-fl[0])),style:st,wall:['#e8d4a8','#d8c8b0','#c8b49a'][(r()*3)|0],roof:'flat',windows:'round'});x+=w+.8+r()*.8;}});
    /* the east end (behind the old city) and two towers by the quay */
    SKY.push({x:54,z:-22,w:7,d:8,floors:20,style:'tower'},{x:54,z:-12,w:7,d:7,floors:14,style:'slab'},{x:54,z:7.5,w:6,d:6,floors:11,style:'tower'},
      {x:46.5,z:7.2,w:5,d:4.6,floors:16,style:'tower',podium:false},{x:-20,z:7.5,w:6,d:3.6,floors:9,style:'slab'});
    after('cbd2',(C,d)=>{
      d.paths=(d.paths||[]).concat([{pts:[[-29,-5.4],[47,-5.4]],w:1.2},{pts:[[-29,-1],[47,-1]],w:1.2},{pts:[[-29,-24],[20,-24]],w:1.1},{pts:[[20,-26.2],[47,-26.2]],w:1.6},
        {pts:[[-10.9,-21],[-10.9,-5.6]],w:1.6},{pts:[[17.3,-21],[17.3,-5.6]],w:1.6},{pts:[[0,-29],[0,-24.5]],w:1.6},{pts:[[49,-26],[49,4]],w:1.2}]);
      addLife(d,low?{walker:40,jogger:5,cyclist:3}:{walker:70,jogger:10,cyclist:8,sitter:8});
      dropTrees(d,SKY.map(o=>[o.x-o.w/2,o.z-o.d/2,o.x+o.w/2,o.z+o.d/2]));},
    C=>{SKY.forEach(o=>tower(C,o));
      /* city paving under the new blocks (the station forecourt, the tower rows, the east end), so the towers stand in the city, not on lawn */
      {const pv=C.tex(128,128,(x)=>{x.fillStyle='#cfc8ba';x.fillRect(0,0,128,128);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=`hsl(38,10%,${72+((i*5+j*3)%5)*2}%)`;x.fillRect(i*16+1,j*16+1,14,14);}},44,17);
        const m=new THREE.MeshLambertMaterial({map:pv});C.plane(C.R,88,33.5,m,13,.009,-43.25);const m2=new THREE.MeshLambertMaterial({map:pv.clone()});m2.map.needsUpdate=true;m2.map.repeat.set(4,19);C.plane(C.R,8,38,m2,55,.009,-7.5);}
      /* taxi rank and buses at the station forecourt (parked) */[24,27.4,30.8,34.2].forEach(x=>C.veh('taxi',x,-27.8,{rot:0}));C.veh('citybus',42,-27.8,{rot:0});C.prop('sign',21.6,-29.2,{text:['TAXI'],w:1.2});
      /* more traffic on the two streets (the part already runs 5) */if(C.N)drive(C,C.N,low?['taxi','hatch','sedan']:['taxi','hatch','sedan','van','taxi','citybus','ute','suv','taxi'],[0,1,0]);});}

  /* ======================= Perth · Northbridge (cnb) ======================= */
  {const ROWS=[];const r=r0(41);for(let x=-44;x<=44;x+=7.4)ROWS.push({x,z:-45,w:6.8,d:7,floors:4+((r()*5)|0),style:r()<.5?'flats':'slab',wall:['#c8a47a','#b8746a','#d8c08a','#9aa4ac'][(r()*4)|0],roof:'flat'});
    after('cnb',(C,d)=>{d.indoor=false;d.palette={g0:'#6e7a50',g1:'#7a8458',g2:'#868c60',g3:'#929466',g4:'#9e9c6e',dry:'#a89a72',path:'#8a8278',pathE:'#6e6860',gravel:'#8a8278',rock:'#8a8378'};
      d.fol={tuft:0,flower:0,bush:0,tree:0};d.keepOut=()=>true;/* cobbles everywhere: nothing grows */d.paths=(d.paths||[]).concat([{pts:[[-44,-24],[44,-24]],w:1.6},{pts:[[-44,-10],[44,-10]],w:1.6},{pts:[[-44,8],[44,8]],w:1.6},{pts:[[-44,23.5],[44,23.5]],w:1.4},{pts:[[0,-40],[0,40]],w:1.6},{pts:[[-20,-28],[-20,24]],w:1.2},{pts:[[24,-28],[24,24]],w:1.2}]);
      addLife(d,q()==='l'?{walker:40,cyclist:3}:{walker:80,jogger:4,cyclist:6,sitter:10});},
    C=>{ROWS.forEach(o=>tower(C,o));
      try{const RG=new THREE.Group();C.R.add(RG);const N=RoadEngine.create({scene:RG,heightAt:()=>0,smooth:true,gammaOut:true,roundabouts:false});N.road([[-50,19.5],[50,19.5]],{type:'street',footpath:true});N.build();RG.traverse(o=>{o.__pxSkip=1;});
        drive(C,N,['taxi','hatch','sedan','van','taxi','ute','citybus'],[0]);for(let x=-40;x<=40;x+=8)if(Math.abs(x)>4)C.veh(['sedan','hatch','taxi','pipmini'][(x/8+5)|0%4],x,22.3,{rot:0});}catch(e){console.warn('cnb road',e);}});}

  /* ======================= Perth · East Perth Cove (cep) ======================= */
  {const T=[];const r=r0(73);for(let x=-44;x<=44;x+=8.5)T.push({x,z:-48,w:7.2,d:6,floors:8+((r()*10)|0),style:r()<.5?'slab':'tower'});
    [[42,-28],[42,-15],[42,-2],[-42,-28],[-42,-14]].forEach(([x,z])=>T.push({x,z,w:6,d:8,floors:6+((r()*8)|0),style:'flats',wall:['#e8e2d4','#c8d8e0','#f2e2c8'][(r()*3)|0],roof:'flat'}));
    after('cep',(C,d)=>{dropTrees(d,T.map(o=>[o.x-o.w/2,o.z-o.d/2,o.x+o.w/2,o.z+o.d/2]).concat([[-50,36.5,50,44]]));
      d.paths=(d.paths||[]).concat([{pts:[[-46,35.4],[46,35.4]],w:1.4},{pts:[[-12,-24],[20,-24]],w:1.6},{pts:[[36,-34],[36,26]],w:1.2},{pts:[[-34,-34],[-34,14]],w:1.2}]);
      addLife(d,q()==='l'?{walker:20,jogger:6,cyclist:3}:{walker:40,jogger:12,cyclist:8,sitter:6});},
    C=>{T.forEach(o=>tower(C,o));
      try{const RG=new THREE.Group();C.R.add(RG);const N=RoadEngine.create({scene:RG,heightAt:()=>0,smooth:true,gammaOut:true,roundabouts:false});N.road([[-52,40],[52,40]],{type:'street',footpath:true});N.build();RG.traverse(o=>{o.__pxSkip=1;});
        drive(C,N,['sedan','taxi','hatch','suv','van','citybus'],[0]);}catch(e){console.warn('cep road',e);}});}

  /* ======================= Perth · Kings Park (ckp): a busy park, no buildings ======================= */
  after('ckp',(C,d)=>{d.paths=(d.paths||[]).concat([{pts:[[46,-20],[20,-24],[-10,-36],[-40,-30]],w:1.4},{pts:[[-40,10],[-14,16],[20,14],[44,18]],w:1.4},{pts:[[-30,-26],[-40,10]],w:1.2}]);
    addLife(d,q()==='l'?{walker:18,jogger:4}:{walker:36,jogger:8,cyclist:4,sitter:10,picnic:6});},()=>{});
}catch(e){console.error('perthdense',e);}})();
