// ===== Fremantle centre (Look Lab ?ow2, Paul Nov 2026): a grid of small two-lane town streets, limestone shopfronts on every block, and landmarks (market hall, town hall clock tower, café strip, boat shed) =====
if(OWR2&&T.freo)try{if(O.inFreo){/* the square is Fremantle's own grid: other plans' streets and signals inside it go */for(let i=STREETS.length-1;i>=0;i--){const P=STREETS[i].P;if(P&&P.length&&P.filter(p=>O.inFreo(p[0],p[1],-.5)).length>=P.length*.5){const ri=ROUTES.indexOf(P);if(ri>=0)ROUTES.splice(ri,1);STREETS.splice(i,1);}}for(let i=SIGS.length-1;i>=0;i--)if(O.inFreo(SIGS[i].x,SIGS[i].z,-.5))SIGS.splice(i,1);}const t=T.freo,g=t.g,[gx,gz]=[t.x,t.z],gox=g.position.x,goz=g.position.z,sc=g.scale.x||1,gy0=g.position.y;
  const hsh=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);},PIT=6,K=5,R=K*PIT,keep=(x,z)=>{const a=(x-gox)/sc,b=(z-goz)/sc;return a>-12&&a<11&&b>-11&&b<6;};/* the old harbour piece stays as it is */
  const nearRail=(x,z)=>RAIL&&RAIL.some((p,i)=>i&&segDist(x,z,RAIL[i-1],p)<1.8);
  const okPt=(x,z)=>landAt(x,z)&&[[3.5,0],[-3.5,0],[0,3.5],[0,-3.5],[2.5,2.5],[-2.5,2.5],[2.5,-2.5],[-2.5,-2.5]].every(([a,b])=>landAt(x+a,z+b))/* solid ground only: nothing out on the moles or little islands (Paul Nov 2026) */&&!keep(x,z)&&!nearRail(x,z)&&Math.abs(x-gx)<=R+.01&&Math.abs(z-gz)<=R+.01;
  // streets on the grid lines, in runs over land
  const lines=[];for(let k=-K;k<=K;k++){const xs=[],zs=[];for(let q=-R;q<=R;q+=1){xs.push([gx+k*PIT,gz+q]);zs.push([gx+q,gz+k*PIT]);}lines.push([xs,0],[zs,k===0?1:0]);}
  let nS=0;lines.forEach(([L,main])=>{let cur=[];const flush=()=>{if(cur.length>2){addStreet(cur,main?'main':'local');STREETS[STREETS.length-1].freo=1;ROUTES.push(cur);nS++;}cur=[];};L.forEach(p=>{if(okPt(p[0],p[1])||(Math.abs(Math.abs(p[0]-gx)-R)<.01||Math.abs(Math.abs(p[1]-gz)-R)<.01)&&landAt(p[0],p[1])&&!keep(p[0],p[1]))cur.push(p);else flush();});flush();});
  // a building on each side of a block, facing its street
  const COL=['#efe3c4','#e8d0a0','#f2e6c8','#d8c4a0','#e4d4ac','#f4ead2','#e0c89c'],AW=['#c8344a','#2f6a74','#e8b860','#3e7d5c','#1d3a6e','#e86a1a'];
  const put=(x,z,w,d,h,ry,o)=>{const y=groundAt(x,z)-gy0,s=new THREE.Group();s.position.set((x-gx)/sc,y/sc,(z-gz)/sc);g.add(s);blockB(s,0,0,w,d,h,Object.assign({ry},o));for(let a=-w/2;a<=w/2;a+=.5)for(let b=-d/2;b<=d/2;b+=.5)markPt(x+a,z+b,2);return s;};
  const land4=(x,z,r)=>[[r,r],[-r,r],[r,-r],[-r,-r],[0,0]].every(([a,b])=>okPt(x+a,z+b));
  let nB=0,lm=0;const cen=[];
  for(let i=-K;i<K;i++)for(let j=-K;j<K;j++){const bx=gx+(i+.5)*PIT,bz=gz+(j+.5)*PIT;if(!land4(bx,bz,1.4))continue;cen.push([bx,bz,Math.hypot(bx-gx,bz-gz)]);}
  cen.sort((a,b)=>a[2]-b[2]);
  cen.forEach(([bx,bz],n)=>{const h1=hsh(bx*.7,bz*1.3),h2=hsh(bz*.9,bx*1.1);
    if(n===0){// town hall with a clock tower
      put(bx,bz,3.2,2.6,2.2,0,{base:'#f2e6c8',kind:'stone',rows:2,win:4,seed:301,parapet:1,frame:'#f4ecd8'});const s=put(bx+1.1,bz-.6,.9,.9,4.2,0,{base:'#efe3c4',kind:'stone',rows:3,win:1,seed:302,door:false});
      const ck=mkc(16,16),cx=ck.getContext('2d');PP(cx,'#f6f2e8',0,0,16,16);PP(cx,'#2a3038',7,3,1,6);PP(cx,'#2a3038',8,7,4,1);const cm=new THREE.MeshBasicMaterial({map:TX(ck)});[[0,.46,0],[0,-.46,Math.PI],[.46,0,Math.PI/2],[-.46,0,-Math.PI/2]].forEach(([a,b,r])=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(.6,.6),cm);p.position.set(a,3.6,b);p.rotation.y=r;s.add(p);});
      add(s,new THREE.ConeGeometry(.7,1,4),flat('#5a6a72'),0,4.7,0).rotation.y=Math.PI/4;lm++;return;}
    if(n===1){// market hall: a long gabled shed with a sign
      const s=put(bx,bz,4.2,3.2,1.8,0,{base:'#e8d0a0',kind:'brick',rows:1,win:5,seed:311,gable:.9,roofCol:'#8a5a3a',frame:'#f4ecd8'});const sg=mkc(64,12),sx=sg.getContext('2d');PP(sx,'#2f6a74',0,0,64,12);sx.fillStyle='#f4f2ec';sx.font='bold 9px monospace';sx.textAlign='center';sx.fillText('MARKET HALL',32,10);
      const p=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.5),new THREE.MeshBasicMaterial({map:TX(sg)}));p.position.set(0,2.1,1.62);s.add(p);lm++;return;}
    if(n===2){// boat shed with a sail roof, by the water side of town
      const s=put(bx,bz,3.6,2.4,1.2,0,{base:'#dfe6ea',kind:'plaster',rows:1,win:4,seed:321});[-1,1].forEach(k=>{const r=add(s,new THREE.ConeGeometry(1.4,2.2,3),flat('#f6f6f0'),k*.9,2.3,0);r.scale.set(1,1,.35);});lm++;return;}
    if(Math.max(Math.abs(bx-gx),Math.abs(bz-gz))>PIT*2.6){// outer blocks: limestone cottages with gardens
      [-1,1].forEach(side=>{for(let q=0;q<2;q++){const x=bx-1+q*2,z=bz+side*.95;if(!okPt(x,z))continue;put(x,z,1.5,1.4,1.05,side>0?0:Math.PI,{base:COL[(q+n)%COL.length],kind:(q+n)%2?'brick':'plaster',rows:1,win:2,seed:400+n*5+q,gable:.6,roofCol:['#b8562e','#8a8e94','#6a4a3a','#c86a3a'][(n+q)%4],frame:'#f4ecd8'});nB++;}});return;}
    // ordinary blocks: two or three shopfronts facing the street on the north and south sides, verandahs on the café street
    const cafe=Math.abs(bz-gz)<PIT*1.1;const nn=h1<.5?2:3,w=(PIT-2.7)/nn*1.0;
    [-1,1].forEach(side=>{for(let q=0;q<nn;q++){const x=bx-(PIT-2.7)/2+w*(q+.5),z=bz+side*.85,hh=1.9+((Math.floor(h1*7)+q*3+(side>0?1:0))%4)*.4;if(!okPt(x,z))continue;
      const s=put(x,z,w*.96,1.5,hh,side>0?0:Math.PI,{base:COL[(q*3+(h2*7|0)+(side>0?1:0))%COL.length],kind:(q+n)%3?'stone':'plaster',rows:hh>2?2:1,win:Math.max(1,Math.round(w*1.3)),seed:330+n*7+q,parapet:1,frame:'#f4ecd8',awn:cafe||q===1?AW[(q+n)%AW.length]:null});nB++;
      if(cafe){const vg=new THREE.Group();vg.position.set(0,0,.95);s.add(vg);add(vg,new THREE.BoxGeometry(w*.96,.07,.7),flat('#8a8e94'),0,1.05,0);for(let k=-1;k<=1;k+=2)add(vg,new THREE.CylinderGeometry(.035,.035,1.05,4),flat('#e8e4d8'),k*w*.42,.52,.3);}}});});
  O.freoCentre={streets:nS,shops:nB,landmarks:lm,blocks:cen.length};console.log('OWLOG freo centre',JSON.stringify(O.freoCentre));}catch(e){console.error('freo centre',e);}
// ===== Kwinana exits (Look Lab ?ow2, Paul Nov 2026): no street crosses the Kwinana at grade; where one meets it, it splits into two curved slip roads that merge alongside the freeway (left-in, left-out) =====
if(OWR2&&O.KWP&&O.KWP.length>3)try{const KP=O.KWP,CUT=7.6;
  const KB=new Map(),kb=(x,z)=>Math.floor(x/6)*10007+Math.floor(z/6);for(let i=1;i<KP.length;i++){const a=KP[i-1],b=KP[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5);for(let t=0;t<=n;t++){const p=[a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n,i];const k=kb(p[0],p[1]);(KB.get(k)||KB.set(k,[]).get(k)).push(p);}}
  const kwN=(x,z)=>{let m=1e9,best=null;for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const L=KB.get((Math.floor(x/6)+dx)*10007+Math.floor(z/6)+dz);if(L)L.forEach(p=>{const d=Math.hypot(p[0]-x,p[1]-z);if(d<m){m=d;best=p;}});}return best?{d:m,p:best}:{d:1e9};};
  const BRG=[];O.brg=BRG;O.brLift=(x,z)=>{let m=0;for(const b of BRG){const ox=x-b.x,oz=z-b.z,s=ox*b.dx+oz*b.dz,d=Math.abs(-ox*b.dz+oz*b.dx);if(d>3.5||Math.abs(s)>21)continue;const k=Math.max(0,Math.min(1,(21-Math.abs(s))/13));m=Math.max(m,2.7*k*k*(3-2*k));}return m;};
  const RMP=[],cutK=new Set(['local','main','art','lane','street']);let nCut=0;
  /* main roads that stop either side of the Kwinana are joined across it (then bridged below) */
  {const A=STREETS.filter(s=>s.kind==='art'&&s.P.length>2),ends=[];A.forEach(s=>[0,1].forEach(e=>{const P=s.P,p=e?P[P.length-1]:P[0],q=e?P[P.length-3]:P[2];const k=kwN(p[0],p[1]);if(k.d<16){let dx=p[0]-q[0],dz=p[1]-q[1];const l=Math.hypot(dx,dz)||1;ends.push({s,e,p,dx:dx/l,dz:dz/l});}}));let nJ=0;
    ends.forEach(a=>{if(a.used)return;let best=null;ends.forEach(b=>{if(b===a||b.used||b.s===a.s)return;const vx=b.p[0]-a.p[0],vz=b.p[1]-a.p[1],L=Math.hypot(vx,vz);if(L>34||L<4)return;const al=(vx*a.dx+vz*a.dz)/L,bl=-(vx*b.dx+vz*b.dz)/L;if(al<.93||bl<.93)return;let mid=false;for(let t=.2;t<.8;t+=.1)if(kwN(a.p[0]+vx*t,a.p[1]+vz*t).d<4)mid=true;if(!mid)return;if(!best||L<best.L)best={b,L};});
      if(!best)return;const b=best.b;ends.forEach(x=>{if(x.s===a.s||x.s===b.s)x.used=1;});const PA=a.e?a.s.P:a.s.P.slice().reverse(),PB=b.e?b.s.P.slice().reverse():b.s.P,n=Math.ceil(best.L),fill=[];for(let t=1;t<n;t++)fill.push([a.p[0]+(b.p[0]-a.p[0])*t/n,a.p[1]+(b.p[1]-a.p[1])*t/n]);
      const ri=ROUTES.indexOf(b.s.P);if(ri>=0)ROUTES.splice(ri,1);const ra=ROUTES.indexOf(a.s.P);a.s.P=PA.concat(fill,PB);if(ra>=0)ROUTES[ra]=a.s.P;STREETS.splice(STREETS.indexOf(b.s),1);nJ++;});/* an end with no partner runs straight on over the freeway to the first road on the far side */
    const hitAt=(x,z,self)=>{for(const t of STREETS){if(t===self||!t.P||t.P.length<2||t.kind==='ramp'||t.kind==='bulb'||t.kind==='abulb')continue;for(let i=1;i<t.P.length;i++)if(segDist(x,z,t.P[i-1],t.P[i])<1.2)return true;}for(const r of RIBS){if(r.hidden||!r.P2)continue;for(let i=1;i<r.P2.length;i++)if(segDist(x,z,r.P2[i-1],r.P2[i])<r.w/2)return true;}return false;};
    ends.forEach(a=>{if(a.used)return;let crossed=false,hit=-1;for(let t=1;t<=44;t+=.5){const x=a.p[0]+a.dx*t,z=a.p[1]+a.dz*t;if(!landAt(x,z)&&z<WZ)break;if(kwN(x,z).d<3)crossed=true;else if(crossed&&kwN(x,z).d>7.5&&hitAt(x,z,a.s)){hit=t;break;}}
      if(hit<0)return;const ext=[];for(let t=1;t<=hit;t+=1)ext.push([a.p[0]+a.dx*t,a.p[1]+a.dz*t]);const ra=ROUTES.indexOf(a.s.P);a.s.P=a.e?a.s.P.concat(ext):ext.reverse().concat(a.s.P);if(ra>=0)ROUTES[ra]=a.s.P;a.used=1;nJ++;});
    O.kwJoined=nJ;O.kwEnds=ends.map(e=>[+e.p[0].toFixed(1),+e.p[1].toFixed(1),+e.dx.toFixed(2),+e.dz.toFixed(2),+kwN(e.p[0],e.p[1]).d.toFixed(1)]);}
  const out=[];STREETS.forEach(s=>{const P=s.P;if(!P||!P.length)return;
    if(!cutK.has(s.kind)){if(kwN(P[0][0],P[0][1]).d<CUT+4)return;out.push(s);return;}
    if(!P.some(p=>kwN(p[0],p[1]).d<CUT)){out.push(s);return;}
    if(s.kind==='art'){/* Paul Nov 2026: a main road goes over the Kwinana on a bridge */let bi=0,bd=1e9;P.forEach((p,i)=>{const d=kwN(p[0],p[1]).d;if(d<bd){bd=d;bi=i;}});const a=P[Math.max(0,bi-2)],b=P[Math.min(P.length-1,bi+2)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;BRG.push({x:P[bi][0],z:P[bi][1],dx:dx/l,dz:dz/l});out.push(s);return;}
    nCut++;const ri=ROUTES.indexOf(P);if(ri>=0)ROUTES.splice(ri,1);
    const runs=[];let cur=[],cutBefore=false;P.forEach(p=>{if(kwN(p[0],p[1]).d<CUT){if(cur.length){runs.push({P:cur,a:cutBefore,b:true});cur=[];}cutBefore=true;}else{if(!cur.length)cur.cut=cutBefore;cur.push(p);}});if(cur.length)runs.push({P:cur,a:cutBefore,b:false});
    runs.forEach(r=>{if(r.P.length>=2){const ns={P:r.P,kind:s.kind};out.push(ns);ROUTES.push(r.P);}
      // slip roads from each end that the freeway cut (main roads and through streets only, not house lanes)
      if(s.kind==='lane')return;[[r.a,0],[r.b,1]].forEach(([was,e])=>{if(!was)return;const E=e?r.P[r.P.length-1]:r.P[0];const k=kwN(E[0],E[1]);if(k.d>CUT+3)return;
        if(RMP.some(q=>Math.hypot(q[0]-E[0],q[1]-E[1])<6))return;RMP.push(E);const i=Math.max(1,Math.min(KP.length-1,k.p[2])),a=KP[i-1],b=KP[i];let tx=b[0]-a[0],tz=b[1]-a[1];const tl=Math.hypot(tx,tz)||1;tx/=tl;tz/=tl;
        let nx=E[0]-k.p[0],nz=E[1]-k.p[1];const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;const F=k.p;
        [-1,1].forEach(sg=>{const P0=E,P1=[E[0]-nx*2.2+tx*sg*1.2,E[1]-nz*2.2+tz*sg*1.2],P3=[F[0]+nx*5.0+tx*sg*10,F[1]+nz*5.0+tz*sg*10],P2=[F[0]+nx*5.3+tx*sg*5.5,F[1]+nz*5.3+tz*sg*5.5];
          const R=[];for(let q=0;q<=10;q++){const u=q/10,v=1-u;R.push([v*v*v*P0[0]+3*v*v*u*P1[0]+3*v*u*u*P2[0]+u*u*u*P3[0],v*v*v*P0[1]+3*v*v*u*P1[1]+3*v*u*u*P2[1]+u*u*u*P3[1]]);}
          if(R.every(p=>landAt(p[0],p[1]))){out.push({P:R,kind:'ramp'});markLine(R,1.4,2);drvPaint(R,1.0,1);}});});});});
  STREETS.length=0;out.forEach(s=>STREETS.push(s));
  for(let i=SIGS.length-1;i>=0;i--){const v=SIGS[i];if(kwN(v.x,v.z).d<CUT+2)SIGS.splice(i,1);}
  O.kwExits=RMP;O.kwCut=nCut;console.log('OWLOG kwinana exits',nCut,'streets cut',RMP.length,'exits');}catch(e){console.error('kw exits',e);}
