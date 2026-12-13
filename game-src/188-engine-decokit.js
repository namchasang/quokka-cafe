// ---------- Deco Kit Engine (Paul Perth Library, lib/engines/decokit/decokit.js), embedded for the engine-built maps. Re-embed after engine changes (tools/engines-embed.py). ----------
/* Deco Kit Engine (Paul Perth Library, Dec 2026) — the Café Builder's decor pieces as real 3D, one source for every game and builder.
   Paul, 12 Dec 2026: 'ทำเลย' (make the decor pieces an engine with a lab, then the first pack).
   DECOKIT.KINDS   {key:{n,ic,p,def,col,seats,cat,src,pack}}  n name, ic icon, p coin price (0 for pack pieces), def colour before painting,
                   col [w,d] solid box (none = walk-through), seats [[x,z]...] customer seats, cat seats|tables|shade|lights|decor|paths,
                   src free (starter set) | coin (Deco Shop) | quest | pack, pack = pack id
   DECOKIT.PACKS   {id:{n,ic,price,desc,items:[keys]}}   themed sets sold together (cosmetic only: a pack seat counts like a free seat)
   const K=DECOKIT.create({gammaOut});  K.build(key,colour) -> THREE.Group (feet at y 0, front faces +z, units metres)
   gammaOut: the host renders with no sRGB output step (the game); colours then match the lab. Lab: lib/engines/decokit/lab.html */
(function(g){
let GAMMA=false;const COL=c=>{const o=new THREE.Color(c);return GAMMA?o:o.convertSRGBToLinear();};
function make(){
  const M={};const mat=c=>M[c]||(M[c]=new THREE.MeshLambertMaterial({color:COL(c)}));
  const box=(g,w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
  const cyl=(g,rt,rb,h,c,x,y,z,seg)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||12),mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
  const TEAK='#b07a4a',TEAK2='#8a5a36',RATTAN='#c9a46a';
  const shade=(c,k)=>{const o=COL(c);o.multiplyScalar(k);return'#'+o.getHexString();};
  const TX={};const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  const ctex=(c,o)=>{o=o||{};const t=new THREE.CanvasTexture(c);t.encoding=GAMMA?THREE.LinearEncoding:THREE.sRGBEncoding;t.magFilter=THREE.NearestFilter;if(o.rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(o.rep[0],o.rep[1]);t.minFilter=THREE.LinearMipmapLinearFilter;}else{t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;}return t;};function stripeTex(a,b,n){const key=a+b+n;if(TX[key])return TX[key];const c=mk(64,8),x=c.getContext('2d');for(let i=0;i<n;i++){x.fillStyle=i%2?b:a;x.fillRect(i*64/n,0,64/n,8);}return TX[key]=ctex(c);}
  function plankTex(c){const key='pl'+c;if(TX[key])return TX[key];const cv=mk(64,64),x=cv.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=shade(c,[1,.9,1.08,.95][i%4]);x.fillRect(0,i*8,64,8);x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,i*8+7,64,1);}return TX[key]=ctex(cv,{rep:[5,5]});}
  function umbrella(g,tex,fringe,fc){cyl(g,.035,.035,2.5,'#e8e2d6',0,1.25,0,6);const can=new THREE.Mesh(new THREE.ConeGeometry(1.45,.55,16,1,true),new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide}));can.position.y=2.45;can.castShadow=true;g.add(can);
    if(fringe){const f=new THREE.Mesh(new THREE.CylinderGeometry(1.45,1.45,.16,16,1,true),new THREE.MeshLambertMaterial({color:COL(fc),side:THREE.DoubleSide,transparent:true,opacity:.92}));f.position.y=2.1;g.add(f);}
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
    lights:{n:'Festoon lights',ic:'💡',p:35,def:'#ffe6a0',build:(g,c)=>{[-2.4,2.4].forEach(x=>cyl(g,.05,.06,2.9,'#5a4a3a',x,1.45,0,6));const bm=new THREE.MeshBasicMaterial({color:COL(c)});
      for(let i=0;i<=12;i++){const u=i/12,x=-2.4+u*4.8,y=2.75-Math.sin(u*Math.PI)*.5;const b=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),bm);b.position.set(x,y,0);g.add(b);
        if(i<12){const x2=-2.4+(i+1)/12*4.8,y2=2.75-Math.sin((i+1)/12*Math.PI)*.5,w=Math.hypot(x2-x,y2-y);const cb=new THREE.Mesh(new THREE.BoxGeometry(w,.015,.015),mat('#2a2a2a'));cb.position.set((x+x2)/2,(y+y2)/2+.05,0);cb.rotation.z=Math.atan2(y2-y,x2-x);g.add(cb);}}}},
    pergola:{n:'Slatted pergola',ic:'🏖️',p:120,def:'#c8a878',build:(g,c)=>{[[-1.6,-1.2],[1.6,-1.2],[-1.6,1.2],[1.6,1.2]].forEach(([x,z])=>cyl(g,.07,.07,2.6,'#e8e4dc',x,1.3,z,8));box(g,3.5,.1,.12,'#e8e4dc',0,2.62,-1.2);box(g,3.5,.1,.12,'#e8e4dc',0,2.62,1.2);
      for(let i=0;i<13;i++)box(g,.12,.05,2.7,c,-1.6+i*3.2/12,2.7,0);}},
    deck:{n:'Round timber deck',ic:'🟤',p:80,def:'#9a6a42',build:(g,c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,.14,28),new THREE.MeshLambertMaterial({map:plankTex(c)}));m.position.y=.07;m.receiveShadow=true;g.add(m);cyl(g,2.62,2.62,.1,shade(c,.8),0,.03,0,28);}},
    fence:{n:'Picket fence',ic:'🤍',p:15,def:'#fbfaf6',col:[2,.2],build:(g,c)=>{box(g,2,.06,.05,c,0,.55,0);box(g,2,.06,.05,c,0,.25,0);for(let i=0;i<9;i++)box(g,.12,.8,.04,c,-.92+i*.23,.4,.04);}},
    pouf:{n:'Pouf on a rope rug',ic:'🧺',p:20,def:'#efe8da',build:(g,c)=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,.03,24),mat('#c8a878'));r.position.y=.02;r.receiveShadow=true;g.add(r);cyl(g,.32,.36,.4,c,.4,.22,.1,12);cyl(g,.36,.36,.06,shade(c,.88),.4,.03,.1,12);}},
    planter:{n:'Beach planter',ic:'🌿',p:25,def:'#d8cfc0',col:[.8,.8],build:(g,c)=>{cyl(g,.38,.32,.5,c,0,.25,0,12);for(let i=0;i<7;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.28+(i%3)*.06,8,6),mat(i%2?'#7a9a5a':'#8aaa6a'));s.position.set(Math.cos(i)*.22,.65+(i%3)*.1,Math.sin(i)*.22);s.castShadow=true;g.add(s);}}}};
  /* v2: shop pieces (locked until bought in the 🛒 Deco Shop) and a category for every piece */
  Object.assign(KINDS,{
    palm:{n:'Potted palm',ic:'🌴',p:45,def:'#c96f4a',col:[.8,.8],shop:1,build:(g,c)=>{cyl(g,.4,.3,.55,c,0,.27,0,12);cyl(g,.07,.1,1.6,'#8a6a4a',0,1.3,0,6);for(let i=0;i<8;i++){const a=i/8*Math.PI*2,l=box(g,1.1,.04,.28,i%2?'#4f8a4a':'#5f9a52',Math.cos(a)*.5,2,Math.sin(a)*.5);l.rotation.y=-a;l.rotation.z=-.35;}}},
    hammock:{n:'Hammock',ic:'🪢',p:70,def:'#e9d9b8',col:[3.2,.4],shop:1,build:(g,c)=>{[-1.5,1.5].forEach(x=>cyl(g,.07,.08,1.6,'#7a5a3a',x,.8,0,8));for(let i=0;i<10;i++){const u=(i+.5)/10,b=box(g,.28,.04,.8,i%2?c:shade(c,.9),-1.3+u*2.6,1.25-Math.sin(u*Math.PI)*.55,0);b.rotation.z=-.6*Math.cos(u*Math.PI);}}},
    chalk:{n:'Chalkboard menu',ic:'🪧',p:20,def:'#2f3a34',shop:1,build:(g,c)=>{[-1,1].forEach(s=>{const p=new THREE.Group();p.position.set(0,0,s*.18);p.rotation.x=-s*.2;g.add(p);box(p,.62,.92,.04,'#8a6a4a',0,.5,0);box(p,.52,.72,.05,c,0,.52,0);box(p,.36,.03,.06,'#f2efe6',0,.7,0);box(p,.28,.03,.06,'#f2c230',0,.58,0);box(p,.32,.03,.06,'#f2efe6',0,.46,0);});}},
    bean:{n:'Bean bag',ic:'🫘',p:35,def:'#e8704a',seats:[[0,0]],shop:1,build:(g,c)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.42,14,10),mat(c));m.scale.set(1,.6,1);m.position.y=.25;m.castShadow=m.receiveShadow=true;g.add(m);const b=new THREE.Mesh(new THREE.SphereGeometry(.34,12,8),mat(shade(c,.9)));b.scale.set(1,.9,.6);b.position.set(0,.45,-.25);b.castShadow=true;g.add(b);}},
    surf:{n:'Surfboard rack',ic:'🏄',p:60,def:'#7fb8e0',col:[1.4,.5],shop:1,build:(g,c)=>{[-.6,.6].forEach(x=>box(g,.08,1.9,.08,'#8a6a4a',x,.95,-.15));box(g,1.3,.06,.3,'#8a6a4a',0,.25,0);[c,'#f2c230','#f0b7b0'].forEach((bc,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.5,14,8),mat(bc));m.scale.set(.42,2.1,.07);m.position.set(-.38+i*.38,1.25,-.05);m.rotation.x=-.12;m.castShadow=true;g.add(m);});}},
    bikes:{n:'Bike rack',ic:'🚲',p:30,def:'#3a3e48',col:[1.8,.3],shop:1,build:(g,c)=>{box(g,1.8,.05,.1,c,0,.03,0);for(let i=0;i<4;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(.32,.03,6,16,Math.PI),mat(c));t.position.set(-.69+i*.46,.03,0);t.castShadow=true;g.add(t);}}},
    lantern:{n:'Lantern post',ic:'🏮',p:40,def:'#ffd27a',shop:1,build:(g,c)=>{cyl(g,.05,.06,2,'#3a3e48',0,1,0,8);box(g,.5,.05,.05,'#3a3e48',.22,1.95,0);const l=new THREE.Mesh(new THREE.BoxGeometry(.24,.32,.24),new THREE.MeshBasicMaterial({color:COL(c)}));l.position.set(.42,1.7,0);g.add(l);box(g,.3,.06,.3,'#3a3e48',.42,1.89,0);cyl(g,.22,.26,.06,'#3a3e48',0,.03,0,10);}},
    flowers:{n:'Flower box',ic:'🌼',p:30,def:'#fbfaf6',col:[1.4,.45],shop:1,build:(g,c)=>{box(g,1.4,.4,.45,c,0,.2,0);const fc=['#f2c230','#f0b7b0','#e8704a','#fbfaf6','#b58ad8'];for(let i=0;i<9;i++){const z=i%2?.08:-.08;box(g,.1,.25,.1,'#5f9a52',-.6+i*.15,.5,z);const f=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),mat(fc[i%5]));f.position.set(-.6+i*.15,.66,z);g.add(f);}}},
    icebox:{n:'Ice box seat',ic:'🧊',p:25,def:'#3d8fd0',seats:[[0,0]],shop:1,build:(g,c)=>{box(g,.7,.42,.45,c,0,.21,0);box(g,.74,.07,.49,'#f8f6ef',0,.45,0);box(g,.3,.04,.04,'#f8f6ef',0,.52,0);}},
    picnic:{n:'Picnic table',ic:'🥪',p:110,def:'#b07a4a',col:[1.8,.8],seats:[[-.45,-.6],[.45,-.6],[-.45,.6],[.45,.6]],shop:1,build:(g,c)=>{box(g,1.8,.07,.8,c,0,.75,0);[-.6,.6].forEach(z=>box(g,1.8,.06,.28,shade(c,.92),0,.45,z));[-.75,.75].forEach(x=>{const d=shade(c,.8);box(g,.08,.75,.08,d,x,.37,-.25);box(g,.08,.75,.08,d,x,.37,.25);box(g,.08,.06,1.5,d,x,.4,0);});}}});

  /* ---------- Thai Night Market pack (Paul, 12 Dec 2026: first pack; sold as a set, cosmetic only) ---------- */
  const wire=(g,x0,x1,top,sag,n,c)=>{for(let i=0;i<n;i++){const u0=i/n,u1=(i+1)/n,xa=x0+(x1-x0)*u0,xb=x0+(x1-x0)*u1,ya=top-Math.sin(u0*Math.PI)*sag,yb=top-Math.sin(u1*Math.PI)*sag,w=Math.hypot(xb-xa,yb-ya);
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,.015,.015),mat(c||'#3a2a1a'));m.position.set((xa+xb)/2,(ya+yb)/2,0);m.rotation.z=Math.atan2(yb-ya,xb-xa);g.add(m);}};
  Object.assign(KINDS,{
    thailant:{n:'Paper lantern string',ic:'🏮',def:'#d8343a',pack:'thai',cat:'lights',build:(g,c)=>{[-2.4,2.4].forEach(x=>cyl(g,.05,.06,2.9,'#5a3a26',x,1.45,0,8));wire(g,-2.4,2.4,2.8,.45,16);
      for(let i=1;i<12;i++){const u=i/12,x=-2.4+u*4.8,y=2.8-Math.sin(u*Math.PI)*.45;const l=new THREE.Mesh(new THREE.SphereGeometry(.17,12,8),new THREE.MeshBasicMaterial({color:COL(i%2?c:'#f2c230')}));l.scale.y=.85;l.position.set(x,y-.26,0);g.add(l);
        cyl(g,.06,.06,.04,'#3a2a1a',x,y-.1,0,8);cyl(g,.06,.06,.04,'#3a2a1a',x,y-.41,0,8);cyl(g,.004,.004,.1,'#3a2a1a',x,y-.05,0,4);}}},
    stall:{n:'Night market stall',ic:'🛒',def:'#d8343a',col:[1.9,1],pack:'thai',cat:'tables',build:(g,c)=>{box(g,1.8,.75,.9,'#8a5a36',0,.6,0);box(g,1.9,.06,1,'#c9a46a',0,1.0,0);
      [[-.85,-.42],[.85,-.42],[-.85,.42],[.85,.42]].forEach(([x,z])=>cyl(g,.03,.03,1.3,'#e8e2d6',x,1.65,z,6));
      const aw=new THREE.Mesh(new THREE.BoxGeometry(2.05,.05,1.25),new THREE.MeshLambertMaterial({map:stripeTex(c,'#f8f6ef',8)}));aw.position.set(0,2.33,0);aw.rotation.x=.12;aw.castShadow=true;g.add(aw);
      [[-.72,1],[.72,1],[-.72,-1],[.72,-1]].forEach(([x,s])=>{const w=new THREE.Mesh(new THREE.TorusGeometry(.18,.05,6,14),mat('#2a2a2a'));w.position.set(x,.2,s*.47);g.add(w);});
      cyl(g,.18,.15,.2,'#b8b8b8',-.55,1.13,0,10);cyl(g,.24,.24,.1,'#3a3a3a',.05,1.08,0,12);cyl(g,.13,.13,.18,'#f2c230',.6,1.12,-.15,10);cyl(g,.1,.1,.22,'#2fa860',.62,1.14,.18,10);box(g,1.3,.3,.05,'#f2c230',0,2.0,.5);box(g,1.1,.04,.06,c,0,2.0,.52);}},
    lowtab:{n:'Low table & cushions',ic:'🪷',def:'#8a5a36',col:[1.1,.6],seats:[[0,-.62],[0,.62]],pack:'thai',cat:'tables',build:(g,c)=>{box(g,1.1,.06,.6,c,0,.32,0);
      [[-.48,-.24],[.48,-.24],[-.48,.24],[.48,.24]].forEach(([x,z])=>box(g,.07,.3,.07,shade(c,.85),x,.15,z));
      [-1,1].forEach(s=>{box(g,.7,.1,.5,'#d8343a',0,.05,s*.62);const t=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,.62,3),mat('#f2c230'));t.rotation.z=Math.PI/2;t.position.set(0,.24,s*.86);t.castShadow=true;g.add(t);});}},
    street:{n:'Street-food table set',ic:'🍜',def:'#e8443a',col:[.9,.7],seats:[[-.65,0],[.65,0],[0,-.6],[0,.6]],pack:'thai',cat:'tables',build:(g,c)=>{box(g,.9,.04,.7,'#d8dce0',0,.72,0);
      [[-.4,-.3],[.4,-.3],[-.4,.3],[.4,.3]].forEach(([x,z])=>cyl(g,.02,.02,.72,'#b8bcc0',x,.36,z,6));
      [[-.65,0],[.65,0],[0,-.6],[0,.6]].forEach(([x,z],i)=>cyl(g,.17,.21,.42,[c,'#3d8fd0','#2fa860','#f2c230'][i],x,.21,z,12));
      cyl(g,.09,.07,.1,'#f8f6ef',-.15,.79,0,10);cyl(g,.05,.05,.16,'#c8443a',.15,.82,.1,8);cyl(g,.05,.05,.12,'#2fa860',.25,.8,-.12,8);}},
    jar:{n:'Water jar with lotus',ic:'🪷',def:'#6a3a22',col:[.8,.8],pack:'thai',cat:'decor',build:(g,c)=>{const j=new THREE.Mesh(new THREE.SphereGeometry(.42,16,12),mat(c));j.scale.y=1.05;j.position.y=.42;j.castShadow=j.receiveShadow=true;g.add(j);
      cyl(g,.3,.34,.12,shade(c,.8),0,.84,0,16);const w=new THREE.Mesh(new THREE.CircleGeometry(.29,16),mat('#3e8aa0'));w.rotation.x=-Math.PI/2;w.position.y=.905;g.add(w);
      for(let i=0;i<3;i++){const p=new THREE.Mesh(new THREE.CircleGeometry(.09,10),mat('#4f8a4a'));p.rotation.x=-Math.PI/2;p.position.set(Math.cos(i*2.1)*.15,.915,Math.sin(i*2.1)*.15);g.add(p);}
      cyl(g,.015,.015,.4,'#4f8a4a',0,1.1,0,4);const f=new THREE.Mesh(new THREE.ConeGeometry(.1,.16,8),mat('#f0a0b8'));f.position.y=1.36;f.rotation.x=Math.PI;g.add(f);
      const b=new THREE.Mesh(new THREE.TorusGeometry(.43,.03,6,24),mat('#d8a040'));b.rotation.x=Math.PI/2;b.position.y=.5;g.add(b);}},
    parasol:{n:'Paper parasol',ic:'☂️',def:'#e8443a',pack:'thai',cat:'shade',build:(g,c)=>{cyl(g,.03,.03,2.4,'#8a5a36',0,1.2,0,6);
      const can=new THREE.Mesh(new THREE.ConeGeometry(1.3,.45,24,1,true),new THREE.MeshLambertMaterial({map:stripeTex(c,'#f2c230',24),side:THREE.DoubleSide}));can.position.y=2.35;can.castShadow=true;g.add(can);
      const r=new THREE.Mesh(new THREE.TorusGeometry(1.3,.025,4,32),mat('#8a5a36'));r.rotation.x=Math.PI/2;r.position.y=2.13;g.add(r);cyl(g,.05,.05,.12,'#d8a040',0,2.62,0,8);cyl(g,.24,.28,.08,'#6b6f74',0,.04,0,10);}},
    tuktuk:{n:'Tuk-tuk',ic:'🛺',def:'#2f6fb0',col:[2.4,1.2],pack:'thai',cat:'decor',build:(g,c)=>{box(g,1.3,.5,1.1,c,.35,.55,0);box(g,.8,.5,.8,c,-.65,.55,0);box(g,1.0,.06,1.22,'#f2c230',.35,1.62,0);
      [[-.15,-.55],[-.15,.55],[.85,-.55],[.85,.55]].forEach(([x,z])=>cyl(g,.03,.03,.82,'#d8d8d8',x,1.2,z,6));box(g,.06,.5,.7,'#bfe0f0',-.85,1.05,0);box(g,.55,.12,1.0,'#3a2a1a',.5,.88,0);box(g,.08,.4,1.0,'#3a2a1a',.8,1.05,0);
      [[-.95,0],[.65,-.56],[.65,.56]].forEach(([x,z])=>{const w=new THREE.Mesh(new THREE.TorusGeometry(.2,.08,8,16),mat('#2a2a2a'));w.position.set(x,.24,z);g.add(w);});
      box(g,.06,.06,.6,'#d8d8d8',-1.05,.95,0);[-1,1].forEach(s=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshBasicMaterial({color:COL('#fff2b0')}));l.position.set(-1.07,.75,s*.25);g.add(l);});}},
    flags:{n:'Flag bunting',ic:'🎏',def:'#d8343a',pack:'thai',cat:'decor',build:(g,c)=>{[-2,2].forEach(x=>cyl(g,.04,.05,2.6,'#8a5a36',x,1.3,0,8));wire(g,-2,2,2.5,.4,14);const cs=[c,'#f2c230','#2f6fb0','#2fa860','#f8f6ef'];
      for(let i=0;i<12;i++){const u=(i+.5)/12,x=-2+u*4,y=2.5-Math.sin(u*Math.PI)*.4;const f=new THREE.Mesh(new THREE.ConeGeometry(.13,.32,3),new THREE.MeshLambertMaterial({color:COL(cs[i%5]),side:THREE.DoubleSide}));f.rotation.x=Math.PI;f.scale.z=.12;f.position.set(x,y-.17,0);g.add(f);}}},
    /* quest rewards (Paul, 12 Dec 2026, Brick Town quests): given by a quest, never sold in the Deco Shop; more copies cost coins */
    toolbox:{n:"Bolt's toolbox",ic:'🧰',p:60,def:'#c8342c',col:[.9,.5],shop:1,quest:1,cat:'decor',build:(g,c)=>{box(g,.9,.42,.45,c,0,.21,0);box(g,.92,.08,.47,'#8a1e18',0,.44,0);box(g,.5,.05,.05,'#3a3e48',0,.62,0);
      [-.22,.22].forEach(x=>box(g,.05,.16,.05,'#3a3e48',x,.54,0));box(g,.1,.06,.02,'#f2c230',0,.32,.235);box(g,.55,.05,.12,'#8f969b',.12,.5,-.1);box(g,.08,.08,.3,'#f2c230',-.25,.52,.05);}},
    brickarch:{n:'Brick Town arch',ic:'🧱',p:120,def:'#b34a32',col:[2.6,.5],shop:1,quest:1,cat:'decor',build:(g,c)=>{[-1.1,1.1].forEach(x=>{for(let i=0;i<9;i++)box(g,.42,.21,.42,i%2?c:'#c25a3a',x,.105+i*.22,0);});
      for(let i=0;i<9;i++){const a=Math.PI*(i+.5)/9,x=Math.cos(a)*1.1,y=2+Math.sin(a)*.7;const b=box(g,.42,.2,.42,i%2?c:'#c25a3a',x,y,0);b.rotation.z=a-Math.PI/2;}box(g,.7,.3,.08,'#f3e6cf',0,2.55,.22);}},
    menu:{n:'Bamboo menu board',ic:'🎋',def:'#c83a32',pack:'thai',cat:'decor',build:(g,c)=>{[-.45,.45].forEach(x=>{cyl(g,.04,.045,1.7,'#c9b46a',x,.85,0,8);for(let k=1;k<4;k++)cyl(g,.05,.05,.03,'#a8944a',x,k*.42,0,8);});
      box(g,.86,.7,.04,c,0,1.25,0);for(let i=0;i<4;i++)box(g,.6-(i%2)*.15,.035,.05,'#f2c230',0,1.48-i*.14,0);box(g,1.0,.05,.06,'#c9b46a',0,1.62,0);}}});

  /* walkways (Paul, 13 Dec 2026: 'พื้นให้มี item เป็นทางเดินคือ แผ่นไม้ อิฐ'): flat 2 x 1 m pieces that tile on the 0.5 grid, walk-through */
  Object.assign(KINDS,{
    walkplank:{n:'Timber boardwalk',ic:'🪵',p:10,def:'#b07a4a',cat:'paths',build:(g,c)=>{[-.36,.36].forEach(x=>box(g,.08,.03,2,shade(c,.6),x,.015,0));
      for(let i=0;i<10;i++){const b=box(g,1,.05,.18,shade(c,[1,.9,1.08,.95,.86][(i*7)%5]),0,.055,-.9+i*.2);b.rotation.z=((i*13)%5-2)*.004;b.castShadow=false;}}},
    walkbrick:{n:'Brick path',ic:'🧱',p:12,def:'#c47a5e',cat:'paths',build:(g,c)=>{const base=box(g,1,.02,2,'#d8c8b0',0,.012,0);base.castShadow=false;
      for(let j=0;j<10;j++){const z=-.9+j*.2,off=(j%2)*.19;for(let i=-1;i<3;i++){let lo=-.38+i*.38-off+.19,hi=lo+.38;lo=Math.max(lo,-.38);hi=Math.min(hi,.38);if(hi-lo<.06)continue;
        const b=box(g,hi-lo-.025,.045,.175,shade(c,[1,.9,1.08,.94,.86][(i*3+j*7+9)%5]),(lo+hi)/2,.04,z);b.castShadow=false;}
        [-.45,.45].forEach(x=>{const e=box(g,.1,.06,.18,shade(c,.78),x,.045,z);e.castShadow=false;});}}}});
  const CATS={seats:['sofa','stool','chairp','chairm','pouf','bean','icebox','hammock'],tables:['ctable','bistro','picnic'],shade:['umbw','umbn','pergola'],lights:['lights','lantern'],decor:['deck','fence','planter','palm','chalk','surf','bikes','flowers']};
  Object.keys(CATS).forEach(c=>CATS[c].forEach(k=>{if(KINDS[k]&&!KINDS[k].cat)KINDS[k].cat=c;}));
  /* ring: size of the placing ring under a piece (1.1 small, bigger for wide pieces) */const RING={walkplank:1.4,walkbrick:1.4,deck:2.4,pergola:2.4,lights:2.4,pouf:2.4,hammock:2.4,picnic:1.6,thailant:2.4,flags:2.2,tuktuk:2,stall:1.6,street:1.3};
  Object.keys(KINDS).forEach(k=>{const K=KINDS[k];K.ring=RING[k]||1.1;K.src=K.pack?'pack':K.quest?'quest':K.shop?'coin':K.src||'free';if(K.pack)K.p=0;});
  return KINDS;}
const META={};let BUILT=null;
function create(o){GAMMA=!!(o&&o.gammaOut);const KD=make();/* materials and textures belong to this kit (its gamma) */
  return{kinds:KD,build(k,c){const K=KD[k];if(!K)return null;const G=new THREE.Group();G.name='deco-'+k;K.build(G,c||K.def);return G;}};}
{const KD=make();Object.keys(KD).forEach(k=>{const K=Object.assign({},KD[k]);delete K.build;META[k]=K;});}
const PACKS={thai:{n:'Thai Night Market',ic:'🏮',price:'A$2.99',desc:'Paper lanterns, a night market stall, street-food tables, low cushion tables, a lotus water jar, paper parasols, a tuk-tuk, flag bunting and a bamboo menu board.',items:Object.keys(META).filter(k=>META[k].pack==='thai')}};
g.DECOKIT={create,KINDS:META,PACKS};})(typeof window!=='undefined'?window:this);
