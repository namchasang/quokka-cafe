// ---------- Fresh Market on Rottnest (Paul, 12 Dec 2026: 'ส่วนขายปลา แก้ให้ขายที่ร้าน fresh market บนเกาะ (สร้างใหม่)') ----------
// Look Lab ?fresh (live since Paul, 13 Dec 2026 "ขึ้นเกมได้: fresh"; ?nofresh = off). A small open market stall near Kip's café: striped awning, a counter
// with fish on ice, produce crates and a FRESH MARKET sign, run by Sandy the gull fishmonger (Anime Character Engine). '🐟 Sell fish ·
// Fresh Market' buys every fish in Kip's bag (CROPS.fish.sell each). The 'Island life' chapter's last step points here when it is on
// (part 188-howto reads window.__FRESH). The stall stands on free island ground 17-34 units from the café, off roads, paths and the beach.
var FRESH_LIVE=true;
const FRESH={on:(FRESH_LIVE||/[?&#]fresh\b/.test(location.search+location.hash))&&!/[?&#]nofresh\b/.test(location.search+location.hash),g:null,x:0,z:0};window.__FRESH=FRESH;
if(FRESH.on)(()=>{
  const grad=(()=>{const d=new Uint8Array([96,96,96,255,176,176,176,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
  const MC={};const M=c=>MC[c]||(MC[c]=new THREE.MeshToonMaterial({color:new THREE.Color(c),gradientMap:grad}));
  const INK=new THREE.MeshBasicMaterial({color:0x2a1a14,side:THREE.BackSide});
  const box=(p,w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?M(c):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m;};
  const onRoad=(x,z)=>{try{const m=IBMAP.toMap(x,z);return IBMAP.onPathMap(m[0],m[1],.6);}catch(e){return false;}};
  const inland=(x,z)=>{try{return IBMAP.landD?IBMAP.landD(x,z)>4:landD(x,z)>4;}catch(e){return true;}};
  const okAt=(x,z)=>{for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){const px=x+i*.9,pz=z+j*.9;if(blocked(px,pz)||onRoad(px,pz)||!inland(px,pz))return false;}return true;};
  function spot(){{const q=IBMAP.gp&&IBMAP.gp('gp_fresh');if(q)return[q.x,q.z];}const o=IW(0,0);for(let r=17;r<=34;r+=1.5)for(let a=0;a<28;a++){const t=a/28*6.283+.4,x=o.x+Math.cos(t)*r,z=o.z+Math.sin(t)*r;if(okAt(x,z))return[x,z];}return null;}
  function sign(txt){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#fdf6e6';x.fillRect(0,0,256,64);x.strokeStyle='#2f6f9a';x.lineWidth=6;x.strokeRect(3,3,250,58);
    x.fillStyle='#2f6f9a';x.font='bold 34px Fredoka, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,34);const t=new THREE.CanvasTexture(c);return t;}
  function build(){const P=spot();if(!P)return false;const [x,z]=P;const g=new THREE.Group();
    [[-1.9,-1],[1.9,-1],[-1.9,1],[1.9,1]].forEach(([a,b])=>box(g,.14,2.4,.14,'#8a5a32',a,1.2,b));
    for(let i=0;i<8;i++)box(g,.52,.08,2.5,i%2?'#ffffff':'#3a7fb8',-1.82+i*.52,2.45,0);/* striped awning */
    box(g,3.8,.9,1.0,'#b87a4a',0,.45,.55);box(g,3.9,.08,1.1,'#7a4a2a',0,.94,.55);/* counter */
    box(g,2.6,.12,.8,'#dff3fb',0,1.02,.55);/* ice tray */
    const fishC=['#8fa8b8','#c8846a','#a8b8c0','#e0a060'];for(let i=0;i<7;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),M(fishC[i%4]));f.scale.set(2.3,.6,.9);f.position.set(-1.1+i*.36,1.12,.45+(i%2)*.2);f.rotation.y=(i%2?.3:-.3);g.add(f);}
    [[-2.6,'#e04a3a'],[2.6,'#f2a23a']].forEach(([a,c])=>{box(g,.9,.5,.7,'#c89a5a',a,.25,.7);for(let k=0;k<5;k++){const v=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),M(c));v.position.set(a-.25+(k%3)*.25,.6,.55+(k>2?.25:0));g.add(v);}});
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.65),new THREE.MeshBasicMaterial({map:sign('FRESH MARKET')}));sg.position.set(0,2.95,1.27);sg.scale.x=-1;g.add(sg);/* the island scene is mirrored */
    g.traverse(c=>{if(c.isMesh&&!c.userData.noInk&&c.geometry.type==='BoxGeometry'){const e=new THREE.Mesh(c.geometry,INK);e.scale.setScalar(1.03);e.userData.noInk=1;c.add(e);}});
    const o=IW(0,0);g.rotation.y=Math.atan2(o.x-x,o.z-z);/* the counter faces the café */{const q=IBMAP.gp&&IBMAP.gp('gp_fresh');if(q)g.rotation.y=q.r;else try{IBMAP.gpSave('gp_fresh',x,z,g.rotation.y);}catch(e){}}
    g.position.set(x,groundY(x,z),z);g.traverse(c=>{c.__islKeep=1;c.__pxSkip=1;});scene.add(g);FRESH.g=g;FRESH.x=x;FRESH.z=z;
    const fx=Math.sin(g.rotation.y),fz=Math.cos(g.rotation.y);FRESH.front=[x+fx*1.9,z+fz*1.9];
    try{colliders.push({x1:x-2.1,x2:x+2.1,z1:z-1.3,z2:z+1.3});}catch(e){}
    try{const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST.mina));sp.name='Sandy';sp.cloth=Object.assign({},sp.cloth,{shirt:'#3a7fb8',apron:'#f4f0e6'});sp.acc=Object.assign({},sp.acc,{scarf:'#f4f0e6'});
      const C=ANIME_CHARS.create(sp,{gammaOut:true});C.root.traverse(q=>{q.__pxSkip=1;q.__islKeep=1;if(q.isMesh)q.castShadow=true;});C.root.scale.setScalar(1.4*.95/(sp.h||1.6));
      C.root.position.set(x-fx*.4,groundY(x,z),z-fz*.4);C.root.rotation.y=g.rotation.y;scene.add(C.root);FRESH.C=C;}catch(e){console.warn('fresh npc',e);}
    return true;}
  function sell(){const n=(S.inv&&S.inv.fish)||0;if(!n){say([{who:'Sandy',text:'G’day, Kip! Fresh fish is my whole life. Catch some round the island and I’ll buy every one.'}]);return;}
    const pay=n*((CROPS.fish&&CROPS.fish.sell)||6);S.inv.fish=0;S.coins+=pay;S.earned=(S.earned||0)+pay;S.howto=S.howto||{};S.howto.soldFish=(S.howto.soldFish||0)+n;save();
    popText('+'+pay+' coins',{x:player.x,y:2.2,z:player.z});say([{who:'Sandy',text:n+' fish, straight off the line! That’s '+pay+' coins. They’ll be on someone’s plate by lunch.'}]);}
  FRESH.sell=sell;
  (function wait(){try{if(running&&typeof IBMAP!=='undefined'&&IBMAP.done&&!FRESH.g){if(build())return;}}catch(e){console.warn('fresh',e);}setTimeout(wait,1500);})();
  let lt=performance.now();setInterval(()=>{try{const vis=zoneOf(camTarget.x)==='island';if(FRESH.g)FRESH.g.visible=vis;if(FRESH.C){FRESH.C.root.visible=vis;const nw=performance.now();FRESH.C.update(Math.min(.2,(nw-lt)/1000),0);lt=nw;}}catch(e){}},100);
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(FRESH.g&&!VISIT&&zoneOf(player.x)==='island'){const n=(S.inv&&S.inv.fish)||0;
      T.push({x:FRESH.front[0],z:FRESH.front[1],r:2,label:'🐟 Sell fish · Fresh Market'+(n?' ('+n+')':''),act:sell});}}catch(e){}return T;};
})();
