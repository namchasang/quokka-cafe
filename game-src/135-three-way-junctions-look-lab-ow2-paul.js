// ===== three-way junctions (Look Lab ?ow2, Paul Nov 2026, from his street photo): the side road flares out at the mouth, a kerbed teardrop splits
// it, a grass "pork-chop" island sets off the free left-turn slip lane, give-way line and turn arrows on the approach =====
const TEE3=[];O.tee3L=TEE3;O.tee3=(x,z,tx,tz,nx,nz,hw,sw)=>{if(!OWR2)return;if(TEE3.some(t=>Math.hypot(t[0]-x,t[1]-z)<3))return;TEE3.push([x,z,tx,tz,nx,nz,hw,sw]);};
O.tee3Build=()=>{if(!TEE3.length)return 0;const P=[],C=[],I=[];const col=h=>{const c=new THREE.Color(h).convertSRGBToLinear();return[c.r,c.g,c.b];};
  const ASP=col('#5a5c60'),KERB=col('#e8e4da'),GR=col('#6aa040'),WH=col('#f4f2ec');
  const poly=(pts,y,c)=>{const b=P.length/3;pts.forEach(p=>{P.push(p[0],(p[2]!==undefined?p[2]:gy(p[0],p[1]))+y,p[1]);C.push(...c);});for(let k=1;k<pts.length-1;k++)I.push(b,b+k+1,b+k);};
  TEE3.forEach(([x,z,tx,tz,nx,nz,hw,sw])=>{const W=(u,v)=>[x+nx*(hw+v)+tx*u,z+nz*(hw+v)+tz*u];const y0=gy(x+nx*hw,z+nz*hw);const Wy=(u,v)=>{const p=W(u,v);p[2]=y0;return p;};
    // asphalt flare: the mouth widens to the slip lane on +u, with a curved corner on each side
    const fl=[];for(let k=0;k<=6;k++){const a=k/6*Math.PI/2;fl.push(Wy(-sw-2.2+2.2*(1-Math.cos(a)),-.05+2.2*Math.sin(a)));}
    const fr=[];for(let k=6;k>=0;k--){const a=k/6*Math.PI/2;fr.push(Wy(sw+3.2-3.2*(1-Math.cos(a)),-.05+3.2*Math.sin(a)));}
    poly([Wy(0,-.05)].concat(fl,[Wy(-sw,5),Wy(sw,5)],fr),.135,ASP);
    // pork-chop island between the slip lane and the turning lanes (kerb then grass)
    const pc=(s)=>[Wy(.35*sw+.1*s,.9-.1*s),Wy(sw+1.25-.25*s,.55+.12*s),Wy(sw-.15-.12*s,2.8-.25*s)];poly(pc(0),.2,KERB);poly(pc(1),.215,GR);
    // teardrop splitter on the side road
    const td=s=>[Wy(-.12,1.3+s*.15),Wy(-.42+s*.08,2.4),Wy(-.3+s*.06,4.6-s*.2),Wy(-.05-s*.03,4.6-s*.2),Wy(.12-s*.06,2.4)];poly(td(0),.2,KERB);poly(td(1),.215,col('#d8d2c4'));
    // give-way line, centre line and arrows on the inbound half (u<0)
    for(let u=-sw+.1;u<-.15;u+=.32)poly([Wy(u,.75),Wy(u+.18,.75),Wy(u+.18,.62),Wy(u,.62)],.15,WH);
    poly([Wy(-.04,4.7),Wy(.04,4.7),Wy(.04,6.6),Wy(-.04,6.6)],.15,WH);
    const arrow=(u0,v0,dir)=>{poly([Wy(u0-.05,v0),Wy(u0+.05,v0),Wy(u0+.05,v0+.9),Wy(u0-.05,v0+.9)],.15,WH);poly([Wy(u0,v0-.05),Wy(u0+dir*.38,v0+.12),Wy(u0+dir*.12,v0+.2),Wy(u0+dir*.12,v0+.04)],.15,WH);};
    arrow(-sw*.5,1.7,-1);arrow(-sw*.5,1.7,1);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-16}));m.receiveShadow=true;m.userData.L='roads';m.name='rk:tee3';scene.add(m);return TEE3.length;};
// arterial tees in the suburbs: find the real road directions out of each vertex from the drawn main roads (they may have been joined or extended)
if(OWR2){VX.forEach(v=>{if(!v.arms||v.arms.length!==3)return;if(O.KWP&&O.KWP.some(p=>Math.hypot(p[0]-v.x,p[1]-v.z)<10))return;const dirs=[];
    STREETS.forEach(s=>{if(s.kind!=='art')return;const P=s.P;let bi=-1,bd=1.2;for(let i=0;i<P.length;i++){const d=Math.hypot(P[i][0]-v.x,P[i][1]-v.z);if(d<bd){bd=d;bi=i;}}if(bi<0)return;
      [-1,1].forEach(sg=>{let j=bi,acc=0;while(j+sg>=0&&j+sg<P.length&&acc<3){acc+=Math.hypot(P[j+sg][0]-P[j][0],P[j+sg][1]-P[j][1]);j+=sg;}if(acc<1.5)return;let dx=P[j][0]-v.x,dz=P[j][1]-v.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;if(!dirs.some(d=>d[0]*dx+d[1]*dz>.85))dirs.push([dx,dz]);});});
    if(dirs.length!==3)return;let best=null;for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const d=dirs[i][0]*dirs[j][0]+dirs[i][1]*dirs[j][1];if(!best||d<best.d)best={d,i,j};}if(best.d>-.8)return;
    const k=3-best.i-best.j,n=dirs[k],t=[-n[1],n[0]];v.tee=1;O.tee3(v.x,v.z,t[0],t[1],n[0],n[1],1.5,1.5);});}
// ===== road audit fixes (Look Lab ?ow2, Paul Nov 2026, from the audit agent's drive-through) =====
// 1. main roads cut by the Mitchell are joined across it on bridges (like the Kwinana); 2. a street end that stops a few units short of another road
// runs on to meet it; a residential street that still ends in nothing gets a small turning circle
if(OWR2)try{const nrm=(dx,dz)=>{const l=Math.hypot(dx,dz)||1;return[dx/l,dz/l];};
  // 1. across the Mitchell
  if(MP&&O.brg){const MB=new Map(),mk=(x,z)=>Math.floor(x/6)*10007+Math.floor(z/6);for(let i=1;i<MP.length;i++){const a=MP[i-1],b=MP[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5);for(let t=0;t<=n;t++){const p=[a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n];const k=mk(p[0],p[1]);(MB.get(k)||MB.set(k,[]).get(k)).push(p);}}
    const mpD=(x,z)=>{let m=1e9;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const L=MB.get((Math.floor(x/6)+a)*10007+Math.floor(z/6)+b);if(L)L.forEach(p=>{m=Math.min(m,Math.hypot(p[0]-x,p[1]-z));});}return m;};
    const A=STREETS.filter(s=>s.kind==='art'&&s.P.length>2),ends=[];A.forEach(s=>[0,1].forEach(e=>{const P=s.P,p=e?P[P.length-1]:P[0],q=e?P[P.length-3]:P[2];if(mpD(p[0],p[1])<18){const d=nrm(p[0]-q[0],p[1]-q[1]);ends.push({s,e,p,dx:d[0],dz:d[1]});}}));let nJ=0;
    ends.forEach(a=>{if(a.used)return;let best=null;ends.forEach(b=>{if(b===a||b.used||b.s===a.s)return;const vx=b.p[0]-a.p[0],vz=b.p[1]-a.p[1],L=Math.hypot(vx,vz);if(L>40||L<4)return;if((vx*a.dx+vz*a.dz)/L<.9||-(vx*b.dx+vz*b.dz)/L<.9)return;let mid=false;for(let t=.15;t<.85;t+=.05)if(mpD(a.p[0]+vx*t,a.p[1]+vz*t)<4)mid=true;if(mid&&(!best||L<best.L))best={b,L};});
      if(!best)return;const b=best.b;ends.forEach(x=>{if(x.s===a.s||x.s===b.s)x.used=1;});const PA=a.e?a.s.P:a.s.P.slice().reverse(),PB=b.e?b.s.P.slice().reverse():b.s.P,n=Math.ceil(best.L),fill=[];for(let t=1;t<n;t++)fill.push([a.p[0]+(b.p[0]-a.p[0])*t/n,a.p[1]+(b.p[1]-a.p[1])*t/n]);
      const ri=ROUTES.indexOf(b.s.P);if(ri>=0)ROUTES.splice(ri,1);const ra=ROUTES.indexOf(a.s.P);a.s.P=PA.concat(fill,PB);if(ra>=0)ROUTES[ra]=a.s.P;STREETS.splice(STREETS.indexOf(b.s),1);
      let bi=0,bd=1e9;fill.forEach((p,i)=>{const d=mpD(p[0],p[1]);if(d<bd){bd=d;bi=i;}});const c=fill[bi]||a.p,d=nrm(b.p[0]-a.p[0],b.p[1]-a.p[1]);O.brg.push({x:c[0],z:c[1],dx:d[0],dz:d[1]});nJ++;});O.mpJoined=nJ;}
  // 2. stubs and loose ends
  const LK=new Set(['local','main','art','lane','ramp','street']),HW={art:3.25,main:1.5,local:1.25,lane:.5,ramp:.8,street:1.25};const SB=new Map(),sk=(x,z)=>Math.floor(x/4)*100003+Math.floor(z/4);
  const addSeg=(a,b,w,own)=>{const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let t=0;t<=n;t++){const x=a[0]+(b[0]-a[0])*t/n,z=a[1]+(b[1]-a[1])*t/n,k=sk(x,z);let L=SB.get(k);if(!L)SB.set(k,L=[]);const last=L[L.length-1];if(!last||last[0]!==a||last[1]!==b)L.push([a,b,w,own]);}};
  STREETS.forEach(s=>{if(!LK.has(s.kind)||!s.P||s.P.length<2)return;for(let i=1;i<s.P.length;i++)addSeg(s.P[i-1],s.P[i],HW[s.kind],s);});RIBS.forEach(r=>{if(r.hidden||!r.P2||(r.m&&r.m.visible===false))return;for(let i=1;i<r.P2.length;i++)addSeg(r.P2[i-1],r.P2[i],r.w/2,r);});
  const hitAt=(x,z,own,slack)=>{let best=null;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=SB.get((Math.floor(x/4)+a)*100003+Math.floor(z/4)+b);if(!L)continue;for(const g of L){if(g[3]===own)continue;const d=segDist(x,z,g[0],g[1]);if(d<g[2]+slack&&(!best||d<best.d))best={d,g};}}return best;};
  const nearFwy=(x,z)=>(MP&&fwD(x,z)<9)||(O.KWP&&O.KWP.some(p=>Math.abs(p[0]-x)<9&&Math.abs(p[1]-z)<9&&Math.hypot(p[0]-x,p[1]-z)<9));
  const bulbs=STREETS.filter(s=>s.kind==='bulb'||s.kind==='abulb').map(s=>s.P[0]);let nExt=0,nBulb=0;const add=[];
  STREETS.forEach(s=>{if(!LK.has(s.kind)||!s.P||s.P.length<2||s.kind==='lane')return;[0,1].forEach(e=>{const P=s.P,p=e?P[P.length-1]:P[0],q=e?P[P.length-2]:P[1];if(hitAt(p[0],p[1],s,.5))return;if(bulbs.some(b=>Math.hypot(b[0]-p[0],b[1]-p[1])<1.5))return;
    const d=nrm(p[0]-q[0],p[1]-q[1]);let hit=-1;for(let t=.5;t<=6.5;t+=.5){const x=p[0]+d[0]*t,z=p[1]+d[1]*t;if(!landAt(x,z)&&z>=0&&z<WZ)break;const h=hitAt(x,z,s,0);if(h){hit=t+Math.min(1,h.g[2]*.5);break;}}
    if(hit>0){const ext=[];for(let t=Math.min(1,hit);t<=hit+.01;t+=1)ext.push([p[0]+d[0]*t,p[1]+d[1]*t]);if(ext.length){s.P=e?P.concat(ext):ext.reverse().concat(P);nExt++;}return;}
    if((s.kind==='local'||s.kind==='main')&&landAt(p[0],p[1])&&!nearFwy(p[0],p[1])){add.push({P:[[p[0],p[1]]],kind:'bulb'});nBulb++;}});});
  add.forEach(s=>STREETS.push(s));O.auditFix={extended:nExt,bulbs:nBulb,mpBridges:O.mpJoined||0};console.log('OWLOG audit fixes',JSON.stringify(O.auditFix));}catch(e){console.error('audit fixes',e);}
