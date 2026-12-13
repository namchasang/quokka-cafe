// ---------- Station pixel look (Look Lab ?stationpx, Paul 13 Dec 2026: 'อยากให้ design ดูสวยงามสมจริงขึ้น ... ทำแบบอาคาร quokka cafe') ----------
// The train-system-2 station maps keep their layout, but their buildings are made the way Kip's café is (part 017): every surface a
// PXKIT pixel skin at 32 px per metre (stone / brick / weatherboard walls with quoins, cornice and plinth, arched windows with
// shutters and flower boxes, a door with its lamp), a real gable roof of pixel tiles / slate / tin with a ridge cap, a verandah with
// a scalloped striped valance like the café's, a painted sign board, and windows that glow at night through PXB_GLOW.
// The Station Kit's canopy roofs, valances, platform faces and decks get pixel skins too. Built per station from STPX.LOOK.
// STPX.house(o) -> THREE.Group (local, front faces +z). Part 188-rail2 calls it in place of the Building Kit when STPX.on.
var STATIONPX_LIVE=false;/* Look Lab: Paul to approve */
const STPX={on:STATIONPX_LIVE||/[?&#]stationpx\b/.test(location.search+location.hash)};window.__STPX=STPX;
if(STPX.on&&typeof PXK!=='undefined')(()=>{
  const T=(c,rx,ry)=>{const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipMapLinearFilter;if(rx||ry){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);}return t;};
  const LM=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({map:T(c)},o||{}));
  /* the same painter twice; pixels that change when lit become the glow map (like the café) */
  const litMat=(paint,o)=>{const a=paint(false),b=paint(true);let m;try{const e=PXK.glowDiff(a,b);m=new THREE.MeshLambertMaterial(Object.assign({map:T(a),emissive:0xffffff,emissiveIntensity:0,emissiveMap:T(e)},o||{}));}catch(err){m=LM(a,o);}
    try{PXB_GLOW.push(m);}catch(err){}return m;};
  function gableGeo(w,d,rise){const hw=w/2,hd=d/2,pos=[],uv=[],idx=[];const quad=(a,b,c,e)=>{const n=pos.length/3;pos.push(...a,...b,...c,...e);uv.push(0,0,1,0,1,1,0,1);idx.push(n,n+1,n+2,n,n+2,n+3);};
    quad([-hw,0,hd],[hw,0,hd],[hw,rise,0],[-hw,rise,0]);quad([hw,0,-hd],[-hw,0,-hd],[-hw,rise,0],[hw,rise,0]);const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.userData.sl=Math.hypot(hd,rise);return g;}
  function triGeo(d,rise){const s=new THREE.Shape();s.moveTo(-d/2,0);s.lineTo(d/2,0);s.lineTo(0,rise);s.lineTo(-d/2,0);const g=new THREE.ShapeGeometry(s);
    const p=g.attributes.position,uv=[];for(let i=0;i<p.count;i++)uv.push((p.getX(i)+d/2)/d,p.getY(i)/rise);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));return g;}
  /* striped, scalloped valance like the café's */
  function valanceC(w,st){const W=Math.max(16,Math.round(w*32)),H=12,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
    for(let X=0;X<W;X+=8){x.fillStyle=(X/8)%2?st[1]:st[0];x.fillRect(X,0,8,H);}x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,0,W,1);
    x.globalCompositeOperation='destination-out';for(let X=0;X<W;X+=8){x.beginPath();x.arc(X+8,H+2,4.6,0,7);x.fill();}x.globalCompositeOperation='source-over';x.fillStyle='#2a2230';for(let X=0;X<W;X+=8)x.fillRect(X+3,H-4,2,1);return c;}
  /* a pixel sign: text drawn small then shown with nearest filtering */
  function signC(text,bg,fg,w){const W=Math.max(32,Math.round(w*32)),H=20,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
    x.fillStyle='#2a2230';x.fillRect(0,0,W,H);x.fillStyle=bg;x.fillRect(1,1,W-2,H-2);x.fillStyle=PXK.sh(bg,1.2);x.fillRect(1,1,W-2,1);x.fillStyle=PXK.sh(bg,.7);x.fillRect(1,H-2,W-2,1);
    let fs=11;x.font='bold '+fs+'px monospace';while(x.measureText(text).width>W-8&&fs>6){fs--;x.font='bold '+fs+'px monospace';}x.fillStyle='rgba(0,0,0,.35)';x.textAlign='center';x.textBaseline='middle';x.fillText(text,W/2+1,H/2+2);x.fillStyle=fg;x.fillText(text,W/2,H/2+1);return c;}
  let seed=1;
  /* a whole building, front (+z) with door and windows, roof along x */
  STPX.house=function(o){const g=new THREE.Group();const w=o.w||8,d=o.d||5,fl=o.floors||1,H=2.8*fl,sd=(o.seed||(seed+=17));
    const base={base:o.wall,kind:o.kind||'stone',trim:o.trim,shutter:o.shutter,arch:o.arch!==false,rows:fl,quoins:o.kind!=='stone'};
    const front=litMat(lit=>PXK.wall(w,H,Object.assign({},base,{win:o.win==null?Math.max(1,Math.round(w/2.2)-1):o.win,door:o.door!==false,lit,seed:sd,ivy:o.ivy||null})));
    const back=LM(PXK.wall(w,H,Object.assign({},base,{win:Math.max(1,Math.round(w/2.6)),door:false,seed:sd+1,box:false})));
    const side=litMat(lit=>PXK.wall(d,H,Object.assign({},base,{win:Math.max(1,Math.round(d/2.6)),door:false,lit,seed:sd+2})));
    const top=new THREE.MeshLambertMaterial({color:new THREE.Color(o.roof||'#b85434').multiplyScalar(.6)});
    const body=new THREE.Mesh(new THREE.BoxGeometry(w,H,d),[side,side,top,top,front,back]);body.position.y=H/2;body.castShadow=body.receiveShadow=true;g.add(body);
    /* gable roof of pixel tiles with gable ends in the wall skin and a ridge cap */
    const rise=o.rise||Math.min(1.6,d*.32),RW=w+.5,RD=d+.6,rg=gableGeo(RW,RD,rise);
    const rm=LM(PXK.roof(RW,rg.userData.sl,{base:o.roof||'#b85434',kind:o.rk||'tile',seed:sd+3}),{side:THREE.DoubleSide});const roof=new THREE.Mesh(rg,rm);roof.position.y=H;roof.castShadow=true;g.add(roof);
    const ge=LM(PXK.wall(d,rise,{base:o.wall,kind:o.kind||'stone',win:0,door:false,cornice:false,plinth:false,quoins:false,seed:sd+4}),{side:THREE.DoubleSide});
    [-1,1].forEach(e=>{const t=new THREE.Mesh(triGeo(d,rise),ge);t.position.set(e*w/2,H,0);t.rotation.y=e*Math.PI/2;g.add(t);});
    const rc=new THREE.Mesh(new THREE.BoxGeometry(RW+.1,.14,.22),new THREE.MeshLambertMaterial({color:new THREE.Color(o.roof||'#b85434').multiplyScalar(.62)}));rc.position.y=H+rise+.03;g.add(rc);
    if(o.chimney){const ch=new THREE.Mesh(new THREE.BoxGeometry(.6,1.3,.6),LM(PXK.wall(.6,1.3,{base:o.chimC||'#b8543a',kind:'brick',win:0,door:false,cornice:false,quoins:false,plinth:false,seed:sd+5})));ch.position.set(w*.28,H+rise*.6+.4,-d*.12);ch.castShadow=true;g.add(ch);}
    /* sign board over the door */
    if(o.sign){const sw=Math.min(w-.6,Math.max(3,o.sign.length*.32));const sm=new THREE.Mesh(new THREE.BoxGeometry(sw,.62,.08),[top,top,top,top,LM(signC(o.sign,o.signBg||'#24406a',o.signFg||'#f4e6c0',sw)),top]);
      sm.position.set(0,H-(fl>1?.5:.45),d/2+.06);g.add(sm);}
    /* verandah: posts, a pixel tin skillion, the striped scalloped valance */
    if(o.verandah){const vd=o.vd||1.6,vh=Math.min(2.6,H-.15),post=new THREE.MeshLambertMaterial({color:o.post||'#f2ead6'});
      for(let x=-w/2+.3;x<=w/2-.29;x+=Math.max(1.6,(w-.6)/Math.max(1,Math.round((w-.6)/2.2)))){const p=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,vh,8),post);p.position.set(x,vh/2,d/2+vd-.15);p.castShadow=true;g.add(p);}
      const vr=new THREE.Mesh(new THREE.BoxGeometry(w+.2,.06,vd+.2),[top,top,LM(PXK.roof(w+.2,vd+.2,{base:o.vroof||'#a8b0b4',kind:'tin',seed:sd+6,across:true})),top,top,top]);
      vr.position.set(0,vh+.12,d/2+vd/2);vr.rotation.x=.12;vr.castShadow=true;g.add(vr);
      const vl=new THREE.Mesh(new THREE.PlaneGeometry(w+.2,.4),new THREE.MeshLambertMaterial({map:T(valanceC(w+.2,o.st||['#2f8a8a','#f2ead6'])),transparent:true,alphaTest:.5,side:THREE.DoubleSide}));
      vl.position.set(0,vh-.12,d/2+vd+.02);g.add(vl);g.userData.verandah=vd;}
    g.traverse(m=>{if(m.isMesh){m.__pxSkip=1;m.receiveShadow=true;}});g.userData.size=[w,d];return g;};
  /* pixel skins for the Station Kit pieces (roles set by the engine) */
  STPX.skin=function(root,look){const cache={};root.traverse(m=>{if(!m.isMesh||!m.userData.role)return;const [w,h]=m.userData.size||[2,1],r=m.userData.role;let c=null;
      if(r==='roof')c=PXK.roof(Math.min(w,24),Math.max(.5,h),{base:look.roofPx||'#3f6f5a',kind:look.rk||'tin',seed:31,across:true});
      else if(r==='face')c=PXK.wall(Math.min(w,24),Math.max(.4,h),{base:look.facePx||'#b8543a',kind:'brick',win:0,door:false,cornice:false,quoins:false,plinth:false,seed:41});
      else if(r==='valance')c=valanceC(Math.min(w,24),look.st||['#2f8a8a','#f2ead6']);
      else if(r==='deck'){const W=96,c2=document.createElement('canvas');c2.width=W;c2.height=W;const x=c2.getContext('2d');PXK.seed(51);PXK.blocks(x,W,W,look.deck||'#cfc8b8',{rowH:12,minW:16,varW:10,mortar:.8});c=c2;}
      if(!c)return;const mats=Array.isArray(m.material)?m.material:[m.material];mats.forEach(mt=>{if(!mt)return;const t=T(c);if(r==='deck'){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(w/3,h/3);}
        else if(w>24){t.wrapS=THREE.RepeatWrapping;t.repeat.set(w/24,1);}mt.map=t;if(mt.color)mt.color.set(0xffffff);mt.needsUpdate=true;});});};
  /* each station's design */
  STPX.LOOK={
    fre:{house:{w:9,d:5.5,wall:'#e8d6aa',kind:'stone',roof:'#b85434',rk:'tile',shutter:'#3d7a78',st:['#2f8a8a','#f2ead6'],sign:'FREMANTLE STATION',verandah:true,chimney:true,ivy:[.08,.22]},
         side:{w:5,d:4.4,wall:'#f0e2c0',kind:'plaster',roof:'#3f6f5a',rk:'tin',shutter:'#b85434',st:['#b85434','#f2ead6'],sign:'PLATFORM CAFE',signBg:'#3d7a78',verandah:true},
         back:i=>({w:7,d:5,floors:2,wall:['#e8d6aa','#e4c890','#f0e6d0'][i%3],kind:i%2?'plaster':'stone',roof:['#b85434','#5a6470'][i%2],rk:i%2?'slate':'tile',shutter:['#3d7a78','#7a4a3a','#4a6a8a'][i%3],verandah:i%2===0,st:['#3d7a78','#f2ead6'],door:true}),
         roofPx:'#3f6f5a',rk:'tin',facePx:'#c8b890',st:['#2f8a8a','#f2ead6'],deck:'#d8cfbe'},
    cbd:{house:{w:10,d:6,floors:2,wall:'#b8543a',kind:'brick',trim:'#f2e6cc',roof:'#5a6470',rk:'slate',shutter:'#24406a',st:['#24406a','#f2e6cc'],sign:'PERTH STATION',verandah:true,chimney:true},
         side:{w:5,d:4.4,wall:'#e8e0d0',kind:'plaster',roof:'#5a6470',rk:'slate',shutter:'#24406a',st:['#24406a','#f2e6cc'],sign:'NEWS & COFFEE',verandah:true},
         back:null,roofPx:'#8a949c',rk:'tin',facePx:'#a8a29a',st:['#24406a','#f2e6cc'],deck:'#d4d0c8'},
    vp:{house:{w:8,d:5,wall:'#e8dcc0',kind:'board',roof:'#a8b0b4',rk:'tin',shutter:'#5a7a4a',st:['#5a7a4a','#f2ead6'],sign:'VICTORIA PARK',verandah:true},
        side:{w:5,d:4.4,wall:'#e6b98a',kind:'brick',roof:'#7a4a3a',rk:'tile',shutter:'#3d7a78',st:['#b85434','#f2ead6'],sign:'CORNER DELI',verandah:true},
        back:i=>({w:5,d:5,wall:['#e8d8c0','#c96b4c','#f0e6d0'][i%3],kind:['board','brick','board'][i%3],roof:['#a8b0b4','#7a4a3a','#b85434'][i%3],rk:['tin','tile','tile'][i%3],shutter:['#5a7a4a','#3d7a78','#7a4a3a'][i%3],verandah:true,st:[['#5a7a4a','#f2ead6'],['#b85434','#f2ead6'],['#3d7a78','#f2ead6']][i%3]}),
        roofPx:'#a8b0b4',rk:'tin',facePx:'#b8543a',st:['#5a7a4a','#f2ead6'],deck:'#d6cdbc'},
    air:{roofPx:'#8a949c',facePx:'#a8a29a',deck:'#d8d8d4'},
    brk:{house:{w:8,d:5,wall:'#e9c99a',kind:'plaster',roof:'#b8bcc0',rk:'tin',shutter:'#8a2a1e',st:['#c8402e','#f2ead6'],sign:'BRICK TOWN',signBg:'#8a2a1e',verandah:true,chimney:true,chimC:'#a8442a'},
         side:{w:5,d:4.4,wall:'#d98f6a',kind:'brick',roof:'#b8bcc0',rk:'tin',shutter:'#3e7d5c',st:['#3e7d5c','#f2ead6'],sign:'RAILWAY STORE',signBg:'#3e7d5c',verandah:true},
         back:i=>({w:5,d:4.5,wall:['#e9c99a','#d98f6a'][i%2],kind:'board',roof:'#b8bcc0',rk:'tin',shutter:'#8a2a1e',verandah:true,st:['#c8402e','#f2ead6']}),
         roofPx:'#b8bcc0',rk:'tin',facePx:'#a8442a',st:['#c8402e','#f2ead6'],deck:'#dcc4a4'}};
})();
