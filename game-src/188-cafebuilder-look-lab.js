// ---------- Café Builder (Look Lab ?cafeb, Paul 7 Dec 2026: 'ทำ Café Builder', from his Rottnest beach-café photos) ----------
// Kip decorates the ground in front of and around his café himself: tap '🎨 Café Builder' by the café, pick a piece, tap the ground to
// place it, tap a piece to pick it up (drag to move, ⟳ to turn, 🗑 to sell back at half price). Pieces from the photos: white fringed
// umbrellas, navy-striped umbrellas, timber sofas with white cushions, timber coffee tables, rattan bar stools, bistro tables, pink and
// mint chairs, festoon lights on posts, a slatted pergola, a round timber deck, white picket fence, poufs on rope rugs, beach planters.
// Every seat placed (sofa x2, stool, chair) is a real customer seat; tables, sofas, planters and fences are solid. Saved in S.cafeDeco as
// café-local spots (IW(0,0) is the café's origin, front faces +z), so the layout follows the café wherever the island puts it.
var CAFEB_LIVE=true;/* live: Paul, 7 Dec 2026 'cafe builder ขึ้นเกมได้' */
const CAFEB={on:CAFEB_LIVE||/[?&#]cafeb\b/.test(location.search+location.hash),edit:false,sel:null,pick:null,objs:[],R:16};
if(CAFEB.on){
  const M={};const mat=(c,o)=>{const k=c+JSON.stringify(o||{});return M[k]||(M[k]=new THREE.MeshLambertMaterial(Object.assign({color:new THREE.Color(c)},o||{})));};
  const box=(g,w,h,d,c,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=m.receiveShadow=true;g.add(m);return m;};
  const cyl=(g,rt,rb,h,c,x,y,z,seg)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||12),mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
  const TEAK='#b07a4a',TEAK2='#8a5a36',CREAM='#f4efe4',NAVY='#24305a',RATTAN='#c9a46a';
  function stripeTex(a,b,n){const c=mk(64,8),x=c.getContext('2d');for(let i=0;i<n;i++){x.fillStyle=i%2?b:a;x.fillRect(i*64/n,0,64/n,8);}return ctex(c);}
  function umbrella(g,cols,fringe){cyl(g,.035,.035,2.5,'#e8e2d6',0,1.25,0,6);const can=new THREE.Mesh(new THREE.ConeGeometry(1.45,.55,16,1,true),new THREE.MeshLambertMaterial({map:cols,side:THREE.DoubleSide}));can.position.y=2.45;can.castShadow=true;g.add(can);
    if(fringe){const f=new THREE.Mesh(new THREE.CylinderGeometry(1.45,1.45,.16,16,1,true),new THREE.MeshLambertMaterial({color:'#efe8da',side:THREE.DoubleSide,transparent:true,opacity:.92}));f.position.y=2.1;g.add(f);}
    cyl(g,.06,.06,.08,'#d8d2c4',0,2.74,0,8);cyl(g,.28,.32,.08,'#6b6f74',0,.04,0,10);}
  const KINDS={
    umbw:{n:'White fringed umbrella',ic:'⛱️',p:40,build:g=>umbrella(g,stripeTex('#f4efe4','#ece4d2',2),true)},
    umbn:{n:'Navy striped umbrella',ic:'⛱️',p:40,build:g=>umbrella(g,stripeTex(NAVY,'#f8f6ef',8),false)},
    sofa:{n:'Timber sofa',ic:'🛋️',p:90,col:[1.9,.85],seats:[[-.45,.12],[.45,.12]],build:g=>{box(g,1.9,.12,.85,TEAK,0,.3,0);[[-.9,0],[.9,0]].forEach(([x])=>box(g,.1,.55,.85,TEAK,x,.42,0));box(g,1.9,.5,.1,TEAK,0,.62,-.4);
      box(g,1.7,.18,.7,CREAM,0,.45,.03);box(g,1.7,.42,.16,CREAM,0,.75,-.3);[-.95,.95].forEach(x=>[-.35,.35].forEach(z=>box(g,.08,.3,.08,TEAK2,x*.94,.15,z)));}},
    ctable:{n:'Coffee table',ic:'🪵',p:30,col:[1,.6],build:g=>{box(g,1,.1,.6,TEAK2,0,.42,0);[[-.42,-.22],[.42,-.22],[-.42,.22],[.42,.22]].forEach(([x,z])=>box(g,.08,.38,.08,TEAK2,x,.19,z));}},
    stool:{n:'Rattan bar stool',ic:'🪑',p:25,seats:[[0,0]],build:g=>{cyl(g,.24,.24,.08,RATTAN,0,.78,0,12);[[-.15,-.15],[.15,-.15],[-.15,.15],[.15,.15]].forEach(([x,z])=>{const l=box(g,.05,.78,.05,TEAK,x,.39,z);});cyl(g,.2,.2,.04,RATTAN,0,.35,0,12);}},
    bistro:{n:'Bistro table',ic:'🍽️',p:30,col:[.8,.8],build:g=>{cyl(g,.42,.42,.06,'#f2f2ee',0,.8,0,16);cyl(g,.05,.08,.78,'#4a4e55',0,.4,0,8);cyl(g,.25,.28,.05,'#4a4e55',0,.03,0,10);}},
    chairp:{n:'Pink chair',ic:'🪑',p:20,seats:[[0,0]],build:g=>chair(g,'#f0b7b0')},
    chairm:{n:'Mint chair',ic:'🪑',p:20,seats:[[0,0]],build:g=>chair(g,'#9fe0d6')},
    lights:{n:'Festoon lights',ic:'💡',p:35,build:g=>{[-2.4,2.4].forEach(x=>cyl(g,.05,.06,2.9,'#5a4a3a',x,1.45,0,6));for(let i=0;i<=12;i++){const u=i/12,x=-2.4+u*4.8,y=2.75-Math.sin(u*Math.PI)*.5;
      const b=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:'#ffe6a0'}));b.position.set(x,y,0);g.add(b);if(i<12){const x2=-2.4+(i+1)/12*4.8,y2=2.75-Math.sin((i+1)/12*Math.PI)*.5,w=Math.hypot(x2-x,y2-y);
      const c=new THREE.Mesh(new THREE.BoxGeometry(w,.015,.015),mat('#2a2a2a'));c.position.set((x+x2)/2,(y+y2)/2+.05,0);c.rotation.z=Math.atan2(y2-y,x2-x);g.add(c);}}}},
    pergola:{n:'Slatted pergola',ic:'🏖️',p:120,build:g=>{[[-1.6,-1.2],[1.6,-1.2],[-1.6,1.2],[1.6,1.2]].forEach(([x,z])=>cyl(g,.07,.07,2.6,'#e8e4dc',x,1.3,z,8));box(g,3.5,.1,.12,'#e8e4dc',0,2.62,-1.2);box(g,3.5,.1,.12,'#e8e4dc',0,2.62,1.2);
      for(let i=0;i<13;i++)box(g,.12,.05,2.7,'#c8a878',-1.6+i*3.2/12,2.7,0);}},
    deck:{n:'Round timber deck',ic:'🟤',p:80,flat:1,build:g=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,.14,28),new THREE.MeshLambertMaterial({map:plankTex()}));m.position.y=.07;m.receiveShadow=true;g.add(m);cyl(g,2.62,2.62,.1,'#8a6a4a',0,.03,0,28);}},
    fence:{n:'White picket fence',ic:'🤍',p:15,col:[2,.2],build:g=>{box(g,2,.06,.05,'#f8f6f0',0,.55,0);box(g,2,.06,.05,'#f8f6f0',0,.25,0);for(let i=0;i<9;i++){box(g,.12,.8,.04,'#fbfaf6',-.92+i*.23,.4,.04);}}},
    pouf:{n:'Pouf on a rope rug',ic:'🧺',p:20,build:g=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,.03,24),mat('#c8a878'));r.position.y=.02;r.receiveShadow=true;g.add(r);cyl(g,.32,.36,.4,'#efe8da',.4,.22,.1,12);cyl(g,.36,.36,.06,'#d9cdb4',.4,.03,.1,12);}},
    planter:{n:'Beach planter',ic:'🌿',p:25,col:[.8,.8],build:g=>{cyl(g,.38,.32,.5,'#d8cfc0',0,.25,0,12);for(let i=0;i<7;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.28+(i%3)*.06,8,6),mat(i%2?'#7a9a5a':'#8aaa6a'));s.position.set(Math.cos(i)*.22,.65+(i%3)*.1,Math.sin(i)*.22);s.castShadow=true;g.add(s);}}}};
  function chair(g,c){box(g,.48,.05,.46,c,0,.46,0);box(g,.48,.42,.05,c,0,.7,-.22);[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]].forEach(([x,z])=>box(g,.04,.46,.04,c,x,.23,z));}
  let PT=null;function plankTex(){if(PT)return PT;const c=mk(64,64),x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=['#9a6a42','#8a5e3a','#a8744a','#946640'][i%4];x.fillRect(0,i*8,64,8);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,i*8+7,64,1);}PT=ctex(c,{rep:[5,5]});return PT;}
  const O=()=>IW(0,0);
  const gy=(x,z)=>{try{if(IBMAP.done)return Math.max(0,IBMAP.groundAt(x,z));}catch(e){}return 0;};
  /* one placed piece: meshes, solid box, seats */
  function addObj(d){const K=KINDS[d.k];if(!K)return null;const o=O(),x=o.x+d.x,z=o.z+d.z;const g=new THREE.Group();K.build(g);g.position.set(x,gy(x,z),z);g.rotation.y=d.r||0;g.traverse(m=>{m.__islKeep=1;m.__pxSkip=1;});scene.add(g);
    const it={d,g,col:null,seats:[]};const c=Math.cos(d.r||0),s=Math.sin(d.r||0);
    if(K.col){const hw=Math.abs(c)*K.col[0]/2+Math.abs(s)*K.col[1]/2,hd=Math.abs(s)*K.col[0]/2+Math.abs(c)*K.col[1]/2;it.col={x1:x-hw,x2:x+hw,z1:z-hd,z2:z+hd};colliders.push(it.col);}
    (K.seats||[]).forEach(([sx,sz])=>{const q={x:x+sx*c+sz*s,z:z-sx*s+sz*c,busy:false,deco:1};SEATS.push(q);it.seats.push(q);});
    CAFEB.objs.push(it);return it;}
  function delObj(it){scene.remove(it.g);if(it.col){const i=colliders.indexOf(it.col);if(i>=0)colliders.splice(i,1);}it.seats.forEach(q=>{const i=SEATS.indexOf(q);if(i>=0)SEATS.splice(i,1);try{customers.forEach(cu=>{if(cu.seat===q)cu.state='leave';});}catch(e){}});const i=CAFEB.objs.indexOf(it);if(i>=0)CAFEB.objs.splice(i,1);}
  function rebuild(){CAFEB.objs.slice().forEach(delObj);(S.cafeDeco||[]).forEach(addObj);}
  CAFEB.rebuild=rebuild;
  (function wait(){let ok=false;try{ok=running&&(typeof IBMAP==='undefined'||IBMAP.done);}catch(e){ok=running;}if(!ok){setTimeout(wait,1000);return;}rebuild();})();
  const _st=startGame;startGame=function(){const r=_st.apply(this,arguments);setTimeout(()=>{try{rebuild();}catch(e){}},1500);return r;};
  /* ---------- the editor ---------- */
  const css=document.createElement('style');css.textContent=
    '#cbHit{position:fixed;inset:0;z-index:40;touch-action:none}#cbBar{position:fixed;left:8px;right:8px;bottom:8px;z-index:41;background:rgba(20,28,52,.94);border:2px solid #e2c27c;border-radius:14px;padding:8px;color:#f6ecd6;font:600 13px system-ui,sans-serif}'+
    '#cbBar .row{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}#cbBar .it{flex:0 0 auto;min-width:84px;padding:6px;border-radius:10px;background:#2a3558;text-align:center;cursor:pointer;border:2px solid transparent}'+
    '#cbBar .it.on{border-color:#e2c27c;background:#3a4672}#cbBar .it b{display:block;font-size:20px}#cbBar .it small{display:block;font-size:11px;opacity:.85}'+
    '#cbBar .top{display:flex;align-items:center;gap:8px;margin-bottom:6px}#cbBar .top .msg{flex:1;font-size:12px;opacity:.9}#cbBar button{font:700 13px system-ui;padding:6px 12px;border-radius:9px;border:0;background:#e2c27c;color:#1b2440;cursor:pointer}#cbBar button.g{background:#3a4672;color:#f6ecd6}';
  document.head.appendChild(css);
  const hit=document.createElement('div');hit.id='cbHit';hit.hidden=true;document.body.appendChild(hit);
  const bar=document.createElement('div');bar.id='cbBar';bar.hidden=true;document.body.appendChild(bar);
  bar.innerHTML='<div class="top"><b>🎨 Café Builder</b><span class="msg"></span><button class="g" data-a="rot">⟳ Turn</button><button class="g" data-a="del">🗑 Sell</button><button data-a="done">Done</button></div><div class="row"></div>';
  const msg=bar.querySelector('.msg'),row=bar.querySelector('.row');
  Object.keys(KINDS).forEach(k=>{const K=KINDS[k],e=document.createElement('div');e.className='it';e.dataset.k=k;e.innerHTML='<b>'+K.ic+'</b>'+K.n+'<small>'+K.p+' coins</small>';e.onclick=()=>{CAFEB.pick=CAFEB.pick===k?null:k;CAFEB.sel=null;ui2();};row.appendChild(e);});
  function ui2(){row.querySelectorAll('.it').forEach(e=>e.classList.toggle('on',e.dataset.k===CAFEB.pick));
    msg.textContent=CAFEB.sel?'Drag to move · ⟳ turn · 🗑 sell back for half':CAFEB.pick?'Tap the ground to place: '+KINDS[CAFEB.pick].n:'Pick a piece, or tap one you placed';
    bar.querySelectorAll('[data-a=rot],[data-a=del]').forEach(b=>b.style.visibility=CAFEB.sel?'visible':'hidden');
    CAFEB.objs.forEach(it=>it.g.scale.setScalar(it===CAFEB.sel?1.06:1));}
  const save2=()=>{S.cafeDeco=CAFEB.objs.map(it=>it.d);try{save();}catch(e){}};
  bar.addEventListener('click',e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;
    if(a==='done'){CAFEB.close();return;}const it=CAFEB.sel;if(!it)return;
    if(a==='rot'){it.d.r=((it.d.r||0)+Math.PI/4)%(Math.PI*2);const d=it.d;delObj(it);CAFEB.sel=addObj(d);save2();ui2();}
    if(a==='del'){const K=KINDS[it.d.k];S.coins+=Math.floor(K.p/2);delObj(it);CAFEB.sel=null;save2();ui2();try{popText('+'+Math.floor(K.p/2),{x:player.x,y:2,z:player.z});}catch(e){}}});
  const rc=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),hv=new THREE.Vector3(),nv=new THREE.Vector2();
  function ground(e){nv.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);rc.setFromCamera(nv,camera);if(!rc.ray.intersectPlane(pl,hv))return null;return{x:hv.x/scene.scale.x,z:hv.z/scene.scale.z};}
  const onRoad=(x,z)=>{try{const m=IBMAP.toMap(x,z);return IBMAP.onPathMap(m[0],m[1],.4);}catch(e){return false;}};
  const okSpot=(x,z,skip)=>{const o=O();if(Math.hypot(x-o.x,z-o.z)>CAFEB.R||onRoad(x,z))return false;if(skip&&skip.col){const i=colliders.indexOf(skip.col);if(i>=0)colliders.splice(i,1);const b=blocked(x,z);colliders.push(skip.col);return!b;}return!blocked(x,z);};
  let drag=null;
  hit.addEventListener('pointerdown',e=>{e.preventDefault();const p=ground(e);if(!p)return;
    let best=null,bd=1.1;CAFEB.objs.forEach(it=>{const d=Math.hypot(it.g.position.x-p.x,it.g.position.z-p.z);if(d<bd){bd=d;best=it;}});
    if(best&&!CAFEB.pick){CAFEB.sel=best;drag={id:e.pointerId,it:best,moved:false};try{hit.setPointerCapture(e.pointerId);}catch(_){}ui2();return;}
    if(CAFEB.pick){const K=KINDS[CAFEB.pick];if(!okSpot(p.x,p.z)){toast('Not there: keep it on open ground near the café',2);return;}if(!pay(K.p))return;const o=O();
      const d={k:CAFEB.pick,x:+(p.x-o.x).toFixed(2),z:+(p.z-o.z).toFixed(2),r:0};CAFEB.sel=addObj(d);save2();ui2();return;}
    CAFEB.sel=null;ui2();});
  hit.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const p=ground(e);if(!p)return;const it=drag.it;if(!okSpot(p.x,p.z,it))return;const o=O();
    it.g.position.set(p.x,gy(p.x,p.z),p.z);it.d.x=+(p.x-o.x).toFixed(2);it.d.z=+(p.z-o.z).toFixed(2);drag.moved=true;});
  hit.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const it=drag.it,mv=drag.moved;drag=null;if(mv){const d=it.d;delObj(it);CAFEB.sel=addObj(d);save2();ui2();}});
  /* the camera looks down on the café while building */
  let keepP=null,keepZ=1;
  const _uc=updateCamera;updateCamera=function(dt,snap){if(!CAFEB.edit)return _uc(dt,snap);const px=player.x,pz=player.z,o=O();player.x=o.x;player.z=o.z+3;try{return _uc(dt,snap);}finally{player.x=px;player.z=pz;}};
  CAFEB.open=function(){if(!running||overlay)return;S.cafeDeco=S.cafeDeco||[];CAFEB.edit=true;overlay='cafeb';keepZ=zm;zm=Math.min(2.8,Math.max(zm,2.2));hit.hidden=false;bar.hidden=false;try{ui.hud.hidden=true;ui.act.hidden=true;}catch(e){}CAFEB.pick=null;CAFEB.sel=null;ui2();};
  CAFEB.close=function(){CAFEB.edit=false;overlay=null;zm=keepZ;hit.hidden=true;bar.hidden=true;CAFEB.sel=null;ui2();try{ui.hud.hidden=false;}catch(e){}save2();};
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(!VISIT&&zoneOf(player.x)==='island'){const p=IW(4.2,-.6);T.push({x:p.x,z:p.z,r:1.6,label:'🎨 Café Builder · decorate the café front',act:CAFEB.open});}}catch(e){}return T;};
  window.__CAFEB=CAFEB;
}
