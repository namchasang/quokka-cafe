// Fern Falls on the Stream & Falls Engine: overview render. node tools/__fsview.mjs '<cfg json>' out.png [cam json]
import { chromium } from 'playwright';import fs from 'fs';
const cfg=JSON.parse(process.argv[2]),out=process.argv[3]||'/tmp/fs/v.png',cam=JSON.parse(process.argv[4]||'[0,150,95,0,0,-8]');
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:900}});pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>{if(m.type()==='error')console.log('C',m.text().slice(0,200));});
await pg.setContent('<html><body style="margin:0"><canvas id=c width=1280 height=900></canvas></body></html>');
await pg.addScriptTag({content:fs.readFileSync('.qa-cache/three.min.js','utf8')});
await pg.addScriptTag({content:fs.readFileSync('lib/engines/trees/trees.js','utf8')});
await pg.addScriptTag({content:fs.readFileSync('lib/engines/streams/streams.js','utf8')});
const r=await pg.evaluate(([cfg,cam])=>{const S=.625,W=a=>a/S;
  const paths=(cfg.paths||[]).map(p=>({pts:p.pts.map(([x,z])=>[W(x),W(z)]),w:W(p.w||2)}));
  const pads=(cfg.pads||[]).map(([x,z,r,l,sm,bl])=>[W(x),W(z),W(r),l,sm,bl]);
  const ren=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true});ren.outputEncoding=THREE.sRGBEncoding;
  const sc=new THREE.Scene();sc.background=new THREE.Color(0xbfd8e8);sc.add(new THREE.HemisphereLight(0xffffff,0x8a8a70,.75));const sun=new THREE.DirectionalLight(0xfff2dd,.9);sun.position.set(-40,90,60);sc.add(sun);
  const t0=performance.now();const TE=(cfg.te&&window.TreeEngine)?window.TreeEngine.create({firBare:.42,firThin:.45}):null;
  const E=STREAMS_ENGINE.create({seed:cfg.seed,lite:!!cfg.lite,lush:true,scarp:cfg.scarp,cleft:cfg.cleft,pads,paths,pathLift:cfg.pl||0,padBlend:cfg.pb||5,th:cfg.th||160,treeEngine:TE,noGrow:cfg.ng?((x,z,m)=>cfg.ng.some(([a,b,c,d])=>x>W(a)-m&&x<W(c)+m&&z>W(b)-m&&z<W(d)+m)):null});
  E.root.scale.setScalar(S);sc.add(E.root);const ms=performance.now()-t0;
  (cfg.box||[]).forEach(([x,z,w,d,h,c])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,S*E.gAt(W(x),W(z))+h/2,z);sc.add(m);});
  const ca=new THREE.PerspectiveCamera(cam[6]||38,1280/900,.5,600);ca.position.set(cam[0],cam[1],cam[2]);ca.lookAt(cam[3],cam[4],cam[5]);E.update(.5);ren.render(sc,ca);
  const hit=pads.map(([x,z,r])=>{let m=1e9;E.streams.forEach(Q=>Q.forEach(p=>{m=Math.min(m,Math.hypot(p.x-x,p.z-z)-r-p.w/2);}));return +(m*S).toFixed(1);});
  const pl=E.plunge.map(q=>[+(q.x*S).toFixed(1),+(q.z*S).toFixed(1),+((q.top.y-q.y)*S).toFixed(1),+(q.r*S).toFixed(1)]).sort((a,b)=>b[2]-a[2]).slice(0,6);
  const hs=pads.map(([x,z])=>+(S*E.gAt(x,z)).toFixed(1));
  // path x stream crossings (world)
  const cross=[];paths.forEach((P,pi)=>{let inw=false,st=null;const pts=P.pts;for(let i=0;i<pts.length-1;i++){const n=Math.ceil(Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1])/.4);for(let k=0;k<=n;k++){const x=pts[i][0]+(pts[i+1][0]-pts[i][0])*k/n,z=pts[i][1]+(pts[i+1][1]-pts[i][1])*k/n,w=E.wetAt(x,z).inWater;if(w&&!inw){st=[x,z];inw=true;}if(!w&&inw){cross.push([pi,+(st[0]*S).toFixed(1),+(st[1]*S).toFixed(1),+(x*S).toFixed(1),+(z*S).toFixed(1)]);inw=false;}}}});
  return {ms:ms|0,hit,pl,hs,cross,tris:ren.info.render.triangles,calls:ren.info.render.calls};},[cfg,cam]);
console.log(JSON.stringify(r));await pg.screenshot({path:out});await b.close();
