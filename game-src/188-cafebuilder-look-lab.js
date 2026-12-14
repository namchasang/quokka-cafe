// ---------- Café Builder (Paul 7 Dec 2026: 'ทำ Café Builder', from his Rottnest beach-café photos; live 'cafe builder ขึ้นเกมได้') ----------
// Kip decorates the ground round his café: tap '🎨 Café Builder' by the café. Works like the Island Builder (Paul, 7 Dec 2026): pick a piece,
// it appears as a draft with a ring under it (tap or drag on the ground to move it), ⟳ turns it, a colour swatch paints it, ✓ buys and places
// it, ✕ cancels. ✋ (hand) picks a placed piece: then ⟳ turn, ✥ move, colour, 🗑 sell back for half; ✓ keeps the change, ✕ puts it back.
// Pieces from the photos: fringed umbrellas, striped umbrellas, timber sofas, coffee tables, rattan bar stools, bistro tables, chairs,
// festoon lights, a slatted pergola, a round timber deck, picket fence, poufs on rope rugs, beach planters. Every seat placed (sofa x2,
// stool, chair) is a real customer seat; tables, sofas, planters and fences are solid. Saved in S.cafeDeco ({k,x,z,r,c}) as café-local spots
// (IW(0,0) is the café's origin, front faces +z), so the layout follows the café wherever the island puts it.
var CAFEB_LIVE=true;/* live: Paul, 7 Dec 2026 'cafe builder ขึ้นเกมได้' */
const CAFEB={on:CAFEB_LIVE||/[?&#]cafeb\b/.test(location.search+location.hash),edit:false,mode:'idle',sel:null,draft:null,orig:null,objs:[],R:26};
/* v2 (Paul, 12 Dec 2026 'เพิ่มความสะดวก และร้านค้าของตกแต่ง', Look Lab ?cafeb2): ↶ undo / ↷ redo, ▦ snap to a half-unit grid, ⧉ copy, 📦 put away into storage
   (S.cafeInv {k:n}, placing from storage is free), category tabs, 💾 three saved layouts (S.cafeLayouts) + put all away, 🛒 Deco Shop with
   today's 3 picks at 20% off (real-world day) and 10 new pieces unlocked by buying them (S.cafeOwn). Off: identical to v1. */
var CAFEB2_LIVE=true;
const CB2=CAFEB.on&&(CAFEB2_LIVE||/[?&#]cafeb2\b/.test(location.search+location.hash));CAFEB.v2=CB2;
if(CAFEB.on){
  /* every piece comes from the Deco Kit Engine (lib/engines/decokit/decokit.js, part 188-engine-decokit, lab lib/engines/decokit/lab.html;
     Paul, 12 Dec 2026 'ทำเลย'): one source for the game, the lab and later the Island Builder */
  const DK=DECOKIT.create({gammaOut:true}),KINDS={};
  Object.keys(DECOKIT.KINDS).forEach(k=>{const K=Object.assign({},DECOKIT.KINDS[k]);if(K.src==='coin')K.shop=1;K.build=(g,c)=>{const q=DK.build(k,c);while(q.children.length)g.add(q.children[0]);};KINDS[k]=K;});
  /* trees and shrubs from the Island Builder (Paul, 14 Dec 2026: 'เพิ่มหมวดต้นไม้ใน cafe builder ดึง asset ต้นไม้มาจาก island builder'): the same Tree
     Engine trees the island grows, one shared engine (textures painted once), sizes like the island's foliage. Coins per placement. */
  if(window.TreeEngine){let TE=null;const TR=[['t_gum','Gum tree','🌳','gum',9.6,6,90,.7],['t_pepper','Peppermint tree','🌳','pep',6.6,4.4,70,.6],['t_islandpine','Island pine','🌲','islandpine',8,5.6,80,.6],
      ['t_norfolk','Norfolk pine','🌲','norfolk',15.5,9,140,.7],['t_fig','Fig tree','🌳','fig',9.5,6.5,120,.9],['t_palm','Palm tree','🌴','palm',8.4,5.5,90,.5],['t_teatree','Tea tree','🌿','teatree',4.4,3,50,.8],
      ['t_wattle','Wattle','🌼','wattle',3.6,2.6,40,.8],['t_daisy','Daisy bush','🌸','bush',1.7,1.1,15,.7],['t_saltbush','Saltbush','🌿','saltbush',1,.9,15,.7]];
    TR.forEach(([k,n,ic,kind,lab,h,p,w],i)=>{KINDS[k]={n,ic,p,def:'#5f8a45',col:[w,w],cat:'trees',tree:1,ring:Math.max(1.1,h*.25),
      build:(g)=>{try{TE=TE||TreeEngine.create({gammaOut:true,wind:0});TE.plant(kind,0,0,0,(i*977+13)|0,h/lab);const q=TE.build();if(TE.info)TE.info.length=0;q.traverse(m=>{if(m.isMesh){m.castShadow=true;m.__pxSkip=1;}});q.__pxSkip=1;g.add(q);}catch(e){console.warn('cafeb tree',e);}}};});}
  const ringS=k=>(KINDS[k]&&KINDS[k].ring)||1.1;
  /* packs (Paul, 12 Dec 2026): themed sets sold together, cosmetic only. Owned packs in S.cafePacks {id:1}; real-money checkout is not built
     yet, so the shop shows them as 'coming soon'; ?decopack (or #decopack) unlocks every pack for a preview */
  var DECOPACK_LIVE=true;/* live 13 Dec 2026 (Paul: 'ชุดตกแต่ง Thai Night Market ขึ้นเกมได้'); bought with gems in the Garage's Decor sets tab */
  const PACK_PREVIEW=/[?&#]decopack\b/.test(location.search+location.hash);
  const packOwned=id=>(PACK_PREVIEW&&(()=>{try{return isGM();}catch(e){return false;}})())||!!(S.cafePacks&&S.cafePacks[id]);/* packs are sold for gems now (14 Dec 2026): the ?decopack preview is for GM accounts only */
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
  /* flat pieces (floors, tiles, walkways, rugs, the round deck; DECOKIT flat:1) go under seats, tables and chairs (Paul, 13 Dec 2026:
     'แก้ให้ทุกชิ้นวางใต้ที่นั่ง โต๊ะ เก้าอี้ได้'): the Café Builder's own pieces don't block them, and they never block anything */
  const isFlat=k=>!!(KINDS[k]&&KINDS[k].flat);
  /* Paul, 13 Dec 2026: 'วางไอเทมกลุ่ม path and floor ได้ทุกที่ในร้าน' + 'เพิ่มพื้นที่ร้านให้ตกแต่งสนามหญ้าว่างข้างร้านด้วย': the area reaches the lawns
     beside the café (R 26); land comes from the Island Builder island (IBMAP.landD), not the old island's coastline, which still marked
     parts of that lawn as sea; floors and paths go anywhere on land that is not a road or path, under tables, seats and the café floor too */
  const onLand=(x,z)=>{try{return IBMAP.landD(x,z)>.6;}catch(e){return !blocked(x,z);}};
  const hitCol=(x,z,skip)=>{for(const c of colliders){if(skip&&skip.includes(c))continue;if(x>c.x1-.12&&x<c.x2+.12&&z>c.z1-.12&&z<c.z2+.12)return true;}return false;};
  const okSpot=(x,z,k)=>{const o=O();if(Math.hypot(x-o.x,z-o.z)>CAFEB.R||onRoad(x,z)||!onLand(x,z))return false;if(isFlat(k))return true;
    return !hitCol(x,z);};
  CAFEB.okAt=(k,x,z)=>{const o=O();return okSpot(o.x+x,o.z+z,k);};/* QA */
  function drawDraft(){const D=CAFEB.draft;if(!D)return;if(D.g)scene.remove(D.g);D.g=mesh(D.d);const x=D.g.position.x,z=D.g.position.z,ok=okSpot(x,z,D.d.k);D.ok=ok;
    ring.visible=true;ring.position.set(x,D.g.position.y+.06,z);ring.material.color.set(ok?'#ffd34d':'#e8443a');ring.scale.setScalar(ringS(D.d.k));}
  function startDraft(d,orig){CAFEB.draft={d,g:null,ok:true};CAFEB.orig=orig||null;drawDraft();ui2();}
  function endDraft(){const D=CAFEB.draft;if(D&&D.g)scene.remove(D.g);CAFEB.draft=null;CAFEB.orig=null;CAFEB.pre=null;ring.visible=false;}
  const save2=()=>{S.cafeDeco=CAFEB.objs.map(it=>it.d);try{save();}catch(e){}};
  /* v2: storage, undo/redo history (layout + storage + the coins each step cost or paid) */
  const inv=()=>S.cafeInv||(S.cafeInv={}),invN=k=>inv()[k]||0,owned=k=>KINDS[k].pack?packOwned(KINDS[k].pack):(!KINDS[k].shop||!!(S.cafeOwn&&S.cafeOwn[k]));
  const H={u:[],r:[]};
  const snapS=()=>JSON.stringify({d:S.cafeDeco||[],i:inv()});
  const here=()=>({s:snapS(),c:S.coins});
  function applyS(s){const o=JSON.parse(s);S.cafeDeco=o.d;S.cafeInv=o.i;rebuild();try{save();}catch(e){}}
  function record(pre){if(!CB2||!pre)return;const after=snapS(),dc=S.coins-pre.c;if(after===pre.s&&!dc)return;H.u.push({a:pre.s,b:after,dc});if(H.u.length>40)H.u.shift();H.r.length=0;}
  function undo(){if(CAFEB.draft)cancel();const h=H.u.pop();if(!h){toast('Nothing to undo',1.4);return;}if(h.dc>0&&S.coins<h.dc){H.u.push(h);toast('Not enough coins to undo that sale',2.2);return;}
    S.coins-=h.dc;applyS(h.a);H.r.push(h);CAFEB.sel=null;ui2();}
  function redo(){if(CAFEB.draft)cancel();const h=H.r.pop();if(!h){toast('Nothing to redo',1.4);return;}if(h.dc<0&&S.coins<-h.dc){H.r.push(h);toast('Not enough coins to redo that',2.2);return;}
    S.coins+=h.dc;applyS(h.b);H.u.push(h);CAFEB.sel=null;ui2();}
  function confirm(){const D=CAFEB.draft;if(!D)return;if(!D.ok){toast('Not there: keep it on open ground near the café, off roads and paths',2.4);return;}
    const pre=CAFEB.pre||here();
    if(!CAFEB.orig){const K=KINDS[D.d.k];if(CB2&&D.inv&&invN(D.d.k)>0)inv()[D.d.k]--;else if(K.p&&!pay(K.p))return;}
    const d=D.d;endDraft();const it=addObj(d);save2();record(pre);CAFEB.sel=null;if(CAFEB.mode==='move')CAFEB.mode='hand';ui2();try{popText('✓',{x:it.g.position.x,y:1.6,z:it.g.position.z});}catch(e){}}
  function cancel(){const o=CAFEB.orig;endDraft();if(o){addObj(o);save2();}CAFEB.sel=null;if(CAFEB.mode==='move')CAFEB.mode='hand';ui2();}
  /* ---------- the editor bar ---------- */
  const css=document.createElement('style');css.textContent=
    '#cbHit{position:fixed;inset:0;z-index:40;touch-action:none}#cbBar{position:fixed;left:8px;right:8px;bottom:8px;z-index:41;background:rgba(20,28,52,.94);border:2px solid #e2c27c;border-radius:14px;padding:8px;color:#f6ecd6;font:600 13px system-ui,sans-serif}'+
    '#cbBar .row{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}#cbBar .it{flex:0 0 auto;min-width:84px;padding:6px;border-radius:10px;background:#2a3558;text-align:center;cursor:pointer;border:2px solid transparent}'+
    '#cbBar .it.on{border-color:#e2c27c;background:#3a4672}#cbBar .it b{display:block;font-size:20px}#cbBar .it small{display:block;font-size:11px;opacity:.85}#cbBar .it small.st{color:#9fe0a8;opacity:1}'+
    '#cbBar .top{display:flex;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap}#cbBar .top .msg{flex:1;min-width:140px;font-size:12px;opacity:.9}'+
    '#cbBar button{font:700 15px system-ui;min-width:40px;height:36px;padding:0 10px;border-radius:9px;border:0;background:#3a4672;color:#f6ecd6;cursor:pointer}#cbBar button.on{background:#e2c27c;color:#1b2440}#cbBar button:disabled{opacity:.35}'+
    '#cbBar button.ok{background:#3aa860;color:#fff}#cbBar button.no{background:#c8443a;color:#fff}#cbBar button.done{background:#e2c27c;color:#1b2440;font-size:13px}'+
    '#cbBar .acts{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px}#cbBar .sws{display:flex;gap:5px;flex-wrap:wrap}#cbBar .sw{width:26px;height:26px;border-radius:50%;border:2px solid #f6ecd6;cursor:pointer;flex:0 0 auto}#cbBar .sw.on{box-shadow:0 0 0 3px #e2c27c}'+
    '#cbBar .cats{display:flex;gap:5px;overflow-x:auto;margin-bottom:6px}#cbBar .cats button{font-size:12px;height:28px;min-width:0;border-radius:14px;padding:0 11px;flex:0 0 auto}'+
    /* the shop / layouts sheet: cream card with a wood rim like the HUD's panels */
    '#cbPan{position:fixed;left:50%;top:46%;transform:translate(-50%,-50%);width:min(580px,94vw);max-height:80vh;display:flex;flex-direction:column;z-index:46;background:#fbf4e4;border:4px solid #8a5a36;border-radius:18px;box-shadow:0 10px 0 #5e3c22,0 18px 40px rgba(0,0,0,.4);color:#3a2a1a;font:600 13px system-ui,sans-serif}'+
    '#cbPan .hd{display:flex;align-items:center;gap:6px;padding:10px 12px 8px;background:#8a5a36;border-radius:12px 12px 0 0}#cbPan .hd button{font:800 13px system-ui;border:0;border-radius:10px;padding:7px 12px;background:#b07a4a;color:#fbf4e4;cursor:pointer}'+
    '#cbPan .hd button.on{background:#fbf4e4;color:#5e3c22}#cbPan .hd .sp{flex:1}#cbPan .hd .coin{color:#ffe08a;font-weight:800}#cbPan .bd{overflow:auto;padding:12px}'+
    '#cbPan h4{margin:2px 0 8px;font-size:13px;color:#8a5a36;letter-spacing:.04em;text-transform:uppercase}#cbPan .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(124px,1fr));gap:8px;margin-bottom:14px}'+
    '#cbPan .card{box-sizing:border-box;min-width:0;background:#fff;border:2px solid #e8d8b8;border-radius:12px;padding:8px;text-align:center;position:relative}#cbPan .card b{display:block;font-size:26px;line-height:1.2}#cbPan .card .nm{display:block;font-size:12px;min-height:30px}'+
    '#cbPan .card .tag{position:absolute;top:5px;right:5px;font-size:10px;font-weight:800;background:#e8704a;color:#fff;border-radius:8px;padding:1px 6px}#cbPan .card .tag.new{background:#3d8fd0}#cbPan .card .st{display:block;font-size:11px;color:#3a8a50;min-height:14px}'+
    '#cbPan .card button,#cbPan .lay button{font:800 12px system-ui;border:0;border-radius:9px;padding:6px 8px;margin:3px 2px 0;background:#3aa860;color:#fff;cursor:pointer}#cbPan .card button.sell{background:#e8d8b8;color:#5e3c22}#cbPan button:disabled{opacity:.4}'+
    '#cbPan.alone .hd [data-t=lays]{display:none}'+
    '#cbPan .pk{background:linear-gradient(135deg,#fff3e6,#fde3c8);border:2px solid #e8b878;border-radius:12px;padding:10px;margin-bottom:14px}#cbPan .pki{font-size:24px;letter-spacing:4px}#cbPan .pk p{margin:6px 0;font-size:12px;font-weight:500}#cbPan .pk b.ok{color:#2f8a4a}#cbPan .pk b.soon{color:#c8443a}'+
    '#cbPan .card s{opacity:.55;font-weight:600}#cbPan .lay{display:flex;align-items:center;gap:8px;background:#fff;border:2px solid #e8d8b8;border-radius:12px;padding:8px 10px;margin-bottom:8px;flex-wrap:wrap}#cbPan .lay .ln{flex:1;min-width:140px}#cbPan .lay small{display:block;color:#8a7a62;font-weight:600}'+
    '#cbPan .lay button.sv{background:#3d8fd0}#cbPan .lay button.cl{background:#e8d8b8;color:#5e3c22}#cbPan .note{font-size:12px;color:#8a7a62;margin:0 0 10px}';
  document.head.appendChild(css);
  const hit=document.createElement('div');hit.id='cbHit';hit.hidden=true;document.body.appendChild(hit);
  const bar=document.createElement('div');bar.id='cbBar';bar.hidden=true;document.body.appendChild(bar);
  bar.innerHTML='<div class="top"><b>🎨 Café Builder</b><button data-a="hand" title="Pick a placed piece">✋</button><span class="msg"></span>'+
    (CB2?'<button data-a="undo" title="Undo (Ctrl+Z)">↶</button><button data-a="redo" title="Redo (Ctrl+Y)">↷</button><button data-a="snap" title="Snap to grid">▦</button><button data-a="shop" title="Deco Shop">🛒</button><button data-a="lays" title="Saved layouts">💾</button>':'')+
    '<button class="done" data-a="done">Done</button></div>'+
    '<div class="acts"><button data-a="rot" title="Turn">⟳</button><button data-a="move" title="Move">✥</button>'+(CB2?'<button data-a="dup" title="Copy">⧉</button><button data-a="box" title="Put away into storage">📦</button>':'')+
    '<button data-a="del" title="Sell back for half">🗑</button><span class="sws"></span><button class="ok" data-a="ok" title="Confirm">✓</button><button class="no" data-a="no" title="Cancel">✕</button></div>'+
    (CB2?'<div class="cats"></div>':'')+'<div class="row"></div>';
  const msg=bar.querySelector('.msg'),row=bar.querySelector('.row'),acts=bar.querySelector('.acts'),sws=bar.querySelector('.sws'),cats=bar.querySelector('.cats');
  SW.forEach(c=>{const e=document.createElement('span');e.className='sw';e.style.background=c;e.dataset.c=c;sws.appendChild(e);});
  const CATN={all:'All',seats:'🪑 Seats',tables:'🍽️ Tables',shade:'⛱️ Shade',lights:'💡 Lights',decor:'🌿 Decor',trees:'🌳 Trees',paths:'🧱 Paths &amp; floors',stored:'📦 Stored'};let cat='all';
  if(cats)cats.innerHTML=Object.keys(CATN).map(c=>'<button data-c="'+c+'">'+CATN[c]+'</button>').join('');
  function renderRow(){const sl=row.scrollLeft;row.innerHTML='';Object.keys(KINDS).forEach(k=>{const K=KINDS[k];if(K.room)return;/* Quokka Shed furniture is placed in the shed room, not at the café */if((K.shop||K.pack)&&!CB2)return;if(CB2){if(!owned(k)&&!invN(k))return;if(cat==='stored'?!invN(k):(cat!=='all'&&K.cat!==cat))return;}
      const n=CB2?invN(k):0,e=document.createElement('div');e.className='it';e.dataset.k=k;e.innerHTML='<b>'+K.ic+'</b>'+K.n+(n?'<small class="st">📦 '+n+' stored</small>':(K.pack?'<small class="st">'+DECOKIT.PACKS[K.pack].ic+' pack</small>':'<small>'+K.p+' coins</small>'));row.appendChild(e);});
    if(CB2&&!row.children.length)row.innerHTML='<div style="opacity:.75;padding:10px">'+(cat==='stored'?'Storage is empty: 📦 puts a placed piece away here.':'Nothing here yet: find more in the 🛒 Deco Shop.')+'</div>';
    row.scrollLeft=sl;if(cats)cats.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.c===cat));}
  renderRow();
  if(cats)cats.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;renderRow();ui2();});
  const B=a=>bar.querySelector('[data-a='+a+']');
  /* snap: café-local half-unit grid with a faint grid on the ground */
  let snapOn=true;try{snapOn=localStorage.getItem('qc-cb-snap')!=='0';}catch(e){}
  const grid=(()=>{const R=CAFEB.R,v=[];for(let t=-R;t<=R+1e-6;t+=.5){const h=Math.sqrt(Math.max(0,R*R-t*t));v.push(t,0,-h,t,0,h,-h,0,t,h,0,t);}const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));return new THREE.LineSegments(gg,new THREE.LineBasicMaterial({color:0xfff2c8,transparent:true,opacity:.16,depthWrite:false}));})();grid.visible=false;grid.renderOrder=4;grid.__islKeep=1;scene.add(grid);
  function ui2(){const D=CAFEB.draft,sel=CAFEB.sel;
    B('hand').classList.toggle('on',CAFEB.mode==='hand'||CAFEB.mode==='move');
    acts.style.display=(D||sel)?'flex':'none';
    B('rot').style.display=(D||sel)?'':'none';B('move').style.display=(sel&&!D)?'':'none';B('del').style.display=(sel||(D&&CAFEB.orig))?'':'none';
    B('ok').style.display=D?'':'none';B('no').style.display=(D||sel)?'':'none';
    const cur=D?colOf(D.d):sel?colOf(sel.d):null;sws.querySelectorAll('.sw').forEach(e=>e.classList.toggle('on',e.dataset.c===cur));
    row.querySelectorAll('.it').forEach(e=>e.classList.toggle('on',!!(D&&!CAFEB.orig&&D.d.k===e.dataset.k)));
    const fromInv=CB2&&D&&D.inv&&invN(D.d.k)>0;
    msg.textContent=D?(CAFEB.orig?'Tap or drag on the ground to move it · ⟳ turn · colour · ✓ keep · ✕ undo':'Tap or drag on the ground to place it · ⟳ turn · colour · ✓ '+(fromInv?'place (from storage)':'buy ('+KINDS[D.d.k].p+' coins)')+' · ✕ cancel')
      :sel?'Picked: '+KINDS[sel.d.k].n+' · ⟳ turn · ✥ move'+(CB2?' · ⧉ copy · 📦 store':'')+' · colour · 🗑 sell back for half':CAFEB.mode==='hand'?'✋ Tap a piece you placed to pick it':'Pick a piece below, or ✋ to change one you placed';
    CAFEB.objs.forEach(it=>{it.g.scale.setScalar(it===sel?1.06:1);});
    if(sel&&!D){ring.visible=true;ring.position.set(sel.g.position.x,sel.g.position.y+.06,sel.g.position.z);ring.material.color.set('#7fd0ff');ring.scale.setScalar(ringS(sel.d.k));}else if(!D)ring.visible=false;
    if(CB2){B('dup').style.display=(sel&&!D)?'':'none';B('box').style.display=(sel||(D&&CAFEB.orig))?'':'none';B('undo').disabled=!H.u.length;B('redo').disabled=!H.r.length;B('snap').classList.toggle('on',snapOn);
      grid.visible=CAFEB.edit&&snapOn;if(grid.visible){const o=O();grid.position.set(o.x,gy(o.x,o.z)+.04,o.z);}renderRow();row.querySelectorAll('.it').forEach(e=>e.classList.toggle('on',!!(D&&!CAFEB.orig&&D.d.k===e.dataset.k)));}}
  /* turn a picked piece into a draft (it leaves its spot until ✓ or ✕) */
  function liftSel(){const it=CAFEB.sel;if(!it)return null;const pre=here();const orig=Object.assign({},it.d);delObj(it);save2();CAFEB.sel=null;startDraft(Object.assign({},orig),orig);CAFEB.pre=pre;return CAFEB.draft;}
  row.addEventListener('click',e=>{const el=e.target.closest('.it');if(!el)return;if(CAFEB.draft)cancel();CAFEB.sel=null;CAFEB.mode='idle';
    const o=O(),f=IW(0,3.2);let x=f.x-o.x,z=f.z-o.z;if(CB2&&snapOn){x=Math.round(x*2)/2;z=Math.round(z*2)/2;}
    startDraft({k:el.dataset.k,x:+x.toFixed(2),z:+z.toFixed(2),r:0});if(CB2){CAFEB.draft.inv=invN(el.dataset.k)>0;ui2();}});
  sws.addEventListener('click',e=>{const c=e.target.dataset&&e.target.dataset.c;if(!c)return;let D=CAFEB.draft;if(!D&&CAFEB.sel)D=liftSel();if(!D)return;D.d.c=c;drawDraft();ui2();});
  function rotate(){let D=CAFEB.draft;if(!D&&CAFEB.sel)D=liftSel();if(!D)return;D.d.r=((D.d.r||0)+Math.PI/4)%(Math.PI*2);drawDraft();ui2();}
  function putAway(){const it=CAFEB.sel;if(it){const pre=here();delObj(it);inv()[it.d.k]=invN(it.d.k)+1;CAFEB.sel=null;save2();record(pre);toast('📦 Put away: '+KINDS[it.d.k].n,1.6);ui2();}
    else if(CAFEB.draft&&CAFEB.orig){const pre=CAFEB.pre,k=CAFEB.orig.k;endDraft();inv()[k]=invN(k)+1;save2();record(pre);toast('📦 Put away: '+KINDS[k].n,1.6);ui2();}}
  function copySel(){const it=CAFEB.sel;if(!it)return;const d=Object.assign({},it.d);d.x=+(d.x+1).toFixed(2);CAFEB.sel=null;startDraft(d);CAFEB.draft.inv=invN(d.k)>0;ui2();}
  bar.addEventListener('click',e=>{const b=e.target.closest('button');const a=b&&b.dataset.a;if(!a)return;
    if(a==='done'){CAFEB.close();return;}
    if(a==='hand'){if(CAFEB.draft)cancel();CAFEB.sel=null;CAFEB.mode=CAFEB.mode==='hand'?'idle':'hand';ui2();return;}
    if(a==='ok'){confirm();return;}if(a==='no'){if(CAFEB.draft)cancel();else{CAFEB.sel=null;ui2();}return;}
    if(a==='rot'){rotate();return;}
    if(a==='move'){if(CAFEB.sel){liftSel();CAFEB.mode='move';ui2();}return;}
    if(a==='undo'){undo();return;}if(a==='redo'){redo();return;}
    if(a==='snap'){snapOn=!snapOn;try{localStorage.setItem('qc-cb-snap',snapOn?'1':'0');}catch(_){}toast(snapOn?'▦ Snap to grid on':'Free placing',1.2);ui2();return;}
    if(a==='shop'){openPan('shop');return;}if(a==='lays'){openPan('lays');return;}
    if(a==='dup'){copySel();return;}if(a==='box'){putAway();return;}
    if(a==='del'){const it=CAFEB.sel;if(it){const pre=here(),K=KINDS[it.d.k];S.coins+=Math.floor(K.p/2);delObj(it);CAFEB.sel=null;save2();record(pre);try{popText('+'+Math.floor(K.p/2),{x:player.x,y:2,z:player.z});}catch(e){}ui2();}
      else if(CAFEB.draft&&CAFEB.orig){const pre=CAFEB.pre,K=KINDS[CAFEB.orig.k];S.coins+=Math.floor(K.p/2);endDraft();save2();record(pre);ui2();}return;}});
  /* keys while building: Ctrl+Z / Ctrl+Y (or Ctrl+Shift+Z), R turn, Enter ✓, Esc ✕, Delete 📦 put away */
  if(CB2)addEventListener('keydown',e=>{if(!CAFEB.edit||pan)return;const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey;let done=true;
    if(c&&k==='z'&&!e.shiftKey)undo();else if(c&&(k==='y'||(k==='z'&&e.shiftKey)))redo();else if(!c&&k==='r')rotate();else if(k==='enter')confirm();
    else if(k==='escape'){if(CAFEB.draft)cancel();else{CAFEB.sel=null;ui2();}}else if(k==='delete'||k==='backspace')putAway();else done=false;
    if(done){e.preventDefault();e.stopImmediatePropagation();}},true);
  /* ---------- v2: 🛒 Deco Shop and 💾 saved layouts ---------- */
  let pan=null,panTab='shop';const panEl=document.createElement('div');panEl.id='cbPan';panEl.hidden=true;document.body.appendChild(panEl);
  function picks(){let s=(RDAY()*9301+49297)%233280;const ks=Object.keys(KINDS).filter(k=>!KINDS[k].pack&&!KINDS[k].quest),out=[];while(out.length<3){s=(s*9301+49297)%233280;const k=ks[Math.floor(s/233280*ks.length)];if(!out.includes(k))out.push(k);}return out;}
  const dealP=k=>Math.round(KINDS[k].p*.8);
  function card(k,price,tag){const K=KINDS[k],n=invN(k),isNew=K.shop&&!owned(k);
    return '<div class="card">'+(tag?'<span class="tag">'+tag+'</span>':isNew?'<span class="tag new">NEW</span>':'')+'<b>'+K.ic+'</b><span class="nm">'+K.n+'</span>'+
      '<span class="st">'+(n?'📦 '+n+' stored':'')+'</span>'+(price<K.p?'<s>'+K.p+'</s> ':'')+'🪙 '+price+'<br>'+
      '<button data-buy="'+k+'" data-p="'+price+'"'+(S.coins<price?' disabled':'')+'>Buy</button>'+(n?'<button class="sell" data-sell="'+k+'">Sell ½</button>':'')+'</div>';}
  function layInfo(L){const n=L.d.length;return n+' piece'+(n===1?'':'s')+' · saved '+new Date(L.at).toLocaleDateString('en-AU',{day:'numeric',month:'short'});}
  /* what loading layout i would cost: every piece on the ground goes back to storage first, then each piece comes from storage or is bought */
  function layPlan(i){const L=(S.cafeLayouts||[])[i];if(!L)return null;const st=Object.assign({},inv());CAFEB.objs.forEach(it=>st[it.d.k]=(st[it.d.k]||0)+1);let cost=0;
    const d=L.d.filter(x=>KINDS[x.k]);d.forEach(x=>{if(st[x.k]>0)st[x.k]--;else cost+=KINDS[x.k].p;});return{d,st,cost};}
  function renderPan(){const lays=S.cafeLayouts||[];
    let h='<div class="hd"><button data-t="shop" class="'+(panTab==='shop'?'on':'')+'">🛒 Deco Shop</button><button data-t="lays" class="'+(panTab==='lays'?'on':'')+'">💾 Layouts</button><span class="sp"></span><span class="coin">🪙 '+Math.floor(S.coins).toLocaleString('en-AU')+'</span><button data-x="1">✕</button></div><div class="bd">';
    if(panTab==='shop'){h+='<h4>Today\'s picks · 20% off</h4><p class="note">New picks every day. Bought pieces go into storage: place them from the 📦 Stored tab for free.</p><div class="grid">'+picks().map(k=>card(k,dealP(k),'-20%')).join('')+'</div>';
      const ks=Object.keys(KINDS),nw=ks.filter(k=>KINDS[k].shop&&!KINDS[k].quest&&!owned(k));
      if(nw.length)h+='<h4>New pieces</h4><div class="grid">'+nw.map(k=>card(k,KINDS[k].p)).join('')+'</div>';
      /* packs: a themed set in one go, cosmetic only (a pack seat counts like any free seat) */
      if(DECOPACK_LIVE||PACK_PREVIEW)Object.keys(DECOKIT.PACKS).forEach(id=>{const P=DECOKIT.PACKS[id],own=packOwned(id);
        h+='<h4>'+P.ic+' Pack · '+P.n+'</h4><div class="pk"><div class="pki">'+P.items.map(k=>'<span title="'+KINDS[k].n+'">'+KINDS[k].ic+'</span>').join('')+'</div><p>'+P.items.length+' pieces · '+P.desc+'</p>'+
          (own?'<b class="ok">✓ '+(PACK_PREVIEW&&!(S.cafePacks&&S.cafePacks[id])?'Preview on':'Yours')+' · place them free from the row below</b>':(typeof __GARAGE!=='undefined'&&__GARAGE.open_?'<button data-gpack="'+id+'" style="font:inherit;font-weight:700;border:0;border-radius:12px;padding:8px 14px;background:linear-gradient(#ffe28a,#f5b93c);color:#5a3414;cursor:pointer">💎 Get it in the Garage · Decor sets</button>':'<b class="soon">'+P.price+' · coming soon</b>'))+'</div>';});
      ['seats','tables','shade','lights','decor','paths'].forEach(c=>{const l=ks.filter(k=>KINDS[k].cat===c&&owned(k)&&!KINDS[k].pack);if(l.length)h+='<h4>'+CATN[c]+'</h4><div class="grid">'+l.map(k=>card(k,KINDS[k].p)).join('')+'</div>';});{const hm=ks.filter(k=>KINDS[k].room&&owned(k)&&!KINDS[k].pack);if(hm.length)h+='<h4>🏠 Quokka Shed furniture</h4><p class="note">For the room inside your Quokka Shed at the farm: talk to Kupt or open the shed door to decorate.</p><div class="grid">'+hm.map(k=>card(k,KINDS[k].p)).join('')+'</div>';}
      /* tip the developer (Paul, 13 Dec 2026: 'ในหน้าต่าง shop เพิ่มปุ่ม tip the developer อธิบายว่า Enjoy the game? please support our dev') */
      try{if(typeof SHOP_LINKS!=='undefined'&&SHOP_LINKS.tip)h+='<div style="margin:14px 0 4px;padding:12px 14px;border-radius:14px;background:#fff4dc;border:2px solid #f0c770;text-align:center"><b style="display:block;font-size:16px;margin-bottom:4px">Enjoy the game?</b><p class="note" style="margin:0 0 8px">Please support our dev ♥</p><button data-tip="1" style="font:inherit;font-weight:700;border:0;border-radius:12px;padding:9px 18px;background:linear-gradient(#ff9fb3,#f0607e);color:#fff;cursor:pointer">♥ Tip the developer</button></div>';}catch(e){}}
    else{h+='<p class="note">Save your café look and switch back any time. Loading puts today\'s pieces into storage, then places the saved ones (pieces you no longer have are bought).</p>';
      for(let i=0;i<3;i++){const L=lays[i],P=L&&layPlan(i);h+='<div class="lay"><div class="ln"><b>'+(L?L.n:'Empty slot '+(i+1))+'</b><small>'+(L?layInfo(L):'—')+'</small></div>'+
        (L?'<button data-load="'+i+'"'+(P.cost>S.coins?' disabled':'')+'>'+(P.cost?'Load · buy 🪙 '+P.cost:'Load')+'</button>':'')+'<button class="sv" data-save="'+i+'">'+(L?'Save over':'Save here')+'</button>'+(L?'<button class="cl" data-clear="'+i+'">✕</button>':'')+'</div>';}
      h+='<div class="lay"><div class="ln"><b>📦 Put everything away</b><small>Clears the café front; every piece goes into storage, nothing is lost.</small></div><button class="cl" data-all="1"'+(CAFEB.objs.length?'':' disabled')+'>Put all away</button></div>';}
    panEl.innerHTML=h+'</div>';}
  panEl.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gpack]');if(b){e.stopPropagation();try{if(CAFEB.edit&&CAFEB.close)CAFEB.close();}catch(_){}try{__GARAGE.open_('deco');}catch(_){}}},true);
  panEl.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-tip]')){e.stopPropagation();try{const w=window.open(SHOP_LINKS.tip,'_blank');if(w)w.opener=null;}catch(_){}}},true);
  function openPan(t){if(CAFEB.draft)cancel();CAFEB.sel=null;ui2();panTab=t||panTab;pan=1;panEl.hidden=false;hit.hidden=true;renderPan();}
  let alone=false;/* the shop opened on its own (the Deco Shop building on the island, part 188-decoshop): no builder, no Layouts tab */
  function closePan(){pan=null;panEl.hidden=true;if(CAFEB.edit)hit.hidden=false;ui2();if(alone){alone=false;panEl.classList.remove('alone');overlay=null;try{ui.hud.hidden=false;}catch(e){}}}
  CAFEB.shopAlone=()=>{if(!CB2||!running||overlay||CAFEB.edit)return false;alone=true;overlay='cbshop';panEl.classList.add('alone');try{ui.hud.hidden=true;}catch(e){}openPan('shop');return true;};
  panEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=b.dataset;
    if(D.x){closePan();return;}if(D.t){panTab=D.t;renderPan();return;}
    if(D.buy){const k=D.buy,p=+D.p,pre=here();if(!pay(p)){renderPan();return;}S.cafeOwn=S.cafeOwn||{};S.cafeOwn[k]=1;inv()[k]=invN(k)+1;try{save();}catch(_){}record(pre);toast('📦 '+KINDS[k].n+' is in storage',1.8);renderPan();return;}
    if(D.sell){const k=D.sell;if(!invN(k))return;const pre=here(),g=Math.floor(KINDS[k].p/2);inv()[k]--;S.coins+=g;try{save();}catch(_){}record(pre);toast('+'+g+' coins',1.4);renderPan();return;}
    if(D.save){const i=+D.save;S.cafeLayouts=S.cafeLayouts||[];S.cafeLayouts[i]={n:'Layout '+(i+1),d:JSON.parse(JSON.stringify(S.cafeDeco||[])),at:Date.now()};try{save();}catch(_){}toast('💾 Saved to Layout '+(i+1),1.6);renderPan();return;}
    if(D.clear){S.cafeLayouts[+D.clear]=null;try{save();}catch(_){}renderPan();return;}
    if(D.load){const P=layPlan(+D.load);if(!P)return;if(P.cost>S.coins){toast('Not enough coins',1.6);return;}const pre=here();S.coins-=P.cost;S.cafeInv=P.st;S.cafeDeco=JSON.parse(JSON.stringify(P.d));rebuild();try{save();}catch(_){}record(pre);
      toast('💾 Layout '+(+D.load+1)+' loaded'+(P.cost?' (-'+P.cost+' coins)':''),1.8);closePan();return;}
    if(D.all){const pre=here();CAFEB.objs.slice().forEach(it=>{inv()[it.d.k]=invN(it.d.k)+1;delObj(it);});save2();record(pre);renderPan();return;}});
  CAFEB.shop=()=>openPan('shop');
  CAFEB.qaDraft=(k,x,z)=>{startDraft({k,x:x||0,z:z||0,r:0});return CAFEB.draft.ok;};/* QA handle: start placing a piece at a café-local spot */
  CAFEB.qaMove=(x,z)=>{if(!CAFEB.draft)return null;const o=O();moveDraft({x:o.x+x,z:o.z+z});ui2();return CAFEB.draft.ok;};/* QA handle: café-local spot */
  const rc=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,1,0),0),hv=new THREE.Vector3(),nv=new THREE.Vector2();
  function ground(e){nv.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);rc.setFromCamera(nv,camera);if(!rc.ray.intersectPlane(pl,hv))return null;return{x:hv.x/scene.scale.x,z:hv.z/scene.scale.z};}
  let drag=null;
  const moveDraft=p=>{const D=CAFEB.draft,o=O();let x=p.x-o.x,z=p.z-o.z;if(CB2&&snapOn){x=Math.round(x*2)/2;z=Math.round(z*2)/2;}D.d.x=+x.toFixed(2);D.d.z=+z.toFixed(2);drawDraft();};
  hit.addEventListener('pointerdown',e=>{e.preventDefault();const p=ground(e);if(!p)return;
    if(CAFEB.draft){moveDraft(p);drag={id:e.pointerId};try{hit.setPointerCapture(e.pointerId);}catch(_){}ui2();return;}
    if(CAFEB.mode==='hand'||CB2){let best=null,bd=1e9;CAFEB.objs.forEach(it=>{const f=isFlat(it.d.k),d=Math.hypot(it.g.position.x-p.x,it.g.position.z-p.z);if(d>(f?1.5:1.3))return;const sc=d+(f?2:0);if(sc<bd){bd=sc;best=it;}});if(CAFEB.mode==='hand'||best){CAFEB.sel=best;ui2();}return;}});
  hit.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||!CAFEB.draft)return;const p=ground(e);if(p)moveDraft(p);});
  hit.addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.id){drag=null;ui2();}});
  /* the camera looks down on the café while building */
  let keepZ=1;
  const _uc=updateCamera;updateCamera=function(dt,snap){if(!CAFEB.edit)return _uc(dt,snap);const px=player.x,pz=player.z,o=O();player.x=o.x;player.z=o.z+3;try{return _uc(dt,snap);}finally{player.x=px;player.z=pz;}};
  CAFEB.open=function(){if(!running||overlay)return;S.cafeDeco=S.cafeDeco||[];CAFEB.edit=true;overlay='cafeb';keepZ=zm;zm=Math.min(2.8,Math.max(zm,2.2));hit.hidden=false;bar.hidden=false;try{ui.hud.hidden=true;ui.act.hidden=true;}catch(e){}CAFEB.mode='idle';CAFEB.sel=null;H.u.length=H.r.length=0;ui2();};
  CAFEB.close=function(){if(pan)closePan();if(CAFEB.draft)cancel();CAFEB.edit=false;overlay=null;zm=keepZ;hit.hidden=true;bar.hidden=true;CAFEB.sel=null;CAFEB.mode='idle';ui2();grid.visible=false;try{ui.hud.hidden=false;ui.act.hidden=false;}catch(e){}save2();};
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(!VISIT&&zoneOf(player.x)==='island'){const p=IW(4.2,-.6);T.push({x:p.x,z:p.z,r:1.6,label:'🎨 Café Builder · decorate the café front',act:CAFEB.open});}}catch(e){}return T;};
  /* a Café Builder button in Café HQ next to its tabs (Paul, 7 Dec 2026: 'เพิ่มปุ่ม cafe builder ในหมวดตรง cafe hq'); v2 adds a 🛒 Deco Shop button */
  const _rt=renderHQTabs;renderHQTabs=function(){_rt.apply(this,arguments);try{const T=$('#cfTabs');if(!T||VISIT)return;const mk2=(id,txt,after)=>{const b=document.createElement('button');b.type='button';b.className='qtab';b.id=id;
    b.textContent=txt;b.style.cssText='background:#e2c27c;color:#1b2440;font-weight:800';b.onclick=()=>{hideOverlays();setTimeout(()=>{try{if(zoneOf(player.x)!=='island'){toast('The Café Builder opens at your Rottnest café',2.2);return;}CAFEB.open();if(after)after();}catch(e){}},80);};T.appendChild(b);};
    mk2('hq-cafeb','🎨 Café Builder');if(CB2)mk2('hq-cafeshop','🛒 Deco Shop',()=>openPan('shop'));}catch(e){}};
  window.__CAFEB=CAFEB;
}
