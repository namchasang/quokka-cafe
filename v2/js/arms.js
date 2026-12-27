/* Raid weapons, their elements and the forge they are made with: from the game repository (game-src/brewmaster/raid-*.js), plus item-smith.js. Built by arms/bundle.py. */
window.ARMS=(()=>{const MOD={};
MOD['raid-forge']=(()=>{// Raid weapon forge (Paul, 23 Dec 2026: 'ทำให้รูปทรง สีสัน วัสดุอาวุธ และ elemental vfx สวยสมจริง').
// Sculpts the raid weapons in code (no files) with real materials: polished and hammered metal, wood, leather, basalt with
// magma, crystal, nacre, enamel, feathers, coral. One shader draws them all: its own small studio of lights for reflections,
// fine relief worked out per pixel, ambient occlusion baked into the vertices when a piece is built.
// The models themselves are in raid-smith.js; raid-arms.js puts them in Kip's paws.
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
/* material: colour, kind, metal 0..1, roughness 0..1, glow. Kinds are the branches of the shader below. */
const M=(c,k,m,r,g=0)=>({c,k,m,r,g});
const KIND={metal:0,hammered:1,wood:2,leather:3,rock:4,crystal:5,nacre:6,enamel:7,feather:8,glow:9,coral:10};
const rng=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};

const MAT_VERT=`attribute vec3 aC;attribute vec4 aM,aL;varying vec3 vC,vN,vP,vL;varying vec4 vM;varying float vA;
void main(){vC=aC;vM=aM;vL=aL.xyz;vA=aL.w;mat4 im=mat4(1.);
#ifdef USE_INSTANCING
im=instanceMatrix;
#endif
vec4 mv=modelViewMatrix*im*vec4(position,1.);vP=mv.xyz;vN=normalMatrix*(mat3(im)*normal);gl_Position=projectionMatrix*mv;}`;
/* solid noise from a random picture, one look-up a call (cheap on phones) */
const NOISE=`uniform sampler2D RT,CT;float h3(vec3 p){p=fract(p*.3183099+vec3(.11,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 u=i.xy+vec2(37.,17.)*i.z+f.xy,c=texture2D(RT,(u+.5)*.00390625,-9.).yx;return mix(c.x,c.y,f.z);}
float fbm(vec3 p){return n3(p)*.55+n3(p*2.03+7.)*.28+n3(p*4.1+3.)*.17;}`;
const MAT_FRAG=`precision highp float;varying vec3 vC,vN,vP,vL;varying vec4 vM;varying float vA;
uniform float uT,uDay,uFade;uniform vec3 uA,uB,uTint;
${NOISE}
/* nearest and second nearest cell point, from a picture laid slantwise through the piece */
vec2 vor(vec3 x){vec4 a=texture2D(CT,(x.xy+x.z*vec2(.71,.53))*.125);return vec2(a.r,a.r+a.g);}
/* the studio, fixed to the camera so a blade always has something bright to mirror: sky, floor, a dark band, a window, a cool light behind, a strip */
float win(vec3 d,vec3 k,vec2 s,float r){float z=dot(d,k);if(z<=0.)return 0.;vec3 x=normalize(cross(vec3(0,1,0),k)),y=cross(k,x);vec2 p=abs(vec2(dot(d,x),dot(d,y))/z);float e=.05+r*1.5;return smoothstep(s.x+e,s.x-e*.6,p.x)*smoothstep(s.y+e,s.y-e*.6,p.y)/(1.+r*r*5.);}
vec3 studio(vec3 d,float r){float w=.03+.75*r;vec3 c=mix(vec3(.045,.04,.055),vec3(.30,.32,.37),smoothstep(-w-.06,w+.02,d.y));
 c=mix(c,vec3(.42,.56,.86),smoothstep(.05,1.,d.y)*.7);c*=1.-.6*exp(-pow((d.y+.1)/(.1+w),2.))*(1.-r);
 c+=vec3(1.,.95,.87)*4.6*win(d,normalize(vec3(-.42,.72,.55)),vec2(.42,.34),r);
 c+=vec3(.62,.8,1.)*2.6*win(d,normalize(vec3(.88,.3,-.36)),vec2(.3,.8),r);
 c+=vec3(1.,.86,.7)*1.5*win(d,normalize(vec3(.5,-.12,.86)),vec2(.07,1.2),r);
 return c;}
vec3 diffuse(vec3 n){vec3 k=normalize(vec3(-.42,.72,.55));return mix(vec3(.13,.115,.13),vec3(.44,.5,.62),n.y*.5+.5)+vec3(1.,.93,.82)*1.35*pow(max(dot(n,k)*.75+.25,0.),1.4);}
vec3 heat(float t){return vec3(1.,.16,.02)*smoothstep(0.,.35,t)*1.4+vec3(.9,.55,.06)*smoothstep(.3,.75,t)*1.5+vec3(.6,.7,.5)*smoothstep(.7,1.,t)*1.2;}
void main(){
 vec3 V=normalize(-vP),N=normalize(vN);if(!gl_FrontFacing)N=-N;
 float k=floor(vM.x+.5),metal=vM.y,rough=vM.z,glow=vM.w,h=0.,ao=vA,px=length(fwidth(vL));
 vec3 alb=pow(vC,vec3(2.2)),emi=vec3(0.),p=vL;float coat=0.,wrap=0.;
 float cav=smoothstep(.35,.95,ao),fine=clamp(1.5-px*220.,0.,1.),mid=clamp(1.6-px*60.,0.,1.);
 if(k<.5){ /* polished metal: brushed grain, hair scratches, tarnish that stays in the corners */
  float g=n3(vec3(p.x*160.,p.y*9.,p.z*160.)),s=n3(p*vec3(30.,260.,30.)+4.);h=(g*.00035+smoothstep(.86,1.,s)*.0004)*fine;
  float t=fbm(p*9.);rough+=.10*(g-.5)*fine+.10*(t-.4);alb*=mix(vec3(.34,.27,.24),vec3(1.),cav)*(.86+.24*t);
 }else if(k<1.5){ /* hammered metal */
  vec2 v=vor(p*26.);h=-smoothstep(.75,0.,v.x)*.0045*mid;float t=fbm(p*12.);rough+=.12*(t-.4);alb*=mix(vec3(.3,.25,.24),vec3(1.),cav)*(.82+.3*t);
 }else if(k<2.5){ /* wood: long fibres, dark checks, sap that glows in the checks when the weapon is alive */
  vec3 q=p*vec3(46.,5.,46.);q.xz+=2.2*n3(p*vec3(9.,3.,9.));float g=fbm(q),c=abs(n3(p*vec3(20.,3.2,20.)+vec3(0.,g*.6,0.))-.5);
  float crack=smoothstep(.045,.0,c);h=(g*.004-crack*.006)*mid;alb*=mix(vec3(.42,.36,.33),vec3(1.32,1.24,1.1),g)*(1.-.65*crack);rough+=.1*g;
  float run=.55+.45*sin(p.y*16.-uT*3.2+n3(p*7.)*5.);emi+=(uA*1.25+uB*.35*run)*smoothstep(.017,.0,c)*smoothstep(.42,.6,n3(p*8.+11.))*glow*(.25+1.3*run*run);crack*=smoothstep(.3,.6,n3(p*8.+11.));
 }else if(k<3.5){ /* leather cord wound round a grip */
  float s=fract(p.y*30.+atan(p.z,p.x)/6.2832),e=abs(s-.5)*2.;h=sqrt(max(0.,1.-e*e))*.006*mid;alb*=.62+.55*sqrt(max(0.,1.-e*e));alb*=.85+.3*n3(p*180.);h+=n3(p*150.)*.0006*fine;ao*=1.-.5*smoothstep(.75,1.,e);
 }else if(k<4.5){ /* basalt with magma in the cracks */
  vec3 q=p*8.5+1.6*vec3(n3(p*7.),n3(p*7.+9.),n3(p*7.+17.));vec2 v=vor(q);float c=v.y-v.x,g=fbm(p*38.);
  h=(smoothstep(0.,.22,c)*.010+g*.006)*mid;alb*=.55+.95*g;rough+=.15*(g-.5);
  float live=.72+.28*sin(uT*1.7+p.y*9.+n3(p*5.+uT*.25)*6.),w=.018+.045*n3(p*4.+3.);
  emi+=(heat(clamp(smoothstep(w*2.1,0.,c)*live,0.,1.))*.72+vec3(.9,.12,.015)*exp(-c*13.)*.20*live)*glow;
 }else if(k<5.5){ /* crystal: what is behind shows through the facets, cracks and mist hang inside */
  vec3 R=refract(-V,N,.68);vec3 q=p*13.+R*1.25;float m=fbm(q);vec2 cv=vor(p*6.+R*.75+3.);float c=cv.y-cv.x,nv=max(dot(N,V),0.),f=pow(1.-nv,3.);
  float tl=dot(studio(R,.18),vec3(.33)),back=abs(sin(dot(R,vec3(6.3,8.1,4.7))+p.y*17.+p.x*23.));vec3 pale=mix(alb,vec3(1.),.55);
  vec3 body=mix(alb*alb*.30,alb,smoothstep(.05,.9,tl*.7+back*.38))*(.24+.62*min(tl,1.5)+.30*back);
  body+=alb*glow*(.16+.85*m*m*(.8+.25*sin(uT*2.+p.y*8.)))+pale*smoothstep(.04,.0,c)*smoothstep(.5,.66,n3(p*9.+R))*.30+pale*f*.42;
  body+=pale*smoothstep(.56,.84,fbm(p*20.+R*2.2+5.))*.34;vec3 sg=p*85.,si=floor(sg);float sp=smoothstep(.2,.0,length(fract(sg)-.5))*step(.984,h3(si))*(.5+.5*sin(uT*3.+h3(si+5.)*40.));emi+=body*.86+vec3(1.)*sp*.8*mid;alb=vec3(0.);metal=0.;h=0.;coat=.35;
 }else if(k<6.5){ /* nacre: thin films of colour that slide as it turns, growth lines */
  float g=sin(p.y*150.+fbm(p*13.)*13.),t=dot(N,V)*1.7+fbm(p*6.)*1.5+p.y*1.2;vec3 ir=.5+.5*cos(6.2832*(t+vec3(0.,.33,.67)));h=g*.0004*fine;
  alb*=mix(vec3(1.),.5+ir,.24);alb*=.84+.16*smoothstep(-.6,.6,g);coat=.55;emi+=ir*alb*.03;metal=max(metal,.12);wrap=.35;
 }else if(k<7.5){ /* glass enamel over an engraved ground */
  float a=atan(p.z,p.x),r=length(p.xz);float e=sin(a*36.+r*110.)*sin(a*36.-r*110.);e=mix(.5,e*.5+.5,mid);
  vec3 HN=normalize(N+.22*(e-.5)*vec3(1.,1.,0.));float lay=pow(max(dot(reflect(-V,HN),normalize(vec3(-.3,.75,.6))),0.),5.);
  alb*=.62+.75*e;emi+=pow(vC,vec3(1.6))*lay*(.35+1.1*e);coat=1.;rough=.55;h=n3(p*18.)*.0009;
 }else if(k<8.5){ /* metal feather: barbs each side of a raised shaft */
  float s=p.y*64.-abs(p.x)*74.,b=abs(fract(s)-.5)*2.,sh=smoothstep(.0045,.0015,abs(p.x));h=(b*.0011*fine)+sh*.003*mid;
  alb*=mix(1.,.72+.42*b,fine)*(.82+.3*n3(p*30.));alb=mix(alb,vec3(.9),sh*.6);rough+=.06*b;alb*=mix(vec3(.5,.5,.6),vec3(1.),cav);
  float run=smoothstep(.86,1.,sin(p.y*7.-uT*2.6));emi+=uA*glow*run*.8*(.4+.6*b);
 }else if(k<9.5){ /* living light */
  float n=fbm(p*11.+vec3(0.,-uT*1.1,uT*.4)),c=max(dot(N,V),0.);
  if(glow>1.05){float cr=n3(p*30.+vec3(0.,-uT*.35,0.))*.45+n;vec2 v=vor(p*13.+n);float vein=smoothstep(.20,.0,v.y-v.x);emi+=heat(clamp(.02+.42*smoothstep(.55,1.05,cr)+.62*vein+.10*c,0.,1.))*.62;}
  else{float w=abs(n3(p*21.+vec3(0.,-uT*1.6,uT*.7))-.5);emi+=mix(alb*alb*.9+alb*.18,mix(alb,vec3(1.),.62)*1.05,clamp(smoothstep(.13,.0,w)*.75+smoothstep(.62,1.05,c*(.4+.9*n))*.8,0.,1.))*(.62+.5*glow);}alb=vec3(0.);metal=0.;coat=.12;
 }else{ /* coral: pores, light under the skin */
  vec2 v=vor(p*58.);float po=smoothstep(.16,.42,v.x);h=po*.004*mid+fbm(p*24.)*.004;alb*=.68+.42*po;alb*=.85+.3*fbm(p*15.);wrap=.6;emi+=alb*vec3(1.,.55,.45)*pow(clamp(1.-dot(N,V),0.,1.),2.)*.45;
 }
 /* relief: tilt the normal by the slope of h on screen */
 vec3 dx=dFdx(vP),dy=dFdy(vP),r1=cross(dy,N),r2=cross(N,dx);float det=dot(dx,r1);det*=gl_FrontFacing?1.:-1.;
 vec3 gr=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);vec3 B=normalize(abs(det)*N-gr);if(det==det&&abs(det)>1e-12)N=normalize(mix(N,B,.92));
 rough=clamp(rough,.03,1.);float nv=max(dot(N,V),0.);vec3 R=reflect(-V,N),F0=mix(vec3(.045),alb,metal);
 vec3 F=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);vec3 sp=studio(R,rough);float so=clamp(pow(nv+ao,2.)-1.+ao,0.,1.);
 vec3 dif=diffuse(N)*ao;dif=mix(dif,vec3(dot(dif,vec3(.333)))+.25,wrap*.4);
 vec3 c=alb*(1.-metal)*dif*.92+sp*F*so*(1.05+metal*.55)+alb*metal*dif*.16;
 if(k>4.5&&k<5.5)c=sp*F*1.2;
 c+=coat*studio(R,.04)*(.05+.95*pow(1.-nv,5.))*mix(1.,so,.6);
 c+=vec3(.55,.7,1.)*pow(1.-nv,4.)*.12*so;
 c*=mix(vec3(1.),uTint,.6)*uDay;c+=emi*mix(1.,uDay,k>4.5&&k<5.5?.45:.0);
 c*=.86;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.16);
 gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.4545)),uFade);}`;

/* three small pictures, worked out once: R random dots for solid noise, N = noise and layered noise, C = cells (distance, gap to the next cell, its number) */
function pictures(T){const W=256,rand=rng(4711),P=new Float32Array(1024).map(()=>rand()),g=(o,x,y)=>P[(o*256+((y%16+16)%16)*16+(x%16+16)%16)%1024];
 const v=(o,x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,h=y-j;f=f*f*(3-2*f);h=h*h*(3-2*h);return (g(o,i,j)*(1-f)+g(o,i+1,j)*f)*(1-h)+(g(o,i,j+1)*(1-f)+g(o,i+1,j+1)*f)*h};
 const A=new Uint8Array(W*W*4),B=new Uint8Array(W*W*4),R=new Uint8Array(W*W*4),C=Array.from({length:64},()=>[rand(),rand(),rand()]);for(let i=0;i<W*W;i++)R[i*4]=rand()*256;
 for(let j=0;j<W;j++)for(let i=0;i<W;i++){const x=(i+.5)/16,y=(j+.5)/16,o=(j*W+i)*4;R[o+1]=R[(((j-17+W)%W)*W+(i-37+W)%W)*4];R[o+3]=255;A[o]=v(0,x,y)*255;A[o+1]=(v(1,x,y)*.53+v(2,x*2,y*2)*.29+v(3,x*4,y*4)*.18)*255;A[o+2]=v(2,x,y)*255;A[o+3]=255;
  const X=(i+.5)/32,Y=(j+.5)/32,I=Math.floor(X),J=Math.floor(Y);let d=9,e=9,id=0;for(let q=-1;q<=1;q++)for(let r=-1;r<=1;r++){const c=C[((J+r+8)%8)*8+(I+q+8)%8],u=I+q+c[0]-X,w=J+r+c[1]-Y,k=u*u+w*w;if(k<d){e=d;d=k;id=c[2]}else if(k<e)e=k}d=Math.sqrt(d);e=Math.sqrt(e);B[o]=Math.min(1,d)*255;B[o+1]=Math.min(1,e-d)*255;B[o+2]=id*255;B[o+3]=255}
 const t=(D,mip)=>{const t=new T.DataTexture(D,W,W,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=mip;t.needsUpdate=true;return t};return {rand:t(R,false),noise:t(A,true),cells:t(B,true)}}

/* detail 1 = close-ups; the game uses less: fewer steps along tubes, turned pieces and blades */
function createForge(T,detail=1){
 let pic=null;const pics=()=>pic||(pic=pictures(T));
 const few=(n,min=4,k=detail)=>Math.max(Math.min(n,min),Math.round(n*k)),half=Math.sqrt(detail);
 const V3=T.Vector3,mats=new Map(),clock={value:0},day={value:1},tint={value:new T.Color(1,1,1)};
 const lin=c=>{const k=new T.Color(c);return new T.Color(Math.pow(k.r,2.2),Math.pow(k.g,2.2),Math.pow(k.b,2.2))};
 /* one material per family (they share one compiled program) */
 function material(F){
  let m=mats.get(F);if(m)return m;
  m=new T.ShaderMaterial({vertexShader:MAT_VERT,fragmentShader:MAT_FRAG,side:T.DoubleSide,shadowSide:T.BackSide,extensions:{derivatives:true},
   uniforms:{RT:{value:pics().rand},CT:{value:pics().cells},uT:clock,uDay:day,uTint:tint,uFade:{value:1},uA:{value:lin(F?F.a:0xffffff)},uB:{value:lin(F?F.b:0xffffff)}}});
  m.__pxSkip=1;mats.set(F,m);return m;
 }
 /* ---------- sculptor ---------- */
 function sculptor(){
  const pos=[],nor=[],col=[],mat=[],loc=[];let base=new T.Matrix4();
  const m4=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s3=new V3(),p3=new V3(),v=new V3(),nm=new T.Matrix3(),tc=new T.Color();
  /* crease = the widest angle (in degrees) between two faces that still blend into each other; 0 keeps the geometry's own normals */
  function put(g,m,p=[0,0,0],r=[0,0,0],s=1,crease=0){
   g=g.index?g.toNonIndexed():g;s=Array.isArray(s)?s:[s,s,s];
   m4.compose(p3.set(...p),q.setFromEuler(e.set(...r)),s3.set(...s)).premultiply(base);nm.getNormalMatrix(m4);
   const P=g.attributes.position,N=g.attributes.normal,L=g.attributes.loc,C=g.attributes.tint,n=P.count,X=new Float32Array(n*3),flip=m4.determinant()<0;
   for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(m4);X[i*3]=v.x;X[i*3+1]=v.y;X[i*3+2]=v.z}
   let O;
   if(crease||!N){O=new Float32Array(n*3);const lim=cos((crease||1)*PI/180),fn=new Float32Array(n),map=new Map();
    for(let i=0;i<n;i+=3){const a=i*3,ux=X[a+3]-X[a],uy=X[a+4]-X[a+1],uz=X[a+5]-X[a+2],wx=X[a+6]-X[a],wy=X[a+7]-X[a+1],wz=X[a+8]-X[a+2];let x=uy*wz-uz*wy,y=uz*wx-ux*wz,z=ux*wy-uy*wx;if(flip){x=-x;y=-y;z=-z}
     const l=Math.hypot(x,y,z)||1e-9;fn[i]=x/l;fn[i+1]=y/l;fn[i+2]=z/l;for(let j=0;j<3;j++){const b=(i+j)*3,key=Math.imul(Math.round(X[b]*8e3),73856093)^Math.imul(Math.round(X[b+1]*8e3),19349663)^Math.imul(Math.round(X[b+2]*8e3),83492791);let k=map.get(key);if(!k)map.set(key,k=[]);k.push(i,l)}}
    for(let i=0;i<n;i++){const f=i-i%3,b=i*3,key=Math.imul(Math.round(X[b]*8e3),73856093)^Math.imul(Math.round(X[b+1]*8e3),19349663)^Math.imul(Math.round(X[b+2]*8e3),83492791),k=map.get(key);let x=0,y=0,z=0;
     for(let j=0;j<k.length;j+=2){const o=k[j];if(fn[o]*fn[f]+fn[o+1]*fn[f+1]+fn[o+2]*fn[f+2]>=lim){x+=fn[o]*k[j+1];y+=fn[o+1]*k[j+1];z+=fn[o+2]*k[j+1]}}const l=Math.hypot(x,y,z)||1;O[b]=x/l;O[b+1]=y/l;O[b+2]=z/l}
   }
   for(let i=0;i<n;i++){
    pos.push(X[i*3],X[i*3+1],X[i*3+2]);
    if(O)nor.push(O[i*3],O[i*3+1],O[i*3+2]);else{v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor.push(v.x,v.y,v.z)}
    if(C)col.push(C.getX(i),C.getY(i),C.getZ(i));else{tc.set(m.c);col.push(tc.r,tc.g,tc.b)}
    mat.push(m.k,m.m,m.r,m.g);
    if(L)loc.push(L.getX(i),L.getY(i),L.getZ(i));else loc.push(P.getX(i)*s[0],P.getY(i)*s[1],P.getZ(i)*s[2]);
   }
  }
  const grid=(nu,nv,fn,o={})=>{ /* fn(u,v) -> [x,y,z]; o.loc(u,v,p), o.tint(u,v) -> colour */
   const P=[],L=[],C=[],ix=[],c=new T.Color();for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=fn(i/nu,j/nv);P.push(...a);const l=o.loc?o.loc(i/nu,j/nv,a):a;L.push(...l);if(o.tint){c.set(o.tint(i/nu,j/nv));C.push(c.r,c.g,c.b)}}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d=a+nu+1,f=d+1;o.flip?ix.push(a,d,b,b,d,f):ix.push(a,b,d,b,f,d)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setAttribute('loc',new T.BufferAttribute(new Float32Array(L),3));if(o.tint)g.setAttribute('tint',new T.BufferAttribute(new Float32Array(C),3));g.setIndex(ix);return g};
  const K={
   put,grid,
   at(p,r,s,fn){const keep=base.clone();s=Array.isArray(s)?s:[s,s,s];base.multiply(new T.Matrix4().compose(new V3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new V3(...s)));fn();base=keep},
   /* n copies round z */
   spin(n,fn,a0=0){for(let i=0;i<n;i++){const a=a0+i/n*PI*2;K.at([0,0,0],[0,0,-a],1,()=>fn(i,a))}},
   ball:(m,p,s,r,d=18)=>{d=few(d,8);put(new T.SphereGeometry(1,d,Math.ceil(d*.7)),m,p,r,s)},
   rod:(m,p,r,l,rot,n=14,r2=r)=>put(new T.CylinderGeometry(r2,r,l,n),m,p,rot,1),
   ring:(m,p,R,t,r,o={})=>put(new T.TorusGeometry(R,t,few(o.rad||10,5),o.seg===6?6:few(o.seg||44,14),o.arc||PI*2),m,p,r,o.s||1),
   surf:(m,nu,nv,fn,o={})=>put(grid(few(nu,3,half),few(nv,6,half),fn,o),m,[0,0,0],[0,0,0],1,o.crease||50),
   /* a tube whose radius can change along its length; r = number or t => radius; flat squeezes the section */
   tube(m,pts,r,o={}){const seg=few(o.seg||24,Math.min(o.seg||24,6)),rad=few(o.rad||8,4),c=new T.CatmullRomCurve3(pts.map(a=>new V3(...a)),!!o.closed),F=c.computeFrenetFrames(seg,!!o.closed),len=c.getLength(),R=typeof r==='function'?r:()=>r,a=new V3(),f=o.flat||1;
    put(grid(rad,seg,(u,w)=>{const i=Math.round(w*seg),t=u*PI*2,x=cos(t)*R(w),y=sin(t)*R(w)*f;c.getPointAt(w,a);return [a.x+F.normals[i].x*x+F.binormals[i].x*y,a.y+F.normals[i].y*x+F.binormals[i].y*y,a.z+F.normals[i].z*x+F.binormals[i].z*y]},{loc:(u,w)=>[cos(u*PI*2)*R(w),w*len,sin(u*PI*2)*R(w)],tint:o.tint?((u,w)=>o.tint(w)):null}),m,[0,0,0],[0,0,0],1,o.crease||60);
    if(!o.closed)for(const w of [0,1])if(R(w)>.003){c.getPointAt(w,a);put(new T.SphereGeometry(R(w)*.99,rad,5),m,[a.x,a.y,a.z])}},
   /* turned on a lathe round y; prof = [[r,y],...] smoothed; mod(angle,t) -> radius factor */
   lathe(m,prof,o={}){const c=new T.CatmullRomCurve3(prof.map(a=>new V3(a[0],a[1],0)),false,'catmullrom',o.tight??.25),n=few(o.n||prof.length*4,6,half),seg=(o.seg||48)<14?o.seg:few(o.seg||48,16,half),len=c.getLength(),a=new V3(),mod=o.mod||(()=>1);
    const at=o.hard?w=>{const f=w*(prof.length-1),i=Math.min(prof.length-2,Math.floor(f)),k=f-i;return a.set(prof[i][0]+(prof[i+1][0]-prof[i][0])*k,prof[i][1]+(prof[i+1][1]-prof[i][1])*k,0)}:w=>c.getPoint(w,a);
    put(grid(seg,o.hard?prof.length-1:n,(u,w)=>{at(w);const t=u*PI*2,r=Math.max(0,a.x)*mod(t,w);return [cos(t)*r,a.y+(o.lift?o.lift(t,w):0),sin(t)*r]},{loc:(u,w,p)=>[p[0],w*len,p[2]],tint:o.tint?((u,w)=>o.tint(u*PI*2,w)):null,flip:!o.flip}),m,[0,0,0],[0,0,0],1,o.crease||40)},
   /* a flat outline with thickness and a rounded edge */
   slab(m,pts,d,o={}){const s=new T.Shape(pts.map(a=>new T.Vector2(a[0],a[1]))),b=o.bev??d*.35;if(o.hole)s.holes.push(new T.Path(o.hole.map(a=>new T.Vector2(a[0],a[1]))));
    const g=new T.ExtrudeGeometry(s,{depth:Math.max(.0005,d-b*2),bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:o.seg||3,steps:1,curveSegments:6});g.translate(0,0,-(d-b*2)/2+(o.z||0));put(g,m,[0,0,0],[0,0,0],1,o.crease||38)},
   /* a natural crystal: uneven sides, a pointed tip, one point leaning */
   crystal(m,p,r,w,h,o={}){const n=o.n||6,R=rng(o.seed||Math.floor(1+w*9e4+h*7e3)),k=[];for(let i=0;i<n;i++)k.push(.78+.42*R());const sh=1-(o.tip||.34),lean=[(R()-.5)*w*.5,(R()-.5)*w*.5],z=o.z||1;
    const ringP=(y,s)=>k.map((f,i)=>{const a=(i+.5)/n*PI*2;return [cos(a)*w*f*s,y,sin(a)*w*f*s*z]}),A=ringP(o.base?h*.12:0,1),B=ringP(h*sh,.86+.1*R()),tip=[lean[0],h,lean[1]*z],bot=[0,o.base?-h*.12:0,0],P=[];
    for(let i=0;i<n;i++){const j=(i+1)%n,by=(R()-.5)*h*.0;P.push(...A[i],...B[i],...B[j],...A[i],...B[j],...A[j],...B[i],...tip,...B[j],...A[i],...A[j],...bot)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));put(g,m,p,r,1,1)},
   /* cut stone in a setting: table towards +y */
   gem(m,p,r,s,o={}){const n=o.n||8,z=o.z||1,y=o.y||1;put(new T.CylinderGeometry(s*.58,s,s*.42*y,n,1,false),m,p,r,[1,1,z],1);K.at(p,r,1,()=>put(new T.CylinderGeometry(s,s*.05,s*.75*y,n,1,false),m,[0,-s*.585*y,0],[0,0,0],[1,1,z],1))},
   claws(m,p,r,s,n=4){K.at(p,r,1,()=>{K.ring(m,[0,-s*.25,0],s*.98,s*.13,[PI/2,0,0],{seg:22,rad:7});for(let i=0;i<n;i++){const a=(i+.5)/n*PI*2,x=cos(a)*s,z=sin(a)*s;K.tube(m,[[x*.95,-s*.55,z*.95],[x*1.1,-s*.05,z*1.1],[x*.82,s*.3,z*.82]],t=>s*(.15-.07*t),{seg:6,rad:6})}})},
   /* a feather lying in xy, root at the origin, pointing +y, bowed towards +z */
   feather(m,L,W,o={}){const cv=o.curl||0,b=o.bend||0,w=t=>Math.pow(sin(PI*Math.pow(t,.62)*.985+.012),.72)*(t<.12?.35+t*5.4:1),z0=o.z||0,S=o.split??.12;
    K.surf(m,6,18,(u,v)=>{const x=u*2-1,nick=1-S*Math.pow(Math.abs(sin(v*9+(x>0?1:0))),12)*(v>.3?1:0),hw=W*w(v)*(Math.abs(x)>.99?nick:1);return [x*hw*(x>0?1:.72)+b*v*v,v*L-(1-Math.abs(x))*0+Math.abs(x)*W*.25*(v>.05&&v<.97?1:0),z0+cv*v*v-x*x*W*.32]},{loc:(u,v,p)=>[(u*2-1)*W*w(v)*.9,v*L,0],crease:80});
    K.tube(o.shaft||m,[[0,-L*.06,z0+.001],[b*.25,L*.5,z0+cv*.25+.002],[b*.9,L*.95,z0+cv*.9+.002]],t=>W*(.085-.07*t),{seg:10,rad:5})},
   /* a thorn or horn that bends: root at the origin, pointing +y, tip pulled towards +x by `bend` */
   horn(m,p,r,L,w,bend=0,o={}){K.at(p,r,1,()=>K.tube(m,[[0,-w*.4,0],[bend*.08,L*.35,0],[bend*.42,L*.72,0],[bend,L,0]],t=>Math.max(.0006,w*Math.pow(1-t,.8)),{seg:o.seg||10,rad:o.rad||7,flat:o.flat||1,tint:o.tint}))},
   /* blade built from strips that run from the hilt to the tip. edge(t) -> [middle, left, right]; each band covers u0..u1 (0 = middle, 1 = edge) from height z0 to z1 (parts of D) */
   blade(o){const {L,edge,bands,D}=o,n=o.n||44,y0=o.y0||0,th=o.thick||(t=>1-.45*t);
    for(const b of bands)for(const s of b.side?[b.side]:[-1,1])for(const f of [-1,1]){const nu=b.nu||3;
     K.surf(b.m,nu,n,(u,v)=>{const t=(b.t0||0)+((b.t1??1)-(b.t0||0))*v,[c,l,r]=edge(t),q=b.u0+(b.u1-b.u0)*u,j=b.jit?b.jit(t,q,s,f):0,z=(b.z0+(b.z1-b.z0)*(b.pow?Math.pow(u,b.pow):u))*D*th(t)+j;return [c+s*q*(s<0?l:r),y0+t*L,f*z]},{flip:s*f<0,crease:b.crease||30})}},
   pearl:(m,p,s)=>K.ball(m,p,s,[0,0,0],20)
  };
  return {K,done(ao=true){return finish(pos,nor,col,mat,loc,ao)}};
 }
 /* join points that are the same, then darken corners: rays marched through a coarse grid of the piece itself */
 const RAYS=(()=>{const a=[],n=26;for(let i=0;i<n;i++){const y=1-(i+.5)/n*2,r=Math.sqrt(1-y*y),t=i*2.39996;a.push([cos(t)*r,y,sin(t)*r])}return a})();
 function finish(pos,nor,col,mat,loc,bake){
  const n=pos.length/3,id=new Uint32Array(n),map=new Map(),keep=[];
  const next=[],same=(i,j)=>{for(let k=0;k<3;k++)if(Math.abs(pos[i*3+k]-pos[j*3+k])>4e-5||Math.abs(nor[i*3+k]-nor[j*3+k])>.02||Math.abs(col[i*3+k]-col[j*3+k])>.01||Math.abs(loc[i*3+k]-loc[j*3+k])>.0025)return false;return mat[i*4]===mat[j*4]&&mat[i*4+3]===mat[j*4+3]};
  for(let i=0;i<n;i++){const b=i*3,k=Math.imul(Math.round(pos[b]*4e3),73856093)^Math.imul(Math.round(pos[b+1]*4e3),19349663)^Math.imul(Math.round(pos[b+2]*4e3),83492791);let j=map.get(k);const first=j;while(j!==undefined&&!same(i,keep[j]))j=next[j];if(j===undefined){j=keep.length;keep.push(i);next.push(first);map.set(k,j)}id[i]=j}
  const c=keep.length,P=new Float32Array(c*3),N=new Float32Array(c*3),C=new Float32Array(c*3),A=new Float32Array(c*4),L=new Float32Array(c*4);
  keep.forEach((i,j)=>{for(let k=0;k<3;k++){P[j*3+k]=pos[i*3+k];N[j*3+k]=nor[i*3+k];C[j*3+k]=col[i*3+k];L[j*4+k]=loc[i*3+k]}for(let k=0;k<4;k++)A[j*4+k]=mat[i*4+k];L[j*4+3]=1});
  if(bake){
   const lo=[9,9,9],hi=[-9,-9,-9];for(let i=0;i<c;i++)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],P[i*3+k]);hi[k]=Math.max(hi[k],P[i*3+k])}
   const cell=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/88,D=[0,1,2].map(k=>Math.ceil((hi[k]-lo[k])/cell)+3),G=new Uint8Array(D[0]*D[1]*D[2]),ix=(x,y,z)=>{const a=Math.floor((x-lo[0])/cell)+1,b=Math.floor((y-lo[1])/cell)+1,d=Math.floor((z-lo[2])/cell)+1;return a<0||b<0||d<0||a>=D[0]||b>=D[1]||d>=D[2]?-1:a+D[0]*(b+D[1]*d)};
   for(let i=0;i<n;i+=3){const a=i*3,ux=pos[a+3]-pos[a],uy=pos[a+4]-pos[a+1],uz=pos[a+5]-pos[a+2],wx=pos[a+6]-pos[a],wy=pos[a+7]-pos[a+1],wz=pos[a+8]-pos[a+2],s=Math.min(24,Math.ceil(Math.max(Math.hypot(ux,uy,uz),Math.hypot(wx,wy,wz))/cell*1.4)+1);
    for(let j=0;j<=s;j++)for(let k=0;k<=s-j;k++){const q=ix(pos[a]+ux*j/s+wx*k/s,pos[a+1]+uy*j/s+wy*k/s,pos[a+2]+uz*j/s+wz*k/s);if(q>=0)G[q]=1}}
   for(let i=0;i<c;i++){const nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2],x=P[i*3]+nx*cell*1.7,y=P[i*3+1]+ny*cell*1.7,z=P[i*3+2]+nz*cell*1.7;let sum=0,w=0;
    for(const r of RAYS){const d=r[0]*nx+r[1]*ny+r[2]*nz;if(d<.12)continue;w+=d;for(let s=0;s<8;s++){const l=cell*(s*1.15),q=ix(x+r[0]*l,y+r[1]*l,z+r[2]*l);if(q<0)break;if(G[q]){sum+=d*(1-s/9);break}}}
    L[i*4+3]=1-Math.min(.86,sum/w*1.05)}
  }
  const g=new T.BufferGeometry(),set=(k,a,s)=>g.setAttribute(k,new T.BufferAttribute(a,s));set('position',P,3);set('normal',N,3);set('aC',C,3);set('aM',A,4);set('aL',L,4);g.setIndex(new T.BufferAttribute(c>65535?id:Uint16Array.from(id),1));g.computeBoundingSphere();return g;
 }
 return {sculptor,material,lin,clock,day,tint,pics,dispose(){if(pic)for(const k in pic)pic[k].dispose();pic=null;mats.forEach(m=>m.dispose());mats.clear()}};
}

return{M,KIND,rng,MAT_VERT,NOISE,createForge};})();
MOD['raid-smith']=(()=>{// The raid weapons themselves: six families (one per raid boss) x sword, shield, boomerang, staff, kettle, plus each family's sign
// (crest) and shard. Built with the forge in raid-forge.js. Sizes: sword y -.19..1.02, shield about .47 round, boomerang +-.51,
// staff -.68..1.03, kettle about .3, crest about 1 unit round facing +z, shard about 1 unit long along y.
const {M,KIND,rng}=MOD['raid-forge'];
const PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,pow=Math.pow,O=[0,0,0];
const {metal,hammered,wood,leather,rock,crystal,nacre,enamel,feather,glow,coral}=KIND;
const arc=(r,a0,a1,n,z=0,cx=0,cy=0)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [cx+sin(a)*r,cy+cos(a)*r,z]});
const helix=(r,y0,y1,turns,n=40,ph=0)=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=ph+t*turns*PI*2,R=typeof r==='function'?r(t):r;return [cos(a)*R,y0+(y1-y0)*t,sin(a)*R]});
const mix=(a,b,t)=>{const f=(s)=>{const x=a>>s&255,y=b>>s&255;return Math.round(x+(y-x)*t)<<s};return f(16)|f(8)|f(0)};

/* grip shared by the swords: cord, wire, two collars */
function grip(K,cord,m,wire){
 K.tube(cord,[[0,-.1,0],[0,.01,0],[0,.12,0]],t=>.0225+.005*sin(PI*t),{seg:14,rad:14});
 K.tube(wire||m,helix(t=>.0245+.005*sin(PI*t),-.095,.112,5.5,60),.0026,{seg:80,rad:5});
 for(const [y,r] of [[-.105,.029],[-.093,.026],[.115,.027],[.128,.031]])K.ring(m,[0,y,0],r,.0062,[PI/2,0,0],{seg:22,rad:7});
}
/* round pot, foot, lid, spout and handle; each family dresses it */
function pot(K,o){
 const pr=[[.004,-.13],[.07,-.132],[.115,-.12],[.158,-.07],[.172,-.005],[.158,.055],[.125,.092],[.098,.104]];
 K.lathe(o.body,pr,{seg:o.seg,mod:o.mod,tint:o.tint,crease:o.crease});
 K.lathe(o.metal,[[.088,-.143],[.112,-.146],[.118,-.137],[.108,-.127],[.1,-.118]],{seg:36,n:12});
 K.lathe(o.metal,[[.094,.098],[.112,.1],[.116,.109],[.108,.118],[.096,.119]],{seg:36,n:12});
 K.lathe(o.lid,[[.104,.116],[.098,.128],[.07,.15],[.036,.164],[.003,.168]],{seg:36,mod:o.lidMod,crease:o.crease});
 K.tube(o.spout||o.metal,[[.12,-.062,0],[.178,-.052,0],[.214,-.005,0],[.226,.06,0],[.262,.1,0],[.292,.116,0]],t=>.034-.02*pow(t,.8)+(t>.93?.004:0),{seg:26,rad:12});
 K.ring(o.metal,[.291,.1155,0],.0165,.005,[0,1.15,0],{seg:18,rad:6});K.ring(o.metal,[.142,-.06,0],.036,.007,[0,PI/2-.15,0],{seg:20,rad:6});
 if(o.handle)K.tube(o.handle,[[-.118,.074,0],[-.18,.108,0],[-.248,.086,0],[-.262,.01,0],[-.222,-.052,0],[-.15,-.075,0]],t=>.0145+.006*sin(PI*t),{seg:28,rad:10,flat:1.25});
 for(const [x,y,z] of [[-.13,.079,.5],[-.158,-.073,-.35]])K.ring(o.metal,[x,y,0],.019,.006,[0,PI/2,z],{seg:16,rad:6});
}

/* ================= Sylvara: moon silk. Silver, amethyst, violet enamel, gold wire, webs hung with dew ================= */
const S={gold:M(0xf2b45a,metal,1,.2),silver:M(0xe4e0f2,metal,1,.17),dark:M(0x3a2450,hammered,.9,.38),cord:M(0x50306e,leather,0,.62),ena:M(0x5e2ab0,enamel,0,.2),gem:M(0x8a2cf4,crystal,0,.04,.75),web:M(0x8dffe0,glow,0,.3,.55),dew:M(0xf4ecff,nacre,0,.1),ebony:M(0x2c1a2e,wood,0,.4)};
const silk={
 crest(K){
  K.tube(S.gold,arc(.8,.52,PI*2-.52,40),t=>.012+.235*pow(sin(PI*t),.85),{seg:46,rad:12,flat:.62});
  K.tube(S.silver,arc(.66,.75,PI*2-.75,30,.12),t=>.008+.03*sin(PI*t),{seg:34,rad:6});
  const hub=[0,.1,.05],P=[];for(let i=0;i<9;i++){const a=-2.25+i*.5625;P.push([sin(a)*.7,cos(a)*.7+.02,.03]);K.tube(S.web,[hub,[hub[0]*.5+P[i][0]*.5,(hub[1]+P[i][1])*.5,.05],P[i]],.0125,{seg:3,rad:4})}
  for(const f of [.34,.6,.86])for(let i=0;i<8;i++){const a=P[i],b=P[i+1],l=(p,q)=>p*q,m=[(a[0]+b[0])/2*f*.86,(hub[1]+((a[1]+b[1])/2-hub[1])*f*.86),.05],w=p=>[p[0]*f,hub[1]+(p[1]-hub[1])*f,.05];K.tube(S.web,[w(a),m,w(b)],.0095,{seg:4,rad:4});if(f>.5&&i%2)K.ball(S.dew,w(a),.028,O,8)}
  K.crystal(S.gem,[0,.12,.1],[0,.3,0],.15,.44,{tip:.6,seed:7});K.crystal(S.gem,[0,.14,.1],[PI,.3,0],.15,.36,{tip:.7,seed:7});
  K.at([0,.12,.1],[PI/2,0,0],1,()=>K.ring(S.gold,O,.15,.026,[PI/2,0,0],{seg:20,rad:6}));
 },
 shard(K){K.crystal(S.gem,[0,-.1,0],O,.17,.75,{tip:.6,seed:3});K.crystal(S.gem,[0,-.08,0],[PI,0,0],.17,.4,{tip:.8,seed:3})},
 sword(K){
  grip(K,S.cord,S.gold);K.gem(S.gem,[0,-.148,0],[PI,0,0],.026);K.claws(S.gold,[0,-.142,0],[PI,0,0],.026);
  const W=.082,edge=t=>{const w=pow(sin(PI*Math.min(1,.17+t*.83)),.6)*(1-t*.34);return [.95*sin(PI*t*.72)*t*W,w*.62*W,w*.86*W]};
  K.blade({L:.87,y0:.145,D:.03,edge,n:48,bands:[{u0:0,u1:.3,z0:.92,z1:.7,m:S.gem,t1:.93,nu:2,crease:20},{u0:.3,u1:.37,z0:.86,z1:.78,m:S.gold,t1:.95,nu:2},{u0:.37,u1:.76,z0:.62,z1:.46,m:S.silver,pow:1.3},{u0:.76,u1:1,z0:.46,z1:0,m:M(0xf6f2ff,metal,1,.08),nu:2}]});
  for(const z of [-1,1])for(const ph of [0,PI])K.tube(S.gold,Array.from({length:15},(_,i)=>{const t=.03+i/14*.46,[c]=edge(t);return [c+sin(i*1.15+ph)*.014*(1-i/18),.145+t*.87,z*(.0275-.004*t)]}),t=>.0036*(1-t*.6),{seg:44,rad:5});
  for(const s of [-1,1]){K.tube(S.gold,[[0,.135,0],[s*.055,.118,0],[s*.118,.13,0],[s*.15,.178,0],[s*.132,.226,0]],t=>.0195*pow(1-t,.62)+.001,{seg:22,rad:9,flat:.8});K.tube(S.gold,[[s*.03,.128,0],[s*.07,.095,0],[s*.112,.088,0],[s*.13,.104,0]],t=>.0095*(1-t)+.001,{seg:14,rad:7});
   K.crystal(S.gem,[s*.112,.142,0],[0,0,-s*.25],.0135,.055,{tip:.55,seed:9});K.ball(S.dew,[s*.156,.126,0],.0105,O,12)}
  K.at([0,.142,.022],O,.044,()=>silk.crest(K));K.at([0,.142,-.022],[0,PI,0],.044,()=>silk.crest(K));K.ball(S.gold,[0,.138,0],[.04,.026,.024]);
 },
 shield(K){
  const z=r=>.085*pow(1-r*r/.1296,.8)+.004;
  K.at(O,[PI/2,0,0],1,()=>{K.lathe(S.ena,[[.352,-.004],[.33,z(.33)*.7],[.28,z(.28)],[.2,z(.2)],[.1,z(.1)],[.002,z(0)]],{seg:72,n:26});K.lathe(M(0x34204a,wood,0,.5),[[.002,-.03],[.2,-.03],[.34,-.014]],{seg:40,n:8,flip:true});
   K.lathe(S.gold,[[.33,-.022],[.352,-.026],[.374,-.008],[.374,.012],[.354,.026],[.334,.02]],{seg:72,n:16})});
  for(let i=0;i<14;i++){const a=i/14*PI*2,p=r=>[sin(a)*r,cos(a)*r,z(r)+.002];K.tube(S.silver,[p(.19),p(.24),p(.29),p(.335)],.0036,{seg:8,rad:5});
   for(const r of [.232,.268,.304]){const b=a+PI/7,q=(x,k)=>[sin(x)*r*k,cos(x)*r*k,z(r*k)+.003];K.tube(S.silver,[q(a,1),q((a+b)/2,.955),q(b,1)],.0027,{seg:6,rad:5})}
   K.at(O,[0,0,-a],1,()=>{if(i%2){K.crystal(S.gem,[0,.366,0],O,.019,.088,{tip:.6,seed:4+i});K.ring(S.gold,[0,.374,0],.019,.0062,[PI/2,0,0],{seg:14,rad:6})}else{K.horn(S.gold,[0,.364,0],O,.07,.021,.012);K.ball(S.dew,[0,.354,.028],.0105,O,10)}});}
  K.ring(S.gold,[0,0,z(.185)],.186,.0095,O);K.at([0,0,z(0)+.004],O,.185,()=>silk.crest(K));
 },
 wing(K){const W=.095,edge=t=>{const w=pow(sin(PI*Math.min(1,.2+t*.8)),.6)*(1-t*.3);return [(.62*sin(PI*t*.8)*t-.1*t)*W*1.5,w*.55*W,w*.8*W]};
  K.blade({L:.53,D:.03,edge,n:34,bands:[{u0:0,u1:.3,z0:.95,z1:.72,m:S.gem,t1:.92,nu:2,crease:20},{u0:.3,u1:.37,z0:.86,z1:.78,m:S.gold,t1:.95,nu:2},{u0:.37,u1:.76,z0:.62,z1:.46,m:S.silver},{u0:.76,u1:1,z0:.46,z1:0,m:M(0xf6f2ff,metal,1,.08),nu:2}]});
  for(const s of [.16,.42])for(const z of [-1,1]){const [c,l,r]=edge(s);K.tube(S.gold,[[c-l*.7,s*.53-.012,z*.016],[c,s*.53+.006,z*.03],[c+r*.72,s*.53-.012,z*.016]],.004,{seg:10,rad:5})}},
 hub(K){K.tube(S.gold,[[-.1,-.035,0],[-.045,.03,0],[0,.045,0],[.045,.03,0],[.1,-.035,0]],t=>.012+.026*sin(PI*t),{seg:22,rad:10,flat:.9});K.at([0,.022,.024],O,.105,()=>silk.crest(K));K.at([0,.022,-.024],[0,PI,0],.105,()=>silk.crest(K))},
 staff(K){
  K.tube(S.ebony,[[0,-.6,0],[.006,-.2,0],[-.005,.2,0],[0,.6,0]],t=>.0205+.004*sin(t*40)*.25+.003*t,{seg:40,rad:12});
  K.tube(S.gold,helix(.0255,-.56,.55,5,90),.0052,{seg:130,rad:6});K.tube(S.web,helix(.027,-.5,.52,5,90,PI),.0022,{seg:110,rad:4});
  for(const y of [-.57,-.12,.1,.56])for(const d of [-.014,0,.014])K.ring(d?S.gold:S.silver,[0,y+d,0],.0255+(d?0:.003),.0062,[PI/2,0,0],{seg:22,rad:6});
  K.crystal(S.gem,[0,-.6,0],[PI,0,0],.026,.09,{tip:.65,seed:5});K.lathe(S.gold,[[.022,.57],[.034,.585],[.05,.62],[.036,.64],[.02,.65]],{seg:24,n:14});
  K.at([0,.84,0],O,.225,()=>{silk.crest(K);K.at(O,[0,PI,0],1,()=>{K.tube(S.silver,arc(.66,.75,PI*2-.75,30,.12),t=>.008+.03*sin(PI*t),{seg:34,rad:6})})});
  for(const s of [-1,1]){K.tube(S.web,[[s*.13,.72,0],[s*.15,.64,.01],[s*.135,.56,0]],.0018,{seg:8,rad:4});K.ball(S.dew,[s*.135,.55,0],.011,O,12)}
 },
 kettle(K){
  pot(K,{body:S.ena,metal:S.gold,lid:S.silver,handle:S.gold,spout:S.gold});
  for(let i=0;i<12;i++){const a=i/12*PI*2,p=(r,y)=>[cos(a)*r,y,sin(a)*r];K.tube(S.silver,[p(.127,.093),p(.16,.056),p(.1745,-.003)],.0025,{seg:9,rad:5});for(const [r,y,k] of [[.148,.071,.985],[.1665,.036,.99]]){const b=a+PI/6,q=(x,f)=>[cos(x)*r*f+cos(x)*.001,y-(f<1?.006:0),sin(x)*r*f];K.tube(S.silver,[q(a,1.005),q((a+b)/2,k),q(b,1.005)],.002,{seg:5,rad:4})}}
  K.lathe(S.gold,[[.17,-.052],[.1765,-.046],[.1775,-.04],[.172,-.034]],{seg:44,n:8});
  for(const s of [1,-1])K.at([0,-.004,s*.166],[0,s>0?0:PI,0],.082,()=>silk.crest(K));
  K.claws(S.gold,[0,.178,0],O,.022);K.crystal(S.gem,[0,.17,0],O,.021,.075,{tip:.6,seed:6});K.tube(S.gold,[[-.262,.02,0],[-.3,.055,0],[-.29,.09,0]],t=>.009*(1-t)+.001,{seg:10,rad:6});
 }
};

/* ================= Thorny-Strider: the storm in the thorn wood. Living timber, aged bronze, bone thorns, green lightning in the sap ================= */
const H={wood:M(0x6a4a2c,wood,0,.62,1),bark:M(0x4a3422,wood,0,.7,.8),vine:M(0x54522a,wood,0,.6,.5),bronze:M(0xb47c44,hammered,1,.36),old:M(0x7fa58a,hammered,.75,.5),bone:M(0xe9dcb4,nacre,0,.35),fang:M(0x2fae62,crystal,0,.06,.5),sap:M(0x7dff9a,glow,0,.3,1),cord:M(0x4a3a22,leather,0,.7)};
const TH=t=>mix(0x4a3420,0xf0e2b8,Math.min(1,pow(t,1.25)*1.15));
const thornP=(K,p,r,L,w,b)=>K.horn(H.bone,p,r,L,w,b,{tint:TH,seg:9,rad:6});
const thorn={
 crest(K){
  K.spin(9,i=>thornP(K,[0,.34,0],[.12,0,i%2?.12:-.1],i%2?.42:.68,.105,i%2?-.08:.16));
  K.tube(H.vine,Array.from({length:60},(_,i)=>{const a=i/60*PI*2,r=.42+.06*cos(a*7);return [sin(a)*r,cos(a)*r,.08*sin(a*7)]}),.07,{seg:80,rad:7,closed:true});
  K.tube(H.bark,Array.from({length:60},(_,i)=>{const a=i/60*PI*2,r=.42-.06*cos(a*7);return [sin(a)*r,cos(a)*r,-.08*sin(a*7)]}),.065,{seg:80,rad:7,closed:true});
  K.ball(H.sap,[0,0,.06],[.25,.25,.2],O,20);K.crystal(H.fang,[0,0,.12],[PI/2-.1,0,.3],.2,.3,{tip:.7,n:6,seed:5});
  for(let i=0;i<4;i++)K.at(O,[0,0,.4+i*PI/2],1,()=>K.tube(H.bronze,[[0,.4,.1],[0,.3,.22],[0,.14,.25]],t=>.05*(1-t*.6),{seg:8,rad:6}));
 },
 shard(K){K.horn(H.bone,[0,-.4,0],O,.95,.15,.2,{tint:TH});K.horn(H.bone,[.02,-.1,0],[0,0,-.9],.35,.07,.05,{tint:TH})},
 sword(K){
  grip(K,H.cord,H.bronze);thornP(K,[0,-.115,0],[PI,0,0],.085,.026,.02);for(const s of [-1,1])thornP(K,[s*.014,-.112,0],[PI,0,s*.6],.045,.014,s*.012);
  const W=.052,edge=t=>[.012*sin(t*8),W*(1-.55*t)*(1+.12*sin(t*23)),W*(1-.55*t)*(1+.12*sin(t*19+2))];
  K.blade({L:.84,y0:.14,D:.04,edge,n:52,bands:[{u0:0,u1:.2,z0:.86,z1:.98,m:H.sap,t0:.04,t1:.9,nu:2},{u0:.2,u1:1,z0:1.05,z1:.1,m:H.wood,nu:5,pow:1.6,crease:60,jit:(t,q)=>.0022*sin(t*60+q*9)}]});
  /* thorns set along both sides like teeth, longer towards the middle */
  for(const s of [-1,1])for(let i=0;i<9;i++){const t=.07+i*.098+(s>0?.03:0),[c,l,r]=edge(t),k=.6+.55*sin(PI*Math.min(1,t*1.1)),y=.14+t*.84;
   K.at([c+s*(s<0?l:r)*.8,y,0],[0,0,-s*(1.02-.35*t)],1,()=>{K.crystal(i%3===1?H.fang:H.bone,[0,-.012,0],[0,.5,0],.0205*k+.004,.098*k,{tip:.86,z:.5,seed:i+3,n:5});K.ring(H.bronze,[0,.004,0],.019*k,.0042,[PI/2,0,0],{seg:12,rad:5,s:[1,.6,1]})})}
  thornP(K,[.012*sin(8),.965,0],[0,0,-.12],.085,.024,.012);
  for(const ph of [0,PI])K.tube(H.vine,helix(t=>.045-.018*t,.15,.86,3.2,60,ph),t=>.0075*(1-t*.55),{seg:90,rad:6});
  for(const s of [-1,1]){K.tube(H.bark,[[0,.13,0],[s*.05,.12,.012],[s*.1,.142,0],[s*.15,.12,-.01],[s*.168,.165,0],[s*.142,.2,.006]],t=>.021*pow(1-t,.6)+.002,{seg:26,rad:8});
   for(const [x,y,a,L] of [[.07,.14,.35,.055],[.112,.128,2.5,.05],[.15,.125,1.9,.045],[.045,.112,2.9,.045]])thornP(K,[s*x,y,0],[0,0,-s*a],L,.0125,s*.01)}
  K.tube(H.bronze,arc(.042,0,PI*2,26,0,0,.134),.012,{seg:30,rad:7,closed:true});K.ball(H.sap,[0,.134,0],[.032,.032,.03]);
 },
 shield(K){
  const z=r=>.075*pow(Math.max(0,1-r*r/.115),.9);
  K.at(O,[PI/2,0,0],1,()=>{K.lathe(H.wood,[[.33,-.004],[.3,z(.3)],[.22,z(.22)],[.12,z(.12)],[.002,z(0)]],{seg:80,n:26,lift:(a,w)=>.004*sin(a*11)*(1-w)+.0025*sin(a*29+w*7),crease:60});K.lathe(H.bark,[[.002,-.026],[.2,-.026],[.33,-.012]],{seg:36,n:8,flip:true})});
  for(let j=0;j<3;j++)K.tube(j===1?H.vine:j?H.bark:M(0x7a5a34,wood,0,.6,.4),Array.from({length:120},(_,i)=>{const a=i/120*PI*2,b=a*11+j*PI*2/3;return [sin(a)*(.335+.019*cos(b)),cos(a)*(.335+.019*cos(b)),.004+.019*sin(b)]}),.0155,{seg:200,rad:7,closed:true});
  const R=rng(17);for(let i=0;i<15;i++){const a=i/15*PI*2;K.at(O,[0,0,-a],1,()=>{thornP(K,[0,.338,.004],[.1-.25*R(),0,(R()-.5)*.35],i%3?.105:.15,i%3?.022:.028,(i%2?1:-1)*.035);if(i%3===0)K.ring(H.bronze,[0,.35,.004],.029,.0065,[PI/2,0,0],{seg:16,rad:6})})}
  for(let i=0;i<5;i++){const a=.3+i/5*PI*2,p=r=>[sin(a)*r,cos(a)*r,z(r)+.004];K.tube(H.bronze,[p(.15),p(.2),p(.25),p(.31)],t=>.013,{seg:8,rad:7,flat:.4});for(const r of [.2,.28])K.ball(H.old,p(r),.0105,O,10)}
  K.at([0,0,z(0)-.01],O,.17,()=>thorn.crest(K));
 },
 wing(K){const W=.055,edge=t=>[.06*t*t+.006*sin(t*9),W*(1-.5*t)*(1+.1*sin(t*21)),W*(1-.5*t)*(1+.1*sin(t*17+2))];
  K.blade({L:.5,D:.036,edge,n:36,bands:[{u0:0,u1:.2,z0:.86,z1:.98,m:H.sap,t0:.05,t1:.88,nu:2},{u0:.2,u1:1,z0:1.05,z1:.1,m:H.wood,nu:5,pow:1.6,crease:60,jit:(t,q)=>.002*sin(t*50+q*9)}]});
  for(const s of [-1,1])for(let i=0;i<6;i++){const t=.16+i*.135+(s>0?.04:0),[c,l,r]=edge(t),k=.65+.45*sin(PI*Math.min(1,t));K.at([c+s*(s<0?l:r)*.8,t*.5,0],[0,0,-s*.95],1,()=>K.crystal(i%3===1?H.fang:H.bone,[0,-.012,0],[0,.5,0],.018*k+.004,.082*k,{tip:.86,z:.5,seed:i+3,n:5}))}
  thornP(K,[.062,.49,0],[0,0,-.3],.06,.02,.012);K.tube(H.vine,helix(t=>.04-.014*t,.02,.46,2.4,44),t=>.007*(1-t*.5),{seg:60,rad:6})},
 hub(K){K.tube(H.bark,[[-.1,-.045,0],[-.05,.025,.012],[0,.03,-.01],[.05,.025,.012],[.1,-.045,0]],t=>.02+.022*sin(PI*t),{seg:22,rad:9});K.at([0,.01,.03],O,.1,()=>thorn.crest(K));K.at([0,.01,-.03],[0,PI,0],.1,()=>thorn.crest(K))},
 staff(K){
  for(let j=0;j<3;j++)K.tube([H.wood,H.bark,H.vine][j],helix(t=>.0135+.004*sin(t*30+j)+(t>.86?(t-.86)*.12:0),-.62,.66,4.2,80,j*PI*2/3),t=>(j===2?.0115:.0155)*(1-.25*t),{seg:130,rad:8});
  const R=rng(5);for(let i=0;i<11;i++){const y=-.45+i*.095,a=i*2.4;K.at([cos(a)*.022,y,sin(a)*.022],[0,-a,0],1,()=>thornP(K,O,[0,0,-1.15-R()*.4],.045+.03*R(),.0095,.008))}
  for(const y of [-.5,.02,.5]){K.ring(H.bronze,[0,y,0],.031,.009,[PI/2,0,0],{seg:22,rad:7});K.ring(H.old,[0,y+.016,0],.03,.0045,[PI/2,0,0],{seg:22,rad:6})}
  thornP(K,[0,-.6,0],[PI,0,0],.09,.026,.01);
  /* roots open into a cage of thorns round the storm */
  for(let i=0;i<6;i++){const a=i/6*PI*2,L=i%2?1:.9;K.at([0,.6,0],[0,a,0],1,()=>{K.tube(i%2?H.bark:H.wood,[[.012,0,0],[.075,.04,0],[.125*L,.13,.01],[.118*L,.23,.02],[.05,.33,.01]],t=>.0175*pow(1-t,.55)+.0015,{seg:24,rad:7,tint:t=>mix(0x5a4026,0xf0e2b8,pow(t,3))});thornP(K,[.118*L,.12,0],[0,0,-1.1],.075,.0135,.015);thornP(K,[.12*L,.215,.01],[0,0,-.75],.055,.011,.01)})}
  K.ball(H.sap,[0,.775,0],[.066,.072,.066],O,22);for(let i=0;i<5;i++)K.at([0,.775,0],[i*1.3,i*2.1,0],1,()=>K.crystal(H.fang,[0,.035,0],O,.018,.06,{tip:.7,seed:i+2}));
 },
 kettle(K){
  pot(K,{body:H.wood,metal:H.bronze,lid:H.bronze,spout:H.bark,handle:H.bark,mod:(a,w)=>1+.012*sin(a*9)*sin(PI*w),crease:50});
  for(const y of [-.075,.05])K.lathe(H.bronze,[[y>0?.152:.153,y-.014],[y>0?.167:.166,y-.007],[y>0?.164:.169,y+.007],[y>0?.146:.166,y+.014]],{seg:44,n:8});
  for(let i=0;i<8;i++){const a=i/8*PI*2+.2;for(const y of [-.073,.052])K.ball(H.old,[cos(a)*.169,y,sin(a)*.169],.0072,O,8)}
  K.tube(H.vine,helix(t=>.182-.018*pow(2*t-1,2),-.09,.07,1.15,50,1),.0085,{seg:70,rad:7});for(let i=0;i<8;i++){const t=i/8,a=1+t*1.15*PI*2,r=.186-.018*pow(2*t-1,2);K.at([cos(a)*r,-.09+.16*t,sin(a)*r],[0,-a,0],1,()=>thornP(K,O,[0,0,-1.3],.036,.0075,.006))}
  for(const s of [1,-1])K.at([0,-.008,s*.172],[0,s>0?0:PI,0],.072,()=>thorn.crest(K));
  for(let i=0;i<5;i++){const a=i/5*PI*2;K.at([cos(a)*.012,.165,sin(a)*.012],[0,-a,0],1,()=>thornP(K,O,[0,0,-.35],.05,.01,-.02))}K.ball(H.sap,[0,.185,0],.017);
  for(const [x,y,a] of [[-.2,.104,.2],[-.26,.05,1.4],[-.25,-.02,1.9],[.224,.03,-1.5]])thornP(K,[x,y,0],[0,0,a],.045,.01,-.008);
 }
};

/* ================= Goanna-Fiend: the forge under the red earth. Basalt, magma, black iron, burnished copper, fire opal ================= */
const E={rock:M(0x3b302c,rock,0,.78,1),rock2:M(0x4c3a32,rock,0,.72,.75),glass:M(0x3a1608,crystal,0,.05,.45),iron:M(0x4a4444,hammered,1,.42),copper:M(0xe08a4c,metal,1,.26),gold:M(0xf4ae50,metal,1,.22),mag:M(0xff7a1c,glow,0,.3,1.1),opal:M(0xff6a14,crystal,0,.04,1.),cord:M(0x3c2620,leather,0,.7)};
const ember={
 crest(K){
  K.at(O,[PI/2,0,0],1,()=>{K.lathe(E.copper,[[.42,-.08],[.52,-.08],[.56,0],[.52,.1],[.44,.12],[.4,.06]],{seg:40,n:14});K.lathe(E.iron,[[.42,-.06],[.36,.03],[.2,.05],[.002,.05]],{seg:36,n:8})});
  K.spin(8,i=>{const L=i%2?.34:.5;K.horn(i%2?E.copper:E.glass,[0,.5,0],[0,0,i%2?.1:-.12],L,i%2?.075:.12,i%2?-.08:.16,{flat:.6});});
  K.spin(8,i=>K.tube(E.mag,[[0,.5,.03],[.02,.62,.05],[.0,.72,.02]],t=>.045*(1-t),{seg:6,rad:6}),PI/8);
  K.gem(E.opal,[0,0,.14],[PI/2,0,0],.27);K.claws(E.gold,[0,0,.12],[PI/2,0,0],.27,6);
 },
 shard(K){const g=(p,r,s,sd)=>K.at(p,r,1,()=>K.crystal(E.rock,O,O,s,s*2.1,{tip:.45,base:1,n:5,seed:sd}));g([0,-.35,0],O,.3,3);g([.14,-.2,.05],[0,0,-.6],.18,8)},
 sword(K){
  grip(K,E.cord,E.copper);K.gem(E.opal,[0,-.15,0],[PI,0,0],.027);K.claws(E.copper,[0,-.144,0],[PI,0,0],.028);
  const W=.098,step=(t,a)=>{const s=t*7+a,f=s%1;return .9+.16*f-.1*(f>.86?(f-.86)*7:0)},edge=t=>{const w=t<.76?.6+.42*t:pow((1-t)/.24,.8)*.92;return [.006*sin(t*7),W*w*step(t,.15),W*w*step(t,.6)]};
  K.blade({L:.87,y0:.145,D:.04,edge,n:58,thick:t=>1-.3*t,bands:[{u0:0,u1:.13,z0:.8,z1:.92,m:E.mag,t0:.03,t1:.9,nu:2},{u0:.13,u1:.72,z0:1.04,z1:.72,m:E.rock,nu:5,crease:16,jit:(t,q,s,f)=>.0045*(sin(Math.floor(t*11+q*2)*7.1+s*2+f)-.2)},{u0:.72,u1:1,z0:.62,z1:0,m:E.glass,nu:2,crease:14}]});
  /* copper straps bolted across the rock */
  for(const t of [.1,.36])for(const z of [-1,1]){const [c,l,r]=edge(t),y=.145+t*.87;K.tube(E.copper,[[c-l*.86,y+.03,z*.018],[c-l*.3,y,z*.047],[c+r*.3,y,z*.047],[c+r*.86,y+.03,z*.018]],.0098,{seg:16,rad:7,flat:.7});for(const k of [-.45,.45])K.ball(E.gold,[c+k*l,y+.004,z*.05],.0092,O,10)}
  for(const s of [-1,1]){K.tube(E.iron,[[0,.135,0],[s*.07,.13,0],[s*.13,.152,0],[s*.165,.215,0]],t=>.026*pow(1-t,.5)+.002,{seg:20,rad:9,flat:.85});K.horn(E.glass,[s*.09,.125,0],[0,0,s*2.4],.075,.018,-s*.02);K.ring(E.copper,[s*.075,.131,0],.0245,.006,[0,PI/2,s*.1],{seg:16,rad:6});K.tube(E.mag,[[s*.09,.146,.017],[s*.13,.16,.012],[s*.152,.19,.006]],t=>.0045*(1-t*.6),{seg:10,rad:5})}
  K.at([0,.14,.026],O,.05,()=>ember.crest(K));K.at([0,.14,-.026],[0,PI,0],.05,()=>ember.crest(K));K.ball(E.iron,[0,.138,0],[.05,.034,.028]);
 },
 shield(K){
  K.at(O,[PI/2,0,0],1,()=>{K.lathe(E.mag,[[.34,.004],[.28,.03],[.15,.052],[.002,.056]],{seg:48,n:12});K.lathe(E.iron,[[.002,-.03],[.2,-.03],[.345,-.012]],{seg:36,n:8,flip:true});K.lathe(E.copper,[[.332,-.02],[.352,-.022],[.368,-.004],[.366,.018],[.348,.028],[.334,.02]],{seg:64,n:14})});
  const R=rng(23);K.spin(8,i=>{const j=()=>(R()-.5)*.014,w=.3927-.055;/* basalt plates with the melt showing between them */
   const P=[];for(let k=0;k<=5;k++){const a=-w+2*w*k/5,r=.335+j();P.push([sin(a)*r,cos(a)*r])}for(let k=4;k>=0;k--){const a=(-w+2*w*k/4)*.92,r=.178+j()*.6;P.push([sin(a)*r,cos(a)*r])}
   K.at([0,0,.052],[-.14,0,0],1,()=>K.slab(i%2?E.rock:E.rock2,P,.034,{bev:.0085,seg:2,crease:30,z:.03}));
   K.at(O,[0,0,-PI/8],1,()=>{K.horn(E.glass,[0,.352,.002],O,.095+.03*(i%2),.03,(i%2?1:-1)*.02,{flat:.7});K.ring(E.copper,[0,.366,.002],.029,.007,[PI/2,0,0],{seg:16,rad:6});K.ball(E.gold,[0,.348,.03],.0105,O,10)});
   K.horn(E.iron,[0,.356,.002],O,.05,.022,0)});
  K.ring(E.gold,[0,0,.082],.168,.011,O);K.at([0,0,.078],O,.165,()=>ember.crest(K));
 },
 wing(K){const W=.085,step=(t,a)=>{const s=t*5+a,f=s%1;return .9+.18*f-.1*(f>.86?(f-.86)*7:0)},edge=t=>{const w=t<.7?.62+.35*t:pow((1-t)/.3,.8)*.865;return [.05*t*t,W*w*step(t,.1),W*w*step(t,.6)]};
  K.blade({L:.52,D:.036,edge,n:40,thick:t=>1-.3*t,bands:[{u0:0,u1:.14,z0:.8,z1:.92,m:E.mag,t0:.04,t1:.88,nu:2},{u0:.14,u1:.7,z0:1.04,z1:.72,m:E.rock,nu:4,crease:16,jit:(t,q,s,f)=>.004*(sin(Math.floor(t*8+q*2)*7.1+s*2+f)-.2)},{u0:.7,u1:1,z0:.62,z1:0,m:E.glass,nu:2,crease:14}]});
  for(const z of [-1,1]){const t=.3,[c,l,r]=edge(t),y=t*.52;K.tube(E.copper,[[c-l*.86,y+.02,z*.016],[c,y-.004,z*.043],[c+r*.86,y+.02,z*.016]],.009,{seg:14,rad:7,flat:.7})}},
 hub(K){K.tube(E.iron,[[-.1,-.04,0],[-.045,.022,0],[0,.032,0],[.045,.022,0],[.1,-.04,0]],t=>.02+.026*sin(PI*t),{seg:20,rad:9});K.at([0,.012,.03],O,.1,()=>ember.crest(K));K.at([0,.012,-.03],[0,PI,0],.1,()=>ember.crest(K))},
 staff(K){
  K.tube(E.iron,[[0,-.6,0],[0,0,0],[0,.6,0]],t=>.021,{seg:20,rad:6});for(const ph of [0,PI])K.tube(E.copper,helix(.0225,-.4,.42,3,70,ph),.0052,{seg:100,rad:6});
  for(const y of [-.58,-.42,0,.42,.56]){K.lathe(E.copper,[[.02,y-.018],[.03,y-.012],[.033,y],[.03,y+.012],[.02,y+.018]],{seg:22,n:10});K.ring(E.mag,[0,y+.021,0],.0225,.0032,[PI/2,0,0],{seg:18,rad:5})}
  K.crystal(E.rock,[0,-.6,0],[PI,0,0],.03,.085,{tip:.6,n:5,seed:4});
  K.lathe(E.copper,[[.022,.57],[.04,.59],[.062,.63],[.07,.665],[.056,.672],[.03,.65]],{seg:28,n:16});
  /* basalt claws round a drop of the melt */
  for(let i=0;i<6;i++)K.at([0,.645,0],[0,i/6*PI*2,0],1,()=>{K.tube(E.rock,[[.04,0,0],[.11,.055,0],[.142,.145,0],[.118,.24,0],[.055,.31,0]],t=>.029*pow(1-t,.6)+.001,{seg:18,rad:6,crease:28});K.ring(E.gold,[.112,.058,0],.028,.006,[0,0,.9],{seg:14,rad:6});if(i%2)K.horn(E.glass,[.142,.13,0],[0,0,-1.05],.075,.02,.014)});
  K.ball(E.mag,[0,.79,0],[.082,.088,.082],O,26);K.at([0,.79,0],[.3,0,.35],1,()=>K.ring(E.gold,O,.106,.0065,[PI/2,0,0],{seg:40}));
  for(let i=0;i<5;i++)K.at([0,.79,0],[i*1.7,i*2.3,0],1,()=>K.crystal(E.rock,[0,.07,0],O,.02,.026,{tip:.3,n:5,seed:i+2}));
 },
 kettle(K){
  pot(K,{body:E.rock,metal:E.copper,lid:E.iron,spout:E.copper,handle:E.iron,mod:(a,w)=>1+.008*sin(a*7+w*9)});
  for(const y of [-.082,.068])K.lathe(E.copper,[[y>0?.143:.148,y-.012],[y>0?.158:.161,y-.006],[y>0?.153:.165,y+.006],[y>0?.136:.161,y+.012]],{seg:44,n:8});
  for(let i=0;i<10;i++){const a=i/10*PI*2+.16;K.ball(E.gold,[cos(a)*.164,-.081,sin(a)*.164],.0074,O,8)}
  for(const s of [1,-1])K.at([0,-.004,s*.168],[0,s>0?0:PI,0],.074,()=>ember.crest(K));
  K.claws(E.copper,[0,.18,0],O,.024,5);K.ball(E.mag,[0,.187,0],[.021,.024,.021]);for(let i=0;i<4;i++)K.at([0,.16,0],[0,i*PI/2+.4,0],1,()=>K.horn(E.glass,[.04,.004,0],[0,0,-.35],.05,.012,-.012));
  K.tube(E.cord,[[-.2,.106,0],[-.251,.08,0],[-.262,.01,0],[-.236,-.036,0]],.0215,{seg:18,rad:10});
 }
};

/* ================= Vaelwing: wings over the strait. Layered steel feathers, silver, sapphire, white porcelain ================= */
const G={blue:M(0x3f7ed0,feather,.85,.26,.35),pale:M(0xe9f3fb,feather,.8,.24,.25),navy:M(0x274a8a,feather,.85,.3,.3),silver:M(0xe6ebf0,metal,1,.14),gold:M(0xf0c07c,metal,1,.2),gem:M(0x1478f0,crystal,0,.04,.9),air:M(0xaef2ff,glow,0,.3,.4),porc:M(0xf2f7fb,nacre,0,.12),cord:M(0x2c4470,leather,0,.6),steel:M(0xc4d2e2,metal,1,.12)};
const spiral=(r0,r1,turns,n,z,ph=0)=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=ph+t*turns*PI*2,r=r0+(r1-r0)*t;return [cos(a)*r,sin(a)*r,typeof z==='function'?z(r):z]});
const gale={
 crest(K){
  for(const s of [-1,1])for(let i=0;i<5;i++)K.at([s*.16,-.02,-.04-i*.022],[0,0,-s*(.42+i*.36)],s<0?[-1,1,1]:1,()=>K.feather([G.pale,G.blue,G.pale,G.navy,G.blue][i],1.02-i*.13,.17,{bend:.14,curl:.1,shaft:G.silver}));
  K.tube(G.silver,spiral(.1,.5,1.65,40,.09),t=>.03+.03*sin(PI*t),{seg:60,rad:8});K.tube(G.gold,spiral(.12,.4,1.2,30,.15,PI),t=>.02*(1-t*.7),{seg:36,rad:6});
  K.gem(G.gem,[0,0,.17],[PI/2,0,0],.17);K.claws(G.silver,[0,0,.15],[PI/2,0,0],.175,4);
 },
 shard(K){K.feather(G.pale,1,.2,{bend:.18,curl:.16,shaft:G.silver})},
 sword(K){
  grip(K,G.cord,G.silver,G.gold);K.gem(G.gem,[0,-.148,0],[PI,0,0],.025);K.claws(G.silver,[0,-.142,0],[PI,0,0],.026);
  const cx=t=>.105*t*t-.012*t;
  /* a slim steel edge under the wing */
  K.blade({L:.86,y0:.15,D:.022,n:40,edge:t=>[cx(t),.024*(1-t*.7),.042*sin(PI*Math.min(1,.25+t*.75))+.004],bands:[{u0:0,u1:.22,z0:1,z1:1.05,m:G.gem,t1:.94,nu:2},{u0:.22,u1:.6,z0:.95,z1:.5,m:G.silver,nu:2},{u0:.6,u1:1,z0:.5,z1:0,m:G.steel,nu:2}]});
  for(const z of [-1,1])for(let L=0;L<2;L++)for(let i=0;i<(L?8:10);i++){const t=.02+i*(L?.105:.088),y=.15+t*.8,k=1-.42*t;
   K.at([cx(t)+.006,y,z*(.0135-L*.004)],[z*.04,0,-(L?.3:.52)+.16*t],z<0?[1,1,-1]:1,()=>K.feather(L?G.pale:(i%2?G.blue:G.navy),(L?.15:.215)*k,(L?.021:.027)*k,{bend:.018,curl:.004,shaft:G.silver,split:.16}))}
  for(const z of [-1,1])for(let i=0;i<7;i++){const t=.03+i*.12,y=.15+t*.8,k=1-.45*t;K.at([cx(t)-.004,y,z*.0125],[z*.04,0,.34-.12*t],[-1,1,z],()=>K.feather(i%2?G.blue:G.pale,.13*k,.019*k,{bend:.012,shaft:G.silver}))}
  K.tube(G.silver,Array.from({length:12},(_,i)=>{const t=i/11;return [cx(t),.14+t*.85,0]}),t=>.0125*(1-t*.72),{seg:30,rad:9});
  for(const s of [-1,1]){K.tube(G.silver,[[0,.137,0],[s*.06,.122,0],[s*.115,.14,0],[s*.13,.178,0],[s*.105,.19,0],[s*.096,.168,0]],t=>.0155*pow(1-t,.55)+.0012,{seg:26,rad:8});for(let i=0;i<3;i++)K.at([s*(.05+i*.022),.13,0],[0,0,-s*(1.75-i*.3)],s<0?[-1,1,1]:1,()=>K.feather(i%2?G.pale:G.blue,.085-i*.01,.0145,{bend:.014,shaft:G.silver}))}
  for(const z of [-1,1])K.gem(G.gem,[0,.138,z*.024],[z*PI/2,0,0],.0205);K.ball(G.silver,[0,.138,0],[.034,.03,.022]);
 },
 shield(K){
  const R=rng(3);for(let L=0;L<3;L++){const n=[18,18,16][L],len=[.265,.205,.15][L],w=[.047,.042,.036][L],r0=[.205,.185,.165][L];K.spin(n,i=>K.at([0,r0,.0+L*.014],[-.1-L*.035,0,.2],1,()=>K.feather(L===2?G.pale:L?(i%2?G.blue:G.pale):(i%2?G.navy:G.blue),len*(.96+.07*R()),w,{bend:.03,curl:-.012,shaft:G.silver})),L*PI/n)}
  K.at(O,[PI/2,0,0],1,()=>{K.lathe(G.silver,[[.215,.012],[.214,.035],[.196,.052],[.17,.066],[.1,.09],[.002,.1]],{seg:60,n:24});K.lathe(M(0x20365f,leather,0,.6),[[.002,-.022],[.2,-.02],[.3,-.008]],{seg:30,n:8,flip:true});K.lathe(G.gold,[[.196,.046],[.216,.044],[.224,.053],[.214,.063],[.198,.062]],{seg:60,n:12})});
  for(let i=0;i<3;i++)K.tube(G.gold,spiral(.13,.198,.3,16,r=>.1-1.05*r*r+.004,i*PI*2/3),t=>.0062*sin(PI*Math.min(1,.12+t))+.001,{seg:22,rad:6});
  K.at([0,0,.112],O,.17,()=>gale.crest(K));
 },
 wing(K){const cx=t=>.09*t*t;K.blade({L:.5,D:.022,n:28,edge:t=>[cx(t),.026*(1-t*.7),.04*sin(PI*Math.min(1,.25+t*.75))+.004],bands:[{u0:0,u1:.22,z0:1,z1:1.05,m:G.gem,t1:.92,nu:2},{u0:.22,u1:.6,z0:.95,z1:.5,m:G.silver,nu:2},{u0:.6,u1:1,z0:.5,z1:0,m:G.steel,nu:2}]});
  for(const z of [-1,1])for(let L=0;L<2;L++)for(let i=0;i<(L?5:6);i++){const t=.06+i*(L?.17:.155),k=1-.35*t;K.at([cx(t)+.004,t*.46,z*(.0135-L*.004)],[z*.04,0,-(L?.32:.55)+.2*t],z<0?[1,1,-1]:1,()=>K.feather(L?G.pale:(i%2?G.blue:G.navy),(L?.125:.175)*k,(L?.02:.025)*k,{bend:.016,shaft:G.silver}))}
  for(const z of [-1,1])for(let i=0;i<4;i++){const t=.08+i*.2,k=1-.4*t;K.at([cx(t)-.004,t*.46,z*.0125],[z*.04,0,.36-.12*t],[-1,1,z],()=>K.feather(i%2?G.blue:G.pale,.105*k,.018*k,{shaft:G.silver}))}
  K.tube(G.silver,Array.from({length:9},(_,i)=>{const t=i/8;return [cx(t),t*.5,0]}),t=>.012*(1-t*.7),{seg:20,rad:8})},
 hub(K){K.tube(G.silver,[[-.1,-.04,0],[-.045,.02,0],[0,.03,0],[.045,.02,0],[.1,-.04,0]],t=>.014+.024*sin(PI*t),{seg:20,rad:9});K.at([0,.012,.02],O,.1,()=>gale.crest(K));K.at([0,.012,-.02],[0,PI,0],.1,()=>gale.crest(K))},
 staff(K){
  K.tube(M(0x2c4f92,enamel,0,.2),[[0,-.58,0],[0,0,0],[0,.58,0]],t=>.0195,{seg:16,rad:14});K.tube(G.silver,helix(.0215,-.54,.54,4,80),.0055,{seg:120,rad:6});
  for(const y of [-.57,-.1,.1,.55]){K.lathe(G.silver,[[.0195,y-.02],[.027,y-.014],[.031,y],[.027,y+.014],[.0195,y+.02]],{seg:22,n:10});K.ring(G.gold,[0,y,0],.031,.0035,[PI/2,0,0],{seg:20,rad:5})}
  K.crystal(G.gem,[0,-.585,0],[PI,0,0],.024,.085,{tip:.65,seed:5});K.lathe(G.silver,[[.02,.57],[.036,.59],[.05,.625],[.04,.65],[.018,.665]],{seg:24,n:14});
  /* two wings that hold a sapphire inside turning rings */
  for(const s of [-1,1])for(const z of [-1,1])for(let i=0;i<6;i++)K.at([s*.022,.66+i*.012,z*(.006+i*.003)],[z*.1,0,-s*(.3+i*.27)],[s,1,z],()=>K.feather([G.pale,G.blue,G.pale,G.navy,G.blue,G.navy][i],.33-i*.035,.042,{bend:.055,curl:.02,shaft:G.silver}));
  K.at([0,.8,0],[.25,0,.2],1,()=>K.ring(G.gold,O,.098,.0065,[0,0,0],{seg:44}));K.at([0,.8,0],[-.3,1.1,0],1,()=>K.ring(G.silver,O,.082,.0055,O,{seg:40}));
  K.crystal(G.gem,[0,.8,0],O,.042,.085,{tip:.75,seed:12,n:7});K.crystal(G.gem,[0,.8,0],[PI,0,0],.042,.07,{tip:.8,seed:12,n:7});K.tube(G.silver,[[0,.64,0],[0,.7,0],[0,.735,0]],t=>.018*(1-t)+.004,{seg:8,rad:8});
 },
 kettle(K){
  pot(K,{body:M(0x3470c4,enamel,0,.2),metal:G.silver,lid:G.porc,spout:G.silver,handle:G.silver});
  for(let i=0;i<8;i++){const a=i/8*PI*2+.39;K.at([cos(a)*.155,.062,sin(a)*.155],[0,PI/2-a,0],1,()=>K.at(O,[.75,0,PI],1,()=>{K.feather(i%2?G.pale:G.blue,.115,.043,{curl:-.014,shaft:G.silver})}))}
  for(let i=0;i<5;i++){const a=i/5*PI*2+.2;K.at([cos(a)*.169,-.062,sin(a)*.169],[0,PI/2-a,0],1,()=>K.tube(G.porc,spiral(.006,.03,1.4,20,0,PI*.8).concat([[.05,-.004,-.007],[.072,.004,-.018]]),t=>.0052*(.6+.6*sin(PI*t)),{seg:34,rad:6}))}
  for(const s of [1,-1])K.at([0,-.01,s*.182],[0,s>0?0:PI,0],.082,()=>gale.crest(K));
  K.claws(G.silver,[0,.18,0],O,.022);K.crystal(G.gem,[0,.17,0],O,.02,.07,{tip:.6,seed:6});
  for(let i=0;i<3;i++)K.at([-.2-i*.024,.1-i*.012,0],[0,0,.75+i*.3],[-1,1,1],()=>K.feather(i%2?G.blue:G.pale,.1-i*.015,.017,{bend:.012,shaft:G.silver}));
 }
};

/* ================= Maristelle: the drowned crown. Shell, pearl, living coral, aquamarine, rose gold ================= */
const C={rose:M(0xf0a890,metal,1,.2),gold:M(0xf4d08c,metal,1,.2),cor:M(0xf0566c,coral,0,.6),cor2:M(0xff9c8a,coral,0,.6),shell:M(0xffd9d2,nacre,0,.2),pearl:M(0xfff6f0,nacre,0,.07),aqua:M(0x26d8cc,crystal,0,.04,.7),sea:M(0x7dfff0,glow,0,.3,.5),teal:M(0x1c6a78,enamel,0,.2),cord:M(0x2a6470,leather,0,.6),edge:M(0xf4fbff,metal,1,.09)};
/* a scallop fan: hinge at the bottom, ribs, scalloped rim, growth bands; r about 1 */
const fan=(K,o={})=>{const n=o.ribs||11,A=1.32,ca=o.a||0xf0607a,cb=o.b||0xffe9dc,R=a=>(1.62*pow(cos(a*.72),.42))*(1+.035*abs(cos(a/A*n*PI/2)));
 for(const f of o.back===false?[1]:[1,-1])K.surf(M(0xffffff,nacre,0,.18),o.nu||66,16,(u,v)=>{const a=(u*2-1)*A,rb=pow(abs(cos(a/A*n*PI/2)),.7),s=.06+.94*v;return [sin(a)*R(a)*s,-.84+cos(a)*R(a)*s,f*(.34*pow(sin(PI*(.1+.82*v)),.8)*(1-.35*a*a/(A*A))+rb*.055*v)+(f<0?.02:0)]},{flip:f<0,crease:62,tint:(u,v)=>{const g=.5+.5*sin(v*21),e=v>.93?.6:0;return mix(ca,cb,Math.min(1,.04+.62*v*g+.2*v+e*.4))}})};
const branch=(K,m,p,r,L,w,sd=1,dep=3)=>{const R=rng(sd*77+5),go=(p,a,L,w,d)=>{const b=a+(R()-.5)*.5,z=(R()-.5)*L*.35,q=[p[0]+sin(b)*L,p[1]+cos(b)*L,p[2]+z],mid=[(p[0]+q[0])/2+(R()-.5)*L*.2,(p[1]+q[1])/2,(p[2]+q[2])/2+z*.2];K.tube(m,[p,mid,q],t=>w*(1-.32*t)+(d===0?w*.2*pow(t,4):0),{seg:7,rad:7,tint:d===0?(t=>mix(m.c,0xfff0e8,pow(t,2)*.8)):null});if(d>0){go(q,b-.42-R()*.25,L*.74,w*.7,d-1);go(q,b+.38+R()*.3,L*.7,w*.68,d-1)}};K.at(p,r,1,()=>go(O,0,L,w,dep))};
const reef={
 crest(K){fan(K,{back:false,nu:44,ribs:9});
  for(const s of [-1,1]){branch(K,C.cor,[s*.3,-.66,.04],[0,0,-s*1.05],.42,.075,s>0?3:4,2)}
  K.tube(C.rose,arc(.34,PI*.55,PI*1.45,18,.16,0,-.42),t=>.02+.05*sin(PI*t),{seg:22,rad:8});K.ball(C.pearl,[0,-.44,.4],.24,O,22);for(const s of [-1,1])K.ball(C.pearl,[s*.34,-.56,.26],.095,O,12);
  K.crystal(C.aqua,[0,-.7,.16],[PI,0,0],.12,.34,{tip:.6,seed:4})},
 shard(K){K.ball(M(0xb8fff6,crystal,0,.03,.4),O,[.34,.42,.34],O,16)},
 sword(K){
  grip(K,C.cord,C.rose,C.gold);K.ball(C.pearl,[0,-.15,0],.031,O,20);K.claws(C.rose,[0,-.144,0],[PI,0,0],.03,5);
  const W=.066,edge=t=>{const w=(1-pow(t,3.2))*W;return [.021*sin(t*PI*4)*(.4+t*.8),w,w]};
  K.blade({L:.86,y0:.145,D:.032,edge,n:66,bands:[{u0:0,u1:.24,z0:.95,z1:.72,m:C.aqua,t1:.95,nu:2,crease:20},{u0:.24,u1:.32,z0:.9,z1:.8,m:C.rose,t1:.97,nu:2},{u0:.32,u1:.74,z0:.68,z1:.5,m:C.shell,nu:3},{u0:.74,u1:1,z0:.5,z1:0,m:C.edge,nu:2}]});
  for(const z of [-1,1])for(let i=0;i<5;i++){const t=.1+i*.15,[c,w]=edge(t);K.ball(C.pearl,[c,.145+t*.86,z*.028*(1-.4*t)],.0085*(1-t*.45),O,10)}
  for(const s of [-1,1]){K.tube(C.rose,[[0,.135,0],[s*.06,.115,0],[s*.115,.13,0],[s*.135,.17,0]],t=>.018*pow(1-t,.5)+.003,{seg:18,rad:8});K.ball(C.pearl,[s*.136,.18,0],.0175,O,14);branch(K,C.cor,[s*.055,.118,0],[0,0,-s*1.35],.05,.0125,s>0?5:9,2);branch(K,C.cor2,[s*.03,.15,0],[0,0,-s*.42],.05,.0095,s>0?6:11,2)}
  for(const z of [1,-1])K.at([0,.158,z*.02],[0,z>0?0:PI,0],.05,()=>{fan(K,{back:false,nu:44,ribs:9});K.ball(C.pearl,[0,-.52,.36],.24,O,14)});
 },
 shield(K){
  K.at([0,.02,-.012],O,.365,()=>fan(K,{nu:110,ribs:15,a:0xf0546c,b:0xffe9dc}));
  const A=1.32,n=15,R=a=>1.62*pow(cos(a*.72),.42)*(1+.035*abs(cos(a/A*n*PI/2)))*.365,Y=.02-.84*.365,P=Array.from({length:91},(_,i)=>{const a=(i/90*2-1)*A;return [sin(a)*R(a)*1.004,Y+cos(a)*R(a)*1.004,.018]});K.tube(C.rose,P,.0105,{seg:160,rad:8});
  for(let i=0;i<=15;i++){const a=(i/15*2-1)*A,r=R(a)*1.02;K.ball(i%2?C.pearl:C.gold,[sin(a)*r,Y+cos(a)*r,.024],i%2?.017:.0095,O,12)}
  for(const s of [-1,1]){branch(K,C.cor,[s*.12,-.3,.03],[0,0,-s*1.5],.115,.023,s>0?3:14,3);branch(K,C.cor2,[s*.07,-.33,.05],[0,0,-s*2.1],.085,.017,s>0?8:21,2);K.tube(C.rose,[[0,-.36,.05],[s*.09,-.35,.05],[s*.15,-.29,.05],[s*.13,-.23,.06],[s*.095,-.25,.07]],t=>.0165*pow(1-t,.5)+.002,{seg:22,rad:8})}
  K.at([0,-.2,.14],O,1,()=>{K.ball(C.pearl,O,.078,O,26);K.ring(C.rose,[0,0,-.02],.083,.012,O,{seg:36});for(let i=0;i<8;i++){const a=i/8*PI*2;K.ball(C.gold,[sin(a)*.09,cos(a)*.09,-.012],.0098,O,8)}});
  K.crystal(C.aqua,[0,-.33,.07],[PI-.2,0,0],.034,.12,{tip:.6,seed:4});for(const s of [-1,1])K.crystal(C.aqua,[s*.045,-.335,.06],[PI-.2,0,s*.5],.022,.085,{tip:.6,seed:5});
 },
 wing(K){const W=.066,edge=t=>{const w=(1-pow(t,3.2))*W*(.85+.3*t);return [.02*sin(t*PI*3)+.04*t*t,w,w]};
  K.blade({L:.52,D:.032,edge,n:44,bands:[{u0:0,u1:.24,z0:.95,z1:.72,m:C.aqua,t1:.94,nu:2,crease:20},{u0:.24,u1:.32,z0:.9,z1:.8,m:C.rose,t1:.96,nu:2},{u0:.32,u1:.74,z0:.68,z1:.5,m:C.shell,nu:3},{u0:.74,u1:1,z0:.5,z1:0,m:C.edge,nu:2}]});
  branch(K,C.cor,[-.02,.05,.012],[0,0,.5],.045,.0105,7,2);branch(K,C.cor2,[.03,.06,-.012],[0,0,-.5],.045,.0095,12,2)},
 hub(K){K.tube(C.rose,[[-.1,-.04,0],[-.045,.02,0],[0,.03,0],[.045,.02,0],[.1,-.04,0]],t=>.014+.024*sin(PI*t),{seg:20,rad:9});K.at([0,.03,.018],O,.1,()=>reef.crest(K));K.at([0,.03,-.018],[0,PI,0],.1,()=>reef.crest(K))},
 staff(K){
  K.tube(C.teal,[[0,-.58,0],[0,0,0],[0,.6,0]],t=>.0195+.002*t,{seg:16,rad:14});K.tube(C.rose,helix(.0225,-.54,.5,3.5,70),.0062,{seg:110,rad:6});for(let i=0;i<9;i++){const t=(i+.5)/9,a=t*3.5*PI*2+PI;K.ball(C.pearl,[cos(a)*.024,-.54+1.04*t,sin(a)*.024],.0085,O,10)}
  for(const y of [-.57,-.02,.54]){K.lathe(C.rose,[[.0195,y-.02],[.028,y-.013],[.032,y],[.028,y+.013],[.0205,y+.02]],{seg:22,n:10})}
  K.crystal(C.aqua,[0,-.585,0],[PI,0,0],.025,.085,{tip:.65,seed:5});
  for(let i=0;i<4;i++)K.at([0,.56,0],[0,i*PI/2+.5,0],1,()=>branch(K,i%2?C.cor2:C.cor,[.015,0,0],[0,0,-.55],.05,.0125,i+4,1));
  K.at([0,.83,-.012],O,.17,()=>fan(K,{nu:66,ribs:11}));K.tube(C.rose,Array.from({length:51},(_,i)=>{const a=(i/50*2-1)*1.32,r=1.62*pow(cos(a*.72),.42)*(1+.035*abs(cos(a/1.32*11*PI/2)))*.171;return [sin(a)*r,.687+cos(a)*r,.0]}),.0066,{seg:90,rad:6});
  for(const s of [-1,1]){branch(K,C.cor,[s*.03,.655,0],[0,0,-s*1.0],.115,.0205,s>0?3:4,3)}
  K.ball(C.pearl,[0,.745,.052],.05,O,24);K.tube(C.rose,arc(.06,PI*.55,PI*1.45,18,.045,0,.748),t=>.004+.012*sin(PI*t),{seg:22,rad:8});K.lathe(C.rose,[[.02,.58],[.036,.6],[.05,.64],[.036,.662],[.015,.675]],{seg:24,n:14});
 },
 kettle(K){
  pot(K,{body:M(0xffffff,nacre,0,.16),seg:112,metal:C.rose,lid:M(0xffffff,nacre,0,.16),spout:C.rose,handle:C.cor,mod:(a,w)=>1+.085*(pow(abs(cos(a*7)),.6)-.6)*sin(PI*Math.min(1,.06+w)),lidMod:a=>1+.07*(pow(abs(cos(a*7)),.6)-.6),crease:60,tint:(a,w)=>mix(0xe84c68,0xffeadc,Math.max(0,Math.min(1,.02+.8*pow(abs(cos(a*7)),1.2)*(.35+.65*w)+.14*sin(w*26))))});
  for(let i=0;i<14;i++){const a=i/14*PI*2;K.ball(C.pearl,[cos(a)*.121,.1075,sin(a)*.121],.0088,O,10)}
  branch(K,C.cor,[-.255,.045,0],[0,0,1.1],.032,.0105,5,2);branch(K,C.cor2,[-.19,.105,0],[0,0,.25],.03,.009,9,1);branch(K,C.cor,[-.24,-.035,0],[0,0,2.1],.028,.009,6,1);
  for(const s of [1,-1])K.at([0,.02,s*.168],[0,s>0?0:PI,0],.08,()=>reef.crest(K));
  K.claws(C.rose,[0,.172,0],O,.028,5);K.ball(C.pearl,[0,.19,0],.0285,O,18);
 }
};

/* ================= Old Hoarfrost: the last winter. Clear ice, frosted silver, white birch, blue fire inside ================= */
const I={ice:M(0x8cd0ff,crystal,0,.04,.35),deep:M(0x3f98f0,crystal,0,.04,.8),clear:M(0xbfe4ff,crystal,0,.03,.22),silver:M(0xdfe9f4,hammered,1,.3),polish:M(0xeaf2fa,metal,1,.14),snow:M(0xf4faff,coral,0,.8),birch:M(0xc9d3dc,wood,0,.6),cold:M(0x9fe4ff,glow,0,.3,.5),cord:M(0x3c5a86,leather,0,.6)};
const frost={
 crest(K){
  K.spin(6,()=>{K.crystal(I.clear,[0,.1,0],O,.105,.88,{tip:.28,z:.75,seed:6});K.at([0,.0,.02],O,1,()=>{for(const s of [-1,1]){K.crystal(I.ice,[0,.46,0],[0,0,-s*.95],.06,.34,{tip:.45,z:.75,seed:8});K.crystal(I.ice,[0,.68,0],[0,0,-s*.95],.042,.2,{tip:.5,z:.75,seed:9})}})});
  K.spin(6,()=>K.crystal(I.deep,[0,.12,.02],[.18,0,0],.07,.36,{tip:.5,seed:4}),PI/6);
  K.at([0,0,.02],[PI/2,0,0],1,()=>K.lathe(I.silver,[[.2,-.06],[.25,-.05],[.27,.02],[.24,.09],[.18,.1]],{seg:6,n:10,crease:20}));K.gem(I.deep,[0,0,.17],[PI/2,0,0],.17,{n:6});
 },
 shard(K){K.crystal(I.clear,[0,-.35,0],O,.16,.95,{tip:.45,base:1,seed:6});K.crystal(I.ice,[.05,-.3,.02],[0,0,-.6],.1,.5,{tip:.5,base:1,seed:9})},
 sword(K){
  grip(K,I.cord,I.silver,I.polish);K.crystal(I.deep,[0,-.12,0],[PI,0,0],.026,.078,{tip:.6,seed:5});K.ring(I.silver,[0,-.126,0],.027,.007,[PI/2,0,0],{seg:18,rad:6});
  /* one long crystal, cut into uneven steps */
  const st=(t,a)=>{const s=t*4.2+a,f=s%1;return 1-.13*(f>.72?(f-.72)/.28:0)},edge=t=>{const w=(t<.24?.5+t*1.95:pow((1-t)/.76,.85)*.97)*.086;return [.004*sin(t*11),w*st(t,.1),w*st(t,.55)]};
  K.blade({L:.87,y0:.15,D:.046,edge,n:46,thick:t=>1-.55*t,bands:[{u0:0,u1:.2,z0:.62,z1:.5,m:I.deep,t0:.03,t1:.92,nu:1,crease:12},{u0:.2,u1:.56,z0:1,z1:.7,m:I.ice,nu:1,crease:12},{u0:.56,u1:1,z0:.7,z1:0,m:I.clear,nu:2,crease:14}]});
  const R=rng(9);for(let i=0;i<8;i++){const s=i%2?1:-1,t=.02+i*.075,[c,l,r]=edge(t);K.crystal(i%3?I.ice:I.clear,[c+s*(s<0?l:r)*.55,.15+t*.87,(R()-.5)*.03],[(R()-.5)*.5,0,-s*(.55+.3*R())],.0145+.006*R(),.095-.05*t+.03*R(),{tip:.5,seed:i+2})}
  for(const s of [-1,1]){K.tube(I.silver,[[0,.138,0],[s*.06,.13,0],[s*.115,.142,0],[s*.142,.17,0]],t=>.0205*pow(1-t,.4)+.004,{seg:16,rad:6,crease:25});K.crystal(I.ice,[s*.13,.155,0],[0,0,-s*.75],.0205,.092,{tip:.55,seed:7});K.crystal(I.clear,[s*.1,.135,.006],[0,0,-s*1.9],.014,.07,{tip:.55,seed:8});K.crystal(I.clear,[s*.055,.125,0],[0,0,-s*2.6],.0125,.055,{tip:.6,seed:3})}
  for(const z of [1,-1])K.at([0,.145,z*.026],[0,z>0?0:PI,0],.052,()=>frost.crest(K));K.ball(I.silver,[0,.14,0],[.034,.028,.024]);
 },
 shield(K){
  K.at(O,[PI/2,0,0],1,()=>{K.lathe(I.silver,[[.002,-.03],[.2,-.03],[.33,-.012]],{seg:6,n:8,flip:true,crease:20});K.lathe(M(0x5ab0f4,crystal,0,.05,.5),[[.31,0],[.24,.022],[.12,.036],[.002,.04]],{hard:1,seg:12,crease:8})});
  const R=rng(31);K.spin(6,i=>{K.crystal(I.ice,[0,.07,.03],[-.07,0,0],.098,.385,{tip:.3,z:.42,seed:6+i});K.crystal(I.clear,[0,.1,.052],[-.08,0,0],.045,.27,{tip:.4,z:.5,seed:3+i});for(const s of [-1,1])K.crystal(I.clear,[s*.05,.19,.03],[-.05,0,-s*.55],.036,.2,{tip:.42,z:.5,seed:9+i})});
  K.spin(6,i=>{K.crystal(I.deep,[0,.12,.026],[-.06,0,0],.062,.25,{tip:.35,z:.45,seed:14+i});K.tube(I.silver,[[-.135,.262,.026],[0,.302,.036],[.135,.262,.026]],.0125,{seg:10,rad:6,crease:25});K.crystal(I.clear,[(R()-.5)*.05,.3,.02],[0,0,(R()-.5)*.5],.026,.095,{tip:.5,seed:20+i});K.ball(I.polish,[0,.303,.046],.0125,O,10)},PI/6);
  K.at([0,0,.075],O,.15,()=>frost.crest(K));
 },
 wing(K){const st=(t,a)=>{const s=t*3.2+a,f=s%1;return 1-.14*(f>.72?(f-.72)/.28:0)},edge=t=>{const w=(t<.24?.55+t*1.8:pow((1-t)/.76,.85)*.98)*.078;return [.05*t*t,w*st(t,.1),w*st(t,.55)]};
  K.blade({L:.53,D:.042,edge,n:34,thick:t=>1-.55*t,bands:[{u0:0,u1:.2,z0:.62,z1:.5,m:I.deep,t0:.03,t1:.9,nu:1,crease:12},{u0:.2,u1:.56,z0:1,z1:.7,m:I.ice,nu:1,crease:12},{u0:.56,u1:1,z0:.7,z1:0,m:I.clear,nu:2,crease:14}]});
  for(let i=0;i<4;i++){const s=i%2?1:-1,t=.08+i*.13,[c,l,r]=edge(t);K.crystal(i%2?I.ice:I.clear,[c+s*(s<0?l:r)*.55,t*.53,.004*s],[.1*s,0,-s*.65],.0145,.085-.05*t,{tip:.5,seed:i+2})}},
 hub(K){K.tube(I.silver,[[-.1,-.04,0],[-.045,.02,0],[0,.03,0],[.045,.02,0],[.1,-.04,0]],t=>.016+.026*sin(PI*t),{seg:14,rad:6,crease:25});K.at([0,.012,.03],O,.095,()=>frost.crest(K));K.at([0,.012,-.03],[0,PI,0],.095,()=>frost.crest(K))},
 staff(K){
  K.tube(I.birch,[[0,-.6,0],[.005,-.15,.003],[-.004,.2,0],[0,.6,0]],t=>.021+.0025*sin(t*21),{seg:34,rad:11});K.tube(I.polish,helix(.0245,-.42,.45,3,60),.005,{seg:90,rad:6});
  for(const y of [-.56,-.4,.0,.46]){K.lathe(I.silver,[[.021,y-.02],[.031,y-.013],[.035,y],[.031,y+.013],[.021,y+.02]],{seg:6,n:8,crease:20})}
  K.crystal(I.deep,[0,-.59,0],[PI,0,0],.027,.09,{tip:.6,seed:5});K.lathe(I.silver,[[.022,.55],[.042,.575],[.06,.62],[.05,.65],[.02,.66]],{seg:6,n:12,crease:20});
  const R=rng(12);for(let i=0;i<7;i++){const a=i/7*PI*2;K.at([cos(a)*.03,.61,sin(a)*.03],[0,-a,0],1,()=>K.crystal(i%2?I.ice:I.clear,O,[0,0,-.42-.35*R()],.023+.007*R(),.17+.08*R(),{tip:.45,seed:i+2}))}
  for(let i=0;i<6;i++){const a=i/6*PI*2+.4;K.at([cos(a)*.03,.6,sin(a)*.03],[0,-a,0],1,()=>K.crystal(I.clear,O,[0,0,-1.25-.3*R()],.0135,.085+.04*R(),{tip:.5,seed:i+12}))}
  K.crystal(I.deep,[0,.62,0],O,.046,.4,{tip:.34,seed:21});K.at([0,.83,0],[.12,0,0],1,()=>{K.ring(I.polish,O,.142,.0085,[0,0,PI/6],{seg:6,rad:6});K.spin(6,()=>{K.crystal(I.clear,[0,.13,0],O,.0195,.095,{tip:.5,seed:4});for(const s of [-1,1])K.crystal(I.ice,[0,.158,0],[0,0,-s*.95],.0105,.052,{tip:.5,seed:5})})});
 },
 kettle(K){
  pot(K,{body:M(0x9cc4ea,hammered,.9,.3),metal:I.polish,lid:I.silver,spout:I.polish,handle:I.silver});
  const R=rng(6);for(let i=0;i<20;i++){const a=i/20*PI*2+R()*.2;K.crystal(i%3?I.clear:I.ice,[cos(a)*.164,.052+R()*.008,sin(a)*.164],[PI,0,0],.0105+.004*R(),.045+.065*R(),{tip:.7,seed:i+2,n:5})}
  K.lathe(I.snow,[[.163,.04],[.172,.05],[.16,.07],[.132,.096],[.112,.1]],{seg:60,n:14,mod:a=>1+.012*sin(a*7)+.008*sin(a*17),lift:(a,w)=>-(1-w)*(.012+.012*sin(a*5)+.008*sin(a*13)),crease:70});K.lathe(I.snow,[[.075,.15],[.06,.163],[.03,.174],[.002,.177]],{seg:30,n:8,mod:a=>1+.05*sin(a*6)});
  for(const s of [1,-1])K.at([0,-.022,s*.172],[0,s>0?0:PI,0],.078,()=>frost.crest(K));
  for(let i=0;i<5;i++){const a=i/5*PI*2;K.at([cos(a)*.01,.168,sin(a)*.01],[0,-a,0],1,()=>K.crystal(I.ice,O,[0,0,-.55],.0095,.048,{tip:.55,seed:i+3}))}K.crystal(I.deep,[0,.168,0],O,.0165,.082,{tip:.5,seed:8});
  for(let i=0;i<4;i++)K.crystal(I.clear,[-.215-.012*i,.098-.022*i,0],[PI,0,0],.0065,.03+.02*(i%2),{tip:.7,seed:i+4,n:5});
 }
};
const SMITH={silk,thorn,ember,gale,coral:reef,frost};
/* every form a family can take */
function sculpt(K,fam,form){
 const F=SMITH[fam];
 if(form==='boomerang'){for(const s of [0,1])K.at(O,[0,s?PI:0,0],1,()=>K.at([.03,-.022,0],[0,0,-1.02],1,()=>F.wing(K)));F.hub(K)}
 else F[form==='gem'?'shard':form](K);
}

return{SMITH,sculpt};})();
MOD['raid-elements']=(()=>{// Normal-attack effects of the raid weapons, by element (Paul, 23 Dec 2026: 'elemental vfx สวยสมจริง'):
// silk = moon thread, thorn = lightning, ember = fire, gale = wind, coral = water, frost = ice.
// Blocks: a slash sheet, a trail ribbon, a globe round a flying head, a standing sheet (crown), a mark on the floor, one instanced
// cloud of particles (flame, smoke, drops, mist, sparks...), solid shards that fly or grow out of the ground, lightning bolts, glow.
// Everything is drawn with premultiplied colour: it covers what is behind it a little and adds light, so it reads on sand and on the dark raid floor.
const PI=Math.PI,sin=Math.sin,cos=Math.cos,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const N2=`float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
uniform sampler2D NT,CT;
/* noise and cells come from the forge's small pictures (one look-up each: cheap on phones) */
float vn(vec2 x){return texture2D(NT,x*.0625).r;}
float fb(vec2 p){return texture2D(NT,p*.0625).g;}
vec3 vo(vec2 x){vec4 a=texture2D(CT,x*.125);return vec3(a.r,a.r+a.g,a.b);}
vec3 fire(float x){x=clamp(x,0.,1.);return x<.33?mix(vec3(.16,.012,.0),vec3(.86,.15,.015),x*3.):x<.66?mix(vec3(.86,.15,.015),vec3(1.,.55,.09),(x-.33)*3.):mix(vec3(1.,.55,.09),vec3(1.,.95,.66),(x-.66)*3.);}`;
/* one look per element. m = metres along the sheet, v = 0 (thin side) .. 1 (hot edge), age = 0 fresh .. 1 gone, t = seconds */
const ELEM=`vec4 elem(float m,float v,float age,float t){
#if FAM==0
 float s=0.,g=0.;for(int i=0;i<7;i++){float n=float(i),y=.14+.125*n+(.03+.10*age)*sin(m*(2.1+n*.37)+n*2.4+t*3.)+.02*sin(m*9.+n*5.);float d=abs(v-y);s+=exp(-d*d*5200.)*(.55+.45*sin(m*7.-t*11.+n*1.7));g+=exp(-d*d*300.);}
 float sh=.5+.5*sin(m*3.1-t*7.+v*5.),veil=smoothstep(.02,.85,v)*(.35+.65*fb(vec2(m*2.2-t*2.,v*7.)));float o=1.-smoothstep(.35,1.,age);
 vec3 c=mix(vec3(.46,.20,.92),vec3(.42,.93,.82),sh*.75);float dew=step(.985,h2(floor(vec2(m*26.,v*17.))))*step(.4,sin(t*14.+m*30.));
 float edge=exp(-pow((v-.93)/.045,2.));float a=(veil*.42+g*.10+edge*.55)*o;return vec4(c*a+vec3(.95,.92,1.)*(clamp(s,0.,1.4)*.55+edge*.7+dew*.9)*o,clamp(a*.9+s*.25*o,0.,.85));
#elif FAM==1
 float ft=floor(t*26.),c=0.,h=0.;for(int i=0;i<4;i++){float n=float(i),b=.90-.21*n,y=v-(b+.20*(vn(vec2(m*3.2+n*9.,ft*3.1+n))-.5)+.11*(vn(vec2(m*11.,ft*7.7+n*5.))-.5));float on=step(.24*n,h2(vec2(ft,n+3.)))*(.55+.45*vn(vec2(m*2.4+n*5.,ft)));c+=on*.010/(abs(y)+.007);h+=on*exp(-abs(y)*13.);}
 float o=1.-smoothstep(.25,.95,age),veil=smoothstep(.1,1.,v)*(.4+.6*fb(vec2(m*3.-t*4.,v*4.)));float a=(veil*.34+h*.26)*o;
 return vec4((vec3(.05,.62,.26)*(veil*.62+h*.55)+vec3(.80,1.,.72)*clamp(c*.62,0.,1.6))*o,clamp(a+c*.35*o,0.,.85));
#elif FAM==2
 vec2 p=vec2(m*1.7,(1.-v)*2.1);p+=.42*(vec2(vn(p*2.6+vec2(0.,-t*5.)),vn(p*2.6+vec2(7.,-t*4.)))-.5);float n=fb(vec2(p.x*2.1+t*.7,p.y*1.25-t*3.6)),n3=fb(p*vec2(5.,3.)+vec2(0.,-t*6.));
 float d=v*1.28+(n-.5)*1.45+(n3-.5)*.45-age*1.55-.20;float a=smoothstep(.0,.34,d),sm=smoothstep(-.42,.10,d)*(1.-a)*smoothstep(.12,.7,age)*.42*(1.-smoothstep(.75,1.,age));
 return vec4(fire(d*.92+.05)*a*1.06+vec3(.07,.05,.045)*sm,a*.80+sm);
#elif FAM==3
 float o=1.-smoothstep(.3,1.,age);float s=vn(vec2(m*1.1-t*7.,v*19.+sin(m*1.7)*1.2)),s2=vn(vec2(m*2.3-t*11.,v*43.));float ln=smoothstep(.52,.86,s)*.75+smoothstep(.62,.95,s2)*.5;
 float env=smoothstep(.0,.22,v)*(1.-smoothstep(.93,1.,v)),e1=exp(-pow((v-.90)/.035,2.)),e2=exp(-pow((v-.60-.05*sin(m*2.+t*5.))/.028,2.)),e3=exp(-pow((v-.34-.06*sin(m*1.6-t*4.))/.024,2.));
 float a=(env*.17+ln*env*.55+e1*.85+e2*.55+e3*.42)*o;vec3 c=mix(vec3(.30,.66,.95),vec3(.97,1.,1.),clamp(ln*.7+e1+e2*.6+e3*.5,0.,1.));return vec4(c*a,a*.62);
#elif FAM==4
 vec2 p=vec2(m*2.3,v*1.9);float a1=fb(p+vec2(-t*2.3,0.)),n2=fb(p*2.5+vec2(t*1.7,3.)),dx=fb(p+vec2(.07-t*2.3,0.))-a1,dy=fb(p+vec2(-t*2.3,.07))-a1;
 vec3 N=normalize(vec3(-dx*8.,-dy*8.,1.));float sp=pow(max(dot(N,normalize(vec3(.35,.62,.7))),0.),26.),e=v*1.22-(1.-a1)*.75-age*1.15+.05,a=smoothstep(.0,.10,e);
 float foam=clamp(smoothstep(.26,.0,e)*1.1+smoothstep(.60,.76,n2+v*.10)*.8+smoothstep(.90,.99,v),0.,1.)*a;vec3 c=mix(vec3(.01,.27,.38),vec3(.16,.78,.80),clamp(a1*1.35-.15+N.y*.35,0.,1.));
 c=mix(c,vec3(.93,1.,.99),foam*.88)+vec3(1.)*sp*.85*(1.-foam);float al=a*(.66+.30*foam);return vec4(c*al,al*.92);
#else
 vec2 u=vec2(m*2.3+v*2.1,v*4.6-m*1.1);u+=.35*(vec2(vn(u*1.3),vn(u*1.3+7.))-.5);vec3 w=vo(u),w2=vo(u*2.6+3.);float ln=smoothstep(.05,.0,w.y-w.x),ln2=smoothstep(.06,.0,w2.y-w2.x),d=v*1.34-.14-age*1.45+(w.z-.5)*.62,a=smoothstep(.0,.05,d),mist=fb(vec2(m*1.6-t*1.4,v*2.+t*.3));
 float fc=clamp(w.z*.60+(.5-w.x)*.55+v*.30+(w2.z-.5)*.22,0.,1.),sh=pow(.5+.5*sin(w.z*37.+m*3.4-t*5.+v*4.),10.);vec3 c=mix(vec3(.05,.26,.62),mix(vec3(.30,.66,.96),vec3(.93,.985,1.),smoothstep(.45,.95,fc)),smoothstep(.0,.55,fc))+ln*.38+ln2*.10+sh*.35;
 float hot=smoothstep(.84,.96,v);c=mix(c,vec3(1.),hot*.6);float al=a*(.50+.26*w.z+.25*ln+.3*hot);float ms=smoothstep(.30,.85,mist)*smoothstep(.0,.6,v)*(1.-smoothstep(.45,1.,age))*.55;
 float gl=step(.982,h2(floor(vec2(m*22.,v*15.))))*step(.3,sin(t*13.+m*41.))*(1.-age);return vec4(c*al+vec3(.80,.93,1.)*ms*(1.-al)+vec3(1.)*gl,clamp(al*.86+ms*.6,0.,.92));
#endif
}`;
/* marks on the floor: q = -1..1, k = life 0..1 */
const MARK=`vec4 mark(vec2 q,float k,float t,float sd){float r=length(q),a=atan(q.x,q.y),open=smoothstep(k*4.2,k*4.2-.3,r),fade=1.-smoothstep(.55,1.,k),n=fb(q*3.+sd);
#if FAM==0
 float N=13.,sa=a/6.2832*N,fa=abs(fract(sa)-.5)*2.,sec=1.-fa,rad=smoothstep(.055/max(r,.06)*.35,.0,sec)*step(.05,r)*step(r,.93);float rr=r*(1.+.10*(1.-pow(fa,1.6)))*6.6,ring=smoothstep(.115,.02,abs(fract(rr)-.5))*step(r,.90)*step(.8,rr);
 float w=clamp(rad+ring,0.,1.)*open;float gl=pow(.5+.5*sin(r*17.-t*8.+a*3.),6.);float dew=ring*rad*2.;float base=exp(-r*r*3.2)*.42*open;vec3 c=mix(vec3(.52,.28,.95),vec3(.62,1.,.90),.5+.5*sin(a*2.+r*6.-t*2.));
 return vec4((c*base+mix(c,vec3(1.),.55)*w*(.72+.6*gl)+vec3(1.)*dew*.8)*fade,(base*.7+w*.7)*fade);
#elif FAM==1
 float ft=floor(t*20.),c=0.,h=0.;for(int i=0;i<7;i++){float n=float(i),b=n*.8976+sd+.9*(vn(vec2(r*4.+n*7.,ft*.5+n))-.5)+.5*(vn(vec2(r*13.,ft+n*3.))-.5)/max(r,.25)*.5;float d=abs(sin((a-b)*.5))*2.*r;float L=.55+.42*h2(vec2(n,sd));float on=step(r,L)*step(.25,h2(vec2(ft,n)));c+=on*.0065/(d+.005)*(1.-r/L);h+=on*exp(-d*22.)*(1.-r/L);}
 float base=exp(-r*r*4.)*open,cr=smoothstep(.07,.0,vo(q*4.6+sd).y-vo(q*4.6+sd).x)*smoothstep(.95,.35,r+.3*(n-.5))*open;
 return vec4((vec3(.05,.60,.24)*(base*.42+h*.5+cr*.55*(1.-k))+vec3(.82,1.,.75)*clamp(c,0.,1.5))*fade,clamp(base*.30+cr*.62+h*.3+c*.3,0.,.8)*fade);
#elif FAM==2
 vec3 w=vo(q*4.4+sd);float c=w.y-w.x,reach=smoothstep(1.,.50,r+.7*(n-.5))*open,hot=1.-smoothstep(.12,.92,k+r*.22),cr=smoothstep(.15*(.6+hot),.0,c)*reach,gw=exp(-c*6.)*reach*hot,sc=reach*(.70-.35*r);
 float em=exp(-r*r*7.)*hot;return vec4((fire(hot*.80+.18*(1.-r))*cr*(.35+.75*hot)+vec3(.85,.17,.02)*gw*.42+fire(.75)*em*.5)*fade,clamp(sc+cr*.4,0.,.88)*fade);
#elif FAM==3
 float s=a/6.2832*3.+log(max(r,.05))*1.15-t*1.5,l=pow(abs(sin(s*PI1)),9.),l2=pow(abs(sin((s*2.+.3)*PI1)),18.);float env=smoothstep(1.,.62,r)*smoothstep(.04,.2,r)*open,d=smoothstep(.4,.8,fb(vec2(abs(a)*2.+r*4.-t*3.,r*7.)));float fr=exp(-pow((r-k*1.5)/.07,2.));
 float al=(l*.75+l2*.4+d*.20)*env+fr*.55*(1.-k);return vec4(mix(vec3(.42,.76,.98),vec3(1.),l*.8+fr)*al*fade,al*.6*fade);
#elif FAM==4
 float h=0.,g=0.;for(int i=0;i<3;i++){float c=k*(1.35-.28*float(i))-.14*float(i),d=(r-c)*(13.+4.*float(i));float e=exp(-d*d*.35)*step(0.,c+.1);h+=cos(d*1.9)*e;g+=e;}
 float pool=smoothstep(.98,.72,r+.34*(n-.5)+.18*(1.-open)),ca=vo(q*4.+vec2(t*.6,-t*.4)).x,cs=pow(smoothstep(.75,.15,abs(ca-.5)*2.),3.);float lit=clamp(h*.8,0.,1.),foam=smoothstep(.62,.80,n+.45*g*.5)*g+smoothstep(.10,.0,abs(r+.34*(n-.5)-.80))*.75;foam=clamp(foam,0.,1.)*pool;
 vec3 c=mix(vec3(.02,.36,.46),vec3(.30,.86,.86),clamp(.3+h*.4+cs*.35,0.,1.));c=mix(c,vec3(.95,1.,1.),clamp(foam+lit*.55,0.,1.));float al=pool*(.42+.45*foam+.25*lit)*open;return vec4(c*al*fade,al*.9*fade);
#else
 float s=1.0472,b=abs(mod(a+s*.5,s)-s*.5);vec2 p=vec2(cos(b),sin(b))*r;float w=.022*(1.1-r),ax=smoothstep(w+.012,w,p.y)*step(r,.94),L=.30*(1.-p.x)*step(.10,p.x)*(.6+.4*abs(sin(p.x*9.)));float sx=abs(fract((p.x-p.y*.62)*7.5)-.5),sd2=smoothstep(.17,.06,sx)*smoothstep(L+.012,L,p.y);
 float tw=smoothstep(.20,.08,abs(fract((p.x*.6+p.y*1.1)*17.)-.5))*sd2*.0;float fern=clamp(ax+sd2*.85+tw,0.,1.)*open;float rime=smoothstep(.42,.78,fb(q*8.+sd)*.75+(1.-r)*.42)*smoothstep(1.,.75,r)*open,cel=vo(q*6.+sd).z;
 float gl=step(.985,h2(floor(q*42.+sd*9.)))*step(.2,sin(t*9.+q.x*60.))*open*step(r,.9);vec3 c=mix(vec3(.45,.74,.96),vec3(.95,.99,1.),fern*.8+rime*.35*cel);float al=clamp(fern*.85+rime*.48,0.,.92);return vec4((c*al+vec3(1.)*gl*.9)*fade,al*fade);
#endif
}`;
const CODE={silk:0,thorn:1,ember:2,gale:3,coral:4,frost:5};

/* particle pictures: 4 x 4 cells of 128, red = how bright, alpha = shape. Worked out once, on first use. */
const CELL={glow:0,flame:1,smoke:2,streak:3,drop:4,bubble:5,flake:6,chip:7,feather:8,leaf:9,curl:10,glint:11,foam:12,wisp:13,ring:14,mist:15};
function atlas(T){
 const S=128,W=S*4,D=new Uint8Array(W*W*4),fr=x=>x-Math.floor(x),h=(x,y)=>fr(Math.sin(x*127.1+y*311.7)*43758.5453),n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return (h(i,j)*(1-f)+h(i+1,j)*f)*(1-g)+(h(i,j+1)*(1-f)+h(i+1,j+1)*f)*g},fb=(x,y)=>n(x,y)*.53+n(x*2.1+5,y*2.1+5)*.29+n(x*4.3+9,y*4.3+9)*.18;
 const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},ex=Math.exp,ab=Math.abs;
 const F=[
  (x,y,r)=>{const a=Math.pow(cl(1-r),2.2);return [a,a]},
  (x,y,r)=>{const w=.62*(1-.55*(y+.2))*(y>-.75?1:0),d=1-Math.hypot(x/Math.max(.12,w),(y+.12)/.92),q=fb(x*3+4,y*2.4+2);const a=cl(d*1.25+(q-.5)*1.25-.06)*ss(1,.7,r);return [cl(Math.pow(a,1.5)*1.25-.05-y*.22),Math.pow(a,1.25)]},
  (x,y,r)=>{const q=fb(x*2.6+11,y*2.6+3),a=cl((1-r)*1.25+(q-.5)*1.1)*ss(1,.7,r);return [cl(.35+.5*y+.7*(q-.4)),a*.9]},
  (x,y)=>{const a=ex(-x*x*46)*ss(1,.55,ab(y))*(.35+.65*ss(-1,.6,y));return [ex(-x*x*190)*ss(1,.4,ab(y)),a]},
  (x,y)=>{const yy=y<0?y/.62:y/.95,w=.5*(y>0?Math.pow(cl(1-y/.95),.7):1),d=y>0?ab(x)/Math.max(.02,w*1.02):Math.hypot(x/.5,yy),a=ss(1,.86,d);const hi=ex(-((x+.17)**2+(y+.10)**2)*70);return [cl(.22+.55*Math.pow(cl(d),3)+hi*1.2+.2*cl(y)),a*(.72+.28*Math.pow(cl(d),3))]},
  (x,y,r)=>{const e=ex(-(((r-.78)/.075)**2)),hi=ex(-((x+.36)**2+(y-.4)**2)*55),h2=ex(-((x-.34)**2+(y+.42)**2)*70)*.6;return [cl(e*.8+hi+h2),cl(e*.85*(0.6+.4*y)+hi+h2+ss(.8,.7,r)*.10)]},
  (x,y,r)=>{const a=Math.atan2(x,y),s=PI/3,b=ab(((a+s/2)%s+s)%s-s/2),px=cos(b)*r,py=sin(b)*r;let l=ss(.05,.018,py)*ss(.92,.88,px);for(const [q,m] of [[.36,.26],[.58,.24],[.76,.13]]){const dx=px-q,dd=ab(dx-py*.75)/1.25;l=Math.max(l,ss(.045,.015,dd)*ss(m,m-.04,py))}l=Math.max(l,ss(.14,.10,ab(r-.17)*3));return [l,l]},
  (x,y)=>{const e=[ab(x)*1.6+y*.8,-y*1.15+x*.25,ab(x)*.6-y*.2+.3],d=Math.max(...e),a=ss(.86,.80,d);return [cl(x+y*.4>.05?.35+.3*y:.8+.2*y),a*.92]},
  (x,y)=>{const c=x-.16*(1-y*y),w=.30*Math.pow(cl(cos(y*1.45)),.7)*(y>0?1:.85),d=ab(c)/Math.max(.02,w),b=.5+.5*sin((y*1.3-ab(c)*1.6)*46);return [cl(.55+.35*b+(ab(c)<.02?.4:0)-.2*d),ss(1,.85,d)*ss(.98,.9,ab(y))*(.8+.2*b)]},
  (x,y)=>{const w=.36*Math.pow(cl(1-ab(y+.08)/.92),.75),d=ab(x)/Math.max(.015,w);return [cl(.35+.5*(x>0?.6:.15)+(ab(x)<.02?.4:0)),ss(1,.88,d)]},
  (x,y,r)=>{let m=9;for(let i=0;i<=60;i++){const t=i/60,a=t*7.4,R=.12+.72*t;m=Math.min(m,Math.hypot(x-cos(a)*R*.95,y-sin(a)*R*.75))}const a=ex(-m*m*1500)+ex(-m*m*160)*.28;return [ex(-m*m*1800),cl(a)]},
  (x,y,r)=>{const a=cl(1-ab(x*y)*85-r*.95)+ex(-r*r*46)*.9;return [cl(a*1.2),cl(a)]},
  (x,y,r)=>{const q=fb(x*7+3,y*7+8),d=n(x*15+2,y*15),a=ss(.50,.62,q*.75+d*.32-.32*r)*ss(1,.7,r);return [cl(.6+.5*(q-.3)+.3*y),a]},
  (x,y,r)=>{const yy=y+.28*sin(x*2.4),s=n(x*1.1+3,yy*13+5),a=(ss(.5,.8,s)*.8+ex(-yy*yy*90)*.7)*ss(1,.35,ab(x))*ss(.62,.25,ab(yy));return [cl(a*1.1),cl(a)]},
  (x,y,r)=>{const e=ex(-(((r-.8)/.06)**2))+ex(-(((r-.72)/.16)**2))*.3;return [cl(e),cl(e)]},
  (x,y,r)=>{const q=fb(x*1.7+21,y*1.7+13),a=Math.pow(cl(1-r),1.2)*cl(.35+1.1*q);return [cl(.5+.45*y+.4*(q-.4)),a*.85]}
 ];
 for(let c=0;c<16;c++)for(let j=0;j<S;j++)for(let i=0;i<S;i++){const x=((i+.5)/S*2-1)*1.06,y=((j+.5)/S*2-1)*1.06,o=(((c>>2)*S+j)*W+(c%4)*S+i)*4,v=F[c](x,y,Math.hypot(x,y));D[o]=D[o+1]=D[o+2]=cl(v[0])*255;D[o+3]=(i<1||j<1||i>S-2||j>S-2)?0:cl(v[1])*255}
 const t=new T.DataTexture(D,W,W,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}
/* colours of the particles of an element: [bright, dark] */
const TONE={silk:{a:0xe9dcff,b:0x9a55f0,c:0x8dffe0},thorn:{a:0xeaffd8,b:0x22c55e,c:0x9dff6a},ember:{a:0xfff0b0,b:0xf0480c,c:0xffb03a},gale:{a:0xffffff,b:0x7cc8f4,c:0xc8f0ff},coral:{a:0xf4ffff,b:0x1fa6b4,c:0x8df0ea},frost:{a:0xffffff,b:0x6cb8f2,c:0xc4e8ff}};

function createArmsFx({T,scene,armory,FAMILIES}){
 const V=T.Vector3,live=[],pools={},clock={value:0};let time=0;
 const blend={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,extensions:{derivatives:true}};
 const shader=(fam,vs,fs,uniforms,o={})=>new T.ShaderMaterial({...blend,...o,defines:{FAM:CODE[fam],PI1:'3.14159265'},uniforms:{t:clock,NT:{value:armory.pics().noise},CT:{value:armory.pics().cells},...uniforms},vertexShader:vs,fragmentShader:'precision highp float;'+N2+fs});
 const PLAIN='varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 /* the way to the camera, in the scene's own space (the island scene is mirrored) */
 const eye=new V(0,.6,.8),tmp=new V(),inv=new T.Matrix4(),look=(r,s,c)=>{inv.copy(scene.matrixWorld).invert();c.getWorldDirection(tmp).negate().transformDirection(inv);eye.copy(tmp)};
 const slashGeo=new T.PlaneGeometry(1,1,52,5),flat=new T.PlaneGeometry(2,2),ball=new T.SphereGeometry(1,28,18);
 const crownGeo=(()=>{const g=new T.CylinderGeometry(1,.55,1,48,6,true),P=g.attributes.position;for(let i=0;i<P.count;i++){const y=P.getY(i)+.5,f=1+.32*y*y;P.setXYZ(i,P.getX(i)*f,y,P.getZ(i)*f)}return g})();
 const gt=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.18,'#ffffffb8');g.addColorStop(.45,'#ffffff38');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
 const RN=30;
 function ribbonGeo(){const g=new T.BufferGeometry(),P=new T.BufferAttribute(new Float32Array(RN*6),3),U=new Float32Array(RN*4),ix=[];for(let i=0;i<RN;i++){U.set([i/(RN-1),0,i/(RN-1),1],i*4);if(i<RN-1){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}g.setAttribute('position',P);g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(ix);return g}
 const MAKE={
  slash:fam=>{const m=new T.Mesh(slashGeo,shader(fam,`varying vec2 q;uniform float span,r,w,dir,k;void main(){q=uv;float a=(uv.x-.5)*span*dir;float wd=w*pow(max(0.,sin(3.14159*pow(uv.x,.8))),.6);float rr=r*(1.+.14*k)-wd*(1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(sin(a)*rr,0.,cos(a)*rr,1.);}`,
    ELEM+`varying vec2 q;uniform float k,t,span,r,s0;void main(){float f=1.-pow(1.-min(1.,k*1.75),2.2),u=q.x,on=smoothstep(f+.01,f-.05,u);if(on<=0.)discard;float age=clamp((k*1.32-u*.42-.10)*1.25,0.,1.);
     vec4 c=elem(u*span*r+s0,q.y,age,t+s0);float tip=smoothstep(0.,.10,u)*smoothstep(1.,.93,u);float head=smoothstep(f-.16,f,u)*(1.-smoothstep(.45,.62,k))*smoothstep(.35,1.,q.y);c*=on*tip*(1.-smoothstep(.86,1.,k));c.rgb+=vec3(1.,1.,1.)*head*on*tip*.55*c.a;gl_FragColor=c;}`,
    {k:{value:0},span:{value:2.4},r:{value:1.6},w:{value:.7},dir:{value:1},s0:{value:0}},{depthTest:false}));m.frustumCulled=false;m.onBeforeRender=look;return m},
  mark:fam=>{const m=new T.Mesh(flat,shader(fam,'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',MARK+'varying vec2 q;uniform float k,t,sd;void main(){if(dot(q,q)>1.)discard;gl_FragColor=mark(q,k,t,sd);}',{k:{value:0},sd:{value:0}}));m.rotation.x=-PI/2;return m},
  crown:fam=>{const m=new T.Mesh(crownGeo,shader(fam,PLAIN,ELEM+`varying vec2 q;uniform float k,t,s0;void main(){float n=vn(vec2(cos(q.x*6.2832),sin(q.x*6.2832))*2.6+s0),h=q.y/(.45+.75*n);if(h>1.)discard;vec4 c=elem(abs(q.x*2.-1.)*2.7+s0,1.-h*.92,clamp(k*1.1-.12,0.,1.),t+s0);gl_FragColor=c*(1.-smoothstep(.62,1.,k))*smoothstep(1.,.86,h);}`,{k:{value:0},s0:{value:0}}));return m},
  globe:fam=>new T.Mesh(ball,shader(fam,'varying vec3 n,o,w;void main(){o=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);w=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
    ELEM+`varying vec3 n,o,w;uniform float t,f;void main(){vec3 N=normalize(n);float z=abs(dot(N,normalize(w))),rim=pow(1.-z,2.);vec4 c=elem(abs(atan(o.x,o.z))*.8+o.y*1.4+t*1.5,FAM==2||FAM==1?clamp(.38+.62*z,0.,1.):clamp(.42+rim*.75,0.,1.),.12,t*1.2);float sp=pow(max(dot(N,normalize(vec3(-.4,.7,.6))),0.),40.);
    #if FAM==4||FAM==5
    c.rgb+=vec3(1.)*(sp+rim*.35);c.a=clamp(c.a*.75+rim*.3,0.,.9);
    #else
    c*=FAM==2||FAM==1?smoothstep(.0,.5,z)*1.05:.35+.9*rim+.35*z;
    #endif
    gl_FragColor=c*f;}`,{f:{value:1}},{side:T.FrontSide})),
  ribbon:fam=>{const m=new T.Mesh(ribbonGeo(),shader(fam,PLAIN,ELEM+'varying vec2 q;uniform float t,f,len,s0,cnt;void main(){float x=min(1.,q.x/cnt),y=1.-abs(q.y*2.-1.);vec4 c=elem(q.x*len*(FAM==1?-2.6:-1.)+t*3.+s0,FAM==0||FAM==1||FAM==3?.04+.92*q.y:.16+.80*sqrt(y),clamp(x*.95+.02,0.,1.),t+s0);gl_FragColor=c*smoothstep(0.,.16,y)*smoothstep(0.,.05,x)*smoothstep(1.,.6,x)*f;}',{f:{value:1},len:{value:2.5},s0:{value:0},cnt:{value:1}}));m.frustumCulled=false;m.userData.pts=[];m.onBeforeRender=look;return m},
  bolt:()=>{const m=new T.Mesh(ribbonGeo(),new T.ShaderMaterial({...blend,uniforms:{f:{value:1},a:{value:new T.Color()}},vertexShader:PLAIN,fragmentShader:'varying vec2 q;uniform float f;uniform vec3 a;void main(){float y=abs(q.y*2.-1.),c=smoothstep(.20,.04,y),h=pow(1.-y,2.4)*.62,e=smoothstep(0.,.04,q.x)*smoothstep(1.,.9,q.x);gl_FragColor=vec4((a*h+vec3(.93,1.,.90)*c)*f*e,(c*.8+h*.35)*f*e);}'}));m.frustumCulled=false;m.onBeforeRender=look;return m},
  light:()=>new T.Sprite(new T.SpriteMaterial({map:gt,blending:T.AdditiveBlending,transparent:true,depthWrite:false})),
  shards:fam=>{const m=new T.InstancedMesh(armory.geo(fam,'gem'),armory.material(fam),16);m.frustumCulled=false;m.castShadow=false;return m},
  boomerang:fam=>armory.make(fam,'boomerang'),crest:fam=>armory.make(fam,'crest'),gem:fam=>armory.make(fam,'gem')
 };
 const take=(k,fam='')=>{const key=k+fam,a=pools[key]||(pools[key]=[]),m=a.pop()||MAKE[k](fam);m.userData.pool=key;m.renderOrder=k==='mark'?1:k==='shards'?0:3;m.visible=true;m.traverse(x=>{x.__pxSkip=1;x.__islKeep=1});scene.add(m);return m};
 const give=m=>{scene.remove(m);m.visible=false;const k=m.userData.pool;if(k)pools[k].push(m)};
 const add=(m,life,fn,delay=0)=>{const a={m,life,t:-delay,fn};m.visible=!delay;live.push(a);return a};

 /* ---------- particles: one draw call ---------- */
 const PN=220,ps=[];let pm=null,pi=0,alive=0;
 function cloud(){if(pm)return pm;const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);for(const k of ['iP','iR','iA','iB'])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(PN*4),4).setUsage(T.DynamicDrawUsage));g.instanceCount=0;
  pm=new T.Mesh(g,new T.ShaderMaterial({...blend,uniforms:{map:{value:atlas(T)}},
   vertexShader:`attribute vec4 iP,iR,iA,iB;varying vec2 q;varying vec4 A,B;varying float er,ad;void main(){A=iA;B=iB;er=iR.z;ad=iB.w;float c=floor(iR.y+.5);q=(vec2(mod(c,4.),floor(c/4.))+position.xy*.5+.5)*.25;vec4 m=modelViewMatrix*vec4(iP.xyz,1.);
    float s=sin(iR.x),k=cos(iR.x),L=iR.w;vec2 p=position.xy*iP.w;p.y*=L;p=vec2(p.x*k-p.y*s,p.x*s+p.y*k);m.xy+=p;gl_Position=projectionMatrix*m;}`,
   fragmentShader:'uniform sampler2D map;varying vec2 q;varying vec4 A,B;varying float er,ad;void main(){vec4 x=texture2D(map,q);float a=clamp((x.a-er)/max(.04,min(.35,1.-er)),0.,1.);a=mix(x.a,a,step(.001,er))*A.a;if(a<.004)discard;vec3 c=mix(B.rgb,A.rgb,clamp(x.r-er*.35,0.,1.));gl_FragColor=vec4(c*a,a*(1.-ad));}'}));
  pm.frustumCulled=false;pm.renderOrder=4;pm.__pxSkip=pm.__islKeep=1;pm.onBeforeRender=(r,s,c)=>{look(r,s,c);view.copy(c.matrixWorldInverse).multiply(scene.matrixWorld)};return pm}
 const view=new T.Matrix4(),cA=new T.Color(),cB=new T.Color(),vd=new V();
 /* o: cell, p, v, g gravity, drag, s0 -> s1 size, life, a/b colours, op opacity, add 0..1, er erode, spin, rot, dir (points along its flight), len, up (rises), delay */
 function part(o){cloud();const i=pi=(pi+1)%PN;cA.set(o.a);cB.set(o.b);ps[i]={c:CELL[o.cell],x:o.p.x,y:o.p.y,z:o.p.z,vx:o.v?o.v.x:0,vy:o.v?o.v.y:0,vz:o.v?o.v.z:0,g:o.g||0,d:o.drag||0,s0:o.s0,s1:o.s1??o.s0,L:o.life,t:-(o.delay||0),r:cA.r,gg:cA.g,b:cA.b,r2:cB.r,g2:cB.g,b2:cB.b,op:o.op??1,ad:o.add??0,er:o.er||0,rot:o.rot??rnd(PI*2),sp:o.spin||0,dir:o.dir||0,len:o.len||1,sw:o.sway||0,fl:o.floor}}
 function stepParts(dt){if(!pm)return;let n=0;const g=pm.geometry,P=g.attributes.iP.array,R=g.attributes.iR.array,A=g.attributes.iA.array,B=g.attributes.iB.array;
  for(let i=0;i<PN;i++){const p=ps[i];if(!p)continue;p.t+=dt;if(p.t<0)continue;const k=p.t/p.L;if(k>=1){ps[i]=null;continue}
   p.vy-=p.g*dt;const f=Math.max(0,1-p.d*dt);p.vx*=f;p.vy*=f;p.vz*=f;p.x+=p.vx*dt+(p.sw?sin(p.t*5+i)*p.sw*dt:0);p.y+=p.vy*dt;p.z+=p.vz*dt+(p.sw?cos(p.t*4+i)*p.sw*dt:0);p.rot+=p.sp*dt;if(p.fl!==undefined&&p.y<p.fl){p.y=p.fl;p.vy*=-.25;p.vx*=.5;p.vz*=.5}
   let rot=p.rot;let L=p.len;if(p.dir){vd.set(p.vx,p.vy,p.vz).transformDirection(view);rot=Math.atan2(-vd.x,vd.y)+(p.dir>1?p.rot*.2:0)}
   const e=n*4,s=p.s0+(p.s1-p.s0)*(1-(1-k)*(1-k)),fade=Math.min(1,k*9)*(p.er?1-Math.max(0,(k-.8)/.2):1-Math.pow(k,2.2));P[e]=p.x;P[e+1]=p.y;P[e+2]=p.z;P[e+3]=s;R[e]=rot;R[e+1]=p.c;R[e+2]=p.er*k;R[e+3]=L;A[e]=p.r;A[e+1]=p.gg;A[e+2]=p.b;A[e+3]=p.op*fade;B[e]=p.r2;B[e+1]=p.g2;B[e+2]=p.b2;B[e+3]=p.ad;n++}
  alive=n;g.instanceCount=n;if(n){for(const k of ['iP','iR','iA','iB']){const a=g.attributes[k];a.updateRange.offset=0;a.updateRange.count=n*4;a.needsUpdate=true}if(!pm.parent)scene.add(pm)}else if(pm.parent)scene.remove(pm)}
 const at=(q,s)=>new V(q.x+rnd(-s,s),q.y+rnd(-s,s),q.z+rnd(-s,s)),out=(h,u)=>{const a=rnd(PI*2),r=h*rnd(.45,1);return new V(cos(a)*r,u*rnd(.35,1),sin(a)*r)};

 /* what each element throws off. n = how much, s = size */
 const SPRAY={
  silk(q,n,s){const c=TONE.silk;for(let i=0;i<n*1.2;i++)part({cell:'glint',p:at(q,.12*s),v:out(1.7*s,1.9*s),g:1.2,drag:2.4,s0:rnd(.05,.13)*s,s1:.02,life:rnd(.35,.75),a:0xffffff,b:i%2?c.c:c.b,add:.85,spin:rnd(-3,3)});for(let i=0;i<n*.45;i++)part({cell:'curl',p:at(q,.15*s),v:out(1.1*s,1.3*s),g:.4,drag:2.2,s0:.10*s,s1:rnd(.24,.40)*s,life:rnd(.45,.8),a:0xf6f0ff,b:i%2?c.c:c.b,op:.8,add:.35,spin:rnd(-3,3)})},
  thorn(q,n,s){const c=TONE.thorn;for(let i=0;i<n*1.5;i++)part({cell:'streak',p:at(q,.08*s),v:out(4.2*s,3.4*s),g:7,drag:1.8,s0:rnd(.05,.10)*s,s1:.02,len:2.4,life:rnd(.18,.42),a:c.a,b:c.b,add:.8,dir:1});for(let i=0;i<n*.4;i++)part({cell:'leaf',p:at(q,.12*s),v:out(2*s,2.6*s),g:4.5,drag:1.4,s0:rnd(.05,.09)*s,life:rnd(.5,.9),a:0x9ccf4a,b:0x2f5a1c,op:1,spin:rnd(-9,9)})},
  ember(q,n,s){const c=TONE.ember;for(let i=0;i<n*.75;i++)part({cell:'flame',p:at(q,.14*s),v:out(1.0*s,1.9*s),g:-2.2,drag:1.6,s0:rnd(.20,.32)*s,s1:rnd(.42,.66)*s,life:rnd(.28,.5),a:i%3?0xffac30:0xffdc78,b:i%2?0xd22a02:0x9c1600,op:.7,add:.85,er:.22,len:1.2,rot:rnd(-.5,.5),spin:rnd(-1.4,1.4)});for(let i=0;i<n*.3;i++)part({cell:'smoke',p:at(q,.18*s),v:out(.6*s,1.5*s),g:-1.2,drag:1.1,s0:.2*s,s1:rnd(.55,.85)*s,life:rnd(.6,1.0),a:0x6a5a52,b:0x241c1a,op:.34,er:.35,spin:rnd(-1,1),delay:.1});for(let i=0;i<n*1.5;i++)part({cell:'streak',p:at(q,.1*s),v:out(3.0*s,4.2*s),g:6.5,drag:1.1,s0:rnd(.022,.05)*s,s1:.01,len:1.8,life:rnd(.35,.8),a:0xfff2b8,b:c.b,add:.9,dir:1})},
  gale(q,n,s){const c=TONE.gale;for(let i=0;i<n*.8;i++)part({cell:'wisp',p:at(q,.2*s),v:out(2.4*s,1.0*s),drag:2.2,s0:rnd(.18,.28)*s,s1:rnd(.4,.7)*s,life:rnd(.25,.5),a:c.a,b:c.b,op:.7,add:.3,dir:0,spin:rnd(-4,4)});for(let i=0;i<n*.35;i++)part({cell:'feather',p:at(q,.18*s),v:out(1.7*s,2.4*s),g:2.1,drag:2.0,s0:rnd(.09,.15)*s,life:rnd(.8,1.4),a:0xffffff,b:i%2?0x3f86d8:0xa8c8e6,sway:1.2,spin:rnd(-4,4)});for(let i=0;i<n*.5;i++)part({cell:'streak',p:at(q,.2*s),v:out(4.6*s,1.4*s),drag:3,s0:.05*s,s1:.02,len:3.2,life:rnd(.16,.3),a:c.a,b:c.b,op:.75,add:.4,dir:1})},
  coral(q,n,s){const c=TONE.coral;for(let i=0;i<n*1.7;i++)part({cell:'drop',p:at(q,.1*s),v:out(2.7*s,4.4*s),g:12,drag:.4,s0:rnd(.028,.075)*s,s1:.02*s,len:1.25,life:rnd(.35,.7),a:0xffffff,b:i%3?0x1c9fb0:0x5fd8d8,op:.95,add:.12,dir:1});for(let i=0;i<n*.55;i++)part({cell:'foam',p:at(q,.16*s),v:out(1.3*s,2.0*s),g:4.5,drag:1.6,s0:.13*s,s1:rnd(.3,.52)*s,life:rnd(.3,.55),a:0xffffff,b:0x9ce8ea,op:.85,er:.7,spin:rnd(-2,2)});for(let i=0;i<n*.35;i++)part({cell:'bubble',p:at(q,.25*s),v:out(.8*s,1.2*s),g:-.8,drag:1.4,s0:rnd(.03,.05)*s,s1:rnd(.06,.11)*s,life:rnd(.6,1.1),a:0xffffff,b:0x86e6ea,op:.8,add:.3,sway:.5,rot:0})},
  frost(q,n,s){const c=TONE.frost;for(let i=0;i<n*.6;i++)part({cell:'mist',p:at(q,.2*s),v:out(1.5*s,.6*s),g:.5,drag:2.0,s0:.22*s,s1:rnd(.6,.95)*s,life:rnd(.55,.95),a:0xffffff,b:0xa8d4f4,op:.42,add:.1,spin:rnd(-.8,.8)});for(let i=0;i<n*.9;i++)part({cell:'chip',p:at(q,.1*s),v:out(2.9*s,3.6*s),g:9,drag:.7,s0:rnd(.03,.065)*s,life:rnd(.35,.7),a:0xffffff,b:0x58aef0,op:.95,add:.2,spin:rnd(-14,14)});for(let i=0;i<n*.6;i++)part({cell:'flake',p:at(q,.25*s),v:out(1.3*s,1.6*s),g:.9,drag:2.2,s0:rnd(.05,.10)*s,life:rnd(.7,1.3),a:0xffffff,b:0xc8e8ff,op:.95,add:.3,sway:.6,spin:rnd(-2,2)})}
 };
 /* a few bits left behind by something that moves */
 function drip(fam,q,s=1){const c=TONE[fam];
  if(fam==='ember'){if(Math.random()<.6)part({cell:'flame',p:at(q,.10*s),v:new V(rnd(-.5,.5),rnd(.5,1.6),rnd(-.5,.5)),g:-1.8,drag:1,s0:rnd(.12,.22)*s,s1:rnd(.18,.34)*s,life:rnd(.16,.4),a:0xffd060,b:0xf04400,op:.8,add:.8,rot:rnd(-.7,.7),len:1.3});for(let i=0;i<2;i++)part({cell:'streak',p:at(q,.12*s),v:out(1.2,2.0),g:2.4,drag:1,s0:rnd(.018,.036),s1:.008,len:1.6,life:rnd(.3,.6),a:0xfff2b8,b:c.b,add:.9,dir:1});if(Math.random()<.25)part({cell:'smoke',p:at(q,.05),v:new V(0,.7,0),drag:1,s0:.13*s,s1:.34*s,life:.6,a:0x5a4c46,b:0x241c1a,op:.24,er:.3})}
  else if(fam==='coral'){part({cell:'drop',p:at(q,.07*s),v:out(.9,1.2),g:9,s0:rnd(.022,.05),len:1.2,life:rnd(.25,.45),a:0xffffff,b:0x1c9fb0,dir:1});if(Math.random()<.4)part({cell:'foam',p:at(q,.05),v:out(.3,.4),g:2,s0:.09*s,s1:.2*s,life:.3,a:0xffffff,b:0xa8ecec,op:.7,er:.7})}
  else if(fam==='frost'){part({cell:'mist',p:at(q,.05*s),v:out(.4,.2),drag:1.6,s0:.14*s,s1:.34*s,life:rnd(.35,.6),a:0xffffff,b:0xa8d4f4,op:.36});if(Math.random()<.5)part({cell:Math.random()<.5?'flake':'glint',p:at(q,.12),v:out(.5,.5),g:.8,drag:1,s0:rnd(.035,.07),life:rnd(.4,.8),a:0xffffff,b:0xc8e8ff,add:.4,spin:2})}
  else if(fam==='gale'){part({cell:'wisp',p:at(q,.08*s),v:out(.7,.3),drag:2,s0:.15*s,s1:.32*s,life:rnd(.2,.35),a:0xffffff,b:c.b,op:.55,add:.3,spin:rnd(-3,3)});if(Math.random()<.18)part({cell:'feather',p:at(q,.1),v:out(.8,1),g:1.6,drag:2,s0:rnd(.07,.11),life:1,a:0xffffff,b:0x6aa6e0,sway:1,spin:rnd(-4,4)})}
  else if(fam==='thorn'){part({cell:'streak',p:at(q,.07*s),v:out(2.4,1.8),g:4,drag:2,s0:rnd(.03,.06),s1:.01,len:2.2,life:rnd(.12,.28),a:c.a,b:c.b,add:.8,dir:1});if(Math.random()<.16)part({cell:'leaf',p:at(q,.08),v:out(.8,.8),g:3,drag:1,s0:.055,life:.7,a:0x9ccf4a,b:0x2f5a1c,spin:rnd(-8,8)})}
  else{part({cell:'glint',p:at(q,.10*s),v:out(.5,.4),g:.5,drag:1.5,s0:rnd(.04,.09),s1:.01,life:rnd(.3,.65),a:0xffffff,b:Math.random()<.5?c.c:c.b,add:.85,spin:rnd(-3,3)})}}

 /* ---------- pieces ---------- */
 const dummy=new T.Object3D(),X=new V(),Y=new V(),Z=new V(),basis=new T.Matrix4();
 const DUR={slash:{silk:.52,thorn:.40,ember:.58,gale:.42,coral:.56,frost:.58}};
 function slash(fam,from,yaw,o){const m=take('slash',fam),u=m.material.uniforms;u.span.value=o.span||2.6;u.r.value=o.r||1.75;u.w.value=o.w||1.05;u.dir.value=o.dir||1;u.k.value=0;u.s0.value=rnd(20);m.position.copy(from);m.position.y+=o.y||.66;
  /* the plane of the cut leans towards the camera, so it never shows edge-on whichever way Kip faces; roll alternates the hits */
  Z.set(sin(yaw),0,cos(yaw));Y.set(eye.x,eye.y+(o.flat?3:.75),eye.z).normalize();X.crossVectors(Y,Z).normalize();Z.crossVectors(X,Y).normalize();basis.makeBasis(X,Y,Z);m.quaternion.setFromRotationMatrix(basis);if(o.roll)m.rotateZ(o.roll);
  const q=new V();let was=0;add(m,(o.life||1)*DUR.slash[fam],k=>{u.k.value=k;const f=1-Math.pow(1-Math.min(1,k*1.75),2.2);while(was<f&&was<.98){was+=o.thin?.12:.065;const a=(was-.5)*u.span.value*u.dir.value,r=u.r.value*rnd(.82,1.02);q.set(sin(a)*r,0,cos(a)*r).applyQuaternion(m.quaternion).add(m.position);drip(fam,q,o.thin?.8:1.15)}},o.delay)}
 function ground(fam,p,r,life=.9,delay=0){const m=take('mark',fam),u=m.material.uniforms;u.k.value=0;u.sd.value=rnd(40);m.position.copy(p);m.position.y+=.15;m.rotation.z=rnd(PI*2);m.scale.setScalar(r);add(m,life,k=>{u.k.value=k},delay)}
 function light(c,p,s,life=.22,o=1,delay=0){const m=take('light');m.material.color.set(c);m.position.copy(p);add(m,life,k=>{m.scale.setScalar(s*(.55+.75*k));m.material.opacity=o*(1-k)*(1-k)},delay);return m}
 function crown(fam,p,s,h=1,life=.5){const m=take('crown',fam),u=m.material.uniforms;u.s0.value=rnd(30);m.position.copy(p);m.position.y+=.08;m.rotation.y=rnd(6);add(m,life,k=>{const e=1-Math.pow(1-k,3);u.k.value=k;m.scale.set((.32+.78*e)*s,(.25+.95*sin(PI*Math.min(1,k*.9+.12)))*h,(.32+.78*e)*s);if(fam==='gale')m.rotation.y+=.22})}
 /* pieces that fly off and drop */
 function fly(fam,p,n,s=1){const m=take('shards',fam),L=[],light_=fam==='gale';for(let i=0;i<16;i++)L.push({v:out(2.7*s,(light_?2.6:3.8)*s),p:new V(),a:rnd(6),b:rnd(6),w:rnd(-11,11),s:i<n?rnd(.07,.14)*s*(fam==='coral'?.55:light_?1.7:1):0});m.position.copy(p);let was=0;const life=light_?1:.72,low=-p.y+.06+(p.f||0);
  add(m,life,k=>{const dt=(k-was)*life;was=k;L.forEach((q,i)=>{q.v.y-=(light_?3.2:11)*dt;if(light_)q.v.multiplyScalar(1-1.6*dt);q.p.addScaledVector(q.v,dt);q.a+=q.w*dt;q.b+=q.w*.6*dt;dummy.position.copy(q.p);dummy.rotation.set(q.a,q.b,q.a*.5);dummy.scale.setScalar(Math.max(1e-4,q.s*Math.min(1,(1-k)*3)));dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.instanceMatrix.needsUpdate=true})}
 /* spikes that burst out of the ground and sink again: ice, thorns, amethyst, basalt */
 function grow(fam,p,n,r,h,life=.95){const m=take('shards',fam),L=[];for(let i=0;i<16;i++){const a=i/n*PI*2+rnd(-.25,.25),c=i%3===0?.35:1,d=r*c*rnd(.6,1);L.push({x:cos(a)*d,z:sin(a)*d,a,l:.22+.38*c*rnd(.6,1.2),h:i<n?h*(1.25-.5*c)*rnd(.7,1.15):0,d:c*.05+rnd(.05),y:rnd(6)})}m.position.copy(p);
  add(m,life,k=>{const t=k*life;L.forEach((q,i)=>{let e=Math.max(0,Math.min(1,(t-q.d)/.11));e=e<1?1-Math.pow(1-e,3)*(1+1.6*e):1;const off=Math.max(0,(k-.68)/.32),g=q.h*e*(1-off*off);dummy.position.set(q.x,.1+g*.36-off*.12,q.z);dummy.rotation.set(sin(q.a)*q.l,0,-cos(q.a)*q.l,'XYZ');dummy.rotateY(q.y);dummy.scale.set(Math.max(1e-4,q.h*.85*e*(1-off*.6)),Math.max(1e-4,g),Math.max(1e-4,q.h*.85*e*(1-off*.6)));dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.instanceMatrix.needsUpdate=true})}
 /* a lightning bolt between two points; its path is new every few frames */
 function strip(rb,pts,wide,taper){const P=rb.geometry.attributes.position;for(let i=0;i<RN;i++){const c=pts[Math.min(i,pts.length-1)],n=pts[Math.min(i+1,pts.length-1)],o=pts[Math.max(0,Math.min(i-1,pts.length-1))],x=o.x-n.x,y=o.y-n.y,z=o.z-n.z;let a=y*eye.z-z*eye.y,b=z*eye.x-x*eye.z,d=x*eye.y-y*eye.x;const l=Math.hypot(a,b,d)||1,w=wide*(1-i/RN*taper)/l;a*=w;b*=w;d*=w;P.setXYZ(i*2,c.x+a,c.y+b,c.z+d);P.setXYZ(i*2+1,c.x-a,c.y-b,c.z-d)}P.needsUpdate=true}
 const boltPts=Array.from({length:RN},()=>new V());
 function bolt(a,b,w=.10,life=.22,delay=0,rough=.16){const m=take('bolt'),A=a.clone(),B=b.clone(),len=Math.min(1.25,A.distanceTo(B));m.material.uniforms.a.value.set(0x23d868);let nx=0;m.position.set(0,0,0);add(m,life,k=>{const t=k*life;if(t>=nx){nx=t+.045;let ox=0,oy=0,oz=0;for(let i=0;i<RN;i++){const f=i/(RN-1),e=sin(PI*f)*len*rough;ox=ox*.62+rnd(-1,1)*.62;oy=oy*.62+rnd(-1,1)*.62;oz=oz*.62+rnd(-1,1)*.62;boltPts[i].copy(A).lerp(B,f);boltPts[i].x+=ox*e;boltPts[i].y+=oy*e;boltPts[i].z+=oz*e}strip(m,boltPts,w,.5)}m.material.uniforms.f.value=(1-k*k)*(.65+.35*Math.random())},delay)}
 function follow(rb,wide){const u=rb.material.uniforms;u.f.value=1;u.s0.value=rnd(20);rb.userData.pts.length=0;rb.position.set(0,0,0);return (q,more)=>{const L=rb.userData.pts;L.unshift(L.length>=RN?L.pop().copy(q):q.clone());if(!more){u.cnt.value=Math.max(.05,(L.length-1)/(RN-1));strip(rb,L,wide,.55)}}}
 const ease=(rb,life,tail)=>add(rb,life+tail,k=>{rb.material.uniforms.f.value=1-Math.max(0,k*(life+tail)-life)/tail});

 /* what a hit looks like. p = the floor under it, o.s = size, o.f = strength of the finisher */
 function impact(fam,p,o={}){const s=o.s||1,q=p.clone();q.y+=o.y??.62;const c=TONE[fam],F=FAMILIES[fam];light(c.a,q,1.25*s,.16,.75);light(F.a,q,2.3*s,.30,.42);part({cell:'glint',p:q,s0:.18*s,s1:.75*s,life:.16,a:0xffffff,b:F.a,add:.9,rot:rnd(-.3,.3)});part({cell:'ring',p:q,s0:.15*s,s1:.95*s,life:.24,a:c.a,b:F.a,op:.55,add:.6});
  ground(fam,p,(o.r||1.15)*s,o.life||.95);SPRAY[fam](q,o.n||8,s);
  if(fam==='frost'){grow(fam,p,o.f?13:8,.52*s,.62*s*(o.f?1.25:1));fly(fam,q,o.f?9:5,s)}
  else if(fam==='thorn'){grow(fam,p,o.f?13:8,.56*s,.58*s*(o.f?1.25:1),.85);for(let i=0;i<(o.f?5:3);i++){const a=rnd(PI*2),r=rnd(.55,1.05)*s;bolt(q,new V(p.x+cos(a)*r,p.y+.16,p.z+sin(a)*r),.075*s,rnd(.14,.26),i*.03,.2)}}
  else if(fam==='silk'){grow(fam,p,o.f?11:6,.48*s,.46*s*(o.f?1.25:1));if(o.f)fly(fam,q,7,s)}
  else if(fam==='ember'){fly(fam,q,o.f?11:6,s);crown(fam,p,.95*s,.95*s*(o.f?1.3:1),.55)}
  else if(fam==='coral'){crown(fam,p,1.0*s,.85*s*(o.f?1.35:1),.55);fly(fam,q,o.f?12:7,s)}
  else{crown(fam,p,1.05*s,1.05*s*(o.f?1.4:1),.55);fly(fam,q,o.f?8:4,s)}}

 /* big = a boss: the hit shows on the side Kip strikes from, and larger, so the body does not hide it */
 const face=(from,to,big)=>{const q=to.clone(),x=from.x-to.x,z=from.z-to.z,l=Math.hypot(x,z)||1,d=Math.min(l*.6,big?1.7:.25);q.x+=x/l*d;q.z+=z/l*d;return q};
 const S=(s,big)=>big?s*1.4:s;
 let boomOut=0;
 const api={
  /* job 0: three-hit chain: left, right, then a crossed cut and a turn right round */
  slash(fam,from,to,step=0,big=false){const yaw=Math.atan2(to.x-from.x,to.z-from.z);
   if(step===0)slash(fam,from,yaw,{dir:1,roll:.22});else if(step===1)slash(fam,from,yaw,{dir:-1,roll:-.22,r:1.85});
   else{slash(fam,from,yaw,{dir:1,roll:.42,r:2.05,w:1.1,span:2.9});slash(fam,from,yaw,{dir:-1,roll:-.42,r:2.05,w:1.1,span:2.9,delay:.06});slash(fam,from,yaw,{dir:1,r:2.3,w:.62,span:6.1,life:1.1,delay:.1,y:.3,flat:1,thin:1})}
   if(fam==='thorn'){const a=from.clone(),b=to.clone();a.y+=.9;b.y+=.7;for(let i=0;i<(step===2?3:1);i++)bolt(a,b,.085,.2,i*.05)}
   impact(fam,face(from,to,big),step===2?{s:S(1.3,big),n:13,f:1,r:1.35,life:1.15}:{s:S(.95,big),n:7});},
  /* job 1: the boomerang itself flies out on a curve, cuts, and comes back to the paw */
  boomerang(fam,from,to,get,big=false){const m=take('boomerang',fam),r1=take('ribbon',fam),r2=take('ribbon',fam),f1=follow(r1,.24),f2=follow(r2,.12);r2.material.uniforms.len.value=4;
   const a=from.clone(),b=to.clone();a.y+=.75;b.y+=.8;const d=b.clone().sub(a),len=Math.hypot(d.x,d.z)||1,sx=-d.z/len,sz=d.x/len,go=Math.max(.13,Math.min(.28,len/30)),back=go*1.5+.08,life=go+back;let hit=0;boomOut++;const q=new V(),tip=new V(),tip2=new V();m.scale.setScalar(1.25);let was=0,dr=0;
   const where=t=>{let bow;if(t<go){const f=t/go;q.copy(a).lerp(b,f);bow=sin(PI*f)*Math.min(1.5,len*.2)}else{const f=(t-go)/back,h=get?get():from;tip.copy(h);tip.y+=.75;q.copy(b).lerp(tip,f*f*(3-2*f));bow=-sin(PI*f)*Math.min(2.1,len*.3)}q.x+=sx*bow;q.z+=sz*bow;return q};
   add(m,life,k=>{const t=k*life;if(!hit&&t>=go){hit=1;impact(fam,face(from,to,big),{s:S(.95,big),n:8});if(fam==='thorn')bolt(a,b,.08,.18)}
    const n=Math.max(1,Math.min(8,Math.ceil((t-was)/.011)));for(let i=1;i<=n;i++){const g=was+(t-was)*i/n,w=g*34;where(g);f1(q,i<n);f2(tip2.set(q.x+cos(w)*.46,q.y,q.z+sin(w)*.46),i<n);if((dr+=1)%2===0)drip(fam,tip2,.8)}was=t;m.position.copy(q);m.rotation.set(-PI/2+.28,0,t*34)}).end=()=>{boomOut=Math.max(0,boomOut-1);light(TONE[fam].a,q,.7,.14,.6);SPRAY[fam](q,2,.5)};
   ease(r1,life,.24);ease(r2,life,.24);light(FAMILIES[fam].a,a,1.0,.16,.6)},
  get flying(){return boomOut>0},
  /* job 2: the family's sign inside a globe of its element, two threads of it winding round the path */
  orb(fam,from,to,big=false){const m=take('crest',fam),g=take('globe',fam),h=take('light'),r1=take('ribbon',fam),r2=take('ribbon',fam),f1=follow(r1,.17),f2=follow(r2,.17);
   const a=from.clone(),b=to.clone();a.y+=1.25;b.y+=.8;const d=b.clone().sub(a),len=d.length()||1,life=Math.max(.2,Math.min(.44,len/22)),fl=Math.hypot(d.x,d.z)||1,hx=-d.z/fl,hz=d.x/fl,q=new V(),w=new V();let was=0;
   m.scale.setScalar(.19);g.scale.setScalar(.31);g.material.uniforms.f.value=1;h.material.color.set(FAMILIES[fam].a);h.material.opacity=.55;h.scale.setScalar(1.35);light(TONE[fam].a,a,1.0,.18,.7);SPRAY[fam](a,3,.55);
   add(m,life,k=>{for(let i=3;i>=0;i--){const e=was+(k-was)*(1-i/4),s=e*13;q.copy(a).lerp(b,e);q.y+=sin(PI*e)*.35;w.set(q.x+hx*cos(s)*.33,q.y+sin(s)*.33,q.z+hz*cos(s)*.33);f1(w,i);w.set(q.x-hx*cos(s)*.33,q.y-sin(s)*.33,q.z-hz*cos(s)*.33);f2(w,i);if(i%2===0)drip(fam,q,1.1)}was=k;q.copy(a).lerp(b,k);q.y+=sin(PI*k)*.35;m.position.copy(q);m.rotation.set(-.5,0,k*9);g.position.copy(q);g.rotation.set(k*5,k*7,0);h.position.copy(q)}).end=()=>impact(fam,face(from,to,big),{s:S(1.12,big),n:10,r:1.25,life:1.05});
   add(g,life,()=>{});add(h,life,()=>{});ease(r1,life,.26);ease(r2,life,.26)},
  /* job 3: a globe of the element from the kettle; scene.js moves it (its own cup flight), or `pour` flies it alone for the lab */
  drop(fam){const m=take('gem',fam),g=take('globe',fam),h=take('light'),rb=take('ribbon',fam),f=follow(rb,.22);m.scale.setScalar(.16);g.scale.setScalar(.19);g.material.uniforms.f.value=1;h.material.color.set(FAMILIES[fam].a);h.material.opacity=.5;h.scale.setScalar(1);let done=0,s=0;
   const A=add(m,9,()=>{}),G=add(g,9,()=>{}),B=add(h,9,()=>{}),D=add(rb,9,()=>{});
   return {move(q){if(done)return;s+=.4;m.position.copy(q);m.rotation.set(s,s*.7,0);g.position.copy(q);g.rotation.set(s*.6,s,0);h.position.copy(q);f(q);drip(fam,q,.95)},
    hit(q,from,big){if(done)return;done=1;A.t=B.t=G.t=9;D.life=.24;D.t=0;D.fn=k=>{rb.material.uniforms.f.value=1-k};if(q)api.splash(fam,from?face(from,q,big):q,big?1.35:1)}}},
  splash(fam,to,big=1){crown(fam,to,1.15*big,1.2*big,.62);impact(fam,to,{s:1.05*big,n:10,r:1.25,y:.4,life:1.05})},
  pour(fam,from,to){const d=api.drop(fam),a=from.clone(),b=to.clone();a.y+=1;b.y+=.76;const life=.16+a.distanceTo(b)*.041,q=new V(),g=take('light');g.material.opacity=0;add(g,life,k=>{q.copy(a).lerp(b,k);q.y+=4*k*(1-k)*.85;d.move(q)}).end=()=>d.hit(to)},
  attack(fam,job,from,to,step,get,big){if(job===0)api.slash(fam,from,to,step,big);else if(job===1)api.boomerang(fam,from,to,get,big);else if(job===2)api.orb(fam,from,to,big);else api.pour(fam,from,to)},
  update(dt){time+=dt;clock.value=time%600;stepParts(dt);for(let i=live.length-1;i>=0;i--){const a=live[i];if(!a)continue;a.t+=dt;if(a.t<0)continue;a.m.visible=true;const k=Math.min(1,a.t/a.life);a.fn(k);if(k>=1){live.splice(i,1);give(a.m);if(a.end)a.end()}}},
  reset(){for(const a of live.splice(0))give(a.m);ps.length=0;if(pm){pm.geometry.instanceCount=0;if(pm.parent)scene.remove(pm)}boomOut=0},
  /* draw every kind once, tiny, so the first real hit does not wait for shaders and pictures */
  warm(fam,p,job=-1){for(const k of ['slash','mark','light','ribbon','crown','globe','shards','boomerang','crest','gem','bolt']){if(job>=0&&(k==='slash'&&job!==0||k==='boomerang'&&job!==1||k==='crest'&&job!==2||k==='gem'&&job!==3||k==='globe'&&job<2||k==='ribbon'&&job<1||k==='bolt'&&fam!=='thorn'))continue;const m=take(k,k==='light'||k==='bolt'?'':fam);m.position.copy(p);m.scale.setScalar(.001);add(m,.12,()=>{}).end=()=>m.scale.setScalar(1)}part({cell:'glow',p,s0:.001,life:.12,a:0,b:0,op:.01});return FAMILIES[fam]},
  count:()=>live.length,parts:()=>alive
 };
 return api;
}

return{createArmsFx};})();
MOD['item-smith']=(()=>{// The mock-up's own gear: five staffs, cloaks, charms and rings, sculpted with the raid weapon forge.
const {M,KIND}=MOD['raid-forge'];
const PI=Math.PI,sin=Math.sin,cos=Math.cos,O=[0,0,0],{metal,hammered,wood,leather,rock,crystal,nacre,enamel,feather,glow,coral}=KIND;
const arc=(r,a0,a1,n,z=0,cx=0,cy=0)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return [cx+sin(a)*r,cy+cos(a)*r,z]});
const helix=(r,y0,y1,turns,n=40,ph=0)=>Array.from({length:n+1},(_,i)=>{const t=i/n,a=ph+t*turns*PI*2,R=typeof r==='function'?r(t):r;return [cos(a)*R,y0+(y1-y0)*t,sin(a)*R]});
const hex=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const f=s=>{const x=a>>s&255,y=b>>s&255;return Math.round(x+(y-x)*t)<<s};return f(16)|f(8)|f(0)};
const G={gold:M(0xf0c060,metal,1,.18),brass:M(0xc99a4a,hammered,1,.30),silver:M(0xe6ecf4,metal,1,.14),dark:M(0x3a4056,metal,1,.26),pine:M(0x8a5e3a,wood,0,.62,0),bark:M(0x5e4028,wood,0,.72,0),ebony:M(0x2c2430,wood,0,.34,0),navy:M(0x1c2350,enamel,0,.14),leaf:M(0x5fa04a,leather,0,.6),leafd:M(0x2f6a3a,leather,0,.6),cord:M(0xb08a5a,leather,0,.8),hide:M(0x6a4128,leather,0,.62),aqua:M(0x58d6e8,crystal,0,.04,.35),ice:M(0xbfeaff,crystal,0,.03,.35),moon:M(0xdfe6ff,nacre,0,.12),pearl:M(0xfff4ec,nacre,0,.10),violet:M(0x9a6af0,crystal,0,.05,.4),amber:M(0xffb84a,crystal,0,.05,.5),star:M(0xfff0b0,glow,0,.2,1),glowb:M(0xbfe4ff,glow,0,.2,1),red:M(0xd8402f,enamel,0,.16),blue:M(0x3a6ad0,enamel,0,.16),face:M(0xfff8e8,enamel,0,.30),shell:M(0xffd8cc,nacre,0,.22),cloth:c=>M(c,enamel,0,.95)};
const star=(K,m,p,s,z=.4,n=5)=>K.at(p,O,s,()=>{const L=[];for(let i=0;i<n*2;i++){const a=i/n*PI,r=i%2?.44:1;L.push([sin(a)*r,cos(a)*r])}K.slab(m,L,z,{bev:.13,crease:20})});
const bands=(K,m,ys,r=.0245)=>ys.forEach(y=>[-.012,.012].forEach(d=>K.ring(m,[0,y+d,0],r,.0058,[PI/2,0,0],{seg:22,rad:6})));
const staff=[
 K=>{/* pine */K.tube(G.pine,[[.012,-.66,0],[-.012,-.25,.006],[.014,.2,0],[-.006,.62,0],[.016,.78,0]],t=>.024+.005*sin(t*17)-.004*t,{seg:44,rad:11});K.tube(G.pine,[[.010,.70,0],[.075,.80,.01],[.10,.90,0],[.065,.985,0]],t=>.017*(1-t*.55),{seg:18,rad:8});K.tube(G.pine,[[.004,.70,0],[-.06,.80,-.01],[-.085,.90,0],[-.05,.98,0]],t=>.016*(1-t*.55),{seg:18,rad:8});
  K.tube(G.hide,helix(.0275,-.14,.10,9,90),.0058,{seg:120,rad:6});K.tube(G.cord,helix(.029,.56,.69,5,60),.0050,{seg:80,rad:6});
  /* cone between the forks */K.at([.006,.80,0],O,1,()=>{K.ball(G.bark,[0,.055,0],[.043,.068,.043],O,14);for(let i=0;i<46;i++){const t=i/46,a=i*2.4,y=t*.13-.008,r=.050*Math.pow(sin(PI*(.12+t*.80)),.75);K.at([cos(a)*r,y,sin(a)*r],[0,-a,-.62+t*.5],1,()=>K.ball(M(hex(0x9a683c,0xd09a5c,t),wood,0,.6,0),O,[.0165,.0052,.0125],O,8))}});
  const sprig=(p,r,s)=>K.at(p,r,s,()=>{K.tube(G.bark,[[0,0,0],[.02,.09,0],[.05,.17,0]],.0036,{seg:8,rad:5});for(let i=0;i<34;i++){const t=i/34,a=i*2.4,q=[.02*t*2.3,.17*t+.012,0];K.tube(i%3?G.leaf:G.leafd,[q,[q[0]+cos(a)*.026+.008,q[1]+.036,sin(a)*.026],[q[0]+cos(a)*.046+.02,q[1]+.062,sin(a)*.046]],t=>.0030*(1-t*.8),{seg:5,rad:4})}});sprig([.028,.70,.02],[0,0,-1.15],1.0);sprig([-.018,.67,.02],[0,PI,-1.0],.9);},
 K=>{/* fern vine */K.tube(G.bark,[[-.010,-.66,0],[.012,-.2,0],[-.010,.25,0],[.004,.62,0]],t=>.0215+.003*sin(t*22),{seg:40,rad:11});K.tube(G.leafd,helix(t=>.0265+.004*t,-.60,.60,4.6,90),.0072,{seg:120,rad:7});
  /* fiddlehead */const sp=[];for(let i=0;i<=64;i++){const t=i/64,a=t*PI*3.7,r=.150*(1-t*.86);sp.push([r*sin(a)*1+.0,.80-.0+r*-cos(a)*1+.0,.01*t])}K.tube(G.leaf,[[.004,.56,0],[-.012,.605,0],...sp],t=>.0205*(1-t*.62),{seg:96,rad:9});for(let i=0;i<22;i++){const t=.04+i/22*.60,a=t*PI*3.7,r=.150*(1-t*.86);K.at([sin(a)*r,.80-cos(a)*r,0],[0,0,PI-a],1,()=>K.feather(i%2?G.leaf:G.leafd,.060*(1-t*.5),.017,{curl:.012,split:0}))}
  K.ball(G.star,[0,.80,.005],.026,O,14);for(const [y,a,s] of[[-.42,.4,1],[-.20,2.8,1.1],[.03,1.2,1],[.24,4.1,1.1],[.42,.2,1]])K.at([cos(a)*.026,y,sin(a)*.026+.004],[0,-a,-.9],s,()=>K.feather(G.leaf,.115,.030,{curl:.02,split:0}));K.crystal(M(0x8df07a,crystal,0,.05,.4),[0,-.65,0],[PI,0,0],.02,.07,{tip:.6,seed:4});},
 K=>{/* lake */K.tube(M(0x9fb6c8,wood,0,.45,0),[[0,-.62,0],[.006,-.1,0],[-.005,.3,0],[0,.60,0]],t=>.0205+.002*t,{seg:34,rad:12});K.tube(G.silver,helix(.0235,-.55,.55,3,80),.0042,{seg:110,rad:6});bands(K,G.silver,[-.58,-.14,.12,.56]);
  /* wave crook */const c=[];for(let i=0;i<=40;i++){const t=i/40,a=-PI*.5-t*PI*1.62;c.push([cos(a)*.128*(1-t*.22)*-1+.0,.815+sin(a)*.150*(1-t*.22),0])}K.tube(G.silver,[[0,.58,0],[.004,.63,0],...c],t=>.021*(1-t*.6),{seg:64,rad:9});for(let i=0;i<5;i++){const t=.18+i*.15,a=-PI*.5-t*PI*1.62;K.horn(G.silver,[-cos(a)*.128*(1-t*.22),.815+sin(a)*.150*(1-t*.22),0],[0,0,-(PI/2-a)+PI],.07-.007*i,.012,.035,{seg:9})}
  K.crystal(G.aqua,[.0,.735,0],O,.044,.165,{tip:.45,seed:7,base:1});K.crystal(G.aqua,[-.036,.735,.012],[0,0,.32],.021,.092,{tip:.5,seed:3});K.crystal(G.aqua,[.038,.735,.012],[0,0,-.30],.022,.10,{tip:.5,seed:9});K.ring(G.silver,[0,.735,0],.052,.0075,[PI/2,0,0]);for(const [x,y,s] of[[.115,.93,.017],[-.125,.72,.014],[.0,.985,.012]])K.pearl(G.pearl,[x,y,.02],s);K.lathe(G.silver,[[.022,-.60],[.030,-.625],[.018,-.66],[.004,-.69]],{seg:24});},
 K=>{/* moonlight */K.tube(G.ebony,[[0,-.62,0],[0,0,0],[0,.60,0]],t=>.020+.002*t,{seg:30,rad:12});K.tube(G.silver,helix(.0235,-.05,.52,-4,80),.0036,{seg:110,rad:6});bands(K,G.silver,[-.58,-.10,.10,.55]);K.lathe(G.silver,[[.020,.55],[.036,.585],[.030,.62],[.014,.645]],{seg:26});
  /* crescent */const L=[],n=44;for(let i=0;i<=n;i++){const a=-.62+i/n*(PI*2-1.55)+.72;L.push([sin(a)*.205,cos(a)*.205])}for(let i=n;i>=0;i--){const a=-.62+i/n*(PI*2-1.55)+.72;const k=sin(i/n*PI);L.push([sin(a)*(.205-.078*k)+.012*k,cos(a)*(.205-.078*k)+.010*k])}K.at([-.0,.835,0],[0,0,-.42],1,()=>K.slab(G.silver,L,.036,{bev:.012,crease:36}));for(let i=0;i<9;i++){const a=.40+i*.52;K.ball(G.moon,[sin(a+.42)*.170,.835+cos(a+.42)*.170,.020],.0085-.0004*i,O,10)}
  K.tube(G.silver,[[.05,.995,0],[.035,.945,0],[.018,.915,0]],.0030,{seg:8,rad:5});K.claws(G.silver,[.016,.852,0],O,.043,5);K.ball(M(0xcfd8ff,nacre,0,.08,.25),[.016,.852,0],.046,O,24);K.ball(G.glowb,[.016,.852,0],.020,O,10);star(K,G.star,[.108,.79,.01],.024);star(K,G.star,[.082,.725,.01],.016);for(const s of[-1,1]){K.tube(G.silver,[[s*.03,.60,0],[s*.055,.53,0]],.0024,{seg:5,rad:4});K.crystal(G.violet,[s*.056,.53,0],[PI,0,0],.013,.060,{tip:.5,seed:5+s})}},
 K=>{/* southern stars */K.tube(G.navy,[[0,-.62,0],[0,0,0],[0,.58,0]],t=>.0215+.002*t,{seg:30,rad:14});K.tube(G.gold,helix(.0245,-.56,.54,4,90),.0046,{seg:130,rad:6});K.tube(G.gold,helix(.0245,-.56,.54,4,90,PI),.0026,{seg:130,rad:5});bands(K,G.gold,[-.59,-.13,.11,.55]);K.lathe(G.gold,[[.022,.54],[.046,.575],[.040,.605],[.018,.630],[.026,.650],[.010,.668]],{seg:30});K.crystal(G.violet,[0,-.62,0],[PI,0,0],.024,.085,{tip:.6,seed:5});
  K.at([0,.845,0],O,1,()=>{K.ring(G.gold,O,.196,.0105,[0,.35,0],{seg:80});K.ring(G.gold,O,.178,.0075,[1.15,.2,0],{seg:80});K.ring(G.silver,O,.160,.0060,[.4,1.15,.3],{seg:80});for(let i=0;i<12;i++){const a=i/12*PI*2;K.at(O,[0,.35,0],1,()=>K.ball(i%3?G.gold:G.moon,[sin(a)*.196,cos(a)*.196,.010],i%3?.0075:.012,O,10))}
   star(K,G.amber,O,.092,.55,4);K.at(O,[0,0,PI/4],1,()=>star(K,G.gold,O,.050,.7,4));K.ball(G.star,O,.027,O,14);const S=[[-.012,.115],[.018,-.120],[-.105,.018],[.098,.040],[.052,-.030]];S.forEach((q,i)=>star(K,G.star,[q[0],q[1],.052],.020-.002*i,.5));for(const [a,b] of[[0,1],[2,3]])K.tube(G.gold,[[...S[a],.05],[...S[b],.05]],.0016,{seg:3,rad:4})});for(const s of[-1,1])K.at([s*.036,.645,0],[0,0,-s*1.12],1,()=>K.feather(G.gold,.19,.036,{curl:.03,split:.06}))}
];
/* a cloak hung as on a stand: folds deepen towards the hem */
function cape(K,o){const W=o.w||.40,H=.98,fold=(u,v)=>sin(u*PI*(o.f||6.5)+v*1.3)*.040*(.18+v)*(1-.25*Math.abs(u)),X=(u,v)=>u*(.135+W*Math.pow(v,.72))+.012*sin(v*7+u*4)*v,Z=(u,v)=>.17*cos(u*PI*.62)*(.62+.38*v)-.06+fold(u,v),Y=(u,v)=>.42-v*H+(o.hem?o.hem(u)*Math.pow(v,7):0)-.045*(1-u*u)*(1-v)*0;
 K.surf(G.cloth(0xffffff),84,64,(p,v)=>{const u=p*2-1;return [X(u,v),Y(u,v),Z(u,v)]},{tint:(p,v)=>o.col(p*2-1,v),crease:80});K.surf(G.cloth(0xffffff),40,40,(p,v)=>{const u=p*2-1;return [X(u,v)*.985,Y(u,v)+.004,Z(u,v)-.018]},{tint:(p,v)=>o.lin||0x3a3040,flip:true,crease:80});
 /* trim along the hem and the two edges */const E=[];for(let i=0;i<=16;i++)E.push([X(-1,i/16),Y(-1,i/16),Z(-1,i/16)+.006]);for(let i=1;i<=60;i++){const u=-1+i/30;E.push([X(u,1),Y(u,1),Z(u,1)+.004])}for(let i=15;i>=0;i--)E.push([X(1,i/16),Y(1,i/16),Z(1,i/16)+.006]);if(o.trim)K.tube(o.trim,E,o.tw||.0095,{seg:200,rad:6});
 /* collar */K.tube(o.collar||o.trim,arc(.155,-1.15,1.15,24,0).map(p=>[p[0],.425+.020*cos(p[0]*9),p[1]*1.02-.075]),t=>.030+.012*sin(PI*t),{seg:40,rad:9,flat:.75});return{X,Y,Z}}
const clasp=(K,fn)=>K.at([0,.392,.125],O,1,fn);
const cloak=[
 K=>{cape(K,{col:(u,v)=>hex(0xf4ead2,0xd9c49c,v*.7+.12*sin(u*21)),lin:0xa88f66,trim:G.cord,tw:.0065,collar:G.cloth(0xe6d6b2)});clasp(K,()=>{K.rod(G.pine,[0,0,0],.013,.105,[0,0,PI/2-.2]);K.tube(G.cord,[[-.05,.02,0],[0,.03,.012],[.05,.018,0]],.005,{seg:10,rad:5});K.tube(G.cord,[[-.05,-.02,0],[0,-.026,.014],[.05,-.018,0]],.005,{seg:10,rad:5})})},
 K=>{cape(K,{f:5.5,col:(u,v)=>v>.90?0x7a4c2c:hex(0x6f8f4a,0x47632f,v+.10*sin(u*17)),lin:0x3a2c1c,trim:G.hide,tw:.011,collar:G.hide});K.surf(G.cloth(0xffffff),40,22,(p,v)=>{const a=(p*2-1)*2.0,r=.165+.055*sin(v*PI*.9);return [sin(a)*r,.40+v*.085+.05*sin(PI*v)*cos(a)*-1,cos(a)*-r*.62-.05+v*.02]},{tint:(p,v)=>hex(0x7fa056,0x55733a,v),crease:80});clasp(K,()=>{K.ring(G.brass,O,.040,.0095,O,{seg:30});K.rod(G.brass,[0,0,.004],.006,.085,O);for(const s of[-1,1])K.at([s*.082,0,-.01],[0,s*.35,0],1,()=>K.slab(G.hide,[[-.05,-.018],[.05,-.022],[.05,.022],[-.05,.018]],.014))})},
 K=>{cape(K,{f:7.5,col:(u,v)=>hex(0x2f7a52,0x123f33,v*1.05+.14*sin(u*26+v*9)),lin:0x0e2a24,trim:G.silver,tw:.006,collar:G.cloth(0x1d5a40),hem:u=>-.05*Math.abs(sin(u*PI*4))});for(let k=0;k<2;k++)for(let i=0;i<15;i++){const a=(i/14-.5)*2.5,r=.17+.035*k;K.at([sin(a)*r,.40-.045*k,cos(a)*r*.82-.055+.02*k],[-.5-.1*k,a,PI+a*.35],1,()=>K.feather(i%2?G.leaf:G.leafd,.155+.03*k,.036,{curl:-.03,split:.2}))}clasp(K,()=>{K.at([0,-.02,.055],[0,0,0],1,()=>{for(const s of[-1,0,1])K.at(O,[0,0,-s*.75],1,()=>K.feather(G.silver,.085,.022,{curl:.01,split:0}));K.gem(M(0x4fe08a,crystal,0,.05,.4),[0,0,.012],[PI/2,0,0],.021)})})},
 K=>{const pal=[0x3a2f78,0x7a4a9c,0xe0708a,0xf6b070,0x5fc6c8];cape(K,{f:6,col:(u,v)=>{const t=Math.max(0,Math.min(3.999,v*4+.30*sin(u*9+v*5)*v));const i=Math.floor(t);return hex(pal[i],pal[i+1],t-i)},lin:0x241a4c,trim:G.silver,tw:.0085,collar:G.cloth(0x3a2f78),hem:u=>.06*sin(u*PI*3+.6)});for(let j=0;j<3;j++){const L=[];for(let i=0;i<=40;i++){const u=-1+i/20,v=.66+j*.105+.022*sin(u*PI*5+j);L.push([u*(.135+.40*Math.pow(v,.72)),.42-v*.98,.17*cos(u*PI*.62)*(.62+.38*v)-.06+sin(u*PI*6+v*1.3)*.040*(.18+v)*(1-.25*Math.abs(u))+.010])}K.tube(j===2?G.pearl:G.silver,L,.0042,{seg:110,rad:5})}clasp(K,()=>K.at([0,-.012,.03],O,.62,()=>shellM(K,.10)))},
 K=>{cape(K,{f:6.2,w:.43,col:(u,v)=>{const m=Math.exp(-Math.pow((u*.8+v*1.2-.75)*2.6,2)),n=.5+.5*sin(u*31+v*23)*sin(v*41-u*13);return hex(hex(0x141a4a,0x2a1c62,v),hex(0x9a78e8,0xf2c8f0,n),m*(.45+.45*n))},lin:0x0a0c28,trim:G.gold,tw:.0105,collar:G.gold});const r=(s=>()=>{s=(s*16807)%2147483647;return s/2147483647})(77);for(let i=0;i<58;i++){const u=r()*1.9-.95,v=.12+r()*.84,p=[u*(.135+.43*Math.pow(v,.72)),.42-v*.98,.17*cos(u*PI*.62)*(.62+.38*v)-.06+sin(u*PI*6.2+v*1.3)*.040*(.18+v)*(1-.25*Math.abs(u))+.008];i%7===0?star(K,G.star,p,.017+.008*r(),.3,4):K.ball(i%3?G.star:G.glowb,p,.0032+.0034*r(),O,6)}clasp(K,()=>K.at([0,-.008,.03],O,1,()=>{star(K,G.gold,O,.075,.22,8);K.gem(G.violet,[0,0,.020],[PI/2,0,0],.030,{n:10});for(const s of[-1,1])K.tube(G.gold,[[s*.05,.01,0],[s*.10,-.03,-.01],[s*.145,.01,-.03]],.0045,{seg:12,rad:5})}))}
];
function shellM(K,s){K.at([0,-s*.55,0],O,s,()=>{K.surf(G.shell,90,18,(p,v)=>{const a=(p*2-1)*1.06,rb=.5+.5*cos(a*17),R=v*(1.36+.05*cos(a*17));return [sin(a)*R,cos(a)*R,(.40*sin(PI*Math.min(1,v*.86+.14))*(1-.30*a*a))+.085*rb*v]},{tint:(p,v)=>hex(0xe8708a,0xfff2e4,Math.pow(v,.8)+.14*sin(v*22)),crease:70});K.slab(G.shell,[[-.30,-.16],[.30,-.16],[.22,.10],[-.22,.10]],.16)})}
const loopC=(K,m,h=.46,w=.25,r=.009)=>K.tube(m,[[-.018,0,0],[-w*.7,h*.38,-.02],[-w,h*.74,-.03],[-w*.55,h,-.03],[0,h*1.05,-.03],[w*.55,h,-.03],[w,h*.74,-.03],[w*.7,h*.38,-.02],[.018,0,0]],r,{seg:90,rad:7});
const charm=[
 K=>{loopC(K,G.cord,.50,.27,.010);const c=[0x9a5a34,0xd09a5a,0x6a3a24,0xe0b47a,0xa8683c];for(let i=0;i<9;i++){const a=PI+(i-4)*.30,r=.27;K.at([sin(a)*r,.20+cos(a)*r*1.05,.01],[0,0,-a],1,()=>{const s=i===4?.062:i%2?.043:.050;K.ball(M(c[i%5],wood,0,.42,0),O,[s,s*.92,s],O,20);K.ring(M(0x4a2c1a,wood,0,.6,0),[s*.93,0,0],.013,.005,[0,PI/2,0],{seg:14,rad:5})})}K.at([0,-.145,.01],O,1,()=>{K.ball(G.red,[0,.018,0],[.020,.026,.020],O,14);for(let i=0;i<16;i++){const a=i*2.4,r=.004+.013*Math.sqrt(i/16);K.tube(G.cloth(i%2?0xc8452f:0xe0633f),[[cos(a)*r*.4,0,sin(a)*r*.4],[cos(a)*r,-.08,sin(a)*r],[cos(a)*r*1.7,-.17,sin(a)*r*1.7]],.0040,{seg:6,rad:4})}})},
 K=>{loopC(K,G.cord,.40,.23,.0095);K.at([0,-.10,.02],O,1.0,()=>shellM(K,.215));K.ring(G.brass,[0,.030,.02],.026,.0065,[0,PI/2,0],{seg:18});for(const s of[-1,1]){K.pearl(G.pearl,[s*.105,.135,-.004],.026);K.ball(G.aqua,[s*.160,.205,-.010],.019,O,14);K.ball(G.pine,[s*.056,.074,.004],.017,O,12)}},
 K=>{loopC(K,G.brass,.36,.15,.0055);K.at([0,-.07,0],[-.18,.22,0],1,()=>{K.at(O,[PI/2,0,0],1,()=>{K.lathe(G.brass,[[.004,-.045],[.17,-.045],[.215,-.030],[.225,0],[.215,.028],[.196,.040],[.186,.030]],{seg:64,n:20});K.lathe(G.face,[[.003,.012],[.186,.012]],{seg:48,hard:1})});for(let i=0;i<32;i++){const a=i/32*PI*2,l=i%8===0?.036:i%4===0?.024:.013;K.at([sin(a)*(.176-l/2),cos(a)*(.176-l/2),.016],[0,0,-a],1,()=>K.slab(G.dark,[[-.0026,-l/2],[.0026,-l/2],[.0026,l/2],[-.0026,l/2]],.003,{bev:0}))}K.at([0,0,.013],O,1,()=>{star(K,G.gold,O,.105,.05,4);K.at([0,0,-.001],[0,0,PI/4],1,()=>star(K,G.brass,O,.075,.05,4))});K.at([0,0,.026],[0,0,-.55],1,()=>{K.slab(G.red,[[-.021,0],[0,.148],[.021,0]],.010);K.slab(G.blue,[[-.021,0],[.021,0],[0,-.148]],.010)});K.ball(G.brass,[0,0,.036],.015,O,14)});K.ring(G.brass,[0,.175,0],.030,.008,O,{seg:24});K.rod(G.brass,[0,.150,0],.018,.030,O)},
 K=>{loopC(K,G.silver,.36,.19,.0048);K.at([0,-.12,.01],O,1,()=>{K.lathe(M(0x9fe2ff,crystal,0,.03,.30),[[.003,-.185],[.075,-.165],[.120,-.095],[.112,-.010],[.066,.085],[.022,.165],[.003,.200]],{seg:40,n:30,mod:a=>1+.035*cos(a*8)});K.crystal(G.ice,[0,-.12,.02],O,.034,.155,{tip:.6,seed:8});for(let i=0;i<6;i++){const a=i/6*PI*2;K.tube(G.silver,[[cos(a)*.020,.175,sin(a)*.020],[cos(a)*.075,.080,sin(a)*.075],[cos(a)*.126,-.030,sin(a)*.126],[cos(a+.35)*.118,-.095,sin(a+.35)*.118]],t=>.0070*(1-t*.6),{seg:18,rad:6})}K.lathe(G.silver,[[.030,.150],[.036,.170],[.022,.192],[.010,.210]],{seg:24});for(let i=0;i<6;i++)K.at([0,-.05,.128],[0,0,i*PI/3],1,()=>{K.rod(G.silver,[0,.020,0],.0026,.040,O);for(const s of[-1,1])K.rod(G.silver,[s*.006,.029,0],.002,.016,[0,0,-s*.9])})});for(const s of[-1,1])K.crystal(G.ice,[s*.12,.13,-.01],[PI,0,s*.2],.011,.05,{tip:.5,seed:6+s})},
 K=>{loopC(K,G.gold,.38,.20,.0056);K.at([0,-.10,.01],O,1,()=>{K.crystal(G.amber,[0,-.03,0],O,.072,.215,{tip:.62,seed:5,n:6});K.crystal(G.amber,[0,-.02,0],[PI,0,.12],.062,.175,{tip:.62,seed:11,n:6});K.crystal(G.amber,[.02,-.02,.01],[0,0,-1.25],.045,.150,{tip:.6,seed:3,n:5});K.crystal(G.amber,[-.02,-.02,.01],[0,0,1.18],.045,.140,{tip:.6,seed:14,n:5});K.ball(G.star,[0,-.01,.055],.034,O,14);K.ring(G.gold,[0,-.02,0],.196,.0075,[.25,.30,0],{seg:80});K.ring(G.gold,[0,-.02,0],.178,.0050,[1.05,.2,.5],{seg:80});for(let i=0;i<7;i++){const a=i*.9+.3;K.crystal(G.amber,[sin(a)*(.205+.02*(i%2)),-.02+cos(a)*(.205+.02*(i%2)),.03],[0,0,-a],.010+.003*(i%3),.042,{tip:.55,seed:i+2})}star(K,G.star,[.155,.135,.03],.022,.4,4);star(K,G.star,[-.16,-.135,.03],.018,.4,4)});K.lathe(G.gold,[[.012,.075],[.026,.092],[.020,.112],[.008,.122]],{seg:20})}
];
const band=(K,m,o={})=>K.at(O,O,1,()=>K.surf(m,20,120,(p,v)=>{const a=v*PI*2,q=p*PI*2,w=(o.w||.050)*(o.wf?o.wf(a):1),t=o.t||.022,R=.200+cos(q)*t+(o.rf?o.rf(a):0);return [sin(a)*R,cos(a)*R,sin(q)*w+(o.zf?o.zf(a):0)]},{crease:70,loc:(p,v)=>[v*1.25,p*.1,0]}));
const ring=[
 K=>{for(let k=0;k<3;k++){const L=[];for(let i=0;i<90;i++){const a=i/90*PI*2,b=a*9+k*2.094;L.push([sin(a)*(.200+.021*cos(b)),cos(a)*(.200+.021*cos(b)),.021*sin(b)])}K.tube((c=>M(c,leather,0,.92))([0xd0aa74,0xb88c56,0xe2c08c][k]),L,.0205,{seg:200,rad:7,closed:true})}K.at([0,.205,.02],O,1,()=>{K.ball(M(0xc49a62,leather,0,.9),O,[.050,.038,.040],O,16);for(let i=0;i<4;i++)K.tube(M(0xe2c08c,leather,0,.9),arc(.040+.004*i,-1.3+i*.4,1.2+i*.3,12,.012*(i-1.5)),.0085,{seg:16,rad:6});for(const s of[-1,1])K.tube(G.cord,[[s*.03,.01,0],[s*.075,.05,.01],[s*.095,.085,0]],t=>.010*(1-t*.3),{seg:10,rad:6})})},
 K=>{band(K,G.silver,{w:.052,t:.021});for(const z of[-.044,.044])K.ring(G.silver,[0,0,z],.219,.0062,O,{seg:90});for(let i=0;i<26;i++){const a=i/26*PI*2;K.at([sin(a)*.222,cos(a)*.222,0],[0,0,-a],1,()=>K.at(O,[-PI/2,0,0],1,()=>star(K,G.dark,O,.015,.14,4)))}K.claws(G.silver,[0,.246,0],O,.034,6);K.gem(M(0xeaf4ff,crystal,0,.03,.15),[0,.252,0],O,.034,{n:10})},
 K=>{band(K,G.silver,{w:.036,t:.019,zf:a=>.013*sin(a*4)});band(K,M(0x4fb8d8,enamel,0,.12),{w:.024,t:.023,zf:a=>.013*sin(a*4)});for(let i=0;i<7;i++){const a=(i-3)*.26;K.horn(G.silver,[sin(a)*.215,cos(a)*.215,.013*sin(a*4)],[.2,0,-a],.075+.030*cos(a*1.6),.0125,.045*(i%2?1:-1),{seg:10})}K.claws(G.silver,[0,.262,.004],O,.052,6);K.gem(G.aqua,[0,.272,.004],O,.054,{n:10,z:.86});for(const s of[-1,1])K.pearl(G.pearl,[s*.098,.232,.012],.024)},
 K=>{band(K,G.dark,{w:.044,t:.022});for(const z of[-.038,.038])K.ring(G.silver,[0,0,z],.221,.0050,O,{seg:90});K.at([0,.298,.01],[0,0,.35],1,()=>{const L=[],n=36;for(let i=0;i<=n;i++){const a=-2.45+i/n*4.9;L.push([sin(a)*.100,-cos(a)*.100])}for(let i=n;i>=0;i--){const a=-2.45+i/n*4.9,k=cos(a*.62);L.push([sin(a)*(.100-.040*k),-cos(a)*(.100-.040*k)+.012*k])}K.slab(G.silver,L,.034,{bev:.010,crease:34})});K.ball(M(0xd6dcff,nacre,0,.07,.25),[0,.305,.012],.040,O,22);K.claws(G.silver,[0,.268,.010],O,.034,4);for(const s of[-1,1]){K.gem(G.violet,[s*.112,.196,.0],[0,0,-s*.52],.021,{n:8});K.gem(G.violet,[s*.160,.150,.0],[0,0,-s*.80],.014,{n:8})}star(K,G.star,[.108,.372,.01],.016,.4,4)},
 K=>{K.at(O,[0,.20,0],1,()=>band(K,G.gold,{w:.022,t:.017}));K.at(O,[0,-.42,.16],1,()=>band(K,G.gold,{w:.018,t:.015,rf:()=>.016}));K.at(O,[.30,.75,0],1,()=>{K.ring(G.silver,O,.262,.0052,O,{seg:100});for(const [a,s,m] of[[.6,.026,M(0x4f9ae0,enamel,0,.1)],[2.5,.019,M(0xe07a4a,enamel,0,.12)],[4.3,.022,G.moon],[5.4,.013,G.star]])K.ball(m,[sin(a)*.262,cos(a)*.262,0],s,O,18)});K.at([0,.262,.02],O,1,()=>{star(K,G.gold,O,.088,.30,8);K.claws(G.gold,[0,0,.026],[PI/2,0,0],.040,8);K.gem(G.violet,[0,0,.036],[PI/2,0,0],.042,{n:12});K.ball(G.star,[0,0,.040],.012,O,8)});for(let i=0;i<14;i++){const a=1.0+i*.32;K.ball(G.moon,[sin(a)*.217,cos(a)*.217,.022-.09*sin(a)*.2],.0068,O,8)}}
];
const ITEMS={staff,cloak,charm,ring};
const itemMade=(K,s,r)=>ITEMS[s][r-1](K);

return{ITEMS,itemMade};})();
MOD['raid-arms']=(()=>{// Raid weapons (Paul, 23 Dec 2026: 'ออกแบบอาวุธที่จะดรอปจาก boss raid ให้ทุกอาชีพ ให้อาวุธมี vfx เวลาโจมตีปกติ').
// One family per raid boss, four forms per family: the weapon in Kip's hand always takes the form of the job he is using.
// Everything is sculpted in code (no files to load): raid-forge.js = materials and sculpting, raid-smith.js = the models, raid-elements.js = the
// normal-attack effects by element. A new raid boss needs an entry in FAMILIES, its models in raid-smith.js and its element in raid-elements.js.
// Used by scene.js (the game) and raidlab.html (the Look Lab page).
const {createForge}=MOD['raid-forge'];
const {sculpt}=MOD['raid-smith'];
const {createArmsFx:elements}=MOD['raid-elements'];
const FAMILIES={
 silk:{boss:'Sylvara',names:['Silkguard','Thornwing','Lunar Spindle','Dew Kettle'],style:0,
  body:0x6a45a0,deep:0x2c1a48,trim:0xf2c266,pale:0xf8e9f4,a:0xc77dff,b:0x7dffd6,lite:0xfff0ff},
 thorn:{boss:'Thorny-Strider',names:['Bramblewall','Spinifex Crescent','Stormroot Staff','Greenbriar Kettle'],style:1,
  body:0x7d6a3c,deep:0x3c3420,trim:0xc9ae62,pale:0xe6e6b4,a:0x3df08a,b:0xc8ff5a,lite:0xf2ffd8},
 ember:{boss:'Goanna-Fiend',names:['Cinderplate','Fireflick','Magma Sceptre','Ember Kettle'],style:2,
  body:0x6a4a42,deep:0x2a1a1a,trim:0xf0b040,pale:0xffdf9a,a:0xff6a1e,b:0xffd54a,lite:0xfff3c8},
 gale:{boss:'Vaelwing',names:['Galeguard','Skyfeather','Tempest Rod','Cloud Kettle'],style:3,
  body:0x4478bc,deep:0x1f3a6a,trim:0xe3ebf2,pale:0xf6fbff,a:0x3fd2ff,b:0xc8f8ff,lite:0xffffff},
 coral:{boss:'Maristelle',names:['Reefguard','Shellwing','Tidecrown Staff','Foam Kettle'],style:4,
  body:0xe8667f,deep:0x2a6f84,trim:0xf6d79a,pale:0xfff0e8,a:0x35e0d6,b:0xffa6c0,lite:0xf4fffb},
 frost:{boss:'Old Hoarfrost',names:['Winterguard','Snowfall Crescent','Hoarfrost Staff','Frostcap Kettle'],style:5,
  body:0x7cb0e0,deep:0x2f4f86,trim:0xe6f1ff,pale:0xffffff,a:0x3a9df0,b:0xa8e4ff,lite:0xeefaff}
};
const familyOf=name=>{for(const k in FAMILIES)if(FAMILIES[k].names.includes(name))return k;return null};

const JOBFORM=['sword','boomerang','staff','kettle'];

/* ---------- models: one geometry per family + form, built when first needed (0.03-0.3 s each) and shared by every Kip on screen ---------- */
function createArmory(T,{detail=1}={}){
 const forge=createForge(T,detail),cache=new Map();
 function geo(fam,form){const k=fam+':'+form;let g=cache.get(k);if(!g){const s=forge.sculptor();sculpt(s.K,fam,form);cache.set(k,g=s.done(form!=='gem'))}return g}
 const material=fam=>forge.material(FAMILIES[fam]);
 function make(fam,form){const g=new T.Group(),m=new T.Mesh(geo(fam,form),material(fam));m.castShadow=form!=='crest'&&form!=='gem';g.add(m);g.name='raid-'+fam+'-'+form;g.traverse(x=>{x.__pxSkip=1;x.__islKeep=1});return g}
 return {make,geo,material,pics:forge.pics,pulse(t){forge.clock.value=t%600},
  /* how much daylight falls on the metal (1 = noon) and its colour; what glows keeps glowing */
  light(day,c){forge.day.value=day;if(c)forge.tint.value.set(c)},
  dispose(){cache.forEach(g=>g.dispose());cache.clear();forge.dispose()}};
}

/* Where each form sits on Kip 2 (units of his arm groups: the paw is at 0,-.135,0). arm 0 = left, 1 = right. */
const GRIP={
 sword:{arm:1,p:[.01,-.15,.03],r:[1.5,1.35,0],s:.95},
 shield:{arm:0,p:[-.045,-.13,.075],r:[.62,-.42,0],s:.84},
 boomerang:{arm:1,p:[.05,-.16,.05],r:[1.15,1.25,-.5],s:1.05},
 staff:{arm:1,p:[.035,-.145,.02],r:[.95,.75,.1],s:1},
 kettle:{arm:1,p:[.03,-.225,.1],r:[.95,-.9,0],s:1.08}
};
/* put the family's weapon for `job` into an actor's paws; call it every frame, it only works when something changed */
function createWielder(T,armory){
 const worn=new Map();
 return {
  wear(actor,job,fam,hide=false){
   let w=worn.get(actor);
   if(!fam){if(w&&w.key){w.parts.forEach(g=>g.parent&&g.parent.remove(g));w.key=null;w.parts=[]}return null}
   if(!w)worn.set(actor,w={key:null,parts:[]});
   const key=fam+job;
   if(w.key!==key){
    w.parts.forEach(g=>g.parent&&g.parent.remove(g));w.parts=[];w.key=key;
    for(const form of job===0?['sword','shield']:[JOBFORM[job]]){
     const G=GRIP[form],m=armory.make(fam,form);m.position.set(...G.p);m.rotation.set(...G.r);m.scale.setScalar(G.s);
     actor.arms[G.arm].add(m);w.parts.push(m);
    }
   }
   w.parts[0].visible=!hide;return w;
  },
  drop(actor){this.wear(actor,0,null);worn.delete(actor)},clear(){for(const a of [...worn.keys()])this.drop(a)}
 };
}

const createArmsFx=o=>elements({...o,FAMILIES});

return{FAMILIES,familyOf,createArmory,GRIP,createWielder,createArmsFx};})();
return Object.assign({},MOD['raid-forge'],MOD['raid-arms'],MOD['item-smith']);})();