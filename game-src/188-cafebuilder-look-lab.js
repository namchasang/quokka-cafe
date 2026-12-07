// ---------- Café Builder (Paul 7 Dec 2026: 'ทำ Café Builder', from his Rottnest beach-café photos; live 'cafe builder ขึ้นเกมได้') ----------
// Kip decorates the ground round his café: tap '🎨 Café Builder' by the café. Works like the Island Builder (Paul, 7 Dec 2026): pick a piece,
// it appears as a draft with a ring under it (tap or drag on the ground to move it), ⟳ turns it, a colour swatch paints it, ✓ buys and places
// it, ✕ cancels. ✋ (hand) picks a placed piece: then ⟳ turn, ✥ move, colour, 🗑 sell back for half; ✓ keeps the change, ✕ puts it back.
// Pieces from the photos: fringed umbrellas, striped umbrellas, timber sofas, coffee tables, rattan bar stools, bistro tables, chairs,
// festoon lights, a slatted pergola, a round timber deck, picket fence, poufs on rope rugs, beach planters. Every seat placed (sofa x2,
// stool, chair) is a real customer seat; tables, sofas, planters and fences are solid. Saved in S.cafeDeco ({k,x,z,r,c}) as café-local spots
// (IW(0,0) is the café's origin, front faces +z), so the layout follows the café wherever the island puts it.
var CAFEB_LIVE=true;/* live: Paul, 7 Dec 2026 'cafe builder ขึ้นเกมได้' */
const CAFEB={on:CAFEB_LIVE||/[?&#]cafeb\b/.test(location.search+location.hash),edit:false,mode:'idle',sel:null,draft:null,orig:null,objs:[],R:16};
if(CAFEB.on){
  const M={};const mat=c=>M[c]||(M[c]=new THREE.MeshLambertMaterial({color:new THREE.Color(c)}));
  const box=(g,w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
  const cyl=(g,rt,rb,h,c,x,y,z,seg)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||12),mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
  const TEAK='#b07a4a',TEAK2='#8a5a36',RATTAN='#c9a46a';
  const shade=(c,k)=>{const o=new THREE.Color(c);o.multiplyScalar(k);return'#'+o.getHexString();};
  const TX={};function stripeTex(a,b,n){const key=a+b+n;if(TX[key])return TX[key];const c=mk(64,8),x=c.getContext('2d');for(let i=0;i<n;i++){x.fillStyle=i%2?b:a;x.fillRect(i*64/n,0,64/n,8);}return TX[key]=ctex(c);}
  function plankTex(c){const key='pl'+c;if(TX[key])return TX[key];const cv=mk(64,64),x=cv.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=shade(c,[1,.9,1.08,.95][i%4]);x.fillRect(0,i*8,64,8);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,i*8+7,64,1);}return TX[key]=ctex(cv,{rep:[5,5]});}
  function umbrella(g,tex,fringe,fc){cyl(g,.035,.035,2.5,'#e8e2d6',0,1.25,0,6);const can=new THREE.Mesh(new THREE.ConeGeometry(1.45,.55,16,1,true),new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide}));can.position.y=2.45;can.castShadow=true;g.add(can);
    if(fringe){const f=new THREE.Mesh(new THREE.CylinderGeometry(1.45,1.45,.16,16,1,true),new THREE.MeshLambertMaterial({color:new THREE.Color(fc),side:THREE.DoubleSide,transparent:true,opacity:.92}));f.position.y=2.1;g.add(f);}
    cyl(g,.06,.06,.08,'#d8d2c4',0,2.74,0,8);cyl(g,.28,.32,.08,'#6b6f74',0,.04,0,10);}
  function chair(g,c){box(g,.48,.05,.46,c,0,.46,0);box(g,.48,.42,.05,c,0,.7,-.22);[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]].forEach(([x,z])=>box(g,.04,.46,.04,c,x,.23,z));}
  /* each piece: build(group, colour); def = its colour before the player paints it */
  const KINDS={
    umbw:{n:'Fringed umbrella',ic:'⛱️',p:40,def:'#f4efe4',build:(g,c)=>umbrella(g,stripeTex(c,shade(c,.95),2),true,shade(c,.97))},
    umbn:{n:'Striped umbrella',ic:'⛱️',p:40,def:'#24305a',build:(g,c)=>umbrella(g,stripeTex(c,'#f8f6ef',8),false)},
    sofa:{n:'Timber sofa',ic:'🛋️',p:90,def:'#f4efe4',col:[1.9,.85],seats:[[-.45,.12],[.45,.12]],build:(g,c)=>{box(g,1.9,.12,.85,TEAK,0,.3,0);[-.9,.9].forEach(x=>box(g,.1,.55,.85,TEAK,x,.42,0));box(g,1.9,.5,.1,TEAK,0,.62,-.4);
      box(g,1.7,.18,.7,c,0,.45,.03);box(g,1.7,.42,.16,c,0,.75,-.3);[-.95,.95].forEach(x=>[-.35,.35].forEach(z=>box(g,.08,.3,.08,TEAK2,x*.94,.15,z)));}},
    ctable:{n:'Coffee table',ic:'🪵',p:30,def:TEAK2,col:[1,.6],build:(g,c)=>{box(g,1,.1,.6,c,0,.42,0);[[-.42,-.22],[.42,-.22],[-.42,.22],[.42,.22]].forEach(([x,z])=>box(g,.08,.38,.08,c,x,.19,z));}},
    stool:{n:'Rattan bar stool',ic:'🪑',p:25,def:RATTAN,seats:[[0,0]],build:(g,c)=>{cyl(g,.24,.24,.08,c,0,.78,0,12);[[-.15,-.15],[.15,-.15],[-.15,.15],[.15,.15]].forEach(([x,z])=>box(g,.05,.78,.05,TEAK,x,.39,z));cyl(g,.2,.2,.04,c,0,.35,0,12);}},
    bistro:{n:'Bistro table',ic:'🍽️',p:30,def:'#f2f2ee',col:[.8,.8],build:(g,c)=>{cyl(g,.42,.42,.06,c,0,.8,0,16);cyl(g,.05,.08,.78,'#4a4e55',0,.4,0,8);cyl(g,.25,.28,.05,'#4a4e55',0,.03,0,10);}},
    chairp:{n:'Bistro chair',ic:'🪑',p:20,def:'#f0b7b0',seats:[[0,0]],build:(g,c)=>chair(g,c)},
    chairm:{n:'Garden chair',ic:'🪑',p:20,def:'#9fe0d6',seats:[[0,0]],build:(g,c)=>chair(g,c)},
    lights:{n:'Festoon lights',ic:'💡',p:35,def:'#ffe6a0',build:(g,c)=>{[-2.4,2.4].forEach(x=>cyl(g,.05,.06,2.9,'#5a4a3a',x,1.45,0,6));const bm=new THREE.MeshBasicMaterial({color:new THREE.Color(c)});
      for(let i=0;i<=12;i++){const u=i/12,x=-2.4+u*4.8,y=2.75-Math.sin(u*Math.PI)*.5;const b=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),bm);b.position.set(x,y,0);g.add(b);
        if(i<12){const x2=-2.4+(i+1)/12*4.8,y2=2.75-Math.sin((i+1)/12*Math.PI)*.5,w=Math.hypot(x2-x,y2-y);const cb=new THREE.Mesh(new THREE.BoxGeometry(w,.015,.015),mat('#2a2a2a'));cb.position.set((x+x2)/2,(y+y2)/2+.05,0);cb.rotation.z=Math.atan2(y2-y,x2-x);g.add(cb);}}}},
    pergola:{n:'Slatted pergola',ic:'🏖️',p:120,def:'#c8a878',build:(g,c)=>{[[-1.6,-1.2],[1.6,-1.2],[-1.6,1.2],[1.6,1.2]].forEach(([x,z])=>cyl(g,.07,.07,2.6,'#e8e4dc',x,1.3,z,8));box(g,3.5,.1,.12,'#e8e4dc',0,2.62,-1.2);box(g,3.5,.1,.12,'#e8e4dc',0,2.62,1.2);
      for(let i=0;i<13;i++)box(g,.12,.05,2.7,c,-1.6+i*3.2/12,2.7,0);}},
    deck:{n:'Round timber deck',ic:'🟤',p:80,def:'#9a6a42',build:(g,c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,.14,28),new THREE.MeshLambertMaterial({map:plankTex(c)}));m.position.y=.07;m.receiveShadow=true;g.add(m);cyl(g,2.62,2.62,.1,shade(c,.8),0,.03,0,28);}},
    fence:{n:'Picket fence',ic:'🤍',p:15,def:'#fbfaf6',col:[2,.2],build:(g,c)=>{box(g,2,.06,.05,c,0,.55,0);box(g,2,.06,.05,c,0,.25,0);for(let i=0;i<9;i++)box(g,.12,.8,.04,c,-.92+i*.23,.4,.04);}},
    pouf:{n:'Pouf on a rope rug',ic:'🧺',p:20,def:'#efe8da',build:(g,c)=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,.03,24),mat('#c8a878'));r.position.y=.02;r.receiveShadow=true;g.add(r);cyl(g,.32,.36,.4,c,.4,.22,.1,12);cyl(g,.36,.36,.06,shade(c,.88),.4,.03,.1,12);}},
    planter:{n:'Beach planter',ic:'🌿',p:25,def:'#d8cfc0',col:[.8,.8],build:(g,c)=>{cyl(g,.38,.32,.5,c,0,.25,0,12);for(let i=0;i<7;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.28+(i%3)*.06,8,6),mat(i%2?'#7a9a5a':'#8aaa6a'));s.position.set(Math.cos(i)*.22,.65+(i%3)*.1,Math.sin(i)*.22);s.castShadow=true;g.add(s);}}}};
  const SW=['#f8f6ef','#efe2c8','#24305a','#7fb8e0','#9fe0d6','#f0b7b0','#e8704a','#f2c230','#b07a4a','#3a3e48'];
  const O=()=>IW(0,0);
  const gy=(x,z)=>{try{if(IBMAP.done)return Math.max(0,IBMAP.groundAt(x,z));}catch(e){}return 0;};
  const colOf=d=>d.c||KINDS[d.k].def;
  function mesh(d){const K=KINDS[d.k],o=O(),x=o.x+d.x,z=o.z+d.z;const g=new THREE.Group();K.build(g,colOf(d));g.position.set(x,gy(x,z),z);g.rotation.y=d.r||0;g.traverse(m=>{m.__islKeep=1;m.__pxSkip=1;});scene.add(g);return g;}
  /* one placed piece: meshes, solid box, seats */
  function addObj(d){const K=KINDS[d.k];if(!K)return null;const g=mesh(d),x=g.position.x,z=g.position.z;const it={d,g,col:null,seats:[]};const c=Math.cos(d.r||0),s=Math.sin(d.r||0);
    if(K.col){const hw=Math.abs(c)*K.col[0]/2+Math.abs(s)*K.col[1]/2,hd=Math.abs(s)*K.col[0]/2+Math.abs(c)*K.col[1]/2;it.col={x1:x-hw,x2:x+hw,z1:z-hd,z2:z+hd};colliders.push(it.col);}
    (K.seats||[]).forEach(([sx,sz])=>{const q={x:x+sx*c+sz*s,z:z-sx*s+sz*c,busy:false,deco:1};SEATS.push(q);it.seats.push(q);});
    CAFEB.objs.push(it);return it;}
  function delObj(it){scene.remove(it.g);if(it.col){const i=colliders.indexOf(it.col);if(i>=0)colliders.splice(i,1);}it.seats.forEach(q=>{const i=SEATS.indexOf(q);if(i>=0)SEATS.splice(i,1);try{customers.forEach(cu=>{if(cu.seat===q)cu.state='leave';});}catch(e){}});const i=CAFEB.objs.indexOf(it);if(i>=0)CAFEB.objs.splice(i,1);}
  function rebuild(){CAFEB.objs.slice().forEach(delObj);(S.cafeDeco||[]).forEach(addObj);}
  CAFEB.rebuild=rebuild;
  (function wait(){let ok=false;try{ok=running&&(typeof IBMAP==='undefined'||IBMAP.done);}catch(e){ok=running;}if(!ok){setTimeout(wait,1000);return;}rebuild();})();
  const _st=startGame;startGame=function(){const r=_st.apply(this,arguments);setTimeout(()=>{try{rebuild();}catch(e){}},1500);return r;};
  /* ---------- the draft: a piece being placed, moved, turned or painted, with a ring under it ---------- */
  const ring=new THREE.Mesh(new THREE.RingGeometry(1.0,1.18,40),new THREE.MeshBasicMaterial({color:'#ffd34d',transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.visible=false;ring.renderOrder=5;ring.__islKeep=1;scene.add(ring);
  const onRoad=(x,z)=>{try{const m=IBMAP.toMap(x,z);return IBMAP.onPathMap(m[0],m[1],.4);}catch(e){return false;}};
  const okSpot=(x,z)=>{const o=O();return Math.hypot(x-o.x,z-o.z)<=CAFEB.R&&!onRoad(x,z)&&!blocked(x,z);};
  function drawDraft(){const D=CAFEB.draft;if(!D)return;if(D.g)scene.remove(D.g);D.g=mesh(D.d);const x=D.g.position.x,z=D.g.position.z,ok=okSpot(x,z);D.ok=ok;
    ring.visible=true;ring.position.set(x,D.g.position.y+.06,z);ring.material.color.set(ok?'#ffd34d':'#e8443a');ring.scale.setScalar(['deck','pergola','lights','pouf'].includes(D.d.k)?2.4:1.1);}
  function startDraft(d,orig){CAFEB.draft={d,g:null,ok:true};CAFEB.orig=orig||null;drawDraft();ui2();}
  function endDraft(){const D=CAFEB.draft;if(D&&D.g)scene.remove(D.g);CAFEB.draft=null;CAFEB.orig=null;ring.visible=false;}
  const save2=()=>{S.cafeDeco=CAFEB.objs.map(it=>it.d);try{save();}catch(e){}};
  function confirm(){const D=CAFEB.draft;if(!D)return;if(!D.ok){toast('Not there: keep it on open ground near the café, off roads and paths',2.4);return;}
    if(!CAFEB.orig){const K=KINDS[D.d.k];if(!pay(K.p))return;}
    const d=D.d;endDraft();const it=addObj(d);save2();CAFEB.sel=null;if(CAFEB.mode==='move')CAFEB.mode='hand';ui2();try{popText('✓',{x:it.g.position.x,y:1.6,z:it.g.position.z});}catch(e){}}
  function cancel(){const o=CAFEB.orig;endDraft();if(o){addObj(o);save2();}CAFEB.sel=null;if(CAFEB.mode==='move')CAFEB.mode='hand';ui2();}
  /* ---------- the editor bar ---------- */
  const css=document.createElement('style');css.textContent=
    '#cbHit{position:fixed;inset:0;z-index:40;touch-action:none}#cbBar{position:fixed;left:8px;right:8px;bottom:8px;z-index:41;background:rgba(20,28,52,.94);border:2px solid #e2c27c;border-radius:14px;padding:8px;color:#f6ecd6;font:600 13px system-ui,sans-serif}'+
    '#cbBar .row{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}#cbBar .it{flex:0 0 auto;min-width:84px;padding:6px;border-radius:10px;background:#2a3558;text-align:center;cursor:pointer;border:2px solid transparent}'+
    '#cbBar .it.on{border-color:#e2c27c;background:#3a4672}#cbBar .it b{display:block;font-size:20px}#cbBar .it small{display:block;font-size:11px;opacity:.85}'+
    '#cbBar .top{display:flex;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap}#cbBar .top .msg{flex:1;min-width:140px;font-size:12px;opacity:.9}'+
    '#cbBar button{font:700 15px system-ui;min-width:40px;height:36px;padding:0 10px;border-radius:9px;border:0;background:#3a4672;color:#f6ecd6;cursor:pointer}#cbBar button.on{background:#e2c27c;color:#1b2440}'+
    '#cbBar button.ok{background:#3aa860;color:#fff}#cbBar button.no{background:#c8443a;color:#fff}#cbBar button.done{background:#e2c27c;color:#1b2440;font-size:13px}'+
    '#cbBar .acts{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px}#cbBar .sws{display:flex;gap:5px;flex-wrap:wrap}#cbBar .sw{width:26px;height:26px;border-radius:50%;border:2px solid #f6ecd6;cursor:pointer;flex:0 0 auto}#cbBar .sw.on{box-shadow:0 0 0 3px #e2c27c}';
  document.head.appendChild(css);
  const hit=document.createElement('div');hit.id='cbHit';hit.hidden=true;document.body.appendChild(hit);
  const bar=document.createElement('div');bar.id='cbBar';bar.hidden=true;document.body.appendChild(bar);
  bar.innerHTML='<div class="top"><b>🎨 Café Builder</b><button data-a="hand" title="Pick a placed piece">✋</button><span class="msg"></span><button class="done" data-a="done">Done</button></div>'+
    '<div class="acts"><button data-a="rot" title="Turn">⟳</button><button data-a="move" title="Move">✥</button><button data-a="del" title="Sell back for half">🗑</button><span class="sws"></span><button class="ok" data-a="ok" title="Confirm">✓</button><button class="no" data-a="no" title="Cancel">✕</button></div><div class="row"></div>';
  const msg=bar.querySelector('.msg'),row=bar.querySelector('.row'),acts=bar.querySelector('.acts'),sws=bar.querySelector('.sws');
  SW.forEach(c=>{const e=document.createElement('span');e.className='sw';e.style.background=c;e.dataset.c=c;sws.appendChild(e);});
  Object.keys(KINDS).forEach(k=>{const K=KINDS[k],e=document.createElement('div');e.className='it';e.dataset.k=k;e.innerHTML='<b>'+K.ic+'</b>'+K.n+'<small>'+K.p+' coins</small>';row.appendChild(e);});
  const B=a=>bar.querySelector('[data-a='+a+']');
  function ui2(){const D=CAFEB.draft,sel=CAFEB.sel;
    B('hand').classList.toggle('on',CAFEB.mode==='hand'||CAFEB.mode==='move');
    acts.style.display=(D||sel)?'flex':'none';
    B('rot').style.display=(D||sel)?'':'none';B('move').style.display=(sel&&!D)?'':'none';B('del').style.display=(sel||(D&&CAFEB.orig))?'':'none';
    B('ok').style.display=D?'':'none';B('no').style.display=(D||sel)?'':'none';
    const cur=D?colOf(D.d):sel?colOf(sel.d):null;sws.querySelectorAll('.sw').forEach(e=>e.classList.toggle('on',e.dataset.c===cur));
    row.querySelectorAll('.it').forEach(e=>e.classList.toggle('on',!!(D&&!CAFEB.orig&&D.d.k===e.dataset.k)));
    msg.textContent=D?(CAFEB.orig?'Tap or drag on the ground to move it · ⟳ turn · colour · ✓ keep · ✕ undo':'Tap or drag on the ground to place it · ⟳ turn · colour · ✓ buy ('+KINDS[D.d.k].p+' coins) · ✕ cancel')
      :sel?'Picked: '+KINDS[sel.d.k].n+' · ⟳ turn · ✥ move · colour · 🗑 sell back for half':CAFEB.mode==='hand'?'✋ Tap a piece you placed to pick it':'Pick a piece below, or ✋ to change one you placed';
    CAFEB.objs.forEach(it=>{it.g.scale.setScalar(it===sel?1.06:1);});
    if(sel&&!D){ring.visible=true;ring.position.set(sel.g.position.x,sel.g.position.y+.06,sel.g.position.z);ring.material.color.set('#7fd0ff');ring.scale.setScalar(['deck','pergola','lights','pouf'].includes(sel.d.k)?2.4:1.1);}else if(!D)ring.visible=false;}
  /* turn a picked piece into a draft (it leaves its spot until ✓ or ✕) */
  function liftSel(){const it=CAFEB.sel;if(!it)return null;const orig=Object.assign({},it.d);delObj(it);save2();CAFEB.sel=null;startDraft(Object.assign({},orig),orig);return CAFEB.draft;}
  row.addEventListener('click',e=>{const el=e.target.closest('.it');if(!el)return;if(CAFEB.draft)cancel();CAFEB.sel=null;CAFEB.mode='idle';
    const o=O(),f=IW(0,3.2);startDraft({k:el.dataset.k,x:+(f.x-o.x).toFixed(2),z:+(f.z-o.z).toFixed(2),r:0});});
  sws.addEventListener('click',e=>{const c=e.target.dataset&&e.target.dataset.c;if(!c)return;let D=CAFEB.draft;if(!D&&CAFEB.sel)D=liftSel();if(!D)return;D.d.c=c;drawDraft();ui2();});
  bar.addEventListener('click',e=>{const b=e.target.closest('button');const a=b&&b.dataset.a;if(!a)return;
    if(a==='done'){CAFEB.close();return;}
    if(a==='hand'){if(CAFEB.draft)cancel();CAFEB.sel=null;CAFEB.mode=CAFEB.mode==='hand'?'idle':'hand';ui2();return;}
    if(a==='ok'){confirm();return;}if(a==='no'){if(CAFEB.draft)cancel();else{CAFEB.sel=null;ui2();}return;}
    if(a==='rot'){let D=CAFEB.draft;if(!D&&CAFEB.sel)D=liftSel();if(!D)return;D.d.r=((D.d.r||0)+Math.PI/4)%(Math.PI*2);drawDraft();ui2();return;}
    if(a==='move'){if(CAFEB.sel){liftSel();CAFEB.mode='move';ui2();}return;}
    if(a==='del'){const it=CAFEB.sel;if(it){const K=KINDS[it.d.k];S.coins+=Math.floor(K.p/2);delObj(it);CAFEB.sel=null;save2();try{popText('+'+Math.floor(K.p/2),{x:player.x,y:2,z:player.z});}catch(e){}ui2();}
      else if(CAFEB.draft&&CAFEB.orig){const K=KINDS[CAFEB.orig.k];S.coins+=Math.floor(K.p/2);endDraft();save2();ui2();}return;}});
  const rc=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),hv=new THREE.Vector3(),nv=new THREE.Vector2();
  function ground(e){nv.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);rc.setFromCamera(nv,camera);if(!rc.ray.intersectPlane(pl,hv))return null;return{x:hv.x/scene.scale.x,z:hv.z/scene.scale.z};}
  let drag=null;
  const moveDraft=p=>{const D=CAFEB.draft,o=O();D.d.x=+(p.x-o.x).toFixed(2);D.d.z=+(p.z-o.z).toFixed(2);drawDraft();};
  hit.addEventListener('pointerdown',e=>{e.preventDefault();const p=ground(e);if(!p)return;
    if(CAFEB.draft){moveDraft(p);drag={id:e.pointerId};try{hit.setPointerCapture(e.pointerId);}catch(_){}ui2();return;}
    if(CAFEB.mode==='hand'){let best=null,bd=1.3;CAFEB.objs.forEach(it=>{const d=Math.hypot(it.g.position.x-p.x,it.g.position.z-p.z);if(d<bd){bd=d;best=it;}});CAFEB.sel=best;ui2();return;}});
  hit.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||!CAFEB.draft)return;const p=ground(e);if(p)moveDraft(p);});
  hit.addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.id){drag=null;ui2();}});
  /* the camera looks down on the café while building */
  let keepZ=1;
  const _uc=updateCamera;updateCamera=function(dt,snap){if(!CAFEB.edit)return _uc(dt,snap);const px=player.x,pz=player.z,o=O();player.x=o.x;player.z=o.z+3;try{return _uc(dt,snap);}finally{player.x=px;player.z=pz;}};
  CAFEB.open=function(){if(!running||overlay)return;S.cafeDeco=S.cafeDeco||[];CAFEB.edit=true;overlay='cafeb';keepZ=zm;zm=Math.min(2.8,Math.max(zm,2.2));hit.hidden=false;bar.hidden=false;try{ui.hud.hidden=true;ui.act.hidden=true;}catch(e){}CAFEB.mode='idle';CAFEB.sel=null;ui2();};
  CAFEB.close=function(){if(CAFEB.draft)cancel();CAFEB.edit=false;overlay=null;zm=keepZ;hit.hidden=true;bar.hidden=true;CAFEB.sel=null;CAFEB.mode='idle';ui2();try{ui.hud.hidden=false;}catch(e){}save2();};
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(!VISIT&&zoneOf(player.x)==='island'){const p=IW(4.2,-.6);T.push({x:p.x,z:p.z,r:1.6,label:'🎨 Café Builder · decorate the café front',act:CAFEB.open});}}catch(e){}return T;};
  /* a Café Builder button in Café HQ next to its tabs (Paul, 7 Dec 2026: 'เพิ่มปุ่ม cafe builder ในหมวดตรง cafe hq') */
  const _rt=renderHQTabs;renderHQTabs=function(){_rt.apply(this,arguments);try{const T=$('#cfTabs');if(!T||VISIT)return;const b=document.createElement('button');b.type='button';b.className='qtab';b.id='hq-cafeb';
    b.textContent='🎨 Café Builder';b.style.cssText='background:#e2c27c;color:#1b2440;font-weight:800';b.onclick=()=>{hideOverlays();setTimeout(()=>{try{if(zoneOf(player.x)!=='island'){toast('The Café Builder opens at your Rottnest café',2.2);return;}CAFEB.open();}catch(e){}},80);};T.appendChild(b);}catch(e){}};
  window.__CAFEB=CAFEB;
}
