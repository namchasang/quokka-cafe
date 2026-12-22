// ---------- Stream & Falls Engine (Paul Perth Library, lib/engines/streams/streams.js), embedded for the engine-built maps. Re-embed after engine changes (tools/engines-embed.py). ----------
/* Stream & Falls Engine (Paul Perth Library, lib/engines/streams/streams.js) · Paul, Nov 2026
   Streams found from the ground's own heights on a Darling Scarp-style map: priority-flood fill, D8 flow, flow accumulation; beds carved
   wider where more water joins; each stretch classed by slope into calm tea-coloured runs, rapids, cascades down polished granite and
   rock-rimmed plunge pools; jarrah/marri forest, grass trees, ferns and sedges; the ground with leaf litter, grass tufts, laterite gravel,
   river pebbles and moss by the falls (23 Nov 2026). The lab (lab.html) and the game (Serpentine Falls camp) both call create().
   STREAMS_ENGINE.create({seed, lite, gammaOut, camp:{r}, scarp, cleft, pads:[[x,z,r,lift,sameAs,blend]], paths:[{pts,w}], noGrow(x,z,m)}) -> {root, LAY, camp, pads, deepAt, trees, gAt, slopeAt, nearS, wetAt, inWater, plunge, streams, big, update(dt), setSeason(s), stats}
   Units are metres in the engine's own space (x,z in -80..80); a host places and scales root.
   gammaOut: the host renders with no sRGB output step (the game); colours, textures and shaders then match the lab. */
(function(){'use strict';
function create(o){o=o||{};const SEED=o.seed||7,LITE=!!o.lite,GAMMA=!!o.gammaOut,LUSH=!!o.lush,BLADES=!!o.blades;/* lush: Paul 15 Dec 2026 'ป่าสวยขนาดนี้ทำได้ไม๊': green meadow, wildflowers, teal water, brighter leaves */
const ENC=GAMMA?THREE.LinearEncoding:THREE.sRGBEncoding,L2=c=>GAMMA?c:c.convertSRGBToLinear(),ENCF=GAMMA?'gl_FragColor=LinearTosRGB(gl_FragColor);':'#include <encodings_fragment>';
const root=new THREE.Group();root.name='streams';
const rnd=(()=>{let s=SEED*9301+49297;return()=>((s=(s*16807)%2147483647)/2147483647);})();
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7+SEED*17.3)*43758.5453;return s-Math.floor(s);};
const vn=(x,z)=>{const xi=Math.floor(x),zi=Math.floor(z),fx=x-xi,fz=z-zi,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
  const a=hash(xi,zi),b=hash(xi+1,zi),c=hash(xi,zi+1),d=hash(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
const fbm=(x,z,o)=>{let s=0,a=.5,f=1;for(let i=0;i<(o||5);i++){s+=a*vn(x*f,z*f);a*=.5;f*=2.03;}return s;};

// ---------- 1. height field: plateau (north, -z), the scarp, a cleft, the coastal plain (south, +z) ----------
const N=161,X0=-80,CELL=1,idx=(i,j)=>j*N+i;
const SCARP=o.scarp||0,CLEFT=o.cleft||0;/* o.scarp moves the scarp north (-) or south (+), o.cleft moves the river cleft east/west (Fern Falls, Paul 21 Dec 2026) */
const PTHS=o.paths||[],PLIFT=o.pathLift||0;/* o.pathLift: paths run on a low causeway so streams cross them instead of running down them */
const pathD=(x,z)=>{let m=1e9;for(const P of PTHS){const pts=P.pts,hw=(P.w||2)/2;for(let i=0;i<pts.length-1;i++){const ax=pts[i][0],az=pts[i][1],bx=pts[i+1][0]-ax,bz=pts[i+1][1]-az,l=bx*bx+bz*bz||1,t=Math.max(0,Math.min(1,((x-ax)*bx+(z-az)*bz)/l)),d=Math.hypot(x-ax-bx*t,z-az-bz*t)-hw;if(d<m)m=d;}}return m;};
const scarpZ=x=>-8+SCARP+7*Math.sin(x*.035+1)+3*Math.sin(x*.11);
/* o.gorge (Fern Falls, Paul 22 Dec 2026: 'เอาภาพนี้ทำ fern falls', his key art: a high bridge over a ravine, big falls in two tiers, the river stepping down):
   a river the host lays out itself. All in the host's units (u = host units per engine unit), as functions of z (it runs north to south):
   cx(z) centre, hw(z) half width of the ravine floor, bed(z) floor height, k(z) how steep the sides are, ww(z) half width of the water,
   lips:[{z,end,strands:[[dx,w],...]}] the falls (end = where the cliff mesh fades out), lobe:[x,z,rx,rz,y] high ground the upper falls drop from.
   The ravine is cut into the land after the other streams are found; those that reach it end at its rim. Cliffs are columned rock walls, falls are curtains. */
const GO=o.gorge||null,gu=GO?GO.u:1;
const goD=(x,z)=>Math.abs(x*gu-GO.cx(z*gu))-GO.hw(z*gu);
const goW=(x,z)=>Math.abs(x*gu-GO.cx(z*gu))-GO.ww(z*gu);/* metres (host) from the water's edge */
const goH=(x,z)=>{const Z=z*gu,d=goD(x,z),b=Math.max(0,Math.min(1.7,goW(x,z)));return(GO.bed(Z)+Math.min(b,1)*.78+(b-Math.min(b,1))*.2+(b>1.2?.12*Math.sin(x*.5)*Math.sin(z*.43+1):0)+Math.max(0,d)*GO.k(Z))/gu;};/* the floor rises to a dry bank beside the water */
const goWet=(x,z,m)=>!!GO&&(goW(x,z)<(m||0)||(Math.abs(goD(x,z))<1.15+(m||0)*.35&&GO.k(z*gu)>3));
const goIn=(x,z,m)=>!!GO&&goD(x,z)<(m||0)*gu;
function baseH(x,z){const s=1/(1+Math.exp((z-scarpZ(x))/6));/* 1 on the plateau, 0 on the plain */
  let h=3+20*s+fbm(x*.03,z*.03)*6*s+fbm(x*.08+5,z*.08)*2.2+(1-s)*fbm(x*.02+9,z*.02)*2-(z>0?z*.03:0);
  const mz=x-CLEFT-(6*Math.sin(z*.05)+2);const cleft=Math.exp(-(mz*mz)/(2*(5+Math.max(0,-z)*.05)**2));h-=cleft*Math.min(9,6*s+2)*(z<30+SCARP?1:0);/* the river cleft cut back into the scarp */
  [[-40,-45,9,4],[38,-50,8,3.5],[-55,-20,6,3],[25,-25,5,2.5]].forEach(([gx,gz,r,a])=>{const d=Math.hypot(x-gx,z-gz);h+=a*Math.exp(-(d*d)/(r*r));});/* granite domes */
  (o.pads||[]).forEach(([px,pz,r,lf])=>{const d=Math.hypot(x-px,z-pz);h+=(lf!=null?lf:o.padLift==null?3:o.padLift)*Math.exp(-(d*d)/((r*1.25)**2));});/* pads sit on a low rise so the streams find their way round them */
  if(GO&&GO.lobe){const [lx,lz,rx,rz,ly]=GO.lobe,q=Math.hypot((x*gu-lx)/rx,(z*gu-lz)/rz);if(q<1){const t=Math.min(1,(1-q)/.24),tt=t*t*(3-2*t);h+=(Math.max(h,(ly.call?ly(x*gu,z*gu):ly)/gu+fbm(x*.08,z*.08)*1.5)-h)*tt;}}
  if(PLIFT&&PTHS.length){const d=pathD(x,z);if(d<4)h+=PLIFT*Math.exp(-(Math.max(0,d)**2)/4);}
  return h;}
const H=new Float32Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){let h=baseH(X0+i,X0+j);if(GO)h=Math.min(h,goH(X0+i,X0+j));H[idx(i,j)]=h;}

// ---------- 2. where does the water go: priority-flood fill, D8 directions, flow accumulation ----------
const F=new Float32Array(H),down=new Int32Array(N*N).fill(-1),acc=new Float32Array(N*N).fill(1);
(()=>{const heap=[],done=new Uint8Array(N*N);const push=k=>{heap.push(k);let c=heap.length-1;while(c>0){const p=(c-1)>>1;if(F[heap[p]]<=F[heap[c]])break;[heap[p],heap[c]]=[heap[c],heap[p]];c=p;}};
  const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let c=0;for(;;){const a=2*c+1,b=a+1;let m=c;if(a<heap.length&&F[heap[a]]<F[heap[m]])m=a;if(b<heap.length&&F[heap[b]]<F[heap[m]])m=b;if(m===c)break;[heap[m],heap[c]]=[heap[c],heap[m]];c=m;}}return t;};
  for(let i=0;i<N;i++)for(const j of [0,N-1]){push(idx(i,j));done[idx(i,j)]=1;push(idx(j,i));done[idx(j,i)]=1;}
  while(heap.length){const k=pop(),i=k%N,j=(k/N)|0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=N||b>=N)continue;const n=idx(a,b);if(done[n])continue;done[n]=1;
    if(F[n]<=F[k]+1e-3)F[n]=F[k]+1e-3;down[n]=k;push(n);}}})();
/* down[] from the flood is the drain path for filled pits; for open slopes pick the steepest lower neighbour */
for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const k=idx(i,j);if(F[k]-H[k]>.01)continue;let best=-1,bs=0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const n=idx(i+di,j+dj),s=(F[k]-F[n])/Math.hypot(di,dj);if(s>bs){bs=s;best=n;}}if(best>=0)down[k]=best;}
(()=>{const ord=[...Array(N*N).keys()].sort((a,b)=>F[b]-F[a]);for(const k of ord){const d=down[k];if(d>=0)acc[d]+=acc[k];}})();

// ---------- 3. streams: chains of cells with enough water, smoothed, bed carved ----------
const TH=o.th||160/* o.th: cells of catchment a stream needs (higher = fewer, bigger streams) */,isS=k=>acc[k]>=TH;
const upCount=new Uint8Array(N*N);for(let k=0;k<N*N;k++)if(isS(k)&&down[k]>=0&&isS(down[k]))upCount[down[k]]++;
const seen=new Uint8Array(N*N),chains=[];
for(let k=0;k<N*N;k++){if(!isS(k)||upCount[k])continue;let c=k;const ch=[];while(c>=0&&isS(c)){ch.push(c);if(seen[c])break;seen[c]=1;c=down[c];}if(c>=0&&!isS(c))ch.push(c);if(ch.length>3)chains.push(ch);}
/* chains that end at a junction carry the junction cell as their last point, so the ribbons meet */
const P=[];/* every smoothed stream point: {x,z,y(bed),w,acc,cls,chain} */
function smooth(pts){for(let it=0;it<2;it++){const o=[pts[0]];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];o.push(a.map((v,k)=>v*.75+b[k]*.25),a.map((v,k)=>v*.25+b[k]*.75));}o.push(pts[pts.length-1]);pts=o;}return pts;}
const depthOf=a=>.35+.22*Math.log(a/TH+1),widthOf=a=>Math.min(5,1+Math.sqrt(a)*.075);
const ST=chains.map((ch,ci)=>{let pts=ch.map(k=>{const i=k%N,j=(k/N)|0;return[X0+i,X0+j,F[k],acc[k],F[k]-H[k]];});pts=smooth(pts);
  const S=pts.map(p=>({x:p[0],z:p[1],y:p[2]-depthOf(p[3]),w:widthOf(p[3]),acc:p[3],pit:p[4],cls:'run',chain:ci}));
  for(let i=1;i<S.length;i++)if(S[i].y>S[i-1].y)S[i].y=S[i-1].y;/* the bed never climbs */
  if(GO){const k=S.findIndex(p=>goIn(p.x,p.z,.6));if(k>=0)S.length=0;/* a small stream that would meet the ravine is left out */}
  return S;}).filter(S=>S.length>3);
ST.forEach((S,ci)=>S.forEach(p=>p.chain=ci));
let GCH=null;
if(GO){GCH=[];const ci=ST.length;for(let z=-79.5;z<=79.5;z+=.5){const Z=z*gu,b=GO.bed(Z)/gu;GCH.push({x:GO.cx(Z)/gu,z,y:b,w:2*GO.ww(Z)/gu,acc:TH*9,pit:0,cls:'run',chain:ci,gor:1});}}
// slope classes: calm run, rapids, cascade over granite; pools in filled pits and below each cascade
const CASC=.42,RAP=.14;let nC=0,nP=0,maxDrop=0;const plunge=[];
ST.forEach(S=>{for(let i=0;i<S.length;i++){const a=S[Math.max(0,i-2)],b=S[Math.min(S.length-1,i+2)],d=Math.hypot(a.x-b.x,a.z-b.z)||1,sl=(a.y-b.y)/d;S[i].sl=sl;
    S[i].cls=S[i].pit>.35?'pool':sl>CASC?'casc':sl>RAP?'rap':'run';}
  for(let i=1;i<S.length;i++){if(S[i-1].cls==='casc'&&S[i].cls!=='casc'){let top=i-1;while(top>0&&S[top-1].cls==='casc')top--;const drop=S[top].y-S[i].y;if(drop>2){nC++;maxDrop=Math.max(maxDrop,drop);plunge.push({x:S[i].x,z:S[i].z,y:S[i].y,r:S[i].w*1.3+1.6,top:S[top]});
      for(let k=i;k<Math.min(S.length,i+5);k++){S[k].cls='pool';S[k].lvl=S[i].y+.55;}}}}});
if(GO){GCH.forEach((p,i)=>{const a=GCH[Math.max(0,i-3)],b=GCH[Math.min(GCH.length-1,i+3)],Z=p.z*gu;p.sl=(a.y-b.y)/Math.max(.5,b.z-a.z);p.cls=p.sl>RAP?'rap':'run';if(GO.lips.some(l=>Z>l.z-.45&&Z<l.z+.55))p.cls='casc';});
  GO.lips.forEach(l=>{const Z=l.z+1.5,y=GO.bed(l.z+1)/gu,r=(l.pr||3.4)/gu;plunge.push({x:GO.cx(Z)/gu,z:Z/gu,y,r,gor:1,top:{x:GO.cx(l.z)/gu,z:(l.z-.6)/gu,y:GO.bed(l.z-1)/gu}});nC++;});ST.push(GCH);}
ST.forEach(S=>S.forEach(p=>{if(p.cls==='pool'&&p.lvl==null)p.lvl=p.y+depthOf(p.acc)+(p.pit||0)*.0;}));
nP=plunge.length;
// carve the ground on a finer grid (0.5): channel floor at the bed, banks rising ~0.8 per unit; a bowl under each plunge pool.
// The same pass keeps, for every fine vertex, its nearest stream point (the water surface is built from that, see section 5)
const FN=321,FC=.5,fidx=(i,j)=>j*FN+i;
const hAt=(x,z)=>{const fi=(x-X0),fj=(z-X0),i=Math.max(0,Math.min(N-2,Math.floor(fi))),j=Math.max(0,Math.min(N-2,Math.floor(fj))),u=fi-i,v=fj-j;
  return H[idx(i,j)]*(1-u)*(1-v)+H[idx(i+1,j)]*u*(1-v)+H[idx(i,j+1)]*(1-u)*v+H[idx(i+1,j+1)]*u*v;};
const PTS=[];ST.forEach(S=>S.forEach((p,i)=>{const a=S[Math.max(0,i-1)],b=S[Math.min(S.length-1,i+1)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;p.tx=tx/l;p.tz=tz/l;p.id=PTS.length;PTS.push(p);}));
const G=new Float32Array(FN*FN),NP=new Int32Array(FN*FN).fill(-1),ND=new Float32Array(FN*FN).fill(1e9);
(()=>{const B=new Map(),key=(x,z)=>Math.floor(x/6)+','+Math.floor(z/6);PTS.forEach(p=>{const kk=key(p.x,p.z);(B.get(kk)||B.set(kk,[]).get(kk)).push(p);});
  for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){const x=X0+i*FC,z=X0+j*FC,k=fidx(i,j);let h=hAt(x,z);if(GO&&goIn(x,z,9)){const gh=goH(x,z);h=goD(x,z)>0?Math.min(baseH(x,z),gh):gh;}
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=B.get((Math.floor(x/6)+a)+','+(Math.floor(z/6)+b));if(!L)continue;for(const p of L){const d=Math.hypot(x-p.x,z-p.z);
      if(d<ND[k]){ND[k]=d;NP[k]=p.id;}if(p.gor){if(d<p.w*.5&&p.cls!=='casc'){const t=p.y-.25*(1-(2*d/p.w)**2);if(t<h&&goD(x,z)<=0&&Math.abs(goH(x,z)-p.y)<1)h=t;}continue;}const t=p.y+Math.max(0,d-p.w*.5)*.8;if(t<h)h=t;}}
    if(GO&&goW(x,z)<3){const g=GCH[Math.max(0,Math.min(GCH.length-1,Math.round((z+79.5)*2)))],dd=Math.abs(x-g.x);if(dd<ND[k]||goW(x,z)<0){ND[k]=dd;NP[k]=g.id;}}/* the wide pools reach past the search buckets */
    plunge.forEach(q=>{const d=Math.hypot(x-q.x,z-q.z);if(q.gor){if(d<q.r&&goD(x,z)<=0&&h<q.y+1)h=Math.min(h,q.y-1.1*(1-(d/q.r)**2));return;}if(d<q.r+3){const t=q.y-1.1*Math.max(0,1-(d/q.r)**2)+Math.max(0,d-q.r)*.6;if(t<h)h=t;}});
    G[k]=h;}})();
const gAt=(x,z)=>{const fi=(x-X0)/FC,fj=(z-X0)/FC,i=Math.max(0,Math.min(FN-2,Math.floor(fi))),j=Math.max(0,Math.min(FN-2,Math.floor(fj))),u=fi-i,v=fj-j;
  return G[fidx(i,j)]*(1-u)*(1-v)+G[fidx(i+1,j)]*u*(1-v)+G[fidx(i,j+1)]*(1-u)*v+G[fidx(i+1,j+1)]*u*v;};
const slopeAt=(x,z)=>Math.hypot(gAt(x+1,z)-gAt(x-1,z),gAt(x,z+1)-gAt(x,z-1))/2;
// nearest stream info (for moisture, granite, planting)
/* a camp clearing (o.camp={r}): the flattest dry spot well away from every stream, not far from the biggest falls; the ground there is
   levelled into a gentle pad (edges blend back over 5 m) and no trees, grass trees, shrubs or boulders grow on it */
let CAMP=null;
const NB=new Map();ST.forEach(S=>S.forEach(p=>{const kk=Math.floor(p.x/8)+','+Math.floor(p.z/8);(NB.get(kk)||NB.set(kk,[]).get(kk)).push(p);}));
function nearS(x,z){let best=null,bd=1e9;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=NB.get((Math.floor(x/8)+a)+','+(Math.floor(z/8)+b));if(!L)continue;for(const p of L){const d=Math.hypot(x-p.x,z-p.z);if(d<bd){bd=d;best=p;}}}return{p:best,d:bd};}

if(o.camp){const r=o.camp.r||12,bigQ=plunge.slice().sort((a,b)=>(b.top.y-b.y)-(a.top.y-a.y))[0];let best=null,bs=1e9;
  for(let z=-62;z<=62;z+=3)for(let x=-62;x<=62;x+=3){const ns=nearS(x,z);if(ns.p&&ns.d<r+4)continue;if(plunge.some(q=>Math.hypot(x-q.x,z-q.z)<r+q.r+3))continue;
    let lo=1e9,hi=-1e9;for(let a=0;a<12;a++)for(const rr of [0,r*.5,r]){const h=gAt(x+Math.cos(a*.52)*rr,z+Math.sin(a*.52)*rr);lo=Math.min(lo,h);hi=Math.max(hi,h);}
    const d=bigQ?Math.hypot(x-bigQ.x,z-bigQ.z):0;const sc=(hi-lo)*3+Math.max(0,d-25)*.25+(ns.p?Math.max(0,30-ns.d)*.05:0);if(sc<bs){bs=sc;best=[x,z];}}
  if(best){let sum=0,n=0;for(let a=0;a<16;a++)for(const rr of [0,r*.4,r*.8]){sum+=gAt(best[0]+Math.cos(a*.39)*rr,best[1]+Math.sin(a*.39)*rr);n++;}const y=sum/n;
    for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){const x=X0+i*FC,z=X0+j*FC,d=Math.hypot(x-best[0],z-best[1]);if(d>r+5)continue;const k=fidx(i,j),t=d<r?1:1-(d-r)/5,tt=t*t*(3-2*t);
      G[k]=G[k]*(1-tt)+(y+(fbm(x*.3,z*.3,2)-.5)*.12)*tt;}
    CAMP={x:best[0],z:best[1],y,r};}}
/* o.pads=[[x,z,r,lift],...]: levelled pads for a host's own buildings (Fern Falls pub green, arrival, gates, home): flattened like the camp.
   o.noGrow=(x,z,margin)=>bool: the host's no-grow test (trees, shrubs, tufts, flowers, litter). o.paths=[{pts:[[x,z],...],w}]: earth paths painted
   into the ground colour; nothing grows on them (Paul, 21 Dec 2026, Fern Falls on this engine) */
const PBL=o.padBlend||5;/* how far a pad's edge blends back into the land */
const PADS=[];(o.pads||[]).forEach(([px,pz,r,lf,same,bl])=>{let sum=0,n=0;for(let a=0;a<16;a++)for(const rr of [0,r*.5,r]){sum+=gAt(px+Math.cos(a*.39)*rr,pz+Math.sin(a*.39)*rr);n++;}PADS.push({x:px,z:pz,r,bl:bl||PBL,y:same!=null&&PADS[same]?PADS[same].y:sum/n});});/* 5th value: take the height of an earlier pad (two pads, one level) */
PADS.forEach(P=>{for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){const x=X0+i*FC,z=X0+j*FC,d=Math.hypot(x-P.x,z-P.z);if(d>P.r+P.bl)continue;const k=fidx(i,j),t=d<P.r?1:1-(d-P.r)/P.bl,tt=t*t*(3-2*t);G[k]=G[k]*(1-tt)+P.y*tt;}});
/* a pad's blend can fill part of a carved channel: a stream point whose water level ends up under the ground holds no water. p.sub 0..1
   (1 = wet, set only for points inside a pad's blend) keeps the bed colour, wet soil, river pebbles and the in-water tests off it,
   so no bare brown patch is left at the head of a stream beside a pad (Paul, 21 Dec 2026) */
if(PADS.length)PTS.forEach(p=>{if(p.cls==='casc'||!PADS.some(P=>Math.hypot(p.x-P.x,p.z-P.z)<P.r+P.bl+1))return;const L=p.cls==='pool'?p.lvl:p.y+depthOf(p.acc)*.75;p.lv=L;p.sub=Math.min(1,Math.max(0,(L-gAt(p.x,p.z))/.12));});
const wetP=p=>!!p&&(p.sub==null||p.sub>.85);
const NGF=o.noGrow||null;
const noG=(x,z,m)=>!!(goWet(x,z,.5+(m||0)*.4)||(NGF&&NGF(x,z,m||0))||(PTHS.length&&pathD(x,z)<(m||0)+.3));
const inCamp=(x,z,m)=>(CAMP&&Math.hypot(x-CAMP.x,z-CAMP.z)<CAMP.r+(m||0))||noG(x,z,m);

const grad=(()=>{const t=new THREE.DataTexture(new Uint8Array([95,95,95,255,175,175,175,255,255,255,255,255]),3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
const M=(c,o)=>new THREE.MeshToonMaterial(Object.assign({color:L2(new THREE.Color(c)),gradientMap:grad},o||{}));
function cnv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=ENC;return t;}
const LAY={};const layer=(k,n)=>{const g=new THREE.Group();g.name=n;root.add(g);LAY[k]=g;return g;};
// ---------- 4. ground: soil, leaf litter, laterite on the plateau, sand on the plain, bare granite where steep or polished by water ----------
(()=>{const g=new THREE.PlaneGeometry(160,160,FN-1,FN-1);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=[];const c=new THREE.Color(),t=new THREE.Color();
  for(let k=0;k<p.count;k++){const x=p.getX(k),z=p.getZ(k);const h=gAt(x,z);p.setY(k,h);const sl=slopeAt(x,z),ns=nearS(x,z),wet=ns.p?Math.max(0,1-ns.d/(ns.p.w*2+5)):0;
    const plat=1/(1+Math.exp((z-scarpZ(x))/6));
    c.set(0x8d6b47).lerp(t.set(0xa07a4c),plat*.6).lerp(t.set(0xc8b27e),(1-plat)*.7);/* laterite gravel up top, pale sand below */
    c.lerp(t.set(0x6f6a3a),fbm(x*.15,z*.15,3)*.5);/* leaf litter */
    c.lerp(t.set(0x5f7f3e),wet*.65);/* damp green by the water */
    const gran=Math.min(1,Math.max(0,(sl-.75)*1.6));const polish=ns.p&&ns.p.gor?0:ns.p&&ns.p.cls==='casc'&&ns.d<ns.p.w*.9+1.4?1:0;
    c.lerp(t.set(0x857f74),gran*.85).lerp(t.set(0x9c968b),polish*.85);
    {const np=NP[k],q=np>=0?PTS[np]:null;if(q&&q.cls!=='casc'){const hw=q.w*.5,d=ND[k],sb=q.sub==null?1:d<hw?Math.min(q.sub*q.sub,Math.max(0,Math.min(1,(q.lv-h+.03)/.08))):q.sub*q.sub;/* the stream bed: sand and pebbles under the water, dark wet soil along the waterline (sb: none where a pad filled the channel) */
      if(d<hw){c.lerp(t.set(fbm(x*1.7,z*1.7,2)>.55?0x8a7a62:0x6e604c),.85*sb);}else if(d<hw+.9){c.lerp(t.set(0x4b3f30),.7*sb*(1-(d-hw)/.9));}}}
    L2(c);col.push(c.r,c.g,c.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;layer('ground','พื้น').add(m);})();

// ---------- 5. water: one ribbon per stream; +v points upstream so the texture runs downstream; foam by class ----------
const streak=cnv(64,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);for(let i=0;i<140;i++){g.fillStyle='rgba(255,255,255,'+(.2+Math.random()*.8)+')';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,8+Math.random()*40);}});
streak.encoding=THREE.LinearEncoding;streak.wrapS=streak.wrapT=THREE.RepeatWrapping;
const WU={uT:{value:0},uMap:{value:streak},uSum:{value:0},uDay:{value:1}};/* uDay: 1 day .. 0 night, set by the host with setDay(); only the ravine's water reads it */const DIM=GO?'gl_FragColor.rgb*=mix(vec3(.20,.29,.44),vec3(1.),uDay);':'',DU=GO?'uniform float uDay;':'';
const waterMat=new THREE.ShaderMaterial({uniforms:WU,transparent:true,depthWrite:false,
  vertexShader:(GO?'attribute vec2 shore;varying vec2 vSh;':'')+'attribute float depth;attribute float foam;attribute vec2 flow;varying float vD;varying float vF;varying vec2 vFl;varying vec3 vW;void main(){'+(GO?'vSh=shore;':'')+'vD=depth;vF=foam;vFl=flow;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`uniform float uT;varying float vD;varying float vF;varying vec2 vFl;varying vec3 vW;${GO?'varying vec2 vSh;':''}${DU}
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float N2(vec2 p){return n2(p*1.1)*.6+n2(p*2.3+7.)*.4;}
  void main(){float d=max(vD,0.);vec2 fl=vFl;float sp=mix(.6,2.8,vF);vec2 p=vW.xz;
    /* flow map: the pattern is pushed downstream for a short while, then a second copy half a cycle later takes over, so places with
       different flow directions never tear apart over time */
    float t0=fract(uT*.22),t1=fract(uT*.22+.5),wb=abs(t0*2.-1.);
    float rip=mix(N2(p*1.2-fl*t0*sp*2.),N2(p*1.2-fl*t1*sp*2.+3.7),wb);
    float st=mix(N2(p*2.4-fl*t0*sp*4.),N2(p*2.4-fl*t1*sp*4.+5.1),wb);
    vec3 bed=${LUSH?'vec3(.20,.50,.40)':'vec3(.16,.10,.045)'},deep=${LUSH?'vec3(.03,.30,.32)':'vec3(.03,.018,.008)'},sky=${LUSH?'vec3(.5,.78,.85)':'vec3(.36,.5,.62)'};
    vec3 c=mix(bed,deep,smoothstep(.04,.6,d));float fr=pow(1.-clamp(normalize(cameraPosition-vW).y,0.,1.),3.);/* more sky reflected at a low angle */
    c=mix(c,sky,.06+.5*fr+.12*smoothstep(.55,.85,rip));c+=vec3(.6)*pow(rip,12.)*.8;
    float f=vF*smoothstep(.55,.8,st)*.8+vF*vF*vF*.3;/* white water only where it is steep */
    f+=(1.-smoothstep(.0,.07,vD))*.25*smoothstep(.35,.7,vF+rip*.2);/* a little foam where fast water meets the bank */
    c=mix(c,vec3(.9,.93,.95),clamp(f,0.,1.));
    float al=smoothstep(0.,.16,vD)*mix(.82,.97,clamp(f,0.,1.));
    ${GO?`if(vSh.x>-5.){/* the ravine's pools: clear over the stones at the edge, deep blue-green in the middle, light playing on the bottom, foam drifting off the falls */
      float ed=vSh.x+(rip-.5)*.5,dp=smoothstep(.05,2.1,ed),nr=1.-smoothstep(1.,11.,vSh.y);
      vec2 cp=p*1.5+vec2(rip,st)*.5;float c1=1.-abs(n2(cp+uT*.22)*2.-1.),c2=1.-abs(n2(cp*1.27-vec2(uT*.19,-uT*.13)+9.)*2.-1.);float ca=pow(clamp(min(c1,c2),0.,1.),5.);
      vec3 w=mix(vec3(.30,.46,.34),vec3(.075,.34,.35),smoothstep(0.,.45,dp));w=mix(w,vec3(.012,.17,.215),smoothstep(.4,1.,dp));
      w+=vec3(.55,.66,.50)*ca*(1.-.72*dp)*.75;w=mix(w,sky,.04+.45*fr+.13*smoothstep(.6,.85,rip));w+=vec3(.55)*pow(rip,12.)*.7;
      float dr=n2(p*vec2(1.9,.75)-fl*uT*.35+vec2(rip,st)*.9),lace=smoothstep(.40,.62,dr*.62+n2(p*6.5-fl*uT*.35)*.38)*smoothstep(.42,.66,st)*nr*nr*nr;float fm=clamp(f+lace*.75+smoothstep(.5,.8,st)*smoothstep(.75,1.,nr)*.5,0.,1.);
      float sl=smoothstep(.0,.05,vD)*(1.-smoothstep(.05,.13+.05*sin(uT*.9+p.x),vD))*.45;fm=max(fm,sl*smoothstep(.35,.6,rip));
      c=mix(w,vec3(.90,.95,.96),fm);al=smoothstep(0.,.10,vD)*max(mix(.40,.95,smoothstep(0.,.6,dp)),fm*.9);}`:''}
    if(al<.01)discard;gl_FragColor=vec4(c,al);${DIM}
    ${ENCF}
  }`});
const waterL=layer('water','น้ำ');let SEASON=1;/* 1 winter flow, 0 summer trickle */
const inPool=(x,z)=>plunge.some(q=>Math.hypot(x-q.x,z-q.z)<q.r*.92);
function buildWater(){waterL.clear();
  // the water level at each fine vertex comes from its nearest stream point; vertices a little past the bank get the same level, so the
  // surface meets the bank where the ground rises through it (no ribbon edges, junctions merge into one surface)
  const lv=new Float32Array(FN*FN).fill(NaN),fo=new Float32Array(FN*FN),fx=new Float32Array(FN*FN),fz=new Float32Array(FN*FN),sh=[];
  for(let j=0;j<FN;j++)for(let i=0;i<FN;i++){const k=fidx(i,j),np=NP[k];if(np<0)continue;const q=PTS[np],d=ND[k],x=X0+i*FC,z=X0+j*FC;/* Paul, 15 Dec 2026 'น้ำตก ลำธาร แอ่งน้ำไม่กลืนเป็นน้ำเดียวกัน': only the pool's core is left to its own shader; the stream sheet runs on under the ragged rim so no square gap shows */if(plunge.some(pp=>!pp.gor&&Math.hypot(x-pp.x,z-pp.z)<pp.r*.5))continue;
    const casc=q.cls==='casc',rap=q.cls==='rap';if(casc&&q.gor){const l=GO.lips.find(l=>Math.abs(z*gu-l.z)<1.3);if(!l||z*gu<l.z+.05||d>q.w*.5+1)continue;lv[k]=GO.bed(l.z+1.2)/gu+depthOf(q.acc)*(SEASON?.75:.28);fo[k]=.25;fx[k]=0;fz[k]=1;continue;}const hw=casc?Math.max(SEASON?1.1:.6,q.w*.5*(SEASON?1:.35)):q.w*.5;/* a cascade is never narrower than two grid steps, so its sheet has no gaps */if(d>hw+(q.gor?5:1.2)||(q.gor&&goW(x,z)>1.5))continue;const g=G[k];
    let L;if(casc)L=d<hw?g+(SEASON?.2:.12):g-.2;else if(q.cls==='pool')L=q.lvl;else L=q.y+depthOf(q.acc)*(SEASON?.75:.28);
    lv[k]=L;fo[k]=casc?1:rap?(SEASON?.6:.3):Math.min(.25,Math.max(0,q.sl||0)*1.5);fx[k]=q.tx;fz[k]=q.tz;}
  const pos=[],dep=[],foa=[],flo=[],ix=[],ch=[],map=new Int32Array(FN*FN).fill(-1);
  for(let k=0;k<FN*FN;k++){if(isNaN(lv[k]))continue;const i=k%FN,j=(k/FN)|0;map[k]=pos.length/3;ch.push(PTS[NP[k]].chain);pos.push(X0+i*FC,lv[k],X0+j*FC);dep.push(lv[k]-G[k]);if(GO){const X=X0+i*FC,Z=X0+j*FC,q=PTS[NP[k]];if(q.gor){let m=99;GO.lips.forEach(l=>{const dz=Z*gu-l.z-1.6;if(dz>-2)m=Math.min(m,Math.hypot((X*gu-GO.cx(l.z))*.8,dz));});sh.push(-goW(X,Z),m);}else sh.push(-9,99);}foa.push(fo[k]);flo.push(fx[k],fz[k]);}
  for(let j=0;j<FN-1;j++)for(let i=0;i<FN-1;i++){const a=map[fidx(i,j)],b=map[fidx(i+1,j)],c=map[fidx(i,j+1)],d=map[fidx(i+1,j+1)];if(a<0||b<0||c<0||d<0)continue;
    const la=pos[a*3+1],lb=pos[b*3+1],lc=pos[c*3+1],ld=pos[d*3+1];if(Math.max(la,lb,lc,ld)-Math.min(la,lb,lc,ld)>1.6&&!((!GO||ch[a]!==GCH[0].chain)&&ch[a]===ch[b]&&ch[a]===ch[c]&&ch[a]===ch[d]))continue;/* no sheet across a step between two different streams; one stream may drop as steeply as it likes */
    if(Math.max(dep[a],dep[b],dep[c],dep[d])<0)continue;ix.push(a,c,b,b,c,d);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('depth',new THREE.Float32BufferAttribute(dep,1));
  g.setAttribute('foam',new THREE.Float32BufferAttribute(foa,1));g.setAttribute('flow',new THREE.Float32BufferAttribute(flo,2));g.setIndex(ix);if(GO)g.setAttribute('shore',new THREE.Float32BufferAttribute(sh,2));const m=new THREE.Mesh(g,waterMat);m.renderOrder=2;waterL.add(m);
  // plunge pools: a dark tannin pool with a ragged edge into the rocks, ripples running out from where the water lands, and a patch of
  // churning white water there (no flat discs): one shader per pool
  plunge.forEach((q,qi)=>{if(q.gor){q.land={x:q.x,z:q.z};return;}/* the ravine's pools are part of its own sheet */const R0=q.r*(SEASON?1:.8),k=Math.min(.45,(q.r*.45)/(Math.hypot(q.top.x-q.x,q.top.z-q.z)||1));const cx=(q.top.x-q.x)*k,cz=(q.top.z-q.z)*k;
    const m=new THREE.ShaderMaterial({uniforms:{uT:WU.uT,uR:{value:R0},uC:{value:new THREE.Vector2(cx,-cz)},uS:{value:qi*1.7+.3},uF:{value:SEASON?1:.35}},transparent:true,depthWrite:false,
      vertexShader:'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float uT,uR,uS,uF;uniform vec2 uC;varying vec2 vP;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float a=atan(vP.y,vP.x),d=length(vP)/uR;
        float edge=1.-smoothstep(.72,.98,d+.07*sin(a*5.+uS)+.05*sin(a*11.+uS*2.)+.04*(n2(vP*1.3)-.5));if(edge<.01)discard;
        vec2 q=vP-uC;float rd=length(q);
        vec3 deep=${LUSH?'vec3(.03,.30,.32)':'vec3(.03,.018,.008)'},shal=${LUSH?'vec3(.14,.62,.52)':'vec3(.14,.09,.04)'},sky=${LUSH?'vec3(.5,.78,.85)':'vec3(.36,.5,.62)'};
        vec3 c=mix(deep,shal,smoothstep(.45,.95,d));c=mix(c,sky,.06+.08*n2(vP*.6+uT*.05));
        float rip=sin(rd*5.5-uT*4.)*exp(-rd*.35);c+=vec3(.05,.06,.07)*rip;
        float fa=atan(q.y,q.x);float churn=n2(vec2(fa*3.5+uS,rd*2.6-uT*2.2))*.6+n2(vec2(fa*7.,rd*5.-uT*3.4))*.4;
        float foam=uF*exp(-rd/(uR*.32))*smoothstep(.32,.7,churn);
        float fleck=uF*smoothstep(.78,.92,n2(vP*2.2+vec2(uT*.25,-uT*.15)))*exp(-rd/(uR*.8))*.7;
        c=mix(c,vec3(.92,.95,.97),clamp(foam+fleck,0.,1.));
        gl_FragColor=vec4(c,edge*mix(.9,.97,foam));
        ${ENCF}
      }`});
    const d=new THREE.Mesh(new THREE.CircleGeometry(R0*1.12,64),m);d.rotation.x=-Math.PI/2;d.position.set(q.x,q.y+(SEASON?.55:.35),q.z);d.renderOrder=1;waterL.add(d);q.land={x:q.x+cx,z:q.z+cz};});}
buildWater();
const GROCK={value:null},GMIST=[],ROCKC=new Set(),rkey=(x,z)=>Math.round(x*gu/.3)+','+Math.round(z*gu/.3);/* ground covered by the cliff's foot (host cells of .3), for the host's walk test */
// mist where each cascade lands: soft round puffs that rise, spread and fade (additive, no squares)
const sprayL=layer('spray','ละอองน้ำ');const spray=[];
const puff=cnv(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,w,h);});
plunge.forEach(q=>{if(q.gor)return;/* the ravine has its own mist and drops */const n=46,g=new THREE.BufferGeometry(),a=new Float32Array(n*3),c=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('color',new THREE.BufferAttribute(c,3));
  const pts=new THREE.Points(g,new THREE.PointsMaterial({map:puff,size:2.6,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));pts.renderOrder=4;sprayL.add(pts);
  spray.push({q,a,c,g,l:[...Array(n)].map(()=>Math.random()),ang:[...Array(n)].map(()=>Math.random()*6.28),sp:[...Array(n)].map(()=>.5+Math.random())});});

// ---------- 6. forest: jarrah and marri, grass trees, ferns and sedges by the water, dry shrubs, granite boulders ----------
const leafTex=cnv(256,256,(g,w,h)=>{for(let q=0;q<4;q++){const ox=(q%2)*w/2,oy=(q>>1)*h/2;for(let i=0;i<40;i++){const a=Math.random()*7,r=Math.random()*w*.19;
  g.fillStyle=(LUSH?['#3f8a38','#4fa043','#62b24b','#7cc85a']:['#4d6b35','#5c7c3e','#6b8a44','#7f9a52'])[(i+q)%4];g.save();g.translate(ox+w/4+Math.cos(a)*r,oy+h/4+Math.sin(a)*r);g.rotate(a);g.beginPath();g.ellipse(0,0,14,4.5,0,0,7);g.fill();g.restore();}}});
const leafMat=new THREE.MeshLambertMaterial({map:leafTex,alphaTest:.5,side:THREE.DoubleSide});
/* see-through forest for a host with a high follow camera (the game; Paul 23 Nov 2026: "ถ้าต้นไม้บัง ให้มองทะลุต้นไม้ได้ ไม่เอาเป็นวง
   โปร่งแสง"): any whole tree (crown, trunk and branches together) that stands between the walker and the camera is left out of the
   picture, so there is no ring or hole, the tree is simply not drawn while it is in the way. Its shadow stays.
   setCut(walkerPos, cameraPos, margin); margin 0 = off, as in the lab. Every tree vertex carries aTC = its crown centre and radius. */
const CUT={uA:{value:new THREE.Vector3()},uB:{value:new THREE.Vector3()},uCutR:{value:0}};
const cutify=(m,key)=>{m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,CUT);
  sh.vertexShader='attribute vec4 aTC;uniform vec3 uA;uniform vec3 uB;uniform float uCutR;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+
   'if(uCutR>0.){float sc=length(modelMatrix[0].xyz);vec3 ab=uB-uA;float L2=max(dot(ab,ab),1e-4);float hide=0.;'+
   'for(int k=0;k<3;k++){vec3 q=(modelMatrix*vec4(aTC.x,aTC.y-aTC.w*float(k)*1.3,aTC.z,1.0)).xyz;float t=clamp(dot(q-uA,ab)/L2,0.,1.);if(length(q-(uA+ab*t))<aTC.w*sc+uCutR)hide=1.;}'+
   'if(hide>.5)gl_Position=vec4(2.,2.,2.,1.);}');};m.customProgramCacheKey=()=>key;return m;};
cutify(leafMat,'streamsLeafCut');
const leafDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leafTex,alphaTest:.5});
function crownGeo(cx,cy,cz,rx,ry,n,s,P,Nn,U,I,TC){for(let i=0;i<n;i++){const v=new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();v.y=Math.abs(v.y)*.7+v.y*.3;
    const p=new THREE.Vector3(v.x*rx,v.y*ry,v.z*rx).multiplyScalar(.55+Math.random()*.45);const nr=v.clone().add(new THREE.Vector3(0,.4,0)).normalize();
    const ax=new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),ay=new THREE.Vector3().crossVectors(nr,ax).normalize();ax.crossVectors(ay,nr);
    const q=(Math.random()*4|0),u0=(q%2)*.5,v0=(q>>1)*.5,b=P.length/3,ss=s*(.8+Math.random()*.5);
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,c])=>{const w=p.clone().addScaledVector(ax,a*ss/2).addScaledVector(ay,c*ss/2);P.push(cx+w.x,cy+w.y,cz+w.z);if(TC)TC.push(cx,cy,cz,rx);Nn.push(nr.x,nr.y,nr.z);U.push(u0+(a+1)/4,v0+(c+1)/4);});I.push(b,b+1,b+2,b,b+2,b+3);}}
const TREES=[];/* [x,h,z,ht,marri] for the ground layers under the crowns */
const treeL=layer('trees','ต้นไม้สูง'),gtL=layer('grasstrees','ต้นหญ้าดำ'),underL=layer('under','ไม้พุ่ม เฟิร์น กก'),rockL=layer('rocks','หินแกรนิต');
const FIRTE=(LUSH&&o.treeEngine&&window.TreeEngine)?o.treeEngine:null;
(()=>{const P=[],Nn=[],U=[],I=[],TC=[];const trunks=[];let n=0;
  for(let t=0;t<2600&&n<240;t++){const x=-78+rnd()*156,z=-78+rnd()*156,sl=slopeAt(x,z),ns=nearS(x,z);if(inCamp(x,z,3))continue;if(sl>.75||(ns.p&&ns.d<ns.p.w+2.5))continue;
    const plat=1/(1+Math.exp((z-scarpZ(x))/6));if(rnd()>.35+plat*.55)continue;/* open woodland on the plain, denser forest up top */
    const h=gAt(x,z),ht=12+rnd()*10,marri=rnd()<.35;TREES.push([x,h,z,ht,marri]);if(FIRTE){{const kd=o.treeKind?o.treeKind(x,z,rnd):null;if(kd)FIRTE.plant(kd[0],x,h,z,(rnd()*9999)|0,kd[1]);else FIRTE.plant(rnd()<.18?'teatree':'fir',x,h,z,(rnd()*9999)|0,ht/13);};n++;continue;}trunks.push([x,h,z,ht,marri]);crownGeo(x,h+ht*.78,z,ht*.28,ht*.2,110,ht*.16,P,Nn,U,I,TC);n++;}
  if(FIRTE){(o.plants||[]).forEach(([k,x,z,s],i)=>{const h=gAt(x,z);TREES.push([x,h,z,10*s,false]);FIRTE.plant(k,x,h,z,31+i*97,s);});const fg=FIRTE.build();treeL.add(fg);return;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('aTC',new THREE.Float32BufferAttribute(TC,4));g.setIndex(I);
  const cm=new THREE.Mesh(g,leafMat);cm.customDepthMaterial=leafDepth;cm.castShadow=cm.receiveShadow=true;treeL.add(cm);
  const tg=new THREE.CylinderGeometry(.22,.4,1,7);tg.translate(0,.5,0);const jar=new THREE.InstancedMesh(tg,M(LUSH?0x6d6050:0x5a3f2c),trunks.length),d=new THREE.Object3D();
  trunks.forEach(([x,h,z,ht,mar],i)=>{d.position.set(x,h-.2,z);d.scale.set(ht/14,ht*.82,ht/14);d.rotation.set((rnd()-.5)*.08,rnd()*6,(rnd()-.5)*.08);d.updateMatrix();jar.setMatrixAt(i,d.matrix);jar.setColorAt(i,new THREE.Color(mar?0xb8a890:0xffffff));});
  tg.setAttribute('aTC',new THREE.InstancedBufferAttribute(new Float32Array(trunks.flatMap(([x,h,z,ht])=>[x,h+ht*.78,z,ht*.28])),4));jar.castShadow=true;cutify(jar.material,'streamsTrunkCut');treeL.add(jar);
  // branches into the crown (three per tree)
  const bg=new THREE.CylinderGeometry(.07,.14,1,5);bg.translate(0,.5,0);const br=new THREE.InstancedMesh(bg,M(0x5e4632),trunks.length*3);let k=0;
  trunks.forEach(([x,h,z,ht])=>{for(let b=0;b<3;b++){const a=b*2.1+rnd();d.position.set(x,h+ht*.55,z);d.scale.set(ht/12,ht*.32,ht/12);d.rotation.set(Math.cos(a)*.6,0,Math.sin(a)*.6);d.updateMatrix();br.setMatrixAt(k++,d.matrix);}});bg.setAttribute('aTC',new THREE.InstancedBufferAttribute(new Float32Array(trunks.flatMap(([x,h,z,ht])=>{const a=[x,h+ht*.78,z,ht*.28];return a.concat(a,a);})),4));br.castShadow=true;cutify(br.material,'streamsBranchCut');treeL.add(br);})();
// grass trees: black trunk, a burst of fine green leaves, some with a flower spike; on drier, well-drained ground
(()=>{const leaves=[];for(let i=0;i<46;i++){const a=i*2.4,e=.2+(i%7)/7*1.25;const g=new THREE.PlaneGeometry(.05,1.1);g.translate(0,.55,0);g.rotateX(-(Math.PI/2-e));g.rotateY(a);leaves.push(g);}
  const merge=gs=>{let n=0;gs.forEach(g=>n+=g.attributes.position.count);const P=new Float32Array(n*3),I=[];let o=0;gs.forEach(g=>{P.set(g.attributes.position.array,o*3);g.index.array.forEach(v=>I.push(v+o));o+=g.attributes.position.count;});const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setIndex(I);r.computeVertexNormals();return r;};
  const lg=merge(leaves);const L=[];for(let t=0;t<3000&&L.length<200;t++){const x=-78+rnd()*156,z=-78+rnd()*156,ns=nearS(x,z);if(inCamp(x,z,1))continue;if(slopeAt(x,z)>.6||(ns.p&&ns.d<ns.p.w+5))continue;L.push([x,gAt(x,z),z,.4+rnd()*1.4,rnd()<.3]);}
  const lm=new THREE.InstancedMesh(lg,new THREE.MeshLambertMaterial({color:L2(new THREE.Color(0x6f8a34)),side:THREE.DoubleSide}),L.length),tm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.2,1,7).translate(0,.5,0),M(0x1f1a16),L.length);
  const sm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.03,.05,1,5).translate(0,.5,0),M(0x6b5636),L.length);const d=new THREE.Object3D();
  L.forEach(([x,h,z,ht,sp],i)=>{d.position.set(x,h,z);d.rotation.set(0,rnd()*6,0);d.scale.set(1,ht,1);d.updateMatrix();tm.setMatrixAt(i,d.matrix);d.position.y=h+ht;d.scale.setScalar(.9+rnd()*.4);d.updateMatrix();lm.setMatrixAt(i,d.matrix);
    d.scale.set(1,sp?1.6+rnd():0.001,1);d.updateMatrix();sm.setMatrixAt(i,d.matrix);});
  [lm,tm,sm].forEach(m=>{m.castShadow=true;gtL.add(m);});})();
// understorey: ferns and sedges where it is wet, low shrubs where it is dry (cards)
function cardTex(f){return cnv(128,128,f);}
const fernT=cardTex((g,w,h)=>{for(let f=0;f<7;f++){const a=-1.2+f*.4;g.strokeStyle=['#4f7f3a','#3f6e33','#5f9442'][f%3];g.lineWidth=4;g.beginPath();g.moveTo(w/2,h);const ex=w/2+Math.sin(a)*60,ey=h-Math.cos(a)*100;g.quadraticCurveTo(w/2+Math.sin(a)*20,h-60,ex,ey);g.stroke();for(let k=1;k<8;k++){const t=k/8,px=w/2+(ex-w/2)*t,py=h+(ey-h)*t;g.lineWidth=2;g.beginPath();g.moveTo(px,py);g.lineTo(px+12,py-6);g.moveTo(px,py);g.lineTo(px-12,py-6);g.stroke();}}});
const sedgeT=cardTex((g,w,h)=>{for(let i=0;i<26;i++){const x=w*.2+Math.random()*w*.6;g.strokeStyle=['#5d7a34','#7a8f44','#4a6a2c'][i%3];g.lineWidth=3;g.beginPath();g.moveTo(w/2+(x-w/2)*.2,h);g.lineTo(x+(Math.random()-.5)*30,8+Math.random()*40);g.stroke();}});
const shrubT=cardTex((g,w,h)=>{for(let i=0;i<60;i++){g.fillStyle=['#6a7a3c','#7d8a48','#8a8a4c','#c9b24a'][i%4];g.beginPath();g.arc(20+Math.random()*88,40+Math.random()*80,4+Math.random()*6,0,7);g.fill();}});
function cards(tex,list,size){const g=new THREE.PlaneGeometry(size,size).translate(0,size/2,0),g2=g.clone().rotateY(Math.PI/2);const P=new Float32Array(g.attributes.position.count*6),U=new Float32Array(g.attributes.uv.count*4);
  P.set(g.attributes.position.array);P.set(g2.attributes.position.array,g.attributes.position.array.length);U.set(g.attributes.uv.array);U.set(g2.attributes.uv.array,g.attributes.uv.array.length);
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(P,3));gg.setAttribute('uv',new THREE.BufferAttribute(U,2));gg.setIndex([0,2,1,2,3,1,4,6,5,6,7,5]);gg.computeVertexNormals();
  const im=new THREE.InstancedMesh(gg,new THREE.MeshLambertMaterial({map:tex,alphaTest:.5,side:THREE.DoubleSide}),list.length),d=new THREE.Object3D();
  list.forEach(([x,z,s],i)=>{d.position.set(x,gAt(x,z)-.05,z);d.rotation.y=rnd()*3;d.scale.setScalar(s);d.updateMatrix();im.setMatrixAt(i,d.matrix);});underL.add(im);}
(()=>{const wet=[],dry=[],sed=[];for(let t=0;t<14000;t++){const x=-79+rnd()*158,z=-79+rnd()*158,ns=nearS(x,z);if(inCamp(x,z))continue;if(slopeAt(x,z)>.9)continue;
    if(ns.p&&ns.d<ns.p.w*.55+.3)continue;/* not in the water */
    const wv=ns.p?Math.max(0,1-(ns.d-ns.p.w*.5)/7):0;if(wv>.25&&rnd()<wv){(rnd()<.5?wet:sed).push([x,z,.8+rnd()*.8]);}else if(rnd()<.35)dry.push([x,z,.6+rnd()*.7]);}
  cards(fernT,wet,1.4);cards(sedgeT,sed,1.1);cards(shrubT,dry,1.2);})();
// granite: boulders in rapids, round pools, on steep ground; big rounded tors on the domes
(()=>{const geo=new THREE.DodecahedronGeometry(1,LUSH?0:1);let L=[];
  ST.forEach(S=>S.forEach((p,i)=>{if(i%2)return;if(p.cls==='rap'&&rnd()<.6){const s=rnd()<.5?-1:1;L.push([p.x+s*p.w*(.2+rnd()*.5),p.z+(rnd()-.5),.3+rnd()*.5]);}if(p.cls==='casc'&&rnd()<.35){const s=rnd()<.5?-1:1;L.push([p.x+s*(p.w*.6+.6+rnd()),p.z,.6+rnd()*.9]);}}));
  plunge.forEach(q=>{for(let k=0;k<12;k++){const a=k/12*Math.PI*2+rnd()*.3;L.push([q.x+Math.cos(a)*q.r*1.05,q.z+Math.sin(a)*q.r*1.05,.5+rnd()*.7]);}});
  if(LUSH){/* angular stacked mossy rocks along the banks and falls (Paul, 15 Dec 2026 forest2) */
    const extra=[];ST.forEach(S=>S.forEach((p,i)=>{if(i%3)return;if(rnd()<.55){const sd=rnd()<.5?-1:1,off=p.w*.5+.5+rnd()*1.4;extra.push([p.x+sd*off,p.z+(rnd()-.5)*1.5,.5+rnd()*.8]);}}));
    extra.forEach(r=>{L.push(r);if(r[2]>.7){L.push([r[0]+(rnd()-.5)*.6,r[1]+(rnd()-.5)*.6,r[2]*.55,1]);}if(rnd()<.5)L.push([r[0]+(rnd()-.5)*1.6,r[1]+(rnd()-.5)*1.6,r[2]*.45]);});}
  for(let t=0;t<900&&L.length<420;t++){const x=-78+rnd()*156,z=-78+rnd()*156;if(inCamp(x,z,1))continue;if(slopeAt(x,z)>.55&&rnd()<.5)L.push([x,z,.5+rnd()*1.6]);}
  if(LUSH){/* no rocks standing in the water, so Kip can swim the streams and pools (Paul, 15 Dec 2026: 'ลบก้อนหินที่โผล่พ้นน้ำออกจากลำธาร') */
    L=L.filter(([x,z,s])=>{const ns=nearS(x,z);if(ns.p&&ns.p.cls!=='casc'&&ns.d<ns.p.w*.55+.2+s*1.1)return false;return !plunge.some(q=>Math.hypot(x-q.x,z-q.z)<q.r*.98+s*1.1);});}
  if(PTHS.length||NGF)L=L.filter(([x,z,s])=>!noG(x,z,s+1));/* no boulders on a host's paths, bridges and yards */
  const im=new THREE.InstancedMesh(geo,M(0xa39e93),L.length),d=new THREE.Object3D();L.forEach(([x,z,s,top],i)=>{d.position.set(x,gAt(x,z)+s*.15+(top?s*1.1:0),z);d.rotation.set(rnd(),rnd()*6,rnd());d.scale.set(s*(1+rnd()*.5),s*.6,s);if(goIn(x,z,26))d.scale.setScalar(.0001);/* the ravine has its own boulders */d.updateMatrix();im.setMatrixAt(i,d.matrix);});
  if(LUSH){im.material.flatShading=true;im.material.needsUpdate=true;}im.castShadow=im.receiveShadow=true;rockL.add(im);})();


// ---------- 7. ground detail (Paul, 23 Nov 2026: the ground needs more real detail) ----------
// a close-up texture on the ground, grass tufts, leaf litter / twigs / bark under the trees, laterite gravel on the plateau,
// river pebbles along the banks, moss by the falls and mossy wet granite near the spray. Each is its own layer.
const DN=LITE?.45:1;
const platAt=(x,z)=>1/(1+Math.exp((z-scarpZ(x))/6));
const wetAt=(x,z)=>{const ns=nearS(x,z);return{ns,w:ns.p?Math.max(0,1-(ns.d-ns.p.w*.5)/7):0,inWater:!!(wetP(ns.p)&&ns.d<ns.p.w*.55+.25&&(ns.p.lv==null||gAt(x,z)<ns.p.lv+.04))};};
const nearFalls=(x,z)=>{let b=1e9;plunge.forEach(q=>{const d=Math.min(Math.hypot(x-q.x,z-q.z),Math.hypot(x-q.top.x,z-q.top.z))-q.r;if(d<b)b=d;});return b;};
const UP=new THREE.Vector3(0,1,0),_n=new THREE.Vector3(),_q=new THREE.Quaternion(),_qy=new THREE.Quaternion();
function onGround(d,x,z,lift,yaw,sc){const hx=gAt(x+.4,z)-gAt(x-.4,z),hz=gAt(x,z+.4)-gAt(x,z-.4);_n.set(-hx/.8,1,-hz/.8).normalize();_q.setFromUnitVectors(UP,_n);_qy.setFromAxisAngle(UP,yaw);
  d.quaternion.copy(_q).multiply(_qy);d.position.set(x,gAt(x,z)+lift,z);if(sc.isVector3)d.scale.copy(sc);else d.scale.setScalar(sc);d.updateMatrix();}
// 7a. close-up ground texture: neutral speckles, tiny pebbles, crumbs of leaf and soil; the vertex colours still decide the colour
const detailTex=cnv(256,256,(g,w,h)=>{g.fillStyle='#dedede';g.fillRect(0,0,w,h);const r=()=>Math.random();
  for(let i=0;i<900;i++){const v=185+r()*70|0;g.fillStyle=`rgba(${v},${v},${v},.5)`;g.beginPath();g.arc(r()*w,r()*h,3+r()*7,0,7);g.fill();}
  for(let i=0;i<3200;i++){const v=110+r()*145|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(r()*w,r()*h,1+r()*2,1+r()*2);}
  for(let i=0;i<140;i++){const v=200+r()*55|0;g.fillStyle=`rgb(${v},${v-6},${v-14})`;g.beginPath();g.ellipse(r()*w,r()*h,1.5+r()*3,1+r()*2,r()*3,0,7);g.fill();g.fillStyle='rgba(0,0,0,.18)';g.fillRect(r()*w,r()*h,2,1);}
  for(let i=0;i<90;i++){g.save();g.translate(r()*w,r()*h);g.rotate(r()*7);g.fillStyle=`rgba(${120+r()*60|0},${100+r()*40|0},${70+r()*30|0},.35)`;g.beginPath();g.ellipse(0,0,6+r()*5,1.6,0,0,7);g.fill();g.restore();}
  for(let i=0;i<40;i++){g.strokeStyle='rgba(60,50,40,.25)';g.lineWidth=1;g.beginPath();const x=r()*w,y=r()*h;g.moveTo(x,y);g.lineTo(x+(r()-.5)*14,y+(r()-.5)*14);g.stroke();}});
detailTex.wrapS=detailTex.wrapT=THREE.RepeatWrapping;detailTex.repeat.set(64,64);detailTex.anisotropy=4;
const groundMat=LAY.ground.children[0].material;
/* second colour pass on the ground: dark leaf litter under each crown, patchy dry grass on the plain, damp moss round the falls */
(()=>{const g=LAY.ground.children[0].geometry,P=g.attributes.position,C=g.attributes.color,TB=new Map();TREES.forEach(t=>{const k=Math.floor(t[0]/10)+','+Math.floor(t[2]/10);(TB.get(k)||TB.set(k,[]).get(k)).push(t);});
  const c=new THREE.Color(),lit=L2(new THREE.Color(0x4e3b26)),dry=L2(new THREE.Color(0x9a9050)),moss=L2(new THREE.Color(0x46662c)),dark=L2(new THREE.Color(0x3a3428));
  for(let k=0;k<P.count;k++){const x=P.getX(k),z=P.getZ(k);c.fromBufferAttribute(C,k);let under=0;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=TB.get((Math.floor(x/10)+a)+','+(Math.floor(z/10)+b));if(!L)continue;for(const t of L){const d=Math.hypot(x-t[0],z-t[2])/(t[3]*.34);if(d<1)under=Math.max(under,1-d*d);}}
    const n1=fbm(x*.35+3,z*.35,3),n2=fbm(x*.9,z*.9+7,2);
    c.lerp(lit,under*.45*(.6+n2*.8));/* leaf litter under crowns */
    c.lerp(dry,(1-platAt(x,z))*Math.max(0,n1-.42)*1.4);/* patchy grass on the plain */
    c.lerp(dark,Math.max(0,n2-.62)*.6);/* little dark hollows */
    const f=nearFalls(x,z);if(f<7)c.lerp(moss,.55*(1-f/7)*(.6+n2*.6));/* moss in the spray */
    C.setXYZ(k,c.r,c.g,c.b);}C.needsUpdate=true;})();groundMat.map=detailTex;groundMat.color.setScalar(1.12);groundMat.needsUpdate=true;
/* 7a2. grass blades painted on the ground (o.blades; Paul, 21 Dec 2026: 'วาดภาพ terrain เป็นใบหญ้า'): a seamless 512 px texture of tapered, curved blades in clumps,
   dark at the root and warm-bright at the tip, multiplied with the vertex colours; only where the vertex colour is green (paths, soil and wet banks keep the plain detail texture) */
if(BLADES){(()=>{const N=512,rnd=(()=>{let a=SEED*7919+13;return()=>{a=(a*1664525+1013904223)>>>0;return a/4294967296;};})();
  const bt=cnv(N,N,(g,w,h)=>{g.fillStyle='#4a5a34';g.fillRect(0,0,w,h);
    const clumps=[];for(let i=0;i<150;i++)clumps.push([rnd()*w,rnd()*h,.72+rnd()*.28,rnd()]);
    const blades=[];clumps.forEach(c=>{const n=14+rnd()*12|0;for(let k=0;k<n;k++){const a=rnd()*6.283,d=Math.pow(rnd(),.7)*16;blades.push([c[0]+Math.cos(a)*d,c[1]+Math.sin(a)*d,a+(rnd()-.5)*.9,c[2],c[3]]);}});
    for(let i=blades.length-1;i>0;i--){const j=rnd()*(i+1)|0;const t=blades[i];blades[i]=blades[j];blades[j]=t;}
    blades.forEach(b=>{const L=34+rnd()*34,Wd=2.2+rnd()*2.2,bend=(rnd()-.5)*L*.55,ca=Math.cos(b[2]),sa=Math.sin(b[2]);
      for(const ox of[-w,0,w])for(const oy of[-h,0,h]){const x0=b[0]+ox,y0=b[1]+oy;if(x0<-L-4||x0>w+L+4||y0<-L-4||y0>h+L+4)continue;
        const tx=x0+ca*L-sa*bend,ty=y0+sa*L+ca*bend,cx=x0+ca*L*.5-sa*bend*1.1,cy=y0+sa*L*.5+ca*bend*1.1,nx=-sa*Wd*.5,ny=ca*Wd*.5;
        const gr=g.createLinearGradient(x0,y0,tx,ty),v=b[3],tip=b[4];
        gr.addColorStop(0,`rgb(${70*v|0},${92*v|0},${52*v|0})`);gr.addColorStop(.45,`rgb(${150*v|0},${185*v|0},${96*v|0})`);gr.addColorStop(1,`rgb(${255*(.88+tip*.12)|0},${255},${(150+tip*70)|0})`);
        g.fillStyle=gr;g.beginPath();g.moveTo(x0-nx,y0-ny);g.quadraticCurveTo(cx-nx*.7,cy-ny*.7,tx,ty);g.quadraticCurveTo(cx+nx*.7,cy+ny*.7,x0+nx,y0+ny);g.closePath();g.fill();}});});
  bt.wrapS=bt.wrapT=THREE.RepeatWrapping;bt.repeat.set(32,32);bt.anisotropy=4;
    groundMat.map=bt;
  groundMat.onBeforeCompile=sh=>{if(GO){/* the ravine: blades follow steep banks instead of being stretched down them, and crags of the cliff's own rock break through (Paul, 22 Dec 2026, round 2) */
      sh.uniforms.uRk=GROCK;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGP;varying vec3 vGN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGP=position;vGN=normal;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
      varying vec3 vGP;varying vec3 vGN;uniform sampler2D uRk;float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh(i),gh(i+vec2(1,0)),f.x),mix(gh(i+vec2(0,1)),gh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <map_fragment>',`vec3 gN=abs(normalize(vGN));float gst=1.-smoothstep(.62,.84,gN.y);float gx=gN.x/(gN.x+gN.z+.001);
      #include <map_fragment>`);sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      if(gN.y<.62){float cr=gn(vGP.xz*.45+vGP.y*.3)*.5+gn(vGP.xz*1.7+vGP.y*.9)*.32+${LITE?'.09':'gn(vGP.xz*4.1)*.18'};float rk=(1.-smoothstep(.30,.50,gN.y+(gn(vGP.xz*2.7+vGP.y)-.5)*.22))*smoothstep(.40,.54,cr);
       if(rk>.01){vec4 r1=mapTexelToLinear(texture2D(uRk,vec2(vGP.x*.125,vGP.y*.08))),r2=mapTexelToLinear(texture2D(uRk,vec2(vGP.z*.125,vGP.y*.08)));diffuseColor.rgb=mix(diffuseColor.rgb,mix(r1,r2,gx).rgb*vec3(.50,.51,.50),rk);}}`);}
    sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
    vec4 sd=texture2D(map,vUv);sd=mapTexelToLinear(sd);${GO?'if(gst>.01){vec4 s1=mapTexelToLinear(texture2D(map,vec2(vGP.x,vGP.y*.8)*.2)),s2=mapTexelToLinear(texture2D(map,vec2(vGP.z,vGP.y*.8)*.2));sd=mix(sd,mix(s1,s2,gx),gst);}':''}
    #ifdef USE_COLOR
    float gm=clamp((vColor.g-max(vColor.r*.9,vColor.b))*7.0+.3,0.,1.);
    #else
    float gm=1.;
    #endif
    ${GO?'vec3 bl=diffuseColor.rgb*sd.rgb*1.22;bl=mix(vec3(dot(bl,vec3(.35,.5,.15))),bl,.74);diffuseColor.rgb=mix(diffuseColor.rgb,bl,gm);/* noon sun has no tone mapping here: keep the meadow under clipping */':'diffuseColor*=mix(vec4(1.),sd*vec4(1.45,1.45,1.45,1.),gm);'}
    #endif`);};
  groundMat.customProgramCacheKey=()=>GO?'blades1g'+(LITE?'l':''):'blades1';groundMat.needsUpdate=true;})();}
// 7b. grass tufts: green and thick by the water, olive under the forest, straw-coloured on the dry plain
const tuftL=layer('tufts','กอหญ้า');
(()=>{const T=cnv(128,128,(g,w,h)=>{for(let i=0;i<42;i++){const bx=w/2+(Math.random()-.5)*30,tx=bx+(Math.random()-.5)*90,ty=6+Math.random()*60;const v=150+Math.random()*105|0;
    const gr=g.createLinearGradient(0,h,0,ty);gr.addColorStop(0,'rgb(70,70,70)');gr.addColorStop(1,`rgb(${v},${v},${v})`);g.strokeStyle=gr;g.lineWidth=1.5+Math.random()*2;g.beginPath();g.moveTo(bx,h);g.quadraticCurveTo(bx+(tx-bx)*.2,h-40,tx,ty);g.stroke();}
    for(let i=0;i<6;i++){g.fillStyle='rgba(230,220,180,.9)';const x=30+Math.random()*68,y=8+Math.random()*30;g.fillRect(x,y,2,6);}});
  const L=[];for(let t=0;t<26000*DN;t++){const x=-79+Math.random()*158,z=-79+Math.random()*158;if(slopeAt(x,z)>.8)continue;if(noG(x,z,.2))continue;const W=wetAt(x,z);if(W.inWater)continue;
    const pl=platAt(x,z),pr=W.w>.2?.5+W.w*.5:pl>.5?.18:.42;if(Math.random()>pr)continue;
    const c=LUSH?new THREE.Color(0x4f9a35).lerp(new THREE.Color(0x92c850),Math.random()*.7):new THREE.Color(0xc8b46c).lerp(new THREE.Color(0x8a9448),pl*.7).lerp(new THREE.Color(0x5f8a38),Math.min(1,W.w*1.3));c.offsetHSL((Math.random()-.5)*.03,0,(Math.random()-.5)*.08);
    L.push([x,z,(.35+Math.random()*.5)*(1+W.w*.6),c]);}
  const g0=new THREE.PlaneGeometry(1,1).translate(0,.5,0),parts=[0,1,2].map(i=>g0.clone().rotateY(i*Math.PI/3));
  let n=0;parts.forEach(q=>n+=q.attributes.position.count);const P=new Float32Array(n*3),U=new Float32Array(n*2),I=[];let o=0;
  parts.forEach(q=>{P.set(q.attributes.position.array,o*3);U.set(q.attributes.uv.array,o*2);const ix=q.index.array;for(let t=0;t<ix.length;t+=3){I.push(ix[t]+o,ix[t+1]+o,ix[t+2]+o,ix[t]+o,ix[t+2]+o,ix[t+1]+o);}o+=q.attributes.position.count;});/* both windings, front side only: the up normals light both faces like the ground */
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(P,3));gg.setAttribute('uv',new THREE.BufferAttribute(U,2));gg.setIndex(I);
  const nn=new Float32Array(n*3);for(let i=0;i<n;i++)nn[i*3+1]=1;gg.setAttribute('normal',new THREE.BufferAttribute(nn,3));/* lit like the ground, no dark backs */
  const im=new THREE.InstancedMesh(gg,new THREE.MeshLambertMaterial({map:T,alphaTest:.45}),L.length),d=new THREE.Object3D();
  L.forEach(([x,z,s,c],i)=>{d.position.set(x,gAt(x,z)-.04,z);d.rotation.set((Math.random()-.5)*.15,Math.random()*3,(Math.random()-.5)*.15);d.scale.set(s*(1+Math.random()*.4),s,s);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c);});
  im.receiveShadow=true;tuftL.add(im);})();
// 7b2. lush look (o.lush): the whole ground turns meadow green except steep granite and the stream beds
const OL=new THREE.Color(0xb2a45e),CL=new THREE.Color(0x7b8a68),CG=new THREE.Color(0x52692f),CALM=new THREE.Color(0x4a6b3c),CALM2=new THREE.Color(0x667a45);L2(CALM);L2(CALM2);L2(OL);L2(CL);L2(CG);
if(LUSH)(()=>{const g=LAY.ground.children[0].geometry,P=g.attributes.position,C=g.attributes.color,c=new THREE.Color(),a=new THREE.Color(),b=new THREE.Color(),gr=new THREE.Color();
  for(let k=0;k<P.count;k++){const x=P.getX(k),z=P.getZ(k);if(wetAt(x,z).inWater)continue;c.fromBufferAttribute(C,k);const gran=GO&&goIn(x,z,45)?(q=>{const sl=slopeAt(x,z);return Math.max(Math.min(1,Math.max(0,(sl-1.7)*1.2))*.3,Math.min(1,Math.max(0,(sl-1.05)*2))*Math.min(1,Math.max(0,(fbm(x*.22+3,z*.22+gAt(x,z)*.12,3)-.40)*6)));})():Math.min(1,Math.max(0,(slopeAt(x,z)-.7)*2.2));
    const n=fbm(x*.09,z*.09,3),n2=fbm(x*.4+5,z*.4,2);a.set(0x6c9a48);b.set(0x9bbb5c);L2(a);L2(b);gr.copy(a).lerp(b,Math.min(1,Math.max(0,n*1.2-.1)*.9+n2*.2));
    const n3=fbm(x*.05+30,z*.05,2),sm=Math.min(1,Math.max(0,(n3-.52)/.25));gr.lerp(OL,sm*.28);/* olive, straw patches so the meadow is not one green */
    if(GO){const q=Math.max(0,1-Math.max(0,goD(x,z)-2)/20);gr.lerp(CALM2,.62);if(q>0)gr.lerp(CALM,.70*q*q*(3-2*q));}/* quieter green round the ravine, so the rock and water lead */
    c.lerp(gr,(1-gran)*.8);if(GO&&gran>.31)c.lerp(CG,gran*(.72+.25*n2));else c.lerp(CL,gran*.6);C.setXYZ(k,c.r,c.g,c.b);}C.needsUpdate=true;})();
// 7b2b. earth paths (o.paths): worn sandy earth painted into the ground colour, darker at the edges, grass showing through at the rim
if(PTHS.length)(()=>{const g=LAY.ground.children[0].geometry,P=g.attributes.position,C=g.attributes.color,c=new THREE.Color(),e=new THREE.Color(o.pathColor||0xc7ab7c),d2=new THREE.Color(o.pathEdge||0x9c8258),t=new THREE.Color();L2(e);L2(d2);
  for(let k=0;k<P.count;k++){const x=P.getX(k),z=P.getZ(k),d=pathD(x,z);if(d>.9||goWet(x,z,.2))continue;if(wetAt(x,z).inWater)continue;c.fromBufferAttribute(C,k);
    const n=fbm(x*.9,z*.9,2),w=Math.min(1,Math.max(0,(.55-d+(n-.5)*.7)/.9)),ed=Math.min(1,Math.max(0,(-d)/.8));t.copy(d2).lerp(e,ed*.75+.25*n);t.multiplyScalar(.9+.2*fbm(x*2.3+9,z*2.3,2));
    c.lerp(t,w*w*(3-2*w)*.94);C.setXYZ(k,c.r,c.g,c.b);}C.needsUpdate=true;})();
// 7b4. soft light rays through the canopy near the biggest falls (o.lush, not on lite)
if(LUSH&&!LITE&&plunge.length){const rl=layer('rays','ลำแสง');const rc=document.createElement('canvas');rc.width=32;rc.height=128;const rg=rc.getContext('2d'),gd=rg.createLinearGradient(0,0,0,128);gd.addColorStop(0,'rgba(255,240,190,0)');gd.addColorStop(.25,'rgba(255,240,190,.9)');gd.addColorStop(1,'rgba(255,240,190,0)');rg.fillStyle=gd;rg.fillRect(0,0,32,128);const hg=rg.createLinearGradient(0,0,32,0);hg.addColorStop(0,'rgba(0,0,0,1)');hg.addColorStop(.5,'rgba(0,0,0,0)');hg.addColorStop(1,'rgba(0,0,0,1)');rg.globalCompositeOperation='destination-out';rg.fillStyle=hg;rg.fillRect(0,0,32,128);
  const rt=new THREE.CanvasTexture(rc),rm=new THREE.MeshBasicMaterial({map:rt,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  const q0=plunge.slice().sort((a,b)=>b.r-a.r)[0];for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.4+Math.random()*1.8,22+Math.random()*8),rm);const a=Math.random()*6.28,r=3+Math.random()*9;m.position.set(q0.x+Math.cos(a)*r,gAt(q0.x,q0.z)+10,q0.z+Math.sin(a)*r);m.rotation.set(0,Math.random()*3,.32);m.renderOrder=3;rl.add(m);}}
// 7b3. wildflowers (o.lush): little clusters of white, pink, lilac and butter-yellow flowers in drifts over the meadow
if(LUSH){const flL=layer('flowers','ดอกไม้ป่า');
  const T=cnv(128,128,(g,w,h)=>{const heads=[[30,52],[62,34],[94,58],[46,78],[80,82],[20,88]];heads.forEach(([x,y],i)=>{g.strokeStyle='#5a6a50';g.lineWidth=2;g.beginPath();g.moveTo(x+(i%2?4:-4),h-2);g.quadraticCurveTo(x,y+30,x,y+3);g.stroke();
      g.fillStyle='#fff';for(let q=0;q<5;q++){const a=q*1.2566;g.beginPath();g.arc(x+Math.cos(a)*6,y+Math.sin(a)*6,5,0,7);g.fill();}g.fillStyle='#fff2a8';g.beginPath();g.arc(x,y,3.2,0,7);g.fill();});});
  const cols=[0xffffff,0xffffff,0xffc4d6,0xffa6c4,0xd7c6ff,0xffe680,0x8fb4ff,0x7aa0f0,0x8fb4ff],L=[];const NF=Math.round(12000*DN);
  for(let t=0;t<NF*3&&L.length<NF;t++){const x=-79+Math.random()*158,z=-79+Math.random()*158;if(slopeAt(x,z)>.65||inCamp(x,z,1.5))continue;const W=wetAt(x,z);if(W.inWater)continue;
    if(fbm(x*.17+11,z*.17,2)<.46&&Math.random()>.1)continue;L.push([x,z,.65+Math.random()*.55,new THREE.Color(cols[Math.random()*cols.length|0])]);}
  const g0=new THREE.PlaneGeometry(1,1).translate(0,.5,0),g1=g0.clone().rotateY(Math.PI/2),pos=[],uv=[],nr=[],ix=[];let o2=0;[g0,g1].forEach(q=>{pos.push(...q.attributes.position.array);uv.push(...q.attributes.uv.array);for(let i=0;i<q.attributes.position.count;i++)nr.push(0,1,0);const qi=q.index.array;for(let i=0;i<qi.length;i+=3)ix.push(qi[i]+o2,qi[i+1]+o2,qi[i+2]+o2,qi[i]+o2,qi[i+2]+o2,qi[i+1]+o2);o2+=q.attributes.position.count;});
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));gg.setIndex(ix);
  const im=new THREE.InstancedMesh(gg,new THREE.MeshLambertMaterial({map:T,alphaTest:.5}),L.length),d=new THREE.Object3D();
  L.forEach(([x,z,s,c],i)=>{d.position.set(x,gAt(x,z)-.02,z);d.rotation.set(0,Math.random()*3,0);d.scale.set(s*1.3,s,s*1.3);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c);});flL.add(im);}
// 7c. leaf litter under the jarrah and marri: sickle leaves, twigs, curls of bark; mossy patches by the falls
const litL=layer('litter','ใบไม้ร่วง กิ่ง เปลือกไม้ มอส');
function decals(tex,list,lift,mat){const g=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);const im=new THREE.InstancedMesh(g,mat||new THREE.MeshLambertMaterial({map:tex,alphaTest:.4,transparent:false,polygonOffset:true,polygonOffsetFactor:-2}),list.length),d=new THREE.Object3D();
  list.forEach(([x,z,s,c],i)=>{onGround(d,x,z,lift,Math.random()*6.28,s);im.setMatrixAt(i,d.matrix);if(c)im.setColorAt(i,c);});im.receiveShadow=true;litL.add(im);return im;}
(()=>{const leafT=cnv(256,256,(g,w,h)=>{const r=()=>Math.random();const C=['#8a5a32','#a2703c','#6e5a34','#b8925a','#9c4a2e','#7a6a3a','#c2a46e','#5f4a2e'];
    for(let i=0;i<220;i++){const x=w/2+(r()-.5)*w*.85*Math.sqrt(r()),y=h/2+(r()-.5)*h*.85*Math.sqrt(r());g.save();g.translate(x,y);g.rotate(r()*7);g.fillStyle=C[i%C.length];
      g.beginPath();g.moveTo(-14,0);g.quadraticCurveTo(0,-7,14,1);g.quadraticCurveTo(0,-1,-14,0);g.fill();g.strokeStyle='rgba(40,30,20,.35)';g.lineWidth=.7;g.beginPath();g.moveTo(-13,0);g.lineTo(13,0);g.stroke();g.restore();}
    for(let i=0;i<10;i++){g.save();g.translate(w*.15+r()*w*.7,h*.15+r()*h*.7);g.rotate(r()*7);g.strokeStyle='#4a3826';g.lineWidth=2+r()*2;g.beginPath();g.moveTo(-30,0);g.lineTo(30,(r()-.5)*6);g.stroke();
      g.lineWidth=1.2;g.beginPath();g.moveTo(5,0);g.lineTo(16,-9);g.stroke();g.restore();}
    for(let i=0;i<6;i++){g.save();g.translate(w*.2+r()*w*.6,h*.2+r()*h*.6);g.rotate(r()*7);g.fillStyle=['#c9a88a','#b08a6a','#d8c2a8'][i%3];g.fillRect(-18,-3,36,6);g.fillStyle='rgba(80,50,30,.4)';g.fillRect(-18,1,36,2);g.restore();}
    const im=g.getImageData(0,0,w,h);for(let k=3;k<im.data.length;k+=4){const px=(k>>2)%w,py=(k>>2)/w|0,d=Math.hypot(px-w/2,py-h/2)/(w/2);if(d>.92)im.data[k]=0;}g.putImageData(im,0,0);});
  const mossT=cnv(128,128,(g,w,h)=>{const r=()=>Math.random();for(let i=0;i<500;i++){const a=r()*7,d=Math.sqrt(r())*50;g.fillStyle=['#4f7a2e','#5f8f36','#3f6626','#7aa046'][i%4];g.beginPath();g.arc(w/2+Math.cos(a)*d,h/2+Math.sin(a)*d,2+r()*3,0,7);g.fill();}});
  const lit=[],moss=[];
  TREES.forEach(([tx,,tz,ht])=>{const R0=ht*.32;for(let k=0;k<(LITE?10:24);k++){const a=Math.random()*6.28,d=Math.sqrt(Math.random())*R0,x=tx+Math.cos(a)*d,z=tz+Math.sin(a)*d;if(noG(x,z,.5))continue;const W=wetAt(x,z);if(W.inWater||slopeAt(x,z)>.7)continue;
    lit.push([x,z,1.4+Math.random()*1.4,new THREE.Color().setHSL(.08+Math.random()*.03,.2,.82+Math.random()*.25)]);}});
  for(let t=0;t<2200*DN;t++){const x=-79+Math.random()*158,z=-79+Math.random()*158;if(platAt(x,z)<.4&&Math.random()<.7)continue;if(noG(x,z,.5))continue;const W=wetAt(x,z);if(W.inWater||slopeAt(x,z)>.9)continue;lit.push([x,z,.8+Math.random(),new THREE.Color(1,1,1).multiplyScalar(.85+Math.random()*.25)]);}
  for(let t=0;t<9000*DN;t++){const x=-79+Math.random()*158,z=-79+Math.random()*158,f=nearFalls(x,z);if(f>6)continue;const W=wetAt(x,z);if(W.inWater)continue;if(Math.random()>1-f/7)continue;moss.push([x,z,.6+Math.random()*1.2]);}
  ST.forEach(S=>S.forEach(p=>{if(p.cls!=='casc'&&p.cls!=='rap')return;if(Math.random()>.5)return;const s=Math.random()<.5?-1:1,o=p.w*.55+.35+Math.random()*.8;moss.push([p.x-p.tz*s*o,p.z+p.tx*s*o,.5+Math.random()*.8]);}));
  decals(leafT,lit,.025);/* moss is painted into the ground colour (decals looked like floating discs on the steep banks) */})();
// 7d. gravel: red-brown laterite pebbles up on the plateau, grey and fawn river pebbles along the banks and in the shallow bed
const gravL=layer('gravel','กรวด หินก้อนเล็ก');
(()=>{const geo=new THREE.DodecahedronGeometry(1,0);const lat=[],riv=[];
  for(let t=0;t<16000*DN&&lat.length<4200*DN;t++){const x=-79+Math.random()*158,z=-79+Math.random()*158;const pl=platAt(x,z);if(pl<.5||Math.random()>pl)continue;if(slopeAt(x,z)>.7)continue;const W=wetAt(x,z);if(W.inWater)continue;
    lat.push([x,z,.03+Math.random()*.09,new THREE.Color().setHSL(.04+Math.random()*.04,.45,.28+Math.random()*.14)]);}
  for(let t=0;t<(LITE?2200:5200);t++){const p=PTS[Math.random()*PTS.length|0];if(!p||p.cls==='casc'||p.cls==='pool'||!wetP(p))continue;const s=Math.random()<.5?-1:1,inBed=Math.random()<.35,o=inBed?Math.random()*p.w*.45:p.w*.5+Math.random()*1.3;
    riv.push([p.x-p.tz*s*o+(Math.random()-.5)*.8,p.z+p.tx*s*o+(Math.random()-.5)*.8,.04+Math.random()*.14,new THREE.Color().setHSL(.08+Math.random()*.05,.1+Math.random()*.12,.3+Math.random()*.18)]);}
  [lat,riv].forEach(L=>{const im=new THREE.InstancedMesh(geo,M(0xffffff),L.length),d=new THREE.Object3D();
    L.forEach(([x,z,s,c],i)=>{d.position.set(x,gAt(x,z)+s*.25,z);d.rotation.set(Math.random()*3,Math.random()*6,Math.random()*3);d.scale.set(s*(1+Math.random()*.5),s*.55,s);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c);});
    im.receiveShadow=true;gravL.add(im);});})();
// 7e. granite near the falls is dark and wet with moss; elsewhere a little lichen and weathering on each boulder
(()=>{const im=rockL.children[0];if(!im||!im.isInstancedMesh)return;const m=new THREE.Matrix4(),p=new THREE.Vector3(),c=new THREE.Color();
  for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);p.setFromMatrixPosition(m);const f=nearFalls(p.x,p.z),W=wetAt(p.x,p.z);
    c.set(0xffffff).offsetHSL(0,0,(Math.random()-.5)*.12);if(Math.random()<.25)c.lerp(new THREE.Color(0xd8d0a8),.35);/* pale lichen */
    if(LUSH)c.lerp(new THREE.Color(0x5f9a38),.8);/* moss on the angular rocks */
    if(f<6)c.lerp(new THREE.Color(0x6f8a52),.55*(1-f/6)).multiplyScalar(.8);else if(W.w>.5)c.multiplyScalar(.85);/* wet, mossy by the spray; darker by the water */
    im.setColorAt(i,c);}if(im.instanceColor)im.instanceColor.needsUpdate=true;})();


// ---------- 8. the ravine (o.gorge): columned cliffs, curtain falls in strands, mist, river boulders ----------
if(GO)(()=>{const L=layer('gorge','หุบเขา'),mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),C=h=>L2(new THREE.Color(h));
  const bk=[C(0x7a6c5c),C(0x6e6256),C(0x857764)];const rk=[C(0x9c7d62),C(0x8b6d56),C(0xb0927a),C(0x95785f)],crack=C(0x4f3e35),moss=C(0x3f6029),pale=C(0xb5a186),wetc=C(0x5f5148),V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const lvlAt=Z=>GO.bed(Z)+depthOf(TH*9)*.75*gu;/* water surface, host units */
  /* rock skin (Paul, 22 Dec 2026: 'หน้าผาหินน้ำตกปรับให้สมจริง', his sample picture): one seamless 5 x 8 m tile worked out as a height field: tall jointed columns inside bigger ones
     (distance to the cell edges = the cracks), fibrous upright grain, cross fractures, chips. Colour and normal map both come from that height, so cracks are dark and catch the light. */
  const TW=512,TH2=768,RK=(()=>{const W=TW,H=TH2,hh=new Float32Array(W*H),tone=new Float32Array(W*H),gz=new Float32Array(W*H),stain=new Float32Array(W*H);
    const h1=(x,y,k)=>{let n=Math.imul(x*374761393+y*668265263+k*974711,1274126177);n=(n^(n>>>13))>>>0;n=Math.imul(n,1103515245)>>>0;return((n^(n>>>16))>>>0)/4294967296;};
    const tn=(u,v,px,py,k)=>{const x=u*px,y=v*py,i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=(i%px+px)%px,b=(a+1)%px,c=(j%py+py)%py,d=(c+1)%py;return(h1(a,c,k)*(1-f)+h1(b,c,k)*f)*(1-g)+(h1(a,d,k)*(1-f)+h1(b,d,k)*f)*g;};
    /* stretched cells: returns [distance to the edge, id tone] */const O=[0,0];const cell=(u,v,px,py,k)=>{const x=u*px,y=v*py,i=Math.floor(x),j=Math.floor(y);let d1=9,d2=9,id=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const ci=((i+a)%px+px)%px,cj=((j+b)%py+py)%py,cx=i+a+.12+.76*h1(ci,cj,k),cy=j+b+.1+.8*h1(ci,cj,k+1),dx=Math.abs(cx-x),dy=Math.abs(cy-y),d=Math.max(dx,dy*.92)+.12*(dx+dy);if(d<d1){d2=d1;d1=d;id=h1(ci,cj,k+2);}else if(d<d2)d2=d;}O[0]=d2-d1;O[1]=id;return O;};
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=i/W,v=j/H,wx=(tn(u,v,6,5,1)-.5)*.022+(tn(u,v,30,44,2)-.5)*.011+(tn(u,v,80,110,5)-.5)*.004,wy=(tn(u,v,14,8,3)-.5)*.035+(tn(u,v,60,40,6)-.5)*.008;
      let c=cell(u+wx,v+wy*1.4,5,4,10);const e1=Math.min(1,c[0]/.1),id1=c[1];c=cell(u+wx*1.3,v+wy*1.2,13,13,20);const e2=Math.min(1,c[0]/.16),id2=c[1];
      const gr=tn(u+wx,v+wy,44,46,30)*.4+tn(u+wx,v+wy,110,90,31)*.35+tn(u,v,230,200,35)*.25,big=tn(u,v,5,4,32),chip=tn(u,v,34,40,33),fr=1-Math.min(1,Math.abs(tn(u,v+wx,8,22,34)-.5)*16);
      const s1=e1*e1*(3-2*e1),s2=Math.sqrt(e2),k=j*W+i;hh[k]=s1*.34+s2*.13+id1*.13+id2*.11+gr*.24+chip*.08+big*.05-fr*.05*(chip>.45?1:0);tone[k]=id1*.5+id2*.5;gz[k]=gr;stain[k]=tn(u,v,11,3,40)*.6+tn(u,v,40,7,41)*.4;}
    const cv=document.createElement('canvas'),nv=document.createElement('canvas');cv.width=nv.width=W;cv.height=nv.height=H;const cg=cv.getContext('2d'),ng=nv.getContext('2d'),ci=cg.createImageData(W,H),ni=ng.createImageData(W,H),A=[62,60,70],B=[104,96,96],D=[142,134,130],K=[20,18,25],M=[104,100,98],sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i,h=hh[k],xr=hh[j*W+(i+1)%W],xl=hh[j*W+(i+W-1)%W],yu=hh[((j+1)%H)*W+i],yd=hh[((j+H-1)%H)*W+i];
      const t=tone[k],lit=sm(.35,.95,h),cr=1-sm(.12,.42,h),st=sm(.5,.72,stain[k])*.55,ed=Math.max(0,(h*4-xr-xl-yu-yd))*3.2;for(let q=0;q<3;q++){let x=A[q]+(B[q]-A[q])*(t*.75+lit*.35);x+=(D[q]-x)*Math.max(0,lit-.55)*.7;x+=(M[q]-x)*st;x+=(K[q]-x)*cr*.88;x*=(1+Math.min(.3,ed))*(.8+gz[k]*.4);if(LITE)x*=Math.max(.45,Math.min(1.6,1+(yu-yd)*3.2+(xl-xr)*2.2));/* Low has no normal map: the light on the relief is painted in */ci.data[k*4+q]=Math.max(0,Math.min(255,x*1.55));}ci.data[k*4+3]=255;
      const sx=(xl-xr)*W/512*5.5,sy=(yd-yu)*H/768*5.5,l=Math.hypot(sx,sy,1);ni.data[k*4]=(sx/l*.5+.5)*255;ni.data[k*4+1]=(sy/l*.5+.5)*255;ni.data[k*4+2]=(1/l*.5+.5)*255;ni.data[k*4+3]=255;}
    cg.putImageData(ci,0,0);ng.putImageData(ni,0,0);const mk=(c,enc)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.flipY=false;t.anisotropy=8;t.encoding=enc;return t;};return{map:mk(cv,ENC),nrm:LITE?null:mk(nv,THREE.LinearEncoding)};})();
  const SN=q=>Array.isArray(q)?{x:q[0],w:q[1],out:q[2]}:q;/* a strand: {x,w,out,s: metres below the lip where it starts, l: height (0 foot..1 lip) of the ledge it strikes, d: how far that ledge stands out} */
  GROCK.value=RK.map;const rmat=LITE?new THREE.MeshLambertMaterial({vertexColors:true,map:RK.map,side:THREE.DoubleSide}):new THREE.MeshPhongMaterial({vertexColors:true,map:RK.map,normalMap:RK.nrm,normalScale:new THREE.Vector2(.9,.9),specular:0x07090b,shininess:12,side:THREE.DoubleSide});
  /* the cliff's own material: aWet 0..1 darkens the rock and gives it a wet shine that runs slowly down */
  const cmat=rmat.clone();if(!LITE){cmat.specular.set(0x9fb0ba);cmat.shininess=24;}cmat.onBeforeCompile=sh=>{sh.uniforms.uT=WU.uT;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aWet;varying float vWet;varying vec3 vRP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWet=aWet;vRP=position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uT;varying float vWet;varying vec3 vRP;float rh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1,0)),f.x),mix(rh(i+vec2(0,1)),rh(i+vec2(1,1)),f.x),f.y);}')
      .replace('#include <color_fragment>','#include <color_fragment>\nfloat wr=rn(vec2((vRP.x+vRP.z)*2.1,vRP.y*.35))*.6+rn(vec2((vRP.x+vRP.z)*5.,vRP.y*.8))*.4;float wt=smoothstep(.12,.80,vWet+(wr-.5)*.8);diffuseColor.rgb*=mix(vec3(1.),vec3(.44,.48,.53),wt);')
      .replace('#include <specularmap_fragment>','float specularStrength=.03+.17*wt;')
      .replace('#include <aomap_fragment>','#include <aomap_fragment>\n{float tr=rn(vec2((vRP.x+vRP.z)*7.,vRP.y*.9+uT*1.5));float fz=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.);reflectedLight.indirectSpecular+=clamp(dot(reflectedLight.indirectDiffuse,vec3(.333))/(dot(diffuseColor.rgb,vec3(.333))+.02),0.,1.)*vec3(.42,.52,.58)*wt*(fz*.22+smoothstep(.70,.9,tr)*.16);}');
    if(LITE)sh.fragmentShader=sh.fragmentShader.replace(/\{float tr=.*?\}/,'');};cmat.customProgramCacheKey=()=>'gorgewet'+(LITE?'l':'');
  const TAL=[],leafAt=[];/* [x,y,z (host), size, tone 0..1, turn] leaves of the vines and ledge ferns */
  GO.lips.forEach((lp,li)=>{
    /* the rim: up the west side, across the lip, down the east side (host units) */
    const DS=LITE?.2:.13,rim=[],st=.1,zE=lp.end;const side=s=>{const a=[];for(let z=lp.z+.02;z<=zE;z+=z<lp.z+1?.03:st)a.push([GO.cx(z)+s*GO.hw(z),z]);return a;};
    const w=side(-1).reverse(),e=side(1);rim.push(...w);const xa=w[w.length-1][0],xb=e[0][0];for(let x=xa+st;x<xb;x+=st)rim.push([x,lp.z]);rim.push(...e);
    /* even steps */const R=[];let acc0=0;R.push([rim[0][0],rim[0][1],0]);for(let i=1;i<rim.length;i++){let ax=rim[i-1][0],az=rim[i-1][1];const bx=rim[i][0],bz=rim[i][1];let l=Math.hypot(bx-ax,bz-az);while(acc0+l>=DS){const t=(DS-acc0)/l;ax+=(bx-ax)*t;az+=(bz-az)*t;l=Math.hypot(bx-ax,bz-az);R.push([ax,az,R.length*DS]);acc0=0;}acc0+=l;}
    /* Paul, 22 Dec 2026 ('น้ำตกชั้นบนสุดทำให้สมจริง'): the wall is broken both ways. Broad bulges and hollows, three or four benches that step back at uneven heights,
       and jointed blocks of uneven size, some fallen out; no rib runs from top to foot any more */
    const n=R.length,len=n*DS,cols=[],STR=(lp.strands||[]).map(SN);for(let s=0;s<len+4;){const cw=.7+rnd()*rnd()*2.6,bl=[];for(let y=-2;y<24;){const h=.7+rnd()*rnd()*3.2;y+=h;const q=rnd();bl.push([y,q<.16?-.42-rnd()*.3:q>.86?.2+rnd()*.28:(rnd()-.5)*.3,rnd()]);}cols.push({a:s,b:s+cw,bl,sk:(rnd()-.5)*.5,t:.88+rnd()*.24,j1:rnd()-.5,j2:rnd()-.5,j3:rnd()-.5});s+=cw;}
    const NV=LITE?26:52,ND2=LITE?8:14,NR=NV+ND2,gR=(i,o)=>{const a=R[Math.max(0,i-5)],b=R[Math.min(n-1,i+5)];let nx=-(b[1]-a[1]),nz=b[0]-a[0];const l=Math.hypot(nx,nz)||1;return gAt((R[i][0]-nx/l*o)/gu,(R[i][1]-nz/l*o)/gu)*gu;};
    /* how far back the steep ground reaches at each step, evened out along the rim, then made ragged so the grass edge wanders */let OE=[];for(let i=0;i<n;i++){let o=.4;for(;o<6.5;o+=.3)if((gR(i,o+.5)-gR(i,o))/.5<.95)break;OE.push(o+.35);}for(let r=0;r<2;r++)OE=OE.map((v,i)=>{let m=0,q=0;for(let d=-6;d<=6;d++){m+=OE[Math.max(0,Math.min(n-1,i+d))];q++;}return Math.max(r?0:v,m/q);});
    OE=OE.map((v,i)=>v+Math.max(0,fbm(i*DS*.55+li*7,3.3,3)-.42)*5+(fbm(i*DS*2.3,li*5+1,2)-.5)*.7);
    const sst=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
    const pos=[],col=[],uv=[],ix=[],awet=[],c=new THREE.Color(),grey=C(0xc2c4cb),warm=C(0xcfc4b6),mo=C(0x5f8636),mo2=C(0x3d6228),wetk=C(0x59616c),earth=C(0x7d6a4c);let ci=0;
    const F=new Float32Array(n*(NR+1)),RW=[];
    for(let i=0;i<n;i++){const [x,z,s]=R[i];while(s>cols[ci].b)ci++;const K=cols[ci],a=R[Math.max(0,i-(LITE?9:18))],b=R[Math.min(n-1,i+(LITE?9:18))];let nx=-(b[1]-a[1]),nz=b[0]-a[0];const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;/* into the ravine */
      const fade=Math.min(1,Math.min(i,n-1-i)*DS/2.4),nbr=GO.bridge&&Math.abs(z-GO.bridge.z1)<2.1,dx=x-GO.cx(lp.z),xc=Math.abs(dx),onLip=xc<GO.ww(lp.z-.7)+.35&&z<lp.z+.6;
      const G=o=>gAt((x-nx*o)/gu,(z-nz*o)/gu)*gu,oE=OE[i],tE=onLip?0:G(oE);let top=G(.2);if(onLip)top=GO.bed(lp.z-.6)-.12-.0;const foot=GO.bed(Math.max(z,lp.z+.6)),bot=foot-1.3,hT=Math.max(1,(onLip?top:tE)-foot);
      const near=sst(4.6,2,xc)*(z<lp.z+4?1:0);/* round the falls the wall stays back, so the water hangs in an alcove */
      RW.push({x,z,s,nx,nz,K,fade,nbr,dx,xc,onLip,G,oE,tE,top,foot,bot,hT,near});
      for(let j=0;j<=NR;j++){const y=j<=NV?bot+(top-bot)*j/NV:onLip?top:G(.2+(oE-.2)*(j-NV)/ND2),v=(y-foot)/hT;
        const ss=s+K.sk*(y-foot)*.12+(fbm(s*.8,y*.6+li*9,2)-.5)*.7;let kk=ci;while(kk>0&&ss<cols[kk].a)kk--;while(kk<cols.length-1&&ss>cols[kk].b)kk++;const Q=cols[kk],tq=(ss-Q.a)/(Q.b-Q.a),yy=y-foot+(tq-.5)*Q.sk;let bi=0;while(bi<Q.bl.length-1&&yy>Q.bl[bi][0])bi++;
        const y1=Q.bl[bi][0],y0=bi?Q.bl[bi-1][0]:-3,ed=Math.min((ss-Q.a),(Q.b-ss),(yy-y0)*.9,(y1-yy)*.9),crk=1-sst(0,.17,ed),jw=.35+.65*sst(.35,.6,fbm(ss*.5+4,y*.4+li*3,2));
        /* benches */const w0=(fbm(s*.33+li*13,1.7,2)-.5)*.3,b1=sst(-.011,.011,v-(.30+w0+Q.j1*.07)),b2=sst(-.011,.011,v-(.57+w0*.8+Q.j2*.08)),b3=sst(-.010,.010,v-(.82-w0*.6+Q.j3*.06)),d1=.3+1.9*sst(.24,.46,fbm(s*.28+3,li*4+2,2)),d2=.25+1.7*sst(.24,.46,fbm(s*.24+31,li*4+5,2)),d3=.2+1.1*sst(.24,.46,fbm(s*.3+57,li*4+7,2));
        let f=.62+(1-b1)*d1+(1-b2)*d2+(1-b3)*d3+Q.bl[bi][1]-crk*.2*jw+(fbm(s*.22+li*31,y*.2+7,2)-.5)*1.5+(fbm(s*1.7+li*31,y*1.6,3)-.5)*.34;
        f+=Math.max(0,.2-v)*1.6*fbm(s*.5,li+3,2);f=f*(1-near*.72);f=Math.max(.14,f);for(const S of STR)if(S.s&&near>.3)f=Math.min(f,.3+2.5*sst(S.w*.5+.1,S.w*.5+.9,Math.abs(dx-S.x)));
        if(onLip||near>.3){for(const S of STR)if(S.l){const g=sst(S.w*.85+.35,S.w*.35,Math.abs(dx-S.x+(fbm(y*1.3,s,2)-.5)*.5)),yl=S.l*hT;f+=g*((S.d||.6)-.3)*sst(yl-.12,yl-.5,y-foot)*(.75+.25*sst(0,yl,y-foot));}
          if(onLip)f=Math.min(f,.42+(STR.some(S=>S.l&&(y-foot)<S.l*hT)?1.2:0));}
        f=f*fade-(1-fade)*.25;
        if(j>NV&&!onLip){const q=(j-NV)/ND2,en=Math.min(1,(1-q)*3.2);f=(f*.8+.2)*en-(1-en)*.12;if(nbr)f=Math.min(f,.3);}
        F[i*(NR+1)+j]=f;}}
    {const F0=F.slice(),w=NR+1;for(let i=2;i<n-2;i++)for(let j=0;j<w;j++){const k=i*w+j;F[k]=F0[k]*.4+(F0[k-w]+F0[k+w])*.2+(F0[k-2*w]+F0[k+2*w])*.1;}}/* no knife-thin pleats between neighbouring joints */
    /* where the wall bends inwards the columns of points crowd together and used to close up into upright grooves: slide them along the face (never in or out) until they are evenly spaced */
    const PW=NR+1,PX=new Float32Array(n*PW),PY=new Float32Array(n*PW),PZ=new Float32Array(n*PW),PO=new Float32Array(n*PW),US=new Float32Array(n);
    for(let i=0;i<n;i++){const {x,z,nx,nz,fade,nbr,onLip,G,oE,top,bot}=RW[i];for(let j=0;j<=NR;j++){const k=i*PW+j,f=F[k];let y,px,pz,oo=0;
        if(j<=NV){y=bot+(top-bot)*j/NV;px=x+nx*f;pz=z+nz*f;}else if(onLip){y=top-.3;px=x-nx*(j-NV)*.15;pz=z-nz*(j-NV)*.15;}
        else{const q=(j-NV)/ND2,o=.2+(oE-.2)*q,en=Math.min(1,(1-q)*3.2);oo=o;y=G(o)+(nbr?-.1:(.1+f*.22)*en-(1-en)*.16);px=x+nx*(f-o);pz=z+nz*(f-o);}
        if(fade<.5)y-=(.5-fade)*1.6;/* the ends sink into the ground */PX[k]=px;PY[k]=y;PZ[k]=pz;PO[k]=oo;}}
    {const W2=LITE?3:5;for(let r=0;r<(LITE?14:26);r++)for(let i=2;i<n-2;i++){if(RW[i].onLip)continue;for(let j=0;j<=NV;j++){const k=i*PW+j,a=k-PW,b=k+PW,A=(i-Math.min(i,W2))*PW+j,B=Math.min(n-1,i+W2)*PW+j;let tx=PX[B]-PX[A],tz=PZ[B]-PZ[A];const l=Math.hypot(tx,tz);if(l<1e-4)continue;tx/=l;tz/=l;
      const q=(((PX[a]+PX[b])*.5-PX[k])*tx+((PZ[a]+PZ[b])*.5-PZ[k])*tz)*.8;PX[k]+=tx*q;PZ[k]+=tz*q;}}
      for(let i=1;i<n;i++){const d=[];for(let j=2;j<NV;j+=3){const k=i*PW+j;d.push(Math.hypot(PX[k]-PX[k-PW],PZ[k]-PZ[k-PW]));}d.sort((a,b)=>a-b);US[i]=US[i-1]+Math.max(DS*.35,Math.min(DS*6,d[d.length>>1]));}}
    for(let i=0;i<n;i++){const {x,z,s,nx,nz,K,fade,nbr,xc,onLip,G,oE,tE,top,foot,bot,hT,near}=RW[i];
      const wetN=Math.max(0,1-Math.max(0,xc-1.6)/4.6)*(z<lp.z+4?1:0),drip=.04+.3*Math.pow(fbm(s*1.1+li*17,3,3),1.6)*(fbm(s*.35,li*5+8,2)>.42?1.2:.25);
      for(let j=0;j<=NR;j++){const k=i*(NR+1)+j,f=F[k],y=PY[k],px=PX[k],pz=PZ[k],oo=PO[k],v=Math.max(0,Math.min(1,(y-foot)/hT));
        pos.push(px/gu,y/gu,pz/gu);uv.push(US[i]/5+li*.37,(y-f*.85+oo*.8)/8);/* by height, so the joints run on from block to block */
        /* open or shut in: how far this spot stands out from the wall round it */let mn=0,q=0;for(const [a,b] of [[-3,0],[3,0],[-6,0],[6,0],[0,2],[0,4],[-3,2],[3,2],[0,-2]]){const I=i+a,J=j+b;if(I<0||I>=n||J<0||J>NR)continue;mn+=F[I*(NR+1)+J];q++;}const op=f-mn/q,ao=Math.max(.3,Math.min(1.2,.95+op*1.1));
        const up=j<NV?F[k+1]:f,dn=j>0&&j<NV?F[k-1]:f,ledge=Math.max(0,Math.min(1,Math.max(f-up,dn-f)*2.6-.4));/* a shelf: the rock above stands further back */
        const n1=fbm(s*.4+li*9,y*.3+9,3),n2=fbm(s*2.3,y*2.6,2);c.copy(grey).lerp(warm,sst(.42,.68,n1)*.3).multiplyScalar(1+ledge*.25).multiplyScalar(K.t*(.8+.4*fbm(s*.9+3,y*.8,2))*ao);
        c.multiplyScalar(.56+.44*Math.min(1,v*1.8+.15));/* less sky reaches the foot */{const lw=y-foot;awet.push(Math.max(wetN*(j<=NV?1:.3)*1.15,z<lp.z+8?Math.max(0,.75-Math.max(0,lw)*.9):0));}
        let m=Math.max(0,Math.min(1,(v-(1-drip*.7))*7)*(.35+n2*.8));m=Math.max(m,ledge*sst(.10,.30,n2));if(j>NV)m=Math.max(m,sst(NV,NR-1,j)*(.5+n2));const lowv=y-foot;if(lowv<1.2&&n2>.42)m=Math.max(m,(1.2-lowv)*.5);m*=onLip?.12:1;c.lerp(n2>.5?mo:mo2,Math.max(0,Math.min(.9,m)));
        if(j>NV&&!onLip&&n2<.44)c.lerp(earth,.5*(j-NV)/ND2);
        col.push(c.r,c.g,c.b);
        /* ferns on the shelves */if(!onLip&&fade>.7&&ledge>.5&&v>.1&&rnd()<DS*.3)for(let r=0;r<26;r++)leafAt.push([px+(rnd()-.5)*.75,y+rnd()*.4,pz+(rnd()-.5)*.6,.09+rnd()*.10,rnd()*.4,rnd()*6.3]);}
      if(!onLip&&!nbr&&fade>.3){let f=0;for(const h of [.3,.8,1.4])f=Math.max(f,F[i*(NR+1)+Math.max(0,Math.min(NV,Math.round((foot+h-bot)/(top-bot)*NV)))]);for(let o=-.3;o<=f+.1;o+=.15)ROCKC.add(rkey((x+nx*o)/gu,(z+nz*o)/gu));}
      /* bushes leaning over the rim, with a few creepers hanging out of them: in clumps, not everywhere */
      if(!onLip&&fade>.5&&xc>GO.ww(lp.z-.7)+.8&&!nbr){const cl=sst(.44,.62,fbm(s*.42+li*3,11,2)),f=F[i*(NR+1)+NV];
        if(rnd()<DS*(.25+cl*1.7)){const o=rnd()*oE*.8,vx=x+nx*(f-o+.1),vz=z+nz*(f-o+.1),vy=G(o)+.1,rr=.35+rnd()*.55;for(let r=0;r<(LITE?46:70);r++){const a=rnd()*6.3,h=rnd(),q=rr*Math.sqrt(rnd());leafAt.push([vx+Math.cos(a)*q,vy+h*rr*.85-q*.35,vz+Math.sin(a)*q,.16+rnd()*.15,.1+h*.5,rnd()*6.3]);}}
        if(rnd()<DS*cl*1.5){const L0=.7+rnd()*rnd()*5,vx=x+nx*(f+.12),vz=z+nz*(f+.12),sw=rnd()*6;for(let q=0;q<L0;q+=.09){const y=top-q,jj=Math.max(0,Math.min(NV,Math.round((y-bot)/(top-bot)*NV))),ff=F[i*(NR+1)+jj]-f;if(y<foot+1.4)break;for(let r=0;r<2;r++)leafAt.push([vx+nx*ff+Math.sin(q*1.7+sw)*.08+(rnd()-.5)*.24,y,vz+nz*ff+(rnd()-.5)*.24,.11+rnd()*.1,.05+rnd()*.5,rnd()*6.3]);}}}
      /* fallen rock along the foot, in heaps */if(!onLip&&fade>.4&&xc>2.6&&!nbr){const h=sst(.4,.62,fbm(s*.36+li*19,5,2));if(rnd()<DS*(.7+h*2.6)){const o=F[i*(NR+1)+Math.round(1.4/(top-bot)*NV)]+rnd()*(.25+h*1.1),r=.2+rnd()*rnd()*(.45+h*.75);TAL.push([x+nx*o,z+nz*o,r]);}}}
    for(let i=0;i<n-1;i++)for(let j=0;j<NR;j++){const a=i*(NR+1)+j,b=a+NR+1;ix.push(a,b,a+1,b,b+1,a+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    g.setAttribute('aWet',new THREE.Float32BufferAttribute(awet,1));const m=new THREE.Mesh(g,cmat);m.receiveShadow=true;/* the land behind it casts; the sheet itself would shade itself in lines */m.name='gorge-cliff';L.add(m);});
  if(leafAt.length){const g=new THREE.BufferGeometry();/* a folded pointed leaf */g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0, -.42,-.5,.16, 0,-1.05,.05, .42,-.5,.16],3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
    const N=LITE?leafAt.length>>1:leafAt.length,im=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),N),d=new THREE.Object3D(),c=new THREE.Color(),c0=C(0x2c5220),c1=C(0x7d9f3e);for(let i=0;i<N;i++){const [x,y,z,q,t,r]=leafAt[LITE?i*2:i];d.position.set(x/gu,y/gu,z/gu);d.rotation.set((rnd()-.5)*1.1,r,(rnd()-.5)*.9);d.scale.setScalar(q*(LITE?1.4:1)/gu);d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c.copy(c0).lerp(c1,t).multiplyScalar(.85+rnd()*.25));}im.frustumCulled=false;im.receiveShadow=true;im.name='gorge-vines';L.add(im);}
  /* falls: a few curtains side by side; they leave the lip level, bend over and drop; long streaks run down them */
  const HIT=[];/* where water strikes a ledge: spray */const fm=new THREE.ShaderMaterial({uniforms:{uT:WU.uT,uDay:WU.uDay},transparent:true,depthWrite:false,side:THREE.DoubleSide,
    vertexShader:'attribute vec4 fa;attribute float fo;varying vec4 vA;varying float vO;void main(){vA=fa;vO=fo;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`${DU}uniform float uT;varying vec4 vA;varying float vO;/* across 0..1, metres down, seed, 0 top..1 foot */
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float x=vA.x,y=vA.y,s=vA.z,t=vA.w,veil=step(50.,s);
      float w=(n2(vec2(x*3.+s,y*.35-uT*.7))-.5)*.12,X=x+w*smoothstep(.1,.6,t);
      float a=n2(vec2(X*7.+s*7.,y*.16-uT*1.15)),b=n2(vec2(X*19.+s*3.,y*.22-uT*1.9)),c=n2(vec2(X*46.+s,y*.34-uT*2.7)),br=n2(vec2(X*13.+s*5.,y*1.3-uT*4.6));
      float th=pow(1.-abs(b*2.-1.),3.)*.75+pow(1.-abs(c*2.-1.),4.)*.45;/* thin bright threads */
      vec3 deep=vec3(.30,.46,.60),mid=vec3(.62,.77,.86);vec3 col=mix(deep,mid,smoothstep(.22,.66,a));col=mix(col,vec3(.95,.98,1.),clamp(th*.95+smoothstep(.62,.85,a)*.55,0.,1.));
      col=mix(col,vec3(1.),smoothstep(.55,1.,t)*(.25+.5*br));col=mix(vec3(.24,.56,.60),col,smoothstep(0.,.08,t));
      float hit=vO*smoothstep(.25,.75,br*.6+c*.5);col=mix(col,vec3(1.),clamp(hit,0.,1.));float e=min(x,1.-x)*2.;float al=smoothstep(0.,.22,e+(n2(vec2(x*12.+s,y*.8-uT*3.))-.5)*.34*smoothstep(.05,.5,t));al*=mix(.97,.66+.34*th,smoothstep(.1,.5,t)*(1.-vO*.6));al*=1.-.75*smoothstep(.60,.80,n2(vec2(X*5.+s*11.,y*.20-uT*.55)))*smoothstep(.12,.45,t);/* rents where the rock shows through */
      al=mix(al,al*smoothstep(.42,.75,b)*.55,veil);float seep=step(25.,s)*(1.-veil);al*=mix(1.,(.18+.62*smoothstep(.35,.7,b))*smoothstep(0.,.5,e),seep);al*=1.-smoothstep(.96,1.,t)*.5;if(al<.02)discard;gl_FragColor=vec4(col,al);${DIM}
      ${ENCF}
    }`});
  const pos=[],fa=[],fo=[],ix=[];GO.lips.forEach((lp,li)=>{const y0=lvlAt(lp.z-.7)+.03,y1=lvlAt(lp.z+1.2),cx=GO.cx(lp.z),D=y0-y1;[...(lp.strands||[[0,GO.ww(lp.z)*2]]).map(SN),{x:0,w:GO.ww(lp.z-.7)*1.7,out:.12,veil:1}].forEach((S,si)=>{const NX=10,b0=pos.length/3,P=[],s0=S.s||0,yS=y0-s0,ph=si*2.1+li;
      /* the way down: [y, out from the lip, foam, spread]. Over the lip (or out of a crack below it), free fall, off the ledge if it strikes one, free fall again */
      if(!s0){for(const q of [0,.25,.5,.75,1])P.push([yS-.12*q*q,-.55+q*1.05,0,1]);}else P.push([yS+.05,.30,0,.08],[yS-.12,.42,.1,.4],[yS-.4,.5,.1,.7],[yS-.9,.56,0,.85]);
      const drop=(a,z,b,n,o,w0,w1)=>{for(let k=1;k<=n;k++){const t=k/n;P.push([a+(b-a)*t,z+o*Math.sqrt(t),k===1&&w0>1.01?.55:0,w0+(w1-w0)*t]);}};let zN=P[P.length-1][1],yN=P[P.length-1][0];const wN=P[P.length-1][3];
      if(S.l){const yl=y1+D*S.l,d=S.d||.6;drop(yN,zN,yl+.1,9,(S.out||.35)*.6,wN,1.12);zN=P[P.length-1][1];P.push([yl+.02,zN+d*.3,.55,1.18],[yl-.1,zN+d*.7,1,1.26],[yl-.24,zN+d*.98,.95,1.33],[yl-.55,zN+d*1.12,.7,1.38],[yl-1.1,zN+d*1.22,.3,1.42]);drop(yl-1.1,zN+d*1.22,y1,10,(S.out||.35)*.6,1.46,1.72);}else drop(yN,zN,y1,18,S.out||.35,wN,1.3);
      const NY=P.length-1;for(let j=0;j<=NY;j++){const [yy,zz,fm0,wm]=P[j],t=Math.max(0,Math.min(1,(yS-yy)/(yS-y1))),wd=S.w*wm*(1+.10*Math.sin(yy*1.3+ph)*t),sh=.10*Math.sin(yy*.9+ph*2)*t;
        for(let i=0;i<=NX;i++){const u=i/NX;const lj=S.l&&zz>zN+.01?Math.max(0,1-Math.max(0,y1+D*S.l-yy)/2.2):0,nu=fbm(u*S.w*2.6+si*7,li*5+1,3)-.44;/* the ledge is broken: every part of the curtain strikes it at its own height */pos.push((cx+S.x+sh+(u-.5)*wd)/gu,(yy+lj*nu*1.25)/gu,(lp.z+zz+lj*nu*.9+.16*Math.sin(u*Math.PI)+.07*Math.sin(u*9+ph))/gu);fa.push(u,y0-yy+(j<5&&!s0?zz+.55:1.05),li*3.3+si*1.7+(S.veil?60:s0?30:0),s0?Math.max(.08,t):t);fo.push(fm0);}}
      for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=b0+j*(NX+1)+i,b=a+NX+1;ix.push(a,b,a+1,b,b+1,a+1);}
      if(S.l)HIT.push([cx+S.x,y1+D*S.l,lp.z+zN+(S.d||.6)*.7,S.w]);});});
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('fa',new THREE.Float32BufferAttribute(fa,4));g.setAttribute('fo',new THREE.Float32BufferAttribute(fo,1));g.setIndex(ix);const m=new THREE.Mesh(g,fm);m.renderOrder=3;m.name='gorge-falls';L.add(m);}
  /* the plunge: foam boiling where the water lands, rings running out over the pool, drops thrown up */
  const rm=new THREE.ShaderMaterial({uniforms:{uT:WU.uT,uDay:WU.uDay},transparent:true,depthWrite:false,vertexShader:'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`${DU}uniform float uT;varying vec2 vP;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 q=vP;q.x*=.62;float r=length(q);float a=atan(q.y,q.x),wb=(n2(vec2(a*3.,uT*.5))-.5)*.10+(n2(vP*5.+uT*.4)-.5)*.05;float R=r+wb;
      float ring=0.;for(int i=0;i<4;i++){float p=fract(uT*.16+float(i)*.25);float d=abs(R-(.16+p*.82));ring+=smoothstep(.022,.0,d)*(1.-p)*.75*smoothstep(.25,.5,n2(vec2(a*4.+float(i)*9.,p*3.)));}
      float boil=smoothstep(.40,.05,R)*(.3+.65*n2(vP*9.+vec2(uT*1.9,-uT*2.6)));float lace=smoothstep(.62,.2,R)*smoothstep(.56,.72,n2(vP*11.+vec2(0.,-uT*1.1)));
      float al=clamp(boil+ring+lace*.6,0.,.95)*smoothstep(1.,.86,r);if(al<.01)discard;gl_FragColor=vec4(vec3(.97,.99,1.),al);${DIM}
      ${ENCF}
    }`});
  GO.lips.forEach(lp=>{const Zq=lp.z+1.15+Math.max(0,...(lp.strands||[]).map(q=>SN(q).d||0))*.9,g=new THREE.CircleGeometry(1,48);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,rm),r=(lp.pr||3.2)*1.02;m.scale.set(r/gu,1,r/gu);m.position.set(GO.cx(Zq)/gu,(lvlAt(Zq)+.07)/gu,Zq/gu);m.renderOrder=4;m.name='gorge-plunge';L.add(m);});
  {const N=LITE?90:220,b=[],q=[];GO.lips.forEach(lp=>{for(let i=0;i<N;i++){const S=SN((lp.strands||[[0,1]])[i%(lp.strands||[1]).length]),H0=S.l&&rnd()<.4?HIT.find(h=>Math.abs(h[0]-GO.cx(lp.z)-S.x)<.01&&Math.abs(h[2]-lp.z)<4):null;b.push((GO.cx(lp.z)+S.x+(rnd()-.5)*S.w*1.7)/gu,(H0?H0[1]:lvlAt(lp.z+1.2)+.05)/gu,(H0?H0[2]:lp.z+1.1+(S.d||0)+rnd()*.3)/gu);const an=rnd()*Math.PI,sp=.5+rnd()*1.5;q.push(Math.cos(an)*sp/gu,(1.3+rnd()*2.1)/gu,Math.sin(an)*sp*1.1/gu,rnd());}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b,3));g.setAttribute('q',new THREE.Float32BufferAttribute(q,4));
    const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uT:WU.uT,uDay:WU.uDay},transparent:true,depthWrite:false,vertexShader:`uniform float uT;attribute vec4 q;varying float vF;void main(){float t=fract(uT*.95+q.w)*.95;vec3 p=position+q.xyz*t;p.y-=2.45*t*t/${gu.toFixed(3)};vF=1.-t;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(54./-v.z,1.2,5.);}`,
      fragmentShader:DU+'varying float vF;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(1.,1.,1.,vF*.8);'+DIM+'}'}));m.frustumCulled=false;m.renderOrder=6;m.name='gorge-drops';L.add(m);}
  /* mist rolling off the foot of each fall */
  GO.lips.forEach((lp,li)=>{const N=LITE?8:16,yb=lvlAt(lp.z+1.2),cx=GO.cx(lp.z+1);for(let i=0;i<N;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,color:0xeaf5f8,transparent:true,opacity:0,depthWrite:false}));s.renderOrder=5;s.userData={p:i/N,x:cx+(rnd()-.5)*5.6,z:lp.z+2.2+rnd()*2.4,y:yb,d:rnd()-.5,z2:1.1+rnd()*1.3,a:.13,h:(GO.bed(lp.z-1)-GO.bed(lp.z+1))*.2};L.add(s);GMIST.push(s);}});
  HIT.forEach(([x,y,z,w])=>{const N=LITE?2:4;for(let i=0;i<N;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,color:0xffffff,transparent:true,opacity:0,depthWrite:false}));s.renderOrder=5;s.userData={p:i/N,x:x+(rnd()-.5)*w,z,y:y-.3,d:rnd()-.5,z2:.42+rnd()*.3,h:.7,a:.12};L.add(s);GMIST.push(s);}});
  /* rounded river boulders: noise-shaped, smooth, mossy on top, standing in the shallows and along the foot of the banks */
  const shapes=[0,1,2].map(k=>{const g=new THREE.SphereGeometry(1,18,12),p=g.attributes.position,cc=[],c=new THREE.Color(),v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=fbm(v.x*1.3+k*9+20,v.y*1.3+v.z*1.7+20,3);const r=.62+n*.8;p.setXYZ(i,v.x*r*(1+k*.12),v.y*r*.86,v.z*r);
      c.set(0xffffff).copy(C(0xc9c2c8)).multiplyScalar((.62+.5*Math.max(0,v.y*.5+.5))*(.8+n*.4));{const mm=Math.max(0,Math.min(.95,(v.y+n*1.1-.78)*2.4));c.lerp(n>.5?C(0x7fa83e):C(0x56802f),mm);}if(v.y<-.05)c.multiplyScalar(.6);cc.push(c.r,c.g,c.b);}{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(p.getX(i)*.8+p.getZ(i)*.6)*.13,(p.getY(i)*.8+p.getZ(i)*.7-p.getX(i)*.4)*.42);}g.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));g.computeVertexNormals();
    /* the seam of the sphere: same normal both sides */const nn=g.attributes.normal;for(let j=0;j<=12;j++){const a=j*19,b=a+18;const x=nn.getX(a)+nn.getX(b),y=nn.getY(a)+nn.getY(b),z=nn.getZ(a)+nn.getZ(b),l=Math.hypot(x,y,z)||1;nn.setXYZ(a,x/l,y/l,z/l);nn.setXYZ(b,x/l,y/l,z/l);}return g;});
  const put=[[],[],[]],lipN=z=>GO.lips.some(l=>z>l.z-1&&z<l.z+2.4);for(let t=0;t<400&&put[0].length+put[1].length+put[2].length<(LITE?26:46);t++){const z=-13+rnd()*62;if(lipN(z))continue;const s=rnd()<.5?-1:1,mid=rnd()<.22,x=GO.cx(z)+s*(mid?rnd()*GO.ww(z)*.7:GO.ww(z)*(.88+rnd()*.3)),r=mid?.28+rnd()*.35:.35+rnd()*.75;if((GO.noRock||(()=>false))(x,z))continue;put[rnd()*3|0].push([x,z,r]);}
  /* teeth at the lips, between the strands */GO.lips.forEach(lp=>{const S=(lp.strands||[]).map(SN).filter(q=>!q.s).sort((a,b)=>a.x-b.x);for(let i=0;i<S.length-1;i++)put[i%3].push([GO.cx(lp.z)+(S[i].x+S[i].w/2+S[i+1].x-S[i+1].w/2)/2,lp.z-.2,.42]);(lp.stones||[]).forEach(([a,b,r],i)=>put[i%3].push([GO.cx(lp.z+b)+a,lp.z+b,r]));});
  /* wet boulders where the water lands, clear of the curtains */GO.lips.forEach(lp=>[[-2.7,1.5,.75],[2.8,1.7,.62],[-3.7,2.3,.5],[2.1,2.5,.36],[3.9,2.6,.8]].forEach(([a,b,r],i)=>put[i%3].push([GO.cx(lp.z+b)+a,lp.z+b,r])));
  TAL.forEach(([x,z,r],i)=>put[i%3].push([x,z,r]));
  const d=new THREE.Object3D();put.forEach((A,k)=>{if(!A.length)return;const im=new THREE.InstancedMesh(shapes[k],rmat,A.length);A.forEach(([x,z,r],i)=>{d.position.set(x/gu,gAt(x/gu,z/gu)+r/gu*.26,z/gu);d.rotation.set((rnd()-.5)*.5,rnd()*6.28,(rnd()-.5)*.5);const q=r/gu;d.scale.set(q*(1+rnd()*.35),q,q);d.updateMatrix();im.setMatrixAt(i,d.matrix);});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.name='gorge-rocks';L.add(im);});
})();

const wetIn=(x,z)=>{const ns=nearS(x,z);if(wetP(ns.p)&&ns.d<ns.p.w*.55+.15)return true;return plunge.some(q=>Math.hypot(x-q.x,z-q.z)<q.r*.95);};
function update(dt){WU.uT.value+=dt;if(sprayL.visible)spray.forEach(s=>{const L=s.q.land||s.q;for(let i=0;i<s.l.length;i++){s.l[i]+=dt*.35*s.sp[i];if(s.l[i]>1){s.l[i]=0;s.ang[i]=Math.random()*6.28;}const l=s.l[i],a=s.ang[i],r=.3+l*2.2;
    s.a[i*3]=L.x+Math.cos(a)*r+l*.6;s.a[i*3+1]=s.q.y+.7+l*2.4;s.a[i*3+2]=L.z+Math.sin(a)*r;const f=Math.sin(l*Math.PI)*.09;s.c[i*3]=s.c[i*3+1]=s.c[i*3+2]=f;}
    s.g.attributes.position.needsUpdate=true;s.g.attributes.color.needsUpdate=true;});
  if(GMIST.length){const T=WU.uT.value;for(const s of GMIST){const u=s.userData,l=(T*.11+u.p)%1,z=(1.5+l*3.6)*u.z2;s.position.set((u.x+u.d*l*3)/gu,(u.y+.3+l*u.h)/gu,(u.z+l*1.6)/gu);s.scale.set(z/gu,z*.8/gu,1);s.material.opacity=Math.sin(l*Math.PI)*(u.a||.34)*(.35+.65*WU.uDay.value);}}}
const big=plunge.slice().sort((a,b)=>(b.top.y-b.y)-(a.top.y-a.y))[0];
const deepAt=(x,z)=>plunge.some(q=>Math.hypot(x-q.x,z-q.z)<q.r*.95);
/* water surface height at a spot in a stream or pool (for swimmers), null on dry land */
const levelAt=(x,z)=>{const q=plunge.find(q=>Math.hypot(x-q.x,z-q.z)<q.r*.95);if(q)return q.y+(SEASON?.55:.35);const ns=nearS(x,z),p=ns.p;if(!p)return null;if(p.cls==='casc')return gAt(x,z)+.15;if(p.cls==='pool')return p.lvl;return p.y+depthOf(p.acc)*(SEASON?.75:.28);};
return {root,LAY,setDay:k=>{WU.uDay.value=Math.max(0,Math.min(1,k));},goD:GO?(x,z)=>goD(x,z)/gu:null,inRock:(x,z)=>ROCKC.size>0&&ROCKC.has(rkey(x,z)),camp:CAMP,pads:PADS,pathD,deepAt,levelAt,setCut:(a,b,r)=>{CUT.uA.value.copy(a);CUT.uB.value.copy(b);CUT.uCutR.value=r||0;},trees:TREES,gAt,slopeAt,nearS,wetAt,inWater:wetIn,plunge,streams:ST,big,update,detailTex,groundMat,sprayL,WU,
  season:()=>SEASON,setSeason:s=>{SEASON=s?1:0;buildWater();sprayL.visible=!!SEASON;},stats:()=>({streams:ST.length,cascades:nC,pools:nP,maxDrop})};}
window.STREAMS_ENGINE={create};})();
