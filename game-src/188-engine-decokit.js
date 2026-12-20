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
    deck:{n:'Round timber deck',ic:'🟤',p:80,def:'#9a6a42',cat:'paths',flat:1,build:(g,c)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,.14,28),new THREE.MeshLambertMaterial({map:plankTex(c)}));m.position.y=.07;m.receiveShadow=true;g.add(m);cyl(g,2.62,2.62,.1,shade(c,.8),0,.03,0,28);}},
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
    /* Keeper Wilma's thanks for fixing the Outpost light (Paul, 14 Dec 2026, Hattie's quests) */
    oplamp:{n:'Lighthouse lamp',ic:'🗼',p:90,def:'#c8344a',col:[.7,.7],shop:1,quest:1,cat:'decor',build:(g,c)=>{cyl(g,.32,.38,.18,'#3a3e48',0,.09,0,14);cyl(g,.26,.3,.5,c,0,.43,0,14);
      cyl(g,.2,.22,.06,'#d8b44a',0,.7,0,14);const lens=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.42,14),new THREE.MeshBasicMaterial({color:COL('#ffe28a')}));lens.position.set(0,.94,0);g.add(lens);
      [0,1,2,3,4,5].forEach(i=>{const a=i*Math.PI/3;cyl(g,.015,.015,.44,'#3a3e48',Math.cos(a)*.2,.94,Math.sin(a)*.2,6);});cyl(g,.06,.24,.22,c,0,1.26,0,14);sph(g,.05,'#d8b44a',0,1.4,0);}},
    menu:{n:'Bamboo menu board',ic:'🎋',def:'#c83a32',pack:'thai',cat:'decor',build:(g,c)=>{[-.45,.45].forEach(x=>{cyl(g,.04,.045,1.7,'#c9b46a',x,.85,0,8);for(let k=1;k<4;k++)cyl(g,.05,.05,.03,'#a8944a',x,k*.42,0,8);});
      box(g,.86,.7,.04,c,0,1.25,0);for(let i=0;i<4;i++)box(g,.6-(i%2)*.15,.035,.05,'#f2c230',0,1.48-i*.14,0);box(g,1.0,.05,.06,'#c9b46a',0,1.62,0);}}});

  /* farm signs (Paul, 13 Dec 2026: Pinterest farm-sign board 'แก้ป้าย farm sign เป็นแนวนี้' + 'ตัวอย่างป้ายสามารถทำเป็น item ขายได้ใน deco shop'):
     a hanging cut-metal sign on a timber gallows post, a carved timber sign on two posts, a vintage tin sign and a yellow 'quokkas ahead' sign.
     build(k, colour, {text, sub}) changes the words (the farm uses QUOKKA FARM). Words are drawn once into a canvas; cut-outs use alpha. */
  const signTex=(w,h,draw)=>{const c=mk(w,h),x=c.getContext('2d');draw(x,w,h);const t=new THREE.CanvasTexture(c);t.encoding=GAMMA?THREE.LinearEncoding:THREE.sRGBEncoding;t.anisotropy=4;return t;};
  const signMesh=(g,tex,w,h,x,y,z,ry,cut)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:tex,side:THREE.DoubleSide,alphaTest:cut?.5:0,transparent:false}));m.position.set(x,y,z);if(ry)m.rotation.y=ry;m.castShadow=true;g.add(m);return m;};
  const fitText=(x,txt,font,maxW,px)=>{let s=px;do{x.font=font.replace('#',s);s-=2;}while(x.measureText(txt).width>maxW&&s>10);};
  function quokka(x,cx,cy,s){x.beginPath();x.ellipse(cx,cy,s*.55,s*.42,0,0,7);x.fill();x.beginPath();x.arc(cx+s*.42,cy-s*.42,s*.3,0,7);x.fill();[[.3,-.72],[.6,-.68]].forEach(([a,b])=>{x.beginPath();x.arc(cx+s*a,cy+s*b,s*.12,0,7);x.fill();});
    x.beginPath();x.moveTo(cx-s*.5,cy+s*.1);x.quadraticCurveTo(cx-s*1.0,cy+s*.25,cx-s*.95,cy+s*.45);x.lineTo(cx-s*.8,cy+s*.42);x.quadraticCurveTo(cx-s*.8,cy+s*.25,cx-s*.45,cy+s*.25);x.fill();
    x.fillRect(cx-s*.25,cy+s*.3,s*.14,s*.28);x.fillRect(cx+s*.15,cy+s*.3,s*.14,s*.28);}
  function metalOval(c,o){return signTex(640,440,(x,W,H)=>{x.fillStyle=c;x.beginPath();x.ellipse(W/2,H/2,W/2-6,H/2-6,0,0,7);x.fill();
    x.globalCompositeOperation='destination-out';x.beginPath();x.ellipse(W/2,H/2,W/2-34,H/2-34,0,0,7);x.fill();x.globalCompositeOperation='source-over';x.fillStyle=c;
    /* hills, the farm shed, a gum tree, a windmill and two quokkas inside the ring */
    x.beginPath();x.moveTo(30,H*.66);x.quadraticCurveTo(W*.3,H*.5,W*.55,H*.62);x.quadraticCurveTo(W*.8,H*.72,W-30,H*.58);x.lineTo(W-30,H*.8);x.lineTo(30,H*.8);x.fill();
    x.fillRect(W*.2,H*.4,90,70);x.beginPath();x.moveTo(W*.2-12,H*.4);x.lineTo(W*.2+45,H*.29);x.lineTo(W*.2+102,H*.4);x.fill();
    x.globalCompositeOperation='destination-out';x.fillRect(W*.2+32,H*.47,24,34);x.fillRect(W*.2+8,H*.44,16,14);x.globalCompositeOperation='source-over';
    x.fillRect(W*.72,H*.3,8,H*.32);x.beginPath();x.arc(W*.72+4,H*.26,34,0,7);x.arc(W*.72-22,H*.32,26,0,7);x.arc(W*.72+30,H*.33,24,0,7);x.fill();
    x.fillRect(W*.86,H*.36,5,H*.26);for(let i=0;i<6;i++){x.save();x.translate(W*.86+2,H*.34);x.rotate(i*1.047);x.fillRect(-3,0,6,26);x.restore();}
    quokka(x,W*.5,H*.55,46);quokka(x,W*.6,H*.6,30);
    /* the name banner across the bottom with cut-out letters */
    x.beginPath();x.roundRect?x.roundRect(48,H*.68,W-96,H*.25,16):x.rect(48,H*.68,W-96,H*.25);x.fill();x.globalCompositeOperation='destination-out';x.textAlign='center';x.textBaseline='middle';
    const t=(o.text||'QUOKKA CAFE').toUpperCase();fitText(x,t,'900 #px Georgia, serif',W-150,62);x.fillText(t,W/2,H*.775);x.font='700 26px Georgia, serif';x.fillText((o.sub||'EST. 2026').toUpperCase(),W/2,H*.885);x.globalCompositeOperation='source-over';
    /* the arch words on the ring */const top=(o.top||'ROTTNEST ISLAND').toUpperCase();x.font='800 24px Georgia, serif';x.fillStyle='#f4ead0';const n=top.length;for(let i=0;i<n;i++){const a=-Math.PI/2+(i-(n-1)/2)*.075;x.save();x.translate(W/2+Math.cos(a)*(W/2-20),H/2+Math.sin(a)*(H/2-20));x.rotate(a+Math.PI/2);x.fillText(top[i],0,0);x.restore();}});}
  function woodBoard(c,o){return signTex(640,200,(x,W,H)=>{x.fillStyle=c;x.fillRect(0,0,W,H);for(let i=0;i<40;i++){x.strokeStyle='rgba(60,30,10,'+(.08+.08*(i%3))+')';x.lineWidth=1+(i%2);x.beginPath();const y=(i*37)%H;x.moveTo(0,y);x.bezierCurveTo(W*.3,y+8,W*.6,y-8,W,y+4);x.stroke();}
    const g=x.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.62);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(40,18,6,.75)');x.fillStyle=g;x.fillRect(0,0,W,H);/* burnt edges */
    x.fillStyle='#2a1608';x.textAlign='center';x.textBaseline='middle';const t=(o.text||'QUOKKA CAFE').toUpperCase();fitText(x,t,'900 #px Georgia, serif',W-180,88);x.fillText(t,W/2+40,H*.42);
    x.font='italic 700 32px Georgia, serif';x.fillText(o.sub||'Rottnest Island',W/2+40,H*.78);quokka(x,92,H*.55,58);});}
  function tinSign(c,o){return signTex(360,460,(x,W,H)=>{x.fillStyle=c;x.fillRect(0,0,W,H);x.strokeStyle='#f4ead0';x.lineWidth=10;x.strokeRect(16,16,W-32,H-32);x.fillStyle='#f4ead0';x.textAlign='center';x.textBaseline='middle';
    const L=(o.text||'FRESH EGGS|SOLD HERE').toUpperCase().split('|');L.forEach((l,i)=>{fitText(x,l,'900 #px Impact, Arial Narrow, sans-serif',W-70,96);x.fillText(l,W/2,H*(.26+i*.48));});
    x.fillStyle='#f2c230';x.beginPath();x.ellipse(W/2,H*.5,54,40,0,0,7);x.fill();x.fillStyle='#c8342c';x.beginPath();x.arc(W/2+36,H*.42,18,0,7);x.fill();
    for(let i=0;i<60;i++){x.fillStyle='rgba(120,60,20,'+(.05+.1*Math.random())+')';x.beginPath();x.arc(Math.random()*W,Math.random()*H,2+Math.random()*7,0,7);x.fill();}});}
  function aheadSign(c,o){return signTex(400,400,(x,W,H)=>{x.save();x.translate(W/2,H/2);x.rotate(Math.PI/4);x.fillStyle='#1e1e22';x.fillRect(-138,-138,276,276);x.fillStyle=c;x.fillRect(-128,-128,256,256);x.restore();
    x.fillStyle='#1e1e22';quokka(x,W*.47,H*.42,70);x.textAlign='center';x.textBaseline='middle';fitText(x,(o.text||'AHEAD').toUpperCase(),'900 #px Impact, Arial Narrow, sans-serif',150,60);x.fillText((o.text||'AHEAD').toUpperCase(),W/2,H*.68);});}
  Object.assign(KINDS,{
    signhang:{n:'Hanging farm sign',ic:'🪧',p:90,def:'#26262a',col:[.4,.4],shop:1,cat:'decor',build:(g,c,o)=>{const P='#8a5a36';box(g,.18,2.6,.18,P,-.95,1.3,0);box(g,2.15,.16,.16,P,.02,2.52,0);const br=box(g,.1,.85,.1,P,-.64,2.15,0);br.rotation.z=-.8;
      for(let i=0;i<5;i++){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(.16+(i%2)*.06,0),mat(['#b8ae9a','#a89e8a','#c4baa6'][i%3]));r.position.set(-.95+Math.cos(i*1.3)*.22,.1,Math.sin(i*1.3)*.22);r.scale.y=.6;g.add(r);}
      [-.42,.48].forEach(x=>{cyl(g,.012,.012,.32,'#3a3a3e',x,2.29,0,4);});signMesh(g,metalOval(c,o||{}),1.6,1.1,.03,1.62,0,0,true);}},
    signwood:{n:'Carved timber sign',ic:'🪵',p:60,def:'#c8905a',col:[2.2,.3],shop:1,cat:'decor',build:(g,c,o)=>{[-.95,.95].forEach(x=>{box(g,.14,1.5,.14,'#7a5a3a',x,.75,0);box(g,.18,.06,.18,'#9a7a5a',x,1.52,0);});
      box(g,2.2,.7,.08,shade(c,.8),0,1.05,-.01);signMesh(g,woodBoard(c,o||{}),2.14,.66,0,1.05,.035);}},
    signtin:{n:'Vintage tin sign',ic:'🥚',p:35,def:'#c8342c',col:[.5,.3],shop:1,cat:'decor',build:(g,c,o)=>{box(g,.1,1.6,.1,'#8a6a4a',0,.8,-.05);signMesh(g,tinSign(c,o||{}),.78,1.0,0,1.2,.01);box(g,.82,1.04,.02,'#5a3a26',0,1.2,-.005);}},
    signahead:{n:'Quokkas ahead sign',ic:'⚠️',p:30,def:'#f2c230',col:[.3,.3],shop:1,cat:'decor',build:(g,c,o)=>{cyl(g,.035,.035,1.9,'#9aa2a8',0,.95,-.03,8);signMesh(g,aheadSign(c,o||{}),.9,.9,0,1.55,.01,0,true);}}});
  /* Quokka Shed furniture (Paul, 13 Dec 2026: 'ตกแต่งห้องในบ้านได้ ของแต่งซื้อจาก decoshop หรือทำเควสสร้างเฟอนิเจอร์ที่เมืองชื่อ Timber Town'):
     room:1 = indoor pieces for the shed room only (the café front never lists them); tt:1 = made by quests in Timber Town (quest pieces) */
  const lamp=(g,x,y,z,c)=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:COL(c||'#ffe6a0')}));l.position.set(x,y,z);g.add(l);};
  Object.assign(KINDS,{
    rug:{n:'Rag rug',ic:'🟠',p:15,def:'#c8604a',cat:'home',flat:1,room:1,build:(g,c)=>{[[1.1,c],[.85,'#e8c890'],[.6,shade(c,.8)],[.35,'#7fa0c0']].forEach(([r,cc],i)=>{const m=cyl(g,r,r,.02,cc,0,.012+i*.003,0,28);m.castShadow=false;});}},
    potshelf:{n:'Pot shelf',ic:'🪴',p:20,def:'#a87444',col:[1.2,.4],cat:'home',room:1,build:(g,c)=>{[.35,.8].forEach(y=>box(g,1.2,.05,.36,c,0,y,0));[-.56,.56].forEach(x=>box(g,.06,.95,.36,shade(c,.8),x,.47,0));
      [-.35,0,.35].forEach((x,i)=>{cyl(g,.1,.08,.16,'#c8603a',x,.92,0,10);const m=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),mat(['#4f8f40','#6aa84a','#3f7a35'][i]));m.position.set(x,1.06,0);g.add(m);cyl(g,.09,.07,.14,'#d8a070',x,.45,0,10);});}},
    armchair:{n:'Cosy armchair',ic:'🛋️',p:60,def:'#7a9a6a',col:[.95,.9],seats:[[0,.05]],shop:1,cat:'home',room:1,build:(g,c)=>{box(g,.9,.3,.85,c,0,.3,0);box(g,.9,.6,.2,c,0,.7,-.35);[-.4,.4].forEach(x=>box(g,.16,.42,.85,shade(c,.9),x,.5,0));
      box(g,.66,.14,.6,shade(c,1.1),0,.5,.06);[[-.38,-.36],[.38,-.36],[-.38,.36],[.38,.36]].forEach(([x,z])=>cyl(g,.035,.03,.15,'#6a4a2e',x,.07,z,6));box(g,.3,.24,.08,'#f2e6c8',.15,.72,-.22);}},
    bookcase:{n:'Bookcase',ic:'📚',p:70,def:'#8a5a36',col:[1.2,.4],shop:1,cat:'home',room:1,build:(g,c)=>{box(g,1.2,1.9,.06,shade(c,.8),0,.95,-.17);[-.57,.57].forEach(x=>box(g,.06,1.9,.4,c,x,.95,0));[0,.45,.9,1.35,1.88].forEach(y=>box(g,1.14,.05,.38,c,0,y+.03,0));
      const BC=['#c84a3a','#2f6fb0','#e8b030','#3a8a5a','#8a4a8a','#e8704a','#f2efe6'];[.06,.51,.96,1.41].forEach((y,j)=>{let x=-.5;let i=j*3;while(x<.45){const w=.05+((i*7)%4)*.012,h=.26+((i*5)%5)*.03;box(g,w,h,.26,BC[i%BC.length],x+w/2,y+h/2,.02);x+=w+.008;i++;}});}},
    flamp:{n:'Floor lamp',ic:'💡',p:35,def:'#f2e2b8',shop:1,cat:'home',room:1,build:(g,c)=>{cyl(g,.18,.2,.05,'#3a3e48',0,.025,0,14);cyl(g,.025,.025,1.5,'#3a3e48',0,.78,0,8);const sh=cyl(g,.16,.26,.3,c,0,1.55,0,16);sh.material=sh.material.clone();sh.material.emissive=COL(c).multiplyScalar(.35);lamp(g,0,1.45,0);}},
    pottable:{n:'Potting table',ic:'🧑‍🌾',p:45,def:'#b0804a',col:[1.4,.6],shop:1,cat:'home',room:1,build:(g,c)=>{box(g,1.4,.06,.6,c,0,.85,0);box(g,1.3,.04,.5,shade(c,.85),0,.3,0);[[-.64,-.25],[.64,-.25],[-.64,.25],[.64,.25]].forEach(([x,z])=>box(g,.06,.85,.06,shade(c,.75),x,.42,z));
      box(g,1.4,.3,.04,shade(c,.9),0,1.03,-.28);cyl(g,.12,.09,.16,'#c8603a',-.4,.96,0,10);const m=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),mat('#5f9a45'));m.position.set(-.4,1.1,0);g.add(m);box(g,.4,.06,.3,'#5a3a22',.2,.91,.05);box(g,.04,.03,.22,'#8a8e94',.5,.9,.1);for(let i=0;i<3;i++)cyl(g,.08,.06,.1,'#d8a070',-.2+i*.18,.37,.1,8);}},
    seedrack:{n:'Seed packet rack',ic:'🌻',p:30,def:'#c9a46a',col:[.7,.35],shop:1,cat:'home',room:1,build:(g,c)=>{[-.3,.3].forEach(x=>box(g,.05,1.3,.05,shade(c,.8),x,.65,0));const SC=['#e8504a','#f2c230','#7ac860','#b48ae6','#f08a2a','#e8457a'];
      for(let j=0;j<4;j++){box(g,.62,.03,.12,c,0,.35+j*.27,.05);for(let i=0;i<4;i++){const p=box(g,.12,.17,.015,SC[(i+j)%6],-.21+i*.14,.45+j*.27,.09);p.rotation.x=-.25;}}}},
    plantstand:{n:'Plant stand',ic:'🌿',p:30,def:'#f2efe6',col:[.7,.7],shop:1,cat:'home',room:1,build:(g,c)=>{[[.25,.3],[.55,.15],[.85,0]].forEach(([y,o],i)=>{box(g,.7-i*.12,.04,.25,c,0,y,-o+.15);cyl(g,.09,.07,.14,'#c8603a',0,y+.09,-o+.15,10);
      for(let k=0;k<5;k++){const m=new THREE.Mesh(new THREE.SphereGeometry(.07,7,5),mat(['#4f8f40','#6aa84a','#7fb85a'][k%3]));m.position.set((k-2)*.05,y+.2+(k%2)*.04,-o+.15);g.add(m);}});[-.3,.3].forEach(x=>box(g,.04,.9,.04,shade(c,.85),x,.45,0));}},
    /* made in Timber Town (quest pieces: they come into S.cafeOwn/S.cafeInv from the Timber Town furniture quests) */
    ttbed:{n:'Timber Town bed',ic:'🛏️',p:150,def:'#6a9ac8',col:[1.3,2.1],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{const W='#a8743f';box(g,1.3,.3,2.1,W,0,.3,0);box(g,1.3,1.0,.1,shade(W,.85),0,.5,-1.05);box(g,1.3,.55,.08,shade(W,.85),0,.27,1.05);
      box(g,1.2,.16,1.95,'#f2efe6',0,.52,0);box(g,1.24,.1,1.3,c,0,.62,.3);for(let i=0;i<4;i++)box(g,.3,.01,1.3,shade(c,i%2?1.15:.9),-.45+i*.3,.675,.3);box(g,.8,.14,.35,'#fbf6ea',0,.66,-.75);[-.45,.45].forEach(x=>cyl(g,.05,.05,1.05,shade(W,.75),x*1.4,.52,-1.06,8));}},
    ttrocker:{n:'Rocking chair',ic:'🪑',p:110,def:'#a8743f',col:[.7,.9],seats:[[0,.05]],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{[-.3,.3].forEach(x=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.6,.03,5,16,1.4),mat(shade(c,.8)));r.rotation.y=Math.PI/2;r.rotation.z=Math.PI+.85;r.position.set(x,.62,0);g.add(r);
      box(g,.05,.45,.05,c,x,.3,.25);box(g,.05,1.05,.05,c,x,.6,-.25);box(g,.05,.05,.5,c,x,.65,0);});box(g,.62,.05,.55,c,0,.45,0);for(let i=0;i<5;i++)box(g,.06,.55,.03,c,-.24+i*.12,.82,-.26);box(g,.66,.06,.05,c,0,1.12,-.26);box(g,.5,.08,.45,'#c84a3a',0,.5,0);}},
    ttdresser:{n:'Kitchen dresser',ic:'🍽️',p:140,def:'#7fa0b0',col:[1.4,.5],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{box(g,1.4,.85,.5,c,0,.42,0);box(g,1.48,.05,.55,'#c9a46a',0,.87,.02);box(g,1.3,1.0,.06,shade(c,.9),0,1.4,-.22);[1.2,1.55].forEach(y=>box(g,1.3,.04,.2,c,0,y,-.12));box(g,1.44,.06,.26,c,0,1.92,-.12);
      [-.33,.33].forEach(x=>{box(g,.6,.65,.02,shade(c,1.08),x,.42,.26);cyl(g,.025,.025,.03,'#c9a46a',x+(x<0?.22:-.22),.45,.28,6);});for(let i=0;i<5;i++){const p=cyl(g,.1,.1,.02,i%2?'#f2efe6':'#5a8ac0',-.48+i*.24,1.33,-.12,14);p.rotation.x=Math.PI/2-.2;}for(let i=0;i<4;i++)cyl(g,.05,.04,.1,['#e8504a','#f2c230','#7ac860','#f2efe6'][i],-.45+i*.3,1.62,-.12,8);}},
    tttable:{n:'Farmhouse table',ic:'🪵',p:120,def:'#b07a4a',col:[1.8,.9],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{for(let i=0;i<5;i++)box(g,1.8,.06,.17,shade(c,[1,.92,1.06,.96,1.02][i]),0,.78,-.36+i*.18);[[-.8,-.36],[.8,-.36],[-.8,.36],[.8,.36]].forEach(([x,z])=>box(g,.09,.76,.09,shade(c,.8),x,.38,z));
      box(g,1.5,.06,.06,shade(c,.8),0,.2,0);cyl(g,.09,.07,.18,'#c8603a',0,.9,0,10);const m=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),mat('#e8704a'));m.position.set(0,1.05,0);g.add(m);cyl(g,.12,.12,.04,'#f2efe6',-.5,.83,.1,14);}},
    ttchest:{n:'Blanket chest',ic:'🧺',p:90,def:'#8a5a36',col:[1,.5],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{box(g,1,.45,.5,c,0,.25,0);box(g,1.04,.08,.54,shade(c,1.1),0,.5,0);[-.3,.3].forEach(x=>box(g,.06,.45,.52,'#3a3e44',x,.25,0));box(g,.12,.1,.03,'#c9a46a',0,.4,.26);
      for(let i=0;i<3;i++)box(g,.8,.05,.4,['#c84a3a','#f2c230','#5a8ac0'][i],0,.56+i*.05,0);}}});
  /* Timber Town furniture 2 (Paul, 13 Dec 2026: 'เฟอนิเจอเพิ่มอีก 10 ชิ้นจากเควสใน timbertown'): ten more quest pieces, same rules as the first five */
  const sph=(g,r,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),mat(c));m.position.set(x,y,z);m.castShadow=true;g.add(m);return m;};
  const fir=(g,c,x,y,z,h)=>{for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(h*(.36-i*.08),h*.42,6),mat(c));m.position.set(x,y+h*(.25+i*.22),z);g.add(m);}};
  const ring=(g,R,t,c,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(R,t,6,24),mat(c));m.position.set(x,y,z);m.rotation.y=ry||0;m.castShadow=true;g.add(m);return m;};
  Object.assign(KINDS,{
    ttclock:{n:'Grandfather clock',ic:'🕰️',p:160,def:'#7a4a2a',col:[.6,.4],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{box(g,.6,.35,.42,shade(c,.85),0,.17,0);box(g,.48,1.1,.34,c,0,.9,0);box(g,.6,.55,.42,c,0,1.72,0);
      box(g,.66,.08,.46,shade(c,1.12),0,2.03,0);box(g,.3,.14,.3,shade(c,1.12),0,2.13,0);cyl(g,.19,.19,.02,'#f4ecd8',0,1.74,.22,20).rotation.x=Math.PI/2;
      cyl(g,.2,.2,.02,'#c9a46a',0,1.74,.215,20).rotation.x=Math.PI/2;box(g,.015,.13,.01,'#2a2a2a',0,1.79,.235);box(g,.1,.015,.01,'#2a2a2a',.04,1.74,.235);
      box(g,.3,.8,.01,'#3a2414',0,.92,.175);cyl(g,.008,.008,.55,'#c9a46a',0,1.02,.18,4);cyl(g,.08,.08,.02,'#e0b85a',0,.72,.19,14).rotation.x=Math.PI/2;fir(g,shade(c,1.25),0,2.17,0,.22);}},
    ttsettle:{n:'Fireside settle',ic:'🪑',p:130,def:'#8a5a36',col:[1.6,.6],seats:[[-.4,.05],[.4,.05]],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{box(g,1.6,.08,.55,c,0,.45,0);box(g,1.6,1.25,.08,c,0,.95,-.25);
      [-.8,.8].forEach(x=>{box(g,.08,.95,.55,shade(c,.9),x,.48,0);sph(g,.06,shade(c,1.1),x,.98,.22);});box(g,1.5,.38,.5,shade(c,.8),0,.2,0);for(let i=0;i<3;i++)fir(g,shade(c,1.3),-.45+i*.45,1.1,-.2,.38);
      box(g,1.66,.06,.14,shade(c,1.12),0,1.6,-.25);box(g,1.4,.08,.42,'#5a7a4a',0,.53,.02);[-.4,.4].forEach(x=>box(g,.34,.3,.1,'#c84a3a',x,.72,-.17));}},
    ttcradle:{n:'Rocking cradle',ic:'👶',p:100,def:'#c9a06a',col:[1,.6],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{[-.42,.42].forEach(x=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.5,.035,5,16,1.3),mat(shade(c,.8)));r.rotation.z=Math.PI+.92;r.rotation.y=Math.PI/2;r.position.set(x,.52,0);g.add(r);
      box(g,.06,.62,.48,c,x,.42,0);});box(g,.84,.06,.46,c,0,.24,0);[-.22,.22].forEach(z=>box(g,.84,.3,.04,c,0,.4,z));for(let i=0;i<6;i++)cyl(g,.015,.015,.26,shade(c,.9),-.3+i*.12,.42,.23,5);
      box(g,.76,.12,.4,'#f4efe4',0,.32,0);box(g,.6,.04,.36,'#e8a8b8',.08,.39,0);sph(g,.08,'#fbf6ea',-.28,.4,0);fir(g,shade(c,1.25),-.44,.72,0,.18);fir(g,shade(c,1.25),.44,.72,0,.18);}},
    tthoney:{n:'Honey jar shelf',ic:'🍯',p:70,def:'#a8743f',col:[1.2,.35],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{[-.56,.56].forEach(x=>box(g,.06,1.5,.32,shade(c,.85),x,.75,0));[.1,.55,1,1.45].forEach(y=>box(g,1.18,.05,.32,c,0,y,0));
      box(g,1.18,1.45,.03,shade(c,.75),0,.75,-.15);const J=['#e0a020','#f2c230','#d08a1a','#e8b848'];for(let j=0;j<3;j++)for(let i=0;i<5;i++){const x=-.44+i*.22;cyl(g,.07,.07,.16,J[(i+j)%4],x,.21+j*.45,.03,10);cyl(g,.075,.075,.04,i%2?'#c84a3a':'#f4efe4',x,.31+j*.45,.03,10);}
      for(let i=0;i<3;i++)cyl(g,.03,.03,.2,'#c9a46a',-.3+i*.3,1.58,.03,6);sph(g,.09,'#f2c230',.35,1.56,0);}},
    ttwardrobe:{n:'Carved wardrobe',ic:'🚪',p:170,def:'#7a4a2a',col:[1.2,.6],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{box(g,1.2,1.75,.58,c,0,1,0);box(g,1.3,.1,.64,shade(c,1.12),0,1.92,0);box(g,1.24,.18,.6,shade(c,.8),0,.09,0);
      box(g,1.3,.16,.12,shade(c,1.12),0,2.04,-.24);[-.29,.29].forEach(x=>{box(g,.54,1.4,.02,shade(c,1.08),x,1.06,.3);box(g,.4,.9,.01,shade(c,.92),x,1.16,.315);fir(g,shade(c,1.35),x,.98,.33,.4);cyl(g,.025,.025,.05,'#c9a46a',x+(x<0?.2:-.2),1.05,.33,6);});
      box(g,1.16,.22,.02,shade(c,1.05),0,.32,.3);[-.25,.25].forEach(x=>cyl(g,.02,.02,.04,'#c9a46a',x,.32,.32,6));}},
    ttwheel:{n:'Spinning wheel',ic:'🧶',p:120,def:'#b07a4a',col:[1,.5],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{box(g,.9,.08,.26,c,0,.45,0);[[-.38,-.12],[-.38,.12],[.38,0]].forEach(([x,z])=>{const l=box(g,.05,.5,.05,shade(c,.85),x,.21,z);l.rotation.z=x<0?.15:-.15;});
      [-.07,.07].forEach(z=>box(g,.05,.55,.04,shade(c,.9),-.22,.7,z));ring(g,.32,.025,c,-.22,.92,0,0);for(let i=0;i<8;i++){const sp=box(g,.6,.018,.018,shade(c,.9),-.22,.92,0);sp.rotation.z=i*Math.PI/8;}cyl(g,.05,.05,.12,shade(c,.8),-.22,.92,0,8).rotation.x=Math.PI/2;
      box(g,.05,.45,.05,shade(c,.9),.3,.66,0);cyl(g,.06,.06,.14,'#e8e2d6',.3,.92,0,8).rotation.z=Math.PI/2;sph(g,.1,'#c84a3a',.42,.56,.12);sph(g,.08,'#5a8ac0',.3,.55,.16);box(g,.2,.03,.14,shade(c,.8),-.05,.06,.2);}},
    ttsled:{n:'Wooden sled',ic:'🛷',p:80,def:'#c84a3a',col:[1.3,.55],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{const W='#b07a4a';[-.22,.22].forEach(z=>{box(g,1.1,.035,.05,'#5a5e64',-.05,.04,z);const r=new THREE.Mesh(new THREE.TorusGeometry(.14,.025,5,10,Math.PI),mat('#5a5e64'));r.position.set(.5,.18,z);r.rotation.z=-Math.PI/2;g.add(r);
      [-.4,0,.35].forEach(x=>box(g,.05,.18,.05,W,x,.14,z));});for(let i=0;i<5;i++)box(g,.2,.04,.56,i%2?c:shade(c,1.1),-.42+i*.21,.25,0);box(g,.06,.04,.56,shade(W,.8),.55,.32,0);
      cyl(g,.012,.012,.7,'#c9a46a',.75,.3,0,4).rotation.x=Math.PI/2;box(g,.5,.06,.36,'#2f5a8a',-.15,.3,0);}},
    tthorse:{n:'Rocking horse',ic:'🐴',p:120,def:'#f2efe6',col:[1.2,.45],seats:[[0,0]],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{const W='#a8743f';[-.17,.17].forEach(z=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.75,.035,5,18,1.3),mat(W));r.rotation.z=Math.PI+.92;r.position.set(0,.8,z);g.add(r);});
      [[-.32,-.12],[-.32,.12],[.32,-.12],[.32,.12]].forEach(([x,z])=>{const l=box(g,.07,.42,.07,c,x,.3,z);l.rotation.z=x<0?.25:-.25;});const b=cyl(g,.17,.17,.52,c,0,.6,0,12);b.rotation.z=Math.PI/2;sph(g,.17,c,-.26,.6,0);sph(g,.17,c,.26,.6,0);
      const n=box(g,.16,.42,.2,c,.36,.86,0);n.rotation.z=-.45;box(g,.34,.16,.18,c,.56,1.04,0);sph(g,.035,'#2a2a2a',.6,1.1,.09);sph(g,.035,'#2a2a2a',.6,1.1,-.09);[-.06,.06].forEach(z=>box(g,.05,.1,.03,c,.42,1.16,z));
      for(let i=0;i<5;i++)box(g,.08,.12,.05,'#7a4a2a',.3-i*.07,1.05-i*.05,0);const t=box(g,.08,.32,.06,'#7a4a2a',-.42,.62,0);t.rotation.z=.6;box(g,.3,.05,.3,'#c84a3a',-.02,.78,0);[-.17,.17].forEach(z=>cyl(g,.015,.015,.22,'#c9a46a',0,.68,z,4));}},
    ttdesk:{n:'Writing desk',ic:'✒️',p:140,def:'#8a5a36',col:[1.1,.55],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{box(g,1.1,.06,.55,c,0,.76,0);[[-.5,-.22],[.5,-.22],[-.5,.22],[.5,.22]].forEach(([x,z])=>box(g,.06,.74,.06,shade(c,.85),x,.37,z));
      box(g,1.1,.5,.18,c,0,1.04,-.2);for(let i=0;i<3;i++)for(let j=0;j<2;j++){box(g,.32,.2,.02,shade(c,1.08),-.36+i*.36,.92+j*.24,-.1);cyl(g,.015,.015,.02,'#c9a46a',-.36+i*.36,.92+j*.24,-.09,6);}
      box(g,1.14,.04,.22,shade(c,1.12),0,1.3,-.2);box(g,.98,.12,.04,shade(c,1.08),0,.66,.25);cyl(g,.02,.02,.03,'#c9a46a',0,.66,.27,6);box(g,.32,.01,.24,'#f4ecd8',.12,.795,.08);cyl(g,.035,.04,.06,'#2a3a5a',-.3,.82,.05,8);
      const q=box(g,.012,.3,.012,'#f4efe4',-.3,.97,.05);q.rotation.z=.3;sph(g,.05,'#e8a020',.42,.84,.1);}},
    tthallstand:{n:'Hall tree',ic:'🧥',p:90,def:'#7a4a2a',col:[.9,.4],seats:[[0,.05]],shop:1,tt:1,cat:'home',room:1,build:(g,c)=>{box(g,.9,.4,.38,shade(c,.9),0,.2,0);box(g,.94,.05,.42,c,0,.42,0);[-.42,.42].forEach(x=>box(g,.06,1.55,.06,c,x,1.15,-.16));
      box(g,.9,1.0,.03,shade(c,.85),0,1.3,-.18);box(g,.96,.08,.1,shade(c,1.12),0,1.92,-.16);box(g,.44,.5,.01,'#cfe4ec',0,1.32,-.16);fir(g,shade(c,1.3),0,1.95,-.16,.25);
      [-.3,0,.3].forEach(x=>{const h=cyl(g,.02,.02,.16,'#c9a46a',x,1.68,-.08,6);h.rotation.x=Math.PI/2.6;});const co=box(g,.26,.6,.08,'#2f5a8a',-.3,1.32,-.05);sph(g,.15,'#c84a3a',.3,1.6,-.05);
      box(g,.5,.08,.34,'#5a7a4a',0,.48,0);box(g,.16,.12,.24,'#3a2414',-.25,.06,.12);}}});
  /* stone paths like Timber Town's lanes (Paul, 13 Dec 2026: 'ทางเดินหินสวยดี ทำเป็น item ขายใน deco shop ด้วย'): cobbles drawn into a canvas */
  function cobbleTex(c,w,h){const key='cb'+c+w+h;if(TX[key])return TX[key];const shade=(c,k)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();const S2=48,cv=mk(w*S2,h*S2),x=cv.getContext('2d'),rnd=R(91);x.fillStyle=shade(c,.68);x.fillRect(0,0,cv.width,cv.height);
    const rows=Math.round(h*4);for(let j=0;j<rows;j++){const rh=cv.height/rows;let px=-(j%2)*rh*.6;while(px<cv.width){const sw=rh*(.9+rnd()*.7);x.fillStyle=shade(c,.82+rnd()*.32);
      const x0=px+2,y0=j*rh+2,ww=sw-4,hh=rh-4,r=Math.min(ww,hh)*.28;x.beginPath();x.moveTo(x0+r,y0);x.arcTo(x0+ww,y0,x0+ww,y0+hh,r);x.arcTo(x0+ww,y0+hh,x0,y0+hh,r);x.arcTo(x0,y0+hh,x0,y0,r);x.arcTo(x0,y0,x0+ww,y0,r);x.fill();
      x.fillStyle='rgba(255,255,255,.12)';x.fillRect(x0+r*.6,y0+1,ww-r*1.2,2);px+=sw;}}return TX[key]=ctex(cv);}
  const flatT=(g,w,d,tex,edge)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,.04,d),[mat(edge),mat(edge),new THREE.MeshLambertMaterial({map:tex}),mat(edge),mat(edge),mat(edge)]);m.position.y=.02;m.receiveShadow=true;g.add(m);return m;};
  Object.assign(KINDS,{
    walkstone:{n:'Cobbled stone path',ic:'🪨',p:14,def:'#b8ad9c',cat:'paths',flat:1,shop:1,build:(g,c)=>{flatT(g,1,2,cobbleTex(c,1,2),shade(c,.6));[-.53,.53].forEach(x=>{const k=box(g,.07,.06,2,shade(c,.72),x,.03,0);k.castShadow=false;});}},
    stonesq:{n:'Cobbled square',ic:'🪨',p:24,def:'#c2b6a2',cat:'paths',flat:1,shop:1,build:(g,c)=>{flatT(g,2,2,cobbleTex(c,2,2),shade(c,.6));}},
    flagstone:{n:'Flagstone path',ic:'🪨',p:12,def:'#a8a49a',cat:'paths',flat:1,shop:1,build:(g,c)=>{const rnd=R(17);[[-.22,-.7,.5,.42],[.24,-.62,.4,.5],[-.18,-.08,.46,.48],[.26,.02,.38,.4],[-.2,.56,.5,.44],[.25,.64,.38,.4]].forEach(([x,z,w,d])=>{const f=box(g,w,.05,d,shade(c,.85+rnd()*.25),x,.025,z);f.rotation.y=(rnd()-.5)*.3;f.castShadow=false;});}}});
  /* retro kitchen (Paul, 13 Dec 2026: 'เพิ่มไอเทมในครัว ... เอาแบบทรง SMEG' = rounded 1950s look, pastel enamel, chrome; no brand on them) */
  const rbox=(g,w,h,d,r,c,x,y,z)=>{const S3=new THREE.Shape(),a=w/2,b=h/2;S3.moveTo(-a+r,-b);S3.lineTo(a-r,-b);S3.quadraticCurveTo(a,-b,a,-b+r);S3.lineTo(a,b-r);S3.quadraticCurveTo(a,b,a-r,b);S3.lineTo(-a+r,b);S3.quadraticCurveTo(-a,b,-a,b-r);S3.lineTo(-a,-b+r);S3.quadraticCurveTo(-a,-b,-a+r,-b);
    const gm=new THREE.ExtrudeGeometry(S3,{depth:d-.04,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:2,curveSegments:6});gm.translate(0,0,-(d-.04)/2);const m=new THREE.Mesh(gm,mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
  const CHR='#d8dde2',CHR2='#a8b0b8';
  const handle=(g,x,y,z,len,v)=>{const h=cyl(g,.018,.018,len,CHR,x,y,z,8);if(!v)h.rotation.z=Math.PI/2;[-1,1].forEach(s=>{const p=cyl(g,.012,.012,.05,CHR2,x+(v?0:s*len*.42),y+(v?s*len*.42:0),z-.025,6);p.rotation.x=Math.PI/2;});};
  const knob=(g,x,y,z)=>{const k=cyl(g,.03,.035,.03,CHR,x,y,z,10);k.rotation.x=Math.PI/2;};
  const TOP='#f2efe6';
  Object.assign(KINDS,{
    kfridge:{n:'Retro fridge',ic:'🧊',p:220,def:'#9fd4c4',col:[.7,.7],shop:1,cat:'home',room:1,kitchen:1,build:(g,c)=>{rbox(g,.68,1.55,.66,.16,c,0,.85,0);box(g,.5,.08,.5,'#3a3e44',0,.04,0);
      const l=box(g,.62,.012,.02,shade(c,.85),0,1.2,.33);handle(g,.24,1.4,.36,.26,1);handle(g,.24,.95,.36,.3,1);box(g,.16,.05,.01,CHR,-.12,1.5,.335);}},
    kstove:{n:'Retro electric range',ic:'🍳',p:240,def:'#f2c0c0',col:[.9,.62],shop:1,cat:'home',room:1,kitchen:1,build:(g,c)=>{rbox(g,.9,.82,.6,.06,c,0,.47,0);box(g,.86,.04,.58,'#2a2e34',0,.9,0);
      [[-.22,-.12],[.22,-.12],[-.22,.14],[.22,.14]].forEach(([x,z],i)=>{const p=cyl(g,i%2?.11:.09,i%2?.11:.09,.02,'#45494f',x,.93,z,16);const r=new THREE.Mesh(new THREE.TorusGeometry(i%2?.07:.055,.008,4,16),mat('#c84a3a'));r.rotation.x=Math.PI/2;r.position.set(x,.945,z);g.add(r);});
      box(g,.9,.18,.05,c,0,1.0,-.28);for(let i=0;i<5;i++)knob(g,-.32+i*.16,.8,.31);box(g,.7,.38,.02,'#2a2e34',0,.47,.3);box(g,.52,.2,.01,'#4a4e54',0,.5,.31);handle(g,0,.7,.34,.56,0);[-.36,.36].forEach(x=>cyl(g,.03,.03,.08,CHR,x,.04,.22,8));}},
    kdish:{n:'Retro dishwasher',ic:'🍽️',p:180,def:'#f4e3a0',col:[.62,.6],shop:1,cat:'home',room:1,kitchen:1,build:(g,c)=>{rbox(g,.6,.82,.58,.05,c,0,.45,0);box(g,.64,.04,.62,TOP,0,.88,0);
      box(g,.56,.1,.02,CHR,0,.78,.3);for(let i=0;i<3;i++)knob(g,-.15+i*.15,.78,.32);handle(g,0,.65,.33,.4,0);box(g,.56,.06,.02,'#3a3e44',0,.08,.29);}},
    ksink:{n:'Retro sink cabinet',ic:'🚰',p:160,def:'#bcd4ec',col:[1,.6],shop:1,cat:'home',room:1,kitchen:1,build:(g,c)=>{rbox(g,1,.82,.58,.05,c,0,.45,0);box(g,1.04,.05,.62,TOP,0,.88,0);
      box(g,.5,.12,.38,CHR2,-.12,.85,.02);box(g,.44,.02,.32,'#c8d0d8',-.12,.91,.02);const t=cyl(g,.02,.02,.24,CHR,-.12,1.02,-.2,8);const sp=cyl(g,.018,.018,.18,CHR,-.12,1.13,-.12,8);sp.rotation.x=Math.PI/2;[-.22,-.02].forEach(x=>knob(g,x,.93,-.22));
      box(g,.28,.04,.34,'#e8e2d6',.3,.92,.02);[-.25,.25].forEach(x=>{box(g,.44,.62,.015,shade(c,1.06),x,.42,.3);handle(g,x+(x<0?.15:-.15),.6,.32,.16,1);});}},
    kcoffee:{n:'Coffee counter',ic:'☕',p:200,def:'#e8b8a8',col:[.9,.55],shop:1,cat:'home',room:1,kitchen:1,build:(g,c)=>{rbox(g,.9,.82,.54,.05,c,0,.45,0);box(g,.94,.05,.58,'#7a5a3e',0,.88,0);
      rbox(g,.42,.38,.32,.08,shade(c,1.08),-.12,1.1,-.04);box(g,.38,.05,.3,CHR,-.12,1.31,-.04);[-.22,-.02].forEach(x=>{cyl(g,.03,.03,.08,CHR,x,1.0,.12,8);const h=cyl(g,.012,.012,.12,'#2a2a2a',x,.97,.18,6);h.rotation.x=Math.PI/2;});
      knob(g,-.12,1.18,.13);box(g,.3,.015,.12,CHR2,-.12,.92,.13);[-.2,-.04].forEach(x=>cyl(g,.035,.03,.06,'#fbf6ea',x,.94,.14,10));
      rbox(g,.16,.26,.16,.06,shade(c,1.08),.28,1.05,-.04);cyl(g,.07,.06,.12,'#f2efe6',.28,1.24,-.04,10);[-.25,.25].forEach(x=>box(g,.42,.62,.015,shade(c,1.06),x,.42,.28));}},
    kbar:{n:'Breakfast bar & stools',ic:'🍸',p:190,def:'#c84a3a',col:[1.6,.55],seats:[[-.45,.6],[.45,.6]],shop:1,cat:'home',room:1,kitchen:1,build:(g,c)=>{rbox(g,1.6,.95,.42,.05,'#f2efe6',0,.5,0);box(g,1.7,.05,.58,'#7a5a3e',0,1.0,.06);
      for(let i=0;i<4;i++)box(g,.04,.9,.01,c,-.6+i*.4,.5,.215);box(g,1.6,.04,.02,CHR,0,.12,.25);[-.45,.45].forEach(x=>{cyl(g,.035,.04,.75,CHR,x,.38,.6,10);cyl(g,.18,.2,.03,CHR,x,.02,.6,14);const r=new THREE.Mesh(new THREE.TorusGeometry(.13,.012,4,14),mat(CHR));r.rotation.x=Math.PI/2;r.position.set(x,.3,.6);g.add(r);
        const st=cyl(g,.2,.19,.09,c,x,.8,.6,16);cyl(g,.21,.21,.02,CHR,x,.75,.6,16);});}},
    kdine:{n:'Retro dining set',ic:'🍽️',p:210,def:'#9fd4c4',col:[1.7,1.3],seats:[[-.62,0],[.62,0]],shop:1,cat:'home',room:1,kitchen:1,build:(g,c)=>{cyl(g,.5,.5,.04,'#f2efe6',0,.76,0,24);cyl(g,.51,.51,.03,CHR,0,.735,0,24);cyl(g,.05,.05,.72,CHR,0,.38,0,10);cyl(g,.3,.32,.03,CHR,0,.02,0,18);
      [-1,1].forEach(s=>{const x=s*.62;cyl(g,.21,.21,.08,c,x,.48,0,16);[[-.14,-.14],[.14,-.14],[-.14,.14],[.14,.14]].forEach(([a,b])=>cyl(g,.015,.015,.44,CHR,x+a,.22,b,6));rbox(g,.06,.34,.38,.03,CHR,x+s*.2,.78,0);rbox(g,.07,.24,.34,.05,c,x+s*.19,.8,0);});
      cyl(g,.09,.07,.08,'#e8504a',0,.82,0,10);cyl(g,.06,.06,.02,'#fbf6ea',-.22,.79,.14,12);}}});
  /* walkways (Paul, 13 Dec 2026: 'พื้นให้มี item เป็นทางเดินคือ แผ่นไม้ อิฐ'): flat 2 x 1 m pieces that tile on the 0.5 grid, walk-through */
  Object.assign(KINDS,{
    walkplank:{n:'Timber boardwalk',ic:'🪵',p:10,def:'#b07a4a',cat:'paths',flat:1,build:(g,c)=>{[-.36,.36].forEach(x=>box(g,.08,.03,2,shade(c,.6),x,.015,0));
      for(let i=0;i<10;i++){const b=box(g,1,.05,.18,shade(c,[1,.9,1.08,.95,.86][(i*7)%5]),0,.055,-.9+i*.2);b.rotation.z=((i*13)%5-2)*.004;b.castShadow=false;}}},
    walkbrick:{n:'Brick path',ic:'🧱',p:12,def:'#c47a5e',cat:'paths',flat:1,build:(g,c)=>{const base=box(g,1,.02,2,'#d8c8b0',0,.012,0);base.castShadow=false;
      for(let j=0;j<10;j++){const z=-.9+j*.2,off=(j%2)*.19;for(let i=-1;i<3;i++){let lo=-.38+i*.38-off+.19,hi=lo+.38;lo=Math.max(lo,-.38);hi=Math.min(hi,.38);if(hi-lo<.06)continue;
        const b=box(g,hi-lo-.025,.045,.175,shade(c,[1,.9,1.08,.94,.86][(i*3+j*7+9)%5]),(lo+hi)/2,.04,z);b.castShadow=false;}
        [-.45,.45].forEach(x=>{const e=box(g,.1,.06,.18,shade(c,.78),x,.045,z);e.castShadow=false;});}}}});
  /* floor tiles (Paul, 13 Dec 2026: Spanish floor and wall tiles + island-café floors from his photo boards): flat 2 x 2 m slabs, 8 x 8
     tiles each, pixel-drawn on a 256 px canvas (32 px a tile), walk-through and placed under seats and tables like the walkways.
     The painted colour is each design's main colour. */
  const TILE={},TN=8,TP=32;
  const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647);
  function tileCanvas(kind,c,w,h){const key=kind+c+(w||'');if(TILE[key])return TILE[key];const W=w||TN,H=h||TN,cv=mk(W*TP,H*TP),x=cv.getContext('2d'),rnd=R(7+kind.length*31);
    const sq=(i,j,col)=>{x.fillStyle=col;x.fillRect(i*TP,j*TP,TP,TP);};
    const grout=(col,wd)=>{x.fillStyle=col;for(let i=0;i<=W;i++)x.fillRect(i*TP-(wd>>1),0,wd,H*TP);for(let j=0;j<=H;j++)x.fillRect(0,j*TP-(wd>>1),W*TP,wd);};
    const speck=(n,cols)=>{for(let k=0;k<n;k++){x.fillStyle=cols[Math.floor(rnd()*cols.length)];x.fillRect(Math.floor(rnd()*W*TP),Math.floor(rnd()*H*TP),1+Math.floor(rnd()*2),1+Math.floor(rnd()*2));}};
    const circ=(cx,cy,r,col)=>{x.fillStyle=col;x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fill();};
    const talav=(i,j,cols,bg)=>{const ox=i*TP,oy=j*TP,m=TP/2;x.fillStyle=bg;x.fillRect(ox,oy,TP,TP);
      [[0,0],[TP,0],[0,TP],[TP,TP]].forEach(([a,b])=>circ(ox+a,oy+b,9,cols[1]));[[0,0],[TP,0],[0,TP],[TP,TP]].forEach(([a,b])=>circ(ox+a,oy+b,5,bg));
      for(let k=0;k<4;k++){const an=k*Math.PI/2+Math.PI/4;circ(ox+m+Math.cos(an)*7,oy+m+Math.sin(an)*7,4.5,cols[0]);}
      for(let k=0;k<4;k++){const an=k*Math.PI/2;circ(ox+m+Math.cos(an)*8,oy+m+Math.sin(an)*8,2.5,cols[2]);}
      circ(ox+m,oy+m,4,cols[3]);circ(ox+m,oy+m,1.8,bg);
      x.fillStyle=cols[0];[[m,2],[m,TP-3],[2,m],[TP-3,m]].forEach(([a,b])=>x.fillRect(ox+a-1,oy+b-1,2,2));};
    if(kind==='terra'){for(let i=0;i<W;i++)for(let j=0;j<H;j++)sq(i,j,shade(c,.82+rnd()*.3));speck(W*H*6,[shade(c,.7),shade(c,1.15)]);grout('#e2cdb0',2);}
    else if(kind==='check'){const lt='#f2ede2';for(let i=0;i<W;i++)for(let j=0;j<H;j++)sq(i,j,(i+j)%2?shade(c,.9+rnd()*.2):shade(lt,.94+rnd()*.08));speck(W*H*3,['rgba(120,110,100,.35)']);grout('#cfc8bb',1);}
    else if(kind==='talav'){const bg='#f4efe2';for(let i=0;i<W;i++)for(let j=0;j<H;j++)talav(i,j,[c,shade(c,.8),'#e0a52a',shade(c,.65)],bg);grout('#d9d1c2',1);}
    else if(kind==='talcol'){const sets=[[c,'#e8a12a','#2f8a5a','#c8462a'],['#e8a12a',c,'#c8462a','#2f8a5a'],['#2f8a5a','#e8a12a',c,'#c8462a'],['#c8462a',c,'#e8a12a',shade(c,.7)]];
      for(let i=0;i<W;i++)for(let j=0;j<H;j++)talav(i,j,sets[(i*3+j*5+((i*j)%3))%4],(i+j)%3?'#f6efdc':'#f9e7b8');grout('#d8cdb8',1);}
    else if(kind==='terrazzo'){x.fillStyle=shade(c,1);x.fillRect(0,0,W*TP,H*TP);speck(W*H*55,['#b9b2a6','#8e877c','#d8a890','#6f8f9a','#ffffff','#c9c0b0','#a2b48c']);x.fillStyle='rgba(150,140,125,.5)';for(let k=1;k<4;k++){x.fillRect(k*W*TP/4,0,1,H*TP);x.fillRect(0,k*H*TP/4,W*TP,1);}}
    else if(kind==='mint'){const wt='#f4f2ea';for(let i=0;i<W;i++)for(let j=0;j<H;j++){const ox=i*TP,oy=j*TP;x.fillStyle=wt;x.fillRect(ox,oy,TP,TP);x.fillStyle=shade(c,.92+rnd()*.14);x.beginPath();
        const r=(i+j)%2;if(((i>>1)+(j>>1))%2){x.moveTo(ox,oy);x.lineTo(ox+TP,oy+TP);x.lineTo(r?ox+TP:ox,r?oy:oy+TP);}else{x.moveTo(ox+TP,oy);x.lineTo(ox,oy+TP);x.lineTo(r?ox:ox+TP,r?oy:oy+TP);}x.fill();}grout('#dcd8cc',1);}
    else if(kind==='oak'){const bw=TP*W/3;for(let b=0;b<3;b++){let y=-Math.floor(rnd()*TP*2);while(y<H*TP){const L=TP*(2+Math.floor(rnd()*3));x.fillStyle=shade(c,.86+rnd()*.24);x.fillRect(b*bw,y,bw,L);
          x.fillStyle='rgba(60,35,15,.18)';for(let g=0;g<5;g++)x.fillRect(b*bw+4+Math.floor(rnd()*(bw-8)),y+2,1,L-4);x.fillStyle='rgba(40,22,10,.45)';x.fillRect(b*bw,y+L-1,bw,1);y+=L;}
        x.fillStyle='rgba(40,22,10,.5)';x.fillRect(b*bw,0,1,H*TP);}}
    else if(kind==='palm'){const bg='#f1efe6';for(let i=0;i<W;i++)for(let j=0;j<H;j++){const ox=i*TP,oy=j*TP;x.fillStyle=bg;x.fillRect(ox,oy,TP,TP);x.save();x.translate(ox+TP/2,oy+TP/2);x.rotate(((i+j)%4)*Math.PI/2);
        x.strokeStyle=c;x.lineWidth=1.6;x.beginPath();x.moveTo(-13,13);x.quadraticCurveTo(-2,2,12,-12);x.stroke();for(let k=1;k<6;k++){const t=k/6,px=-13+25*t,py=13-25*t;x.beginPath();x.moveTo(px,py);x.lineTo(px+5,py+3);x.moveTo(px,py);x.lineTo(px-3,py-5);x.stroke();}x.restore();}grout('#d6d2c6',1);}
    return TILE[key]=cv;}
  const tileTex=(kind,c,w,h)=>{const key='tt'+kind+c+(w||'');if(TX[key])return TX[key];return TX[key]=ctex(tileCanvas(kind,c,w,h));};
  function floorTiles(g,kind,c,edge){const top=new THREE.MeshLambertMaterial({map:tileTex(kind,c)}),side=mat(edge||shade(c,.7));
    const m=new THREE.Mesh(new THREE.BoxGeometry(2,.035,2),[side,side,top,side,side,side]);m.position.y=.018;m.receiveShadow=true;g.add(m);return m;}
  Object.assign(KINDS,{
    tterra:{n:'Terracotta tiles',ic:'🟧',p:14,def:'#c0643e',cat:'paths',flat:1,shop:1,set:'spanish',build:(g,c)=>floorTiles(g,'terra',c,'#d8c4a8')},
    tcheck:{n:'Checkerboard tiles',ic:'🏁',p:14,def:'#24282e',cat:'paths',flat:1,shop:1,set:'spanish',build:(g,c)=>floorTiles(g,'check',c,'#cfc8bb')},
    ttalav:{n:'Blue Talavera tiles',ic:'🔷',p:18,def:'#2a4f9a',cat:'paths',flat:1,shop:1,set:'spanish',build:(g,c)=>floorTiles(g,'talav',c,'#d9d1c2')},
    ttalcol:{n:'Painted Talavera tiles',ic:'🌼',p:18,def:'#2a5aa8',cat:'paths',flat:1,shop:1,set:'spanish',build:(g,c)=>floorTiles(g,'talcol',c,'#d8cdb8')},
    tterrazzo:{n:'Terrazzo floor',ic:'⬜',p:16,def:'#ebe4d6',cat:'paths',flat:1,shop:1,set:'island',build:(g,c)=>floorTiles(g,'terrazzo',c,'#cfc6b6')},
    tmint:{n:'Mint geometric tiles',ic:'🟩',p:16,def:'#4fa48a',cat:'paths',flat:1,shop:1,set:'island',build:(g,c)=>floorTiles(g,'mint',c,'#dcd8cc')},
    toak:{n:'Oak floorboards',ic:'🟫',p:14,def:'#b07c4c',cat:'paths',flat:1,shop:1,set:'island',build:(g,c)=>floorTiles(g,'oak',c,'#7a5232')},
    tpalm:{n:'Palm-leaf cement tiles',ic:'🌴',p:16,def:'#6f9a78',cat:'paths',flat:1,shop:1,set:'island',build:(g,c)=>floorTiles(g,'palm',c,'#d6d2c6')},
    twall:{n:'Talavera tile wall',ic:'🧱',p:45,def:'#2a4f9a',col:[2,.3],cat:'decor',shop:1,set:'spanish',build:(g,c)=>{const tex=ctex(tileCanvas('talav',c,8,4)),face=new THREE.MeshLambertMaterial({map:tex}),pl=mat('#efe6d4');
      const w=new THREE.Mesh(new THREE.BoxGeometry(2,1,.24),[pl,pl,pl,pl,face,face]);w.position.y=.5;w.castShadow=w.receiveShadow=true;g.add(w);box(g,2.12,.08,.34,'#b5603c',0,1.04,0);box(g,2.08,.06,.3,'#9a5032',0,.03,0);}}});
  /* Camping gear (Paul, 15 Dec 2026: the Serpentine camp is dressed with pieces the shop sells: 'ถ้าอันไหนไม่มีใน shop ให้สร้างใหม่แล้วขายด้วยเลย').
     Same designs as the Camp Kit Engine's; the picnic table and the ice box were already here. */
  Object.assign(KINDS,{
    campfire:{n:'Stone-ring campfire',ic:'🔥',p:45,def:'#9a938a',col:[1.5,1.5],cat:'lights',shop:1,camp:1,build:(g,c)=>{
      for(let i=0;i<10;i++){const a=i/10*Math.PI*2,m=new THREE.Mesh(new THREE.DodecahedronGeometry(.24,0),mat(i%2?c:shade(c,.84)));m.position.set(Math.cos(a)*.78,.1,Math.sin(a)*.78);m.scale.set(1.1,.6,.9);m.rotation.y=a*3;m.castShadow=m.receiveShadow=true;g.add(m);}
      for(let i=0;i<4;i++){const l=cyl(g,.09,.11,1.1,i%2?'#6b4a2c':'#5a3c22',0,.22,0,7);l.rotation.set(0,i*Math.PI/2+.3,1.05);}
      const em=new THREE.Mesh(new THREE.CircleGeometry(.5,16),new THREE.MeshBasicMaterial({color:COL('#ff5a1e')}));em.rotation.x=-Math.PI/2;em.position.y=.13;g.add(em);
      [[.3,.95,'#ff8a30',0],[.2,.7,'#ffc14a',.5],[.11,.45,'#fff2b0',1]].forEach(([r,h,fc,ry])=>{const f=new THREE.Mesh(new THREE.ConeGeometry(r,h,6),new THREE.MeshBasicMaterial({color:COL(fc)}));f.position.y=.2+h/2;f.rotation.y=ry;g.add(f);});}},
    campchair:{n:'Folding camp chair',ic:'🏕️',p:25,def:'#3d7fae',seats:[[0,0]],cat:'seats',shop:1,camp:1,build:(g,c)=>{const F='#3b3f48';
      [[.25,.25],[-.25,.25],[.25,-.25],[-.25,-.25]].forEach(([a,b])=>{const l=cyl(g,.02,.02,.62,F,a,.3,b,5);l.rotation.x=b>0?.25:-.25;});
      box(g,.56,.04,.5,c,0,.48,0);const bk=box(g,.56,.5,.04,c,0,.76,-.27);bk.rotation.x=-.18;[.29,-.29].forEach(a=>box(g,.05,.04,.46,F,a,.66,0));cyl(g,.05,.05,.1,shade(c,.8),.29,.7,.2,8);}},
    bbqshelter:{n:'Barbecue shelter',ic:'🍖',p:160,def:'#6f8a8a',col:[1.5,.8],cat:'shade',shop:1,camp:1,build:(g,c)=>{const W='#7a5232';
      [[1.2,.9],[-1.2,.9],[1.2,-.9],[-1.2,-.9]].forEach(([x,z])=>box(g,.12,2.3,.12,W,x,1.15,z));[.9,-.9].forEach(z=>box(g,2.6,.1,.1,W,0,2.26,z));
      [1,-1].forEach(s=>{const r=box(g,3,.08,1.3,c,0,2.55,s*.55);r.rotation.x=s*.42;});box(g,3.04,.1,.1,shade(c,.8),0,2.82,0);
      box(g,1.4,.8,.7,'#b7b0a4',0,.4,0);box(g,1.44,.06,.74,'#8f887c',0,.82,0);box(g,1,.05,.5,'#b8bcc4',0,.87,0);box(g,.3,.04,.3,'#3a3a40',-.2,.9,0);
      [-.52,.52].forEach(x=>cyl(g,.03,.03,.1,'#3a3a40',x,.9,.3,6));}},
    camploo:{n:'Bush toilet cabin',ic:'🚻',p:120,def:'#3d7fae',col:[1.5,1.5],cat:'decor',shop:1,camp:1,build:(g,c)=>{
      box(g,1.4,2.2,1.4,'#e4dccb',0,1.1,0);box(g,1.44,.1,1.44,'#b9ae98',0,.05,0);const r=box(g,1.6,.1,1.7,'#6f8a8a',0,2.3,0);r.rotation.x=.1;
      box(g,.7,1.7,.05,c,0,.9,.71);box(g,.6,.12,.03,'#1d2a3a',0,1.95,.72);box(g,.06,.12,.06,'#d8c27a',.24,.9,.75);box(g,.5,.25,.03,'#2a3340',0,1.6,-.71);cyl(g,.05,.05,.5,'#8a8d92',.45,2.55,-.45,8);}}});
  const CATS={seats:['sofa','stool','chairp','chairm','pouf','bean','icebox','hammock'],tables:['ctable','bistro','picnic'],shade:['umbw','umbn','pergola'],lights:['lights','lantern'],decor:['deck','fence','planter','palm','chalk','surf','bikes','flowers']};
  Object.keys(CATS).forEach(c=>CATS[c].forEach(k=>{if(KINDS[k]&&!KINDS[k].cat)KINDS[k].cat=c;}));
  /* Daily gift monthly specials (Paul, 14 Dec 2026: 'login daily reward ... ของพิเศษเมื่อครบเดือน'): day 28 of each gift month, never sold */
  Object.assign(KINDS,{
    betabadge:{n:'Beta Tester badge',ic:'🎖️',p:300,def:'#e0b23a',col:[.8,.8],quest:1,daily:1,cat:'decor',build:(g,c)=>{box(g,.7,.12,.5,'#6b4a2a',0,.06,0);cyl(g,.04,.05,.5,'#8a6238',0,.37,-.05,8);const d=cyl(g,.3,.3,.06,c,0,.78,-.05,24);d.rotation.x=Math.PI/2;const r=cyl(g,.23,.23,.07,'#fff3c4',0,.78,-.05,24);r.rotation.x=Math.PI/2;for(let i=0;i<5;i++){const a=i/5*Math.PI*2;const q=box(g,.07,.2,.05,c,Math.sin(a)*.08,.78+Math.cos(a)*.08,-.01);q.rotation.z=-a;}sph(g,.06,c,0,.78,-.01);}},
    mquokka:{n:'Golden quokka statue',ic:'🏆',p:300,def:'#e0b23a',col:[.8,.8],quest:1,daily:1,cat:'decor',build:(g,c)=>{box(g,.8,.3,.8,'#e8dcc4',0,.15,0);box(g,.86,.06,.86,'#cbbd9f',0,.33,0);box(g,.66,.04,.66,'#cbbd9f',0,.02,0);
      const b=sph(g,.26,c,0,.62,0);b.scale.set(1,1.2,.9);const h=sph(g,.19,c,0,.98,.05);h.scale.set(1.15,1,1);sph(g,.08,c,0,.93,.22);
      [-.15,.15].forEach(x=>{sph(g,.07,c,x,1.16,0);sph(g,.065,c,x*.85,.47,.18).scale.set(1,.6,1.6);sph(g,.045,c,x*.9,.72,.2);});sph(g,.025,'#4a3018',-.07,1.01,.21);sph(g,.025,'#4a3018',.07,1.01,.21);
      const t=cyl(g,.06,.02,.42,c,0,.42,-.3,8);t.rotation.x=1.25;box(g,.4,.08,.02,'#c9a46a',0,.2,.41);}},
    mshell:{n:'Shell fountain',ic:'⛲',p:300,def:'#8fc7d4',col:[1.2,1.2],quest:1,daily:1,cat:'decor',build:(g,c)=>{cyl(g,.62,.66,.32,'#e8dcc4',0,.16,0,20);cyl(g,.54,.54,.04,c,0,.31,0,20);
      cyl(g,.1,.14,.6,'#e8dcc4',0,.6,0,12);cyl(g,.34,.12,.12,'#e8dcc4',0,.92,0,16);cyl(g,.29,.29,.03,c,0,.98,0,16);
      for(let i=0;i<7;i++){const a=-.9+i*.3,r=box(g,.06,.03,.34,'#f2c9b4',Math.sin(a)*.12,1.18,-.05+Math.cos(a)*.12);r.rotation.y=a;r.rotation.x=-.9;}
      const w=new THREE.Mesh(new THREE.CylinderGeometry(.02,.06,.22,8),new THREE.MeshBasicMaterial({color:COL('#d8f2f8'),transparent:true,opacity:.75}));w.position.set(0,1.1,.1);g.add(w);
      [0,1,2,3].forEach(i=>{const a=i*Math.PI/2+.4;sph(g,.06,['#f2c9b4','#e8a07a','#f4ecd8','#c9a0d8'][i],Math.cos(a)*.6,.34,Math.sin(a)*.6);});}},
    mbell:{n:'Ship’s bell post',ic:'🔔',p:300,def:'#d4a23a',col:[.7,.5],quest:1,daily:1,cat:'decor',build:(g,c)=>{box(g,.5,.12,.4,'#6a4a30',0,.06,0);cyl(g,.06,.07,1.6,'#7a5232',-.15,.9,0,8);cyl(g,.04,.04,.6,'#7a5232',.1,1.62,0,6).rotation.z=Math.PI/2;
      const b=cyl(g,.08,.2,.28,c,.3,1.36,0,16);cyl(g,.05,.05,.06,shade(c,.8),.3,1.53,0,8);cyl(g,.21,.21,.03,shade(c,.85),.3,1.22,0,16);sph(g,.04,shade(c,.7),.3,1.17,0);
      cyl(g,.012,.012,.5,'#e8dcc4',.3,.92,0,4);ring(g,.12,.025,'#e8dcc4',-.15,1.1,0,Math.PI/2);ring(g,.12,.025,'#c8344a',-.15,1.1,0,0);}}});
  /* ring: size of the placing ring under a piece (1.1 small, bigger for wide pieces) */const RING={tterra:1.6,tcheck:1.6,ttalav:1.6,ttalcol:1.6,tterrazzo:1.6,tmint:1.6,toak:1.6,tpalm:1.6,twall:1.4,signhang:1.4,signwood:1.4,rug:1.4,ttbed:1.6,tttable:1.4,bookcase:1.3,walkplank:1.4,walkbrick:1.4,deck:2.4,pergola:2.4,lights:2.4,pouf:2.4,hammock:2.4,picnic:1.6,thailant:2.4,flags:2.2,tuktuk:2,stall:1.6,street:1.3};
  Object.keys(KINDS).forEach(k=>{const K=KINDS[k];K.ring=RING[k]||1.1;K.src=K.pack?'pack':K.quest?'quest':K.shop?'coin':K.src||'free';if(K.pack)K.p=0;});
  return KINDS;}
const META={};let BUILT=null;
function create(o){GAMMA=!!(o&&o.gammaOut);const KD=make();/* materials and textures belong to this kit (its gamma) */
  return{kinds:KD,build(k,c,o){const K=KD[k];if(!K)return null;const G=new THREE.Group();G.name='deco-'+k;K.build(G,c||K.def,o||{});return G;}};}
{const KD=make();Object.keys(KD).forEach(k=>{const K=Object.assign({},KD[k]);delete K.build;META[k]=K;});}
const PACKS={thai:{n:'Thai Night Market',ic:'🏮',price:'A$2.99',desc:'Paper lanterns, a night market stall, street-food tables, low cushion tables, a lotus water jar, paper parasols, a tuk-tuk, flag bunting and a bamboo menu board.',items:Object.keys(META).filter(k=>META[k].pack==='thai')}};
g.DECOKIT={create,KINDS:META,PACKS};})(typeof window!=='undefined'?window:this);
