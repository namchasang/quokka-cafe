// ---------- Map 2: big map + minimap like the preview Paul approved (13 Dec 2026: 'เอา map and minimap preview ขึ้นเกมได้ สวยแล้วครับ') ----------
// Preview artifact KNXKuX4ZCLHLEmECS5dgD2. Each map is a straight-down picture of the live zone (zoneSnap, made once per zone and
// session, Rottnest again after the Island Builder), Rottnest's sea repainted from the island's own coast field (IBMAP.landD).
// Signs come from the real tap targets (buildTargets) every 2 s: people, shops, stations, ferries, plaques, things to do...
// Big map: inside #mapOv (Back, fast travel and the other old buttons stay), drag/scroll/pinch, tap a sign for its name, Filter
// chips + legend (hidden kinds saved as qc-map2-hide), Kip arrow and quest pin. Minimap: a canvas in the HUD 2 wood ring, north up,
// Kip in the middle, the quest pin or an arrow on the rim. Old pictures stay until a zone's picture is ready. ?nomap2 = old maps.
var MAP2_LIVE=true;/* live: Paul, 13 Dec 2026 */
const MAP2={on:MAP2_LIVE&&!/[?&#]nomap2\b/.test(location.search+location.hash),pic:{},busy:false};window.__MAP2=MAP2;
if(MAP2.on)(()=>{
  const CAT={cafe:['☕','#c8793a',"Kip's café"],quest:['❗','#e2463c','New quest'],npc:['💬','#f2a93b','People to talk to'],shop:['🛍️','#3fa36b','Shops and food'],
    ferry:['⛴️','#2f86b0','Ferries and boats'],train:['🚆','#6b5bd6','Train station'],bus:['🚌','#3d6ea8','Bus stop'],ride:['🚐','#8a5a33','Rides and roads out'],
    sight:['📷','#d4563a','Sights and plaques'],fish:['🎣','#2a7fd0','Fishing spots'],act:['🎣','#1f9a95','Things to do'],farm:['🌱','#5f9e3f','Veggie plots'],lot:['🏠','#9a7b5a','For sale'],mail:['✉️','#b05a8a','Mailbox']};
  const ORDER=['cafe','train','ferry','quest','shop','npc','sight','fish','act','ride','lot','mail'],NOLABEL=new Set(['bus','farm']);
  let hidden=new Set(['bus']);try{const h=JSON.parse(localStorage.getItem('qc-map2-hide')||'null');if(Array.isArray(h))hidden=new Set(h);}catch(e){}
  const saveHide=()=>{try{localStorage.setItem('qc-map2-hide',JSON.stringify([...hidden]));}catch(e){}};
  const NAMES={island:'Rottnest Island',freo:'Fremantle',srp:'Serpentine Falls',brk:'Brick Town',farm:'Quokka Farm'};
  const zname=z=>{try{if(NAMES[z])return NAMES[z];if(typeof TOWN_NAME!=='undefined'&&TOWN_NAME[z])return TOWN_NAME[z];if(typeof ZN!=='undefined'&&ZN[z])return ZN[z];if(ZONE_DEF[z]&&ZONE_DEF[z].title)return ZONE_DEF[z].title;}catch(e){}return 'Map';};
  /* ---- which kind of sign a tap target is, and a short name for it ---- */
  function cat(l){const L=l.toLowerCase();
    if(/^say hi|litter|café builder|wants a |restoration board|^ride bike|^walk|^stop the|^nap|^cast/.test(L))return null;
    if(/^🎣|^fish /.test(L))return 'fish';/* fishing pins: the Serpentine camp sign marks its group (part 188-fishsign) */
    if(/^make |café hq/.test(L))return 'cafe';if(l.startsWith('❗'))return 'quest';
    if(L.startsWith('talk to'))return /gus/.test(L)?'ferry':'npc';
    if(/bus stop|quokka express/.test(L))return 'bus';if(/station|train/.test(L))return 'train';
    if(/sail back|ferr|boat sales|ticket office/.test(L))return 'ferry';if(/marlo|^drive to|^ride home/.test(L))return 'ride';
    if(/plant seeds|^water |^harvest/.test(L))return 'farm';if(/for sale/.test(L))return 'lot';if(/mail/.test(L))return 'mail';
    if(/prison|ferris/.test(L))return 'sight';
    if(/^visit|store|shop|vintage|food box|bakery|market|· shop/.test(L))return 'shop';
    if(/snorkel|swim|campfire|tent|quad|marshmallow|hammock|seal|birds|tunnel|brickworks|wreck|fossick|haul|chop wood|fish/.test(L))return 'act';
    return 'sight';}
  const FIX={'Read stone':'Old stone','Check mail':'Mailbox','Lie in the hammock':'Hammock','Use the lookout binoculars':'Lookout','Take a photo at the sign':'Photo sign',
    'Look through the seal viewer':'Seal viewer','Take the tunnel tour':'Tunnel tour','Snorkel out to the wreck':'Wreck dive','Watch the fur seals':'Fur seals',
    'Sail back to Rottnest':'Ferry to Rottnest','Ride home with Marlo':"Marlo's van",'Swim in the falls pool':'Falls pool','Roast a marshmallow':'Marshmallows','Ride the quad bike':'Quad bike','For sale':'House for sale','Gus':'Captain Gus'};
  function nm(l){l=l.replace(/^[❗🌱🚪🎟️🪓🐟🚜🎨📋🧭]+\s*/u,'');['Talk to ','Visit ','Read the plaque: ','Read the ','Look through the binoculars · ','Snorkel at ','Shop at the ','Enter '].forEach(p=>{if(l.startsWith(p))l=l.slice(p.length);});
    l=l.replace(/ · .*$/,'').replace(/ \((the bus|opens|locked|new)[^)]*\)/,'').trim();if(!l)return '';l=l[0].toUpperCase()+l.slice(1);return FIX[l]||l;}
  /* ---- the picture of a zone ---- */
  function bounds(z){try{const B=ZONE_B(z);return B&&isFinite(B.x1)?B:null;}catch(e){return null;}}
  function bake(z){const B=bounds(z);if(!B||typeof zoneSnap!=='function')return null;const isl=z==='island';
    const W=isl?1600:1400,H=Math.min(1800,Math.round(W*(B.z2-B.z1)/(B.x2-B.x1)));let snap=null;
    try{snap=zoneSnap(B,W,H);}catch(e){snap=null;}if(!snap)return null;
    let c=snap,bb=[0,0,W,H];
    if(isl){let ok=false;try{ok=typeof IBMAP!=='undefined'&&IBMAP.done&&typeof IBMAP.landD==='function';}catch(e){}
      c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');const src=snap.getContext('2d').getImageData(0,0,W,H).data,out=x.createImageData(W,H),o=out.data;
      let x0=W,y0=H,x1=0,y1=0;const dx=(B.x2-B.x1)/W,dz=(B.z2-B.z1)/H;
      for(let py=0;py<H;py++){const wz=B.z1+(py+.5)*dz;for(let px=0;px<W;px++){const wx=B.x2-(px+.5)*dx;/* mirrored, like the island's own map */
        const k=(py*W+px)*4,s=(py*W+(W-1-px))*4;let d=ok?IBMAP.landD(wx,wz):1;
        if(d>0){o[k]=Math.min(255,src[s]*1.04);o[k+1]=Math.min(255,src[s+1]*1.06);o[k+2]=src[s+2];o[k+3]=255;if(px<x0)x0=px;if(px>x1)x1=px;if(py<y0)y0=py;if(py>y1)y1=py;}
        else if(d>-.9){o[k]=245;o[k+1]=232;o[k+2]=196;o[k+3]=255;}
        else{const t=Math.min(1,(-d-.9)/22),w=(Math.sin(-d*1.7)>.93&&-d<9)?.3:0;o[k]=(150*(1-t)+52*t)*(1-w)+255*w;o[k+1]=(226*(1-t)+150*t)*(1-w)+255*w;o[k+2]=(238*(1-t)+196*t)*(1-w)+255*w;o[k+3]=255;}}}
      x.putImageData(out,0,0);if(x1>x0){const m=70;bb=[Math.max(0,x0-m),Math.max(0,y0-m),Math.min(W,x1+m),Math.min(H,y1+m)];}}
    return {z,c,B,W,H,mir:isl,bb,t:Date.now()};}
  function picOf(z,now){const p=MAP2.pic[z];if(p)return p;if(!now)return null;const r=bake(z);if(r)MAP2.pic[z]=r;return r;}
  /* Rottnest's picture is made again after the Island Builder changes the island */
  try{const _rl=IBMAP.reload;IBMAP.reload=function(){const r=_rl.apply(this,arguments);delete MAP2.pic.island;return r;};}catch(e){}
  const P=(p,x,z)=>{const m=mapper(p.W,p.H,p.mir?MM:p.B);return[m.X(x),m.Z(z)];};
  /* ---- signs of the zone Kip is in ---- */
  let marks=[],markT=0,markZ=null;
  function readMarks(z,p){const B=p.B;let T=[];try{T=buildTargets();}catch(e){}const M=[],farm=[],cafe=[];
    T.forEach(t=>{if(!t||!isFinite(t.x)||t.x<B.x1||t.x>B.x2||t.z<B.z1||t.z>B.z2)return;const l=String(typeof t.label==='function'?'':t.label||'');const c=cat(l);if(!c)return;
      if(c==='fish'&&window.__FISHSIGN&&!__FISHSIGN.show(z))return;const [X,Y]=P(p,t.x,t.z);if(c==='farm'){farm.push([X,Y]);return;}if(c==='cafe'){cafe.push([X,Y]);return;}
      const n=c==='bus'?'Bus stop':c==='fish'&&window.__FISHSIGN?__FISHSIGN.name(l):nm(l);if(!n)return;if(M.some(m=>m.c===c&&m.n===n&&Math.abs(m.x-X)+Math.abs(m.y-Y)<30))return;M.push({c,n,x:X,y:Y});});
    const avg=(L,c,n)=>{if(L.length)M.push({c,n,x:L.reduce((a,q)=>a+q[0],0)/L.length,y:L.reduce((a,q)=>a+q[1],0)/L.length});};
    avg(cafe,'cafe',"Kip's Quokka Cafe");avg(farm,'farm','Veggie plots');return M;}
  function curMarks(z,p){const n=performance.now();if(markZ!==z||n-markT>2000){marks=readMarks(z,p);markT=n;markZ=z;}return marks;}
  /* ---- drawing helpers ---- */
  function badge(x,c,X,Y,r){const C=CAT[c];x.beginPath();x.arc(X,Y+r*.12,r,0,6.283);x.fillStyle='rgba(0,0,0,.28)';x.fill();x.beginPath();x.arc(X,Y,r,0,6.283);x.fillStyle=C[1];x.fill();x.lineWidth=r*.2;x.strokeStyle='#fff';x.stroke();
    x.font=Math.round(r*1.05)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(C[0],X,Y+r*.05);}
  function pill(x,t,X,Y,f,area){x.font=(area?'700 ':'600 ')+f+'px Fredoka,Mitr,sans-serif';const w=x.measureText(t).width+f*1.1,h=f*1.55;
    if(area){x.lineJoin='round';x.lineWidth=f*.32;x.strokeStyle='rgba(60,35,15,.85)';x.textAlign='center';x.textBaseline='middle';x.strokeText(t,X,Y);x.fillStyle='#fff3c8';x.fillText(t,X,Y);return[X-w/2,Y-h/2,w,h];}
    x.fillStyle='rgba(255,250,240,.94)';x.strokeStyle='#b07a45';x.lineWidth=Math.max(1.5,f*.13);x.beginPath();if(x.roundRect)x.roundRect(X-w/2,Y-h/2,w,h,h/2);else x.rect(X-w/2,Y-h/2,w,h);x.fill();x.stroke();
    x.fillStyle='#3d2717';x.textAlign='center';x.textBaseline='middle';x.fillText(t,X,Y+.5);return[X-w/2,Y-h/2,w,h];}
  function arrow(x,X,Y,r,a){x.save();x.translate(X,Y);x.rotate(a);x.beginPath();x.moveTo(0,-r);x.lineTo(r*.8,r*.8);x.lineTo(0,r*.35);x.lineTo(-r*.8,r*.8);x.closePath();x.fillStyle='#ff8a1e';x.strokeStyle='#fff';x.lineWidth=r*.22;x.lineJoin='round';x.stroke();x.fill();x.restore();}
  function pin(x,X,Y,r){x.save();x.translate(X,Y);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-r*1.1,-r*1.2,-r,-r*2.4,0,-r*2.4);x.bezierCurveTo(r,-r*2.4,r*1.1,-r*1.2,0,0);x.fillStyle='#e2463c';x.fill();x.lineWidth=r*.2;x.strokeStyle='#fff';x.stroke();x.beginPath();x.arc(0,-r*1.55,r*.42,0,6.283);x.fillStyle='#fff';x.fill();x.restore();}
  const hit=(a,b)=>a[0]<b[0]+b[2]&&b[0]<a[0]+a[2]&&a[1]<b[1]+b[3]&&b[1]<a[1]+a[3];
  /* heading of Kip on the picture (screen angle, 0 = up) */
  let hx=0,hz=-1,lx=null,lz=null;
  function heading(p){try{if(lx!==null){const dx=player.x-lx,dz=player.z-lz;if(dx*dx+dz*dz>1e-4){const l=Math.hypot(dx,dz);hx=dx/l;hz=dz/l;}}lx=player.x;lz=player.z;}catch(e){}
    const a=P(p,player.x,player.z),b=P(p,player.x+hx,player.z+hz);return Math.atan2(b[0]-a[0],-(b[1]-a[1]));}
  const goal=()=>{try{return typeof curQuest!=='undefined'&&curQuest&&isFinite(curQuest.x)?curQuest:null;}catch(e){return null;}};
  /* ---- CSS ---- */
  const css=document.createElement('style');css.textContent=`
#mapOv .card.m2on>*:not(.m2):not(#mapBack):not(.btns){display:none!important}
#mapOv .card:not(.m2on)>.m2{display:none!important}
#mapOv .card.m2on{width:min(1180px,96vw)!important;max-width:none!important;padding-top:calc(var(--h2u,1px)*54)!important}
#mapOv .card.m2on .h2tab{display:none!important}
/* a window in the middle of the screen, only as tall as the map; the legend never scrolls (Paul, 13 Dec 2026) */
#mapOv:has(.card.m2on){place-items:center!important;padding:30px 12px 12px!important;overflow:auto!important}
#mapOv .card.m2on{height:auto!important;overflow:visible!important;border-radius:20px!important;margin:auto!important;padding-bottom:12px!important}
#mapOv .card.m2on .btns{margin-top:8px!important}
#mapOv .card.m2on .m2side{max-height:none!important;overflow:visible!important;gap:4px!important}
#mapOv .card.m2on .m2lg{padding:3px 8px!important;font-size:13px!important}
#mapOv .card.m2on .m2lg i{width:22px!important;height:22px!important;font-size:12px!important}
.m2{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:14px;font-family:Fredoka,Mitr,sans-serif;color:#4a3020}
@media (max-width:820px),(max-height:520px){.m2{grid-template-columns:1fr}.m2 .m2side{display:none}}
.m2 .m2tab{position:absolute;left:18px;top:calc(var(--h2u,1px)*-26);display:flex;align-items:baseline;gap:10px;padding:7px 26px 8px 16px;border-radius:14px 28px 28px 14px;background:linear-gradient(#b7814b,#8e5a2c);color:#fff7e0;text-shadow:0 2px 0 #5a3414;font:700 calc(var(--h2u,1px)*26)/1 Fredoka,Mitr,sans-serif;box-shadow:0 4px 0 #5a3414,0 6px 12px rgba(0,0,0,.25);z-index:3}
.m2 .m2tab small{font:500 13px Fredoka,Mitr,sans-serif;opacity:.85;text-shadow:none}
.m2wrap{position:relative;border-radius:14px;overflow:hidden;box-shadow:inset 0 0 0 3px #e2cfa8;touch-action:none;height:min(66vh,700px)}
@media (max-height:520px){.m2wrap{height:calc(100vh - 150px)}}
.m2wrap canvas{display:block;width:100%;height:100%;cursor:grab}
.m2zoom{position:absolute;right:10px;top:58px;display:grid;gap:6px}
.m2zoom button,.m2f{border:3px solid #a8703f;background:#fdf6e7;color:#6e4220;cursor:pointer;box-shadow:0 2px 0 #6e4220;font:700 18px/1 Fredoka,sans-serif}
.m2zoom button{width:38px;height:38px;border-radius:50%;padding:0}
.m2f{position:absolute;left:78px;top:16px;display:flex;align-items:center;gap:6px;padding:8px 16px;border-radius:999px;font:600 15px Fredoka,Mitr,sans-serif}
.m2f.act{background:linear-gradient(#ffe28a,#f5b93c);border-color:#c2861e}
.m2comp{position:absolute;left:12px;top:10px;width:56px;height:56px;pointer-events:none}
.m2pan{position:absolute;left:12px;top:72px;width:min(300px,calc(100% - 24px));max-height:calc(100% - 86px);overflow:auto;background:linear-gradient(#fffaf0,#f7ebd1);border:3px solid #c09060;border-radius:16px;box-shadow:0 4px 0 #8a5a30,0 10px 24px rgba(0,0,0,.3);padding:12px;z-index:2}
.m2pan[hidden]{display:none}.m2pan h4{margin:0 0 8px;font:700 16px Fredoka,Mitr,sans-serif;display:flex;justify-content:space-between;align-items:center;color:#3d2717}
.m2pan h4 button{border:0;background:#8e5a2c;color:#fff;width:30px;height:30px;border-radius:50%;font:700 15px Fredoka,sans-serif;cursor:pointer}
.m2chips{display:flex;flex-wrap:wrap;gap:6px}.m2chip{display:flex;align-items:center;gap:6px;padding:6px 12px 6px 6px;border-radius:999px;border:2px solid #e2cfa8;background:#fffaf0;font:600 14px Fredoka,Mitr,sans-serif;cursor:pointer;color:#4a3020}
.m2chip i,.m2lg i{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:14px;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.25);flex:none}
.m2chip.off,.m2lg.off{opacity:.42}.m2chip.off{text-decoration:line-through}
.m2row{display:flex;gap:8px;margin-top:10px}.m2row button{flex:1;padding:8px;border-radius:999px;border:2px solid #c9a77a;background:#fffaf0;font:600 14px Fredoka,Mitr,sans-serif;color:#6e4220;cursor:pointer}
.m2tip{position:absolute;pointer-events:none;background:#25324d;color:#fff;border-radius:10px;padding:6px 10px;font:600 13px Fredoka,Mitr,sans-serif;white-space:nowrap;transform:translate(-50%,-130%);box-shadow:0 4px 10px rgba(0,0,0,.3);z-index:3}
.m2tip[hidden]{display:none}
.m2side{display:grid;gap:6px;align-content:start;max-height:min(66vh,700px);overflow:auto}
.m2lg{display:grid;grid-template-columns:30px 1fr auto;align-items:center;gap:8px;padding:6px 10px;border-radius:12px;background:#fffaf0;border:2px solid #ecdbb8;cursor:pointer;font:600 14px Fredoka,Mitr,sans-serif;user-select:none}
.m2lg span{color:#8a6a4a;font-size:12px}
.m2goal{grid-column:1/-1;margin:2px 0 0;font:600 14px Fredoka,Mitr,sans-serif;color:#2f6f9a}
.m2wait{position:absolute;inset:0;display:grid;place-items:center;font:600 16px Fredoka,Mitr,sans-serif;color:#fff;text-shadow:0 1px 3px #000;background:rgba(40,70,90,.35)}
#m2mini{position:absolute;inset:calc(var(--h2u,1px)*9);width:calc(100% - var(--h2u,1px)*18);height:calc(100% - var(--h2u,1px)*18);border-radius:50%;cursor:pointer;pointer-events:auto}
#h2ring.m2has canvas#mm{visibility:hidden}
`;document.head.appendChild(css);
  /* ---- minimap in the HUD 2 ring ---- */
  let mini=null,mx=null;
  function mountMini(){const ring=document.getElementById('h2ring');if(!ring)return false;mini=document.createElement('canvas');mini.id='m2mini';mx=mini.getContext('2d');
    ring.insertBefore(mini,ring.querySelector('.n'));mini.addEventListener('click',()=>{try{openMap();}catch(e){}});return true;}
  function drawMini(){if(!mini)return;const ring=mini.parentElement;let z=null;try{z=zoneOf(player.x);}catch(e){}const p=z&&MAP2.pic[z];
    const RD=z==='silkarena'&&window.__RAIDRUN&&window.__RAIDRUN.core&&window.__RAIDRUN.mini?window.__RAIDRUN:null;/* the raid draws its own arena map (raid.js mini) */
    ring.classList.toggle('m2has',!!(p||RD));if(!p&&!RD)return;const r=mini.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),S=Math.round(r.width*d);if(!S)return;if(mini.width!==S){mini.width=mini.height=S;}
    if(RD&&RD.mini(mx,S,yaw))return;
    const R=S/2,units=z==='island'?46:36,ppu=p.W/(p.B.x2-p.B.x1),s=S/(units*ppu);const [kx,ky]=P(p,player.x,player.z);
    mx.save();mx.clearRect(0,0,S,S);mx.beginPath();mx.arc(R,R,R,0,6.283);mx.clip();mx.fillStyle=z==='island'?'#3496c4':'#6e8a6a';mx.fillRect(0,0,S,S);
    mx.imageSmoothingQuality='high';mx.drawImage(p.c,R-kx*s,R-ky*s,p.W*s,p.H*s);
    const M=curMarks(z,p).filter(m=>!hidden.has(m.c)).sort((a,b)=>ORDER.indexOf(a.c)-ORDER.indexOf(b.c)),rb=S*.062;
    const G=[];M.forEach(m=>{const X=R+(m.x-kx)*s,Y=R+(m.y-ky)*s;if(Math.hypot(X-R,Y-R)>R-rb)return;if(G.some(g=>Math.hypot(g[0]-X,g[1]-Y)<rb*1.5))return;G.push([X,Y]);badge(mx,m.c,X,Y,m.c==='bus'||m.c==='farm'?rb*.7:rb);});
    const g=goal();if(g){const [gx,gy]=P(p,g.x,g.z);const X=R+(gx-kx)*s,Y=R+(gy-ky)*s;if(Math.hypot(X-R,Y-R)<R-rb*1.8)pin(mx,X,Y,rb*.9);
      else{const a=Math.atan2(Y-R,X-R);mx.save();mx.translate(R+Math.cos(a)*(R-rb*1.6),R+Math.sin(a)*(R-rb*1.6));mx.rotate(a+Math.PI/2);mx.beginPath();mx.moveTo(0,-rb*1.1);mx.lineTo(rb*.9,rb*.7);mx.lineTo(-rb*.9,rb*.7);mx.closePath();mx.fillStyle='#e2463c';mx.strokeStyle='#fff';mx.lineWidth=rb*.25;mx.stroke();mx.fill();mx.restore();}}
    arrow(mx,R,R,rb*1.15,heading(p));mx.restore();}
  /* ---- big map inside #mapOv ---- */
  let ui=null,view={s:1,x:0,y:0},bz=null,fitDone=false;
  function buildUI(card){const w=document.createElement('div');w.className='m2';
    w.innerHTML='<div class="m2tab"><span class="t"></span><small class="s"></small></div><div><div class="m2wrap"><canvas></canvas>'+
      '<svg class="m2comp" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="#fbf3e2" stroke="#7a4a22" stroke-width="3"/><path d="M32 8l7 24h-14z" fill="#e2463c"/><path d="M32 56l-7-24h14z" fill="#b9a58a"/><text x="32" y="22" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="11" fill="#fff">N</text></svg>'+
      '<div class="m2zoom"><button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="fit" aria-label="Fit" style="font-size:14px">⤢</button></div>'+
      '<button type="button" class="m2f" aria-expanded="false">⚲ Filter <span class="fc"></span></button><div class="m2pan" hidden><h4>Show on the map <button type="button" class="fx" aria-label="Close">✕</button></h4><div class="m2chips"></div><div class="m2row"><button type="button" class="fa">Show all</button><button type="button" class="fn">Hide all</button></div></div>'+
      '<div class="m2tip" hidden></div><div class="m2wait" hidden>Drawing the map…</div></div><p class="m2goal"></p></div><div class="m2side"></div>';
    card.insertBefore(w,card.querySelector('.btns'));
    const c=w.querySelector('canvas'),wrap=w.querySelector('.m2wrap'),tip=w.querySelector('.m2tip'),pan=w.querySelector('.m2pan'),fb=w.querySelector('.m2f');
    ui={w,c,x:c.getContext('2d'),wrap,tip,pan,fb};
    fb.onclick=()=>{pan.hidden=!pan.hidden;fb.setAttribute('aria-expanded',String(!pan.hidden));};w.querySelector('.fx').onclick=()=>{pan.hidden=true;};
    w.querySelector('.fa').onclick=()=>{hidden.clear();saveHide();refresh();};w.querySelector('.fn').onclick=()=>{Object.keys(CAT).forEach(k=>hidden.add(k));saveHide();refresh();};
    w.querySelectorAll('.m2zoom button').forEach(b=>b.onclick=()=>{const z=b.dataset.z;if(z==='fit'){fit();draw();}else zoomAt(z==='in'?1.35:1/1.35,c.width/2,c.height/2);});
    const pts=new Map();let moved=0;
    c.addEventListener('wheel',e=>{e.preventDefault();const d=devicePixelRatio||1,r=c.getBoundingClientRect();zoomAt(Math.exp(-e.deltaY*.0015),(e.clientX-r.left)*d,(e.clientY-r.top)*d);},{passive:false});
    c.addEventListener('pointerdown',e=>{e.stopPropagation();try{c.setPointerCapture(e.pointerId);}catch(_){}pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;});
    c.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const d=devicePixelRatio||1,p=pts.get(e.pointerId);
      if(pts.size===2){const o=[...pts.values()];const a=Math.hypot(o[0][0]-o[1][0],o[0][1]-o[1][1]);pts.set(e.pointerId,[e.clientX,e.clientY]);const q=[...pts.values()];const b=Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]);const r=c.getBoundingClientRect();if(a>0)zoomAt(b/a,((q[0][0]+q[1][0])/2-r.left)*d,((q[0][1]+q[1][1])/2-r.top)*d);moved+=10;return;}
      view.x+=(e.clientX-p[0])*d;view.y+=(e.clientY-p[1])*d;moved+=Math.abs(e.clientX-p[0])+Math.abs(e.clientY-p[1]);pts.set(e.pointerId,[e.clientX,e.clientY]);draw();});
    const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(moved<6&&!pts.size)tapAt(e);};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',e=>pts.delete(e.pointerId));
    addEventListener('resize',()=>{if(ui&&!ui.w.closest('.overlay').hidden){fit();draw();}});}
  function tapAt(e){const p=MAP2.pic[bz];if(!p)return;const d=devicePixelRatio||1,r=ui.c.getBoundingClientRect(),X=(e.clientX-r.left)*d,Y=(e.clientY-r.top)*d;
    const M=curMarks(bz,p).filter(m=>!hidden.has(m.c));let best=null,bd=24*d;M.forEach(m=>{const q=Math.hypot(view.x+m.x*view.s-X,view.y+m.y*view.s-Y);if(q<bd){bd=q;best=m;}});
    if(!best){ui.tip.hidden=true;return;}const near=M.filter(m=>m.c===best.c&&Math.hypot((m.x-best.x)*view.s,(m.y-best.y)*view.s)<26*d).map(m=>m.n).filter((v,i,a)=>a.indexOf(v)===i);
    ui.tip.textContent=CAT[best.c][0]+' '+near.join(' · ');ui.tip.hidden=false;ui.tip.style.left=(view.x+best.x*view.s)/d+'px';ui.tip.style.top=(view.y+best.y*view.s)/d-6+'px';
    clearTimeout(tapAt.t);tapAt.t=setTimeout(()=>{ui.tip.hidden=true;},3500);}
  function size(){const r=ui.wrap.getBoundingClientRect(),d=devicePixelRatio||1;ui.c.width=Math.max(10,Math.round(r.width*d));ui.c.height=Math.max(10,Math.round(r.height*d));}
  function fit(){const p=MAP2.pic[bz];if(!p)return;size();const [x0,y0,x1,y1]=p.bb,w=x1-x0,h=y1-y0;const s=Math.min(ui.c.width/w,ui.c.height/h);view={s,x:(ui.c.width-w*s)/2-x0*s,y:(ui.c.height-h*s)/2-y0*s};}
  function zoomAt(f,cx,cy){const p=MAP2.pic[bz];if(!p)return;const [x0,y0,x1,y1]=p.bb;const mn=Math.min(ui.c.width/(x1-x0),ui.c.height/(y1-y0))*.8;const ns=Math.max(mn,Math.min(5,view.s*f));f=ns/view.s;view.x=cx-(cx-view.x)*f;view.y=cy-(cy-view.y)*f;view.s=ns;draw();}
  function draw(){const p=MAP2.pic[bz];if(!ui||!p)return;const x=ui.x,d=devicePixelRatio||1;x.setTransform(1,0,0,1,0,0);x.fillStyle=p.mir?'#3496c4':'#7a8f74';x.fillRect(0,0,ui.c.width,ui.c.height);
    x.imageSmoothingQuality='high';x.drawImage(p.c,view.x,view.y,p.W*view.s,p.H*view.s);
    const Q=(a,b)=>[view.x+a*view.s,view.y+b*view.s],r=Math.max(11,Math.min(19,9+view.s*8))*d,f=Math.round(12.5*d),boxes=[];
    const M=curMarks(bz,p).filter(m=>!hidden.has(m.c)).sort((a,b)=>(a.c==='bus')-(b.c==='bus'));
    const G=[];M.forEach(m=>{const [X,Y]=Q(m.x,m.y);const g=G.find(g=>g.c===m.c&&Math.hypot(g.X-X,g.Y-Y)<r*1.6);if(g){g.n++;}else G.push({c:m.c,X,Y,n:1,m});});
    const shown=new Set();G.forEach(g=>{badge(x,g.c,g.X,g.Y,NOLABEL.has(g.c)?r*.72:r);if(g.n>1){x.beginPath();x.arc(g.X+r*.8,g.Y-r*.8,r*.5,0,6.283);x.fillStyle='#25324d';x.fill();x.fillStyle='#fff';x.font='700 '+Math.round(r*.62)+'px Fredoka,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(g.n,g.X+r*.8,g.Y-r*.78);}else shown.add(g.m);});
    M.filter(m=>!NOLABEL.has(m.c)&&shown.has(m)).sort((a,b)=>ORDER.indexOf(a.c)-ORDER.indexOf(b.c)).forEach(m=>{const [X,Y]=Q(m.x,m.y);x.font='600 '+f+'px Fredoka,Mitr,sans-serif';const w=x.measureText(m.n).width+f*1.1,h=f*1.55,bb=[X-w/2,Y+r+3*d,w,h];if(boxes.some(q=>hit(q,bb)))return;boxes.push(bb);pill(x,m.n,X,Y+r+3*d+h/2,f);});
    const g=goal();if(g&&g.x>=p.B.x1&&g.x<=p.B.x2){const [gx,gy]=P(p,g.x,g.z),[X,Y]=Q(gx,gy);pin(x,X,Y-r*.2,r*.95);}
    try{const [kx,ky]=P(p,player.x,player.z),[X,Y]=Q(kx,ky);arrow(x,X,Y,r*1.1,heading(p));}catch(e){}}
  function legend(){const p=MAP2.pic[bz],side=ui.w.querySelector('.m2side'),chips=ui.w.querySelector('.m2chips');if(!p){side.innerHTML='';chips.innerHTML='';return;}
    const n={};curMarks(bz,p).forEach(m=>n[m.c]=(n[m.c]||0)+1);const ks=Object.keys(CAT).filter(k=>n[k]);
    side.innerHTML='<div class="m2lg" style="cursor:default"><i style="background:#fff3e0"><svg viewBox="-12 -12 24 24" width="18" height="18"><path d="M0-10L8 8 0 3.5-8 8z" fill="#ff8a1e" stroke="#fff" stroke-width="2"/></svg></i><b style="font-weight:600">Kip (you)</b><span></span></div><div class="m2lg" style="cursor:default"><i style="background:#fff3e0"><svg viewBox="-12 -26 24 28" width="16" height="18"><path d="M0 0C-11-12-10-24 0-24S11-12 0 0z" fill="#e2463c" stroke="#fff" stroke-width="2"/><circle cy="-15" r="4" fill="#fff"/></svg></i><b style="font-weight:600">Quest goal</b><span></span></div>';
    chips.innerHTML='';const tr=s=>typeof trS==='function'?trS(s):s;
    ks.forEach(k=>{const d=document.createElement('div');d.className='m2lg'+(hidden.has(k)?' off':'');d.innerHTML='<i style="background:'+CAT[k][1]+'">'+CAT[k][0]+'</i><b style="font-weight:600"></b><span>'+n[k]+'</span>';d.querySelector('b').textContent=tr(CAT[k][2]);d.onclick=()=>tog(k);side.appendChild(d);
      const b=document.createElement('button');b.type='button';b.className='m2chip'+(hidden.has(k)?' off':'');b.innerHTML='<i style="background:'+CAT[k][1]+'">'+CAT[k][0]+'</i>';b.append(tr(CAT[k][2]));b.onclick=()=>tog(k);chips.appendChild(b);});
    const off=ks.filter(k=>hidden.has(k)).length;ui.fb.querySelector('.fc').textContent=off?'· '+(ks.length-off)+'/'+ks.length:'';ui.fb.classList.toggle('act',off>0);}
  function tog(k){hidden.has(k)?hidden.delete(k):hidden.add(k);saveHide();refresh();}
  function refresh(){if(!ui)return;legend();draw();drawMini();}
  function show(z){const card=document.querySelector('#mapOv .card');if(!card)return;if(!ui)buildUI(card);card.classList.add('m2on');bz=z;
    ui.w.querySelector('.m2tab .t').textContent=(typeof trS==='function'?trS(zname(z)):zname(z));ui.w.querySelector('.m2tab .s').textContent='';
    const g=goal();ui.w.querySelector('.m2goal').textContent=g&&g.label?'📍 '+(typeof trS==='function'?trS(g.label):g.label):'';
    ui.tip.hidden=true;const wait=ui.w.querySelector('.m2wait');
    const go=()=>{wait.hidden=true;requestAnimationFrame(()=>{fit();refresh();});};
    if(MAP2.pic[z])go();else{wait.hidden=false;setTimeout(()=>{const p=picOf(z,true);if(!p){card.classList.remove('m2on');return;}markZ=null;go();},60);}}
  function supported(z){try{return !VISIT&&!!bounds(z)&&typeof mapMode!=='undefined';}catch(e){return false;}}
  {const _om=openMap;openMap=function(){const r=_om.apply(this,arguments);try{if(overlay==='map'){const z=zoneOf(player.x);const card=document.querySelector('#mapOv .card');
      if(supported(z))show(z);else if(card)card.classList.remove('m2on');}}catch(e){console.error(e);}return r;};}
  /* other modes of the old map page (Perth / world map, fast travel) show the old page */
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#mapOv .btns button');if(b&&!/mapBack/.test(b.id||'')){const card=document.querySelector('#mapOv .card');if(card&&b.id!=='ftGo'&&!(b.id==='mapPerth'&&window.__WM2&&__WM2.on)/* the World map opens over its own page: never fall back to the old island picture (Paul, 13 Dec 2026: 'หน้าเนี่ย ไม่ได้ใช้แล้ว เอาออก') */){card.classList.remove('m2on');/* back to the island view (Perth map pressed twice): new map again, never the old one (Paul, 13 Dec 2026) */setTimeout(()=>{try{if(overlay==='map'&&mapMode==='zone'){const z=zoneOf(player.x);if(supported(z))show(z);}}catch(e){}},0);}}},true);
  /* ---- make each zone's picture once Kip is there and the game is calm ---- */
  setInterval(()=>{try{if(!running||VISIT||overlay||transit||MAP2.busy)return;const z=zoneOf(player.x);if(!bounds(z)||MAP2.pic[z])return;
      if(z==='island'){let ok=false;try{ok=IBMAP.done;}catch(e){}if(!ok)return;}
      if(!MAP2.seen||MAP2.seen.z!==z){MAP2.seen={z,t:performance.now()};return;}if(performance.now()-MAP2.seen.t<4000)return;
      MAP2.busy=true;try{picOf(z,true);markZ=null;}finally{MAP2.busy=false;}}catch(e){MAP2.busy=false;}},1500);
  if(!mountMini()){let n=0;const t=setInterval(()=>{if(mountMini()||++n>40)clearInterval(t);},500);}
  (function loop(){try{if(running&&!overlay)drawMini();}catch(e){}setTimeout(loop,120);})();
  MAP2.show=show;MAP2.marks=z=>{const p=picOf(z,true);return p?readMarks(z,p):[];};MAP2.bake=picOf;MAP2.hidden=hidden;
})();
