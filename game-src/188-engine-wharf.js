// ---------- Wharf Engine (Paul Perth Library, lib/engines/wharf/wharf.js), embedded for the engine-built maps. Re-embed after engine changes (tools/engines-embed.py). ----------
/* Wharf Engine (Paul Perth Library, lib/engines/wharf/wharf.js) · Paul, 13 Dec 2026: 'ทำ wharf engine สำหรับพัฒนาท่าเรือที่เกาะ rottnest
   ให้สมจริงและเดินเข้าออกได้จริง มี vibe บรรยากาศ dynamic สมจริง'
   A walkable timber jetty for an island harbour, toon 3D like the Station Kit, built in code (no pictures):
   - a stone abutment at the shore, an approach deck on round timber piles (wet green foot, barnacle band, dry grey top), bearers,
     stringers, planks with gaps, kerbs and timber handrails, lamp posts, and a ramp from the shore height up to the deck;
   - a T-head with mooring piles, a roofed shelter with benches and string lights, a ticket kiosk, a flagpole with a flag that
     moves with the wind, a life-ring stand, a fish-cleaning table with tap, crab pots, rope coils, crates and bins;
   - a floating pontoon that rides the tide and the swell, with a hinged gangway that tilts to follow it, dinghies tied on that
     bob and tug at their ropes, tyre fenders at the ferry berth, and gulls that perch on the piles and take off now and then.
   const W=WHARF_ENGINE.create({gammaOut, heightAt:(x,z)=>ground y, seaLevel:0, seed});
   W.build({x,z, ang, len:32, width:3, deck:1.3, head:{len:9,width:14}, pontoon:true, boats:2, gulls:5});  scene.add(W.root);
   W.tick(dt, {dark 0..1, wind 0..1})   each frame (tide, swell, gangway, boats, ropes, gulls, flag, lamps).
   W.h(x,z) -> walk height on the wharf (deck, head, ramp, gangway, pontoon) or null when (x,z) is not on it.
   W.solids [[x,z,r]...] posts, shelter, kiosk, lamps Kip walks round.   W.berths [{x,z,ang,kind}] ferry / boat berths.
   W.spots {fish:[[x,z,ang]...], kiosk:[x,z], shelter:[x,z], pontoon:[x,z], end:[x,z], shore:[x,z]}.
   Units: game units (about metres). Local frame: +x runs out from the shore along the wharf, +z to its left; ang turns it.
   gammaOut: the host has no sRGB output step (the game); colours then match the lab. mirror: the host scene is mirrored (the game's
   island): signs flip back so their words read the right way. */
(function(){'use strict';
function create(o){o=o||{};const GAMMA=!!o.gammaOut,SEA=o.seaLevel||0,H0=o.heightAt||(()=>-3);
const root=new THREE.Group();root.name='wharf';
const L2=c=>GAMMA?c:c.convertSRGBToLinear();
const grad=(()=>{const d=new Uint8Array([110,110,110,255,185,185,185,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
const MC={};const M=c=>MC[c]||(MC[c]=new THREE.MeshToonMaterial({color:L2(new THREE.Color(c)),gradientMap:grad}));
const GLOW={};const MG=c=>GLOW[c]||(GLOW[c]=new THREE.MeshBasicMaterial({color:L2(new THREE.Color(c))}));
const INK=new THREE.MeshBasicMaterial({color:0x22201e,side:THREE.BackSide});
let seed=o.seed||17;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
const mesh=(g,m,x,y,z,p,ink)=>{const q=new THREE.Mesh(g,m);q.position.set(x||0,y||0,z||0);q.castShadow=q.receiveShadow=true;(p||root).add(q);if(ink){const e=new THREE.Mesh(g,INK);e.scale.setScalar(1.04);q.add(e);}return q;};
const B=(p,w,h,d,c,x,y,z,ink)=>mesh(new THREE.BoxGeometry(w,h,d),typeof c==='string'?M(c):c,x,y+h/2,z,p,ink);
const CY=(p,r1,r2,h,c,x,y,z,seg,ink)=>mesh(new THREE.CylinderGeometry(r1,r2,h,seg||10),typeof c==='string'?M(c):c,x,y+h/2,z,p,ink);
const grp=(x,y,z,ry,p)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);g.rotation.y=ry||0;(p||root).add(g);return g;};
/* frame: local (lx,lz) -> world */
let F={x:0,z:0,a:0};const wx=(lx,lz)=>F.x+lx*Math.cos(F.a)-lz*Math.sin(F.a),wz=(lx,lz)=>F.z+lx*Math.sin(F.a)+lz*Math.cos(F.a);
const toL=(x,z)=>{const dx=x-F.x,dz=z-F.z,c=Math.cos(F.a),s=Math.sin(F.a);return[dx*c+dz*s,-dx*s+dz*c];};
const solids=[],berths=[],spots={fish:[]},lamps=[],gulls=[],boats=[],ropes=[],flags=[];let P=null,D=null,pont=null,gang=null,t=0;
const api={root,solids,berths,spots,
  build(op){op=Object.assign({x:0,z:0,ang:0,len:32,width:3,deck:1.3,head:{len:9,width:14},pontoon:true,boats:2,gulls:5},op||{});if(globalThis.NOBIRDS)op.gulls=0;
    /* style (Wharf Builder): deck tone, roof / kiosk / flag colours; items: switch each decor piece on or off */
    const ST=Object.assign({deck:'#b08a62',roof:'#3f7d8a',kiosk:'#c8443a',flag:'#2f6fb0',rail:'#9a8468'},op.style||{}),IT=Object.assign({shelter:1,kiosk:1,lamps:1,flag:1,fishTable:1,crabPots:1,crates:1,lifeRing:1,bunting:0,benches:0,planters:0,lights:0},op.items||{});if(!IT.pontoon&&op.items&&op.items.pontoon===0)op.pontoon=false;P=op;F={x:op.x,z:op.z,a:op.ang||0};
    const W=op.width,Lp=op.len,HL=op.head.len,HW=op.head.width,DY=SEA+op.deck,G=grp(op.x,0,op.z,-(op.ang||0));
    let y0=Math.max(SEA+.25,Math.min(DY,H0(op.x,op.z)));const RAMP=Math.min(6,Lp*.25);
    const deckY=lx=>lx>=RAMP?DY:y0+(DY-y0)*(lx/RAMP);
    /* shore boardwalk (Paul, 13 Dec 2026: 'ให้ทางเดินไม้ยาวเลยหาดทราย แล้วมาสุดตรงพื้นหญ้า'): low planks from the wharf back over the
       water's edge and the whole beach to the grass, so walkers step straight off the lawn. op.beach = beach depth past the waterline
       (default 5.5), op.shoreLen forces a length, 0 turns it off. */
    let SW=0;const wyS=[];if(op.shoreLen!==0){let s0=0;for(let s=0;s<40;s+=.25){if(H0(wx(-s,0),wz(-s,0))>SEA+.02){s0=s;break;}s0=s;}
      SW=op.shoreLen!=null?op.shoreLen:Math.min(36,s0+(op.beach!=null?op.beach:5.5));
      /* op.stop(x,z): the host says the boardwalk should end here (lawn, a path, a building); checked across its width */
      if(op.stop&&op.shoreLen==null)for(let s=s0+1;s<SW;s+=.25){if([-1,0,1].some(k=>op.stop(wx(-s,k*W/2),wz(-s,k*W/2)))){SW=s+.6;break;}}}
    for(let i=0;i<=Math.ceil(SW/.5);i++){const lx=-i*.5;let g=-1e9;for(let k=-1;k<=1;k++)g=Math.max(g,H0(wx(lx,k*W/2),wz(lx,k*W/2)));wyS.push(Math.max(SEA+.25,g+.16));}
    for(let r=0;r<3;r++)for(let i=1;i<wyS.length-1;i++)wyS[i]=Math.max(wyS[i],(wyS[i-1]+wyS[i]+wyS[i+1])/3);
    if(SW>0)y0=Math.min(DY,wyS[0]);
    const walkY=lx=>{const f=Math.min(wyS.length-1.001,Math.max(0,-lx/.5)),i=Math.floor(f),u=f-i;return wyS[i]+(wyS[i+1]-wyS[i])*u;};
    D={W,Lp,HL,HW,DY,y0,RAMP,deckY,G,SW,walkY};
    const bed=(lx,lz)=>Math.min(SEA-.4,H0(wx(lx,lz),wz(lx,lz)));
    /* piles: round timber, wet green foot, a white barnacle band at the waterline, dry grey top */
    const pile=(lx,lz,top,r)=>{r=r||.17;const b=bed(lx,lz)-.3,wet=SEA+.25;CY(G,r,r*1.06,Math.max(.05,wet-b),'#3f4a33',lx,b,lz,9);CY(G,r*1.04,r*1.04,.22,'#ddd6c0',lx,wet-.1,lz,9);
      CY(G,r,r,Math.max(.05,top-wet-.12),'#7d6e5a',lx,wet+.12,lz,9);};
    /* approach: piles every 3 m both sides, bearers, stringers, planks */
    for(let lx=RAMP;lx<=Lp+.01;lx+=3)[-1,1].forEach(s=>{pile(lx,s*(W/2-.12),deckY(lx)-.32);B(G,.3,.22,W+.3,'#6a5a46',lx,deckY(lx)-.5,0);});
    [-1,0,1].forEach(k=>{const s=new THREE.Mesh(new THREE.BoxGeometry(Lp,.16,.14),M('#5e4e3c'));s.position.set(Lp/2,(DY+y0)/2-.26,k*(W/2-.3));s.rotation.z=0;s.castShadow=true;G.add(s);});
    /* planks: one instanced mesh, each plank across the full width, tones vary, small gaps */
    const plank=(x1,x2,z1,z2,yAt,id)=>{const n=Math.floor((x2-x1)/.2),geo=new THREE.BoxGeometry(.18,.06,z2-z1),im=new THREE.InstancedMesh(geo,M('#ffffff'),n),m4=new THREE.Matrix4(),c=new THREE.Color();
      for(let i=0;i<n;i++){const lx=x1+(i+.5)*.2;m4.makeTranslation(lx,yAt(lx)-.03,(z1+z2)/2);im.setMatrixAt(i,m4);const k=.82+rnd()*.24;c.set(ST.deck).multiplyScalar([1,.91,1.06,.88][i%4]*k);im.setColorAt(i,L2(c.clone()));}
      im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;im.castShadow=im.receiveShadow=true;im.name=id;G.add(im);return im;};
    plank(0,Lp,-W/2,W/2,deckY,'deck');
    /* the shore boardwalk: sleepers on short stumps (piles where it still crosses water), planks, low rope posts both sides */
    if(SW>0){const SWW=W-.2;plank(-SW,0,-SWW/2,SWW/2,walkY,'boardwalk');
      for(let lx=-SW+.4;lx<0;lx+=1.5){const y=walkY(lx),gr=H0(wx(lx,0),wz(lx,0));B(G,.22,.12,SWW+.2,'#5e4e3c',lx,y-.15,0);
        [-1,1].forEach(sd=>{const z=sd*(SWW/2-.1),g=Math.min(gr,y-.2);if(g<SEA)pile(lx,z,y-.2,.12);else CY(G,.09,.1,Math.max(.05,y-.2-g+.15),'#7d6e5a',lx,g-.15,z,7);});}
      [-1,1].forEach(sd=>{const z=sd*(SWW/2+.08);let prev=null;for(let lx=-SW+.3;lx<=0;lx+=1.8){const y=walkY(lx);CY(G,.06,.07,.7,'#8a7a62',lx,y-.15,z,7);
        if(prev){const a=new THREE.Vector3(prev[0],prev[1]+.48,z),b=new THREE.Vector3(lx,y+.48,z),mid=a.clone().add(b).multiplyScalar(.5);mid.y-=.06;
          const cv=new THREE.QuadraticBezierCurve3(a,mid,b),rp=new THREE.Mesh(new THREE.TubeGeometry(cv,6,.022,4),M('#c9b48a'));G.add(rp);}prev=[lx,y];}});}
    /* stone abutment at the shore */
    if(!SW)for(let i=0;i<5;i++)for(let j=0;j<2;j++)B(G,1.1,.55,(W+2)/5-.06,['#bfb08e','#b3a483','#c9bb98'][(i+j)%3],.4+j*.2,y0-.6-j*.5,-(W+2)/2+(i+.5)*(W+2)/5);
    /* kerbs and handrails along the approach; a gap where the head starts */
    [-1,1].forEach(s=>{for(let lx=0;lx<Lp;lx+=2){const ya=deckY(lx),yb=deckY(Math.min(Lp,lx+2)),mid=(ya+yb)/2,len=Math.min(2,Lp-lx);
        const k=new THREE.Mesh(new THREE.BoxGeometry(len,.12,.14),M('#6a5440'));k.position.set(lx+len/2,mid+.06,s*(W/2-.07));k.rotation.z=Math.atan2(yb-ya,len);k.castShadow=true;G.add(k);
        CY(G,.05,.05,1.0,'#8a7a62',lx,ya,s*(W/2-.07),6);
        const r=new THREE.Mesh(new THREE.BoxGeometry(len,.08,.1),M(ST.rail));r.position.set(lx+len/2,mid+1.0,s*(W/2-.07));r.rotation.z=Math.atan2(yb-ya,len);r.castShadow=true;G.add(r);
        const r2=r.clone();r2.position.y=mid+.55;G.add(r2);}});
    /* the T-head: a wide platform on a grid of piles */
    const hx1=Lp,hx2=Lp+HL;for(let lx=hx1;lx<=hx2+.01;lx+=3)for(let lz=-HW/2+.15;lz<=HW/2-.14;lz+=HW/4-.075){pile(lx,lz,DY-.32);}
    for(let lx=hx1;lx<=hx2+.01;lx+=3)B(G,.3,.22,HW+.2,'#6a5a46',lx,DY-.5,0);
    plank(hx1,hx2,-HW/2,HW/2,()=>DY,'head');
    /* mooring piles standing above the deck at the head corners and the berth face; gulls perch on them */
    const perch=[];const mpile=(lx,lz)=>{const b=bed(lx,lz)-.3;CY(G,.21,.23,Math.max(.1,SEA+.25-b),'#3f4a33',lx,b,lz,10);CY(G,.22,.22,.22,'#ddd6c0',lx,SEA+.15,lz,10);CY(G,.21,.21,DY+1.05-(SEA+.37),'#7d6e5a',lx,SEA+.37,lz,10,true);CY(G,.23,.21,.06,'#5a4a3a',lx,DY+1.05,lz,10);perch.push([lx,DY+1.11,lz]);solids.push([wx(lx,lz),wz(lx,lz),.3]);};
    [[hx2+.25,-HW/2+.4],[hx2+.25,-HW/4],[hx2+.25,HW/4],[hx2+.25,HW/2-.4],[hx1+.3,-HW/2-.25],[hx1+HL/2,-HW/2-.25]].forEach(([a,b])=>mpile(a,b));
    /* kerbs round the head, handrail on the shore-facing sides only (the end face and the pontoon side stay open for boarding) */
    B(G,HL,.12,.14,'#6a5440',hx1+HL/2,DY,-HW/2+.07);B(G,HL,.12,.14,'#6a5440',hx1+HL/2,DY,HW/2-.07);B(G,.14,.12,HW,'#6a5440',hx2-.07,DY,0);
    [-1,1].forEach(s=>{const z1=s*W/2,z2=s*HW/2;for(let lz=Math.min(z1,z2);lz<Math.max(z1,z2)-.01;lz+=1.5){CY(G,.05,.05,1,'#8a7a62',hx1+.07,DY,lz+.75,6);}
      const r=B(G,.1,.08,Math.abs(z2-z1),ST.rail,hx1+.07,DY+1,(z1+z2)/2);});
    for(let lx=hx1;lx<hx2;lx+=1.5)CY(G,.05,.05,1,'#8a7a62',lx+.75,DY,-HW/2+.07,6);B(G,HL,.08,.1,ST.rail,hx1+HL/2,DY+1,-HW/2+.07);
    /* bollards and tyre fenders on the berth face (the ferry ties up along x = hx2) */
    for(let lz=-HW/2+1.2;lz<HW/2-1;lz+=2.6){CY(G,.16,.2,.42,'#2e3236',hx2-.45,DY,lz,10,true);CY(G,.24,.24,.07,'#2e3236',hx2-.45,DY+.42,lz,10);
      const ty=new THREE.Mesh(new THREE.TorusGeometry(.3,.12,6,12),M('#1e2022'));ty.position.set(hx2+.12,DY-.55,lz+1.3);ty.rotation.y=Math.PI/2;G.add(ty);}
    berths.push({x:wx(hx2+2.6,0),z:wz(hx2+2.6,0),ang:(op.ang||0)+Math.PI/2,kind:'ferry'});
    /* the shelter: posts, a pitched tin roof, benches, string lights */
    const sx=hx1+HL*.55,sz=-HW/4-.4;if(IT.shelter){const S=grp(sx,DY,sz,0,G);[[-1.9,-1.3],[1.9,-1.3],[-1.9,1.3],[1.9,1.3]].forEach(([a,b])=>{CY(S,.07,.07,2.5,'#e8e2d4',a,0,b,8,true);solids.push([wx(sx+a,sz+b),wz(sx+a,sz+b),.2]);});
    [-1,1].forEach(k=>{const r=new THREE.Mesh(new THREE.BoxGeometry(4.4,.06,1.75),M(ST.roof));r.position.set(0,2.75,k*.78);r.rotation.x=k*.32;r.castShadow=true;S.add(r);});
    B(S,4.5,.1,.1,'#e8e2d4',0,2.98,0);[-1,1].forEach(k=>{B(S,3.4,.08,.42,'#9a7854',0,.45,k*.95);B(S,3.4,.4,.06,'#9a7854',0,.53,k*1.17);[-1.5,1.5].forEach(a=>B(S,.06,.45,.4,'#5a4a3a',a,0,k*.95));});
    const bulbs=[];for(let i=0;i<9;i++){const u=i/8,b=mesh(new THREE.SphereGeometry(.06,8,6),MG('#ffe2a0'),-1.9+u*3.8,2.45-Math.sin(u*Math.PI)*.18,0,S);bulbs.push(b);}lamps.push({bulbs,base:'#ffe2a0'});}
    spots.shelter=[wx(sx,sz),wz(sx,sz)];
    /* ticket kiosk where the approach meets the head */
    const kx=hx1+1.1,kz=W/2+1.6;if(IT.kiosk){const K=grp(kx,DY,kz,0,G);B(K,1.8,2.1,1.5,'#f2ece0',0,0,0,true);B(K,2.1,.12,1.8,ST.kiosk,0,2.1,0);B(K,1.0,.7,.05,'#2f4a5a',0,1.0,-.77);B(K,1.2,.08,.3,'#b07a4a',0,.95,-.85);
    const sg=document.createElement('canvas');sg.width=256;sg.height=64;{const c=sg.getContext('2d');c.fillStyle='#1d3a6e';c.fillRect(0,0,256,64);c.fillStyle='#f6f2e8';c.font='bold 30px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('FERRY TICKETS',128,34);}
    const st=new THREE.CanvasTexture(sg);st.encoding=GAMMA?THREE.LinearEncoding:THREE.sRGBEncoding;const sm=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.4),new THREE.MeshBasicMaterial({map:st}));sm.position.set(0,1.85,-.77);sm.rotation.y=Math.PI;if(o.mirror)sm.scale.x=-1;K.add(sm);
    solids.push([wx(kx,kz),wz(kx,kz),1.1]);}spots.kiosk=[wx(kx,kz-1.3),wz(kx,kz-1.3)];
    /* lamp posts along the approach (alternate sides) and on the head */
    const lamp=(lx,lz,y)=>{const Lg=grp(lx,y,lz,(Math.sign(lz)||1)*Math.PI/2,G);/* the arm leans in over the deck */CY(Lg,.05,.07,3.0,'#2e3a44',0,0,0,8,true);B(Lg,.5,.05,.05,'#2e3a44',.2,2.95,0);const hd=mesh(new THREE.BoxGeometry(.24,.3,.24),MG('#ffd890'),.42,2.7,0,Lg);
      B(Lg,.22,.06,.22,'#2e3a44',.42,2.88,0);
      /* a warm pool of light on the deck under the lamp, seen from the game's high camera at night */
      const pool=new THREE.Mesh(new THREE.CircleGeometry(1.5,24),new THREE.MeshBasicMaterial({color:L2(new THREE.Color('#ffcf80')),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));pool.rotation.x=-Math.PI/2;pool.position.set(.42,.03,0);pool.renderOrder=3;Lg.add(pool);
      lamps.push({bulbs:[hd],base:'#ffd890',pool});solids.push([wx(lx,lz),wz(lx,lz),.15]);};
    if(IT.lamps)for(let lx=5,k=0;lx<Lp-1;lx+=8,k++)lamp(lx,(k%2?1:-1)*(W/2-.2),deckY(lx));if(IT.lamps){lamp(hx2-.6,-HW/2+.6,DY);lamp(hx2-.6,HW/2-.6,DY);}
    /* flagpole with a moving flag */
    if(IT.flag){const fx=hx1+.6,fz=-HW/2+.7,Fg=grp(fx,DY,fz,0,G);CY(Fg,.05,.06,6,'#f2f0ea',0,0,0,8,true);CY(Fg,.09,.09,.08,'#d8b04a',0,6,0,8);
      const geo=new THREE.PlaneGeometry(1.6,1.0,12,4);geo.translate(.8,0,0);const cv=document.createElement('canvas');cv.width=128;cv.height=80;const c=cv.getContext('2d');
      c.fillStyle=ST.flag;c.fillRect(0,0,128,80);c.fillStyle='#f6f2e8';c.fillRect(0,32,128,16);c.fillStyle='#f2c230';c.beginPath();c.arc(40,40,11,0,7);c.fill();
      const tx=new THREE.CanvasTexture(cv);tx.encoding=GAMMA?THREE.LinearEncoding:THREE.sRGBEncoding;const fm=new THREE.Mesh(geo,new THREE.MeshToonMaterial({map:tx,gradientMap:grad,side:THREE.DoubleSide}));fm.position.set(.05,5.4,0);Fg.add(fm);
      flags.push({m:fm,base:geo.attributes.position.array.slice()});solids.push([wx(fx,fz),wz(fx,fz),.15]);}
    /* life ring, fish-cleaning table with a tap, bins, crab pots, rope coils, crates */
    if(IT.lifeRing){const lx=hx1+HL-1.6,lz=-HW/2+.5;CY(G,.04,.04,1.4,'#c8443a',lx,DY,lz,6);const r=new THREE.Mesh(new THREE.TorusGeometry(.34,.09,8,16),M('#f07a2a'));r.position.set(lx,DY+1.05,lz+.1);G.add(r);
      [0,1,2,3].forEach(k=>{const b=new THREE.Mesh(new THREE.BoxGeometry(.06,.2,.12),M('#f6f2e8'));b.position.set(lx+Math.cos(k*1.57)*.34,DY+1.05+Math.sin(k*1.57)*.34,lz+.1);b.rotation.z=k*1.57;G.add(b);});}
    {const tx=hx1+HL-2.2,tz=HW/2-.8;if(IT.fishTable){const T=grp(tx,DY,tz,0,G);B(T,1.6,.08,.7,'#d8dcdf',0,.9,0,true);[[-.7,-.28],[.7,-.28],[-.7,.28],[.7,.28]].forEach(([a,b])=>B(T,.06,.9,.06,'#9aa0a6',a,0,b));
      CY(T,.03,.03,.5,'#c8ccd0',.6,.98,.25,6);B(T,.25,.04,.04,'#c8ccd0',.48,1.46,.25);CY(T,.2,.18,.6,'#2f6a4a',-1.1,0,.1,10,true);solids.push([wx(tx,tz),wz(tx,tz),.9]);}
      spots.fish.push([wx(hx1+HL-1,HW/2-.4),wz(hx1+HL-1,HW/2-.4),(op.ang||0)+Math.PI/2]);}
    if(IT.crabPots)for(let i=0;i<3;i++){const px=hx1+1.6+i*.75,pz=-HW/2+1.3;const C=grp(px,DY,pz,rnd()*.5,G);CY(C,.32,.32,.5,'#2f5a6a',0,0,0,8,true);CY(C,.33,.33,.04,'#e8d070',0,.48,0,8);}
    for(let i=0;i<2;i++){const c=new THREE.Mesh(new THREE.TorusGeometry(.22,.06,6,14),M('#d8c890'));c.rotation.x=-Math.PI/2;c.position.set(hx2-1.3,DY+.06+i*.07,HW/2-2.4-i*.04);G.add(c);}
    if(IT.crates){B(G,.6,.45,.6,'#b07a4a',hx1+2.8,DY,HW/2-1.4,true);B(G,.6,.45,.6,'#a06a3a',hx1+3.4,DY,HW/2-1.2,true);B(G,.5,.4,.5,'#b07a4a',hx1+3.05,DY+.45,HW/2-1.3,true);}
    spots.fish.push([wx(hx2-.6,-HW/4-1.2),wz(hx2-.6,-HW/4-1.2),op.ang||0],[wx(Lp*.6,-W/2+.4),wz(Lp*.6,-W/2+.4),(op.ang||0)-Math.PI/2]);
    /* Wharf Builder decor: bunting along the approach rails, benches facing the water, big planters on the head, string lights */
    if(IT.bunting)[-1,1].forEach(sd=>{const z=sd*(W/2-.07),cols=['#e8443a','#f2c230','#2f6fb0','#f6f2e8','#3aa06a'];for(let lx=.5,i=0;lx<Lp-1;lx+=.55,i++){const y=deckY(lx)+1.18+Math.sin((lx%4)/4*Math.PI)*-.12;
      const t=new THREE.Mesh(new THREE.ConeGeometry(.12,.24,3),M(cols[i%5]));t.position.set(lx,y-.1,z);t.rotation.x=Math.PI;t.rotation.y=sd*Math.PI/2;G.add(t);}
      for(let lx=0;lx<Lp-1;lx+=4){const a=new THREE.Vector3(lx,deckY(lx)+1.2,z),b=new THREE.Vector3(Math.min(Lp-1,lx+4),deckY(Math.min(Lp-1,lx+4))+1.2,z),m=a.clone().add(b).multiplyScalar(.5);m.y-=.12;
        G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a,m,b),6,.012,4),M('#e8dcc0')));}});
    if(IT.benches)for(let lx=Math.min(8,Lp*.35),k=0;lx<Lp-2&&k<3;lx+=Math.max(6,Lp*.3),k++){const sd=k%2?1:-1,Bg=grp(lx,deckY(lx),sd*(W/2-.45),sd>0?0:Math.PI,G);
      B(Bg,1.5,.06,.4,'#9a7854',0,.42,0,true);B(Bg,1.5,.32,.05,'#9a7854',0,.5,.2);[-.65,.65].forEach(a=>B(Bg,.06,.42,.38,'#5a4a3a',a,0,0));solids.push([wx(lx,sd*(W/2-.45)),wz(lx,sd*(W/2-.45)),.35]);}
    if(IT.planters)[[hx1+.9,-HW/2+2.2],[hx1+.9,HW/2-2.4],[hx2-1.6,0]].forEach(([a,b])=>{const Pg=grp(a,DY,b,0,G);CY(Pg,.42,.34,.55,'#b5603c',0,0,0,10,true);CY(Pg,.44,.44,.06,'#9a5032',0,.55,0,10);
      for(let i=0;i<7;i++){const an=i/7*6.28,l=new THREE.Mesh(new THREE.ConeGeometry(.09,.9,4),M(['#3f8a4a','#5aa05a','#2f7a40'][i%3]));l.position.set(Math.cos(an)*.12,1.0,Math.sin(an)*.12);l.rotation.set(Math.sin(an)*.5,0,-Math.cos(an)*.5);Pg.add(l);}
      for(let i=0;i<4;i++)mesh(new THREE.SphereGeometry(.07,6,5),M(['#f07a9a','#f2c230','#f6f2e8','#e8443a'][i]),Math.cos(i*1.6)*.25,.68,Math.sin(i*1.6)*.25,Pg);solids.push([wx(a,b),wz(a,b),.5]);});
    if(IT.lights){const bl=[];[-1,1].forEach(sd=>{for(let lx=1;lx<Lp;lx+=.9){const b=mesh(new THREE.SphereGeometry(.05,6,5),MG('#ffe2a0'),lx,deckY(lx)+1.32,sd*(W/2-.07),G);bl.push(b);}});
      for(let lz=-HW/2+.5;lz<HW/2;lz+=.9)bl.push(mesh(new THREE.SphereGeometry(.05,6,5),MG('#ffe2a0'),hx1+.07,DY+1.32,lz,G));lamps.push({bulbs:bl,base:'#ffe2a0'});}
    /* the pontoon: off the head's +z side, a hinged gangway down to it; it rides the tide and swell */
    if(op.pontoon){const gl=4.2,pz1=HW/2+gl,pw=2.6,pl=7,px=hx1+HL/2;const Pg=grp(px,SEA+.3,pz1+pw/2,0,G);
      B(Pg,pl,.18,pw,'#9a7c5c',0,0,0,true);for(let i=0;i<Math.floor(pl/.2);i++)B(Pg,.17,.04,pw-.1,['#b08a62','#a07c58'][i%2],-pl/2+.1+i*.2,.18,0);
      [-2.6,0,2.6].forEach(a=>[-.8,.8].forEach(b=>{const d=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,.9,10),M('#2f6fb0'));d.rotation.x=Math.PI/2;d.position.set(a,-.18,b);Pg.add(d);}));
      [-pl/2+.4,pl/2-.4].forEach(a=>[-1,1].forEach(s=>CY(Pg,.07,.09,.16,'#2e3236',a,.22,s*(pw/2-.18),8)));
      /* guide piles the pontoon slides on */[-pl/2-.25,pl/2+.25].forEach(a=>{const lx=px+a,lz=pz1+pw/2;const b=bed(lx,lz)-.3;CY(G,.2,.22,DY+.6-b,'#7d6e5a',lx,b,lz,10,true);CY(G,.21,.21,.22,'#ddd6c0',lx,SEA+.15,lz,10);perch.push([lx,DY+.66,lz]);});
      const Gw=grp(px,DY,HW/2,0,G);const gp=grp(0,0,0,0,Gw);B(gp,1.3,.08,gl,'#8a7a62',0,-.04,gl/2,true);[-1,1].forEach(s=>{B(gp,.05,.9,gl,'#c8ccd0',s*.62,0,gl/2);});
      for(let i=1;i<gl/.4;i++)B(gp,1.2,.03,.05,'#6a5a46',0,.01,i*.4);
      pont={g:Pg,px,pz:pz1+pw/2,pl,pw,y:SEA+.3,gl,gp,base:SEA+.3};gang={x:px,z:HW/2};spots.pontoon=[wx(px,pz1+pw/2),wz(px,pz1+pw/2)];
      berths.push({x:wx(px,pz1+pw+1.4),z:wz(px,pz1+pw+1.4),ang:op.ang||0,kind:'boat'});
      /* dinghies tied to the pontoon */
      for(let i=0;i<(op.boats||0);i++){const bx=px-1.8+i*3.4,bz=pz1+pw+1.1+i*.2;const Bt=grp(bx,SEA,bz,(rnd()-.5)*.3,G);
        const hull=new THREE.Mesh(new THREE.CylinderGeometry(.75,.55,.5,12,1,true),M(['#f6f2e8','#c8443a','#2f6fb0'][i%3]));hull.scale.set(2.1,1,1);hull.position.y=.12;hull.castShadow=true;Bt.add(hull);
        B(Bt,2.6,.06,1.0,'#9a7854',0,.12,0);B(Bt,.3,.05,1.2,'#b08a62',.3,.3,0);B(Bt,.3,.05,1.2,'#b08a62',-.6,.3,0);CY(Bt,.03,.03,.3,'#2e3236',-1.4,.3,0,6);
        const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()]),new THREE.LineBasicMaterial({color:L2(new THREE.Color('#e8dcc0'))}));G.add(ln);
        boats.push({g:Bt,x:bx,z:bz,ph:rnd()*6,a0:Bt.rotation.y,cleat:[bx,pz1+pw-.2],line:ln});}}
    /* gulls on the pile tops: they sit, preen, now and then take off, circle the head and come back */
    const gb=new THREE.SphereGeometry(.13,10,8),gw=new THREE.BoxGeometry(.34,.02,.12);
    for(let i=0;i<Math.min(op.gulls||0,perch.length);i++){const p=perch[(i*2)%perch.length];const Gl=grp(p[0],p[1],p[2],rnd()*6,G);const b=mesh(gb,M('#f6f6f2'),0,.1,0,Gl);b.scale.set(1.5,1,1);
      mesh(new THREE.SphereGeometry(.08,8,6),M('#f6f6f2'),.17,.2,0,Gl);const bk=mesh(new THREE.ConeGeometry(.025,.1,5),M('#e8b030'),.27,.19,0,Gl);bk.rotation.z=-Math.PI/2;
      const w1=mesh(gw,M('#a8b0b6'),-.02,.14,.12,Gl),w2=mesh(gw,M('#a8b0b6'),-.02,.14,-.12,Gl);[-.04,.04].forEach(z=>CY(Gl,.012,.012,.1,'#e8b030',0,0,z,4));
      gulls.push({g:Gl,home:p,w1,w2,st:'sit',tm:3+rnd()*14,ph:rnd()*6,cx:hx1+HL/2,cz:0,r:6+rnd()*5,dir:rnd()<.5?-1:1});}
    spots.end=[wx(hx2-1,0),wz(hx2-1,0)];spots.shore=[wx(-(D.SW||0)-1.5,0),wz(-(D.SW||0)-1.5,0)];
    return api;},
  /* where Kip can stand: the approach (inside the rails), the head, the gangway and the pontoon; null elsewhere */
  h(x,z){if(!D)return null;const[lx,lz]=toL(x,z),{W,Lp,HL,HW,DY,deckY}=D,m=.28;
    if(lx>=0&&lx<=Lp&&Math.abs(lz)<=W/2-m)return deckY(lx);
    if(D.SW>0&&lx>=-D.SW-.3&&lx<0&&Math.abs(lz)<=W/2-.1-m)return D.walkY(Math.max(-D.SW,lx));
    if(lx>=-.6&&lx<0&&Math.abs(lz)<=W/2-m)return deckY(0);
    if(lx>=Lp&&lx<=Lp+HL-.15&&Math.abs(lz)<=HW/2-m)return DY;
    if(pont){const gx=pont.px;if(Math.abs(lx-gx)<=.55&&lz>=HW/2-m&&lz<=HW/2+pont.gl){const u=(lz-HW/2)/pont.gl;return DY+(pont.y+.2-DY)*Math.max(0,u);}
      if(Math.abs(lx-pont.px)<=pont.pl/2-.15&&Math.abs(lz-pont.pz)<=pont.pw/2-.15)return pont.y+.2;}
    return null;},
  tick(dt,op){if(!D)return;op=op||{};t+=dt;const dark=op.dark||0,wind=op.wind==null?.5:op.wind;
    /* tide (slow) + swell: the pontoon rides it, the gangway tilts to meet it */
    const swell=(x,z)=>Math.sin(t*1.1+x*.35)*.05+Math.sin(t*.7+z*.5)*.04,tide=Math.sin(t*.05)*.18;
    if(pont){pont.y=pont.base+tide+swell(pont.px,pont.pz);pont.g.position.y=pont.y;pont.g.rotation.z=Math.sin(t*.9)*.012;pont.g.rotation.x=Math.sin(t*.8+1)*.01;
      const dy=(pont.y+.2)-D.DY;pont.gp.rotation.x=Math.atan2(-dy,pont.gl)*-1;pont.gp.scale.z=Math.hypot(pont.gl,dy)/pont.gl;}
    /* boats bob, swing a little on their lines; the rope follows */
    boats.forEach(b=>{const y=SEA+tide+swell(b.x,b.z)*1.6;b.g.position.y=y;b.g.rotation.z=Math.sin(t*1.3+b.ph)*.06;b.g.rotation.x=Math.sin(t*.9+b.ph)*.04;b.g.rotation.y=b.a0+Math.sin(t*.13+b.ph)*.12;
      const bow=new THREE.Vector3(-1.4,.3,0).applyEuler(b.g.rotation).add(b.g.position),cl=new THREE.Vector3(b.cleat[0],(pont?pont.y:SEA)+.3,b.cleat[1]),P=b.line.geometry.attributes.position;
      for(let i=0;i<4;i++){const u=i/3,v=bow.clone().lerp(cl,u);v.y-=Math.sin(u*Math.PI)*.18;P.setXYZ(i,v.x,v.y,v.z);}P.needsUpdate=true;});
    /* flag ripples with the wind */
    flags.forEach(f=>{const p=f.m.geometry.attributes.position,b=f.base;for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1];const a=x/1.6;p.setZ(i,Math.sin(t*(4+wind*4)-x*3.2+y*.8)*.16*a*(.4+wind));p.setY(i,y-a*a*.18*(1-wind));}p.needsUpdate=true;f.m.geometry.computeVertexNormals();});
    /* lamps: off by day, warm at dusk and night, a soft flicker on the string lights */
    lamps.forEach((l,k)=>{const c=new THREE.Color(l.base);const on=Math.min(1,Math.max(0,dark*1.3-.1));const f=on*(.85+.15*Math.sin(t*7+k*2.3)*(l.bulbs.length>1?1:.2));
      const col=new THREE.Color('#5a5448').lerp(c,f);l.bulbs.forEach(b=>{if(b.material.__own!==b){b.material=b.material.clone();b.material.__own=b;}b.material.color.copy(L2(col));});if(l.pool)l.pool.material.opacity=.42*f;});
    /* gulls */
    gulls.forEach(g=>{g.tm-=dt;if(g.st==='sit'){g.w1.rotation.x=.05;g.w2.rotation.x=-.05;g.g.rotation.y+=Math.sin(t*.7+g.ph)*.002;if(g.tm<0){g.st='fly';g.tm=7+rnd()*7;g.a=Math.atan2(g.home[2]-g.cz,g.home[0]-g.cx);}}
      else if(g.st==='fly'){g.a+=dt*.55*g.dir;const x=g.cx+Math.cos(g.a)*g.r,z=g.cz+Math.sin(g.a)*g.r,y=D.DY+3.5+Math.sin(t*.8+g.ph)*.6;g.g.position.set(x,y,z);g.g.rotation.y=-g.a-g.dir*Math.PI/2;
        const f=Math.sin(t*12+g.ph)*.7;g.w1.rotation.x=f;g.w2.rotation.x=-f;if(g.tm<0)g.st='home';}
      else{const p=g.g.position,d=Math.hypot(g.home[0]-p.x,g.home[2]-p.z);const s=Math.min(1,dt*1.6);p.x+=(g.home[0]-p.x)*s;p.z+=(g.home[2]-p.z)*s;p.y+=(g.home[1]-p.y)*s;
        const f=Math.sin(t*14+g.ph)*.5;g.w1.rotation.x=f;g.w2.rotation.x=-f;if(d<.05){g.st='sit';g.tm=6+rnd()*16;p.set(g.home[0],g.home[1],g.home[2]);}}});}};
return api;}
window.WHARF_ENGINE={create};})();
