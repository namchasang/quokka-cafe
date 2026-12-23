// Normal-attack effects of the raid weapons, by element (Paul, 23 Dec 2026: 'elemental vfx สวยสมจริง'):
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

export function createArmsFx({T,scene,armory,FAMILIES}){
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
  thorn(q,n,s){const c=TONE.thorn;for(let i=0;i<n*1.5;i++)part({cell:'streak',p:at(q,.08*s),v:out(4.2*s,3.4*s),g:7,drag:1.8,s0:rnd(.05,.10)*s,s1:.02,len:2.4,life:rnd(.18,.42),a:c.a,b:c.b,add:.8,dir:1});for(let i=0;i<n*.4;i++)part({cell:'leaf',p:at(q,.12*s),v:out(2*s,2.6*s),g:4.5,drag:1.4,s0:rnd(.05,.09)*s,life:rnd(.5,.9),a:0xffe08a,b:0xb87a1c,op:1,spin:rnd(-9,9)})},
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
  else if(fam==='thorn'){part({cell:'streak',p:at(q,.07*s),v:out(2.4,1.8),g:4,drag:2,s0:rnd(.03,.06),s1:.01,len:2.2,life:rnd(.12,.28),a:c.a,b:c.b,add:.8,dir:1});if(Math.random()<.16)part({cell:'leaf',p:at(q,.08),v:out(.8,.8),g:3,drag:1,s0:.055,life:.7,a:0xffe08a,b:0xb87a1c,spin:rnd(-8,8)})}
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
 /* spikes that burst out of the ground and sink again: ice, amethyst */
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
  else if(fam==='thorn'){ /* the storm: lightning comes down on the spot and runs off along the ground, gold leaves whirl up */
   for(let i=0;i<(o.f?3:1);i++){const a=rnd(PI*2),d=i?rnd(.35,.8)*s:0,h=new V(p.x+cos(a)*d,p.y+.12,p.z+sin(a)*d);bolt(new V(h.x+rnd(-.5,.5),h.y+3.1*s,h.z+rnd(-.5,.5)),h,.135*s*(i?.7:1),.26,i*.07,.13);light(c.a,h,1.1*s,.16,.8,i*.07)}
   for(let i=0;i<(o.f?7:5);i++){const a=(i+rnd(-.3,.3))/(o.f?7:5)*PI*2,r=rnd(.7,1.15)*s;bolt(new V(p.x,p.y+.2,p.z),new V(p.x+cos(a)*r,p.y+.14,p.z+sin(a)*r),.062*s,rnd(.16,.30),.03+i*.012,.2)}
   for(let i=0;i<(o.f?16:9);i++){const a=rnd(PI*2),d=rnd(.15,.55)*s,v=rnd(1.4,2.6)*s;part({cell:'leaf',p:new V(p.x+cos(a)*d,p.y+rnd(.1,.7)*s,p.z+sin(a)*d),v:new V(-sin(a)*v,rnd(1.2,2.8)*s,cos(a)*v),g:2.6,drag:1.5,s0:rnd(.07,.12)*s,life:rnd(.7,1.2),a:0xffe9a0,b:i%3?0xc98a1e:0x2f9a52,sway:.8,spin:rnd(-7,7)})}
   if(o.f)fly(fam,q,6,s*.8)}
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
