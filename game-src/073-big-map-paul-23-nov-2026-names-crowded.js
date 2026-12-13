/* big map (Paul, 23 Nov 2026: the names crowded each other): names are not drawn; tapping near a place shows its name in a bubble */
{const c=$('#bigMap'),tip=document.createElement('div');tip.id='mapTip';tip.style.cssText='position:absolute;z-index:5;pointer-events:none;transform:translate(-50%,-130%);padding:5px 10px;border-radius:999px;background:rgba(16,22,34,.92);color:#fff;font:800 13px "M PLUS Rounded 1c",system-ui,sans-serif;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,.35);border:2px solid #e2c27c;display:none';
  let tipT=0;c.addEventListener('click',e=>{if(typeof mapMode!=='undefined'&&mapMode!=='zone')return;if(zoneOf(player.x)!=='island')return;const host=c.parentElement;if(tip.parentElement!==host){if(getComputedStyle(host).position==='static')host.style.position='relative';host.appendChild(tip);}
    const rc=c.getBoundingClientRect(),mx=(e.clientX-rc.left)/rc.width*c.width,my=(e.clientY-rc.top)/rc.height*c.height,m=mapper(c.width,c.height);let best=null,bd=1e9;
    MAP_LABELS.forEach(L=>{const d=Math.hypot(m.X(L[1])-mx,m.Z(L[2])-my);if(d<bd){bd=d;best=L;}});if(!best||bd>c.width*.045){tip.style.display='none';return;}
    const hr=host.getBoundingClientRect();tip.textContent=best[0];tip.style.left=(rc.left-hr.left+m.X(best[1])/c.width*rc.width)+'px';tip.style.top=(rc.top-hr.top+m.Z(best[2])/c.height*rc.height)+'px';tip.style.display='block';
    clearTimeout(tipT);tipT=setTimeout(()=>{tip.style.display='none';},3500);});}
// Paul (13 Nov 2026): zoom the minimap in and out (buttons, mouse wheel); remembered between visits
const MMZ={z:1};try{MMZ.z=+localStorage.getItem('qc-mmz')||1;}catch(e){}
{const zoom=f=>{MMZ.z=Math.max(.35,Math.min(3,MMZ.z*f));mmT=0;try{localStorage.setItem('qc-mmz',MMZ.z);}catch(e){}};const host=mmC.parentElement;if(getComputedStyle(host).position==='static')host.style.position='relative';
  const bar=document.createElement('div');bar.style.cssText='position:absolute;right:6px;top:6px;display:flex;flex-direction:column;gap:4px;z-index:3';
  [['+',1.35],['\u2212',1/1.35]].forEach(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.title=f>1?'Zoom in':'Zoom out';b.style.cssText='width:24px;height:24px;border-radius:6px;border:1px solid rgba(255,255,255,.5);background:rgba(16,24,40,.75);color:#fff;font:bold 15px/1 sans-serif;padding:0;cursor:pointer';
    b.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();zoom(f);});b.addEventListener('pointerdown',e=>e.stopPropagation());bar.appendChild(b);});host.appendChild(bar);
  mmC.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15);},{passive:false});}
// fit the big map canvas inside the full-screen map, keeping its shape (clicks still map correctly because the canvas itself is sized)
function mapFit(){const w=$('#mapFit'),c=$('#bigMap');if(!w||!c||$('#mapOv').hidden)return;const W=w.clientWidth,H=w.clientHeight;if(!W||!H)return;const k=Math.min(W/c.width,H/c.height);c.style.width=Math.floor(c.width*k)+'px';c.style.height=Math.floor(c.height*k)+'px';}
addEventListener('resize',()=>setTimeout(mapFit,50));
new MutationObserver(()=>requestAnimationFrame(mapFit)).observe($('#mapOv'),{attributes:true,attributeFilter:['hidden']});$('#mapPerth').addEventListener('click',()=>requestAnimationFrame(mapFit));
new MutationObserver(()=>requestAnimationFrame(mapFit)).observe($('#bigMap'),{attributes:true,attributeFilter:['width','height']});
$('#mapBack').addEventListener('click',()=>$('#mapClose').click());$('#mapClose').addEventListener('click',hideOverlays);

// the island's shape, sand, paths, water and surf, re-made for the bigger island
let ISL_OX=null,ISL_OZ=null,ISL_PD=null;
function islOld(x,z){const u=(x-TB.x1)*GR,v=(z-TB.z1)*GR;let i=Math.floor(u),j=Math.floor(v);i=clamp(i,0,GW-2);j=clamp(j,0,GH-2);const a=clamp(u-i,0,1),b=clamp(v-j,0,1),k=j*GW+i;
  const L=(A)=>(A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+GW]*(1-a)+A[k+GW+1]*a)*b;return[L(ISL_OX),L(ISL_OZ)];}
function islPD(x,z){const u=(x-TB.x1)*GR,v=(z-TB.z1)*GR;const i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=GW-1||j>=GH-1)return 9;const a=u-i,b=v-j,k=j*GW+i,A=ISL_PD;return(A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+GW]*(1-a)+A[k+GW+1]*a)*b;}
function islandGround(){ISL.tg0=performance.now();
  // new bounds: the old bounds, warped
  // the real island's bounds with a strip of sea round it
  TB.x1=-180;TB.x2=100;TB.z1=-66;TB.z2=64;GW=(TB.x2-TB.x1)*GR+1;GH=(TB.z2-TB.z1)*GR+1;
  const F0=Fg,W0=(99+24)*GR+1,H0=(20+16)*GR+1,f0=(x,z)=>{const u=(x+24)*GR,v=(z+16)*GR;if(u<0||v<0||u>=W0-1||v>=H0-1)return islandF(x,z);const i=u|0,j=v|0,a=u-i,b=v-j,k=j*W0+i;return(F0[k]*(1-a)+F0[k+1]*a)*(1-b)+(F0[k+W0]*(1-a)+F0[k+W0+1]*a)*b;};
  const PL=ISL.plat[0],PD=islPlatD(PL),PC=[PL.x+PD[0],PL.z+PD[1]],BY=BAYS.filter(([bx,bz])=>!(Math.hypot(bx-PL.x,bz-PL.z)<PL.R||islDist(bx,bz)));
  Fg=new Float32Array(GW*GH);Dg=new Float32Array(GW*GH);ISL_OX=new Float32Array(GW*GH);ISL_OZ=new Float32Array(GW*GH);ISL_PD=new Float32Array(GW*GH).fill(9);
  {const CS=2,CW=Math.ceil((TB.x2-TB.x1)/CS)+2,CH=Math.ceil((TB.z2-TB.z1)/CS)+2,CX=new Float32Array(CW*CH),CZ=new Float32Array(CW*CH);for(let j=0;j<CH;j++)for(let i=0;i<CW;i++){const X=TB.x1+i*CS,Z=TB.z1+j*CS,o=isWinv(X,Z,rislD(X,Z)<-8);CX[j*CW+i]=o[0];CZ[j*CW+i]=o[1];}
   for(let j=0;j<GH;j++){const v=j/GR/CS,j0=Math.min(CH-2,Math.floor(v)),b=v-j0;for(let i=0;i<GW;i++){const u=i/GR/CS,i0=Math.min(CW-2,Math.floor(u)),a=u-i0,c=j0*CW+i0,k=j*GW+i;
     const ox=(CX[c]*(1-a)+CX[c+1]*a)*(1-b)+(CX[c+CW]*(1-a)+CX[c+CW+1]*a)*b,oz=(CZ[c]*(1-a)+CZ[c+1]*a)*(1-b)+(CZ[c+CW]*(1-a)+CZ[c+CW+1]*a)*b;ISL_OX[k]=ox;ISL_OZ[k]=oz;
     // ground: the real coast, the Settlement's own coast inside its plateau, and the old bays cut into the real coast
     const X=TB.x1+i/GR,Z=TB.z1+j/GR;let f=rislD(X,Z);for(const [bx,bz,br] of BY){const ax=ox-bx,az=oz-bz;if(ax>br+6||ax<-br-6||az>br+6||az<-br-6)continue;const d=Math.hypot(ax,az);if(d<br+6)f=Math.min(f,(d-br)*2.4);}
     const ph=isPhi(PL,Math.hypot(X-PC[0],Z-PC[1]));if(ph>0){const g=Math.hypot(f0(ox+.2,oz)-f0(ox-.2,oz),f0(ox,oz+.2)-f0(ox,oz-.2))/.4;const fd=f0(ox,oz)/Math.max(.01,g),fo=fd>0?fd:Math.max(fd,Math.min(f,-1.5));f=f*(1-ph)+fo*ph;}Fg[k]=f;}}}
  for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const k=j*GW+i;const i0=i>0?k-1:k,i1=i<GW-1?k+1:k,j0=j>0?k-GW:k,j1=j<GH-1?k+GW:k;
    const fx=(Fg[i1]-Fg[i0])*GR/((i1-i0)||1),fz=(Fg[j1]-Fg[j0])*GR/(((j1-j0)/GW)||1);Dg[k]=Fg[k]/Math.max(.004,Math.hypot(fx,fz));}
  // path distance field, stamped segment by segment
  for(const p of PATHS)for(let s=0;s<p.length-1;s++){const [ax,az]=p[s],[bx,bz]=p[s+1];const i0=Math.max(0,Math.floor((Math.min(ax,bx)-1.5-TB.x1)*GR)),i1=Math.min(GW-1,Math.ceil((Math.max(ax,bx)+1.5-TB.x1)*GR)),j0=Math.max(0,Math.floor((Math.min(az,bz)-1.5-TB.z1)*GR)),j1=Math.min(GH-1,Math.ceil((Math.max(az,bz)+1.5-TB.z1)*GR));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*GW+i,d=segD(TB.x1+i/GR,TB.z1+j/GR,ax,az,bx,bz);if(d<ISL_PD[k])ISL_PD[k]=d;}}
  TCX=(TB.x1+TB.x2)/2;TCZ=(TB.z1+TB.z2)/2;TWD=TB.x2-TB.x1;THT=TB.z2-TB.z1;
  terrC.width=TWD*TPX;terrC.height=THT*TPX;waterC2.width=foamC2.width=TWD*WPX;waterC2.height=foamC2.height=THT*WPX;
  ISL.tg=performance.now();ISL.tp=performance.now();// the ground is painted once, at the end (islRepaint)
  paintWater();ISL.tw=performance.now();gtInit();GT.fast=true;
  [[shore,-.12],[foam,-.11],[terrain,0],[waves,-.1]].forEach(([m,y])=>{m.geometry.dispose();m.geometry=new THREE.PlaneGeometry(TWD,THT);m.position.set(TCX,y,TCZ);if(m.material.map)m.material.map.needsUpdate=true;});
  waveMat.uniforms.tD.value.dispose();waveMat.uniforms.tD.value=makeWaveTex();waveMat.uniforms.uB.value.set(TB.x1,TB.z1,TWD,THT);{const s=IW(82,11);waveMat.uniforms.uSurf.value.set(s.x,s.z);}
  clouds.geometry.dispose();clouds.geometry=new THREE.PlaneGeometry(TWD,THT);clouds.position.set(TCX,.19,TCZ);cloudTex.repeat.set(2*TWD/90,1.1*THT/48);}
