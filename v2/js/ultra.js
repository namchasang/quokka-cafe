/* The picture for a desktop computer. The scene is drawn into a deep buffer first; then come the shade in corners and under things, light that spills
   from bright places, shafts of sun between leaves, still water that mirrors what stands over it, a soft background in conversations, and a film's curve.
   Only on the highest level. If the machine cannot do it, the ordinary picture is drawn. */
(()=>{'use strict';const T3=THREE,Q=window.Q,{R,S,C,U}=Q,LU=LUX.U,gl=R.getContext(),V2=T3.Vector2,V3=T3.Vector3,V4=T3.Vector4,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
let can=R.capabilities.isWebGL2&&!!gl.getExtension('EXT_color_buffer_float');gl.getExtension('OES_texture_float_linear');
/* ---------- one big triangle, many small programs ---------- */
const cam=new T3.OrthographicCamera(-1,1,1,-1,0,1),sc=new T3.Scene(),g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));g.setAttribute('uv',new T3.Float32BufferAttribute([0,0,2,0,0,2],2));const tri=new T3.Mesh(g);tri.frustumCulled=false;sc.add(tri);
const HEAD='varying vec2 vUv;uniform vec2 uPx;\n#define IGN(p) fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))))\nvec3 dec(vec3 c){if(any(isnan(c))||any(isinf(c)))c=vec3(.18);return mix(c/12.92,pow((max(c,0.)+.055)/1.055,vec3(2.4)),step(.04045,c));}\nfloat lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}\n',
 DEP='uniform sampler2D tD;uniform vec2 uP;uniform vec2 uNF;float lin(float d){return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}vec3 vp(vec2 u){float z=lin(texture2D(tD,u).x);return vec3((u*2.-1.)*uP*z,-z);}\n';
const mk=(f,u)=>new T3.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:Object.assign({uPx:{value:new V2()}},u),vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:HEAD+f});
const run=(m,rt)=>{if(rt)m.uniforms.uPx.value.set(1/rt.width,1/rt.height);tri.material=m;R.setRenderTarget(rt);R.render(sc,cam);};
const T=()=>({value:null}),sh={uP:{value:new V2()},uNF:{value:new V2(.1,1000)}};
/* shade: how much of the half sphere over a point is taken up by its neighbours, once near by and once further out */
const mAO=mk(DEP+`uniform float uPS;void main(){float d0=texture2D(tD,vUv).x,z=lin(d0);if(d0>.99999||z>170.){gl_FragColor=vec4(1.,min(z,400.),0.,1.);return;}
 vec3 p=vp(vUv),r=vp(vUv+vec2(uPx.x,0.)),l=vp(vUv-vec2(uPx.x,0.)),t=vp(vUv+vec2(0.,uPx.y)),b=vp(vUv-vec2(0.,uPx.y)),dx=abs(r.z-p.z)<abs(p.z-l.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(p.z-b.z)?t-p:p-b,n=normalize(cross(dx,dy));/* towards the eye, not towards the screen: floors under a level look and ceilings point away from the screen */if(dot(n,p)>0.)n=-n;
 float a0=6.2831853*IGN(gl_FragCoord.xy),R1=.34,R2=1.75,s1=0.,s2=0.,q1=min(R1*uPS/z,60.),q2=min(R2*uPS/z,150.),bi=.006*z+.012;
 for(int i=0;i<8;i++){float k=(float(i)+.6)/8.,a=a0+float(i)*2.399963;vec3 v=vp(vUv+vec2(cos(a),sin(a))*max(k*q1,1.3)*uPx)-p;float vv=dot(v,v),f=max(R1*R1-vv,0.);s1+=f*f*f*max((dot(v,n)-bi*.6)/(vv+.0015),0.);}
 for(int i=0;i<12;i++){float k=(float(i)+.6)/12.,a=a0*1.7+1.1+float(i)*2.399963;vec3 v=vp(vUv+vec2(cos(a),sin(a))*max(k*q2,2.)*uPx)-p;float vv=dot(v,v),f=max(R2*R2-vv,0.);s2+=f*f*f*max((dot(v,n)-bi)/(vv+.02),0.);}
 float A=max(0.,1.-s1*.42/(pow(R1,6.)*8.)*R1*3.)*max(0.,1.-s2*1.05/(pow(R2,6.)*12.)*R2*1.55);A=mix(A,1.,smoothstep(90.,170.,z));gl_FragColor=vec4(A,z,0.,1.);}`,Object.assign({tD:T(),uPS:{value:1}},sh));
const mBl=mk(`uniform sampler2D tA;uniform vec2 uDr;void main(){vec4 c=texture2D(tA,vUv);float s=c.x*.20,w=.20;for(int i=-4;i<5;i++){if(i==0)continue;vec4 q=texture2D(tA,vUv+uDr*float(i)*uPx);float k=(.20-.032*abs(float(i)))*max(0.,1.-abs(q.y-c.y)/(.045*c.y+.06));s+=q.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}`,{tA:T(),uDr:{value:new V2(1,0)}});
/* light that spills over */
const mPre=mk(`uniform sampler2D tC;uniform float uTh;vec3 g(vec2 o){vec3 c=dec(texture2D(tC,vUv+o*uPx*.5).rgb);c=min(c,vec3(9.));float l=max(c.r,max(c.g,c.b)),k=clamp(l-uTh+.35,0.,.7);k=k*k/1.4;return c*max(k,l-uTh)/max(l,1e-4);}void main(){vec3 a=g(vec2(-.5,-.5)),b=g(vec2(.5,-.5)),c=g(vec2(-.5,.5)),d=g(vec2(.5,.5));float wa=1./(1.+lum(a)),wb=1./(1.+lum(b)),wc=1./(1.+lum(c)),wd=1./(1.+lum(d));gl_FragColor=vec4((a*wa+b*wb+c*wc+d*wd)/(wa+wb+wc+wd),1.);}`,{tC:T(),uTh:{value:.92}});
const mDn=mk(`uniform sampler2D tC;uniform vec2 uSp;vec3 t(float x,float y){return texture2D(tC,vUv+vec2(x,y)*uSp).rgb;}void main(){vec3 c=t(0.,0.)*.125+(t(-2.,-2.)+t(2.,-2.)+t(-2.,2.)+t(2.,2.))*.03125+(t(0.,-2.)+t(0.,2.)+t(-2.,0.)+t(2.,0.))*.0625+(t(-1.,-1.)+t(1.,-1.)+t(-1.,1.)+t(1.,1.))*.125;gl_FragColor=vec4(c,1.);}`,{tC:T(),uSp:{value:new V2()}});
const mUp=mk(`uniform sampler2D tC,tB;uniform vec2 uSp;uniform float uK;vec3 t(float x,float y){return texture2D(tC,vUv+vec2(x,y)*uSp).rgb;}void main(){vec3 c=t(0.,0.)*4.+(t(-1.,0.)+t(1.,0.)+t(0.,-1.)+t(0.,1.))*2.+t(-1.,-1.)+t(1.,-1.)+t(-1.,1.)+t(1.,1.);gl_FragColor=vec4(texture2D(tB,vUv).rgb+c/16.*uK,1.);}`,{tC:T(),tB:T(),uSp:{value:new V2()},uK:{value:1}});
/* the sun between leaves: sky that is seen along the way to it */
const mRy=mk(DEP+`uniform vec3 uSn;void main(){vec2 d=(uSn.xy-vUv);float L=length(d*vec2(uPx.y/uPx.x,1.));d*=min(1.,.62/max(L,.001))/26.;vec2 u=vUv+d*IGN(gl_FragCoord.xy);float s=0.,w=1.,sw=0.;for(int i=0;i<26;i++){vec2 q=clamp(u,.001,.999);float z=texture2D(tD,q).x,h=length((uSn.xy-q)*vec2(uPx.y/uPx.x,1.));s+=step(.99995,z)*w*exp(-h*h*5.5);sw+=w;w*=.955;u+=d;}gl_FragColor=vec4(vec3(s/sw*uSn.z),1.);}`,Object.assign({tD:T(),uSn:{value:new V3()}},sh));
/* the background of a portrait */
const mDf=mk(DEP+`uniform sampler2D tC;uniform vec4 uFo;float coc(float z){return clamp((z-uFo.x)/uFo.y,0.,1.)*uFo.z;}void main(){float z=lin(texture2D(tD,vUv).x),c0=coc(z);vec3 c=dec(texture2D(tC,vUv).rgb);float w=1.;if(c0>.4){float a0=6.2831*IGN(gl_FragCoord.xy);for(int i=0;i<30;i++){float r=sqrt((float(i)+.5)/30.)*c0,a=a0+float(i)*2.399963;vec2 q=vUv+vec2(cos(a),sin(a))*r*uPx;float zq=lin(texture2D(tD,q).x),k=smoothstep(r-1.5,r+.5,coc(zq));vec3 s=min(dec(texture2D(tC,q).rgb),vec3(5.));k*=1.+lum(s)*.6;c+=s*k;w+=k;}}gl_FragColor=vec4(c/w,c0);}`,Object.assign({tD:T(),tC:T(),uFo:{value:new V4()}},sh));
/* all of it together, and the curve of a film */
const mEnd=mk(`uniform sampler2D tC,tA,tG,tR,tF;uniform vec4 uOn,uGr;uniform vec3 uRC;uniform vec2 uIn;uniform float uT2;
vec3 cl(vec2 u){return dec(texture2D(tC,u).rgb);}
void main(){vec3 c=cl(vUv);
 {/* edges a little crisper, never past what stands beside them */vec3 a=cl(vUv+vec2(uIn.x,0.)),b=cl(vUv-vec2(uIn.x,0.)),d=cl(vUv+vec2(0.,uIn.y)),e=cl(vUv-vec2(0.,uIn.y));vec3 lo=min(c,min(min(a,b),min(d,e))),hi=max(c,max(max(a,b),max(d,e)));c=clamp(c+(c*4.-a-b-d-e)*uGr.w,lo,hi);}
 float ao=texture2D(tA,vUv).x,l=lum(c);ao=mix(ao,1.,smoothstep(.55,1.4,l)*.75);c*=mix(vec3(1.),mix(vec3(ao),vec3(ao)*vec3(1.05,1.,.98)+vec3(.0,.0,.0),.5),uOn.x);
 if(uOn.w>0.){vec4 f=texture2D(tF,vUv);c=mix(c,f.rgb,smoothstep(.6,2.2,f.a));}
 c+=texture2D(tG,vUv).rgb*uOn.y;c+=uRC*texture2D(tR,vUv).r*uOn.z;
 c*=uGr.x;/* contrast about middle grey, richer colour, a long shoulder */c=pow(max(c,0.)/.18,vec3(uGr.y))*.18;l=lum(c);c=max(mix(vec3(l),c,uGr.z),0.);
 float m=max(c.r,max(c.g,c.b));if(m>.52){float n=.52+.50*(1.-exp(-(m-.52)/.60));c*=n/m;c=mix(c,vec3(n),.16*smoothstep(.75,2.6,m));}
 l=lum(c);c*=mix(vec3(.972,.995,1.035),vec3(1.022,1.004,.972),smoothstep(.02,.55,l));
 vec2 v=vUv-.5;c*=1.-dot(v,v)*.26;c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(IGN(gl_FragCoord.xy+uT2)-.5)/255.;gl_FragColor=vec4(c,1.);}`,{tC:T(),tA:T(),tG:T(),tR:T(),tF:T(),uOn:{value:new V4(1,.09,.3,0)},uGr:{value:new V4(1.03,1.07,1.07,.13)},uRC:{value:new T3.Color(1,1,1)},uIn:{value:new V2()},uT2:{value:0}});
/* ---------- the buffers ---------- */
let B=null;const hf={type:T3.HalfFloatType,format:T3.RGBAFormat,minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,generateMipmaps:false,stencilBuffer:false},plain=(w,h,o)=>{const r=new T3.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),Object.assign({},hf,{depthBuffer:false},o||{}));return r;};
const drop=()=>{if(!B)return;for(const k in B){const q=B[k];if(Array.isArray(q))q.forEach(x=>x.dispose());else if(q&&q.dispose)q.dispose();}if(B.dt)B.dt.dispose();B=null;};
const need=()=>{const s=R.getDrawingBufferSize(new V2()),cap=Q.uxCap||5.4e6,k=Math.min(1,Math.sqrt(cap/(s.x*s.y))),w=Math.round(s.x*k),h=Math.round(s.y*k);if(B&&B.w===w&&B.h===h)return B;drop();const m=new T3.WebGLMultisampleRenderTarget(w,h,Object.assign({},hf,{depthBuffer:true}));m.samples=Math.min(4,R.capabilities.maxSamples||4);m.texture.encoding=T3.sRGBEncoding;m.depthTexture=new T3.DepthTexture(w,h,T3.UnsignedIntType);
 const a=w/2,b=h/2,bl=[],up=[];for(let i=0,x=a,y=b;i<6;i++,x/=2,y/=2){bl.push(plain(x,y));up.push(plain(x,y));}const n8={type:T3.UnsignedByteType};
 B={w,h,m,dt:m.depthTexture,ao:plain(a,b),a2:plain(a,b),bl,up,ry:plain(w/3,h/3,n8),df:plain(a,b),mr:null};return B;};
/* ---------- still water ---------- */
const vc=new T3.PerspectiveCamera(),TM=new T3.Matrix4(),rot=new T3.Matrix4(),pl=new T3.Plane(),q4=new V4(),cp=new V4(),v1=new V3(),v2=new V3(),up=new V3(0,1,0),fr=new T3.Frustum(),pm=new T3.Matrix4();
/* is there water to be seen, and at what height? a few looks through the screen */
const pool=w=>{const L=[];if(w.WL>-90)L.push([w.WL,(x,z)=>w.h(x,z)<w.WL]);const o=C.position,p=C.projectionMatrix.elements;let best=null,bn=0;for(const [wl,f] of L){if(o.y<wl+.15)continue;let n=0;for(let j=0;j<7;j++)for(let i=0;i<9;i++){v1.set((i/8*2-1)*.96/p[0],(j/6*2-1)*.96/p[5],-1).transformDirection(C.matrixWorld);if(v1.y>-.004)continue;const t=(wl-o.y)/v1.y;if(t>420)continue;const x=o.x+v1.x*t,z=o.z+v1.z*t,e=w.W/2;if(Math.abs(x)>e||Math.abs(z)>e||f(x,z))n++;}if(n>bn){bn=n;best=wl;}}
 if(best==null&&w.waters)for(const M of w.waters){if(!M.visible)continue;M.updateWorldMatrix(true,false);v1.setFromMatrixPosition(M.matrixWorld);const wl=v1.y;if(o.y<wl+.15)continue;if(v1.distanceTo(o)>70)continue;v2.copy(v1).sub(o).normalize();C.getWorldDirection(v1);if(v2.dot(v1)<.35)continue;best=wl;break;}
 return best;};
const mirror=(w,wl)=>{const b=B;if(!b.mr){b.mr=new T3.WebGLRenderTarget(b.w>>1,b.h>>1,{minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,format:T3.RGBAFormat,generateMipmaps:false,stencilBuffer:false});b.mr.texture.encoding=T3.sRGBEncoding;}
 const o=C.position;vc.position.set(o.x,2*wl-o.y,o.z);rot.extractRotation(C.matrixWorld);v1.set(0,0,-1).applyMatrix4(rot).add(o);v1.y=2*wl-v1.y;vc.up.set(0,1,0).applyMatrix4(rot);vc.up.y*=-1;vc.up.negate();vc.up.set(0,1,0).applyMatrix4(rot).reflect(up);vc.lookAt(v1);vc.near=C.near;vc.far=C.far;/* the hero is in a layer of her own */vc.layers.mask=C.layers.mask;vc.updateMatrixWorld();vc.matrixWorldInverse.copy(vc.matrixWorld).invert();vc.projectionMatrix.copy(C.projectionMatrix);
 TM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);fr.setFromProjectionMatrix(pm.multiplyMatrices(vc.projectionMatrix,vc.matrixWorldInverse));
 pl.setFromNormalAndCoplanarPoint(up,v2.set(0,wl-.03,0)).applyMatrix4(vc.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=vc.projectionMatrix.elements;q4.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(q4));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1-.0005;e[14]=cp.w;vc.projectionMatrixInverse.copy(vc.projectionMatrix).invert();
 const back=[],hide=m=>{if(m&&m.visible){m.visible=false;back.push([m,true]);}};hide(w.waterM);if(w.waters)w.waters.forEach(hide);hide(Q.grassG);hide(Q.skyM);S.children.forEach(m=>{if(m.isPoints||m.isSprite)hide(m);});
 if(w.culled)for(const [m,far] of w.culled){const u=m.userData,s=u.bs,d=s.center.distanceTo(vc.position)-s.radius,v=(u.wood?!!u.near:true)&&d<Math.min(far,260)&&fr.intersectsSphere(s);if(v!==m.visible){back.push([m,m.visible]);m.visible=v;}}
 const bg=S.background,au=R.autoClear;S.background=null;/* what is drawn into cannot be read at the same time */if(!Q.RF.b0)Q.RF.b0=new T3.DataTexture(new Uint8Array(4),1,1,T3.RGBAFormat),Q.RF.b0.needsUpdate=true;Q.RF.tRf.value=Q.RF.b0;R.setRenderTarget(b.mr);R.setClearColor(0,0);R.clear();Q.mirr=1;R.render(S,vc);Q.mirr=0;S.background=bg;back.forEach(([m,v])=>m.visible=v);
 const F=Q.RF;F.tRf.value=b.mr.texture;F.uRfM.value.copy(TM);F.uRf.value.x=1;};
/* ---------- a picture ---------- */
const sun=new V3(),W4=new V4();let off=0,fk=0;Q.uxOn=()=>can&&Q.ux&&Q.q===0&&!off;
const draw=()=>{const w=Q.w,b=need(),K=LUX.k,kw=K.w,RF=Q.RF;const out=w&&!w.def.indoor;
 if(RF){RF.uRf.value.x=0;if(out&&Q.mirrorOff!==1&&w.id!=='stage'){const wl=pool(w);if(wl!=null)mirror(w,wl);}}
 {/* shadows with soft edges */const q=Q.sun.shadow.camera,wd=2*q.right;LU.lxQ.value.set(1,Math.min(.02,14*.032/wd),(q.far-q.near)*.032/wd);}
 K.w=0;R.setRenderTarget(b.m);R.clear();R.render(S,C);K.w=kw;LU.lxQ.value.x=0;
 const p=C.projectionMatrix.elements;sh.uP.value.set(1/p[0],1/p[5]);sh.uNF.value.set(C.near,C.far);const D=b.m.depthTexture,Tx=b.m.texture,x=b.w>>1,y=b.h>>1;
 mAO.uniforms.tD.value=D;mAO.uniforms.uPS.value=p[5]*y*.5;run(mAO,b.ao);mBl.uniforms.tA.value=b.ao.texture;mBl.uniforms.uDr.value.set(1,0);run(mBl,b.a2);mBl.uniforms.tA.value=b.a2.texture;mBl.uniforms.uDr.value.set(0,1);run(mBl,b.ao);
 mPre.uniforms.tC.value=Tx;mPre.uniforms.uTh.value=out?.98:.80;run(mPre,b.bl[0]);for(let i=1;i<6;i++){mDn.uniforms.tC.value=b.bl[i-1].texture;mDn.uniforms.uSp.value.set(1/b.bl[i-1].width,1/b.bl[i-1].height);run(mDn,b.bl[i]);}let u=b.bl[5];for(let i=4;i>=0;i--){mUp.uniforms.tC.value=u.texture;mUp.uniforms.tB.value=b.bl[i].texture;mUp.uniforms.uSp.value.set(1/u.width,1/u.height);mUp.uniforms.uK.value=.92;run(mUp,b.up[i]);u=b.up[i];}
 /* the sun on the screen */const E=mEnd.uniforms;let ry=0;if(out&&U.uSunD){sun.copy(U.uSunD.value);C.getWorldDirection(v1);const f=v1.dot(sun);if(f>.05){W4.set(C.position.x+sun.x*500,C.position.y+sun.y*500,C.position.z+sun.z*500,1).applyMatrix4(C.matrixWorldInverse).applyMatrix4(C.projectionMatrix);const sx=W4.x/W4.w*.5+.5,sy=W4.y/W4.w*.5+.5,o=Math.max(Math.abs(sx-.5),Math.abs(sy-.5));ry=clamp((1.15-o)/.6,0,1)*clamp((f-.05)/.3,0,1)*(w.id==='fern'?.55:1);if(ry>.01){mRy.uniforms.tD.value=D;mRy.uniforms.uSn.value.set(sx,sy,1);run(mRy,b.ry);}}}
 E.uRC.value.copy(U.uGlow?U.uGlow.value:sun0).lerp(white,.35);
 /* people who talk stand clear of what lies behind them */let k=0,fo=6;if((Q.mode==='talk'||Q.portraitOn)&&Q.cam&&Q.cam.look){fo=C.position.distanceTo(Q.cam.look);k=fo<9?1:0;}fk+=(k-fk)*.12;if(!k&&fk<.02)fk=0;if(Q.uxFocus)fk=Q.uxFocus;if(fk>.02){mDf.uniforms.tD.value=D;mDf.uniforms.tC.value=Tx;mDf.uniforms.uFo.value.set(fo+1.0,Math.max(2,fo*2.2),y*.016*fk,0);run(mDf,b.df);}
 E.tC.value=Tx;E.tA.value=b.ao.texture;E.tG.value=u.texture;E.tR.value=b.ry.texture;E.tF.value=b.df.texture;E.uOn.value.set(Q.aoK==null?1:Q.aoK,(w&&w.def.indoor?.13:.085),ry*.42,fk>.02?1:0);E.uIn.value.set(1/b.w,1/b.h);E.uT2.value=(E.uT2.value+5.588)%64;run(mEnd,null);};
const white=new T3.Color(1,1,1),sun0=new T3.Color(1,.9,.7);
Q.show=()=>{if(!Q.uxOn()){if(B&&!Q.ux)drop();if(Q.RF)Q.RF.uRf.value.x=0;R.setRenderTarget(null);R.render(S,C);return;}try{draw();}catch(e){console.error(e);off=1;R.setRenderTarget(null);LUX.k.w=1;R.render(S,C);}};
Q.uxDrop=drop;
})();
