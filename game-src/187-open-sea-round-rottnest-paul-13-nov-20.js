/* the open sea round Rottnest (Paul, 13 Nov 2026: 50% more room on every side the other maps allow; the West End side meets the Perth maps at x 96) */
/* Paul (13 Nov): room past the West End too. The Perth maps live east of x 99.5 in the same scene, but while Kip is out on the boat the
   game treats him as on Rottnest (see zoneOf below) and those maps stay hidden, so the sea can run on over their spot. */
function seaBounds(){return{x1:TB.x1-140,x2:TB.x2+60,z1:TB.z1-65,z2:TB.z2+65};}
function sea2Water(x,z,h){const SB=seaBounds();if(x>SB.x2-4||x<SB.x1+4||z<SB.z1+4||z>SB.z2-4)return false;if(typeof SHIPS!=='undefined'&&SHIPS.hit(x,z))return false;if(landD(x,z)>=-.7)return false;if(h==null)return true;const c=Math.cos(h),sn=Math.sin(h);for(const[a,b]of[[2,0],[-1.7,0],[0,.8],[0,-.8],[1,.6],[1,-.6]])if(landD(x+c*a-sn*b,z+sn*a+c*b)>=-.3)return false;return true;}
function sea2Tick(dt){if(!BOAT.g)return;const t=performance.now()/1000;BOAT.mat.uniforms.uT.value=t;BOAT.mat.uniforms.uN.value=(typeof NIGHT==='number'?NIGHT:0)*.75;
  if(BOAT.on){player.x=BOAT.x;player.z=BOAT.z;}sea2Place();
  BOAT.wake.material.opacity=Math.min(.5,Math.abs(BOAT.v)/10);
  // dolphins come when the boat is moving in deeper water
  const deep=-landD(BOAT.x,BOAT.z),go=BOAT.on&&BOAT.v>2.5&&deep>5;BOAT.dol.forEach((m,i)=>{m.visible=go;if(!go)return;const side=i===1?-1:1,ph=t*3.2+i*2.1,ahead=1.8+i*.7;
    const x=BOAT.x+Math.cos(BOAT.h)*ahead-Math.sin(BOAT.h)*side*(.9+i*.3),z=BOAT.z+Math.sin(BOAT.h)*ahead+Math.cos(BOAT.h)*side*(.9+i*.3);m.position.set(x,Math.max(-.3,Math.sin(ph))*.55-.15,z);m.scale.x=Math.cos(BOAT.h)>=0?1:-1;});
  if(go&&!BOAT.seen.dol){BOAT.seen.dol=1;popText('Dolphins! They ride the bow wave',{x:BOAT.x,y:2,z:BOAT.z});}
  BOAT.pods.forEach((p,j)=>{p.ms.forEach((m,k)=>{const a=t*.4+k*1.57+j,ph=t*2.6+k*1.3;m.position.set(p.x+Math.cos(a)*5,Math.max(-.35,Math.sin(ph))*.6-.15,p.z+Math.sin(a)*3.5);m.scale.x=-Math.sin(a)>=0?1:-1;});
    if(BOAT.on&&Math.hypot(BOAT.x-p.x,BOAT.z-p.z)<12&&!BOAT.seen['p'+j]){BOAT.seen['p'+j]=1;S.coins=(S.coins||0)+15;popText('A dolphin pod plays round the boat! +15 coins',{x:BOAT.x,y:2.2,z:BOAT.z});}});
  BOAT.seals.forEach((q,j)=>{if(BOAT.on&&Math.hypot(BOAT.x-q.x,BOAT.z-q.z)<10&&!BOAT.seen['s'+j]){BOAT.seen['s'+j]=1;S.coins=(S.coins||0)+15;popText('Seals sunning on the rocks! +15 coins',{x:BOAT.x,y:2.2,z:BOAT.z});}});
  BOAT.wh.forEach((w,i)=>{const s=Math.sin(t*.35+w.ph);w.m.position.set(w.x+Math.sin(t*.05+i)*6,s>.2?(s-.2)*.9-.35:-.6,w.z+Math.cos(t*.05+i)*6);w.m.visible=s>.2;
    const sp=s>.7;w.sp.visible=sp;if(sp)w.sp.position.set(w.m.position.x+1.2,.3,w.m.position.z);
    if(BOAT.on&&w.m.visible&&Math.hypot(BOAT.x-w.m.position.x,BOAT.z-w.m.position.z)<16&&!BOAT.seen['w'+i]){BOAT.seen['w'+i]=1;S.coins=(S.coins||0)+25;popText('A humpback whale! +25 coins',{x:BOAT.x,y:2.2,z:BOAT.z});}});}
function sea2Drive(dt){let mx=0,mz=0;if(keys.has('a')||keys.has('arrowleft'))mx-=1;if(keys.has('d')||keys.has('arrowright'))mx+=1;if(keys.has('w')||keys.has('arrowup'))mz-=1;if(keys.has('s')||keys.has('arrowdown'))mz+=1;
  if(joyId!==null){mx+=joyV.x;mz+=joyV.y;}if(MIR)mx=-mx;let m=Math.hypot(mx,mz);if(m>1){mx/=m;mz/=m;m=1;}
  const cy=Math.cos(yaw),sy=Math.sin(yaw),wx=mx*cy+mz*sy,wz=-mx*sy+mz*cy;
  if(m>.1){const th=Math.atan2(wz,wx);let dh=th-BOAT.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));BOAT.h+=Math.sign(dh)*Math.min(Math.abs(dh),(BOAT.turn||2.4)*dt);BOAT.v+=((BOAT.vmax||7)*m*Math.max(.2,Math.cos(dh))-BOAT.v)*Math.min(1,dt*1.2);}else BOAT.v*=Math.max(0,1-dt*.9);
  const nx=BOAT.x+Math.cos(BOAT.h)*BOAT.v*dt,nz=BOAT.z+Math.sin(BOAT.h)*BOAT.v*dt;if(sea2Water(nx,nz,BOAT.h)){BOAT.x=nx;BOAT.z=nz;}else{/* Paul (13 Nov): the boat got stuck along the coast; slide along the shore instead of bouncing when a nearby heading is clear */let ok=false;for(const da of[.35,-.35,.7,-.7,1.1,-1.1]){const a2=BOAT.h+da,sx=BOAT.x+Math.cos(a2)*BOAT.v*dt*.7,sz=BOAT.z+Math.sin(a2)*BOAT.v*dt*.7;if(sea2Water(sx,sz,a2)){BOAT.x=sx;BOAT.z=sz;BOAT.v*=.97;BOAT.h+=da*.04;ok=true;break;}}if(!ok)BOAT.v*=-.25;}
  player.x=BOAT.x;player.z=BOAT.z;player.moving=false;player.face=Math.cos(BOAT.h)>=0?1:-1;
  player.mesh.visible=true;player.bikeMesh.visible=false;setFrame(player.mesh,0);
  player.mesh.position.set(BOAT.x-Math.cos(BOAT.h)*.15,(BOAT.deckY||.34)+Math.sin(performance.now()/700)*.04,BOAT.z-Math.sin(BOAT.h)*.15);player.mesh.scale.x=player.face;player.blob.position.set(0,-50,0);}
// leaving by fast travel or bus while out on the boat: the boat goes back to the jetty by itself and Kip travels on
function boatPark(){if(typeof BOAT==='undefined'||!BOAT.on)return;BOAT.on=false;BOAT.v=0;if(BOAT.home){BOAT.x=BOAT.home.x;BOAT.z=BOAT.home.z;BOAT.h=Math.PI;}if(BOAT.g){BOAT.g.position.x=BOAT.x;BOAT.g.position.z=BOAT.z;BOAT.g.rotation.y=-BOAT.h;}player.x=BOAT.dock.x;player.z=BOAT.dock.z;}
if(SEA2_ON){const _up=updatePlayer;updatePlayer=function(dt){if(BOAT.on){sea2Drive(dt);return;}_up(dt);};
  const _tg=cbdTargets;cbdTargets=function(T){_tg(T);if(!BOAT.g||zoneOf(player.x)!=='island')return;
    if(BOAT.on&&-landD(BOAT.x,BOAT.z)>6&&Math.abs(BOAT.v)<1.6)T.push({x:BOAT.x,z:BOAT.z,r:3,label:'Fish here for rare deep-water fish',act:()=>{BOAT.v=0;startFishing({name:'the deep water off Rottnest',zone:'island',boat:true});}});
    if(BOAT.on){const d=BOAT.dock;if(Math.hypot(BOAT.x-d.x,BOAT.z-d.z)<5)T.push({x:BOAT.x,z:BOAT.z,r:3,label:'Tie up at the jetty',act:()=>{BOAT.on=false;BOAT.v=0;player.x=d.x;player.z=d.z;}});}
    else T.push({x:BOAT.dock.x,z:BOAT.dock.z,r:1.6,label:'Take the tour boat round Rottnest (whales, dolphins, seals, rare fish)',act:()=>{BOAT.on=true;BOAT.v=0;popText('Drive with the joystick · come back to the jetty to tie up',{x:BOAT.x,y:2,z:BOAT.z});}});};}
// ---------- Rottnest declutter (Paul, Nov 2026): little houses that crowd the main paths shrink and step back from them;
// ones that sit right on a path are taken away. Anything you can use (a shop, a door, a lot for sale, the café) stays as it is.
function pxDeclutter(gs){const V=new THREE.Vector3(),B=new THREE.Box3(),L=new THREE.Box3();scene.updateMatrixWorld(true);const out={shrunk:0,gone:0,kept:0};
  const lbox=o=>{B.setFromObject(o);if(B.isEmpty())return null;L.makeEmpty();for(const x of[B.min.x,B.max.x])for(const y of[B.min.y,B.max.y])for(const z of[B.min.z,B.max.z]){V.set(x,y,z);scene.worldToLocal(V);L.expandByPoint(V);}return L.clone();};
  let T=[];try{T=buildTargets();}catch(e){}const lanes=(typeof BLANES!=='undefined'?BLANES:[]).filter(l=>l[0][0]<99.5);
  const near=(b,pad)=>{const cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2,hx=(b.max.x-b.min.x)/2+pad,hz=(b.max.z-b.min.z)/2+pad;let best=1e9,dir=null;
    const test=(a,c,w)=>{for(let k=0;k<=10;k++){const t=k/10,px=a[0]+(c[0]-a[0])*t,pz=a[1]+(c[1]-a[1])*t;const dx=Math.max(0,Math.abs(px-cx)-hx),dz=Math.max(0,Math.abs(pz-cz)-hz),d=Math.hypot(dx,dz)-w;if(d<best){best=d;dir=[cx-px,cz-pz];}}};
    for(const p of MAIN)for(let i=0;i<p.length-1;i++)test(p[i],p[i+1],.6);for(const l of lanes)test(l[0],l[1],(l[2]||1.15)/2);return[best,dir];};
  // main paths only: the short spurs that lead to a door don't count
  const plen=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L;};const MAIN=PATHS.filter(p=>p.length>2||plen(p)>16);
  (gs||scene.children.slice()).forEach(g=>{if(!g.isGroup||!g.visible||g.__pxSkip||g===CAFE_PX?.g)return;(pxDeclutter.seen=pxDeclutter.seen||new Set()).add(g);const b=lbox(g);if(!b)return;const cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;
    if(cx>99.5||cx<-260||b.max.y-b.min.y<1.3||b.max.x-b.min.x>9||b.max.z-b.min.z>9)return;
    let wall=false;g.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'){const p=o.geometry.parameters;if(p.height>1.2&&Math.max(p.width,p.depth)>1.5)wall=true;}});if(!wall)return;
    if(Math.hypot(cx-player.x,cz-player.z)<6)return;
    const used=T.some(t=>t.x>b.min.x-2.2&&t.x<b.max.x+2.2&&t.z>b.min.z-2.2&&t.z<b.max.z+2.2);
    const core=b.clone();core.expandByVector(new THREE.Vector3(-.3,0,-.3));const[d,dir]=near(core,0);if(d>1.3)return;
    const cols=colliders.filter(c=>c.x1<1e8&&c.x1>=b.min.x-.3&&c.x2<=b.max.x+.3&&c.z1>=b.min.z-.3&&c.z2<=b.max.z+.3);
    (out.list=out.list||[]).push([Math.round(cx),Math.round(cz),+d.toFixed(1),+(b.max.x-b.min.x).toFixed(1)]);if(d<-.4){g.visible=false;cols.forEach(c=>{c.x1=c.z1=c.x2=c.z2=1e9;});const ins=new Set();g.traverse(o=>ins.add(o));scene.traverse(o=>{if(ins.has(o)||!o.isMesh||!o.visible||(o.userData&&o.userData.frames&&o.userData.frames.length>1))return;const q=lbox(o);if(q&&q.max.x-q.min.x>6)return;if(q&&q.min.x>=b.min.x-.35&&q.max.x<=b.max.x+.35&&q.min.z>=b.min.z-.35&&q.max.z<=b.max.z+.35&&q.max.y<=b.max.y+.2){o.visible=false;o.__declut=1;}});out.gone++;return;}
    // shrink to 70% round its footprint centre, then slide away from the path until it clears it by a metre
    const k=.7,px=g.position.x,pz=g.position.z;g.scale.multiplyScalar(k);g.position.x=cx+(px-cx)*k;g.position.z=cz+(pz-cz)*k;
    cols.forEach(c=>{c.x1=cx+(c.x1-cx)*k;c.x2=cx+(c.x2-cx)*k;c.z1=cz+(c.z1-cz)*k;c.z2=cz+(c.z2-cz)*k;});
    let nb=lbox(g),n=Math.hypot(dir[0],dir[1])||1,ux=dir[0]/n,uz=dir[1]/n,moved=0;
    for(let s=0;s<12&&nb&&near(nb,0)[0]<1;s++){g.position.x+=ux*.3;g.position.z+=uz*.3;moved+=.3;nb.min.x+=ux*.3;nb.max.x+=ux*.3;nb.min.z+=uz*.3;nb.max.z+=uz*.3;}
    cols.forEach(c=>{c.x1+=ux*moved;c.x2+=ux*moved;c.z1+=uz*moved;c.z2+=uz*moved;});out.shrunk++;});
  pxDeclutter.out=out;window.__declut=out;}
var SP2_LIVE=true;const SP2_ON=SP2_LIVE||/[?&#]sp2\b/.test(location.search+location.hash);// Look Lab: South Perth phases 1-5 (Paul, Nov 2026)
