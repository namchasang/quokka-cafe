// Raid weapon forge (Paul, 23 Dec 2026: 'ทำให้รูปทรง สีสัน วัสดุอาวุธ และ elemental vfx สวยสมจริง').
// Sculpts the raid weapons in code (no files) with real materials: polished and hammered metal, wood, leather, basalt with
// magma, crystal, nacre, enamel, feathers, coral. One shader draws them all: its own small studio of lights for reflections,
// fine relief worked out per pixel, ambient occlusion baked into the vertices when a piece is built.
// The models themselves are in raid-smith.js; raid-arms.js puts them in Kip's paws.
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
/* material: colour, kind, metal 0..1, roughness 0..1, glow. Kinds are the branches of the shader below. */
export const M=(c,k,m,r,g=0)=>({c,k,m,r,g});
export const KIND={metal:0,hammered:1,wood:2,leather:3,rock:4,crystal:5,nacre:6,enamel:7,feather:8,glow:9,coral:10};
export const rng=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};

export const MAT_VERT=`attribute vec3 aC;attribute vec4 aM,aL;varying vec3 vC,vN,vP,vL;varying vec4 vM;varying float vA;
void main(){vC=aC;vM=aM;vL=aL.xyz;vA=aL.w;mat4 im=mat4(1.);
#ifdef USE_INSTANCING
im=instanceMatrix;
#endif
vec4 mv=modelViewMatrix*im*vec4(position,1.);vP=mv.xyz;vN=normalMatrix*(mat3(im)*normal);gl_Position=projectionMatrix*mv;}`;
/* solid noise from a random picture, one look-up a call (cheap on phones) */
export const NOISE=`uniform sampler2D RT,CT;float h3(vec3 p){p=fract(p*.3183099+vec3(.11,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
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
  vec2 v=vor(p*58.);float po=smoothstep(.16,.42,v.x);h=po*.004*mid+fbm(p*24.)*.004;alb*=.68+.42*po;alb*=.85+.3*fbm(p*15.);wrap=.6;emi+=alb*vec3(1.,.55,.45)*pow(1.-max(dot(N,V),0.),2.)*.45;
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
export function createForge(T,detail=1){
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
   for(let j=0;j<n;j++){const i=flip&&j%3?j+(j%3===1?1:-1):j; /* a mirrored piece turns its triangles round, or its inside would be lit */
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
   /* a tube whose radius can change along its length; r = number or t => radius; flat squeezes the section; part [f,g] = only that stretch */
   tube(m,pts,r,o={}){const seg=few(o.seg||24,Math.min(o.seg||24,6)),rad=few(o.rad||8,4);let c=new T.CatmullRomCurve3(pts.map(a=>new V3(...a)),!!o.closed);
    if(o.part){const [f,g]=o.part,w=c;c=new T.CatmullRomCurve3([0,.25,.5,.75,1].map(k=>w.getPointAt(f+(g-f)*k)))} /* only the stretch f..g of the way */
    const F=c.computeFrenetFrames(seg,!!o.closed),len=c.getLength(),R=typeof r==='function'?r:()=>r,a=new V3(),f=o.flat||1;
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
