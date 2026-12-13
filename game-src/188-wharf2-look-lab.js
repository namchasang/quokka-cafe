// ---------- Rottnest Main Jetty from the Wharf Engine (Paul, 13 Dec 2026: 'ทำ wharf engine สำหรับพัฒนาท่าเรือที่เกาะ rottnest ให้สมจริงและเดินเข้าออกได้จริง') ----------
// Look Lab ?wharf2 (or #wharf2); WHARF2_LIVE turns it on for everyone. The old narrow jetty (part 017 deck + legs, part 023 harbour
// add-ons) hides and the Wharf Engine (lib/engines/wharf/wharf.js, part 188-engine-wharf) builds a real one in its place: it starts at
// the old jetty's shore end and runs out to sea the same way, the old jetty's whole length stays inside its approach (Gus, the boat
// race board and fishing spots keep their spots), then a T-head with shelter, ticket kiosk, lamps, flag, fish table and a pontoon on the
// tide. Kip walks on it for real: groundY gives the deck / ramp / gangway / pontoon height, blocked() lets him anywhere on it except the
// posts, kiosk and shelter. The ferries tie up along the head (DOCKS move there). Night (NIGHT) lights the lamps, the weather wind
// (wxC.wind) moves the flag. Only on Rottnest.
var WHARF2_LIVE=false;
const WHARF2={on:(WHARF2_LIVE||/[?&#]wharf2\b/.test(location.search+location.hash))&&!/[?&#]nowharf2\b/.test(location.search+location.hash),W:null};window.__WHARF2=WHARF2;
if(WHARF2.on&&typeof WHARF_ENGINE!=='undefined')(()=>{
  const LEN=11,HL=7,HW=11,WID=3;
  function build(){const J=JETTY,sea=(typeof SEA4!=='undefined'&&SEA4.L!=null)?SEA4.L:-.09,z0=(J.z1+J.z2)/2,x0=J.x2+.6;
    const H=(x,z)=>{try{return IBMAP.groundAt(x,z);}catch(e){return -2;}};
    const stop=(x,z)=>{try{if(IBMAP.landD(x,z)>4.6)return true;const m=IBMAP.toMap(x,z);if(IBMAP.onPathMap(m[0],m[1],.1))return true;}catch(e){}try{return _bl(x,z);}catch(e){return false;}};
    const W=WHARF_ENGINE.create({gammaOut:true,heightAt:H,seaLevel:sea,mirror:true,seed:7});
    W.build({x:x0,z:z0,ang:Math.PI,len:Math.max(LEN,J.x2-J.x1+2),width:WID,deck:.9,beach:6.5,stop,head:{len:HL,width:HW},pontoon:true,boats:2,gulls:5});
    W.root.traverse(o=>{o.__islKeep=1;o.__pxSkip=1;});scene.add(W.root);WHARF2.W=W;
    /* hide the old jetty: its plank deck, its legs and the harbour add-ons */
    const bx1=Math.min(J.x1,J.x2)-1,bx2=Math.max(J.x1,J.x2)+1,hid=[];const wp=new THREE.Vector3();
    scene.traverse(o=>{if(!o.isMesh||o.parent!==scene)return;const g=o.geometry&&o.geometry.parameters;if(!g)return;o.getWorldPosition(wp);const x=wp.x/(scene.scale.x||1),z=wp.z;
      if(x<bx1||x>bx2||z<J.z1-1.2||z>J.z2+1.2)return;
      if((o.geometry.type==='BoxGeometry'&&Math.abs(g.height-.14)<.01&&g.width>J.x2-J.x1-.1)||(o.geometry.type==='CylinderGeometry'&&Math.abs(g.radiusTop-.1)<.01&&Math.abs(g.height-1)<.01)){o.visible=false;hid.push(o);}});
    try{jettyParts.forEach(g=>{if(g){g.visible=false;hid.push(g);}});}catch(e){}WHARF2.hid=hid;
    /* ferries tie up along the head: one each side of the berth face, then further out */
    try{const L=W.spots,hx=x0-(Math.max(LEN,J.x2-J.x1+2)+HL/2),side=z0+HW/2+1.7,end=x0-(Math.max(LEN,J.x2-J.x1+2)+HL)-3.6;
      const D=[[hx,side,0],[end,z0,0],[hx-HL,side+.4,0],[end-5,z0-3.4,0]];DOCKS.forEach((d,i)=>{if(D[i]){d[0]=D[i][0];d[1]=D[i][1];d[2]=D[i][2];}});}catch(e){console.warn('wharf2 docks',e);}
    return true;}
  /* Kip on the wharf: its own walk height; posts, kiosk and shelter block, the rest is open */
  const onW=(x,z)=>WHARF2.W&&x<99.5?WHARF2.W.h(x,z):null;
  const _gy=groundY;groundY=function(x,z){const h=onW(x,z);if(h!=null)return h;return _gy(x,z);};
  const _bl=blocked;blocked=function(x,z){if(onW(x,z)!=null){for(const s of WHARF2.W.solids)if(Math.hypot(x-s[0],z-s[1])<s[2]+.2)return true;return false;}return _bl(x,z);};
  (function wait(){try{if(running&&typeof IBMAP!=='undefined'&&IBMAP.done&&!WHARF2.W){if(build())return;}}catch(e){console.warn('wharf2',e);}setTimeout(wait,1200);})();
  let lt=performance.now();(function loop(){requestAnimationFrame(loop);const W=WHARF2.W;if(!W)return;const nw=performance.now(),dt=Math.min(.1,(nw-lt)/1000);lt=nw;
    let on=true;try{on=zoneOf(camTarget.x)==='island';}catch(e){}W.root.visible=on;if(!on)return;
    try{W.tick(dt,{dark:typeof NIGHT==='number'?NIGHT:0,wind:typeof wxC!=='undefined'?Math.min(1,wxC.wind*1.6):.5});}catch(e){}})();
})();
