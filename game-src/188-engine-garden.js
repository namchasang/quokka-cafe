// ---------- Garden Engine (Paul Perth Library, lib/engines/garden/garden.js), embedded for the engine-built maps. Re-embed after engine changes (tools/engines-embed.py). ----------
/* Garden Engine (Paul Perth Library, lib/engines/garden/garden.js) · Paul, 13 Dec 2026 (Quokka Farm: 'ทำ Garden Engine เป็น engine แยก')
   Toon 3D vegetable garden for any map, built in code (no pictures, no sprites):
   - crop(key, stage, opts)  every crop in KINDS (and any new one through register / opts.type) at stage 0 seedling, 1 growing, 2 ready.
       opts {w,d} the bed's soil size (default 1.62 x 1.08), seed (layout), sparkle (default on at stage 2), grow (pop-in animation).
       Returns a THREE.Group (feet at y 0 = soil top, front faces +z). One merged mesh per crop (+ ink outline on High).
   - bed(w, d, opts)          raised wooden bed {h, wood}; .soilY (put crops there), .setWet(on) dark wet soil with glints (+ a splash).
   - prop(kind, opts)         path {pts,w,style:'stones'|'plank'|'brick'}, shed, tank, barrow, can, pot, shelf, fence, wall, flowers, scarecrow, path, patio, arch, trellis, crate, easel.
   - pop(group, done)         harvest bounce: squash, hop, shrink, leaf bits; removes the group and calls done.
   - tick(dt, {wind, night})  leaves sway in the wind (vertex shader, one uniform), ready sparkles twinkle, animations run.
   - setQuality('low'|'medium'|'high')  plants per bed, sphere detail, outlines, sparkles and splashes (tie it to the host's GFX level).
   const E=GARDEN_ENGINE.create({gammaOut, quality});   gammaOut: the host renders with no sRGB output step (the game).
   GARDEN_ENGINE.KINDS {key:{n,type,col,...}}, GARDEN_ENGINE.PROPS [kinds], GARDEN_ENGINE.register(key, def).
   Units: game units (about metres). Lab: lib/engines/garden/lab.html */
(function(){'use strict';
const KINDS={
  straw:{n:'Strawberry',type:'berry',col:'#e8344a'},
  pump:{n:'Pumpkin',type:'pumpkin',col:'#f08a2a'},
  nect:{n:'Nectarine',type:'tree',col:'#f4a03c',blush:'#e2583a',crown:'#6fae4a',shape:'round',fruit:'peach',blossom:'#f6b8c8'},
  tom:{n:'Cherry tomato',type:'tomato',col:'#e8344a'},
  lemon:{n:'Lemon',type:'tree',col:'#f4e04a',crown:'#3f8a3a',shape:'dense',fruit:'oval',blossom:'#fbf6e8'},
  avo:{n:'Avocado',type:'tree',col:'#3a2e1e',crown:'#2f6a2e',shape:'tall',fruit:'pear'},
  chili:{n:'Thai chilli',type:'chili',col:'#d8343a'},
  olive:{n:'Kalamata olive',type:'tree',col:'#4a3a5a',crown:'#8fa47a',shape:'airy',fruit:'small',trunk:'#7a6a58'},
  basil:{n:'Basil',type:'basil',col:'#3e8a3a'},
  fig:{n:'Fig',type:'tree',col:'#6a3a5a',crown:'#4f8f40',shape:'broad',fruit:'tear'},
  lgrass:{n:'Lemongrass',type:'grass',col:'#c8d86a'},
  bokchoy:{n:'Bok choy',type:'bokchoy',col:'#7ac860'},
  dragon:{n:'Dragon fruit',type:'dragon',col:'#e8457a'},
  apple:{n:'Pink Lady apple',type:'tree',col:'#e8506a',crown:'#5a9e44',shape:'round',fruit:'apple',blossom:'#f8d0dc'},
  /* ready for new crops: a family and a colour is all a new key needs */
  carrot:{n:'Carrot',type:'root',col:'#f08a2a'},
  lettuce:{n:'Lettuce',type:'leafy',col:'#9ad870'},
  corn:{n:'Sweet corn',type:'corn',col:'#f2c84a'}};
const PROPS=['cloud','tufts','pebbles','shed','tank','barrow','can','pot','shelf','fence','wall','flowers','scarecrow','path','patio','arch','trellis','crate','easel'];
const QL={low:{n:.67,seg:6,ink:false,inkP:false,spark:2,splash:false},medium:{n:1,seg:8,ink:false,inkP:true,spark:3,splash:true},high:{n:1,seg:10,ink:true,inkP:true,spark:4,splash:true}};
function create(o){o=o||{};const GAMMA=!!o.gammaOut;let Q=QL[o.quality]||QL.high;const E={};let DET=!!o.detail;/* detail: the lived-in look (Paul, 13 Dec 2026, like his painting) */
  const V3=THREE.Vector3;const LIN=c=>{const k=new THREE.Color(c);return GAMMA?k:k.convertSRGBToLinear();};
  const grad=(()=>{const d=new Uint8Array([110,110,110,255,184,184,184,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
  /* one wind clock for every crop: leaves bend by height (attribute aSw = how much a part bends) */
  const U={uTime:{value:0},uWind:{value:1}};
  const SWAY='float sw_h=max(transformed.y,0.0);vec4 sw_w=modelMatrix*vec4(transformed,1.0);float sw_a=aSw*uWind*sw_h*sw_h*.055*(sin(uTime*1.9+sw_w.x*.8+sw_w.z*.6+transformed.x*3.1)+.45*sin(uTime*3.3+sw_w.z*1.7+transformed.z*2.3));transformed.x+=sw_a;transformed.z+=sw_a*.45;';
  const hook=(m,ink)=>{m.onBeforeCompile=s=>{s.uniforms.uTime=U.uTime;s.uniforms.uWind=U.uWind;
    s.vertexShader='attribute float aSw;uniform float uTime;uniform float uWind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+SWAY+(ink?'transformed+=normal*'+ink+';':''));};
    m.customProgramCacheKey=()=>'garden'+(ink||'');return m;};
  const MAT=hook(new THREE.MeshToonMaterial({vertexColors:true,gradientMap:grad}));
  const INK=hook(new THREE.MeshBasicMaterial({color:0x2a1a14,side:THREE.BackSide}),'.012');
  const INKP=hook(new THREE.MeshBasicMaterial({color:0x2a1a14,side:THREE.BackSide}),'.018');
  const GEO={};const geo=(k,f)=>GEO[k+Q.seg]||(GEO[k+Q.seg]=f(Q.seg));
  const SPH=()=>geo('s',s=>new THREE.SphereGeometry(1,s,Math.max(4,s-3)));
  const CON=()=>geo('c',s=>new THREE.ConeGeometry(1,1,Math.max(5,s-2)));
  const CYL=()=>geo('y',s=>new THREE.CylinderGeometry(1,1,1,Math.max(5,s-2)));
  const CYL3=()=>geo('y3',()=>new THREE.CylinderGeometry(1,1,1,3));
  const BOX=()=>geo('b',()=>new THREE.BoxGeometry(1,1,1));
  const ROCK=()=>geo('r',()=>new THREE.DodecahedronGeometry(1,0));
  const OCT=()=>geo('o',()=>new THREE.OctahedronGeometry(1,0));
  const tmpM=new THREE.Matrix4(),tmpQ=new THREE.Quaternion(),tmpE=new THREE.Euler(),tmpP=new V3(),tmpS=new V3();

  /* ---- real materials + baked ambient occlusion (Paul, 20 Dec 2026: the shed with correct material detail and baked shadows) ----
     Parts carry a material tag (b.mt: 1 timber, 2 corrugated tin, 3 stone, 4 roof tile, 5 painted wood, 6 concrete, 7 metal); a Lambert material maps a painted
     tile of that material in object space (triplanar, dominant axis) and every vertex gets an occlusion value from a coarse voxel grid of the parts. */
  let REALM=null,ATLAS=null;
  function atlas(){if(ATLAS)return ATLAS;const T=256,c=document.createElement('canvas');c.width=T*8;c.height=T;const x=c.getContext('2d');let sd=7;const R=()=>{sd=sd*16807%2147483647;return(sd-1)/2147483646;};
    const g=(v)=>{v=Math.max(0,Math.min(255,v|0));return 'rgb('+v+','+v+','+v+')';};
    const tile=(i,f)=>{x.save();x.translate(i*T,0);x.beginPath();x.rect(0,0,T,T);x.clip();f();x.restore();};
    tile(0,()=>{x.fillStyle=g(215);x.fillRect(0,0,T,T);});
    tile(1,()=>{/* timber: long grain streaks, knots, faint weathering bands */x.fillStyle=g(205);x.fillRect(0,0,T,T);
      for(let k=0;k<150;k++){const px=R()*T,w=.6+R()*2.4,v=150+R()*85;x.fillStyle=g(v);x.globalAlpha=.35+R()*.4;x.fillRect(px,0,w,T);x.fillRect(px-T,0,w,T);x.fillRect(px+T,0,w,T);}
      x.globalAlpha=1;for(let k=0;k<5;k++){const px=R()*T,py=R()*T,rr=4+R()*7;const gr=x.createRadialGradient(px,py,0,px,py,rr);gr.addColorStop(0,g(95));gr.addColorStop(.6,g(150));gr.addColorStop(1,'rgba(200,200,200,0)');x.fillStyle=gr;x.save();x.translate(px,py);x.scale(.55,1.5);x.translate(-px,-py);x.beginPath();x.arc(px,py,rr,0,7);x.fill();x.restore();}
      for(let k=0;k<5;k++){const py=R()*T;x.fillStyle='rgba(120,120,120,.18)';x.fillRect(0,py,T,3+R()*10);}});
    tile(2,()=>{/* corrugated tin: fine dust and rain streaks along the slope, rust blooms near the edges */x.fillStyle=g(225);x.fillRect(0,0,T,T);
      for(let k=0;k<70;k++){const px=R()*T;x.fillStyle=g(150+R()*80);x.globalAlpha=.25+R()*.3;x.fillRect(px,0,.8+R()*2.2,T);}x.globalAlpha=1;
      for(let k=0;k<9;k++){const px=R()*T,py=R()*T,rr=8+R()*20;const gr=x.createRadialGradient(px,py,0,px,py,rr);gr.addColorStop(0,'rgba(150,120,100,.55)');gr.addColorStop(1,'rgba(150,120,100,0)');x.fillStyle=gr;x.fillRect(px-rr,py-rr,rr*2,rr*2);}
      for(let k=0;k<600;k++){x.fillStyle=g(170+R()*70);x.globalAlpha=.25;x.fillRect(R()*T,R()*T,1.5,1.5);}x.globalAlpha=1;});
    tile(3,()=>{/* dressed stone: courses of blocks with mortar joints, each block its own tone and speckle */x.fillStyle=g(120);x.fillRect(0,0,T,T);
      const rows=[[0,T/2,4],[T/2,T,4]];let y=0;const H=T/4;for(let r=0;r<4;r++){const off=r%2?T/8:0,bw=T/2;for(let bx=-1;bx<3;bx++){const v=170+R()*60;x.fillStyle=g(v);x.fillRect(bx*bw+off+3,y+3,bw-6,H-6);
          for(let k=0;k<160;k++){x.fillStyle=g(v-40+R()*80);x.globalAlpha=.25;x.fillRect(bx*bw+off+3+R()*(bw-6),y+3+R()*(H-6),1+R()*2,1+R()*2);}x.globalAlpha=1;}y+=H;}});
    tile(4,()=>{/* clay roof tile: overlapping rows with shadowed lower edge and mottled glaze */x.fillStyle=g(200);x.fillRect(0,0,T,T);const rows=8,rh=T/rows,cw=T/5;
      for(let r=0;r<rows;r++){const off=r%2?cw/2:0;for(let c=-1;c<6;c++){const v=190+R()*55;x.fillStyle=g(v);x.fillRect(c*cw+off+2,r*rh,cw-3,rh-1);const gr=x.createLinearGradient(0,r*rh,0,r*rh+rh);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.7,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=gr;x.fillRect(c*cw+off+2,r*rh,cw-3,rh);}}
      for(let k=0;k<250;k++){x.fillStyle=g(150+R()*90);x.globalAlpha=.18;x.fillRect(R()*T,R()*T,2+R()*5,2+R()*5);}x.globalAlpha=1;});
    tile(5,()=>{/* painted timber: fine grain under paint, soft brush marks */x.fillStyle=g(232);x.fillRect(0,0,T,T);for(let k=0;k<90;k++){x.fillStyle=g(190+R()*60);x.globalAlpha=.25;x.fillRect(R()*T,0,.6+R()*1.2,T);}x.globalAlpha=1;
      for(let k=0;k<4;k++){x.fillStyle='rgba(120,120,120,.10)';x.fillRect(0,R()*T,T,6+R()*14);}});
    tile(6,()=>{/* concrete: mottled with pores and a few hairline cracks */x.fillStyle=g(215);x.fillRect(0,0,T,T);for(let k=0;k<900;k++){x.fillStyle=g(150+R()*100);x.globalAlpha=.3;const r=1+R()*3;x.fillRect(R()*T,R()*T,r,r);}x.globalAlpha=1;
      x.strokeStyle='rgba(90,90,90,.5)';x.lineWidth=1;for(let k=0;k<2;k++){x.beginPath();let px=R()*T,py=0;x.moveTo(px,py);while(py<T){py+=8+R()*14;px+=(R()-.5)*16;x.lineTo(px,py);}x.stroke();}});
    tile(7,()=>{/* brushed metal: horizontal fine lines */x.fillStyle=g(225);x.fillRect(0,0,T,T);for(let k=0;k<110;k++){x.fillStyle=g(180+R()*70);x.globalAlpha=.3;x.fillRect(0,R()*T,T,.6+R()*1.4);}x.globalAlpha=1;});
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.LinearEncoding;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;t.generateMipmaps=true;return ATLAS=t;}
  function REAL(){if(REALM)return REALM;const m=new THREE.MeshLambertMaterial({vertexColors:true});
    m.onBeforeCompile=sh=>{sh.uniforms.uAtlas={value:atlas()};
      sh.vertexShader='attribute float aMt;varying float vMt;varying vec3 vOP;varying vec3 vON;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMt=aMt;vOP=position;vON=normal;');
      sh.fragmentShader='uniform sampler2D uAtlas;varying float vMt;varying vec3 vOP;varying vec3 vON;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      {float id=floor(vMt+.5);if(id>.5){vec3 an=abs(vON);vec2 q;if(an.y>=an.x&&an.y>=an.z)q=vOP.xz;else if(an.x>an.z)q=vOP.zy;else q=vOP.xy;
        float sc=id<1.5?2.0:id<2.5?1.0:id<3.5?1.1:id<4.5?1.6:id<5.5?2.5:id<6.5?1.3:1.0;vec2 g=q*sc;vec2 f=fract(g);
        vec2 uv=vec2((id+f.x*.96+.02)/8.0,f.y*.96+.02);vec2 dx=dFdx(g)*vec2(.96/8.0,.96),dy=dFdy(g)*vec2(.96/8.0,.96);
        diffuseColor.rgb*=textureGrad(uAtlas,uv,dx,dy).rgb*1.28;}}`);};
    m.customProgramCacheKey=()=>'gardenreal';return REALM=m;}
  /* occlusion per vertex: a 0.12 m voxel grid of the parts' boxes (below ground counts as solid), 14 rays in the hemisphere of the vertex normal */
  function aoBake(G,pos,nor){const n=pos.length/3,VS=.12;let x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;
    for(let i=0;i<n;i++){const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z;}
    x0-=1.4;z0-=1.4;x1+=1.4;z1+=1.4;y1+=1.0;y0=Math.min(y0,0)-.1;const NX=Math.ceil((x1-x0)/VS),NY=Math.ceil((y1-y0)/VS),NZ=Math.ceil((z1-z0)/VS);const occ=new Uint8Array(NX*NY*NZ),ix=(i,j,k)=>(k*NY+j)*NX+i;
    const inv=new THREE.Matrix4(),v=new V3();
    const sc=new V3(),qq=new THREE.Quaternion(),ps=new V3();
    for(const [g,p] of G){if(!g.boundingBox)g.computeBoundingBox();const bb=g.boundingBox;const sx=bb.max.x-bb.min.x,sy=bb.max.y-bb.min.y,sz=bb.max.z-bb.min.z;
      if(Math.max(sx,sy,sz)<.07)continue;const i0=Math.max(0,Math.floor((bb.min.x-x0)/VS)),i1=Math.min(NX-1,Math.floor((bb.max.x-x0)/VS)),j0=Math.max(0,Math.floor((bb.min.y-y0)/VS)),j1=Math.min(NY-1,Math.floor((bb.max.y-y0)/VS)),k0=Math.max(0,Math.floor((bb.min.z-z0)/VS)),k1=Math.min(NZ-1,Math.floor((bb.max.z-z0)/VS));
      const e=p.m.elements,axisAl=[[0,1,2],[4,5,6],[8,9,10]].every(r=>r.filter(q=>Math.abs(e[q])<.02).length===2);
      if(axisAl||!p.g.index&&0){for(let k=k0;k<=k1;k++)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)occ[ix(i,j,k)]=1;continue;}
      /* oriented part (roof slabs, pipes, braces): test each voxel centre against the part's own box */
      if(!p.g.boundingBox)p.g.computeBoundingBox();const ub=p.g.boundingBox;p.m.decompose(ps,qq,sc);inv.copy(p.m).invert();const tx=VS*.45/Math.max(1e-3,sc.x),ty=VS*.45/Math.max(1e-3,sc.y),tz=VS*.45/Math.max(1e-3,sc.z);
      for(let k=k0;k<=k1;k++)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){v.set(x0+(i+.5)*VS,y0+(j+.5)*VS,z0+(k+.5)*VS).applyMatrix4(inv);
        if(v.x>=ub.min.x-tx&&v.x<=ub.max.x+tx&&v.y>=ub.min.y-ty&&v.y<=ub.max.y+ty&&v.z>=ub.min.z-tz&&v.z<=ub.max.z+tz)occ[ix(i,j,k)]=1;}}
    const dirs=[];for(let a=0;a<14;a++){const t=(a+.5)/14,ph=a*2.39996,r=Math.sqrt(t);dirs.push([Math.cos(ph)*r,Math.sqrt(1-t),Math.sin(ph)*r]);}/* local hemisphere, y = along the normal */
    const out=new Float32Array(n),T=new V3(),Bt=new V3(),N=new V3(),up=new V3(0,1,0),ax=new V3(1,0,0);
    for(let i=0;i<n;i++){const px=pos[i*3],py=pos[i*3+1],pz=pos[i*3+2];N.set(nor[i*3],nor[i*3+1],nor[i*3+2]).normalize();const ref=Math.abs(N.y)>.9?ax:up;T.crossVectors(ref,N).normalize();Bt.crossVectors(N,T);
      let hit=0;for(const d of dirs){const dx=T.x*d[0]+N.x*d[1]+Bt.x*d[2],dy=T.y*d[0]+N.y*d[1]+Bt.y*d[2],dz=T.z*d[0]+N.z*d[1]+Bt.z*d[2];
        for(let s=1;s<=8;s++){const t=.07+s*.13,qx=px+N.x*.05+dx*t,qy=py+N.y*.05+dy*t,qz=pz+N.z*.05+dz*t;
          if(qy<-.02){hit+=1-(s-1)/9;break;}const a=Math.floor((qx-x0)/VS),b=Math.floor((qy-y0)/VS),c=Math.floor((qz-z0)/VS);if(a<0||b<0||c<0||a>=NX||b>=NY||c>=NZ)break;
          if(occ[ix(a,b,c)]){hit+=1-(s-1)/9;break;}}}
      const o=hit/dirs.length;out[i]=Math.max(.42,1-.78*o);}
    return out;}
  /* the builder: every part goes into one merged vertex-coloured geometry */
  function B(seed){let r=(seed|0)*7919+13;r=r%2147483647;if(r<=0)r+=2147483646;const rn=()=>{r=r*16807%2147483647;return(r-1)/2147483646;};
    const P=[];const b={rn,
      add(g,c,x,y,z,rx,ry,rz,sx,sy,sz,sw,j){tmpE.set(rx||0,ry||0,rz||0,'YXZ');tmpQ.setFromEuler(tmpE);tmpM.compose(tmpP.set(x,y,z),tmpQ,tmpS.set(sx,sy,sz));
        const col=LIN(c);if(j!==0){const k=1+(rn()-.5)*(j||.1);col.r*=k;col.g*=k;col.b*=k;}P.push({g,m:tmpM.clone(),c:col,sw:sw==null?1:sw,mt:b.mt|0});return b;},
      s(rad,c,x,y,z,sx,sy,sz,sw,ry,rx){return b.add(SPH(),c,x,y,z,rx||0,ry||0,0,rad*(sx||1),rad*(sy||1),rad*(sz||1),sw);},
      cone(rad,h,c,x,y,z,rx,rz,sw,ry){return b.add(CON(),c,x,y,z,rx||0,ry||0,rz||0,rad,h,rad,sw);},
      cyl(rt,h,c,x,y,z,rx,rz,sw,ry,tri){/* a cylinder with its base at (x,y,z), tilted by rx/rz */tmpE.set(rx||0,ry||0,rz||0,'YXZ');const up=new V3(0,h/2,0).applyEuler(tmpE);
        return b.add(tri?CYL3():CYL(),c,x+up.x,y+up.y,z+up.z,rx||0,ry||0,rz||0,rt,h,rt,sw);},
      box(w,h,d,c,x,y,z,ry,sw,rx,rz){return b.add(BOX(),c,x,y,z,rx||0,ry||0,rz||0,w,h,d,sw);},
      rock(rad,c,x,y,z,sx,sy,sz,ry){return b.add(ROCK(),c,x,y,z,0,ry||0,0,rad*(sx||1),rad*(sy||1),rad*(sz||1),0,.18);},
      leaf(c,x,y,z,len,wid,yaw,pitch,sw,th){/* an ellipsoid leaf from its base along yaw/pitch */const cp=Math.cos(pitch);
        return b.add(SPH(),c,x+Math.sin(yaw)*cp*len/2,y+Math.sin(pitch)*len/2,z+Math.cos(yaw)*cp*len/2,-pitch,yaw,0,wid/2,(th||.16)*wid,len/2,sw);},
      blade(c,x,y,z,len,wid,yaw,tilt,sw){/* a thin upright cone leaning out */return b.add(CON(),c,x+Math.sin(yaw)*Math.sin(tilt)*len/2,y+Math.cos(tilt)*len/2,z+Math.cos(yaw)*Math.sin(tilt)*len/2,Math.cos(yaw)*tilt,0,-Math.sin(yaw)*tilt,wid,len,wid*.6,sw);},
      seg(r,c,x1,y1,z1,x2,y2,z2,sw){/* a cylinder from one point to another */const v=new V3(x2-x1,y2-y1,z2-z1),L=v.length();tmpQ.setFromUnitVectors(new V3(0,1,0),v.normalize());tmpE.setFromQuaternion(tmpQ,'YXZ');
        return b.add(CYL(),c,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,tmpE.x,tmpE.y,tmpE.z,r,L,r,sw==null?0:sw);},
      tufts(x,z,n,H,sw){for(let k=0;k<n;k++){const a=b.rn()*6.3;b.blade(['#7fa84a','#8fb858','#6a9a40','#a8b860'][k%4],x+(b.rn()-.5)*.12,0,z+(b.rn()-.5)*.12,(H||.22)*(.6+b.rn()*.6),.016,a,.3+b.rn()*.4,sw==null?1:sw);}},
      size:()=>P.length,
      mesh(ink,real){let n=0;const G=[];for(const p of P){const g=(p.g.index?p.g.toNonIndexed():p.g.clone());g.applyMatrix4(p.m);G.push([g,p]);n+=g.attributes.position.count;}
        const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),sw=new Float32Array(n);let o=0;
        for(const [g,p] of G){const a=g.attributes.position.array,na=g.attributes.normal.array,k=g.attributes.position.count;pos.set(a,o*3);nor.set(na,o*3);for(let i=0;i<k;i++){col[(o+i)*3]=p.c.r;col[(o+i)*3+1]=p.c.g;col[(o+i)*3+2]=p.c.b;sw[o+i]=p.sw;}o+=k;g.dispose();}
        const mtA=new Float32Array(n);{let q=0;for(const [g,p] of G){const k=g.attributes.position.count;for(let i=0;i<k;i++)mtA[q+i]=p.mt;q+=k;}}
        if(real){const A=aoBake(G,pos,nor);for(let i=0;i<n;i++){const a=A[i];col[i*3]*=a*.93;col[i*3+1]*=a*.93;col[i*3+2]*=a*.93;}}
        const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(pos,3));bg.setAttribute('aMt',new THREE.BufferAttribute(mtA,1));bg.setAttribute('normal',new THREE.BufferAttribute(nor,3));bg.setAttribute('color',new THREE.BufferAttribute(col,3));bg.setAttribute('aSw',new THREE.BufferAttribute(sw,1));bg.computeBoundingSphere();
        const grp=new THREE.Group();const m=new THREE.Mesh(bg,real?REAL():MAT);m.castShadow=m.receiveShadow=true;grp.add(m);
        if(ink){const k2=new THREE.Mesh(bg,ink);k2.castShadow=false;k2.receiveShadow=false;grp.add(k2);}grp.userData.geo=bg;return grp;}};
    return b;}
  const LEAF=['#3f7a35','#4f8f40','#5fa048','#6fb050'];
  /* plant spots in the soil */
  function spots(b,n,W,D){const L=[];const cols=n>=6?3:n>=4?2:n;const rows=Math.ceil(n/cols);for(let i=0;i<n;i++){const c=i%cols,r=(i/cols)|0;
      L.push([(cols>1?(c-(cols-1)/2)*(W/cols):0)+(b.rn()-.5)*.08,(rows>1?(r-(rows-1)/2)*(D/rows):0)+(b.rn()-.5)*.08]);}return L;}
  const cnt=(n,min)=>Math.max(min||1,Math.round(n*Q.n));
  /* ---- stage 0: seedlings, a little different per family ---- */
  function sprout(b,K,W,D){const t=K.type;
    if(t==='tree'){/* a staked sapling */b.cyl(.012,.5,'#c8a46a',.1,0,0,0,0,.1);b.cyl(.02,.32,'#7a5232',0,0,0,0,.05);for(let k=0;k<5;k++)b.leaf(LEAF[k%4],0,.16+k*.04,0,.13,.08,k*2.4,.35,1);return;}
    if(t==='dragon'){for(const [x,z] of spots(b,2,W,D)){b.cyl(.05,.22,'#5aa04a',x,0,z,0,.08,.6,0,1);b.cyl(.04,.14,'#6ab05a',x+.04,.15,z,0,-.5,.8,0,1);}return;}
    const n=t==='pumpkin'?3:t==='tomato'?3:t==='root'?8:6,S=spots(b,cnt(n,2),W,D);
    for(const [x,z] of S){if(t==='grass'||t==='corn'||t==='root'){for(let k=0;k<3;k++)b.blade(t==='root'?'#6ab04a':'#8fc860',x,0,z,.16+b.rn()*.08,.012,k*2.1+b.rn(),.25,1);continue;}
      const big=t==='pumpkin'?1.6:t==='leafy'||t==='bokchoy'?1.2:1;b.cyl(.01,.07*big,'#7fb85a',x,0,z,0,0,.5);const yaw=b.rn()*6;
      b.leaf(t==='leafy'||t==='bokchoy'?'#8fd06a':'#6aa84a',x,.06*big,z,.1*big,.075*big,yaw,.4,1,.2);b.leaf('#7cbc5a',x,.06*big,z,.1*big,.075*big,yaw+Math.PI,.4,1,.2);
      if(b.rn()<.6)b.leaf('#5fa048',x,.07*big,z,.06*big,.04*big,yaw+1.6,.9,1);}}
  /* ---- the families ---- */
  const F={};
  F.berry=(b,K,st,W,D)=>{for(const [x,z] of spots(b,cnt(6,4),W,D)){const s=st===2?1.15:.95;if(DET)b.s(.17,'#e2c47a',x,.004,z,1,.05,1,0);
    for(let k=0;k<7;k++){const yaw=k*.9+b.rn()*.4;b.cyl(.008,.1*s,'#6a9a40',x,0,z,Math.cos(yaw)*.5,-Math.sin(yaw)*.5,.6);
      const lx=x+Math.sin(yaw)*.06*s,lz=z+Math.cos(yaw)*.06*s;for(let q=-1;q<=1;q++)b.leaf(LEAF[(k+q+3)%4],lx,.08*s,lz,.08*s,.065*s,yaw+q*.7,.15,1,.22);}
    if(st===1)for(let k=0;k<2;k++){const a=b.rn()*6,fx=x+Math.sin(a)*.09,fz=z+Math.cos(a)*.09;for(let p=0;p<5;p++)b.s(.018,'#fffaf0',fx+Math.sin(p*1.26)*.02,.13,fz+Math.cos(p*1.26)*.02,1,.5,1);b.s(.012,'#f2d040',fx,.135,fz);}
    if(st===2)for(let k=0;k<4;k++){const a=k*1.6+b.rn(),fx=x+Math.sin(a)*.12,fz=z+Math.cos(a)*.12+.02;b.cone(.05,.1,K.col,fx,.05,fz,Math.PI,0,.5);b.s(.035,'#3f8a35',fx,.105,fz,1,.35,1,.5);b.s(.006,'#f6e08a',fx+.02,.06,fz+.03,1,1,1,.5);}}};
  F.pumpkin=(b,K,st,W,D)=>{/* sprawling vines and big leaves */const nv=cnt(3,2);for(let v=0;v<nv;v++){const x0=(v-(nv-1)/2)*W/nv,a=b.rn()*6;
      for(let k=0;k<4;k++){const px=x0+Math.sin(a+k*.6)*.12*k,pz=Math.cos(a+k*.6)*.12*k*.6;b.cyl(.012,.2,'#6a9a40',px,.02,pz,Math.PI/2,0,.3,a+k*.6);}
      for(let k=0;k<4;k++){const la=b.rn()*6,lx=x0+Math.sin(la)*.18,lz=Math.cos(la)*.16;b.cyl(.01,.09,'#6a9a40',lx,0,lz,0,0,.8);b.leaf(k%2?'#3f7a35':'#4f8f40',lx,.08,lz,.3,.28,la,.12,1,.14);}}
    if(st===1){b.s(.06,'#5f9a40',-.15,.06,.2,1.1,.9,1,.3);b.cone(.05,.1,'#f2c230',.2,.14,.18,-.5,0,1);}
    if(st===2){const L=Q.n<1?[[-.18,.12,1]]:[[-.24,.1,1],[.3,-.12,.82]];for(const [px,pz,s] of L){const R=.2*s,rib=Q.seg>=8?7:5;if(DET)b.s(R*1.5,'#e2c47a',px,.006,pz,1,.05,1,0);
      for(let k=0;k<rib;k++){const a=k/rib*Math.PI*2;b.s(R*.55,K.col,px+Math.sin(a)*R*.45,R*.8,pz+Math.cos(a)*R*.45,.85,1.25,.7,.2,a);}
      b.s(R*.5,'#e07a22',px,R*.82,pz,1.3,1.1,1.3,.2);b.cyl(.025*s,.1*s,'#7a6a30',px,R*1.4,pz,.3,.2,.2);}}};
  F.tomato=(b,K,st,W,D)=>{const n=cnt(3,2);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*W/n+(b.rn()-.5)*.05,z=-.05,H=st===2?.95:.7;
    b.cyl(.014,H+.1,'#c8a46a',x,0,z-.06,0,0,.15);for(let k=0;k<7;k++){const y=.08+k*H/7,a=k*2.3;b.leaf(LEAF[k%4],x,y,z,.15,.1,a,.05,1,.22);b.leaf(LEAF[(k+1)%4],x,y+.03,z,.12,.08,a+Math.PI,.25,1,.22);b.s(.05,'#4f8f40',x,y+.05,z,1.2,.8,1.2,1);}
    if(DET)b.leaf('#b8b048',x,.07,z,.15,.1,i*2.1+1,-.1,1,.22);const fc=st===2?K.col:'#7cbc4a',nc=st===2?4:2;const FC=DET&&st===2?[K.col,K.col,'#f08a2a',K.col,'#8ac048']:null;for(let c=0;c<nc;c++){const y=.25+c*H/(nc+.5),a=c*2.1+.6;const cx=x+Math.sin(a)*.08,cz=z+Math.cos(a)*.06+.05;
      for(let q=0;q<(st===2?5:3);q++)b.s(.042,FC?FC[(q+c)%5]:fc,cx+(q%3-1)*.045,y-(q>2?.05:0)-Math.abs(q%3-1)*.02,cz+(q%2)*.02,1,1,1,1);b.cyl(.006,.06,'#5f9a40',cx,y+.02,cz,0,0,1);}}};
  F.chili=(b,K,st,W,D)=>{for(const [x,z] of spots(b,cnt(4,2),W,D)){const H=st===2?.42:.32;b.cyl(.014,H*.6,'#5f8a3a',x,0,z,0,0,.3);
    for(let k=0;k<16;k++){const a=k*2.4,y=.1+(k/16)*H;b.leaf(LEAF[k%4],x+Math.sin(a)*.03,y,z+Math.cos(a)*.03,.11,.05,a,.25-k/40,1,.25);}
    if(st===1)for(let k=0;k<3;k++){const a=k*2;b.s(.016,'#fffaf0',x+Math.sin(a)*.09,H*.7,z+Math.cos(a)*.09);b.cone(.016,.07,'#5f9a40',x+Math.sin(a+1)*.1,H*.55,z+Math.cos(a+1)*.1,Math.PI,0,1);}
    if(st===2)for(let k=0;k<7;k++){const a=k*.9+b.rn(),y=H*(.35+b.rn()*.5);b.cone(.022,.13,K.col,x+Math.sin(a)*.11,y,z+Math.cos(a)*.1+.02,Math.PI+.35*Math.cos(a),.35*Math.sin(a),1);b.s(.014,'#3f7a35',x+Math.sin(a)*.11,y+.065,z+Math.cos(a)*.1+.02,1,.7,1,1);}}};
  F.basil=(b,K,st,W,D)=>{for(const [x,z] of spots(b,cnt(6,4),W,D)){const s=st===2?1.25:.9;b.cyl(.012,.25*s,'#5f9a40',x,0,z,0,0,.4);
    for(let t=0;t<4;t++){const y=(.04+t*.055)*s,a=t*.8;for(let q=0;q<4;q++)b.leaf(t===3?'#8fd06a':q%2?'#5aa848':'#4f9a40',x,y,z,(.12-t*.015)*s,(.09-t*.01)*s,a+q*Math.PI/2,.35+t*.1,1,.3);}
    if(st===2){b.cone(.025,.12,'#f2e8f0',x,.3*s,z,0,0,1);for(let q=0;q<4;q++)b.s(.012,'#e8d0e8',x,.25*s+q*.025,z+.02,1,1,1,1);}}};
  F.grass=(b,K,st,W,D)=>{for(const [x,z] of spots(b,cnt(4,3),W,D)){const H=st===2?.8:.5;
    if(st===2)for(let k=0;k<4;k++){const a=k*1.57+.3;b.cyl(.025,.16,'#eef0c8',x+Math.sin(a)*.03,0,z+Math.cos(a)*.03,0,0,.3);b.cyl(.026,.03,'#c8a0c8',x+Math.sin(a)*.03,.02,z+Math.cos(a)*.03,0,0,.3);}
    for(let k=0;k<14;k++){const a=k*.45+b.rn()*.3;b.blade(k%3?K.col:'#a8c860',x,.02,z,H*(.7+b.rn()*.4),.022,a,.25+b.rn()*.35,1);}}};
  F.bokchoy=(b,K,st,W,D)=>{for(const [x,z] of spots(b,cnt(6,4),W,D)){const s=st===2?1.1:.75;
    for(let k=0;k<7;k++){const a=k*.9+b.rn()*.2,t=.22+(k%3)*.08;b.cyl(.022*s,.16*s,'#f2f6e4',x+Math.sin(a)*.01,0,z+Math.cos(a)*.01,Math.cos(a)*t,-Math.sin(a)*t,.6);
      b.leaf(k%2?'#3f8a3a':'#4f9a40',x+Math.sin(a)*.04*s,.14*s,z+Math.cos(a)*.04*s,.17*s,.12*s,a,1.0-t,1,.2);}
    b.s(.03*s,'#dff0c8',x,.1*s,z,1,1.6,1,.5);}};
  F.dragon=(b,K,st,W,D)=>{const n=Q.n<1?1:2;for(let i=0;i<n;i++){const x=(i-(n-1)/2)*W*.5,z=0,H=st===2?1.05:.85;
    b.cyl(.04,H,'#8a6a4a',x,0,z,0,0,.05);b.box(.34,.04,.06,'#8a6a4a',x,H,z,0,.05);b.box(.06,.04,.34,'#8a6a4a',x,H,z,0,.05);
    for(let k=0;k<5;k++)b.cyl(.04,H/5,k%2?'#5aa04a':'#4f9442',x+.05,k*H/5,z+.03,0,0,.5,k*.5,true);
    for(let a=0;a<4;a++){const yaw=a*Math.PI/2+.4;for(let k=0;k<3;k++){const r=.06+k*.1;b.cyl(.035,.13,k%2?'#5aa04a':'#62a850',x+Math.sin(yaw)*r,H+.02-k*k*.04,z+Math.cos(yaw)*r,Math.cos(yaw)*1.4,-Math.sin(yaw)*1.4,.7,0,true);}}
    if(st===1)for(let k=0;k<2;k++){const a=k*3+.5;b.cone(.05,.16,'#f8f0d8',x+Math.sin(a)*.3,H-.18,z+Math.cos(a)*.3,Math.PI,0,1);b.cone(.03,.06,'#8ac060',x+Math.sin(a)*.3,H-.08,z+Math.cos(a)*.3,Math.PI,0,1);}
    if(st===2)for(let k=0;k<3;k++){const a=k*2.1+.3,fx=x+Math.sin(a)*.3,fz=z+Math.cos(a)*.3+.04,fy=H-.22;b.s(.085,K.col,fx,fy,fz,1,1.2,1,1);
      for(let q=0;q<6;q++){const qa=q*1.05;b.cone(.022,.07,'#8ac060',fx+Math.sin(qa)*.07,fy+(q%2?.04:-.03),fz+Math.cos(qa)*.07,Math.cos(qa)*1.1,-Math.sin(qa)*1.1,1);}}}};
  F.root=(b,K,st,W,D)=>{for(const [x,z] of spots(b,cnt(8,6),W,D)){const H=st===2?.32:.24;
    if(st===2){b.cone(.04,.12,K.col,x,.02,z,Math.PI,0,0);b.s(.04,K.col,x,.04,z,1,.4,1,0);}
    for(let k=0;k<6;k++){const a=k*1.05+b.rn()*.4;b.blade('#5fa048',x,.03,z,H*(.8+b.rn()*.3),.014,a,.2+b.rn()*.25,1);b.s(.025,'#6ab04a',x+Math.sin(a)*Math.sin(.3)*H*.8,H*.75,z+Math.cos(a)*Math.sin(.3)*H*.8,1.2,.6,1.2,1);}}};
  F.leafy=(b,K,st,W,D)=>{for(const [x,z] of spots(b,cnt(6,4),W,D)){const s=st===2?1:.7;
    for(let k=0;k<9;k++){const a=k*.7,p=.5+(k>5?.5:0);b.leaf(k>5?K.col:k%2?'#6ab04a':'#7cc25a',x,.03,z,.16*s,.15*s,a,p,1,.25);}b.s(.07*s,'#c8ec9a',x,.07*s,z,1,.8,1,.5);}};
  F.corn=(b,K,st,W,D)=>{const n=cnt(3,2);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*W/n,H=st===2?1.4:1;b.cyl(.025,H,'#7ab04a',x,0,0,0,0,.4);
    for(let k=0;k<6;k++){const y=.15+k*H/7,a=k*2.4;b.leaf(k%2?'#5fa048':'#6fb050',x,y,0,.42,.07,a,.2-k*.05,1,.15);}b.blade('#d8c070',x,H,0,.18,.03,0,0,1);
    if(st===2)for(let k=0;k<2;k++){const a=k*Math.PI+.6,y=H*.5+k*.12;b.s(.05,K.col,x+Math.sin(a)*.06,y,Math.cos(a)*.06,1,2.4,1,1);b.leaf('#8ac060',x+Math.sin(a)*.04,y-.12,Math.cos(a)*.04,.24,.08,a,1.2,1,.3);}}};
  F.tree=(b,K,st,W,D)=>{const s=st===2?1:.72,TR=K.trunk||'#7a5232',cr=K.crown||'#4f8f40',sh=K.shape||'round';
    b.cyl(.012,1.2*s,'#c8a46a',.2,0,0,0,0,.08);b.cyl(.05*s,.62*s,TR,0,0,0,0,0,.1);b.cyl(.025*s,.3*s,TR,0,.45*s,0,0,.55,.4);b.cyl(.025*s,.28*s,TR,0,.5*s,0,.5,-.4,.4);
    const top=.62*s;const puff=[];
    const P=(x,y,z,r)=>{puff.push([x,y,z,r]);};
    if(sh==='tall'){for(let k=0;k<6;k++)P((b.rn()-.5)*.2*s,top+.1*s+k*.13*s,(b.rn()-.5)*.2*s,(.26-k*.025)*s);}
    else if(sh==='airy'){for(let k=0;k<10;k++){const a=k*2.4,r=.2+b.rn()*.18;P(Math.sin(a)*r*s,top+(.08+b.rn()*.4)*s,Math.cos(a)*r*s,(.12+b.rn()*.05)*s);}}
    else if(sh==='broad'){for(let k=0;k<7;k++){const a=k*.9;P(Math.sin(a)*.32*s,top+.15*s+(k%2)*.07*s,Math.cos(a)*.26*s,.2*s);}P(0,top+.3*s,0,.24*s);}
    else{const n=sh==='dense'?9:7;for(let k=0;k<n;k++){const a=k*2.4,r=k===0?0:.24;P(Math.sin(a)*r*s,top+(.2+(k===0?.18:b.rn()*.12))*s,Math.cos(a)*r*s,(sh==='dense'?.24:.27)*s);}}
    puff.forEach(([x,y,z,r],i)=>{b.s(r,i%3?cr:'#'+new THREE.Color(cr).multiplyScalar(.8).getHexString(),x,y,z,1.05,.9,1.05,1);b.s(r*.55,i%2?'#a8d878':'#8cc864',x-r*.25,y+r*.45,z+r*.2,1,.7,1,1);
      if(sh==='broad')for(let q=0;q<3;q++){const a=q*2.1+i;b.leaf('#5aa04a',x+Math.sin(a)*r*.8,y,z+Math.cos(a)*r*.8,.22*s,.2*s,a,.1,1,.15);}});
    /* blossom while growing (apples, nectarines, lemons), fruit when ready, mostly on the side the camera sees */
    const on=(n,f)=>{for(let k=0;k<n;k++){const p=puff[k%puff.length],a=(k*2.4)%(Math.PI*1.6)-Math.PI*.8+(b.rn()-.5)*.4,e=(b.rn()-.4)*.8;
      f(p[0]+Math.sin(a)*Math.cos(e)*p[3]*.95,p[1]+Math.sin(e)*p[3]*.8-.02,p[2]+Math.cos(a)*Math.cos(e)*p[3]*.95);}};
    if(st===1&&K.blossom)on(Q.n<1?10:16,(x,y,z)=>{b.s(.042,K.blossom,x,y,z,1,.7,1,1);b.s(.012,'#f2d040',x,y+.015,z,1,1,1,1);});
    if(st===2){const fr=K.fruit,c=K.col,n=Q.n<1?7:11;
      on(n,(x,y,z)=>{if(fr==='peach'){b.s(.06,c,x,y,z,1,1,1,1);b.s(.04,K.blush||'#e2583a',x+.02,y+.01,z+.025,1,1,.8,1);}
        else if(fr==='oval'){b.s(.055,c,x,y,z,.9,1.25,.9,1,0,.3);b.s(.012,'#c8b030',x,y-.07,z,1,1,1,1);}
        else if(fr==='pear'){b.s(.055,c,x,y-.02,z,1,1.1,1,1);b.s(.035,c,x,y+.05,z,1,1.1,1,1);b.cyl(.006,.04,'#6b4428',x,y+.08,z,0,0,1);}
        else if(fr==='small'){b.s(.042,c,x,y,z,.85,1.2,.85,1);b.s(.012,'#8a7a9a',x+.015,y+.02,z+.03,1,1,1,1);}
        else if(fr==='tear'){b.s(.05,c,x,y,z,1,.95,1,1);b.cone(.03,.06,c,x,y+.06,z,0,0,1);}
        else{b.s(.06,c,x,y,z,1,.92,1,1);b.cyl(.006,.04,'#6b4428',x,y+.05,z,0,0,1);b.leaf('#4f8f40',x,y+.07,z,.05,.03,.8,.4,1);}});}};
  /* the ready sparkle: little four-point stars that twinkle round the crop */
  const SPK=new THREE.MeshBasicMaterial({color:LIN('#fff6b0'),transparent:true,depthWrite:false});
  const live=new Set(),anims=[];
  function sparkle(g,top){const S=new THREE.Group();S.name='sparkle';for(let i=0;i<Q.spark;i++){const m=new THREE.Mesh(OCT(),SPK);m.scale.set(.03,.08,.03);m.userData.ph=i/Q.spark;m.userData.a=i*2.4;S.add(m);
      const m2=new THREE.Mesh(OCT(),SPK);m2.scale.set(.08,.03,.03);m.add(m2);m2.scale.set(2.6,.38,1);}S.userData.top=top;g.add(S);g.userData.spark=S;live.add(g);}
  E.crop=function(key,stage,opts){opts=opts||{};const K=Object.assign({type:opts.tree?'tree':'leafy',col:'#8fd06a'},KINDS[key]||{},opts.def||{});if(opts.type)K.type=opts.type;if(opts.col&&!KINDS[key])K.col=opts.col;
    const W=opts.w||1.62,D=opts.d||1.08;const b=B(opts.seed!=null?opts.seed:key.length*31+stage*7+((W*100)|0));
    stage=Math.max(0,Math.min(2,stage|0));if(stage===0)sprout(b,K,W,D);else(F[K.type]||F.leafy)(b,K,stage,W,D);
    if(DET&&opts.label!==false){const lx=-W/2+.1,lz=D/2-.06;b.box(.022,.24,.022,'#c8a46a',lx,.1,lz,.15,0);b.box(.13,.08,.014,'#f8f4e8',lx,.23,lz+.012,.15,0);b.box(.06,.035,.016,K.col,lx,.24,lz+.014,.15,0);}
    const g=b.mesh(Q.ink?INK:null);g.name='crop_'+key+stage;g.userData.key=key;g.userData.stage=stage;
    g.userData.geo.computeBoundingBox();const top=Math.max(.2,g.userData.geo.boundingBox.max.y);g.userData.top=top;
    if(stage===2&&opts.sparkle!==false)sparkle(g,top);if(opts.grow)E.grow(g);return g;};
  /* ---- the raised bed ---- */
  const WOOD=['#b07a45','#a8743f','#bd8650','#9a6a38'];
  E.bed=function(w,d,opts){opts=opts||{};w=w||1.9;d=d||1.36;const h=opts.h||.3,wood=opts.wood||WOOD;const b=B(opts.seed||(w*13+d*7)|0);const T=DET?.14:.1;
    const pl=(x,z,L,rot)=>{for(let k=0;k<2;k++){const y=k*h/2+h/4;b.box(rot?T:L,h/2-.012,rot?L:T,wood[(b.rn()*wood.length)|0],x,y,z,0,0);}};
    pl(0,-d/2+T/2,w,0);pl(0,d/2-T/2,w,0);pl(-w/2+T/2,0,d-T*2,1);pl(w/2-T/2,0,d-T*2,1);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>b.box(.13,h+.06,.13,'#8a5a2e',a*(w/2-.03),(h+.06)/2,c*(d/2-.03),0,0));
    b.box(w+.04,.035,.13,'#c8905a',0,h+.017,-d/2+.05,0,0);b.box(w+.04,.035,.13,'#c8905a',0,h+.017,d/2-.05,0,0);
    if(DET){/* sleeper look: end-grain caps, steel corner brackets with bolts, grass at the foot, marigolds at two corners */
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>{const x=a*(w/2-.03),z=c*(d/2-.03);b.box(.1,.012,.1,'#d8b080',x,h+.066,z,0,0);
        b.box(.02,h*.7,.16,'#6a6e74',x+a*.075,h*.45,z-c*.06,0,0);b.box(.16,h*.7,.02,'#6a6e74',x-a*.06,h*.45,z+c*.075,0,0);
        [.25,.65].forEach(t=>{b.s(.013,'#3a3e44',x+a*.088,h*t,z-c*.09,1,1,.6,0);b.s(.013,'#3a3e44',x-a*.09,h*t,z+c*.088,.6,1,1,0);});
        if(b.rn()<.6)b.tufts(x+a*.12,z+c*.12,Q.n<1?3:5,.2);});
      if(opts.flowers){[[-1,-1],[1,1]].forEach(([a,c])=>{const x=a*(w/2-T-.1),z=c*(d/2-T-.08);b.s(.08,'#4f8f40',x,h-.02,z,1,.6,1,.6);for(let k=0;k<4;k++)b.s(.035,k%2?'#f2a020':'#f2c230',x+(b.rn()-.5)*.12,h+.04,z+(b.rn()-.5)*.1,1,.6,1,.6);});}}
    const g=b.mesh(Q.inkP?INKP:null);g.name='gardenBed';
    /* soil: its own material so wet soil can darken one bed */
    const sb=B(7);const sw=w-T*2-.02,sd=d-T*2-.02,sy=h-.05;sb.box(sw,.04,sd,'#6a4428',0,sy-.02,0,0,0);
    for(let k=0;k<3;k++)sb.s(.07,'#7a5232',0,sy,(k-1)*sd/3.2,sw/.14*.96,.35,1,0);for(let k=0;k<(DET?26:10);k++)sb.s(DET?.03+sb.rn()*.02:.025,k%3?'#5a3a22':'#7a5232',(sb.rn()-.5)*sw*.9,sy+.01+(DET?.015:0),(sb.rn()-.5)*sd*.9,1,.6,1,0);
    if(DET)for(let k=0;k<3;k++)sb.box(sw*.96,.03,.05,'#4a2e1a',0,sy+.004,(k-1)*sd/3.2+sd/6.4,0,0);
    const sm=sb.mesh();const SM=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:grad});sm.children[0].material=SM;g.add(sm);
    const gl=new THREE.Group();const GM=new THREE.MeshBasicMaterial({color:LIN('#cfe6f2'),transparent:true,opacity:.55,depthWrite:false});
    for(let k=0;k<4;k++){const m=new THREE.Mesh(SPH(),GM);m.scale.set(.07+k%2*.04,.004,.05);m.position.set((k-1.5)*sw/4.2,sy+.022,((k*37)%3-1)*sd/4);gl.add(m);}gl.visible=false;g.add(gl);
    g.userData.soil=sm;g.soilY=sy+.02;g.inner=[sw,sd];let wet=false;
    g.setWet=function(on){on=!!on;if(on===wet)return;wet=on;SM.color.set(on?(GAMMA?'#7a6a68':'#5a4a48'):'#ffffff');gl.visible=on;if(on&&Q.splash&&!opts.quiet)splash(g,sw,sd,sy);};
    return g;};
  function splash(g,sw,sd,sy){const S=new THREE.Group();const M=new THREE.MeshBasicMaterial({color:LIN('#9fd4f0'),transparent:true,opacity:.85,depthWrite:false});
    const L=[];for(let k=0;k<12;k++){const m=new THREE.Mesh(SPH(),M);m.scale.set(.02,.035,.02);const x=(Math.random()-.5)*sw,z=(Math.random()-.5)*sd;m.position.set(x,sy+.7+Math.random()*.4,z);S.add(m);L.push([m,Math.random()*.25]);}
    g.add(S);anims.push({t:0,d:.8,f:(t)=>{L.forEach(([m,dl])=>{const u=Math.max(0,t-dl)/.5;m.position.y=Math.max(sy,m.position.y-u*.08);m.visible=u<1;});M.opacity=.85*(1-t/.8);},end:()=>{g.remove(S);M.dispose();}});}
  /* ---- animations: grow in, harvest pop ---- */
  E.grow=function(g){g.scale.setScalar(.01);anims.push({t:0,d:.55,f:t=>{const u=t/.55;const k=u<1?1-Math.pow(1-u,3)*Math.cos(u*7):1;g.scale.set(1,Math.max(.01,k),1).multiplyScalar(Math.max(.01,Math.min(1.15,u*1.6)));},end:()=>g.scale.setScalar(1)});return g;};
  E.pop=function(g,done){if(!g){done&&done();return;}live.delete(g);const y0=g.position.y,s0=g.scale.x||1;
    const bits=[];if(Q.n>=1&&g.parent){for(let k=0;k<6;k++){const m=new THREE.Mesh(SPH(),new THREE.MeshToonMaterial({color:LIN(LEAF[k%4]),gradientMap:grad}));m.scale.set(.05,.012,.035);m.position.copy(g.position);m.position.y+=.15;
      m.userData.v=[(Math.random()-.5)*1.6,1.6+Math.random(),(Math.random()-.5)*1.6];g.parent.add(m);bits.push(m);}}
    anims.push({t:0,d:.6,f:t=>{const u=t/.6;let sy=1,sx=1,h=0;if(u<.25){const q=u/.25;sy=1-.3*Math.sin(q*Math.PI);sx=1+.2*Math.sin(q*Math.PI);}else{const q=(u-.25)/.75;h=Math.sin(q*Math.PI)*.45;sy=sx=(1-q*q)*(1+.15*Math.sin(q*Math.PI));}
        g.scale.set(s0*sx,s0*Math.max(.01,sy),s0*sx);g.position.y=y0+h;bits.forEach(m=>{const v=m.userData.v;m.position.x+=v[0]*.016;m.position.y+=v[1]*.016;m.position.z+=v[2]*.016;v[1]-=.09;m.rotation.x+=.2;m.rotation.z+=.15;});},
      end:()=>{if(g.parent)g.parent.remove(g);bits.forEach(m=>{if(m.parent)m.parent.remove(m);m.material.dispose();});done&&done();}});};
  /* ---- props ---- */
  const PR={};
  PR.shed=(b,p)=>{const w=p.w||4.4,d=p.d||3.2,h=p.h||2.3,wc=p.col||'#c8935a',rc=p.roof||'#a7aeb2';b.mt=1;
    const boards=(x0,z0,L,along,skip)=>{const n=Math.round(L/.24);for(let i=0;i<n;i++){const t=(i+.5)/n*L-L/2;if(skip&&skip(t))continue;const c=['#c8935a','#bd8850','#d29d62','#b98448'][(b.rn()*4)|0];
      along?b.box(.23,h,.08,p.col||c,x0+t,h/2,z0,0,0):b.box(.08,h,.23,p.col||c,x0,h/2,z0+t,0,0);}};
    const door=p.door||1.5;boards(0,-d/2,w,1);boards(-w/2,0,d,0);boards(w/2,0,d,0,t=>Math.abs(t)<.42&&false);boards(0,d/2,w,1,t=>Math.abs(t+.1)<door/2);
    if(p.real){/* real mode: a stone plinth round the foot of the walls */b.mt=3;const pc='#9b958a';b.box(w+.14,.22,.16,pc,0,.11,d/2+.01,0,0);b.box(w+.14,.22,.16,pc,0,.11,-d/2-.01,0,0);b.box(.16,.22,d+.14,pc,-w/2-.01,.11,0,0,0);b.box(.16,.22,d+.14,pc,w/2+.01,.11,0,0,0);b.mt=1;}b.box(w-.2,.05,d-.2,'#6a4a30',0,.03,0,0,0);if(p.home){}else if(DET){b.box(w-.25,h*.95,.04,'#4a3424',0,h*.47,-d/2+.12,0,0);b.box(.04,h*.95,d-.3,'#5a3e28',-w/2+.12,h*.47,0,0,0);b.box(.04,h*.95,d-.3,'#5a3e28',w/2-.12,h*.47,0,0,0);}else b.box(door+.1,h*.82,.04,'#3a2a20',-.1,h*.41,d/2-.2,0,0);/* dark inside */
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,c])=>b.box(.14,h+.05,.14,'#8a5a2e',a*w/2,(h+.05)/2,c*d/2,0,0));b.box(w+.1,.12,.12,'#8a5a2e',0,h,d/2+.02,0,0);b.box(w+.1,.12,.12,'#8a5a2e',0,h,-d/2,0,0);
    /* the two doors swung open */if(!p.home)[-1,1].forEach(s=>{const dx=-.1+s*door/2;b.box(.06,h*.8,door/2,'#b98448',dx+s*.02,h*.4,d/2+door/4,0,0);[.2,.62].forEach(t=>b.box(.03,.09,door/2-.04,'#8a5a2e',dx+s*.055,h*t,d/2+door/4,0,0));b.box(.03,.08,Math.hypot(door/2-.08,h*.42),'#8a5a2e',dx+s*.055,h*.41,d/2+door/4,0,0,-Math.atan2(h*.42,door/2-.08)*s);});
    /* window on the left wall */b.mt=0;b.box(.06,.62,.8,'#3a5a7a',-w/2-.04,h*.62,-.3,0,0);b.mt=5;b.box(.08,.08,.9,'#f2ead8',-w/2-.06,h*.62+.33,-.3,0,0);b.box(.08,.08,.9,'#f2ead8',-w/2-.06,h*.62-.33,-.3,0,0);b.box(.08,.7,.06,'#f2ead8',-w/2-.06,h*.62,-.3,0,0);
    b.mt=1;b.box(.2,.18,.86,'#a8743f',-w/2-.14,h*.62-.42,-.3,0,0);b.mt=0;for(let k=0;k<3;k++)b.s(.08,['#e8504a','#f2d040','#b48ae6'][k],-w/2-.16,h*.62-.3,-.55+k*.25,1,.8,1,.5);
    b.mt=p.roofType==='tile'?4:2;/* corrugated tin gable roof */const rp=.6,rl=Math.hypot(d/2+.35,rp);const ang=Math.atan2(rp,d/2+.35);
    [-1,1].forEach(s=>{const cz=s*(d/2+.35)/2,cy=h+rp/2;b.box(w+.5,.06,rl,rc,0,cy,cz,0,0,s*ang,0);
      if(p.roofType==='tile'){/* clay/slate tile rows down the slope */const n=Math.max(5,Math.round(rl/.16));for(let i=0;i<n;i++){const u=(i+.5)/n-.5,yy=cy+.05-Math.sin(ang)*u*rl*s*0,zz=cz+s*u*rl*Math.cos(ang),yo=cy+.05-u*rl*Math.sin(ang);
        b.box(w+.52,.05,rl/n*1.15,i%2?rc:'#'+new THREE.Color(rc).multiplyScalar(.88).getHexString(),0,yo,zz,0,0,s*ang,0);}}
      else if(DET){/* real corrugations (a sine sheet) with rust runs from the nails */const W2=w+.5,pt=.16,n=Math.round(W2/(pt/4));const geo=new THREE.PlaneGeometry(W2,rl,n,1);geo.rotateX(-Math.PI/2);const P2=geo.attributes.position;
        for(let i=0;i<P2.count;i++)P2.setY(i,Math.sin((P2.getX(i)+W2/2)/pt*Math.PI*2)*.022);geo.computeVertexNormals();b.add(geo,'#a9b1b5',0,cy+.06,cz,s*ang,0,0,1,1,1,0,.04);}
      else{const n=Math.round((w+.5)/.16);for(let i=0;i<n;i++)b.box(.04,.03,rl,i%2?'#8f989d':'#b8bfc2',-(w+.5)/2+(i+.5)*(w+.5)/n,cy+.04,cz,0,0,s*ang,0);}});
    b.mt=7;b.box(w+.55,.08,.16,'#7f878c',0,h+rp+.03,0,0,0);b.mt=1;
    [-1,1].forEach(s=>{for(let k=0;k<6;k++){const t=k/6;b.box(.1,rp/6+.01,(d+.3)*(1-t-1/12),wc,s*w/2,h+t*rp+rp/12,0,0,0);}});/* gable ends (stepped boards) */
    /* lean-to shelves of pots on the right (the painting) */if(p.shelf!==false){const sx=w/2+.45;b.box(.8,.06,1.8,'#a87444',sx,1.0,.1,0,0);b.box(.8,.06,1.8,'#a87444',sx,.5,.1,0,0);b.box(.8,.06,1.8,'#a87444',sx,1.5,.1,0,0);
      [[-.8],[1]].forEach(([z])=>b.box(.06,1.6,.06,'#8a5a2e',sx+.36,.8,z,0,0));b.box(.9,.05,2,'#9aa3a8',sx,1.95,.1,0,0,0,-.25);
      for(let j=0;j<3;j++)for(let i=0;i<4;i++){const y=.53+j*.5,z=-.55+i*.42;b.cyl(.1,.14,'#c8603a',sx,y,z,0,0,0);b.s(.1,LEAF[(i+j)%4],sx,y+.18,z,1,.8,1,.4);if((i+j)%2)b.s(.03,['#e8504a','#f2d040','#fff6e8'][(i+j)%3],sx+.04,y+.25,z+.05,1,1,1,.4);}}
    /* tools on the front wall */b.cyl(.025,1.1,'#8a5a2e',w/2-.35,.15,d/2+.06,0,.08,0);b.box(.22,.2,.03,'#7a7e84',w/2-.35,.2,d/2+.07,0,0);b.cyl(.025,1.0,'#8a5a2e',w/2-.6,.2,d/2+.06,0,-.06,0);b.box(.3,.04,.05,'#7a7e84',w/2-.62,1.2,d/2+.07,0,0);
    b.box(.7,.45,.05,'#e9cf9a',-.1,h-.28,d/2+.07,0,0);
    if(p.home&&p.porch){/* porch: a timber deck with a step; a verandah adds posts, a little lean-to roof and rails */const pd=1.05,pw=w*.9;
      for(let i=0;i<Math.round(pw/.2);i++)b.box(.19,.12,pd,['#b88a52','#a8743f','#c4955c'][i%3],-pw/2+.1+i*pw/Math.round(pw/.2),.06,d/2+pd/2+.02,0,0);b.box(1.2,.06,.4,'#a8743f',-.1,.03,d/2+pd+.2,0,0);
      if(p.porch==='verandah'){const pc=p.porchCol||'#f2ead8';[-pw/2+.08,pw/2-.08].forEach(x=>{b.box(.1,h*.92,.1,pc,x,h*.46,d/2+pd-.06,0,0);b.box(.1,h*.92,.1,pc,x,h*.46,d/2+.1,0,0);});
        b.box(pw+.3,.06,pd+.3,p.roof||rc,0,h*.92+.05,d/2+pd/2,0,0,.18,0);b.box(pw+.1,.08,.08,pc,0,h*.92-.02,d/2+pd-.06,0,0);
        [-1,1].forEach(sd=>{b.box(.06,.06,pd,pc,sd*(pw/2-.08),.7,d/2+pd/2,0,0);for(let i=0;i<6;i++)b.box(.04,.55,.04,pc,sd*(pw/2-.08),.42,d/2+.2+i*(pd-.3)/5,0,0);});}}
    if(p.home){/* a little home (Quokka Shed): closed door with a round window, two front windows with flower boxes, a porch mat */
      b.mt=5;const dc=p.doorCol||'#5a8a7a';b.box(door*.62,h*.8,.07,dc,-.1,h*.4,d/2+.03,0,0);b.mt=0;b.add(CYL(),'#cfe6f2',-.1,h*.62,d/2+.075,Math.PI/2,0,0,.13,.02,.13,0);b.s(.035,'#c9a46a',-.1+door*.22,h*.4,d/2+.08,1,1,1,0);
      [-1,1].forEach(sd=>{const x=-.1+sd*(door*.31+.75),tc=p.trim||'#f2ead8';b.mt=0;b.box(.7,.6,.05,'#cfe6f2',x,h*.58,d/2+.04,0,0);b.mt=5;b.box(.78,.07,.08,tc,x,h*.58+.33,d/2+.06,0,0);b.box(.78,.07,.08,tc,x,h*.58-.33,d/2+.06,0,0);b.box(.06,.66,.07,tc,x,h*.58,d/2+.06,0,0);if(p.win==='cross')b.box(.7,.05,.07,tc,x,h*.58,d/2+.065,0,0);
        if(p.shutters)[-1,1].forEach(q=>{b.box(.32,.66,.04,p.shutters,x+q*.53,h*.58,d/2+.06,0,0);for(let i=0;i<4;i++)b.box(.28,.03,.05,'#'+new THREE.Color(p.shutters).multiplyScalar(.82).getHexString(),x+q*.53,h*.58-.24+i*.16,d/2+.075,0,0);});
        b.mt=1;b.box(.72,.16,.2,'#a8743f',x,h*.58-.45,d/2+.13,0,0);b.mt=0;for(let k=0;k<5;k++)b.s(.07,['#e8504a','#f2c230','#b48ae6','#fff6e8','#f29ab8'][k],x-.28+k*.14,h*.58-.33,d/2+.16,1,.8,1,.5);});
      b.mt=0;b.box(door*.7,.02,.45,'#c8603a',-.1,.13,d/2+.35,0,0);b.mt=1;}
    if(DET){const dx=-.1;/* weathered lower boards, door frame and hinges, step, lamp */
      const band=(x,z,L,al)=>al?b.box(L,.28,.03,'#9a6a3a',x,.14,z,0,0):b.box(.03,.28,L,'#9a6a3a',x,.14,z,0,0);band(0,-d/2-.05,w,1);band(-w/2-.05,0,d,0);band(w/2+.05,0,d,0);
      const lw=(dx-door/2)+w/2,rw=w/2-(dx+door/2);band(-w/2+lw/2,d/2+.05,lw,1);band(w/2-rw/2,d/2+.05,rw,1);
      [-1,1].forEach(s=>{b.box(.1,h*.85,.08,'#8a5a2e',dx+s*(door/2+.05),h*.425,d/2+.06,0,0);[.3,.6].forEach(t=>b.box(.12,.05,.03,'#3a3e44',dx+s*(door/2+.02),h*t,d/2+.1,0,0));});
      b.box(door+.3,.1,.08,'#8a5a2e',dx,h*.85,d/2+.06,0,0);b.mt=6;b.box(door+.5,.12,.55,'#c8c2b6',dx,.06,d/2+.3,0,0);b.mt=1;
      b.box(.06,.06,.3,'#3a3e44',dx,h*.93,d/2+.2,0,0);b.cone(.12,.1,'#3a3e44',dx,h*.9,d/2+.33,0,0,0);b.s(.05,'#ffe8a0',dx,h*.86,d/2+.33,1,1,1,0);
      /* gutters and a downpipe; the back one runs to the water tank (pipeTo [x,z] in shed space) */
      b.mt=7;[-1,1].forEach(s=>b.seg(.045,'#9aa2a8',-(w+.5)/2,h-.04,s*(d/2+.38),(w+.5)/2,h-.04,s*(d/2+.38)));b.seg(.035,'#9aa2a8',w/2+.2,h-.04,d/2+.38,w/2+.2,.1,d/2+.38);
      if(p.pipeTo){const [px,pz,py]=p.pipeTo;b.seg(.035,'#9aa2a8',w/2+.2,h-.04,-d/2-.38,w/2+.2,(py||2.2)+.05,-d/2-.38);b.seg(.035,'#9aa2a8',w/2+.2,(py||2.2)+.05,-d/2-.38,px,(py||2.2),pz);}
      b.mt=1;/* inside: workbench, tools on the back wall, seed sacks, stacked pots */
      b.box(1.6,.07,.5,'#a87444',dx+.2,.85,-d/2+.45,0,0);[-1,1].forEach(s=>b.box(.07,.85,.4,'#8a5a2e',dx+.2+s*.72,.42,-d/2+.45,0,0));
      for(let i=0;i<5;i++){b.box(.04,.7+b.rn()*.3,.03,'#8a5a2e',dx-.4+i*.3,1.55,-d/2+.16,0,0);b.box(.16,.12,.02,'#7a7e84',dx-.4+i*.3,1.2,-d/2+.17,0,0);}
      [[-1.1,.1],[-1.3,.5],[-.9,.6]].forEach(([x,z],i)=>b.s(.24,['#d8c49a','#cdb488','#e0d0a8'][i],x,.22,z,1,.95,.85,0));
      for(let k=0;k<4;k++)b.cyl(.13-k*.005,.16,'#c8603a',dx+.6,.9+k*.07,-d/2+.45,0,0,0);
      /* outside: potting bench with seed trays, a woodpile on the left wall, a creeper, grass at the foot */
      const pbx=dx-door/2-.75;b.box(1.0,.06,.45,'#b0804a',pbx,.8,d/2+.32,0,0);b.box(1.0,.05,.4,'#a87444',pbx,.35,d/2+.32,0,0);[-1,1].forEach(s=>b.box(.06,.8,.06,'#8a5a2e',pbx+s*.45,.4,d/2+.48,0,0));
      for(let i=0;i<3;i++){b.cyl(.09,.13,'#c8603a',pbx-.3+i*.3,.83,d/2+.3,0,0,0);b.s(.09,LEAF[i],pbx-.3+i*.3,.98,d/2+.3,1,.8,1,.5);}b.box(.4,.06,.3,'#3a2a20',pbx+.2,.4,d/2+.32,0,0);
      for(let r=0;r<3;r++)for(let i=0;i<6-r;i++)b.cyl(.09,.6,['#8a5a36','#9a6a42','#7a4a2a'][(i+r)%3],-w/2-.24,.09+r*.16,-.5+(i+r*.5)*.19,Math.PI/2,0,0);
      for(let k=0;k<(Q.n<1?6:11);k++)b.s(.14+b.rn()*.06,LEAF[k%4],-w/2-.06,.4+k*.15,-d/2+.3+Math.sin(k)*.25,.6,1,1,.3);
      for(let k=0;k<(Q.n<1?5:10);k++){const t=b.rn();b.tufts(-w/2+t*w,-d/2-.12,3,.25);b.tufts(w/2+.1,-d/2+t*d,2,.22);}}};
  PR.tank=(b,p)=>{const r=p.r||.95,h=p.h||2.1,c=p.col||'#3f7a66';b.cyl(r,h,c,0,0,0,0,0,0);for(let i=0;i<9;i++)b.cyl(r+.02,.07,'#356a58',0,.15+i*(h-.2)/8,0,0,0,0);
    b.cone(r*1.02,.3,'#356a58',0,h+.15,0,0,0,0);b.cyl(.16,.08,'#2f5a4a',0,h+.28,0,0,0,0);b.cyl(.03,.25,'#9aa3a8',r*.7,.25,r*.7,Math.PI/2,0,0,Math.PI/4);b.box(.08,.08,.08,'#c83a2a',r*.82,.3,r*.82,0,0);
    b.cyl(r+.1,.12,'#bfb8a8',0,0,0,0,0,0);b.cyl(.04,h*.9,'#9aa3a8',-r*.1,h*.08,r+.04,0,0,0);};
  PR.barrow=(b,p)=>{const c=p.col||'#3a8ab0';const T=(w,h,d,x,y,z,rx,rz)=>b.box(w,h,d,c,x,y,z,0,0,rx||0,rz||0);
    T(.7,.04,.5,0,.36,0);T(.9,.3,.04,0,.5,.32,-.4);T(.9,.3,.04,0,.5,-.32,.4);T(.04,.3,.62,.42,.5,0,0,.5);T(.04,.3,.6,-.48,.5,0,0,-.4);b.box(1.0,.04,.72,'#2f74a0',0,.64,0,0,0);
    b.cyl(.2,.08,'#2a2a2a',.62,.2,0,Math.PI/2,0,0);b.cyl(.06,.1,'#c8c8c8',.62,.2,-.05,Math.PI/2,0,0);b.cyl(.025,1.2,'#8a8e94',.62,.2,.2,0,Math.PI/2-.25,0);b.cyl(.025,1.2,'#8a8e94',.62,.2,-.2,0,Math.PI/2-.25,0);
    b.cyl(.02,.3,'#8a8e94',-.3,0,.2,0,0,0);b.cyl(.02,.3,'#8a8e94',-.3,0,-.2,0,0,0);b.cyl(.035,.18,'#3a2a20',-.6,.47,.2,0,Math.PI/2,0);b.cyl(.035,.18,'#3a2a20',-.6,.47,-.2,0,Math.PI/2,0);
    if(p.fill!==false){b.s(.32,'#6a4428',0,.58,0,1.2,.3,.9,0);if(p.fill==='greens'||!p.fill)for(let k=0;k<4;k++)b.s(.09,LEAF[k],(k-1.5)*.15,.68,(k%2-.5)*.15,1,.7,1,.5);}};
  PR.can=(b,p)=>{const c=p.col||'#3aa080';b.cyl(.13,.22,c,0,0,0,0,0,0);b.cyl(.135,.03,'#2a8068',0,.22,0,0,0,0);b.cyl(.02,.34,c,.1,.05,0,0,-1.0,0);b.cyl(.05,.03,'#2a8068',.38,.25,0,0,-1.0,0);
    b.add(new THREE.TorusGeometry(.11,.018,6,12,Math.PI),c,-.02,.24,0,0,0,0,1,1,1,0);b.cyl(.015,.14,c,-.13,.07,0,0,.5,0);};
  PR.pot=(b,p)=>{const s=p.size||1,c=p.col||'#c8603a';b.cyl(.14*s,.2*s,c,0,0,0,0,0,0);b.add(CYL(),'#b85430',0,.21*s,0,0,0,0,.16*s,.05*s,.16*s,0);b.s(.13*s,'#5a3a22',0,.22*s,0,1,.15,1,0);
    if(p.plant!==false){const fl=p.flower||['#e8504a','#f2d040','#b48ae6','#fff6e8','#f29ab8'][(b.rn()*5)|0];b.s(.16*s,LEAF[(b.rn()*4)|0],0,.36*s,0,1,.9,1,.6);for(let k=0;k<5;k++){const a=k*1.25;b.s(.035*s,fl,Math.sin(a)*.1*s,.44*s+(k%2)*.04*s,Math.cos(a)*.1*s,1,.7,1,.7);}}};
  PR.shelf=(b,p)=>{for(let j=0;j<3;j++){b.box(1.2,.05,.34,'#a87444',0,.3+j*.38,-.12*j,0,0);for(let i=0;i<3;i++){const x=(i-1)*.38;b.cyl(.09,.13,'#c8603a',x,.33+j*.38,-.12*j,0,0,0);b.s(.1,LEAF[(i+j)%4],x,.5+j*.38,-.12*j,1,.8,1,.5);}}
    [-.6,.6].forEach(x=>{b.box(.05,1.2,.05,'#8a5a2e',x,.6,-.24,0,0);b.box(.05,.5,.05,'#8a5a2e',x,.25,.05,0,0);});};
  const along=(lines,step,f)=>{for(let i=0;i<lines.length-1;i++){const [x1,z1]=lines[i],[x2,z2]=lines[i+1],L=Math.hypot(x2-x1,z2-z1),n=Math.max(1,Math.round(L/step)),a=Math.atan2(x2-x1,z2-z1);
    for(let k=0;k<=n;k++){if(k===0&&i>0)continue;const t=k/n;f(x1+(x2-x1)*t,z1+(z2-z1)*t,a,k,n,L/n);}}};
  const linesOf=p=>p.lines||[[-(p.len||4)/2,0],[(p.len||4)/2,0]];
  PR.fence=(b,p)=>{const L=linesOf(p),pk=p.style==='picket',c=p.col||(pk?'#f3efe6':'#b0844f');
    along(L,pk?1.4:1.8,(x,z,a,k,n,seg)=>{b.cyl(.065,pk?.8:1.0,p.post||'#8a6238',x,0,z,0,0,0);b.cone(.07,.08,p.post||'#8a6238',x,pk?.84:1.04,z,0,0,0);
      if(k<n){const cx=x+Math.sin(a)*seg/2,cz=z+Math.cos(a)*seg/2;[.38,.72].forEach(y=>b.box(.06,.08,seg,c,cx,y+(b.rn()-.5)*.03,cz,a,0,0,(b.rn()-.5)*.03));
        if(pk){const m=Math.round(seg/.2);for(let q=1;q<m;q++){const t=q/m-.5;b.box(.08,.7,.03,c,cx+Math.sin(a)*seg*t,.36,cz+Math.cos(a)*seg*t,a+Math.PI/2,0);}}}});};
  PR.wall=(b,p)=>{const L=linesOf(p),C=['#b8ae9a','#a89e8a','#c4baa6','#a8987e'];const H=p.h||.7;
    along(L,Q.n<1?.42:.32,(x,z,a)=>{for(let y=0;y<H;y+=.24){const s=.16+b.rn()*.06;b.rock(s,C[(b.rn()*4)|0],x+(b.rn()-.5)*.08,y+s*.7,z+(b.rn()-.5)*.1,1.25,.75,1,a+b.rn());}
      b.rock(.2,'#a8a090',x,H+.08,z,1.3,.5,1.1,a);if(b.rn()<.25)b.s(.12,'#6a9a48',x,H+.1,z,1.2,.5,1,.6);});};
  PR.flowers=(b,p)=>{const L=linesOf(p),C=p.cols||['#9a7ad8','#b48ae6','#f2d040','#fff6e8','#f29ab8','#e8763a'];
    along(L,Q.n<1?1.1:.8,(x,z,a)=>{const ox=(b.rn()-.5)*.2,oz=(b.rn()-.5)*.2;b.s(.36,LEAF[(b.rn()*4)|0],x+ox,.16,z+oz,1.2,.55,1,.6);const c=C[(b.rn()*C.length)|0];
      if(b.rn()<.45){for(let k=0;k<6;k++){const fx=x+ox+(b.rn()-.5)*.6,fz=z+oz+(b.rn()-.5)*.45;b.cyl(.008,.4,'#6a9a48',fx,.15,fz,0,0,1);for(let q=0;q<4;q++)b.s(.03,c,fx,.4+q*.05,fz,1,1.2,1,1);}}
      else for(let k=0;k<8;k++){const fx=x+ox+(b.rn()-.5)*.62,fz=z+oz+(b.rn()-.5)*.48,fy=.3+b.rn()*.18;b.s(.055,c,fx,fy,fz,1,.45,1,1);b.s(.022,'#f2c230',fx,fy+.02,fz,1,.6,1,1);}});};
  PR.scarecrow=(b,p)=>{b.cyl(.05,1.6,'#8a6238',0,0,0,0,0,.1);b.box(1.1,.06,.06,'#8a6238',0,1.15,0,0,.2);b.box(.5,.55,.26,p.col||'#c8403a',0,1.05,0,0,.3);
    for(let k=0;k<4;k++)b.box(.52,.04,.27,'#2a2a5a',0,.82+k*.15,0,0,.3);b.box(.95,.18,.2,p.col||'#c8403a',0,1.2,0,0,.4);b.box(.5,.18,.27,'#3a5a8a',0,.72,0,0,.3);
    [-1,1].forEach(s=>{for(let k=0;k<4;k++)b.blade('#e8c860',s*.52,1.2,0,.18,.02,s*Math.PI/2,1.2+k*.15,.6);for(let k=0;k<3;k++)b.blade('#e8c860',s*.12,.65,0,.16,.02,Math.PI,2.7,.4);});
    b.s(.2,'#e8d2a0',0,1.55,0,1,1.05,1,.5);b.s(.03,'#2a2a2a',-.07,1.58,.18,1,1,.5,.5);b.s(.03,'#2a2a2a',.07,1.58,.18,1,1,.5,.5);b.box(.1,.02,.02,'#8a3a2a',0,1.48,.19,0,.5);
    b.cyl(.36,.03,'#d8b860',0,1.68,0,0,0,.6);b.cone(.18,.28,'#d8b860',0,1.83,0,0,0,.6);b.cyl(.185,.05,'#c8403a',0,1.71,0,0,0,.6);};
  PR.path=(b,p)=>{/* style stones (stepping stones), plank (timber boardwalk across the way) or brick (running bond with a soldier edge) */
    const L=p.pts||linesOf(p),w=p.w||1.1,st=p.style||'stones';
    if(st==='plank'){const C=p.cols||['#b88a52','#a8743f','#c4955c','#9e6c3a'];along(L,.24,(x,z,a)=>{b.box(w,.05,.2,C[(b.rn()*C.length)|0],x,.035,z,a,0,0,(b.rn()-.5)*.02);
        if(b.rn()<.5)b.box(.03,.012,.03,'#5a4a3a',x+Math.cos(a)*w*.38,.062,z-Math.sin(a)*w*.38,a,0);});
      [-1,1].forEach(s=>along(L,.6,(x,z,a,k,n,seg)=>{if(k<n)b.box(.08,.03,seg,'#7a5232',x+Math.cos(a)*s*w*.36+Math.sin(a)*seg/2,.012,z-Math.sin(a)*s*w*.36+Math.cos(a)*seg/2,a,0);}));return;}
    if(st==='brick'){const C=p.cols||['#c98e74','#b8806a','#d49a7c','#bf7462','#c2846a'],bw=.38,n=Math.max(1,Math.floor((w-.24)/bw));let row=0;
      along(L,.2,(x,z,a)=>{const off=(row++%2)*bw/2;b.box(w,.02,.2,'#d8c8b0',x,.012,z,a,0);for(let i=0;i<n+1;i++){let t=-((n)*bw)/2+i*bw+off-bw/4;const lo=Math.max(t-bw/2,-(w-.24)/2),hi=Math.min(t+bw/2,(w-.24)/2);if(hi-lo<.06)continue;t=(lo+hi)/2;
          b.box(hi-lo-.025,.045,.175,C[(b.rn()*C.length)|0],x+Math.cos(a)*t,.04,z-Math.sin(a)*t,a,0);}
        [-1,1].forEach(s=>b.box(.1,.06,.18,'#a8604a',x+Math.cos(a)*s*(w/2-.06),.045,z-Math.sin(a)*s*(w/2-.06),a,0));});return;}
    along(L,Q.n<1?.75:.55,(x,z,a)=>{const n=w>1?2:1;for(let k=0;k<n;k++){const off=(k-(n-1)/2)*w*.45;
    b.add(CYL(),['#c2b8a4','#b0a690','#cfc4ae'][(b.rn()*3)|0],x+Math.cos(a)*off+(b.rn()-.5)*.1,.025,z-Math.sin(a)*off+(b.rn()-.5)*.1,0,b.rn()*3,0,.2+b.rn()*.07,.05,.17+b.rn()*.06,0);}});};
  PR.tufts=(b,p)=>{/* grass clumps along lines (fence foots, wall foots) or scattered in a box [x1,z1,x2,z2] */const n0=Q.n<1?.5:1;
    if(p.box){const [x1,z1,x2,z2]=p.box,n=Math.round((p.n||20)*n0);for(let i=0;i<n;i++)b.tufts(x1+b.rn()*(x2-x1),z1+b.rn()*(z2-z1),4,p.h||.24);return;}
    along(linesOf(p),(p.step||.7)/n0,(x,z,a)=>b.tufts(x+(b.rn()-.5)*.3,z+(b.rn()-.5)*.3,4,p.h||.26));};
  PR.pebbles=(b,p)=>{const [x1,z1,x2,z2]=p.box||[-3,-3,3,3],n=Math.round((p.n||60)*(Q.n<1?.5:1)),C=['#c8bca8','#b8ac98','#d6ccb8','#a89c88','#e0d2b8'];
    for(let i=0;i<n;i++){const x=x1+b.rn()*(x2-x1),z=z1+b.rn()*(z2-z1);if(p.skip&&p.skip(x,z))continue;b.rock(.04+b.rn()*.05,C[(b.rn()*5)|0],x,.01,z,1.3,.45,1,b.rn()*3);}};
  PR.patio=(b,p)=>{const w=p.w||4,d=p.d||3,bw=.42,bd=.2;b.box(w+.1,.04,d+.1,'#a87060',0,.02,0,0,0);for(let j=0;j<Math.floor(d/bd);j++){const off=(j%2)*bw/2;for(let x=-w/2+off;x<w/2-.05;x+=bw){const ww=Math.min(bw,w/2-x)-.03;if(ww<.08)continue;
    b.box(ww,.03,bd-.03,['#c98e74','#b8806a','#d49a7c','#bf8468'][(b.rn()*4)|0],x+ww/2,.05,-d/2+j*bd+bd/2,0,0);}}};
  PR.arch=(b,p)=>{const w=p.w||1.6,h=p.h||2.1,c=p.col||'#f3efe6';[-1,1].forEach(s=>{b.box(.07,h,.07,c,s*w/2,h/2,-.25,0,0);b.box(.07,h,.07,c,s*w/2,h/2,.25,0,0);for(let k=0;k<5;k++)b.box(.04,.04,.5,c,s*w/2,.3+k*h/5.5,0,0,0);});
    [-.25,.25].forEach(z=>b.add(new THREE.TorusGeometry(w/2,.035,5,16,Math.PI),c,0,h,z,0,0,0,1,1,1,0));for(let k=0;k<5;k++)b.box(.04,.04,.56,c,Math.cos(k/4*Math.PI)*w/2,h+Math.sin(k/4*Math.PI)*w/2,0,0,0);
    for(let k=0;k<16;k++){const t=k/15*Math.PI,x=Math.cos(t)*w/2,y=h+Math.sin(t)*w/2;b.s(.14,LEAF[k%4],x,y,(b.rn()-.5)*.4,1,.8,1,.5);if(k%3===0)b.s(.05,p.flower||'#f29ab8',x,y-.08,.22,1,1,1,.5);}
    [-1,1].forEach(s=>{for(let k=0;k<6;k++)b.s(.11,LEAF[k%4],s*w/2+(b.rn()-.5)*.1,.3+k*h/6,(b.rn()-.5)*.3,1,1,.8,.4);});};
  PR.trellis=(b,p)=>{const w=p.w||1.8,h=p.h||1.6,c=p.col||'#8a5a2e';[-w/2,0,w/2].forEach(x=>b.box(.07,h,.07,c,x,h/2,0,0,0));b.box(w+.1,.06,.06,c,0,h,0,0,0);
    for(let k=-4;k<=4;k++){b.box(.03,h*1.3,.03,'#a87444',k*w/9,h*.5,.04,0,0,0,.6);b.box(.03,h*1.3,.03,'#a87444',k*w/9,h*.5,.04,0,0,0,-.6);}};
  PR.crate=(b,p)=>{for(let k=0;k<3;k++){b.box(.7,.1,.04,'#b88a52',0,.08+k*.13,.25,0,0);b.box(.7,.1,.04,'#b88a52',0,.08+k*.13,-.25,0,0);b.box(.04,.1,.5,'#b88a52',.33,.08+k*.13,0,0,0);b.box(.04,.1,.5,'#b88a52',-.33,.08+k*.13,0,0,0);}
    b.box(.66,.03,.48,'#a87444',0,.03,0,0,0);const f=p.fill||'carrot';for(let k=0;k<(Q.n<1?6:10);k++){const x=(b.rn()-.5)*.55,z=(b.rn()-.5)*.38;
      if(f==='carrot'){b.cone(.04,.22,'#f08a2a',x,.38,z,Math.PI/2,b.rn()*3,0);b.blade('#5fa048',x,.38,z,.14,.012,b.rn()*6,.5,.3);}
      else b.s(.06,f==='tomato'?'#e8344a':f==='lemon'?'#f4e04a':f==='apple'?'#e8506a':'#f08a2a',x,.38+(k%3)*.04,z,1,1,1,0);}};
  PR.easel=(b,p)=>{[[-.25,.1,.12],[.25,.1,.12],[0,-.25,-.2]].forEach(([x,z,t])=>b.box(.05,1.45,.05,'#8a5a2e',x,.68,z,0,0,t));b.box(.7,.04,.06,'#8a5a2e',0,.8,.14,0,0);};
  PR.cloud=(b,p)=>{/* a fat cartoon cloud for the sky over a garden view (flat bottom, round tops) */const n=p.puffs||7,W=p.w||10;
    for(let k=0;k<n;k++){const t=k/(n-1)-.5,r=W*(.16+.12*Math.cos(t*Math.PI))*(.85+b.rn()*.3);b.s(r,k%2?'#ffffff':'#f6f8fc',t*W*.8,r*.55,(b.rn()-.5)*W*.12,1,.85,.8,0);}
    for(let k=0;k<3;k++)b.s(W*.13,'#ffffff',(k-1)*W*.22,W*.28,0,1,.9,.8,0);b.s(W*.42,'#e8eef8',0,W*.05,0,1.15,.18,.35,0);};
  E.prop=function(kind,opts){opts=opts||{};const f=PR[kind];if(!f)throw new Error('Garden Engine: no prop '+kind);const b=B(opts.seed!=null?opts.seed:kind.length*17+3);f(b,opts);
    const real=!!opts.real&&kind==='shed';const g=b.mesh(real?null:(Q.inkP&&opts.ink!==false?INKP:null),real);g.name='garden_'+kind;
    if(kind==='easel'&&opts.picture!==false){const c=document.createElement('canvas');c.width=64;c.height=48;const x=c.getContext('2d');x.fillStyle='#9fd4f0';x.fillRect(0,0,64,24);x.fillStyle='#2fa8c8';x.fillRect(0,22,64,12);x.fillStyle='#f4e6c0';x.fillRect(0,32,64,6);x.fillStyle='#5f9a45';x.fillRect(0,38,64,10);x.fillStyle='#fff';x.fillRect(46,8,4,14);x.fillStyle='#c8344a';x.fillRect(45,6,6,3);
      const t=new THREE.CanvasTexture(c);t.encoding=GAMMA?THREE.LinearEncoding:THREE.sRGBEncoding;const m=new THREE.Mesh(new THREE.BoxGeometry(.9,.66,.04),[0,1,2,3,4,5].map(i=>i===4?new THREE.MeshToonMaterial({map:t,gradientMap:grad}):new THREE.MeshToonMaterial({color:LIN('#f8f2e2'),gradientMap:grad})));m.position.set(0,1.15,.14);m.rotation.x=-.14;m.castShadow=true;g.add(m);}
    const bb=new THREE.Box3().setFromBufferAttribute(g.userData.geo.attributes.position);g.userData.box=[bb.min.x,bb.min.z,bb.max.x,bb.max.z];return g;};
  /* ---- the frame tick ---- */
  E.tick=function(dt,opt){opt=opt||{};dt=Math.min(dt||.016,.1);U.uTime.value+=dt;const w=opt.wind!=null?opt.wind:1;U.uWind.value+=(w-U.uWind.value)*Math.min(1,dt*2);
    const t=U.uTime.value;live.forEach(g=>{if(!g.parent){live.delete(g);return;}const S=g.userData.spark;if(!S)return;const top=S.userData.top;
      S.children.forEach(m=>{const u=(t*.55+m.userData.ph)%1;const a=m.userData.a+t*.4;m.position.set(Math.sin(a)*.42,top*.5+u*(top*.6+.25),Math.cos(a)*.3+.1);const k=Math.sin(u*Math.PI);m.scale.set(.03*k,.08*k,.03*k);m.rotation.y=t*2;m.visible=k>.02;});});
    for(let i=anims.length-1;i>=0;i--){const A=anims[i];A.t+=dt;if(A.t>=A.d){anims.splice(i,1);A.f(A.d);A.end&&A.end();}else A.f(A.t);}};
  E.setQuality=function(q){Q=QL[q]||Q;E.quality=q;};E.setDetail=function(on){DET=!!on;E.detail=DET;};E.detail=DET;E.quality=o.quality||'high';E.KINDS=KINDS;E.PROPS=PROPS;E.mat=MAT;E.uniforms=U;
  return E;}
window.GARDEN_ENGINE={create,KINDS,PROPS,register:(k,d)=>{KINDS[k]=Object.assign({n:k,type:'leafy',col:'#8fd06a'},d);}};
})();
