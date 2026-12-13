// ---------- 3. the plan: arterial grid, suburbs (cells), centres, coast towns ----------
const CX=52,CZ=40,GX0=N?N.X0:0,GZ0=0,m=3.4;
const zLo=N?Math.max(N.ZMIN,-300):0;
const cbd=T.cbd?[T.cbd.x,T.cbd.z]:[154,34],freo=T.freo?[T.freo.x,T.freo.z]:[21,172];
const I0=0,I1=Math.ceil(((N?Math.max(WX,N.X1):WX)-GX0)/CX),J0=Math.floor((zLo-GZ0)/CZ),J1=Math.ceil((WZ-GZ0)/CZ);
const cellOf=(i,j)=>({i,j,x0:GX0+i*CX,z0:GZ0+j*CZ});
const CELLS=new Map(),cid=(i,j)=>i*1000+j;
for(let i=I0;i<I1;i++)for(let j=J0;j<J1;j++){const c=cellOf(i,j);let n=0,t=0;for(let a=4;a<CX-3;a+=4)for(let b=4;b<CZ-3;b+=4){t++;const x=c.x0+a,z=c.z0+b;if(subA(x,z)&&free(x,z,0))n++;}c.cov=n/t;
  if(c.cov<.25)continue;const cx=c.x0+CX/2,cz=c.z0+CZ/2,dC=Math.hypot(cx-cbd[0],cz-cbd[1]),dF=Math.hypot(cx-freo[0],cz-freo[1]);
  c.style=(OWR2&&dF<70)?'grid':(dC<64||dF<36)?'old':'mod';c.north=cz<0;c.h=hs(i*3.3,j*7.1);CELLS.set(cid(i,j),c);}
const isCell=(i,j)=>CELLS.has(cid(i,j));
// arterial edges: sampled every unit; a sample is good on land, clear of other roads/rail/freeway/towns, next to a suburb
const ART=[],VX=new Map(),vk=(i,j)=>i*1000+j;
const artOK=(x,z)=>landAt(x,z)&&rdD(x,z,0)>3.4&&fwD(x,z)>8.2&&(z<-40||z>WZ||rdD(x,z,1)>2.4)&&!nearTown(x,z,2)&&(z>=0||!N||N.sd(x,z)>4)&&(subA(x,z)||subA(x+5,z)||subA(x-5,z)||subA(x,z+5)||subA(x,z-5));
const runs=(pts)=>{const R=[];let cur=null;pts.forEach(p=>{if(artOK(p[0],p[1])){if(!cur){cur=[];R.push(cur);}cur.push(p);}else cur=null;});return R.filter(r=>r.length>=6);};
for(let i=I0;i<=I1;i++)for(let j=J0;j<=J1;j++){
  // horizontal edge (i,j)->(i+1,j) borders cells (i,j-1) and (i,j); vertical edge (i,j)->(i,j+1) borders (i-1,j) and (i,j)
  if(isCell(i,j-1)||isCell(i,j)){const x0=GX0+i*CX,z=GZ0+j*CZ,pts=[];for(let a=0;a<=CX;a++)pts.push([x0+a,z]);runs(pts).forEach(r=>{ART.push({P:r,h:1,i,j});});}
  if(isCell(i-1,j)||isCell(i,j)){const x=GX0+i*CX,z0=GZ0+j*CZ,pts=[];for(let b=0;b<=CZ;b++)pts.push([x,z0+b]);runs(pts).forEach(r=>{ART.push({P:r,h:0,i,j});});}}
// owroads2 (Paul, Nov 2026): road = 4-lane arterial linking the areas; it never stops short. Runs on one grid edge with a short
// gap between them are joined, and an arterial that ends in the open carries on along its grid line to the next road
const ARTL=()=>ART.reduce((t,a)=>t+a.P.length,0);O.artBefore=ARTL();
if(OWR2){const artOK2=(x,z)=>landAt(x,z)&&rdD(x,z,0)>3.4&&fwD(x,z)>8.2&&(z<-40||z>WZ||rdD(x,z,1)>2.4)&&!nearTown(x,z,2)&&(z>=0||!N||N.sd(x,z)>4);
  const byEdge=new Map();ART.forEach(a=>{const k=a.h+'|'+a.i+'|'+a.j;(byEdge.get(k)||byEdge.set(k,[]).get(k)).push(a);});
  byEdge.forEach(L=>{if(L.length<2)return;L.sort((p,q)=>(p.h?p.P[0][0]-q.P[0][0]:p.P[0][1]-q.P[0][1]));for(let i=L.length-1;i>0;i--){const A=L[i-1],B=L[i],a=A.P[A.P.length-1],b=B.P[0],gap=Math.hypot(b[0]-a[0],b[1]-a[1]);let ok=gap<16;for(let t=0;t<=1&&ok;t+=.1){const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(!landAt(x,z)||fwD(x,z)<8.2)ok=false;}
    if(ok){const fill=[];for(let t=1;t<gap;t++)fill.push([a[0]+(b[0]-a[0])*t/gap,a[1]+(b[1]-a[1])*t/gap]);A.P=A.P.concat(fill,B.P);ART.splice(ART.indexOf(B),1);L.splice(i,1);}}});
  const onArt=(x,z,self)=>ART.some(a=>a!==self&&a.P.some(p=>Math.abs(p[0]-x)<1.2&&Math.abs(p[1]-z)<1.2));
  ART.slice().forEach(a=>{[0,1].forEach(e=>{const P=a.P,p=e?P[P.length-1]:P[0],q=e?P[P.length-2]:P[1];if(onArt(p[0],p[1],a))return;const dx=Math.sign(p[0]-q[0]),dz=Math.sign(p[1]-q[1]);const ext=[];let hit=false;
    for(let t=1;t<=CX*1.5;t++){const x=p[0]+dx*t,z=p[1]+dz*t;if(rdD(x,z,0)<3.6||onArt(x,z,a)){hit=true;break;}if(!artOK2(x,z))break;ext.push([x,z]);}
    if(hit&&ext.length)a.P=e?P.concat(ext):ext.reverse().concat(P);});});O.artAfter=ARTL();}
if(OWR2){ART.slice().forEach(a=>{if(!a.P.some(p=>inFreo(p[0],p[1],.5)))return;const R=[];let cur=[];a.P.forEach(p=>{if(inFreo(p[0],p[1],.5)){if(cur.length)R.push(cur);cur=[];}else cur.push(p);});if(cur.length)R.push(cur);ART.splice(ART.indexOf(a),1);R.forEach(P=>{if(P.length>=3)ART.push(Object.assign({},a,{P}));});});}
/* Paul Nov 2026: 4-lane roads running beside the Kwinana are residential streets (2 lanes), not main roads */
const KWST=[];if(OWR2&&O.KWP){const KB=new Map(),kb=(x,z)=>Math.floor(x/6)*10007+Math.floor(z/6);for(let i=1;i<O.KWP.length;i++){const a=O.KWP[i-1],b=O.KWP[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/2);for(let t=0;t<=n;t++){const x=a[0]+(b[0]-a[0])*t/n,z=a[1]+(b[1]-a[1])*t/n,k=kb(x,z);(KB.get(k)||KB.set(k,[]).get(k)).push([x,z]);}}
  const kwD=(x,z)=>{let m=1e9;for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){const L=KB.get((Math.floor(x/6)+dx)*10007+Math.floor(z/6)+dz);if(L)L.forEach(p=>{m=Math.min(m,Math.hypot(p[0]-x,p[1]-z));});}return m;};
  ART.slice().forEach(a=>{let n=0;a.P.forEach(p=>{if(kwD(p[0],p[1])<16)n++;});if(n>a.P.length*.4){KWST.push(a);ART.splice(ART.indexOf(a),1);}});O.artToStreet=KWST.length;}
// which arterial arms reach each grid vertex
ART.forEach(a=>{const p0=a.P[0],p1=a.P[a.P.length-1];[[p0,0],[p1,1]].forEach(([p,e])=>{const vi=Math.round((p[0]-GX0)/CX),vj=Math.round((p[1]-GZ0)/CZ);if(Math.hypot(p[0]-(GX0+vi*CX),p[1]-(GZ0+vj*CZ))<.6){const k=vk(vi,vj);let v=VX.get(k);if(!v)VX.set(k,v={i:vi,j:vj,x:GX0+vi*CX,z:GZ0+vj*CZ,arms:[]});v.arms.push([a,e]);}});});
// names: invented from bush and bird words (no real suburb names)
const NA=['Wattle','Quenda','Marri','Bluegum','Jarrah','Heron','Bilby','Numbat','Sandpiper','Boronia','Kurrajong','Paperbark','Honeyeater','Wren','Kestrel','Saltbush','Ironbark','Grevillea','Firetail','Banjine','Zamia','Moonah','Gidgee','Rosella','Plover','Corella','Tuart','Kwongan','Pardalote','Dunnart'];
const NB=['brook','vale','rise','glen','downs','heights','ridge','wood','field','crest','hollow','lea','dale','mead','bank','park'];
const usedN=new Set();const nameOf=(h)=>{for(let t=0;t<40;t++){const a=NA[((h*977+t*7)|0)%NA.length],b=NB[((h*331+t*3)|0)%NB.length];const n=a+(b==='park'||b==='heights'||b==='rise'?' '+b[0].toUpperCase()+b.slice(1):b);if(!usedN.has(n)){usedN.add(n);return n;}}return 'Parkside';};
// local centres: each suburb takes one 4-way (or 3-way) crossroads at its corner with enough room in that quadrant
const CEN=[];
const quadOK=(c,sa,sb,ca,cb)=>{let n=0,t=0;for(let u=m;u<m+18;u+=2)for(let v=m;v<m+12;v+=2){t++;const x=c.x0+ca+sa*u,z=c.z0+cb+sb*v;if(subA(x,z)&&free(x,z,.5)&&landAt(x,z))n++;}return n/t;};
[...CELLS.values()].sort((a,b)=>b.cov-a.cov).forEach(c=>{let best=null;[[0,0],[1,0],[0,1],[1,1]].forEach(([qa,qb])=>{const v=VX.get(vk(c.i+qa,c.j+qb));if(!v||v.used||v.arms.length<3)return;const q=quadOK(c,qa?-1:1,qb?-1:1,qa*CX,qb*CZ);if(q<.8)return;const sc=v.arms.length*10+q;if(!best||sc>best.sc)best={v,qa,qb,sc};});
  if(!best)return;best.v.used=1;const C={c,v:best.v,sa:best.qa?-1:1,sb:best.qb?-1:1,ca:best.qa*CX,cb:best.qb*CZ,h:c.h,name:nameOf(c.h*1000+c.i*31+c.j)};c.cen=C;CEN.push(C);});
// a centre's quadrant (plan coords inside its cell) is kept for it
const inCen=(c,a,b,pad)=>{const C=c.cen;if(!C)return false;const u=(a-C.ca)*C.sa,v=(b-C.cb)*C.sb;return u>m-.5-(pad||0)&&u<m+18.4+(pad||0)&&v>m-.5-(pad||0)&&v<m+12.4+(pad||0);};

