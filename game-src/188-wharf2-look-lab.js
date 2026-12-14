// ---------- Rottnest Main Jetty from the Wharf Engine (Paul, 13 Dec 2026: 'ทำ wharf engine สำหรับพัฒนาท่าเรือที่เกาะ rottnest ให้สมจริงและเดินเข้าออกได้จริง') ----------
// Look Lab ?wharf2 (or #wharf2); WHARF2_LIVE turns it on for everyone. The old narrow jetty (part 017 deck + legs, part 023 harbour
// add-ons) hides and the Wharf Engine (lib/engines/wharf/wharf.js, part 188-engine-wharf) builds a real one in its place: it starts at
// the old jetty's shore end and runs out to sea the same way, a shore boardwalk crosses the beach to the lawn (Paul: 'ให้ทางเดินไม้ยาว
// เลยหาดทราย แล้วมาสุดตรงพื้นหญ้า'), then the approach on piles and a T-head with shelter, ticket kiosk, lamps, flag, fish table and a
// pontoon on the tide. Kip walks on it for real: groundY gives the deck / ramp / gangway / pontoon height, blocked() lets him anywhere on
// it except the posts, kiosk and shelter. The ferries tie up along the head (DOCKS move there). Night (NIGHT) lights the lamps, the
// weather wind (wxC.wind) moves the flag. Only on Rottnest.
// Wharf Builder (Paul, 13 Dec 2026: 'ให้ท่าเรือแก้ไขได้ใน wharf builder สามารถย้ายที่ได้ หมุนได้ ตกแต่งได้ แต่ลบไม่ได้เพราะเป็น quest item'):
// '🛠️ Wharf Builder' at the shore end: move it along the coast, turn it, make it longer/shorter, colours (deck, roof, kiosk, flag), decor
// on/off; there is no remove (quest item, 🔒). Saved in S.wharf {dx,da,dl,st,it}. A change that would put the approach or head on land is
// refused. QA: __WHARF2.set({...}) applies a config (returns false if refused), __WHARF2.openB()/closeB().
var WHARF2_LIVE=true;/* live: Paul, 13 Dec 2026 'ขึ้นเกมได้: wharf2' */
const WHARF2={on:(WHARF2_LIVE||/[?&#]wharf2\b/.test(location.search+location.hash))&&!/[?&#]nowharf2\b/.test(location.search+location.hash),W:null};window.__WHARF2=WHARF2;
if(WHARF2.on&&typeof WHARF_ENGINE!=='undefined')(()=>{
  const LEN=11,HL=7,HW=11,WID=3;
  const DEF=()=>({dx:0,da:0,dl:0,st:{},it:{}});
  const cfg=()=>{if(!S.wharf||typeof S.wharf!=='object')S.wharf=DEF();const c=S.wharf;c.st=c.st||{};c.it=c.it||{};return c;};
  const H=(x,z)=>{try{return IBMAP.groundAt(x,z);}catch(e){return -2;}};
  const sea=()=>(typeof SEA4!=='undefined'&&SEA4.L!=null)?SEA4.L:-.09;
  let hidOld=false,_bl0=null;
  function hideOld(){if(hidOld)return;hidOld=true;const J=JETTY,bx1=Math.min(J.x1,J.x2)-1,bx2=Math.max(J.x1,J.x2)+1,hid=[];const wp=new THREE.Vector3();
    scene.traverse(o=>{if(!o.isMesh||o.parent!==scene)return;const g=o.geometry&&o.geometry.parameters;if(!g)return;o.getWorldPosition(wp);const x=wp.x/(scene.scale.x||1),z=wp.z;
      if(x<bx1||x>bx2||z<J.z1-1.2||z>J.z2+1.2)return;
      if((o.geometry.type==='BoxGeometry'&&Math.abs(g.height-.14)<.01&&g.width>J.x2-J.x1-.1)||(o.geometry.type==='CylinderGeometry'&&Math.abs(g.radiusTop-.1)<.01&&Math.abs(g.height-1)<.01)){o.visible=false;hid.push(o);}});
    try{jettyParts.forEach(g=>{if(g){g.visible=false;hid.push(g);}});}catch(e){}WHARF2.hid=hid;}
  /* where the wharf starts for a config: the old jetty's shore end moved dx along the coast, turned da degrees, then slid along its own
     axis to the waterline (0.6 landward like the original) */
  function place(c){const J=JETTY,bx=J.x2+.6,bz=(J.z1+J.z2)/2,a=Math.PI+(c.da||0)*Math.PI/180,dxv=Math.cos(a),dzv=Math.sin(a),px=-dzv,pz=dxv,L=sea()+.05;
    const x=bx+px*(c.dx||0),z=bz+pz*(c.dx||0);const wet=t=>H(x+dxv*t,z+dzv*t)<=L;let t=0;
    if(!wet(0)){while(t<25&&!wet(t))t+=.25;}else{while(t>-25&&wet(t))t-=.25;t+=.25;}
    return {x:x+dxv*(t-.6),z:z+dzv*(t-.6),a};}
  function fits(p,len){const c=Math.cos(p.a),s=Math.sin(p.a),L=sea()-.02;let n=0,bad=0;const at=(lx,lz)=>{n++;if(H(p.x+lx*c-lz*s,p.z+lx*s+lz*c)>L)bad++;};
    for(let lx=4;lx<=len;lx+=1.5)at(lx,0);for(let lx=len;lx<=len+HL;lx+=1.5)for(let lz=-HW/2;lz<=HW/2;lz+=HW/4)at(lx,lz);return bad<=Math.max(1,n*.06);}
  function build(c){c=c||cfg();const p=place(c),len=Math.max(LEN,JETTY.x2-JETTY.x1+2)+(c.dl||0);if(!fits(p,len))return false;
    const stop=(x,z)=>{try{if(IBMAP.landD(x,z)>4.6)return true;const m=IBMAP.toMap(x,z);if(IBMAP.onPathMap(m[0],m[1],.1))return true;}catch(e){}try{return _bl0?_bl0(x,z):false;}catch(e){return false;}};
    const W=WHARF_ENGINE.create({gammaOut:true,heightAt:H,seaLevel:sea(),mirror:true,seed:7});
    W.build({x:p.x,z:p.z,ang:p.a,len,width:WID,deck:.9,beach:6.5,stop,head:{len:HL,width:HW},pontoon:c.it.pontoon!==0,boats:c.it.pontoon===0?0:2,gulls:5,style:c.st,items:c.it});try{localStorage.setItem('qc-wharf-ib',JSON.stringify({x:p.x,z:p.z,ang:p.a,len,width:WID,deck:.9,beach:6.5,head:{len:HL,width:HW},pontoon:c.it.pontoon!==0,boats:c.it.pontoon===0?0:2,style:c.st,items:c.it,sea:sea()}));}catch(e){}/* the Island Builder draws the same wharf (Paul, 14 Dec 2026) */
    W.root.traverse(o=>{o.__islKeep=1;o.__pxSkip=1;});if(WHARF2.W)scene.remove(WHARF2.W.root);scene.add(W.root);WHARF2.W=W;WHARF2.p=p;
    /* ferries tie up along the head: the berth side (away from the pontoon), the end face, then further out */
    try{const L=(lx,lz)=>[p.x+lx*Math.cos(p.a)-lz*Math.sin(p.a),p.z+lx*Math.sin(p.a)+lz*Math.cos(p.a)],r=-(c.da||0)*Math.PI/180;
      const sea0=q=>{try{return IBMAP.landD(q[0],q[1])<.3;}catch(e){return true;}},pick=(a,b)=>{const q=L(a[0],a[1]);return sea0(q)?q:L(b[0],b[1]);};/* every berth hugs the wharf (Paul, 14 Dec 2026: each harbour level adds a boat kind): head berth side, approach berth side, head end, approach far side */
      const D=[[...L(len+HL/2,-(HW/2+1.7)),r],[...pick([len-4.5,-(WID/2+1.5)],[len+HL+3.6,0]),r],[...L(len+HL+3.2,-2.6),r],[...pick([len-10,-(WID/2+1.5)],[len+HL+8.6,3.4]),r]];DOCKS.forEach((d,i)=>{if(D[i]){d[0]=D[i][0];d[1]=D[i][1];d[2]=D[i][2];}});}catch(e){console.warn('wharf2 docks',e);}
    return true;}
  /* Kip on the wharf: its own walk height; posts, kiosk and shelter block, the rest is open */
  const onW=(x,z)=>WHARF2.W&&x<99.5?WHARF2.W.h(x,z):null;
  const _gy=groundY;groundY=function(x,z){const h=onW(x,z);if(h!=null)return h;return _gy(x,z);};
  /* the way on (Paul, 13 Dec 2026: 'จากทราย เดินขึ้นท่าเรือไม่ได้เลย'): the old island's coastline still calls the sand in front of the
     boardwalk 'sea', so a corridor from the boardwalk's end 7 units inland, as wide as the wharf, is blocked only by real colliders */
  const inWay=(x,z)=>{const W=WHARF2.W,p=WHARF2.p;if(!W||!p||x>99.5)return false;const sh=W.spots.shore,SWl=Math.hypot(sh[0]-p.x,sh[1]-p.z)-1.5,c=Math.cos(p.a),s=Math.sin(p.a),dx=x-p.x,dz=z-p.z,lx=dx*c+dz*s,lz=-dx*s+dz*c;
    return lx>=-SWl-7&&lx<=0&&Math.abs(lz)<=WID/2+.7;};
  const hitCol=(x,z)=>{try{for(const o of colliders)if(x>o.x1-.15&&x<o.x2+.15&&z>o.z1-.15&&z<o.z2+.15)return true;}catch(e){}return false;};
  const _bl=blocked;_bl0=_bl;blocked=function(x,z){if(onW(x,z)!=null){for(const s of WHARF2.W.solids)if(Math.hypot(x-s[0],z-s[1])<s[2]+.2)return true;return false;}if(inWay(x,z))return hitCol(x,z);return _bl(x,z);};
  (function wait(){try{if(running&&typeof IBMAP!=='undefined'&&IBMAP.done&&!WHARF2.W){hideOld();if(!build()){S.wharf=DEF();build();}if(WHARF2.W)return;}}catch(e){console.warn('wharf2',e);}setTimeout(wait,1200);})();
  let lt=performance.now();(function loop(){requestAnimationFrame(loop);const W=WHARF2.W;if(!W)return;const nw=performance.now(),dt=Math.min(.1,(nw-lt)/1000);lt=nw;
    let on=true;try{on=zoneOf(camTarget.x)==='island';}catch(e){}W.root.visible=on;if(!on)return;
    try{W.tick(dt,{dark:typeof NIGHT==='number'?NIGHT:0,wind:typeof wxC!=='undefined'?Math.min(1,wxC.wind*1.6):.5});}catch(e){}})();

  /* ---------- Wharf Builder ---------- */
  const SW={deck:['#b08a62','#8a6a4a','#c9a47a','#9a9a92','#6e5a48'],roof:['#3f7d8a','#c8443a','#2f4a6e','#e8e2d4','#3a7a4a'],kiosk:['#c8443a','#2f6fb0','#f2c230','#3a7a4a','#24305a'],flag:['#2f6fb0','#c8443a','#3a9a6a','#f2c230','#6a4a9a']};
  const ITN={shelter:'⛱️ Shelter',kiosk:'🎟️ Kiosk',lamps:'💡 Lamps',flag:'🚩 Flag',fishTable:'🐟 Fish table',crabPots:'🦀 Crab pots',crates:'📦 Crates',lifeRing:'🛟 Life ring',pontoon:'🛶 Pontoon',bunting:'🎏 Bunting',benches:'🪑 Benches',planters:'🪴 Planters',lights:'✨ String lights'};
  const ITD={shelter:1,kiosk:1,lamps:1,flag:1,fishTable:1,crabPots:1,crates:1,lifeRing:1,pontoon:1,bunting:0,benches:0,planters:0,lights:0};
  const css=document.createElement('style');css.textContent='#wbBar{position:fixed;left:8px;right:8px;bottom:8px;z-index:41;background:rgba(20,28,52,.95);border:2px solid #e2c27c;border-radius:14px;padding:8px 10px;color:#f6ecd6;font:600 13px system-ui,sans-serif;max-height:52vh;overflow-y:auto}'+
    '#wbBar .hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}#wbBar .hd b{font-size:15px}#wbBar .lk{font-size:12px;color:#e2c27c;background:#2a3558;border-radius:8px;padding:3px 7px}'+
    '#wbBar .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:5px 0}#wbBar .row>span{min-width:58px;color:#c9d2ea}#wbBar button{border:0;border-radius:9px;padding:7px 10px;background:#2a3558;color:#f6ecd6;font:700 13px system-ui,sans-serif;cursor:pointer}'+
    '#wbBar button.on{background:#e2c27c;color:#1b2440}#wbBar .sw{width:26px;height:26px;padding:0;border-radius:50%;border:2px solid #1b2440}#wbBar .sw.on{border-color:#ffd34d;box-shadow:0 0 0 2px #ffd34d}#wbBar .done{background:#3aa06a;margin-left:auto}#wbBar .msg{color:#ffb4a8;font-size:12px;min-height:15px}';
  document.head.appendChild(css);
  const bar=document.createElement('div');bar.id='wbBar';bar.hidden=true;document.body.appendChild(bar);
  let keepZ=1,msg='';
  const isOn=k=>{const v=cfg().it[k];return v==null?!!ITD[k]:!!v;};
  function render(){const c=cfg();let h='<div class="hd"><b>⚓ Wharf Builder</b><span class="lk">🔒 Quest item · move, turn and decorate (it can’t be removed)</span><button class="done" data-a="done">Done</button></div>';
    h+='<div class="row"><span>Move</span><button data-a="mv-">◀ Along the shore</button><button data-a="mv+">Along the shore ▶</button><span style="min-width:0;margin-left:8px">Turn</span><button data-a="rt-">↺</button><button data-a="rt+">↻</button><span style="min-width:0;margin-left:8px">Length</span><button data-a="ln-">−</button><button data-a="ln+">+</button></div>';
    Object.keys(SW).forEach(k=>{const cur=c.st[k]||SW[k][0];h+='<div class="row"><span>'+({deck:'Deck',roof:'Roof',kiosk:'Kiosk',flag:'Flag'})[k]+'</span>'+SW[k].map(v=>'<button class="sw'+(v===cur?' on':'')+'" style="background:'+v+'" data-a="st" data-k="'+k+'" data-v="'+v+'"></button>').join('')+'</div>';});
    h+='<div class="row"><span>Decor</span>'+Object.keys(ITN).map(k=>'<button class="'+(isOn(k)?'on':'')+'" data-a="it" data-k="'+k+'">'+ITN[k]+'</button>').join('')+'</div>';
    h+='<div class="row"><button data-a="reset">↩ Back to the first look</button><div class="msg">'+msg+'</div></div>';bar.innerHTML=h;}
  function keepKip(){try{const s=WHARF2.W.spots.shore;player.x=s[0];player.z=s[1];}catch(e){}}
  function apply(next){const prev=JSON.stringify(cfg());S.wharf=next;if(!build(next)){S.wharf=JSON.parse(prev);msg='Not there: the wharf has to run out over the water, not onto land.';build(S.wharf);}else msg='';render();try{save();}catch(e){}if(overlay==='wharfb')keepKip();}
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,c=JSON.parse(JSON.stringify(cfg()));
    if(a==='done'){closeB();return;}
    if(a==='mv-'||a==='mv+')c.dx=Math.max(-24,Math.min(24,(c.dx||0)+(a==='mv+'?2:-2)));
    else if(a==='rt-'||a==='rt+')c.da=Math.max(-60,Math.min(60,(c.da||0)+(a==='rt+'?15:-15)));
    else if(a==='ln-'||a==='ln+')c.dl=Math.max(-3,Math.min(14,(c.dl||0)+(a==='ln+'?2:-2)));
    else if(a==='st')c.st[b.dataset.k]=b.dataset.v;
    else if(a==='it'){const k=b.dataset.k;c.it[k]=isOn(k)?0:1;}
    else if(a==='reset'){apply(DEF());return;}
    apply(c);});
  function openB(){if(!running||overlay||!WHARF2.W)return;overlay='wharfb';keepZ=zm;zm=Math.min(3,Math.max(zm,2.6));bar.hidden=false;try{ui.hud.hidden=true;ui.act.hidden=true;}catch(e){}msg='';render();keepKip();}
  function closeB(){bar.hidden=true;if(overlay==='wharfb')overlay=null;zm=keepZ;try{ui.hud.hidden=false;ui.act.hidden=false;}catch(e){}try{save();}catch(e){}}
  WHARF2.openB=openB;WHARF2.closeB=closeB;WHARF2.set=c=>{apply(Object.assign(DEF(),c));return !msg;};
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{const W=WHARF2.W;if(W&&!VISIT&&zoneOf(player.x)==='island'){const s=W.spots.shore;
    T.push({x:s[0],z:s[1],r:1.8,label:'🛠️ Wharf Builder · move, turn, decorate',act:openB});}}catch(e){}return T;};
})();
