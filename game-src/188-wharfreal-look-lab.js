// ---------- Real materials on the Rottnest wharf (Look Lab ?wharfreal) ----------
// Paul, 21 Dec 2026: 'ปรับปรุงท่าเรือ rottnest ให้สี ผิววัสดุสมจริง อบเงา'. Same idea as the shed (part 188-shedreal):
// after the Wharf Engine builds the Rottnest wharf (create({mirror:true}), part 188-wharf2), every solid piece gets a material by its colour
// (weathered timber, wet slimy pile foot, barnacle band, stone, painted wood/tin, metal, rope), a realistic weathered colour, a painted tile of
// that material mapped in object space (grain follows the piece's long side) and baked ambient occlusion per vertex from a 14 cm voxel grid
// of the wharf plus the ground under it (dark under the deck, contact shadows at the pile feet and under the shelter roof). No toon bands, no ink.
// The deck and boardwalk planks (instanced) are merged into one mesh so each plank gets its own shading; the player's Wharf Builder deck colour
// is kept, weathered towards silver-grey. Lamps, light pools, the flag, ropes to the boats and glass stay as they were.
// WHARFREAL_LIVE=false until Paul says 'ขึ้นเกมได้'. `?nowharfreal` clears the remembered device flag. window.__WHARFREAL {n, ms, verts}
var WHARFREAL_LIVE=false;
(function(){
  try{const q=location.search;if(/[?&]nowharfreal\b/.test(q))localStorage.removeItem('qc-wharfreal');else if(/[?&]wharfreal\b/.test(q))localStorage.setItem('qc-wharfreal','1');}catch(e){}
  const WR=window.__WHARFREAL={n:0,ms:0,verts:0,on:()=>{if(/[?&]nowharfreal\b/.test(location.search))return false;let d=false;try{d=localStorage.getItem('qc-wharfreal')==='1'}catch(e){}return WHARFREAL_LIVE||d;}};
  if(typeof WHARF_ENGINE==='undefined'||!WHARF_ENGINE.create)return;
  const V3=THREE.Vector3;
  /* ---- the material tiles: 0 plain, 1 weathered timber, 2 wet slime, 3 barnacles, 4 stone, 5 painted, 6 metal, 7 rope ---- */
  let ATL=null,MAT=null;
  function atlas(){if(ATL)return ATL;const T=256,c=document.createElement('canvas');c.width=T*8;c.height=T;const x=c.getContext('2d');let sd=11;const R=()=>{sd=sd*16807%2147483647;return(sd-1)/2147483646;};
    const g=v=>{v=Math.max(0,Math.min(255,v|0));return 'rgb('+v+','+v+','+v+')';};
    const tile=(i,f)=>{x.save();x.translate(i*T,0);x.beginPath();x.rect(0,0,T,T);x.clip();f();x.restore();};
    const wrapRect=(px,py,w,h)=>{for(const ox of[-T,0,T])for(const oy of[-T,0,T])x.fillRect(px+ox,py+oy,w,h);};
    tile(0,()=>{x.fillStyle=g(215);x.fillRect(0,0,T,T);});
    tile(1,()=>{/* sun-bleached timber: long grain, dark checks (cracks) along the grain, soft grey weather bands, nail stains */x.fillStyle=g(208);x.fillRect(0,0,T,T);
      for(let k=0;k<170;k++){const px=R()*T,w=.5+R()*2.2;x.fillStyle=g(140+R()*95);x.globalAlpha=.3+R()*.45;wrapRect(px,0,w,T);}x.globalAlpha=1;
      for(let k=0;k<14;k++){const px=R()*T,py=R()*T,l=20+R()*90;x.fillStyle=g(70+R()*40);x.globalAlpha=.55;wrapRect(px,py,.9+R()*.8,l);}x.globalAlpha=1;
      for(let k=0;k<6;k++){x.fillStyle='rgba(120,120,120,.16)';wrapRect(0,R()*T,T,4+R()*14);}
      for(let k=0;k<4;k++){const px=R()*T,py=R()*T;const gr=x.createRadialGradient(px,py,0,px,py,9);gr.addColorStop(0,'rgba(60,50,45,.55)');gr.addColorStop(1,'rgba(60,50,45,0)');x.fillStyle=gr;x.fillRect(px-9,py-9,18,40);}});
    tile(2,()=>{/* wet pile foot: dark streaky slime, drips running down, algae speckle */x.fillStyle=g(150);x.fillRect(0,0,T,T);
      for(let k=0;k<120;k++){const px=R()*T;x.fillStyle=g(70+R()*90);x.globalAlpha=.35+R()*.4;wrapRect(px,R()*T*.4,1+R()*4,T*(.4+R()*.8));}x.globalAlpha=1;
      for(let k=0;k<900;k++){x.fillStyle=g(R()<.5?90:220);x.globalAlpha=.25;x.fillRect(R()*T,R()*T,1+R()*2.5,1+R()*2.5);}x.globalAlpha=1;});
    tile(3,()=>{/* barnacle band: crowded little cones, each with a dark hole */x.fillStyle=g(175);x.fillRect(0,0,T,T);
      for(let k=0;k<420;k++){const px=R()*T,py=R()*T,r=2+R()*5;x.fillStyle=g(200+R()*55);x.beginPath();x.arc(px,py,r,0,7);x.fill();x.fillStyle=g(90+R()*40);x.beginPath();x.arc(px,py,r*.35,0,7);x.fill();}});
    tile(4,()=>{/* limestone blocks: courses, mortar, each block its own tone, pitted */x.fillStyle=g(118);x.fillRect(0,0,T,T);const H=T/4;let y=0;
      for(let r=0;r<4;r++){const off=r%2?T/6:0,bw=T/3;for(let bx=-1;bx<4;bx++){const v=175+R()*55;x.fillStyle=g(v);x.fillRect(bx*bw+off+3,y+3,bw-6,H-6);
        for(let k=0;k<140;k++){x.fillStyle=g(v-50+R()*90);x.globalAlpha=.28;x.fillRect(bx*bw+off+3+R()*(bw-6),y+3+R()*(H-6),1+R()*2.5,1+R()*2.5);}x.globalAlpha=1;}y+=H;}});
    tile(5,()=>{/* painted boards: soft brush marks, the odd chip showing timber, a little salt bloom */x.fillStyle=g(236);x.fillRect(0,0,T,T);
      for(let k=0;k<90;k++){x.fillStyle=g(195+R()*55);x.globalAlpha=.25;wrapRect(R()*T,0,.6+R()*1.3,T);}x.globalAlpha=1;
      for(let k=0;k<5;k++){x.fillStyle='rgba(110,110,110,.10)';wrapRect(0,R()*T,T,5+R()*12);}
      for(let k=0;k<26;k++){x.fillStyle=g(120+R()*40);x.globalAlpha=.55;x.fillRect(R()*T,R()*T,2+R()*6,1+R()*3);}x.globalAlpha=1;});
    tile(6,()=>{/* galvanised / painted metal: brushed lines, salt rust blooms */x.fillStyle=g(222);x.fillRect(0,0,T,T);for(let k=0;k<110;k++){x.fillStyle=g(175+R()*70);x.globalAlpha=.3;wrapRect(0,R()*T,T,.6+R()*1.4);}x.globalAlpha=1;
      for(let k=0;k<10;k++){const px=R()*T,py=R()*T,rr=6+R()*16;const gr=x.createRadialGradient(px,py,0,px,py,rr);gr.addColorStop(0,'rgba(140,105,80,.6)');gr.addColorStop(1,'rgba(140,105,80,0)');x.fillStyle=gr;x.fillRect(px-rr,py-rr,rr*2,rr*2);}});
    tile(7,()=>{/* three-strand rope: diagonal twists with shadowed grooves */x.fillStyle=g(205);x.fillRect(0,0,T,T);x.lineWidth=T/9;for(let k=-6;k<12;k++){x.strokeStyle=g(150);x.beginPath();x.moveTo(k*T/6,0);x.lineTo(k*T/6+T,T);x.stroke();}
      x.lineWidth=2;for(let k=-6;k<12;k++){x.strokeStyle=g(95);x.beginPath();x.moveTo(k*T/6+T/12,0);x.lineTo(k*T/6+T/12+T,T);x.stroke();}});
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.LinearEncoding;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;return ATL=t;}
  function REAL(){if(MAT)return MAT;const m=new THREE.MeshLambertMaterial({vertexColors:true});
    m.onBeforeCompile=sh=>{sh.uniforms.uAtlas={value:atlas()};
      sh.vertexShader='attribute float aMt;varying float vMt;varying vec3 vOP;varying vec3 vON;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMt=aMt;vOP=position;vON=normal;');
      sh.fragmentShader='uniform sampler2D uAtlas;varying float vMt;varying vec3 vOP;varying vec3 vON;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      {float raw=floor(vMt+.5);float ax=floor(raw/10.0);float id=raw-ax*10.0;if(id>.5){vec3 an=abs(vON);vec2 q;
        if(an.y>=an.x&&an.y>=an.z){q=vOP.xz;if(ax>.5&&ax<1.5)q=q.yx;}else if(an.x>an.z){q=vOP.zy;if(ax>1.5)q=q.yx;}else{q=vOP.xy;if(ax>.5&&ax<1.5)q=q.yx;}
        float sc=id<1.5?1.0:id<2.5?1.4:id<3.5?2.6:id<4.5?1.1:id<5.5?1.4:id<6.5?1.2:6.0;vec2 gq=q*sc;vec2 f=fract(gq);
        vec2 uv=vec2((id+f.x*.96+.02)/8.0,f.y*.96+.02);vec2 dx=dFdx(gq)*vec2(.96/8.0,.96),dy=dFdy(gq)*vec2(.96/8.0,.96);
        diffuseColor.rgb*=textureGrad(uAtlas,uv,dx,dy).rgb*1.42;}}`);};
    m.customProgramCacheKey=()=>'wharfreal';return MAT=m;}
  /* ---- colour -> [material id, weathered colour] ---- */
  const C=h=>new THREE.Color(h);
  const TAB={'#3f4a33':[2,'#3e4330'],'#ddd6c0':[3,'#d0cbbb'],'#7d6e5a':[1,'#7d7366'],'#6a5a46':[1,'#594d40'],'#5e4e3c':[1,'#544839'],'#6a5440':[1,'#5d4f41'],'#5a4a3a':[1,'#54483b'],
    '#8a7a62':[1,'#958a7a'],'#9a8468':[1,'#a09584'],'#c9b48a':[7,'#c2b089'],'#d8c890':[7,'#cdbf8e'],'#bfb08e':[4,'#bdb08f'],'#b3a483':[4,'#b0a385'],'#c9bb98':[4,'#c7ba9b'],
    '#2e3236':[6,'#34383c'],'#2e3a44':[6,'#323b44'],'#1e2022':[6,'#232527'],'#5a5448':[6,'#56514a'],'#c8ccd0':[6,'#bfc3c6'],'#a8b0b6':[6,'#a3a9ad'],'#9aa0a6':[6,'#969ba0'],'#d8dcdf':[6,'#ced2d4']};
  const GREY=C('#8e877b');
  function classify(col){const hex='#'+col.getHexString();if(TAB[hex])return[TAB[hex][0],C(TAB[hex][1])];const hsl={};col.getHSL(hsl);const h=hsl.h*360;
    if(hsl.s<.14)return[hsl.l<.42?6:5,col.clone()];
    if(h>=12&&h<=48&&hsl.s<.62&&hsl.l<.62)return[1,col.clone().lerp(GREY,.3)];/* timber tones, weathered a little */
    return[5,col.clone().lerp(C('#d8d2c4'),.08)];}/* paint: slightly chalky from the salt */
  const SKIPC=new Set(['#ffe2a0','#ffd890','#ffcf80','#ffffff','#f2c230']);
  /* ---- realify the wharf group ---- */
  function realify(root,H0){const t0=performance.now();root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert();
    const targets=[];/* {mesh, geo (target geometry in its own space), rel (to root), ids, cols, ax} */
    const occ=[];/* oriented boxes [matrix(to root), box] */
    const m4=new THREE.Matrix4(),tc=new THREE.Color();
    const list=[];root.traverse(o=>{if(o.isMesh)list.push(o);});
    for(const o of list){const mt=o.material;if(!mt||Array.isArray(mt))continue;
      if(mt.isMeshBasicMaterial){if(mt.side===THREE.BackSide)o.visible=false;continue;}/* ink shells off; glow + pools stay */
      if(mt.transparent||mt.isShaderMaterial||!o.visible&&!o.__wpzHid)continue;const gt=o.geometry&&o.geometry.type;if(!o.geometry||gt==='PlaneGeometry')continue;
      const hex='#'+(mt.color?mt.color.getHexString():'ffffff');if(SKIPC.has(hex)&&!o.isInstancedMesh)continue;
      const rel=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld);if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
      if(o.isInstancedMesh){/* planks: merge every instance into one mesh in the same parent space */const src=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=src.attributes.position,N=src.attributes.normal,k=P.count,n=o.count;
        const pos=new Float32Array(n*k*3),nor=new Float32Array(n*k*3),col=new Float32Array(n*k*3);const nm=new THREE.Matrix3(),v=new V3();
        for(let i=0;i<n;i++){o.getMatrixAt(i,m4);nm.getNormalMatrix(m4);if(o.instanceColor)o.getColorAt(i,tc);else tc.set(1,1,1);const wc=tc.clone().lerp(C('#b7af9f'),.45);
          for(let j=0;j<k;j++){v.fromBufferAttribute(P,j).applyMatrix4(m4);pos.set([v.x,v.y,v.z],(i*k+j)*3);v.fromBufferAttribute(N,j).applyMatrix3(nm).normalize();nor.set([v.x,v.y,v.z],(i*k+j)*3);col.set([wc.r,wc.g,wc.b],(i*k+j)*3);}
          occ.push([new THREE.Matrix4().multiplyMatrices(rel,m4),o.geometry.boundingBox]);}
        const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(pos,3));bg.setAttribute('normal',new THREE.BufferAttribute(nor,3));
        const nm2=new THREE.Mesh(bg,REAL());nm2.name=o.name;nm2.position.copy(o.position);nm2.quaternion.copy(o.quaternion);nm2.scale.copy(o.scale);nm2.castShadow=nm2.receiveShadow=true;
        targets.push({mesh:nm2,geo:bg,rel,id:1,base:col,ax:2,swap:o});continue;}
      if(o.geometry.type!=='TubeGeometry')occ.push([rel,o.geometry.boundingBox]);
      const [id,c]=classify(mt.color||C('#ffffff'));const sz=new V3();o.geometry.boundingBox.getSize(sz);const ax=sz.y>=sz.x&&sz.y>=sz.z?0:sz.x>=sz.z?1:2;
      targets.push({mesh:o,geo:o.geometry,rel,id,c,ax});}
    if(!targets.length)return;
    /* voxel grid of the occluders + the ground under the wharf */
    const bb=new THREE.Box3(),tb=new THREE.Box3();for(const [m,b] of occ){tb.copy(b).applyMatrix4(m);bb.union(tb);}
    bb.expandByScalar(1.2);let VS=.14;const sz=new V3();bb.getSize(sz);while((sz.x/VS)*(sz.y/VS)*(sz.z/VS)>7e6)VS*=1.2;
    const NX=Math.ceil(sz.x/VS),NY=Math.ceil(sz.y/VS),NZ=Math.ceil(sz.z/VS),G=new Uint8Array(NX*NY*NZ),ix=(i,j,k)=>(k*NY+j)*NX+i,x0=bb.min.x,y0=bb.min.y,z0=bb.min.z;
    if(H0)for(let k=0;k<NZ;k++)for(let i=0;i<NX;i++){let h=-1e9;try{h=H0(x0+(i+.5)*VS,z0+(k+.5)*VS);}catch(e){}const jt=Math.min(NY,Math.floor((h-y0)/VS));for(let j=0;j<jt;j++)G[ix(i,j,k)]=1;}
    const mi=new THREE.Matrix4(),p=new V3(),cs=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
    for(const [m,b] of occ){mi.copy(m).invert();tb.makeEmpty();for(const q of cs){p.set(q[0]?b.max.x:b.min.x,q[1]?b.max.y:b.min.y,q[2]?b.max.z:b.min.z).applyMatrix4(m);tb.expandByPoint(p);}
      const i0=Math.max(0,Math.floor((tb.min.x-x0)/VS)),i1=Math.min(NX-1,Math.floor((tb.max.x-x0)/VS)),j0=Math.max(0,Math.floor((tb.min.y-y0)/VS)),j1=Math.min(NY-1,Math.floor((tb.max.y-y0)/VS)),k0=Math.max(0,Math.floor((tb.min.z-z0)/VS)),k1=Math.min(NZ-1,Math.floor((tb.max.z-z0)/VS));
      const e=VS*.5;for(let k=k0;k<=k1;k++)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){p.set(x0+(i+.5)*VS,y0+(j+.5)*VS,z0+(k+.5)*VS).applyMatrix4(mi);
        if(p.x>=b.min.x-e&&p.x<=b.max.x+e&&p.y>=b.min.y-e&&p.y<=b.max.y+e&&p.z>=b.min.z-e&&p.z<=b.max.z+e)G[ix(i,j,k)]=1;}}
    const solid=(x,y,z)=>{const i=Math.floor((x-x0)/VS),j=Math.floor((y-y0)/VS),k=Math.floor((z-z0)/VS);if(i<0||j<0||k<0||i>=NX||j>=NY||k>=NZ)return 0;return G[ix(i,j,k)];};
    /* 18 directions over the sphere (golden spiral); each vertex uses the ones in its normal's hemisphere */
    const DIRS=[];for(let i=0;i<18;i++){const y=1-(i+.5)/18*2,r=Math.sqrt(1-y*y),a=i*2.39996;DIRS.push([Math.cos(a)*r,y,Math.sin(a)*r]);}
    const STEP=VS,NST=Math.ceil(1.5/VS);let verts=0;const nm=new THREE.Matrix3(),q=new V3(),nq=new V3();
    for(const T of targets){const geo=T.geo,P=geo.attributes.position,N=geo.attributes.normal;if(!P||!N)continue;const n=P.count;verts+=n;nm.getNormalMatrix(T.rel);
      const col=new Float32Array(n*3),mtA=new Float32Array(n);const cc=T.c||null;
      for(let v=0;v<n;v++){q.fromBufferAttribute(P,v).applyMatrix4(T.rel);nq.fromBufferAttribute(N,v).applyMatrix3(nm).normalize();
        let tw=0,hit=0;for(const d of DIRS){const cd=d[0]*nq.x+d[1]*nq.y+d[2]*nq.z;if(cd<=.08)continue;tw+=cd;
          const sx=q.x+nq.x*VS*1.3,sy=q.y+nq.y*VS*1.3,sz2=q.z+nq.z*VS*1.3;for(let s=1;s<=NST;s++){const r=s*STEP;if(solid(sx+d[0]*r,sy+d[1]*r,sz2+d[2]*r)){hit+=cd*(1-.45*s/NST);break;}}}
        const ao=Math.max(.36,1-.82*(tw?hit/tw:0));const r=cc?cc.r:T.base[v*3],g=cc?cc.g:T.base[v*3+1],b=cc?cc.b:T.base[v*3+2];
        col[v*3]=r*ao;col[v*3+1]=g*ao;col[v*3+2]=b*ao;mtA[v]=T.id+10*T.ax;}
      geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('aMt',new THREE.BufferAttribute(mtA,1));
      if(T.swap){const o=T.swap,par=o.parent;if(par){par.add(T.mesh);o.visible=false;o.__wrSwapped=1;}}
      else{T.mesh.material=REAL();T.mesh.castShadow=T.mesh.receiveShadow=true;}}
    WR.n++;WR.verts=verts;WR.ms=Math.round(performance.now()-t0);WR.vs=VS;}
  WR.realify=realify;
  const _create=WHARF_ENGINE.create;
  WHARF_ENGINE.create=function(o){const W=_create.apply(this,arguments);if(!(o&&o.mirror))return W;/* only the Rottnest wharf */
    const _b=W.build;W.build=function(){const r=_b.apply(this,arguments);if(WR.on()){try{realify(W.root,o.heightAt);}catch(e){console.warn('wharfreal',e);}}return r;};return W;};
})();
