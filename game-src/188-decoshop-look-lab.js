// ---------- Deco Shop on Rottnest (Paul, 13 Dec 2026: 'เพิ่มร้าน deco shop ใน map อยู่ใกล้ๆ fresh market ก็ได้') ----------
// Look Lab ?decoshop (or #decoshop); DECOSHOP_LIVE turns it on for everyone. A little homewares shop a few steps from the Fresh Market:
// cream timber walls, a mint-and-white striped awning, a DECO SHOP sign, shelves of small pieces, and real Deco Kit pieces on show out
// the front (umbrella, bistro set, palm, planter, lantern). Posy the possum runs it (Anime Character Engine). '🛒 Deco Shop' at the
// counter opens the Café Builder's Deco Shop on its own (CAFEB.shopAlone: buy into storage, no builder, no Layouts tab); pieces bought here
// are placed later from the Café Builder's 📦 Stored tab. It stands on free island ground 5-16 units from the Fresh Market stall (off roads,
// paths and the beach), or 18-36 units from the café when the market is off.
var DECOSHOP_LIVE=true;/* live: Paul, 13 Dec 2026 'ขึ้นเกมได้: decoshop' */
const DSHOP={on:(DECOSHOP_LIVE||/[?&#]decoshop\b/.test(location.search+location.hash))&&!/[?&#]nodecoshop\b/.test(location.search+location.hash),g:null,treeR:6};window.__DSHOP=DSHOP;
/* builder trees never stand on the Deco Shop's spot (map coords from the doc's gp_deco piece or where the game last put the shop, qc-gp) */
if(DSHOP.on)try{(IBMAP.docHooks=IBMAP.docHooks||[]).push(doc=>{let c=(doc.props||[]).find(q=>q&&q.k==='gp_deco');if(!c)try{c=JSON.parse(localStorage.getItem('qc-gp')||'{}').gp_deco;}catch(e){}if(!c)c=DSHOP.mapAt&&{x:DSHOP.mapAt[0],z:DSHOP.mapAt[1]};if(!c)return;DSHOP.dropped=[];doc.trees=(doc.trees||[]).filter(q=>{const far=Math.hypot(q.x-c.x,q.z-c.z)>=DSHOP.treeR;if(!far)DSHOP.dropped.push(q.k);return far;});});}catch(e){console.warn('decoshop hook',e);}
if(DSHOP.on)(()=>{
  const grad=(()=>{const d=new Uint8Array([96,96,96,255,176,176,176,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
  const MC={};const M=c=>MC[c]||(MC[c]=new THREE.MeshToonMaterial({color:new THREE.Color(c),gradientMap:grad}));
  const INK=new THREE.MeshBasicMaterial({color:0x2a1a14,side:THREE.BackSide});
  const box=(p,w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?M(c):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m;};
  const onRoad=(x,z)=>{try{const m=IBMAP.toMap(x,z);return IBMAP.onPathMap(m[0],m[1],.6);}catch(e){return false;}};
  const inland=(x,z)=>{try{return IBMAP.landD?IBMAP.landD(x,z)>4:landD(x,z)>4;}catch(e){return true;}};
  const nearFresh=(x,z)=>{const F=window.__FRESH;return F&&F.g&&Math.abs(x-F.x)<3.4&&Math.abs(z-F.z)<3;};
  /* the whole footprint plus its front yard (the display pieces) must be free */
  /* trees placed in the builder stay; keep clear of them (foliage-grown trees are cleared with IBMAP.keepClear once the shop stands) */
  const nearTree=(x,z)=>{try{const m=IBMAP.toMap(x,z);return (IBMAP.doc.trees||[]).some(t=>Math.hypot(t.x-m[0],t.z-m[1])<2.6);}catch(e){return false;}};
  const okAt=(x,z)=>{for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const px=x+i*.9,pz=z+j*.9;if(blocked(px,pz)||onRoad(px,pz)||!inland(px,pz)||nearFresh(px,pz))return false;}return !nearTree(x,z);};
  /* the side the camera looks from (ground plane, scene units): the shop's open front faces it so players see inside */
  const camDir=()=>{try{const sx=scene.scale.x||1,sz=scene.scale.z||1,dx=camera.position.x/sx-camTarget.x,dz=camera.position.z/sz-camTarget.z,l=Math.hypot(dx,dz)||1;return[dx/l,dz/l];}catch(e){return[0,1];}};
  /* best spot: free ground with a road or path a few steps in front (camera side), so the front faces both the walkers and the camera */
  function spot(){{const q=IBMAP.gp&&IBMAP.gp('gp_deco');if(q)return[q.x,q.z];}const F=window.__FRESH,c=camDir(),C=[];
    const add=(x,z)=>{if(!okAt(x,z))return;let p=0;for(let r=3;r<=9;r+=1)if(onRoad(x+c[0]*r,z+c[1]*r)){p=1;break;}C.push([x,z,p]);};
    if(F&&F.g)for(let r=5;r<=16;r+=1)for(let a=0;a<24;a++){const t=a/24*6.283;add(F.x+Math.cos(t)*r,F.z+Math.sin(t)*r);if(C.some(q=>q[2]))break;}
    if(!C.length){const o=IW(0,0);for(let r=18;r<=36;r+=1.5)for(let a=0;a<28;a++){const t=a/28*6.283+1.3;add(o.x+Math.cos(t)*r,o.z+Math.sin(t)*r);}}
    const g=C.find(q=>q[2])||C[0];return g?[g[0],g[1]]:null;}
  function sign(txt){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#fdf6e6';x.fillRect(0,0,256,64);x.strokeStyle='#d0607a';x.lineWidth=6;x.strokeRect(3,3,250,58);
    x.fillStyle='#d0607a';x.font='bold 32px Fredoka, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,34);return new THREE.CanvasTexture(c);}
  function build(){const P=spot();if(!P)return false;const [x,z]=P;const g=new THREE.Group();
    /* the shop: back and side walls, a front with a wide opening, a flat roof with a parapet, a striped awning */
    box(g,4.4,2.6,.16,'#f4ead4',0,1.3,-1.4);[-2.12,2.12].forEach(a=>box(g,.16,2.6,2.9,'#f4ead4',a,1.3,0));
    [-1.75,1.75].forEach(a=>box(g,.9,2.6,.16,'#f4ead4',a,1.3,1.4));box(g,4.4,.5,.16,'#f4ead4',0,2.35,1.4);
    box(g,4.6,.14,3.1,'#8a5a36',0,2.67,0);box(g,4.6,.35,.12,'#e8d8b8',0,2.9,1.5);
    for(let i=0;i<9;i++){const s=box(g,.5,.06,1.1,i%2?'#ffffff':'#7fcfb8',-2.0+i*.5,2.25,1.95);s.rotation.x=.32;}
    box(g,4.4,.06,2.8,'#c9a46a',0,.03,0);/* timber floor */
    box(g,2.2,.95,.6,'#b07a4a',.4,.48,.55);box(g,2.3,.07,.68,'#7a4a2a',.4,.98,.55);/* counter */
    /* shelves on the back wall with little pieces on them */
    [.9,1.5,2.05].forEach((h,k)=>{box(g,3.8,.06,.4,'#8a5a36',0,h,-1.15);
      for(let i=0;i<6;i++){const c=['#f0b7b0','#7fb8e0','#f2c230','#9fe0d6','#e8704a','#b58ad8'][(i+k)%6];
        if((i+k)%3===0){const v=new THREE.Mesh(new THREE.CylinderGeometry(.11,.08,.26,10),M(c));v.position.set(-1.6+i*.64,h+.16,-1.15);g.add(v);}
        else if((i+k)%3===1){const v=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),M(c));v.position.set(-1.6+i*.64,h+.16,-1.15);g.add(v);}
        else box(g,.26,.2,.2,c,-1.6+i*.64,h+.13,-1.15);}});
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.4,.6),new THREE.MeshBasicMaterial({map:sign('DECO SHOP')}));sg.position.set(0,2.95,1.57);sg.scale.x=-1;g.add(sg);/* the island scene is mirrored */
    g.traverse(c=>{if(c.isMesh&&!c.userData.noInk&&c.geometry.type==='BoxGeometry'){const e=new THREE.Mesh(c.geometry,INK);e.scale.setScalar(1.03);e.userData.noInk=1;c.add(e);}});
    /* no display pieces out front (Paul, 13 Dec 2026: 'เอาต้นไม้กับวัตถุหน้า deco shop ออกหน่อย') */
    const cd=camDir();g.rotation.y=Math.atan2(cd[0],cd[1]);{const q=IBMAP.gp&&IBMAP.gp('gp_deco');if(q)g.rotation.y=q.r;else try{IBMAP.gpSave('gp_deco',x,z,g.rotation.y);}catch(e){}}/* the open front faces the camera side (and the path, when spot() found one there) */
    g.position.set(x,groundY(x,z),z);g.traverse(c=>{c.__islKeep=1;c.__pxSkip=1;});scene.add(g);DSHOP.g=g;DSHOP.x=x;DSHOP.z=z;
    try{IBMAP.keepClear(x,z,6.5);}catch(e){}
    /* builder trees on the shop's spot go too: the doc hook below drops them; if some stand here now, rebuild the island once */
    try{const m=IBMAP.toMap(x,z),hit=(IBMAP.doc.trees||[]).some(q=>Math.hypot(q.x-m[0],q.z-m[1])<DSHOP.treeR);if(hit&&!DSHOP.reloaded&&IBMAP.reload){DSHOP.reloaded=1;DSHOP.mapAt=m;setTimeout(()=>{try{IBMAP.reload();}catch(e){}},400);}}catch(e){}/* no foliage trees or grass growing through the shop or its yard */
    const fx=Math.sin(g.rotation.y),fz=Math.cos(g.rotation.y),px=Math.cos(g.rotation.y),pz=-Math.sin(g.rotation.y);
    DSHOP.front=[x+fx*2.6,z+fz*2.6];/* Posy stands out front (Paul, 13 Dec 2026: 'ย้าย npc มาไว้หน้าร้านไว้คุยเพื่อเข้า deco shop ง่ายๆ') */
    /* walls are solid; the front yard stays walkable */
    try{const c=Math.abs(fx)>Math.abs(fz);colliders.push(c?{x1:x-1.6,x2:x+1.6,z1:z-2.3,z2:z+2.3}:{x1:x-2.3,x2:x+2.3,z1:z-1.6,z2:z+1.6});}catch(e){}
    try{const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST.remy));sp.name='Posy';sp.cloth=Object.assign({},sp.cloth,{shirt:'#d0607a',apron:'#7fcfb8'});sp.acc=Object.assign({},sp.acc,{scarf:'#f4f0e6'});
      const C=ANIME_CHARS.create(sp,{gammaOut:true});C.root.traverse(q=>{q.__pxSkip=1;q.__islKeep=1;if(q.isMesh)q.castShadow=true;});C.root.scale.setScalar(1.4*.95/(sp.h||1.6));
      C.root.position.set(x+fx*2.4,groundY(x+fx*2.4,z+fz*2.4),z+fz*2.4);C.root.rotation.y=g.rotation.y;scene.add(C.root);DSHOP.C=C;}catch(e){console.warn('decoshop npc',e);}
    return true;}
  /* Posy talks first (Paul, 13 Dec 2026: 'ให้ posy พูด'): a longer hello on the first visit, then one short line that changes each
     real day, then the shop opens */
  const HELLO=[['Morning, Kip! Three pieces are on special today, 20% off. Have a squiz at the top row.'],
    ['Back again? Tiles just came in: terracotta, Talavera, terrazzo. They go right under your tables.'],
    ['G’day! Bought pieces wait in your café storage. Place them free any time with the Café Builder.'],
    ['Oh, Kip! Customers love a bit of shade. Umbrellas and pergolas are over by the window.'],
    ['Hello, love. Paths and floors are in their own tab now, timber boards to painted tiles.']];
  function greet(){const first=!S.posyMet;S.posyMet=1;try{save();}catch(e){}
    const L=first?[{who:'Posy',text:'Oh! You must be Kip from the café by the jetty. I’m Posy, welcome to the Deco Shop!'},{who:'Posy',text:'Umbrellas, seats, lights, floor tiles… whatever you buy here goes into your café storage.'},{who:'Posy',text:'Then open the Café Builder and pop it out front. Have a look around!'}]
      :[{who:'Posy',text:HELLO[((typeof RDAY==='function'?RDAY():0)%HELLO.length+HELLO.length)%HELLO.length][0]}];
    say(L,open);}
  function open(){if(window.__CAFEB&&__CAFEB.shopAlone&&__CAFEB.shopAlone())return;
    say([{who:'Posy',text:'G’day, Kip! Everything here goes in your café storage. Pop it out front any time with the Café Builder.'}]);}
  DSHOP.open=open;DSHOP.greet=greet;
  /* wait for the island and the Fresh Market (it picks its spot first), then build */
  let tries=0;(function wait(){try{const F=window.__FRESH;if(running&&typeof IBMAP!=='undefined'&&IBMAP.done&&!DSHOP.g&&(!F||!F.on||F.g||tries>20)){if(build())return;}}catch(e){console.warn('decoshop',e);}tries++;setTimeout(wait,1500);})();
  let lt=performance.now();setInterval(()=>{try{const vis=zoneOf(camTarget.x)==='island';if(DSHOP.g)DSHOP.g.visible=vis;if(DSHOP.C){DSHOP.C.root.visible=vis;const nw=performance.now();DSHOP.C.update(Math.min(.2,(nw-lt)/1000),0);lt=nw;}}catch(e){}},100);
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(DSHOP.g&&!VISIT&&zoneOf(player.x)==='island')T.push({x:DSHOP.front[0],z:DSHOP.front[1],r:2,label:'🛒 Deco Shop · talk to Posy',act:greet});}catch(e){}return T;};
})();
