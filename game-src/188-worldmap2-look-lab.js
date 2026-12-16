// ---------- World map 2: the modular world map (Look Lab ?worldmap2; brief quokka-worldmap-modular-20261213) ----------
// Paul, 13 Dec 2026: 'พอกด minimap แล้วแก้ปุ่ม perth map เป็น world map จากนั้นให้โชว์ภาพ world map ใหม่แบบ modular'.
// Tap the minimap -> the big map -> its 'Perth map' button reads 'World map' and opens this map. Everything on it is read from the
// world registry (part 188-world-registry, window.__WORLD): every module is a tile (towns, stations, sub-maps, edge maps, Brick Outpost),
// edge maps sit on the side of their parent that their gate faces (EDGES.gates sides n/s/e/w), stations sit beside their town, and the
// links are drawn from the modules' gates and the rail lines (RAIL2.LOOP, RAIL2.BR): train, Brick Town shuttle line, ferries, road,
// doors and edge walks. Each tile shows Open / locked (Perth Pass or a quest) / Soon, and 'You are here' on Kip's map.
// A flat, cosy 2D card map (SVG), so it costs nothing to draw and never touches the game's renderer. Tap a tile for its card.
// Look Lab: WORLDMAP2_LIVE=false; ?worldmap2 turns it on (add &edges to see the edge maps). window.__WM2 (open, close, layout, pick).
var WORLDMAP2_LIVE=true;/* live 13 Dec 2026, Paul: "ขึ้นเกมได้: World map แบบภาพวาด สำหรับผู้เล่นทั่วไป" */
/* GM accounts always get World map 2 and can jump anywhere from it (Paul, 13 Dec 2026: 'ของ account GM ให้กดที่ world map นี้แล้วไปที่เมืองไหนใน map ก็ได้') */
const WM2_GM=()=>{try{return typeof isGM==='function'&&isGM();}catch(e){return false;}};
const WM2={on:(WORLDMAP2_LIVE||WM2_GM()||/[?&#]worldmap2\b/.test(location.search+location.hash))&&typeof WREG!=='undefined'&&WREG.on};window.__WM2=WM2;
if(WM2.on)(()=>{try{
  const T=(f,d)=>{try{return f();}catch(e){return d;}};
  const W=1260,H=860;
  /* hand-placed anchors for the main modules (board units); everything else is placed from its parent or its gates */
  const AN={island:[150,430],outpost:[300,110],brk:[610,175],r2brk:[610,82],freo:[370,600],r2fre:[540,600],cbd:[720,420],r2cbd:[720,520],sp:[720,640],
    vp:[930,580],r2vp:[930,490],air:[1080,400],r2air:[1080,300],srp:[990,690]};
  const nm=m=>T(()=>WREG.name(m.id),m.name&&m.name.en||m.id);
  WM2.all=false;
  const isMain=m=>m&&(m.kind==='town'||m.kind==='stop')&&!m.parent;
  const STN={fre:'freo'};
  const up=id=>{const m=WREG.get(id);if(!m)return null;if(isMain(m))return id;if(m.kind==='station'){const t=STN[m.station]||m.station;return WREG.get(t)?t:null;}return m.parent&&WREG.get(m.parent)?up(m.parent):null;};
  const AN2={island:[175,430],outpost:[330,130],brk:[660,170],freo:[430,620],cbd:[740,420],sp:[690,640],vp:[925,560],air:[1070,320],srp:[1000,760],timber:[1150,560]};
  const SIDE={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]};
  const SIZE=m=>{if(!WM2.all&&isMain(m))return[Math.max(190,Math.round(String(nm(m)).length*11+70)),84];const big=m.kind==='town'&&!m.parent,b=m.kind==='station'?[104,44]:big?[134,62]:[112,50];const n=String(nm(m)).replace(/^.*· /,'').length;b[0]=Math.max(b[0],Math.round(n*(big?8.6:7.3)+(big?48:42)));return b;};
  const ICON=m=>({island:'🏝️',farm:'🌱',srp:'⛺',brk:'🧱',outpost:'⚓',cbd:'🏙️',sp:'🌳',vp:'🏘️',air:'✈️',freo:'⛵'}[m.id])||(m.kind==='station'?'🚉':m.kind==='submap'?'🚪':'📍');
  const pass=()=>T(()=>typeof hasPass!=='function'||hasPass(),true);
  function stateOf(m){let lk=T(()=>WREG.lock(m.id),'?');
    /* towns still shut by their opening quest (Brick Outpost: Ted's errand; Timber Town: Kupt's 'Made by hand'), now that players see this map */
    if(!lk)lk=T(()=>{const E=window.__EDGES,O=window.__OUTPOST;if(m.id==='outpost'&&O&&O.locked&&O.locked())return(E&&E.lockMsg&&E.lockMsg.outpost)||'Opens with a quest';
      if(m.id==='timber'&&E&&E.opened&&!E.opened('timber'))return(E.lockMsg&&E.lockMsg.timber)||'Opens with a quest';return null;},null);
    if(!lk)return{k:'open',t:'Open',why:''};
    if(m.status!=='live')return{k:'soon',t:'Soon',why:lk};if(m.tier==='perth_pass'&&!pass())return{k:'lock',t:'🔒 Perth Pass',why:lk};return{k:'lock',t:'🔒 Quest',why:lk};}
  /* ---- layout ---- */
  function layout(){const mods=T(()=>WREG.list(),[]).filter(m=>m&&m.id&&(WM2.all||isMain(m)));if(!WM2.all){const P={};const bx=(id,p)=>{const [w,h]=SIZE(WREG.get(id));return[p[0]-w/2-10,p[1]-h/2-10,p[0]+w/2+10,p[1]+h/2+10];};
      const hit=(id,p)=>{const b=bx(id,p);if(b[0]<4||b[1]<52||b[2]>W-4||b[3]>H-4)return true;for(const k in P){const c=bx(k,P[k]);if(b[0]<c[2]&&b[2]>c[0]&&b[1]<c[3]&&b[3]>c[1])return true;}return false;};
      mods.forEach(m=>{if(AN2[m.id]&&!hit(m.id,AN2[m.id]))P[m.id]=AN2[m.id].slice();});
      /* towns with no free anchor: next to a town they link to, else anywhere free (Paul: 'แก้ให้ timber town ไม่ซ้อนกัน') */
      mods.forEach(m=>{if(P[m.id])return;let near=null;T(()=>WREG.gates(m.id),[]).some(g=>{const t=up(g.to);if(t&&P[t]){near=P[t];return true;}});
        if(!near)mods.some(o=>{if(P[o.id]&&T(()=>WREG.gates(o.id),[]).some(g=>up(g.to)===m.id)){near=P[o.id];return true;}});
        const base=near||AN2[m.id]||[W/2,H/2];let best=null;
        for(let r=110;r<900&&!best;r+=30)for(let a=0;a<24&&!best;a++){const p=[base[0]+Math.cos(a/24*6.283-1.57)*r*1.3,base[1]+Math.sin(a/24*6.283-1.57)*r*.8];if(!hit(m.id,p))best=p;}
        P[m.id]=best||[base[0],base[1]];});
      return{P,mods,sideOf:{}};}const P={},R={};
    const box=(id)=>{const m=WREG.get(id);const [w,h]=SIZE(m);const p=P[id];return[p[0]-w/2-8,p[1]-h/2-8,p[0]+w/2+8,p[1]+h/2+8];};
    const hits=(id,p)=>{const m=WREG.get(id);const [w,h]=SIZE(m);const b=[p[0]-w/2-8,p[1]-h/2-8,p[0]+w/2+8,p[1]+h/2+8];
      if(b[0]<4||b[1]<52||b[2]>W-4||b[3]>H-4)return true;for(const k in P){if(k===id)continue;const c=box(k);if(b[0]<c[2]&&b[2]>c[0]&&b[1]<c[3]&&b[3]>c[1])return true;}return false;};
    mods.forEach(m=>{if(AN[m.id])P[m.id]=AN[m.id].slice();});
    /* edge sides: from EDGES gates (they name zones) or the registry's edge gates */
    const sideOf={};T(()=>__EDGES.gates.forEach(g=>{const a=WREG.byZone(g.k)||WREG.get(g.k),b=WREG.byZone(g.to)||WREG.get(g.to);if(a&&b&&b.parent===a.id)sideOf[b.id]=g.side;}),0);
    mods.forEach(m=>(m.gates||[]).forEach(g=>{const c=WREG.get(g.to);if(g.kind==='edge'&&c&&c.parent===m.id&&!sideOf[c.id])sideOf[c.id]=g.side;}));
    let left=mods.filter(m=>!P[m.id]);
    for(let pass2=0;pass2<4&&left.length;pass2++){left.forEach(m=>{const par=m.parent&&P[m.parent]?m.parent:null;if(!par&&pass2<3)return;
        const base=par?P[par]:[W/2,H-60];const sd=sideOf[m.id]||null;const all=[[0,-1],[1,0],[-1,0],[0,1]],dirs=sd&&SIDE[sd]?[SIDE[sd]].concat(pass2>1?all:[]):all;
        let done=false;for(const dist of [118,150,190,240,300])for(const d of dirs)for(const sh of [0,60,-60,110,-110]){if(done)break;
          const hx=par?Math.max(0,(SIZE(WREG.get(par))[0]+SIZE(m)[0])/2+26-118):0;const p=[base[0]+d[0]*(dist+hx)+(d[0]?0:sh),base[1]+d[1]*dist*.62+(d[1]?0:sh*.5)];if(!hits(m.id,p)){P[m.id]=p;R[m.id]=sd||'';done=true;}}
        if(!done&&pass2===3){P[m.id]=[base[0]+40,base[1]+40];}});left=left.filter(m=>!P[m.id]);}
    return{P,mods,sideOf};}
  /* ---- links ---- */
  function links(L){const out=[],seen={};const add=(a,b,k,lab)=>{if(!WM2.all){a=up(a);b=up(b);}if(!L.P[a]||!L.P[b]||a===b)return;const key=[a,b].sort().join('|')+k;if(seen[key])return;seen[key]=1;out.push({a,b,k,lab});};
    const R2=T(()=>window.__RAIL2,null),stn=k=>{const m=T(()=>WREG.station(k),null);return m&&m.id;};
    if(R2&&R2.LOOP){const ids=R2.LOOP.ids.map(stn);ids.forEach((id,i)=>add(id,ids[(i+1)%ids.length],'rail','Loop line'));}
    if(R2&&R2.BR){const ids=R2.BR.ids.map(stn);for(let i=0;i<ids.length-1;i++)add(ids[i],ids[i+1],'br','Brick Town line');}
    L.mods.forEach(m=>(m.gates||[]).forEach(g=>{let to=g.to;if(!WREG.get(to)){const z=WREG.byZone(to);to=z&&z.id;}if(!to)return;
      const k=!WM2.all&&g.kind==='edge'?'road':g.kind==='train'||g.kind==='gate'?'gate':g.kind==='edge'?'edge':g.kind;add(m.id,to,k,g.label);}));
    if(WM2.all)L.mods.forEach(m=>{if(m.parent&&L.P[m.parent])add(m.parent,m.id,m.kind==='submap'?'door':'edge','');});
    return out;}
  const STY={rail:{c:'#2f8a4a',w:6,d:''},br:{c:'#b8402a',w:6,d:''},ferry:{c:'#2f7fc0',w:3,d:'10 7'},shuttle:{c:'#e08a1e',w:4,d:'10 6'},road:{c:'#8a5a32',w:3,d:'3 6'},
    door:{c:'#8a7a5a',w:3,d:'2 5'},edge:{c:'#8a7a5a',w:3,d:'2 5'},gate:{c:'#7a8a96',w:3,d:''}};
  /* ---- the board ---- */
  const css=`#wm2Ov{position:fixed;inset:0;z-index:2147483000;background:#3b2a1a;display:flex;align-items:center;justify-content:center;font-family:inherit}
    #wm2Ov[hidden]{display:none}#wm2Card{position:relative;width:min(98vw,calc((96vh - 42px)*1.465));background:#f6ecd6;border:4px solid #8a5a32;border-radius:18px;box-shadow:0 10px 30px rgba(0,0,0,.35);overflow:hidden}
    #wm2Top{display:flex;align-items:center;gap:8px;padding:6px 10px;background:#8a5a32;color:#fff3dc;font-weight:700}#wm2Top b{font-size:18px;flex:1}
    #wm2Top button[hidden]{display:none}#wm2Top button{background:#fff3dc;color:#5a3a1e;border:0;border-radius:10px;padding:5px 12px;font-weight:700;cursor:pointer}
    #wm2Card.paint{width:min(98vw,720px)}#wm2Scroll{max-height:calc(96vh - 46px);overflow:auto;-webkit-overflow-scrolling:touch}#wm2Card.paint #wm2Svg .tile:hover rect{stroke-width:inherit}#wm2Svg{display:block;width:100%;height:auto;touch-action:manipulation}#wm2Svg .tile{cursor:pointer}#wm2Svg .tile:hover rect.bg{stroke-width:4}
    #wm2Info{position:absolute;right:12px;bottom:12px;max-width:min(360px,60%);background:#fffaf0;border:3px solid #8a5a32;border-radius:14px;padding:9px 12px;font-size:13px;color:#3a2a1e;box-shadow:0 4px 12px rgba(0,0,0,.25)}
    #wm2Info[hidden]{display:none}#wm2Info h4{margin:0 0 2px;font-size:16px}#wm2Info .th{opacity:.65;font-size:12px}#wm2Info ul{margin:5px 0 0;padding-left:16px}#wm2Info .st{font-weight:700;margin-top:3px}
    #wm2Leg{position:absolute;left:10px;bottom:10px;background:rgba(255,250,240,.92);border:2px solid #c8a878;border-radius:12px;padding:6px 9px;font-size:11px;color:#3a2a1e;line-height:1.55}
    #wm2Leg i{display:inline-block;width:22px;height:0;border-top:4px solid;vertical-align:middle;margin-right:4px}
    @media (max-height:520px){#wm2Leg{font-size:9px;line-height:1.35;padding:3px 6px}#wm2Leg i{width:14px}#wm2Info{font-size:11px;max-height:70%;overflow:auto;padding:6px 9px}#wm2Info h4{font-size:13px}#wm2Top{padding:3px 8px}#wm2Top b{font-size:15px}}
    body.wm2Open #dlg,body.wm2Open #toast,body.wm2Open .h2ban,body.wm2Open #rtipOv{visibility:hidden!important}
    @keyframes wm2p{0%{r:20}100%{r:38;opacity:0}}#wm2Svg .ping{animation:wm2p 1.6s ease-out infinite}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const ov=document.createElement('div');ov.id='wm2Ov';ov.hidden=true;
  ov.innerHTML='<div id="wm2Card"><div id="wm2Top"><span>🗺️</span><b>World map</b><button id="wm2All" type="button" hidden>Show all places</button><button id="wm2Local" type="button" hidden>‹ Local map</button><button id="wm2X" type="button">‹ Back</button></div>'+
    '<div id="wm2Scroll"><svg id="wm2Svg" viewBox="0 0 '+W+' '+H+'" xmlns="http://www.w3.org/2000/svg"></svg></div>'+
    '<div id="wm2Leg"><div><i style="border-color:#2f8a4a"></i>Loop line</div><div><i style="border-color:#b8402a"></i>Brick Town line</div><div><i style="border-color:#2f7fc0;border-top-style:dashed"></i>Ferry</div>'+
    '<div><i style="border-color:#e08a1e;border-top-style:dashed"></i>Shuttle</div><div><i style="border-color:#8a5a32;border-top-style:dotted"></i>Road · walk</div>'+
    '<div>🟢 Open · 🔒 Locked · ⏳ Soon</div></div><div id="wm2Info" hidden></div></div>';
  document.getElementById('app').appendChild(ov);
  const $w=id=>document.getElementById(id);
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function ground(){/* the land the map sits on: sea in the west, the coast, the river through the city, hills east, red country north */
    return `<defs><linearGradient id="wm2sea" x1="0" x2="1"><stop offset="0" stop-color="#7cc6e6"/><stop offset="1" stop-color="#a8dcef"/></linearGradient>
      <pattern id="wm2wave" width="40" height="18" patternUnits="userSpaceOnUse"><path d="M2 9 q8 -6 16 0 t16 0" fill="none" stroke="#e6f6fc" stroke-width="2" opacity=".7"/></pattern>
      <filter id="wm2sh" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-opacity=".25"/></filter></defs>
      <rect x="0" y="0" width="${W}" height="${H}" fill="url(#wm2sea)"/><rect x="0" y="0" width="${W}" height="${H}" fill="url(#wm2wave)" opacity=".55"/>
      <path d="M300 0 C 330 120 360 200 330 300 C 300 400 300 470 330 560 C 360 650 320 760 360 ${H} L ${W} ${H} L ${W} 0 Z" fill="#f1e2bd" stroke="#fff6dc" stroke-width="10"/>
      <path d="M300 0 C 330 120 360 200 330 300 C 300 400 300 470 330 560 C 360 650 320 760 360 ${H} L ${W} ${H} L ${W} 0 Z" fill="#cfe3a4"/>
      <path d="M330 0 C 420 60 900 40 ${W} 0 L ${W} 300 C 980 280 760 300 560 270 C 450 250 380 230 350 160 Z" fill="#e0a070" opacity=".75"/>
      <path d="M${W} 520 C 1080 560 980 640 960 ${H} L ${W} ${H} Z" fill="#8fc27a" opacity=".85"/>
      <path d="M330 470 C 450 470 560 470 640 470 C 700 470 760 440 820 470 C 880 500 900 480 960 470" fill="none" stroke="#7cc6e6" stroke-width="26" stroke-linecap="round"/>
      <path d="M330 470 C 450 470 560 470 640 470 C 700 470 760 440 820 470 C 880 500 900 480 960 470" fill="none" stroke="#a8dcef" stroke-width="14" stroke-linecap="round"/>
      <ellipse cx="150" cy="430" rx="110" ry="58" fill="#f4e6c0" stroke="#fff6dc" stroke-width="8"/><ellipse cx="150" cy="430" rx="96" ry="46" fill="#bfe08c"/>
      <text x="${W-18}" y="${H-150}" text-anchor="end" font-size="15" fill="#4a6a3a" opacity=".8" font-style="italic">the hills</text>
      <text x="660" y="44" text-anchor="middle" font-size="15" fill="#8a4a2a" opacity=".85" font-style="italic">the red country</text>
      <text x="70" y="560" font-size="15" fill="#2f6f9a" opacity=".85" font-style="italic">Indian Ocean</text>
      <g transform="translate(${W-58},92)"><circle r="26" fill="#fffaf0" stroke="#8a5a32" stroke-width="3"/><path d="M0 -20 L6 0 L0 -4 L-6 0Z" fill="#c84a2e"/><text y="-28" text-anchor="middle" font-size="13" font-weight="700" fill="#5a3a1e">N</text></g>`;}
  function curve(a,b,k){const dx=b[0]-a[0],dy=b[1]-a[1];if(k==='ferry'||k==='road'||k==='shuttle'){const mx=(a[0]+b[0])/2-dy*.18,my=(a[1]+b[1])/2+dx*.18;return`M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}`;}return`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;}
  /* Paul's painted world map (13 Dec 2026: 'ให้ gemini ทำภาพนี้ให้ สวยเลย ใช้แทนได้ไหม'): the main-towns view draws on art/scenes/world-map-painted.webp
     (typo HARSOUR fixed, plane tails greyed); its own labels stay, the game adds a status chip under each label, tap areas and 'You are here'. */
  WM2.paint=!/[?&#]wmcards\b/.test(location.search+location.hash);
  const PW=1790,PH=2240,PIMG='art/scenes/world-map-painted.webp';
  const PT={brk:{l:[901,504],p:[1122,644]},outpost:{l:[234,717],p:[436,852]},cbd:{l:[1127,992],p:[935,1091]},air:{l:[1590,992],p:[1559,821]},
    island:{l:[239,1205],p:[343,1423]},timber:{l:[1600,1377],p:[1559,1247]},sp:{l:[878,1522],p:[956,1403]},fern:{l:[1382,1541],p:[1346,1612]},/* Paul's new painting (16 Dec 2026) has Fern Falls where Victoria Park was */
    srp:{l:[1595,1905],p:[1590,1662]},freo:{l:[909,2046],p:[935,1766]}};
  function drawPaint(){const mods=T(()=>WREG.list(),[]).filter(m=>m&&isMain(m)&&PT[m.id]);const here=T(()=>WREG.here(),null);let hid=here&&here.id;if(hid&&!PT[hid])hid=up(hid);
    const P={};mods.forEach(m=>P[m.id]=PT[m.id].l);WM2.L={P,mods,paint:true};WM2.links=[];
    let s=`<image href="${PIMG}" x="0" y="0" width="${PW}" height="${PH}"/>`;
    mods.forEach(m=>{const q=PT[m.id],S2=stateOf(m),isH=m.id===hid;const chip=S2.k==='open'?'#3f9a4a':S2.k==='lock'?'#5a6a7a':'#a89a7a',t=S2.k==='open'?'Open':S2.k==='lock'?S2.t:'⏳ Soon',w=t.length*15+40;
      s+=`<g class="tile" data-id="${m.id}"><circle cx="${q.p[0]}" cy="${q.p[1]}" r="120" fill="transparent"/><rect x="${q.l[0]-190}" y="${q.l[1]-55}" width="380" height="110" fill="transparent"/>`;
      s+=`<g transform="translate(${q.l[0]},${q.l[1]+62})" filter="url(#wm2sh)"><rect x="${-w/2}" y="-20" width="${w}" height="40" rx="20" fill="${chip}" stroke="#fff" stroke-width="3"/><text y="1" text-anchor="middle" dominant-baseline="middle" font-size="24" font-weight="800" fill="#fff">${esc(t)}</text></g>`;
      if(isH)s+=`<g transform="translate(${q.p[0]},${q.p[1]})"><circle class="ping" r="40" fill="none" stroke="#e8762a" stroke-width="8"/><path d="M0 0 C-26 -40 -40 -58 -40 -80 A40 40 0 1 1 40 -80 C40 -58 26 -40 0 0Z" fill="#e8762a" stroke="#fff" stroke-width="5"/><circle cy="-80" r="15" fill="#fff"/><g transform="translate(0,36)"><rect x="-92" y="-22" width="184" height="44" rx="22" fill="#e8762a" stroke="#fff" stroke-width="3"/><text y="1" text-anchor="middle" dominant-baseline="middle" font-size="24" font-weight="800" fill="#fff">You are here</text></g></g>`;
      s+='</g>';});
    const svg=$w('wm2Svg');svg.setAttribute('viewBox','0 0 '+PW+' '+PH);svg.innerHTML=`<defs><filter id="wm2sh" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".3"/></filter></defs>`+s;
    svg.querySelectorAll('.tile').forEach(g=>g.addEventListener('click',e=>{e.stopPropagation();pick(g.dataset.id);}));
    const c=$w('wm2Card');c.classList.add('paint');$w('wm2Leg').hidden=true;
    if(hid&&PT[hid])requestAnimationFrame(()=>{try{const sc=$w('wm2Scroll'),k=svg.getBoundingClientRect().height/PH;sc.scrollTop=Math.max(0,PT[hid].p[1]*k-sc.clientHeight/2);}catch(e){}});}
  function draw(){if(!WM2.all&&WM2.paint)return drawPaint();try{$w('wm2Card').classList.remove('paint');$w('wm2Leg').hidden=false;$w('wm2Svg').setAttribute('viewBox','0 0 '+W+' '+H);}catch(e){}
    const L=layout();WM2.L=L;const here=T(()=>WREG.here(),null);let hid=here&&here.id;if(hid&&!L.P[hid])hid=WM2.all?here.parent:up(hid);
    let s=ground();
    const lk=links(L);WM2.links=lk;
    ['gate','door','edge','road','ferry','shuttle','rail','br'].forEach(k=>lk.filter(l=>l.k===k).forEach(l=>{const y=STY[k]||STY.edge,a=L.P[l.a],b=L.P[l.b];
      if(k==='rail'||k==='br')s+=`<path d="${curve(a,b,k)}" stroke="#fff" stroke-width="${y.w+5}" fill="none" stroke-linecap="round"/>`;
      s+=`<path d="${curve(a,b,k)}" stroke="${y.c}" stroke-width="${WM2.all?y.w:y.w*1.5}" fill="none" stroke-linecap="round" stroke-dasharray="${y.d}"><title>${esc(l.lab||k)}</title></path>`;}));
    const order=L.mods.slice().sort((a,b)=>(a.kind==='town'&&!a.parent?1:0)-(b.kind==='town'&&!b.parent?1:0));
    order.forEach(m=>{const p=L.P[m.id];if(!p)return;const [w,h]=SIZE(m),S2=stateOf(m),isH=m.id===hid;
      const bg=S2.k==='open'?'#fffaf0':S2.k==='lock'?'#e6e9ee':'#e8e2d6',bd=isH?'#e8762a':S2.k==='open'?'#8a5a32':S2.k==='lock'?'#7a8a9a':'#b0a490',op=S2.k==='soon'&&WM2.all?.72:1;
      const big=m.kind==='town'&&!m.parent,M=!WM2.all,fs=M?21:big?15:12.5,name=nm(m);const short=name.replace(/^.*· /,'');
      const chip=S2.k==='open'?'#3f9a4a':S2.k==='lock'?'#5a6a7a':'#a89a7a',chipT=S2.k==='open'?'Open':S2.k==='lock'?S2.t:'⏳ Soon';
      s+=`<g class="tile" data-id="${m.id}" transform="translate(${p[0]},${p[1]})" opacity="${op}" filter="url(#wm2sh)">`;
      if(isH)s+=`<circle class="ping" r="24" fill="none" stroke="#e8762a" stroke-width="4"/>`;
      if(M){s+=`<rect class="bg" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="20" fill="${bg}" stroke="${bd}" stroke-width="${isH?5:3}"/><text x="${-w/2+14}" y="-2" font-size="32" dominant-baseline="middle">${ICON(m)}</text><text x="${-w/2+58}" y="-12" font-size="${fs}" font-weight="800" fill="#3a2a1e" dominant-baseline="middle">${esc(short)}</text><rect x="${-w/2+57}" y="6" width="${chipT.length*8+18}" height="22" rx="11" fill="${chip}"/><text x="${-w/2+66}" y="18" font-size="13.5" font-weight="700" fill="#fff" dominant-baseline="middle">${esc(chipT)}</text>`;if(isH)s+=`<g transform="translate(${w/2-8},${-h/2-6})"><rect x="-84" y="-14" width="96" height="26" rx="13" fill="#e8762a"/><text x="-36" y="0" text-anchor="middle" font-size="13.5" font-weight="700" fill="#fff" dominant-baseline="middle">You are here</text></g>`;s+='</g>';return;}
      s+=`<rect class="bg" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${big?16:12}" fill="${bg}" stroke="${bd}" stroke-width="${isH?4:2.5}"/>`;
      s+=`<text x="${-w/2+10}" y="${big?-3:-2}" font-size="${big?22:17}" dominant-baseline="middle">${ICON(m)}</text>`;
      s+=`<text x="${-w/2+(big?38:32)}" y="${big?-8:-6}" font-size="${fs}" font-weight="700" fill="#3a2a1e" dominant-baseline="middle">${esc(short)}</text>`;
      s+=`<rect x="${-w/2+(big?37:31)}" y="${big?5:4}" width="${Math.min(w-(big?44:38),chipT.length*6.6+12)}" height="${big?17:15}" rx="8" fill="${chip}"/>`;
      s+=`<text x="${-w/2+(big?43:37)}" y="${big?14:12}" font-size="${big?11:10}" font-weight="700" fill="#fff" dominant-baseline="middle">${esc(chipT)}</text>`;
      if(isH)s+=`<g transform="translate(${w/2-6},${-h/2-4})"><rect x="-58" y="-11" width="70" height="20" rx="10" fill="#e8762a"/><text x="-23" y="0" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff" dominant-baseline="middle">You are here</text></g>`;
      s+='</g>';});
    const svg=$w('wm2Svg');svg.innerHTML=s;svg.querySelectorAll('.tile').forEach(g=>g.addEventListener('click',e=>{e.stopPropagation();pick(g.dataset.id);}));}
  function pick(id){const m=WREG.get(id);if(!m)return;if(!WM2.all&&!WM2_GM()){/* Paul, 13 Dec 2026: 'หน้าต่างนี้ซ่อนไว้หน่อย' - main view: no info card, a short bubble over the tile */
      const p=WM2.L&&WM2.L.P[id];if(!p)return;const PM=!!WM2.L.paint,F=PM?2:1;const S2=stateOf(m),t=nm(m)+' · '+(S2.k==='open'?'Open':S2.k==='lock'?S2.t:'Soon'),w=(t.length*8.2+26)*F,svg=$w('wm2Svg');
      const old=svg.querySelector('#wm2Bub');if(old)old.remove();const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='wm2Bub';g.setAttribute('transform','translate('+p[0]+','+(PM?p[1]-80:p[1]-SIZE(m)[1]/2-22)+')');
      g.innerHTML=`<rect x="${-w/2}" y="${-15*F}" width="${w}" height="${28*F}" rx="${14*F}" fill="#3a2a1e" opacity=".92"/><text y="0" text-anchor="middle" dominant-baseline="middle" font-size="${14*F}" font-weight="700" fill="#fff">${esc(t)}</text>`;
      svg.appendChild(g);clearTimeout(WM2.bt);WM2.bt=setTimeout(()=>{try{g.remove();}catch(e){}},2200);WM2.sel=id;
      /* Fern Falls: tap to travel once Kip has walked in (Paul, 16 Dec 2026: 'ให้กดเพื่อเดินทางไปได้'), free like Postie Ken's trip; GMs go anywhere (below) */
      if(id==='fern'&&window.__FERN&&__FERN.travel){clearTimeout(WM2.bt);g.remove();const ok=__FERN.canTravel();
        const bx=document.createElementNS('http://www.w3.org/2000/svg','g');bx.id='wm2Bub';bx.setAttribute('transform','translate('+p[0]+','+(p[1]-90)+')');
        bx.innerHTML=`<rect x="-230" y="-52" width="460" height="104" rx="30" fill="#3a2a1e" opacity=".94"/><text y="-14" text-anchor="middle" font-size="28" font-weight="700" fill="#fff">Fern Falls · adventurers' pub</text><g class="fgo" style="cursor:pointer"><rect x="-190" y="6" width="380" height="34" rx="17" fill="${ok?'#e8a93a':'#7a7064'}"/><text y="24" text-anchor="middle" dominant-baseline="middle" font-size="22" font-weight="800" fill="${ok?'#3a2410':'#ddd'}">${ok?'Travel here · free':'Walk east from Salt Lake first'}</text></g>`;
        svg.appendChild(bx);const b=bx.querySelector('.fgo');b.addEventListener('click',e=>{e.stopPropagation();if(!ok){try{toast('Walk east from Salt Lake to find Fern Falls first',2.4);}catch(x){}return;}try{WM2.close(false);}catch(x){}try{hideOverlays();}catch(x){}__FERN.travel();});
        WM2.bt=setTimeout(()=>{try{bx.remove();}catch(e){}},6000);return;}
      return;}const S2=stateOf(m),inf=$w('wm2Info');const th=m.name&&m.name.th?m.name.th:'';
    const kind={town:'Town',station:'Train station',submap:'Inside',stop:'Place'}[m.kind]||'Place';
    const gs=T(()=>WREG.gates(id),[]).map(g=>{const t=WREG.get(g.to)||WREG.byZone(g.to);const ic={ferry:'⛴',train:'🚆',gate:'🚪',shuttle:'🚌',road:'🚐',door:'🚪',edge:'🥾'}[g.kind]||'•';
      return`<li>${ic} ${esc(g.label||'')}${t?' → '+esc(nm(t)):''}${t&&!T(()=>WREG.open(t.id),false)?' <span style="opacity:.6">(closed)</span>':''}</li>`;}).join('');
    inf.innerHTML=`<h4>${ICON(m)} ${esc(nm(m))}</h4>${th?`<div class="th">${esc(th)}</div>`:''}<div class="st" style="color:${S2.k==='open'?'#2f7a3a':S2.k==='lock'?'#4a5a6a':'#8a7a5a'}">${kind} · ${S2.k==='open'?'Open':esc(S2.why||S2.t)}</div>`+
      (m.tier==='perth_pass'?'<div style="font-size:12px">🎟️ Part of the Perth Pass</div>':'')+(gs&&WM2.all?`<ul>${gs}</ul>`:'');
    if(!WM2.all){const kids=T(()=>WREG.list(),[]).filter(c=>c.id!==id&&!isMain(c)&&up(c.id)===id);if(kids.length)inf.innerHTML+=`<div style="margin-top:6px;font-weight:700">Places here</div><ul>${kids.map(c=>{const k2=stateOf(c);return`<li>${ICON(c)} ${esc(String(nm(c)).replace(/^.*· /,''))} <span style="opacity:.65">${k2.k==='open'?'· open':k2.k==='lock'?'· 🔒':'· soon'}</span></li>`;}).join('')}</ul>`;}
    if(WM2_GM()){inf.innerHTML+=`<button type="button" id="wm2Go" style="margin-top:8px;width:100%;padding:9px;border:0;border-radius:12px;background:#e8a93a;color:#3a2410;font-weight:800;font-size:14px;cursor:pointer">🧭 Go there · GM</button>`;
      const b=$w('wm2Go');if(b)b.onclick=e=>{e.stopPropagation();gmGo(m);};}
    inf.hidden=false;WM2.sel=id;}
  /* GM jump: build the map if it is a module, put Kip at its arrival spot (locks, passes and fares are skipped) */
  function gmGo(m){const z=m.zone||m.id,nmz=nm(m);try{WM2.close(false);}catch(e){}try{hideOverlays();}catch(e){}
    const put=(x,zz,k)=>{transit=true;fadeTarget=.95;setTimeout(()=>{try{if(k)tripEnsure(k);}catch(e){}let X=x,Z=zz;const K=k&&TRIPS[k]&&TRIPS[k].K;
        if(K&&K.arrive){X=K.arrive[0];Z=K.arrive[1];}else try{const f=freeNear(x,zz);X=f[0];Z=f[1];}catch(e){}
        player.bike=false;player.carry=null;player.lying=false;player.x=X;player.z=Z;try{player.mesh.position.set(X,groundY(X,Z),Z);}catch(e){}
        updateCamera(0,true);fadeTarget=0;transit=false;S.seenZ=S.seenZ||{};S.seenZ[zoneOf(X)]=1;toast('🧭 GM · '+nmz,2);try{save();}catch(e){}},700);};
    try{if(z==='brk'&&window.__BRICK&&__BRICK.enter){__BRICK.enter();return;}
      if(/^r2/.test(m.id)&&typeof RAIL2!=='undefined'&&RAIL2.enter){RAIL2.enter(m.id.slice(2));return;}
      if(z==='island'){const p=IW(0,2.9);put(p.x,p.z,null);return;}
      if(TRIPS[z]){put((TRIPS[z].x1+TRIPS[z].x2)/2,0,z);return;}
      const sp=(SAFE_SPOTS[z]||[])[0];if(sp){put(sp[0],sp[1],null);return;}}catch(e){console.warn('wm2 gmGo',e);}
    toast('No spot to land in '+nmz+' yet',2.4);}
  /* ---- open / close; the big map's 'Perth map' button becomes 'World map' ---- */
  let prevOv=null;
  WM2.open=function(){if(!running)return;try{if(overlay==='map'||$w('mapOv')&&!$w('mapOv').hidden){WM2.fromMap=true;}}catch(e){}
    prevOv=overlay;overlay='wm2';ov.hidden=false;if(WM2.fromMap){try{$w('mapOv').hidden=true;}catch(e){}}document.body.classList.add('wm2Open');$w('wm2Info').hidden=true;draw();};
  WM2.close=function(back){ov.hidden=true;document.body.classList.remove('wm2Open');if(overlay==='wm2')overlay=prevOv;prevOv=null;if(!back&&WM2.fromMap){try{$w('mapOv').hidden=true;if(overlay==='map')overlay=null;}catch(e){}}WM2.fromMap=false;};
  /* Paul, 13 Dec 2026: only a Back button (no Show all places / Local map), and no island map showing behind the painting */
  $w('wm2All').onclick=()=>{WM2.all=!WM2.all;$w('wm2All').textContent=WM2.all?'Main towns only':'Show all places';$w('wm2Info').hidden=true;draw();};
  $w('wm2X').onclick=()=>WM2.close(false);$w('wm2Local').onclick=()=>WM2.close(true);
  ov.addEventListener('click',e=>{if(e.target===ov)WM2.close(false);});$w('wm2Svg').addEventListener('click',()=>{$w('wm2Info').hidden=true;});
  addEventListener('keydown',e=>{if(!ov.hidden&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();WM2.close(false);}},true);
  const _om=openMap;openMap=function(){const r=_om.apply(this,arguments);try{const b=$w('mapPerth');if(b){b.textContent='World map';b.hidden=false;}}catch(e){}return r;};
  (function hook(){const b=$w('mapPerth');if(!b){setTimeout(hook,600);return;}b.addEventListener('click',e=>{e.stopImmediatePropagation();e.preventDefault();WM2.open();},true);})();
  Object.assign(WM2,{layout,links,draw,pick,stateOf});
}catch(e){console.error('worldmap2',e);}})();
