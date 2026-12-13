// ---------- 4. streets, lots and houses ----------
const STREETS=[];O.subStreets=STREETS;const LOTS=[],PARKS=[],LAMPS=[],SIGS=[],ROUTES=[];
const addStreet=(P,kind)=>{if(P.length<2)return;STREETS.push({P,kind});markLine(P,kind==='art'?4.8:kind==='lane'?.8:1.6,2);};
const DBG={m:0,f:0,o:0,ok:0};O.subDbg=DBG;const lotOK=(x,z,th,fw,dp,mask)=>{const c=Math.cos(th),s=Math.sin(th);for(const[lx,lz]of[[0,0],[-fw/2+.5,-dp/2+.5],[fw/2-.5,-dp/2+.5],[-fw/2+.5,dp/2-1.2],[fw/2-.5,dp/2-1.2],[0,dp/2-1.4]]){const X=x+lx*c+lz*s,Z=z-lx*s+lz*c;if(lx===0&&lz===0?!mask(X,Z):!(landAt(X,Z)&&(Z>=0||!N||N.sd(X,Z)>3.5))){DBG.m++;return false;}if(!free(X,Z,0)){DBG.f++;return false;}if(occ(X,Z)>=2){DBG.o++;return false;}}DBG.ok++;return true;};
// pick a house type for a place
const typeAt=(style,north,h)=>style==='coast'?(h<.5?'shack':h<.82?'cottage':'brick'):style==='old'?(h<.42?'fed':h<.8?'cottage':'brick'):north?(h<.86?'brick':h<.95?'cottage':'fed'):(h<.66?'brick':h<.84?'cottage':'fed');
// a lot whose front edge centre is (fx,fz), front facing direction th (towards the street)
function addLot(fx,fz,th,fw,dp,style,north,mask,o){o=o||{};const c=Math.cos(th),s=Math.sin(th),x=fx-s*dp/2,z=fz-c*dp/2;if(!lotOK(x,z,th,fw,dp,mask))return null;
  const h=hs(x*3.7,z*1.3),type=o.type||typeAt(style,north,h);const L={x,z,th,fw,dp,type,h,style,sk:SK[type][((h*977)|0)%SK[type].length],side:hs(x,z+9)<.5?-1:1,pool:type==='brick'?h*7%1<.3:h*7%1<.12,cl:(h*13)%1<.45,shed:(h*17)%1<.3,tree:(h*23)%1,dry:(h*29)%1<.25};
  LOTS.push(L);markRect(x,z,th,fw-.4,dp-.4,1);return L;}
// a terrace row: n narrow units sharing walls, one roof
function addTerrace(fx,fz,th,n,dp,mask){const fw=n*TW0,c=Math.cos(th),s=Math.sin(th),x=fx-s*dp/2,z=fz-c*dp/2;if(!lotOK(x,z,th,fw,dp,mask))return null;const h=hs(x,z);const L={x,z,th,fw,dp,type:'terr',n,h,style:'old',sk:SK.terr[((h*97)|0)%SK.terr.length]};LOTS.push(L);markRect(x,z,th,fw-.4,dp-.4,1);return L;}
const SWD=2.4,LD=5.0,LF=4.3;
// polyline helpers in a cell's plan coords
const cellP=(c,a,b)=>[c.x0+a,c.z0+b];
function modCell(c){const mask=(x,z)=>subA(x,z),north=c.north;const A=.6+c.h*.7,ph=c.h*6.283,bc=CZ/2;
  const bcol=a=>bc+A*Math.sin(a/CX*6.283*.75+ph);
  // the collector: arterial to arterial, gently curving
  const col=[];for(let a=0;a<=CX;a+=2)col.push(cellP(c,a,bcol(a)));const colOK=col.filter(p=>landAt(p[0],p[1])&&free(p[0],p[1],-1.2)).length>col.length*.5;
  if(colOK){const segs=[];let cur=null;col.forEach(p=>{if(landAt(p[0],p[1])&&free(p[0],p[1],-1.2)){if(!cur)segs.push(cur=[]);cur.push(p);}else cur=null;});segs.forEach(s=>{if(s.length>2){addStreet(s,'local');ROUTES.push(s);}});}
  if(!colOK){DBG.nocol=(DBG.nocol||0)+1;return;}
  // cul-de-sacs both sides, lined with lots, a turning circle at the end; one slot may be a pocket park
  const MLD=4.8,MLF=3.95,park=c.h<.55&&!c.cen?((c.h*10)|0)%6:-1;let slot=0;
  for(let k=0;k<5;k++){const a=m+MLD+SWD/2+k*(2*MLD+SWD)+.2;if(a>CX-m-MLD-SWD/2+.3)break;
    [-1,1].forEach(sd=>{const myslot=slot++;const b0=bcol(a)+sd*SWD/2,bEnd=sd<0?m+1.5:CZ-m-1.5;
      if(myslot===park){const len=(bEnd-b0)*sd;PARKS.push({kind:'pocket',x:c.x0+a,z:c.z0+(b0+bEnd)/2,th:0,w:2*MLD+SWD-.6,d:len,c});markRect(c.x0+a,c.z0+(b0+bEnd)/2,0,2*MLD+SWD,len,1);return;}
      const toArt=OWR2&&ART.some(r=>r.h===1&&Math.abs(r.P[0][1]-(sd<0?c.z0:c.z0+CZ))<.6&&r.P.some(p=>Math.abs(p[0]-(c.x0+a))<.6)),bE2=toArt?(sd<0?2.9:CZ-2.9):bEnd;
      const P=[];DBG.st=(DBG.st||0)+1;for(let b=b0;sd<0?b>=bE2-.01:b<=bE2+.01;b+=sd){const p=cellP(c,a,b);if(!landAt(p[0],p[1])){DBG.sl=(DBG.sl||0)+1;break;}if(!free(p[0],p[1],-1.2)){DBG.sf=(DBG.sf||0)+1;break;}if(inCen(c,a,b,1.4)){DBG.sc=(DBG.sc||0)+1;break;}P.push(p);}if(P.length>4)DBG.sok=(DBG.sok||0)+1;
      const len=(P.length-1);if(len<4.5)return;const pe=P[P.length-1];const joined=toArt&&Math.abs((pe[1]-c.z0)-bE2)<1.1;
      addStreet(P,'local');if(!joined){STREETS.push({P:[pe],kind:'bulb'});markRect(pe[0],pe[1],0,3.2,3.2,2);}
      // lots along both sides (front edge on the verge), facing the stub, and one past the turning circle when there is room
      [-1,1].forEach(sx=>{let e=b0;for(let q=0;q<=MLD+.01;q+=.8){const v=bcol(a+sx*(SWD/2+q))+sd*(SWD/2+.15);e=sd>0?Math.max(e,v):Math.min(e,v);}const t0=(e-b0)*sd;for(let t=t0;t+MLF<=len+.3;t+=MLF){const b=b0+sd*(t+MLF/2);const fx=c.x0+a+sx*SWD/2,fz=c.z0+b;if(inCen(c,a+sx*(SWD/2+MLD/2),b,0))continue;addLot(fx,fz,Math.atan2(-sx,0),MLF,MLD,c.style,north,mask);}});
      });
    // a roundabout where the middle stubs meet the collector
    if(k===1&&c.h>.3){const p=cellP(c,a,bcol(a));if(landAt(p[0],p[1])&&free(p[0],p[1],-1))STREETS.push({P:[p],kind:'rab'});}}
  // a corner deli where the collector meets an arterial
  if(c.h>.62&&!c.cen){const a=m+1.6,b=bcol(a)+2.6;const x=c.x0+a,z=c.z0+b;if(subA(x,z)&&free(x,z,0)&&occ(x,z)<2){PARKS.push({kind:'deli',x,z,th:Math.atan2(-1,0),c});markRect(x,z,0,2.6,2.4,2);}}}
function oldCell(c){const mask=(x,z)=>subA(x,z),north=c.north,bx=CZ/2;
  // the cross street (along a) and streets along b every 12.5, rear lanes between the lots
  const cr=[];for(let a=0;a<=CX;a+=2)cr.push(cellP(c,a,bx));const crSeg=[];let cur=null;cr.forEach(p=>{if(landAt(p[0],p[1])&&free(p[0],p[1],-1.2)&&!inCen(c,p[0]-c.x0,p[1]-c.z0,0)){if(!cur)crSeg.push(cur=[]);cur.push(p);}else cur=null;});crSeg.forEach(s=>{if(s.length>2){addStreet(s,'local');ROUTES.push(s);}});
  const OLD_LD=4.6,OLF=3.6;
  for(let k=0;k<4;k++){const a=m+OLD_LD+SWD/2+k*(2*OLD_LD+SWD+.9);if(a>CX-m-OLD_LD-SWD/2+.2)break;
    // street along b in two halves (either side of the cross street)
    [[m,bx-SWD/2],[bx+SWD/2,CZ-m]].forEach(([b0,b1],half)=>{const P=[];for(let b=half?b0-SWD/2:b0;b<=(half?b1:b1+SWD/2)+.01;b+=1.5)P.push(cellP(c,a,b));const good=P.filter(p=>landAt(p[0],p[1])&&free(p[0],p[1],-1.2)&&!inCen(c,p[0]-c.x0,p[1]-c.z0,0));if(good.length<P.length*.7)return;addStreet(good,'local');
      // lots both sides; near the cross street some become terrace rows
      [-1,1].forEach(sx=>{let b=b0+.2;while(b+OLF<=b1+.01){const fx=c.x0+a+sx*SWD/2,th=Math.atan2(-sx,0);const near=Math.abs(b+OLF-bx)<4||Math.abs(b-bx)<4;
          if(near&&hs(c.x0+a+sx,c.z0+b)<.55&&b+OLF*2<=b1+.01){if(addTerrace(fx,c.z0+b+OLF,th,4,OLD_LD,mask)){b+=OLF*2;continue;}}
          if(inCen(c,a+sx*(SWD/2+OLD_LD/2),b+OLF/2,0)){b+=OLF;continue;}addLot(fx,c.z0+b+OLF/2,th,OLF,OLD_LD,'old',north,mask);b+=OLF;}});});
    // rear lane behind the high-side lots
    const la=a+SWD/2+OLD_LD+.45;if(la<CX-m-1){const P=[];for(let b=m;b<=CZ-m;b+=1.5){if(Math.abs(b-bx)<SWD/2+.2)continue;P.push(cellP(c,la,b));}const good=P.filter(p=>landAt(p[0],p[1])&&free(p[0],p[1],-1.6)&&!inCen(c,p[0]-c.x0,p[1]-c.z0,0));
      let s=[];good.forEach((p,i)=>{if(i&&Math.hypot(p[0]-good[i-1][0],p[1]-good[i-1][1])>1.6){if(s.length>2)addStreet(s,'lane');s=[];}s.push(p);});if(s.length>2)addStreet(s,'lane');}}
  if(c.h>.5){const a=m+OLD_LD+SWD+.2,x=c.x0+a+1.4,z=c.z0+bx+SWD/2+1.4;if(subA(x,z)&&free(x,z,0)&&occ(x,z)<2)PARKS.push({kind:'deli',x,z,th:Math.PI,c});}}
// Fremantle (Paul, Nov 2026): a grid of two-lane streets in blocks, every street runs from road to road
function gridCell(c){const mask=(x,z)=>subA(x,z),north=c.north,GD=4.4,GF=3.8;const NA2=4,NB2=2;
  const ok=(p)=>landAt(p[0],p[1])&&free(p[0],p[1],-1.2)&&!inCen(c,p[0]-c.x0,p[1]-c.z0,0);
  const run=(pts)=>{let cur=[];const out=[];pts.forEach(p=>{if(ok(p))cur.push(p);else{if(cur.length>2)out.push(cur);cur=[];}});if(cur.length>2)out.push(cur);out.forEach(r=>{addStreet(r,'local');ROUTES.push(r);});return out;};
  const As=[],Bs=[];for(let k=1;k<=NA2;k++)As.push(k*CX/(NA2+1));for(let k=1;k<=NB2;k++)Bs.push(k*CZ/(NB2+1));
  As.forEach(a=>{const P=[];for(let b=2.9;b<=CZ-2.9+.01;b+=1)P.push(cellP(c,a,b));run(P);});
  Bs.forEach(b=>{const P=[];for(let a=3.3;a<=CX-3.3+.01;a+=1)P.push(cellP(c,a,b));run(P);});
  // lots along the long streets, facing them
  As.forEach(a=>{[-1,1].forEach(sx=>{for(let b=m+.2;b+GF<=CZ-m;b+=GF){if(Bs.some(B=>Math.abs(b+GF/2-B)<GF/2+SWD/2))continue;addLot(c.x0+a+sx*SWD/2,c.z0+b+GF/2,Math.atan2(-sx,0),GF,GD,'old',north,mask);}});});}
// a park instead of houses in some cells: oval, paths, trees, a playground
function greenCell(c){const x=c.x0+CX/2+(c.h-.5)*6,z=c.z0+CZ/2;if(!subA(x,z)||!free(x,z,2))return modCell(c);PARKS.push({kind:'big',x,z,th:0,c});markRect(x,z,0,22,16,1);modCell(c);}
CELLS.forEach(c=>{if(c.style==='grid')gridCell(c);else if(c.style==='mod'&&!c.cen&&c.h>.86)greenCell(c);else if(c.style==='old')oldCell(c);else modCell(c);});

