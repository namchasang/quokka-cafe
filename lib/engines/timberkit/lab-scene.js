/* Timber Kit lab: a little Timber Town on a hillside (Conques-like): terraces climbing away from the camera, half-timbered houses on
   stone ground floors with steep lauze roofs, a corner turret, Woodwork Hall with its two spires, log cabins and the sawmill by the
   stream with its wheel turning, an arched footbridge, log piles, lanterns, chimney smoke, fir forest (Tree Engine 'fir').
   ?q=low|medium|high · Night slider · a checkbox per kit layer · Kip at game height for scale. */
const QQ=(location.search.match(/q=(\w+)/)||[])[1]||'high',QN=QQ.startsWith('l')?0:QQ.startsWith('m')?1:2;
scene.background=new THREE.Color(0xa8c8dc);scene.fog=new THREE.Fog(0xa8c8dc,90,260);
const creek=z=>14+Math.sin(z*.08)*3;
const HV=(x,z)=>{let h=Math.max(0,(-z+18))*.13;h=Math.min(h,9)+Math.sin(x*.11)*.4+Math.cos(z*.13+x*.05)*.3;/* terraces: soften into steps */const st=1.6,q=h/st,f=q-Math.floor(q);h=(Math.floor(q)+Math.min(1,Math.max(0,(f-.7)/.3)))*st*.6+h*.4;
  const c=Math.abs(x-creek(z));if(c<2.4)h-=(2.4-c)*.55;if(z>18)h=Math.max(h,.2);return h;};
const T=TerrainEngine.create({size:[140,140],center:[0,-10],res:.5,heightAt:HV,seaLevel:-5,paths:[{pts:[[-6,30],[-4,14],[2,4],[-2,-6],[4,-16],[0,-26]],w:1.6,kind:'path'},{pts:[[2,4],[13,6],[20,8]],w:1.2,kind:'path'}],
  palette:{g0:'#4f6a34',g1:'#5c773c',g2:'#6a8444',g3:'#78904c',g4:'#869a56',dry:'#8a8a5a',dirt:'#6a4a32',rock:'#8a8378',path:'#b49a72',pathE:'#9a805a',gravel:'#a89a84'}});scene.add(T.mesh);
const K=TIMBERKIT.create({heightAt:HV,quality:QN,seed:5});
/* Woodwork Hall on the plaza, front facing the camera */
K.hall({x:-2,z:-8,w:6.5,l:14,h:7,sign:'WOODWORK HALL',name:'hall'});
/* houses on the terraces */
const H1=[[-16,2,5,4.4,2,'timber',{turret:'r'}],[-24,-6,4.6,4.2,3,'timber',{}],[-14,-18,5.4,4.6,2,'stone',{roof:'hip'}],[10,-4,4.8,4.4,2,'timber',{balcony:1}],[16,-14,5,4.2,3,'timber',{dormers:2}],[-26,10,4.4,4,2,'plaster',{}],[8,-22,4.6,4.4,2,'timber',{turret:'l'}],[-8,8,4.2,4,2,'timber',{}]];
H1.forEach(([x,z,w,d,f,up,o],i)=>K.house(Object.assign({x,z,w,d,floors:f,upper:up,rot:(i%3-1)*.12,dormers:i%2},o)));
K.cabin({x:24,z:16,w:5,d:4.4,rot:-.3});K.cabin({x:-22,z:24,w:5.4,d:4.4,rot:.2});
K.mill({x:20,z:4,rot:-Math.PI/2+.1,name:'mill'});
K.arch({x1:creek(10)-3.5,z1:10,x2:creek(10)+3.5,z2:10,y:HV(creek(10)-3.5,10),h:.9});
K.logs(28,24,{n:4,rows:3});K.logs(30,18,{n:3,rows:2,rot:.4});
K.lane([[-6,30],[-4,14],[2,4],[-2,-6]],{w:2.2});K.lane([[2,4],[13,6],[16,8]],{w:1.8});K.wall([[-30,-1],[-6,-1]],{});K.wall([[4,-11],[24,-11]],{});K.steps(-4,0,0,5,{});
[[-6,22],[-4,10],[2,2],[-1,-14],[12,7]].forEach(([x,z])=>K.lantern(x,z));K.well(4,-2);K.stall(-8,2,.1);K.bench(6,10,-.4);K.barrel(-10,4);K.barrel(-10.7,4.4);K.cart(-14,12,.6);
K.signpost('TIMBER TOWN',-6,28,0);
scene.add(K.finish());
/* fir forest round the town (Tree Engine) */
try{const TE=TreeEngine.create({density:[.4,.6,.9][QN]});let s=3;const rr=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  for(let i=0;i<[50,90,150][QN];i++){const a=rr()*6.28,R=40+rr()*30,x=Math.cos(a)*R,z=-10+Math.sin(a)*R*.9;if(z>20)continue;TE.plant('fir',x,HV(x,z),z,i*13,.9+rr()*.4);}
  const g=TE.build();scene.add(g);onFrame(t=>TE.update(t));}catch(e){console.warn(e);}
/* Kip for scale (game height 2.3) */
try{const kip=ANIME_CHARS.create(ANIME_CHARS.CAST.kip,{});kip.root.scale.setScalar(2.3/1.55);kip.root.position.set(-4,HV(-4,12),12);scene.add(kip.root);onFrame((t,dt)=>kip.update(dt,0));}catch(e){console.warn(e);}
/* controls: night, layers, quality */
let dark=0;ui('<label>Night <input id="nt" type="range" min="0" max="1" step=".05" value="0"></label>');document.getElementById('nt').oninput=e=>{dark=+e.target.value;};
ui('Quality: '+['low','medium','high'].map((q,i)=>`<a href="?q=${q}" style="color:${i===QN?'#ffd86a':'#9fd3ea'}">${q}</a>`).join(' · '));
ui(K.layers.map(n=>`<label><input type="checkbox" checked data-l="${n}"> ${n}</label>`).join(''));document.querySelectorAll('[data-l]').forEach(c=>c.onchange=()=>K.setLayer(c.dataset.l,c.checked));
ui('<div style="opacity:.75">draw calls: <span id="dc"></span></div>');
cam.position.set(-2,30,52);ctl.target.set(0,4,-6);
const day={hemi:hemi.intensity,sun:sun.intensity};
onFrame((t,dt)=>{K.tick(dt,{dark,wind:.5});T.update&&T.update(t);hemi.intensity=day.hemi*(1-dark*.65);sun.intensity=day.sun*(1-dark*.8);scene.background.setRGB(.66-dark*.5,.78-dark*.6,.86-dark*.6);scene.fog.color.copy(scene.background);
  document.getElementById('dc').textContent=R.info.render.calls;});
window.__TLAB={K,cam,ctl,look:(x,y,z,tx,ty,tz)=>{cam.position.set(x,y,z);ctl.target.set(tx,ty,tz);ctl.update();},night:v=>{dark=v;const e=document.getElementById('nt');if(e)e.value=v;},calls:()=>R.info.render.calls};
