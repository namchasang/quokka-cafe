/* The great bosses of the raids: sculpted, lit and moved like living things. Every one has a file of shapes and four pictures
   (site/mon/big), fetched only on the way into its arena. A boss brings its bones and its way of moving; the rest is shared. */
(()=>{'use strict';
const T3=THREE,{V,lin,clamp,mix,sst,PI,U,P,cam,G}=Q,TAU=PI*2,BIG=Q.BIG={},TX={},GE={},angD=(a,b)=>{let d=(a-b)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d;};
/* ---------- fetching ---------- */
const tl=new T3.TextureLoader();
Q.bigLoad=(id,go)=>{if(!BIG[id])return go();let n=1,bad=0;const ok=()=>{if(--n===0)go();},base='mon/big/'+id;if(!(window.BIGP||{})[id]){n++;const s=document.createElement('script');s.src=base+'.js';s.onload=ok;s.onerror=()=>{bad=1;ok();};document.head.appendChild(s);}
 if(!TX[id]){const t=TX[id]={};for(const [k,x] of[['c','.webp'],['n','.jpg'],['o','.webp'],['e','.webp']]){n++;t[k]=tl.load(base+'_'+k+x,ok,undefined,ok);const q=t[k];q.flipY=false;q.anisotropy=4;if(k==='c'||k==='e')q.encoding=T3.sRGBEncoding;q.__keep=1;}}ok();};
Q.bigReady=id=>!!(BIG[id]&&window.BIGP&&BIGP[id]&&TX[id]);
/* ---------- the pieces, put on their bones ---------- */
function piecesOf(id){if(GE[id])return GE[id];const J=BIGP[id],bin=Uint8Array.from(atob(J.b),c=>c.charCodeAt(0)),B=bin.buffer,al=x=>(x+3)&~3,L={};for(const q of J.p){let o=q.o;const n=q.v,a=new Uint16Array(B,o,n*3);o=al(o+n*6);const nn=new Int8Array(B,o,n*3);o+=al(n*3);const uv=new Uint16Array(B,o,n*2);o=al(o+n*4);const ix=new Uint16Array(B,o,q.t*3),p=new Float32Array(n*3);for(let i=0;i<n*3;i++)p[i]=q.mn[i%3]+a[i]/65535*(q.mx[i%3]-q.mn[i%3]);L[q.n]={p,nn,uv,ix,n,t:q.t,sk:q.w||null};}J.b='';return GE[id]=L;}
/* parts: [name, bone, mirrored] : points stay in the space of their bone, so the rest pose needs no matrices */
function weld(id,parts){const L=piecesOf(id);let nv=0,ni=0;for(const q of parts){nv+=L[q[0]].n;ni+=L[q[0]].t*3;}const p=new Float32Array(nv*3),n=new Int8Array(nv*4),uv=new Uint16Array(nv*2),si=new Uint8Array(nv*4),sw=new Uint8Array(nv*4),ix=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let a=0,b=0;
 for(const [k,bn,m] of parts){const q=L[k],s=m?-1:1;for(let i=0;i<q.n;i++){const j=a+i;p[j*3]=q.p[i*3]*s;p[j*3+1]=q.p[i*3+1];p[j*3+2]=q.p[i*3+2];n[j*4]=q.nn[i*3]*s;n[j*4+1]=q.nn[i*3+1];n[j*4+2]=q.nn[i*3+2];uv[j*2]=q.uv[i*2];uv[j*2+1]=q.uv[i*2+1];si[j*4]=bn;sw[j*4]=255;}for(let i=0;i<q.t;i++){const x=q.ix[i*3],y=q.ix[i*3+1],z=q.ix[i*3+2];ix[b++]=a+x;ix[b++]=a+(m?z:y);ix[b++]=a+(m?y:z);}a+=q.n;}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('normal',new T3.BufferAttribute(n,4,true));g.setAttribute('uv',new T3.BufferAttribute(uv,2,true));g.setAttribute('skinIndex',new T3.BufferAttribute(si,4));g.setAttribute('skinWeight',new T3.BufferAttribute(sw,4,true));g.setIndex(new T3.BufferAttribute(ix,1));return g;}
/* ---------- the skin: the page's sun and sky, a reflected world, a rim of light, hits, the guard, and turning to dust ---------- */
function skin(id,o){const t=TX[id],J=BIGP[id],u={uSky:{value:lin(o.sky)},uGnd:{value:lin(o.gnd)},uRC:{value:lin(o.rim)},uRD:{value:V(...(o.rd||[.5,.35,-.8])).normalize()},uRK:{value:o.rk==null?1:o.rk},uSK:{value:lin(o.key||'#fff')},uSD:U.uSunD,uEK:{value:o.ek==null?1:o.ek},uIr:{value:lin(o.ir||'#000')},uFl:{value:0},uGd:{value:0},uDs:{value:0},uDC:{value:lin(o.dust||'#fff')},uWB:{value:V(...(o.wb||[1,1,1]))},uBT:U.uT,uHv:{value:new T3.Vector4(0,0,-9,0)}};
 const mk=dis=>{const m=new T3.MeshStandardMaterial({map:t.c,normalMap:t.n,roughnessMap:t.o,metalnessMap:t.o,emissiveMap:t.e,emissive:new T3.Color(1,1,1),emissiveIntensity:J.ex,roughness:1,metalness:1,skinning:true});if(o.nk)m.normalScale.set(o.nk,o.nk);if(dis)m.defines.DIS=1;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRest=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vRest;uniform vec3 uSky,uGnd,uRC,uRD,uSK,uSD,uIr,uDC,uWB;uniform vec4 uHv;uniform float uRK,uEK,uFl,uGd,uDs,uBT;
float by2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
float bh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bn3(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(bh(p),bh(p+vec3(1,0,0)),f.x),mix(bh(p+vec3(0,1,0)),bh(p+vec3(1,1,0)),f.x),f.y),mix(mix(bh(p+vec3(0,0,1)),bh(p+vec3(1,0,1)),f.x),mix(bh(p+vec3(0,1,1)),bh(p+vec3(1,1,1)),f.x),f.y),f.z);}`)
  /* what stands between the eye and the player is thinned to a fine grid round her, so that she and the rings on the floor stay in sight */.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
if(uHv.w>.01){vec3 fv=-vViewPosition;if(fv.z>uHv.z+.10){vec2 q=fv.xy*(uHv.z/fv.z)-uHv.xy;q.y*=.74;if(uHv.w*(1.-smoothstep(.70,1.55,length(q)))>by2(.5*gl_FragCoord.xy)*.25+by2(gl_FragCoord.xy))discard;}}`)
  .replace('#include <aomap_fragment>',`{float ao=texture2D(roughnessMap,vUv).r;reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(1.,ao,.4);reflectedLight.indirectDiffuse*=uWB;reflectedLight.directDiffuse*=uWB;reflectedLight.directSpecular*=uWB;
vec3 bV=normalize(vViewPosition),wR=inverseTransformDirection(reflect(-bV,normal),viewMatrix),wN=inverseTransformDirection(normal,viewMatrix);float nv=saturate(dot(normal,bV)),ro=material.specularRoughness,fr=pow(1.-nv,5.)*(1.-ro*.7),sh=mix(140.,3.,sqrt(ro));
vec3 en=mix(uGnd,uSky,smoothstep(-.45,.6,wR.y));en+=uSK*pow(saturate(dot(wR,uSD)),sh)*1.5*(1.-ro*.6)+uRC*pow(saturate(dot(wR,uRD)),sh*.5)*2.2*(1.-ro*.6);
vec3 f0=material.specularColor*(1.+uIr*(.5+.5*cos(6.28*(nv*1.15+vec3(0.,.33,.67)))));reflectedLight.indirectSpecular+=en*(f0+(1.-f0)*fr)*ao*uEK;
float rm=pow(1.-nv,2.6);totalEmissiveRadiance+=uRC*rm*uRK*ao*(.35+.65*smoothstep(-.4,.7,wN.y));
totalEmissiveRadiance+=vec3(1.,.93,.98)*uFl*(.012+.42*rm);
if(uGd>.01){float hx=abs(sin(vRest.x*9.+uBT*.8)*sin(vRest.y*9.)*sin(vRest.z*9.-uBT));totalEmissiveRadiance+=vec3(.30,.72,1.)*uGd*(pow(rm,1.35)*.85+.16*smoothstep(.055,.0,hx)*(.4+.6*sin(vRest.y*2.6-uBT*3.)));}
#ifdef DIS
float dn=bn3(vRest*3.1)*.62+bn3(vRest*9.7)*.38,de=dn-uDs*1.12+.06;if(de<0.)discard;totalEmissiveRadiance+=uDC*smoothstep(.055,.0,de)*1.7*step(.001,uDs);
#endif
}`);};m.customProgramCacheKey=()=>'big'+(dis?1:0);return m;};
 const a=mk(0),b=mk(1);a.__keep=b.__keep=0;return{a,b,u,ex:J.ex};}
/* ---------- weight: everything heavy hangs on a spring ---------- */
const spr=(o,x,w,z,dt)=>{const n=dt>.03?Math.ceil(dt/.03):1,h=dt/n;for(let i=0;i<n;i++){o.v+=(w*w*(x-o.p)-2*z*w*o.v)*h;o.p+=o.v*h;}return o.p;},S0=p=>({p:p||0,v:0});
const X=V(),Y=V(),Z=V(),M4=new T3.Matrix4(),UP=V(0,1,0),v1=V(),v2=V(),v3=V(),v4=V(),v5=V(),v6=V(),qa=new T3.Quaternion(),qb=new T3.Quaternion(),E=new T3.Euler();
/* a bone along y, its back turned to 'up' */const along=(q,y,up)=>{X.crossVectors(y,up).normalize();Z.crossVectors(X,y);M4.makeBasis(X,y,Z);return q.setFromRotationMatrix(M4);};
/* one boss of its own kind. rig(B) puts the parts on bones and gives back move(dt,s) */
Q.big=(id,o)=>{const D=BIG[id];if(!D||!Q.bigReady(id))return null;const root=new T3.Group(),body=new T3.Group(),rig=new T3.Group(),extra=new T3.Group(),bones=[],parts=[];o=o||{};const K=o.k||1;body.scale.setScalar((D.size||1)*K);root.add(body);
 const H={id,root,body,rig,extra,bones,parts,T:Math.random()*9,act:null,bone(n){const b=new T3.Bone();b.name=n||'';rig.add(b);bones.push(b);return bones.length-1;},put(n,b,m){parts.push([n,b,m?1:0]);},
  /* a soft light that does not need a lamp */glow(b,x,y,z,s,c,a){const q=new T3.Sprite(new T3.SpriteMaterial({map:Q.K.dotT,color:lin(c),transparent:true,opacity:a,depthWrite:false,blending:T3.AdditiveBlending,fog:false}));q.position.set(x,y,z);q.scale.setScalar(s);q.__a=a;q.__s=s;(b==null?extra:bones[b]).add(q);(H.glows=H.glows||[]).push(q);return q;},spr,S0,along};
 const move=D.rig(H);rig.updateMatrixWorld(true);const g=weld(id,parts),mt=skin(id,D.skin),sk=new T3.Skeleton(bones,bones.map(()=>new T3.Matrix4())),me=new T3.SkinnedMesh(g,mt.a);me.bind(sk,new T3.Matrix4());me.castShadow=true;me.receiveShadow=false;me.frustumCulled=false;{const hv=mt.u.uHv.value;let k=0,tl=0;me.onBeforeRender=(r,s,c)=>{const n=performance.now(),d=Math.min(.1,(n-tl)/1000);tl=n;k=clamp(k+(Q.mode==='play'&&!cam.fix&&!H.dead&&!H.film?d*4:-d*8),0,1);v6.set(P.x,P.y+(Q.lead&&Q.lead.id==='kip'?.6:.95),P.z).applyMatrix4(c.matrixWorldInverse);hv.set(v6.x,v6.y,v6.z,k*.86);};}body.add(rig,me,extra);H.mesh=me;H.mt=mt;
 /* both skins are ready before the fight, so that the last moment does not stutter */H.warm=()=>{me.material=mt.b;Q.R.compile(Q.S,Q.C);me.material=mt.a;};
 let fl=0,gd=0,gl=1,dead=0;
 return Object.assign(H,{mat:mt.a,big:1,D:{h:D.h*K},r:D.r*K,top:D.top*K,k:K,clipNames:[],play(){},cue(k,hits,dur){H.act={k,hits:hits&&hits.length?hits.slice().sort((a,b)=>a-b):[1],dur:dur||2,t:0,n:0};},
  update(dt,s){dt=Math.min(dt,.1);H.T+=dt;const m=s.m||{};if(H.act){H.act.t+=dt;if(H.act.t>H.act.dur+.6)H.act=null;}
   fl=s.flash>.6?Math.min(1,fl+dt*14):Math.max(0,fl-dt*7);const gq=m.st!=='dead'&&(m.gd>0||m.ug||m.shield>0)?1:0;gd+=(gq-gd)*Math.min(1,dt*5);mt.u.uFl.value=fl*.5;mt.u.uGd.value=gd;
   H.dead=s.dead||0;H.stun=m.stun>0;H.on=!Q.w||!Q.w.raid||Q.w.raidOn;H.m=m;const q=move(dt,s)||{},tg=q.glow==null?1:q.glow;gl+=(tg-gl)*Math.min(1,dt*6);const pu=gl*(1+.10*Math.sin(H.T*2.3)+.05*Math.sin(H.T*7.1));mt.a.emissiveIntensity=mt.b.emissiveIntensity=mt.ex*pu;if(H.glows)for(const z of H.glows){z.material.opacity=z.__a*Math.min(1.6,pu)*(H.dead?Math.max(0,1-H.dead*1.2):1);z.scale.setScalar(z.__s*(.92+.10*pu));}
   if(H.dead&&!dead){dead=1;me.material=mt.b;}if(dead){const k=clamp((H.dead-(D.fall||1.0))/1.5,0,1);mt.u.uDs.value=k;me.castShadow=k<.5;if(k>0&&k<1&&Q.fx)for(let i=0;i<3;i++){const a=Math.random()*TAU,d=Math.random()*3.2;Q.fx(root.position.x+Math.sin(a)*d,root.position.y+Math.random()*2.6,root.position.z+Math.cos(a)*d,(Math.random()-.5)*.8,1.2+Math.random()*2.2,(Math.random()-.5)*.8,{k:Math.random()<.5?'star':'glow',s:.10+Math.random()*.12,l:1.3,g:.6,c:D.skin.dust});}if(k>=1)root.visible=false;}},
  dispose(){g.dispose();mt.a.dispose();mt.b.dispose();sk.dispose();if(H.glows)H.glows.forEach(q=>q.material.dispose());for(const k in TX[id])TX[id][k].dispose();}});};
/* ---------- shared words for the moves ---------- */
/* one blow: 0..1 while it gathers, 0..1 while it falls, seconds since it landed */
const blow=(t,h,gather,fall)=>{const a=clamp((t-(h-fall-gather))/gather,0,1),b=clamp((t-(h-fall))/fall,0,1);return[a*a*(3-2*a),b*b,t-h];};Q.bigBlow=blow;
const dust=(x,z,n,s,c)=>{if(!Q.fx||!Q.w)return;const y=Q.w.h(x,z);for(let i=0;i<n;i++){const a=Math.random()*TAU,v=(1+Math.random()*2.4)*s;Q.fx(x+Math.sin(a)*.3*s,y+.12,z+Math.cos(a)*.3*s,Math.sin(a)*v,.6+Math.random()*1.5*s,Math.cos(a)*v,{k:'mist',s:.5*s+Math.random()*.5*s,l:.75,g:.5,c:c||'#cfc6dc',a:.42,grow:1.1});}};Q.bigDust=dust;
/* a foot on the ground stays there until it has to step. L: list of legs {hx,hz home, g group, y lift, r reach} in the body's own space */
Q.bigFeet=(H,L,o)=>{const f=new Map();return{L,at(i){return L[i].w;},step(dt,s,k){k=k||{};const r=H.root,sz=H.body.scale.x,c=Math.cos(r.rotation.y),n=Math.sin(r.rotation.y),vx=H.px==null?0:(r.position.x-H.px)/Math.max(dt,.004),vz=H.pz==null?0:(r.position.z-H.pz)/Math.max(dt,.004);H.px=r.position.x;H.pz=r.position.z;const sp=Math.min(9,Math.hypot(vx,vz)),fast=sp>6?1.6:1;H.sp=(H.sp||0)+(sp-(H.sp||0))*Math.min(1,dt*8);const busy=[0,0,0,0];for(const l of L)if(l.t<1)busy[l.g]++;let up=0;
  for(const l of L){const hx=(l.hx*(k.wide||1))*sz,hz=(l.hz*(k.wide||1)+(k.dz||0))*sz,wx=r.position.x+hx*c+hz*n,wz=r.position.z-hx*n+hz*c,ld=o.lead*(sp>.2?1:0),tx=wx+vx*ld,tz=wz+vz*ld,gy=Q.w?Q.w.h(tx,tz):0;if(!l.w){l.w=V(wx,Q.w?Q.w.h(wx,wz):0,wz);l.a=l.w.clone();l.b=l.w.clone();l.t=1;}
   if(Math.hypot(l.w.x-wx,l.w.z-wz)>12){l.w.set(wx,gy,wz);l.t=1;}
   if(l.t>=1){l.e=Math.hypot(l.w.x-wx,l.w.z-wz);const th=(k.hold?99:o.th*(1+(l.j||0)))*sz;if(l.e>th&&!busy[(l.g+1)%2]&&(!l.pair||l.pair.t>=1)){l.t=0;l.a.copy(l.w);l.du=o.du/fast*(.9+Math.random()*.2);busy[l.g]++;}}
   if(l.t<1){l.t=Math.min(1,l.t+dt/l.du);const u=l.t*l.t*(3-2*l.t);l.b.set(tx,gy,tz);l.w.lerpVectors(l.a,l.b,u);l.w.y=mix(l.a.y,l.b.y,u)+Math.sin(l.t*PI)*(l.y||o.y)*sz;up++;if(l.t>=1&&H.on!==false&&!l.mute){dust(l.w.x,l.w.z,2,o.dust||.5,o.dc);if(o.land)o.land(l);}}
   /* back into the space of the body */const dx=l.w.x-r.position.x,dz=l.w.z-r.position.z;(l.p||(l.p=V())).set((dx*c-dz*n)/sz,(l.w.y-r.position.y)/sz,(dx*n+dz*c)/sz);}
  return up;}};};
})();
