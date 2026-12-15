// ---------- Gem Look: the hand-painted gem-shop items, sculpted in code (Paul, 14 Dec 2026: 'ขึ้นเกมได้: ไอเทมเพชรลุคใหม่ 7 ชิ้น') ----------
// From the Gem Shop Look Lab (artifact VukyKgVGaFB2DN3VkQT2Pw, project doc claude/quokka-cafe-gem-shop-look-lab.md): basket bike `cruiser`,
// e-scooter `scooter`, vintage convertible `conv`, striped sailboat `sail`, floating café boat `coffeeboat`, the Beach shack decor set
// (`ds1`..`ds7`) and the 3,000-gem treasure chest `p5`. No model files: each item is built from three.js shapes once, then baked into a
// handful of merged meshes (skin colour, vertex-coloured toon, two-sided toon, flat colours, one ink outline) so a whole item is ~5 draw calls.
// Look: soft painted colours, 3-step toon shading, brown ink outline #5A3D2B pushed out along the normals of a BackSide copy.
// window.GEMLOOK: has(id), make(id, skinColour) -> THREE.Group in the garage's model units (front +x, y up, ground at 0), tick(group,t,night),
// SKINS (the five paid skin colours), LAYOUT (where the beach pieces stand as a set), wl(id) (boat waterline height).
var GEMLOOK=(()=>{try{
const V3=THREE.Vector3,PI=Math.PI;
const gm=(()=>{const t=new THREE.DataTexture(new Uint8Array([150,150,150,255,208,208,208,255,255,255,255,255]),3,1,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t;})();
const INKC=0x5A3D2B,OUT=.011;
// The game adds its sun and sky light without tone mapping (a sunlit face gets about 1.6x its colour), so lit colours are stored darker:
// LIT brings a sunlit face back to the painted colour of the Look Lab. Flat (unlit) colours are kept as painted.
const LIT=.62,litC=(c,t)=>{t.set(c);return t.multiplyScalar(LIT);};
const push=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*'+OUT.toFixed(4)+';');};m.customProgramCacheKey=()=>'gemlook-ink';return m;};
const MAT={toon:new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm}),toon2:new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm,side:THREE.DoubleSide}),
  flat:new THREE.MeshBasicMaterial({vertexColors:true}),gem:new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm,flatShading:true,emissive:0x1c4a4e}),
  line:(m=>{if(window.OLU)OLU.reg(m,false);return m;})(push(new THREE.MeshBasicMaterial({color:INKC,side:THREE.BackSide}))),gemline:new THREE.MeshBasicMaterial({color:0x2E7F8A,side:THREE.BackSide})};
const C={ink:'#4A3528',cream:'#F3EBDD',wood:'#A8703F',straw:'#E3C27A',wicker:'#C99A5B',sage:'#8FA98A',sea:'#4F7F8C',brick:'#C8553D',gold:'#E0A82E',steel:'#E9E4D8',fur:'#AD8259',lamp:'#FFE9A8'};
const M={isM:1},skin=c=>({c,two:1}),toon=c=>c;
// part(geometry, colour | M | skin(colour), parent, position, scale, rotation, opts{flat,op,two,noLine,keep,name})
function part(g,col,parent,p,s,r,o){p=p||[0,0,0];s=s||[1,1,1];r=r||[0,0,0];o=o||{};g.scale(s[0],s[1],s[2]);
  const m=new THREE.Mesh(g);m.position.set(p[0],p[1],p[2]);m.rotation.set(r[0],r[1],r[2]);
  m.userData.gl={kind:col===M?'skin':o.flat?(o.op?'flatT':'flat'):(o.two||col.two)?'toon2':o.gem?'gem':'toon',col:col===M?null:(col.c||col),op:o.op,line:!o.flat&&!o.noLine&&!o.gem,keep:o.keep,name:o.name};
  parent.add(m);return m;}
const sph=rad=>new THREE.SphereGeometry(rad==null?1:rad,24,16);
// rounded box: a 6x6x6 box whose outer two rows on each side are bent onto the corner radius
function rbox(w,h,d,rad){const g=new THREE.BoxGeometry(w,h,d,6,6,6),P=g.attributes.position,N=g.attributes.normal,H=[w/2,h/2,d/2];rad=Math.min(rad,H[0],H[1],H[2]);
  const lv=(v,hf)=>{const k=Math.round((v/hf+1)*3),in_=hf-rad;return [-hf,-in_-rad*.55,-in_,0,in_,in_+rad*.55,hf][k];};
  const a=new V3(),c=new V3();for(let i=0;i<P.count;i++){a.set(lv(P.getX(i),H[0]),lv(P.getY(i),H[1]),lv(P.getZ(i),H[2]));
    c.set(Math.max(-H[0]+rad,Math.min(H[0]-rad,a.x)),Math.max(-H[1]+rad,Math.min(H[1]-rad,a.y)),Math.max(-H[2]+rad,Math.min(H[2]-rad,a.z)));
    a.sub(c);if(a.lengthSq()>1e-12){a.normalize();N.setXYZ(i,a.x,a.y,a.z);c.addScaledVector(a,rad);}P.setXYZ(i,c.x,c.y,c.z);}return g;}
const up=new V3(0,1,0);
function tube(a,b,rad,col,parent,o){const A=new V3(a[0],a[1],a[2]),B=new V3(b[0],b[1],b[2]);
  const m=part(new THREE.CylinderGeometry(rad,rad,A.distanceTo(B),10),col,parent,[(A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2],[1,1,1],[0,0,0],o);
  m.quaternion.setFromUnitVectors(up,B.sub(A).normalize());return m;}
function wheel(g,x,y,z,Rw,t,o){o=o||{};
  part(new THREE.TorusGeometry(Rw-t,t,10,24),C.ink,g,[x,y,z]);
  if(o.white)part(new THREE.TorusGeometry(Rw-t*2.2,t*.55,8,24),C.cream,g,[x,y,z],[1,1,1.5],[0,0,0],{noLine:true});
  if(o.spokes)for(let i=0;i<6;i++)part(new THREE.CylinderGeometry(.004,.004,2*(Rw-t),5),C.steel,g,[x,y,z],[1,1,1],[0,0,i*PI/6],{noLine:true});
  else part(new THREE.CylinderGeometry(Rw-t*1.7,Rw-t*1.7,t*1.3,20),o.hub||C.cream,g,[x,y,z],[1,1,1],[PI/2,0,0],{noLine:true});
  part(sph(t*.8),o.cap||C.gold,g,[x,y,z],[1,1,1.25],[0,0,0],{noLine:true});}
const hullG=()=>new THREE.SphereGeometry(1,28,14,0,PI*2,PI/2,PI/2);
function hull(g,L,H,W,main){part(hullG(),C.cream,g,[0,H,0],[L,H,W]);part(sph(),C.wicker,g,[0,H,0],[L*.94,.02,W*.9],[0,0,0],{noLine:true});
  part(new THREE.TorusGeometry(1,.05,8,36),main,g,[0,H,0],[L,W,1],[PI/2,0,0]);}
const gemG=r=>new THREE.LatheGeometry([[0,-r],[r,.12*r],[.62*r,.48*r],[0,.48*r]].map(p=>new THREE.Vector2(p[0],p[1])),8);
const GEMC=['#5FD0D8','#7BE0C8','#6FB6F2'];
function gem(g,r,ci,p,rot,o){return part(gemG(r),GEMC[ci],g,p,[1,1,1],rot,Object.assign({gem:1},o||{}));}
function porthole(g,x,y,z){part(new THREE.TorusGeometry(.03,.009,6,16),C.gold,g,[x,y,z],[1,1,1],[0,0,0],{noLine:true});part(sph(.026),'#35505A',g,[x,y,z-Math.sign(z)*.004],[1,1,.2],[0,0,0],{flat:1});}
const outline=(g,geo,p)=>{const m=new THREE.Mesh(geo);m.position.set(p[0],p[1],p[2]);m.userData.gl={kind:'lineonly'};g.add(m);};

const BUILD={
cruiser(g){
  wheel(g,-.42,.27,0,.27,.022,{spokes:1});wheel(g,.42,.27,0,.27,.022,{spokes:1});
  [-.42,.42].forEach(x=>part(new THREE.TorusGeometry(.3,.016,6,20,PI*.8),M,g,[x,.27,0],[1,1,2.2],[0,0,x<0?.35:.1]));
  [[[-.42,.27,0],[-.08,.25,0]],[[-.08,.25,0],[-.17,.66,0]],[[-.42,.27,0],[-.16,.58,0]],[[-.08,.25,0],[.31,.52,0]],[[-.15,.5,0],[.31,.6,0]],[[.3,.48,0],[.33,.74,0]],[[.33,.72,0],[.42,.27,0]]].forEach(ab=>tube(ab[0],ab[1],.02,M,g));
  tube([.33,.72,0],[.27,.86,0],.014,C.steel,g);tube([.25,.86,-.2],[.25,.86,.2],.015,C.steel,g);
  [-.2,.2].forEach(z=>part(sph(.026),C.wood,g,[.25,.86,z],[1,1,1.6]));
  part(sph(),C.wood,g,[-.18,.69,0],[.11,.035,.065]);
  part(rbox(.26,.02,.13,.008),C.cream,g,[-.44,.6,0]);tube([-.42,.27,.05],[-.5,.6,.05],.008,C.steel,g,{noLine:true});tube([-.42,.27,-.05],[-.5,.6,-.05],.008,C.steel,g,{noLine:true});
  part(new THREE.CylinderGeometry(.055,.055,.02,16),C.cream,g,[-.08,.25,.03],[1,1,1],[PI/2,0,0]);tube([-.08,.25,-.08],[-.08,.25,.09],.01,C.ink,g,{noLine:true});
  part(new THREE.CylinderGeometry(.15,.115,.17,18,1,true),C.wicker,g,[.52,.64,0],[1,1,1],[0,0,0],{two:1});
  part(new THREE.CylinderGeometry(.115,.115,.01,18),C.wicker,g,[.52,.56,0],[1,1,1],[0,0,0],{noLine:true});
  [.6,.67].forEach((y,i)=>part(new THREE.TorusGeometry(.128+i*.016,.008,6,22),C.wood,g,[.52,y,0],[1,1,1],[PI/2,0,0],{noLine:true}));
  const q=new THREE.Group();q.position.set(.52,.76,0);q.rotation.y=.5;g.add(q);
  part(sph(),C.fur,q,[0,0,0],[.085,.075,.08]);[-1,1].forEach(s=>{part(sph(),C.fur,q,[.06*s,.065,0],[.026,.026,.014]);part(sph(.008),'#3A2A24',q,[.034*s,.012,.072],[1,1.2,.6],[0,0,0],{flat:1});});
  part(sph(),C.cream,q,[0,-.02,.055],[.04,.028,.035],[0,0,0],{noLine:true});part(sph(.012),'#3A2A24',q,[0,-.008,.088],[1,.75,.7],[0,0,0],{flat:1});
  part(sph(.024),C.gold,g,[.25,.885,.11]);
  part(rbox(.3,.07,.014,.006),C.cream,g,[-.25,.265,.04],[1,1,1],[0,0,-.04]);
  [[.19,.09],[.31,-.09]].forEach(yz=>{tube([-.08,.25,yz[1]*.8],[-.08,yz[0],yz[1]*.8],.008,C.steel,g,{noLine:true});part(rbox(.075,.016,.045,.006),C.ink,g,[-.08,yz[0],yz[1]]);});
  part(sph(.036),C.steel,g,[.44,.47,0]);part(sph(.026),C.lamp,g,[.468,.47,0],[.5,1,1],[0,0,0],{flat:1});
  part(sph(.022),'#E7754F',g,[-.585,.6,0],[.6,1,1.4]);
  tube([-.14,.26,.03],[-.22,.02,.11],.008,C.steel,g,{noLine:true});
  [[.63,.8,.06],[.6,.83,-.07],[.44,.79,-.09]].forEach((v,i)=>{tube([v[0]-.03,.66,v[2]*.7],v,.005,'#6F8F52',g,{noLine:true});part(sph(.03),i===1?'#E7A6A0':'#FFFDF6',g,v,[1,.45,1]);part(sph(.012),C.gold,g,[v[0],v[1]+.012,v[2]],[1,.6,1],[0,0,0],{noLine:true});});
  [-1,1].forEach(sd=>part(sph(.02),'#8A6440',q,[.035*sd,-.065,.1],[1,.8,1]));
  [-.42,.42].forEach(x=>part(new THREE.TorusGeometry(.235,.006,6,28),C.steel,g,[x,.27,0],[1,1,1],[0,0,0],{noLine:true}));},
scooter(g){
  wheel(g,-.38,.11,0,.11,.04,{hub:M});wheel(g,.38,.11,0,.11,.04,{hub:M});
  part(rbox(.56,.055,.19,.025),M,g,[-.02,.15,0]);part(rbox(.46,.012,.14,.005),C.ink,g,[-.03,.182,0],[1,1,1],[0,0,0],{noLine:true});
  part(new THREE.TorusGeometry(.135,.022,6,16,PI*.6),M,g,[-.38,.11,0],[1,1,2.6],[0,0,.75]);
  tube([.38,.11,0],[.3,.34,0],.03,M,g);tube([.3,.3,0],[.2,.96,0],.024,C.cream,g);
  tube([.2,.96,-.21],[.2,.96,.21],.018,C.steel,g);[-.21,.21].forEach(z=>part(sph(.028),C.ink,g,[.2,.96,z],[1,1,1.9]));
  part(sph(.045),M,g,[.25,.8,0]);part(sph(.03),C.lamp,g,[.285,.8,0],[.6,1,1],[0,0,0],{flat:1});
  part(sph(.022),C.gold,g,[.2,.99,.1]);part(sph(),'#8FE3E0',g,[-.02,.012,0],[.42,.004,.2],[0,0,0],{flat:1,op:.55,keep:1,name:'glow'});
  part(rbox(.46,.014,.028,.005),C.cream,g,[-.03,.184,0],[1,1,1],[0,0,0],{noLine:true});
  part(new THREE.TorusGeometry(.135,.02,6,16,PI*.5),M,g,[.38,.11,0],[1,1,2.4],[0,0,.5]);
  part(sph(.022),'#E7754F',g,[-.515,.2,0],[.6,1,1.6]);
  part(new THREE.TorusGeometry(.03,.011,8,16),C.gold,g,[.294,.34,0],[1,1,1],[PI/2,0,.15]);
  [-.15,.15].forEach(z=>tube([.2,.96,z],[.245,.93,z*1.25],.007,C.ink,g,{noLine:true}));
  tube([-.1,.13,.08],[-.16,.01,.15],.008,C.steel,g,{noLine:true});
  part(rbox(.07,.045,.05,.012),C.ink,g,[.215,.9,0]);part(sph(.012),'#8FE3E0',g,[.215,.925,0],[1,.4,1],[0,0,0],{flat:1});
  [-.1,.1].forEach(z=>part(sph(),'#8FE3E0',g,[-.02,.125,z],[.24,.008,.006],[0,0,0],{flat:1}));},
conv(g){
  [[.44,.31],[.44,-.31],[-.44,.31],[-.44,-.31]].forEach(v=>wheel(g,v[0],.16,v[1],.16,.05,{white:1,hub:C.steel}));
  part(rbox(1.42,.24,.6,.11),M,g,[0,.31,0]);part(rbox(1.3,.04,.615,.018),C.cream,g,[0,.27,0],[1,1,1],[0,0,0],{noLine:true});
  part(rbox(.52,.12,.52,.06),M,g,[.42,.42,0]);part(rbox(.44,.1,.52,.05),M,g,[-.47,.42,0]);
  [-.26,.26].forEach(z=>part(rbox(.24,.07,.04,.018),M,g,[-.6,.465,z],[1,1,1],[0,0,-.14]));
  part(rbox(.44,.03,.47,.012),C.ink,g,[-.03,.425,0],[1,1,1],[0,0,0],{noLine:true});
  [-.12,.12].forEach(z=>part(rbox(.13,.2,.2,.05),C.cream,g,[-.14,.5,z],[1,1,1],[0,0,.16]));
  part(new THREE.TorusGeometry(.058,.011,8,18),C.ink,g,[.09,.53,.12],[1,1,1],[0,PI/2,.35],{noLine:true});
  [-.26,.26].forEach(z=>tube([.19,.44,z],[.13,.65,z],.013,C.steel,g));tube([.13,.65,-.26],[.13,.65,.26],.013,C.steel,g);
  part(new THREE.BoxGeometry(.008,.2,.5),'#CFEFF2',g,[.16,.545,0],[1,1,1],[0,0,.28],{flat:1,op:.45,keep:1});
  [.73,-.73].forEach(x=>part(rbox(.06,.06,.64,.028),C.steel,g,[x,.23,0]));
  [-.2,.2].forEach(z=>{part(sph(.06),'#FFF3C4',g,[.69,.37,z],[.7,1,1]);part(sph(.035),'#E7754F',g,[-.705,.37,z*1.1],[.6,1,1],[0,0,0],{noLine:true});});
  part(rbox(.03,.07,.22,.014),C.steel,g,[.71,.33,0],[1,1,1],[0,0,0],{noLine:true});
  [-1,1].forEach(sd=>{const z=.303*sd;
    [.44,-.44].forEach(x=>part(new THREE.TorusGeometry(.185,.02,6,18,PI),C.steel,g,[x,.17,z],[1,1,1.2],[0,0,0],{noLine:true}));
    tube([-.24,.22,z],[-.24,.42,z],.005,C.ink,g,{noLine:true});tube([.17,.22,z],[.17,.42,z],.005,C.ink,g,{noLine:true});
    part(rbox(.06,.014,.014,.005),C.steel,g,[-.16,.37,z+.004*sd],[1,1,1],[0,0,0],{noLine:true});
    tube([.2,.44,.27*sd],[.22,.5,.33*sd],.007,C.steel,g,{noLine:true});part(sph(.032),C.steel,g,[.22,.51,.34*sd],[.5,1,1]);
    part(new THREE.TorusGeometry(.058,.012,6,16),C.steel,g,[.7,.37,.2*sd],[1,1,1],[0,PI/2,0],{noLine:true});});
  for(let i=0;i<5;i++)part(rbox(.014,.075,.016,.005),C.ink,g,[.728,.33,-.08+i*.04],[1,1,1],[0,0,0],{noLine:true});
  part(rbox(.5,.008,.06,.003),C.cream,g,[.42,.482,0],[1,1,1],[0,0,0],{noLine:true});part(sph(.02),C.gold,g,[.66,.49,0],[1.6,1,1]);
  part(rbox(.06,.06,.48,.02),M,g,[.15,.455,0]);
  part(rbox(.19,.1,.14,.025),C.wicker,g,[-.48,.52,0]);part(new THREE.TorusGeometry(.055,.009,6,14,PI),C.wood,g,[-.48,.57,0],[1,1,1],[0,0,0],{noLine:true});
  part(rbox(.2,.012,.15,.005),'#E7A6A0',g,[-.48,.575,0],[1,1,1],[0,.2,0],{noLine:true});
  part(rbox(.012,.05,.16,.004),C.cream,g,[-.765,.27,0],[1,1,1],[0,0,0],{noLine:true});tube([-.7,.19,.18],[-.8,.19,.18],.016,C.steel,g);},
sail(g,world){
  hull(g,.64,.25,.25,M);
  const ms0=new THREE.Group();ms0.position.x=.06;ms0.rotation.y=world?.5:0;g.add(ms0);const ms=new THREE.Group();ms.position.x=-.06;ms0.add(ms);/* the mainsail and boom swing out in the world so Kip can sit at the stern */
  tube([.06,.2,0],[.06,1.3,0],.018,C.wood,g);tube([.06,.38,0],[-.52,.38,0],.014,C.wood,ms);
  const xe=y=>.04-.54*(1.22-y)/.8;
  for(let i=0;i<5;i++){const y0=.42+i*.16,y1=y0+.16,s=new THREE.Shape();s.moveTo(.04,y0);s.lineTo(xe(y0),y0);s.lineTo(xe(y1),y1);s.lineTo(.04,y1);
    part(new THREE.ShapeGeometry(s),i%2?skin(C.cream):M,ms,[0,0,0],[1,1,1],[0,0,0],{noLine:true});}
  const j=new THREE.Shape();j.moveTo(.09,1.12);j.lineTo(.09,.36);j.lineTo(.58,.31);part(new THREE.ShapeGeometry(j),skin(C.cream),g,[0,0,0],[1,1,1],[0,0,0],{noLine:true});
  tube([.09,1.12,0],[.58,.31,0],.006,C.wood,g,{noLine:true});tube([.04,1.22,0],[-.5,.42,0],.006,C.wood,ms,{noLine:true});
  const f=new THREE.Shape();f.moveTo(.06,1.3);f.lineTo(.06,1.22);f.lineTo(-.1,1.26);part(new THREE.ShapeGeometry(f),M,g,[0,0,0],[1,1,1],[0,0,0],{noLine:true});
  part(rbox(.2,.05,.3,.02),C.wood,g,[-.3,.27,0]);part(rbox(.035,.16,.02,.008),C.wood,g,[-.63,.2,0]);
  [-1,1].forEach(sd=>{porthole(g,.2,.165,.226*sd);porthole(g,-.05,.165,.238*sd);porthole(g,-.3,.165,.212*sd);});
  tube([-.62,.3,0],[-.42,.35,.04],.011,C.wood,g);part(sph(.018),C.gold,g,[-.42,.35,.04]);
  part(rbox(.16,.03,.26,.012),M,g,[-.3,.305,0]);
  part(new THREE.TorusGeometry(.045,.014,6,16),C.cream,g,[.33,.275,.07],[1,1,1],[PI/2,0,0]);part(new THREE.TorusGeometry(.028,.012,6,14),C.cream,g,[.33,.295,.07],[1,1,1],[PI/2,0,0],{noLine:true});
  part(sph(.026),C.gold,g,[.06,1.31,0]);
  for(let i=0;i<4;i++)part(new THREE.TorusGeometry(.05,.016,6,8,PI/2),i%2?toon(C.cream):M,g,[-.12,.33,-.13],[1,1,1],[.5,0,i*PI/2],{noLine:i%2});
  part(rbox(.11,.08,.09,.02),C.sea,g,[-.1,.31,.1]);part(rbox(.115,.02,.095,.008),C.cream,g,[-.1,.355,.1],[1,1,1],[0,0,0],{noLine:true});
  [.52,.42].forEach((x,i)=>tube([x,.26,-.1+i*.03],[x,.36,-.1+i*.03],.006,C.steel,g,{noLine:true}));tube([.52,.36,-.1],[.42,.36,-.07],.006,C.steel,g,{noLine:true});
  for(let i=1;i<5;i++){const y=.42+i*.16;tube([.04,y,0],[xe(y),y,0],.004,C.wood,ms,{noLine:true});}},
coffeeboat(g){
  hull(g,.76,.27,.38,M);
  part(rbox(.52,.2,.2,.03),C.sage,g,[0,.37,.06]);part(rbox(.57,.03,.25,.012),C.cream,g,[0,.485,.06]);
  part(rbox(.15,.13,.11,.025),C.steel,g,[-.14,.565,.05]);part(sph(.018),C.gold,g,[-.14,.59,.11],[1,1,1],[0,0,0],{noLine:true});
  [.06,.15,.105].forEach((x,i)=>part(new THREE.CylinderGeometry(.026,.02,.05,12),C.cream,g,[x,i<2?.525:.575,.08]));
  [[-.32,-.2],[.32,-.2],[-.32,.24],[.32,.24]].forEach(v=>tube([v[0],.25,v[1]],[v[0],v[1]<0?.95:.86,v[1]],.014,C.wood,g));
  const aw=new THREE.Group();aw.position.set(0,.92,.02);aw.rotation.x=.2;g.add(aw);
  for(let i=0;i<6;i++)part(rbox(.128,.024,.6,.01),i%2?toon(C.cream):M,aw,[-.32+i*.128,0,0]);
  for(let i=0;i<7;i++)part(sph(.02),C.lamp,g,[-.33+i*.11,.82-Math.sin(i/6*PI)*.03,.3],[1,1,1],[0,0,0],{flat:1});
  for(let i=0;i<4;i++)part(new THREE.TorusGeometry(.07,.024,8,8,PI/2),i%2?toon(C.cream):M,g,[.5,.33,.27],[1,1,1],[0,.5,i*PI/2],{noLine:i%2});
  part(rbox(.13,.17,.016,.006),C.ink,g,[-.47,.4,.14],[1,1,1],[-.2,-.5,0]);part(rbox(.07,.012,.004,.001),C.cream,g,[-.466,.42,.151],[1,1,1],[-.2,-.5,0],{noLine:true});
  part(new THREE.CylinderGeometry(.05,.05,.14,12),C.wood,g,[.42,.34,-.1]);part(new THREE.CylinderGeometry(.065,.065,.025,14),C.cream,g,[.42,.42,-.1]);
  for(let i=0;i<6;i++)part(sph(),i%2?toon(C.cream):M,aw,[-.32+i*.128,-.022,.3],[.064,.05,.012]);
  part(new THREE.CylinderGeometry(.1,.1,.014,18),M,aw,[0,.03,-.12]);part(new THREE.CylinderGeometry(.075,.055,.11,16),C.cream,aw,[0,.09,-.12]);
  part(new THREE.TorusGeometry(.034,.012,6,14),C.cream,aw,[.085,.09,-.12]);part(new THREE.CylinderGeometry(.062,.062,.006,16),'#6B4A33',aw,[0,.146,-.12],[1,1,1],[0,0,0],{noLine:true});
  [0,1,2].forEach(i=>part(sph(.022),'#FFFDF6',aw,[(i-1)*.03,.22+i*.05,-.12],[1,1,1],[0,0,0],{flat:1,op:.75,keep:1,name:'steam'}));
  part(new THREE.CylinderGeometry(.06,.06,.008,14),C.cream,g,[.2,.504,.01],[1,1,1],[0,0,0],{noLine:true});
  [[.18,.02],[.225,0],[.2,-.03]].forEach(v=>{part(rbox(.036,.03,.036,.006),'#6B4A33',g,[v[0],.523,v[1]]);part(rbox(.03,.006,.03,.002),'#FFFDF6',g,[v[0],.54,v[1]],[1,1,1],[0,0,0],{noLine:true});});
  for(let i=0;i<7;i++){const t=new THREE.Shape();t.moveTo(-.035,0);t.lineTo(.035,0);t.lineTo(0,-.08);part(new THREE.ShapeGeometry(t),[M,skin(C.cream),skin(C.sage)][i%3],g,[-.27+i*.09,.84-Math.sin(i/6*PI)*.04,-.2],[1,1,1],[0,0,0],{noLine:true});}
  [-1,1].forEach(sd=>{porthole(g,.3,.17,.33*sd);porthole(g,-.3,.17,.33*sd);porthole(g,0,.17,.362*sd);});
  part(new THREE.CylinderGeometry(.05,.036,.07,12),'#C97B4A',g,[.6,.31,0]);[[0,.4,0],[.035,.38,.02],[-.03,.385,-.02]].forEach(v=>part(sph(.04),'#7A9A78',g,[.6+v[0],v[1],v[2]]));
  [-.07,.07].forEach(x=>{part(new THREE.CylinderGeometry(.008,.008,.1,6),C.wood,g,[x+.05,.32,.26],[1,1,1],[0,0,0],{noLine:true});part(new THREE.CylinderGeometry(.04,.04,.018,12),M,g,[x+.05,.375,.26]);});
  part(rbox(.09,.006,.004,.001),C.cream,g,[-.463,.39,.156],[1,1,1],[-.2,-.5,0],{noLine:true});part(rbox(.05,.006,.004,.001),C.cream,g,[-.46,.362,.161],[1,1,1],[-.2,-.5,0],{noLine:true});},
// ---- Beach shack set, one piece each (origin at the piece's foot) ----
ds1(g){/* deck chair */ const ch=new THREE.Group();ch.rotation.y=.4;g.add(ch);
  [-.17,.17].forEach(z=>{tube([-.22,.02,z],[.14,.56,z],.014,C.wood,ch);tube([.2,.02,z],[-.12,.34,z],.014,C.wood,ch);});
  tube([.14,.56,-.17],[.14,.56,.17],.012,C.wood,ch);tube([-.22,.02,-.17],[-.22,.02,.17],.012,C.wood,ch);tube([-.12,.34,-.17],[-.12,.34,.17],.012,C.wood,ch);
  [[.07,.39,1.18,.38],[-.06,.28,-.785,.18]].forEach(v=>{const cv=new THREE.Group();cv.position.set(v[0],v[1],0);cv.rotation.z=v[2];ch.add(cv);
    for(let i=0;i<5;i++)part(rbox(v[3],.014,.064,.005),i%2?toon(C.cream):M,cv,[0,0,-.128+i*.064]);});},
ds2(g){/* straw umbrella */ tube([0,0,0],[0,1,0],.02,C.wood,g);
  part(new THREE.ConeGeometry(.56,.14,16,1,true),'#CFA95E',g,[0,.9,0],[1,1,1],[0,0,0],{two:1});part(new THREE.ConeGeometry(.5,.3,16),C.straw,g,[0,1.02,0]);
  for(let i=0;i<8;i++){const a=i*PI/4;tube([0,1.17,0],[Math.cos(a)*.5,.875,Math.sin(a)*.5],.006,'#B98F45',g,{noLine:true});}
  part(sph(.03),C.wood,g,[0,1.19,0]);},
ds3(g){/* surfboard */ part(sph(),M,g,[0,.5,0],[.1,.5,.022],[.05,.3,-.12]);part(sph(),C.cream,g,[0,.5,0],[.022,.5,.025],[.05,.3,-.12],{noLine:true});
  part(sph(),C.gold,g,[0,.5,0],[.06,.06,.024],[.05,.3,-.12],{noLine:true});},
ds4(g){/* hammock between two posts */ tube([-.4,0,.06],[-.4,.58,.06],.022,C.wood,g);tube([.4,0,-.06],[.4,.58,-.06],.022,C.wood,g);
  const hm=new THREE.Group();hm.position.set(0,.54,0);hm.rotation.y=.149;g.add(hm);
  part(hullG(),C.cream,hm,[0,-.04,0],[.31,.17,.13],[0,0,0],{two:1});
  [-1,1].forEach(sd=>{tube([.4*sd,.04,0],[.29*sd,-.05,0],.008,C.wood,hm,{noLine:true});tube([.4*sd,.04,0],[.26*sd,-.06,.06],.006,C.wood,hm,{noLine:true});tube([.4*sd,.04,0],[.26*sd,-.06,-.06],.006,C.wood,hm,{noLine:true});});
  [-.18,-.06,.06,.18].forEach(x=>{const k=Math.sqrt(1-(x/.31)*(x/.31)),tg=new THREE.TorusGeometry(1,.09,6,14,PI);tg.rotateZ(PI);part(tg,M,hm,[x,-.04,0],[.135*k,.176*k,.28],[0,PI/2,0],{noLine:true});});
  part(sph(),M,hm,[-.17,-.07,0],[.075,.035,.07]);},
ds5(g){/* beach ball */ for(let i=0;i<6;i++)part(new THREE.SphereGeometry(.11,6,12,i*PI/3,PI/3),[M,toon(C.cream),toon(C.gold)][i%3],g,[0,.11,0],[1,1,1],[.4,0,.3],{noLine:true});outline(g,sph(.11),[0,.11,0]);},
ds6(g){/* bucket and spade */ part(new THREE.CylinderGeometry(.065,.048,.1,14),C.gold,g,[-.05,.05,.05]);part(new THREE.TorusGeometry(.06,.007,6,14,PI),C.cream,g,[-.05,.1,.05],[1,1,1],[0,.6,0],{noLine:true});
  tube([.05,0,-.05],[.09,.2,-.08],.008,C.wood,g);part(rbox(.05,.07,.012,.005),C.brick,g,[.095,.23,-.082],[1,1,1],[0,0,-.2]);},
ds7(g){/* side table with a drink */ part(new THREE.CylinderGeometry(.1,.1,.016,14),C.wood,g,[0,.2,0]);tube([0,0,0],[0,.2,0],.014,C.wood,g);
  part(new THREE.CylinderGeometry(.03,.024,.07,12),'#FBD9A0',g,[0,.245,0]);tube([0,.24,0],[.03,.33,.01],.004,C.brick,g,{noLine:true});part(sph(.018),'#E7754F',g,[-.025,.285,0],[1,1,.3],[0,0,0],{noLine:true});},
p5(g){
  part(rbox(.72,.32,.46,.05),C.wood,g,[0,.19,0]);
  [.06,.33].forEach(y=>part(rbox(.74,.05,.48,.02),C.gold,g,[0,y,0]));[-.23,.23].forEach(x=>part(rbox(.07,.33,.48,.02),C.gold,g,[x,.19,0],[1,1,1],[0,0,0],{noLine:true}));
  part(rbox(.1,.12,.04,.015),C.gold,g,[0,.27,.235]);part(sph(.016),C.ink,g,[0,.26,.258],[1,1.4,.5],[0,0,0],{flat:1});
  const lid=new THREE.Group();lid.position.set(0,.36,-.23);lid.rotation.x=-1.15;g.add(lid);
  part(rbox(.72,.16,.46,.075),C.wood,lid,[0,.08,.23]);[-.23,.23].forEach(x=>part(rbox(.07,.17,.48,.075),C.gold,lid,[x,.08,.23],[1,1,1],[0,0,0],{noLine:true}));
  const pos=[[-.22,.42,.06],[0,.44,.1],[.22,.42,.05],[-.1,.44,-.08],[.13,.44,-.1],[-.25,.42,-.1],[.26,.41,-.08],[-.1,.5,.02],[.12,.5,.03],[-.56,.09,.3],[.52,.09,.36],[.64,.07,.08],[-.4,.06,.45]];
  pos.forEach((p,i)=>gem(g,.075+(i%4)*.012,i%3,p,[i<9?(i%3-1)*.5:2.2+i,i*1.3,(i%2-.5)*.7]));
  gem(g,.15,0,[.02,.72,0],[.25,0,.1],{keep:1,name:'hero'});
  [-.115,.115].forEach(x=>part(rbox(.006,.2,.466,.002),C.ink,g,[x,.195,0],[1,1,1],[0,0,0],{noLine:true}));
  [-.23,.23].forEach(x=>[.06,.33].forEach(y=>[-1,1].forEach(sd=>part(sph(.02),'#F6D36B',g,[x,y,.243*sd],[1,1,.6],[0,0,0],{noLine:true}))));
  [-1,1].forEach(sd=>part(new THREE.TorusGeometry(.055,.013,6,14,PI),C.gold,g,[.372*sd,.21,0],[1,1,1],[0,PI/2,PI]));
  part(rbox(.64,.02,.38,.008),'#B5504A',lid,[0,.004,.23],[1,1,1],[0,0,0],{noLine:true});
  part(rbox(.66,.03,.4,.01),'#3A2A24',g,[0,.345,0],[1,1,1],[0,0,0],{noLine:true});
  [[-.32,.72,.1],[.3,.8,0],[.02,1,-.02],[.55,.28,.35],[-.5,.3,.3],[-.2,.95,.05]].forEach(p=>part(new THREE.OctahedronGeometry(.03),'#FFFDF6',g,p,[1,1.8,1],[0,0,0],{flat:1,keep:1,name:'spark'}));}};
// default colour, scale to the garage's model units (the old Blender models' size), boat waterline (lab units)
const DEF={cruiser:[C.sage,1.25],scooter:[C.sea,1.22],conv:[C.brick,1.85],sail:[C.brick,1.6,.1],coffeeboat:[C.brick,1.56,.1],p5:[null,1.2],
  ds1:[C.sea,1.25],ds2:[C.sea,1.25],ds3:[C.sea,1.25],ds4:[C.sea,1.25],ds5:[C.sea,1.25],ds6:[C.sea,1.25],ds7:[C.sea,1.25]};
// ---- bake: merge every part into a few meshes ----
function bake(root){root.updateMatrixWorld(true);const B={},col=new THREE.Color(),nm=new THREE.Matrix3(),v=new V3(),n=new V3();
  const put=(k,geo,mw,c)=>{const b=B[k]||(B[k]={p:[],n:[],c:[]}),g=geo.index?geo.toNonIndexed():geo,P=g.attributes.position,N=g.attributes.normal;nm.getNormalMatrix(mw);if(c)col.set(c);
    const lit=k!=='flat'&&k!=='flatT';if(c&&lit)col.multiplyScalar(LIT);
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mw);b.p.push(v.x,v.y,v.z);n.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();b.n.push(n.x,n.y,n.z);if(c)b.c.push(col.r,col.g,col.b);else b.c.push(1,1,1);}};
  const gone=[],keep=[];root.traverse(m=>{if(!m.isMesh||!m.userData.gl)return;const u=m.userData.gl;
    if(u.keep){keep.push(m);return;}gone.push(m);
    if(u.kind==='lineonly'){put('line',m.geometry,m.matrixWorld);return;}
    put(u.kind,m.geometry,m.matrixWorld,u.col);
    if(u.kind==='gem'){const mw=m.matrixWorld.clone().multiply(new THREE.Matrix4().makeScale(1.09,1.09,1.09));put('gemline',m.geometry,mw);}
    else if(u.line)put('line',m.geometry,m.matrixWorld);});
  keep.forEach(m=>{const u=m.userData.gl;m.name=u.name||'';
    if(u.kind==='gem'){m.material=MAT.gem;const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry,c=new Float32Array(g.attributes.position.count*3);litC(u.col,col);for(let i=0;i<c.length;i+=3){c[i]=col.r;c[i+1]=col.g;c[i+2]=col.b;}g.setAttribute('color',new THREE.BufferAttribute(c,3));m.geometry=g;
      const l=new THREE.Mesh(g,MAT.gemline);l.scale.setScalar(1.09);m.add(l);}
    else{m.material=new THREE.MeshBasicMaterial({color:new THREE.Color(u.col),transparent:!!u.op,opacity:u.op||1,depthWrite:!u.op});if(u.op)m.renderOrder=2;}});
  gone.forEach(m=>m.parent.remove(m));
  Object.keys(B).forEach(k=>{const b=B[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));
    if(k!=='line'&&k!=='gemline'&&k!=='skin')g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));
    const m=new THREE.Mesh(g,k==='skin'?null:MAT[k]);m.name='gl_'+k;m.castShadow=k!=='line'&&k!=='gemline'&&k!=='flat';root.add(m);});
  return root;}
const TPL={};
function tpl(id,world){const k=id+(world?'@w':'');if(TPL[k])return TPL[k];const g=new THREE.Group();BUILD[id](g,world);bake(g);return TPL[k]=g;}
function make(id,colour,world){const d=DEF[id];if(!d)return null;const inner=tpl(id,world&&id==='sail').clone(true),root=new THREE.Group();inner.scale.setScalar(d[1]);root.add(inner);
  const sk=inner.getObjectByName('gl_skin');if(sk)sk.material=new THREE.MeshToonMaterial({color:litC(colour||d[0]||'#ffffff',new THREE.Color()),gradientMap:gm,side:THREE.DoubleSide});
  root.userData.gemlook=id;root.userData.anim=[];inner.traverse(o=>{o.__islKeep=1;o.__pxSkip=1;if(o.name==='spark'||o.name==='hero'||o.name==='steam'||o.name==='glow')root.userData.anim.push(o);});root.__islKeep=1;root.__pxSkip=1;return root;}
function setSkin(root,colour){const sk=root.getObjectByName('gl_skin');if(sk&&colour)litC(colour,sk.material.color);}
// sparkles twinkle, the big gem turns, steam puffs; the scooter's under-deck glow shows only after dark (night 0..1; pass 1 in the showroom)
function tick(root,t,night){const A=root&&root.userData.anim;if(!A)return;A.forEach((o,i)=>{
  if(o.name==='spark'){const k=Math.max(0,Math.sin(t*2.4+i*1.7));o.scale.setScalar(.2+k);o.rotation.y=t;}
  else if(o.name==='steam'){const k=Math.max(0,Math.sin(t*2.4+i*1.7));o.scale.setScalar(.7+k*.5);}
  else if(o.name==='hero'){o.rotation.y=t*.8;o.position.y=.72+Math.sin(t*1.8)*.02;}
  else if(o.name==='glow'){o.visible=(night==null?1:night)>.35;}});}
const SKINS=[['brick','#C8553D','Brick red'],['sea','#4F7F8C','Sea blue'],['sage','#8FA98A','Sage green'],['mustard','#D99A2B','Mustard'],['coral','#E7A6A0','Coral pink']];
// where the beach pieces stand when shown together (lab layout, lab units): [x, z]
// a gem boat ready for the sea: bow +x, waterline at y 0, Kip's spot (stern seat / behind the counter) at the origin
const BOATW={sail:{s:2.15,x:.36,z:0,deck:.52},coffeeboat:{s:2.1,x:0,z:.22,deck:.56}};
function boat(id,colour){const w=BOATW[id],m=make(id,colour,true);if(!w||!m)return null;const k=DEF[id][1]*w.s;m.scale.setScalar(w.s);m.position.set(w.x*k,-DEF[id][2]*k,w.z*k);const g=new THREE.Group();g.add(m);g.userData.gem=m;g.__islKeep=1;return g;}
const LAYOUT={ds1:[-.05,.42],ds2:[.5,-.05],ds3:[.92,.1],ds4:[-.5,-.56],ds5:[.42,.7],ds6:[-.45,.1],ds7:[-.42,.62]};
return{has:id=>!!DEF[id],make,boat,BOATW,setSkin,tick,SKINS,LAYOUT,DEF,col:id=>DEF[id]&&DEF[id][0],wl:id=>DEF[id]&&DEF[id][2]?DEF[id][2]*DEF[id][1]:0,scale:id=>DEF[id]?DEF[id][1]:1};
}catch(e){console.warn('gemlook',e);return null;}})();
window.GEMLOOK=GEMLOOK;
