// Creature spell accents. The combat engine owns every target, warning and hit.
// One dynamic triangle batch for the field, allocated only on the first cast.
const styles={
 cococrab:['sand',0xf09039,0xffdf82,0xfff7d6],
 kitewing:['wind',0x3270ee,0x43ebff,0xf3ffff],
 bubblebell:['bubble',0xa858df,0xf797eb,0xaafffb],
 shell_otter:['shell',0x138adb,0x68f3ef,0xffddd8],
 weaver:['silk',0x8535cd,0xe981ff,0xffeaff],
 platycrab:['salt',0x2cced7,0xff7192,0xfffada],
 thorny_strider:['thorn',0x68963a,0xffb326,0xfffab0],
 goanna_fiend:['lava',0xc53021,0xff7523,0xffed84],
 galecrest:['surf',0x176ada,0x00d5ed,0xe7ffff],
 regent:['reef',0xed5494,0x45dfdc,0xfff6ce]
};
const tau=2*Math.PI,{sin,cos,max,min}=Math;
const clamp=x=>max(0,min(1,x));
export function monsterFX(T,scene,signal,terrain,quality){
 let mesh,xyz,rgba,n=0,limit=0,detail=1;
 const events=[],capacity=32766;
 const tmp=new T.Vector3();
 function setup(){
  const geo=new T.BufferGeometry();
  xyz=new T.BufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage);
  rgba=new T.BufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',xyz);geo.setAttribute('tint',rgba);
  const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,
   vertexShader:'attribute vec4 tint; varying vec4 col; void main(){col=tint;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec4 col;void main(){gl_FragColor=col;}'});
  mesh=new T.Mesh(geo,mat);mesh.name='Monster skill ribbons';mesh.renderOrder=2;mesh.frustumCulled=false;scene.add(mesh)
 }
 function clear(){events.length=0;if(mesh)mesh.visible=false}
 signal.addEventListener('abort',()=>{clear();if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh=null}},{once:true});
 function point(x,y,z,c,a){
  xyz.setXYZ(n,x,y,z);rgba.setXYZW(n++,(c>>16)/255,((c>>8)&255)/255,(c&255)/255,clamp(a))
 }
 // Tapered ribbon on the terrain plane, with an angled profile for vertical splashes.
 function strip(x,y,z,X,Y,Z,w,v,c,a){
  if(n+6>limit||a<.01)return;
  const dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
  const nx=len>.0001?dz/len:1,nz=len>.0001?-dx/len:0;
  point(x+nx*w,y,z+nz*w,c,a);point(x-nx*w,y,z-nz*w,c,a);point(X+nx*v,Y,Z+nz*v,c,a);
  point(X+nx*v,Y,Z+nz*v,c,a);point(x-nx*w,y,z-nz*w,c,a);point(X-nx*v,Y,Z-nz*v,c,a)
 }
 function glow(x,y,z,X,Y,Z,w,v,s,a){
  strip(x,y,z,X,Y,Z,w*2.9,v*2.9,s[1],a*.24);
  strip(x,y,z,X,Y,Z,w*1.5,v*1.5,s[2],a*.87);
  strip(x,y+.009,z,X,Y+.009,Z,w*.58,v*.58,s[3],a)
 }
 function arc(x,y,z,r,start,span,w,s,a,lift=0,steps=16){
  let X=x+r*sin(start),Z=z+r*cos(start),Y=y;
  for(let i=1;i<=steps;i++){
   const t=i/steps,b=start+span*t,u=x+r*sin(b),v=z+r*cos(b),h=y+lift*sin(t*Math.PI);
   glow(X,Y,Z,u,h,v,w*(1-.88*t),w*(1-.88*t),s,a);X=u;Z=v;Y=h
  }
 }
 function star(x,y,z,r,s,a){
  strip(x-r,y,z,x,y,z,0,r*.24,s[3],a);strip(x,y,z,x+r,y,z,r*.24,0,s[3],a);
  strip(x,y,z-r*1.42,x,y,z,0,r*.22,s[3],a);strip(x,y,z,x,y,z+r*1.42,r*.22,0,s[3],a)
 }
 function mote(x,y,z,r,b,s,a,i){
  const type=s[0],u=r*sin(b),v=r*cos(b);
  if(type==='bubble'||type==='reef'||type==='shell'){
   arc(x,y,z,r,b,5.95,r*.15,s,a,0,9);star(x-r*.59,y+.02,z-r*.56,r*.51,s,a);
  }else if(type==='sand'||type==='salt'){
   const h=type==='salt'?r*2.9:r;
   strip(x-u,y,z-v,x,y+h*.66,z,0,r*.54,s[2],a);
   strip(x,y+h*.66,z,x+u,y+h,z+v,r*.54,0,s[3],a)
  }else if(type==='thorn'){
   strip(x-u,y,z-v,x,y+.07,z,0,r*.24,i%2?s[1]:s[2],a);
   strip(x,y+.07,z,x+u*2.2,y+.16,z+v*2.2,r*.24,0,s[3],a)
  }else if(type==='lava'){
   glow(x,y,z,x+u*.5,y+r*2.4,z+v*.5,r*.52,0,s,a)
  }else if(type==='surf'||type==='wind'){
   arc(x,y,z,r*1.6,b,2.6,r*.23,s,a,r,6)
  }else star(x,y,z,r,s,a)
 }
 function style(e){return styles[e.royal?'weaver':e.ob?.id]}
 function burst(e,mode){
  const s=style(e);if(!s||signal.aborted)return;
  if(events.length>=20)events.shift();
  const q=mode==='land'||mode==='phase'?e.p:e.center;
  events.push({s,x:q.x,y:q.y,z:q.z,b:Math.atan2(e.forward?.x||0,e.forward?.z||0),age:0,
   kind:mode==='cast'?e.kind:mode,r:mode==='land'?1.12:mode==='phase'?1.86:e.kind==='fan'?e.length:e.radius,
   life:mode==='phase'?.72:.47})
 }
 function hit(e,p){
  const s=style(e);if(!s||signal.aborted)return;
  if(events.length>=20)events.shift();
  events.push({s,x:p.x,y:p.y+.32,z:p.z,b:0,age:0,kind:'hit',r:.56,life:.21})
 }
 const sizes=new WeakMap();
 function size(e){
  if(!e.g)return 1;
  const key=e.brickModel||e.g;
  if(!sizes.has(key)){
   e.g.updateWorldMatrix(true,true);
   const bounds=new T.Box3().setFromObject(e.g);
   sizes.set(key,min(4,max(.7,bounds.max.y-bounds.min.y||1)))
  }
  return sizes.get(key)
 }
 function charge(e,s,t,clock){
  const {x,y,z}=e.p,b=Math.atan2(e.forward.x,e.forward.z),boss=e.k===3;
  const H=size(e),h=y+H*.92+(e.ob?.id==='kitewing'?.62:.12),r=(boss?max(1.56,H*.76):.83)*(1.15-.49*t);
  const a=clamp(t*6),sp=clock*4+t*t*3;
  for(let j=0;j<(boss?3:2);j++){
   arc(x,h-.23+j*.16,z,r*(1+j*.08),sp+j*2.55,2.7,.024+.019*t,s,a,.14,10);
  }
  const count=Math.ceil((boss?11:6)*detail);
  for(let i=0;i<count;i++){
   const u=(i/count+clock*1.36)%1,k=i*2.4+sp*.4,d=r*(1.9-1.5*u);
   const X=x+d*sin(k),Z=z+d*cos(k),Y=h-.32+.69*u;
   if(i%3===0)mote(X,Y,Z,.098,k,s,a*sin(Math.PI*u),i);else star(X,Y,Z,.102,s,a*sin(Math.PI*u))
  }
  const X=x+sin(b)*r,Y=h+.08,Z=z+cos(b)*r;
  if(boss&&t>.28){
   const lift=clamp((t-.28)*1.7);
   for(let j=0;j<6;j++){
    const k=j*tau/6+clock*.9;
    mote(x+sin(k)*r,h+.1+.19*sin(k+sp),z+cos(k)*r,.135*lift,k,s,lift,j)
   }
  }
  star(X,Y,Z,.04+.27*t*t,s,a);
  if(e.kind==='web'&&t>.52){
   const u=(t-.52)/.48,q=e.center;
   for(let j=0;j<7;j++){
    const v=max(0,u-j*.038);
    star(X+(q.x-X)*v,Y+(q.y+.15-Y)*v+sin(v*Math.PI)*1.28,Z+(q.z-Z)*v,.18-j*.021,s,1-j*.12)
   }
  }
 }
 function trail(e,s){
  const {x,y,z}=e.p,b=Math.atan2(e.forward.x,e.forward.z);
  const d=min(2.45,Math.hypot(x-e.origin.x,z-e.origin.z));
  if(d<.04)return;
  for(const side of [-1,1]){
   const w=side*(e.k===3?max(e.width,size(e)*.66):e.width*.88);
   let X=x+cos(b)*w,Z=z-sin(b)*w,Y=y+.37;
   for(let j=1;j<=9;j++){
    const t=j/9,r=w*(1-.38*t),u=x+cos(b)*r-sin(b)*d*t,v=z-sin(b)*r-cos(b)*d*t;
    const h=y+.37+.16*sin(t*5);
    glow(X,Y,Z,u,h,v,.091*(1-t+.11),.091*(1-t),s,1-.62*t);
    if(j%3===1)mote(u,h,v,.11,b+Math.PI,s,1-t,j);
    X=u;Y=h;Z=v
   }
  }
 }
 function bloom(ev){
  const {s,x,y,z,b,r,kind}=ev,t=ev.age/ev.life,a=1-t*t,fan=kind==='fan',type=s[0];
  const R=r*(.21+.79*(1-(1-t)**4)),h=y+.19;
  if(kind==='hit'){star(x,h,z,R,s,a);star(x,h+.15,z,R*.64,s,a);return}
  if(fan){
   for(let j=0;j<2;j++)arc(x,h+j*.17,z,R*(1-.16*j),b-.94,1.88,.084-j*.032,s,a,.18,18)
  }else{
   for(let j=0;j<3;j++)arc(x,h,z,R,t*1.6+j*tau/3,2.04,.061,s,a,type==='surf'||type==='reef'?.42:.045,10)
  }
  const count=fan?9:Math.ceil(12*detail);
  for(let j=0;j<count;j++){
   const k=fan?b-.88+1.76*j/(count-1):j*tau/count+b;
   const u=sin(k),v=cos(k),d=R*(.69+.28*sin(13.1*j+1)),X=x+u*d,Z=z+v*d;
   const H=terrain(tmp.set(X,0,Z)).y+.17;
   if(type==='silk'){
    const angle=k+(fan?1.76/(count-1):tau/count);
    strip(x,h,z,x+u*R,H,z+v*R,.023,.01,s[3],a);
    if(!fan||j<count-1)for(const f of [.45,.76])strip(x+u*R*f,H,z+v*R*f,x+sin(angle)*R*f,H,z+cos(angle)*R*f,.018,.018,s[2],a)
   }else if(type==='lava'){
    const m=x+u*d*.55+v*.17,n=z+v*d*.55-u*.17;
    glow(x,h,z,m,(h+H)/2,n,.07,.044,s,a);glow(m,(h+H)/2,n,X,H,Z,.05,0,s,a)
   }else if(type==='reef'&&j%2===0){
    const top=H+.83*sin(Math.PI*t);
    glow(X,H,Z,X+u*.14,top,Z+v*.14,.072,.03,s,a);
    for(const f of [-1,1])strip(X,(H+top)/2,Z,X+v*f*.24,top,Z-u*f*.24,.052,.008,s[1],a)
   }else if(fan||type==='sand'||type==='surf'){
    glow(x+u*d*.52,h,z+v*d*.52,X,H+.16,Z,.022,.061,s,a*.77)
   }
   const lift=type==='bubble'?1.36*t:sin(t*Math.PI)*(.43+.32*cos(j*9));
   mote(X,H+lift,Z,(.094+.045*cos(j*3))*(fan?1.48:1),k,s,a,j)
  }
 }
 function tick(dt,foes,clock){
  if(signal.aborted)return;
  if(!events.length&&!foes.some(e=>e.engaged&&e.hp>0&&(e.wind>0||e.rush>0)&&style(e))){if(mesh)mesh.visible=false;return}
  if(!mesh)setup();
  n=0;detail=quality();limit=detail<1?9000:detail>1?capacity:19500;
  for(const e of foes){
   if(!e.engaged||e.hp<=0)continue;
   const s=style(e);if(!s)continue;
   if(e.wind>0)charge(e,s,clamp(1-e.wind/e.duration),clock);
   else if(e.rush>0)trail(e,s)
  }
  for(let i=events.length-1;i>=0;i--){
   const ev=events[i];ev.age+=dt;
   if(ev.age>=ev.life)events.splice(i,1);else if(n<limit)bloom(ev)
  }
  mesh.visible=n>0;mesh.geometry.setDrawRange(0,n);
  for(const attr of [xyz,rgba])if(n){attr.updateRange.count=n*attr.itemSize;attr.needsUpdate=true}
 }
 return {tick,clear,burst,hit}
}
