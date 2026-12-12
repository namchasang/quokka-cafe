// ---------- Fremantle Station ferry ticket office (Paul, 12 Dec 2026) ----------
// 'ขากลับ ... ให้เพิ่มห้องขายตั๋วทางซ้ายมือสุดของชานชาลาที่ fremantle station ให้คุยกับ ticket officer เพื่อซื้อตั๋วเรือกลับ rottnest island'
// The ferry from Rottnest lands Kip straight in Fremantle Station (no Perth Pass needed, part 188-rail2). The way home no longer goes
// through the Fremantle town map: a little ticket office stands at the left end of Platform 1 (station-local x -12.7..-10.1), with
// Ticket Officer Mavis behind the counter. Talk to her to buy the ferry back to Rottnest (HUBS.ferry.fare). It replaces the old
// 'Ferry to Rottnest' tap point. The office walls block walking. ?notixoffice = off. window.__TIX.
var TIX_LIVE=true;
const TIX={on:TIX_LIVE&&!/[?&#]notixoffice\b/.test(location.search+location.hash)};window.__TIX=TIX;
if(TIX.on)(()=>{
  const B={x1:-12.7,x2:-10.1,z1:-.9,z2:1.5};/* station-local box */
  const S0=()=>{try{return RAIL2.STATIONS.fre;}catch(e){return null;}};
  const inFre=()=>{try{return zoneOf(player.x)==='r2fre';}catch(e){return false;}};
  let G=null,M=null,hooked=false;
  function sign(lines,w,h){const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#24406a';x.fillRect(0,0,256,64);
    x.strokeStyle='#f8f2e2';x.lineWidth=4;x.strokeRect(4,4,248,56);x.fillStyle='#f8f2e2';x.textAlign='center';x.textBaseline='middle';x.font='bold 26px sans-serif';x.fillText(lines[0],128,lines[1]?24:33);
    if(lines[1]){x.font='bold 15px sans-serif';x.fillText(lines[1],128,47);}const t=new THREE.CanvasTexture(c);return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));}
  function build(){const S=S0();if(!S)return;const CX=S.x;G=new THREE.Group();G.__islKeep=1;G.position.set(CX,0,0);
    const L=c=>new THREE.MeshLambertMaterial({color:c});const box=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),L(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;G.add(m);return m;};
    const W='#efe3c4',T='#f8f2e2',R='#b34a32',cx=(B.x1+B.x2)/2,cz=(B.z1+B.z2)/2,dw=B.x2-B.x1,dd=B.z2-B.z1,H=2.6;
    box(.14,H,dd,W,B.x1+.07,H/2,cz);/* back */box(dw,H,.14,W,cx,H/2,B.z1+.07);box(dw,H,.14,W,cx,H/2,B.z2-.07);/* sides */
    box(.14,.95,dd,W,B.x2-.07,.475,cz);box(.5,.06,dd+.1,'#8a5a32',B.x2+.1,.98,cz);/* counter */box(.14,.55,dd,W,B.x2-.07,H-.275,cz);/* lintel */
    [B.z1+.07,B.z2-.07].forEach(z=>box(.16,H,.16,T,B.x2-.07,H/2,z));
    box(dw+.5,.14,dd+.5,R,cx,H+.07,cz);box(dw+.3,.1,dd+.3,T,cx,H-.02,cz);/* roof + trim */box(dw-.3,.02,dd-.3,'#c9b08a',cx,.01,cz);/* floor */
    const s=sign(['TICKETS','FERRY · ROTTNEST'],1.9,.48);s.position.set(B.x2+.01,H-.28,cz);s.rotation.y=Math.PI/2;G.add(s);
    const s2=sign(['FERRY TICKETS',''],1.4,.36);s2.position.set(cx,H+.42,B.z2+.26);G.add(s2);const st=box(.06,.3,.06,T,cx,H+.2,B.z2+.22);
    box(.5,.9,.4,'#2f6f9a',B.x2+.6,.45,B.z2+.35);/* timetable stand */const tt=sign(['Ferries','Rottnest · every hour'],.44,.3);tt.position.set(B.x2+.86,.72,B.z2+.35);tt.rotation.y=Math.PI/2;G.add(tt);
    try{const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST.mina));sp.hat={k:'captain',c:'#24406a',b:'#f2c230'};sp.prop=null;M=ANIME_CHARS.create(sp,{gammaOut:true});
      M.root.traverse(o=>{o.__pxSkip=1;if(o.isMesh)o.castShadow=true;});M.root.scale.setScalar(1.45*.95/(sp.h||1.6));M.root.position.set(cx-.35,0,cz);M.root.rotation.y=Math.PI/2;G.add(M.root);}catch(e){console.warn('tix officer',e);}
    G.traverse(o=>{o.__pxSkip=1;});scene.add(G);TIX.G=G;}
  function hook(){const S=S0();if(hooked||!S||!S.K||typeof S.K.walk!=='function')return;const K=S.K,_w=K.walk;if(_w.__tix){hooked=true;return;}
    K.walk=function(x,z){const lx=x-S.x;if(lx>B.x1-.25&&lx<B.x2+.25&&z>B.z1-.25&&z<B.z2+.25)return false;return _w.apply(this,arguments);};K.walk.__tix=1;hooked=true;}
  let met=false;
  function talk(){const S=S0();if(transit||VISIT||overlay)return;const fare=HUBS.ferry.fare,mins=HUBS.ferry.mins||35;
    const go=()=>openTravel('⛴ Ferry ticket office','Fremantle Station · Platform 1',[{id:'tixisl',name:'Rottnest Island · Thomson Bay',note:'About '+mins+' min · the ferry leaves from the wharf behind the station',fare,btn:'Buy ticket',
      ride:()=>{toast('🎟️ Ferry ticket to Rottnest',1.6);hubGo('ferry','island');}}],'Ticket Officer Mavis · Fremantle ferries');
    const first=!(S.mavis||(window.S&&S.brick&&S.brick.mavis));
    if(first){try{S.mavis=1;window.S.brick=window.S.brick||{};window.S.brick.mavis=1;save();}catch(e){}
      say([{who:'Ticket Officer Mavis',text:'Afternoon, love! Heading home to Rottnest? The ferry wharf is just behind the station, so no need to go into town.'},
        {who:'Ticket Officer Mavis',text:'One ticket to Thomson Bay is '+fare+' coins. Say the word and I’ll stamp it for you.'}],go);return;}
    go();}
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(!inFre())return T;const S=S0();
    for(let i=T.length-1;i>=0;i--)if(/^Ferry to Rottnest/.test(T[i].label||''))T.splice(i,1);
    T.push({x:S.x+B.x2+.9,z:(B.z1+B.z2)/2,r:1.9,label:'🎟️ Ticket office · ferry to Rottnest',act:talk});}catch(e){}return T;};
  let last=performance.now();(function loop(now){requestAnimationFrame(loop);const dt=Math.min(.1,((now||last)-last)/1000);last=now||last;
    try{const on=inFre();if(on){if(!G)build();hook();}if(G)G.visible=on;if(M&&on){const dx=player.x-(G.position.x+M.root.position.x),dz=player.z-M.root.position.z;
      if(Math.hypot(dx,dz)<6)M.root.rotation.y=Math.atan2(dx,dz);else M.root.rotation.y=Math.PI/2;M.update(dt,0);}}catch(e){}})();
  Object.assign(TIX,{talk,B});
})();
