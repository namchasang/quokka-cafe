// Fern Falls ravine (?ferngorge) without the game. node tools/__fgview.mjs out-prefix '[[name,camx,y,z,tx,ty,tz,fov],...]'  — config is read from the part (FG / FGO blocks)
import { chromium } from 'playwright';import fs from 'fs';
const part=fs.readFileSync('game-src/188-fernfalls-look-lab.js','utf8'),cut=(a,b)=>part.slice(part.indexOf(a),part.indexOf(b));
const cams=JSON.parse(process.argv[3]);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1280,height:800}});pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>{if(m.type()==='error')console.log('C',m.text().slice(0,300));});
await pg.setContent('<html><body style="margin:0"><canvas id=c width=1280 height=800></canvas></body></html>');
for(const f of ['.qa-cache/three.min.js','lib/engines/trees/trees.js','lib/engines/streams/streams.js','lib/engines/timberkit/timberkit.js'])await pg.addScriptTag({content:fs.readFileSync(f,'utf8')});
const js=`const FGORGE=true,FSTREAM=true,gq=()=>1,FERN={};const rnd=s0=>{let s=s0;return()=>{s=(s*16807)%2147483647;return s/2147483647;};};const segD=(x,z,P)=>{let m=1e9;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],bx=P[i+1][0]-ax,bz=P[i+1][1]-az,t=Math.max(0,Math.min(1,((x-ax)*bx+(z-az)*bz)/(bx*bx+bz*bz||1)));m=Math.min(m,Math.hypot(x-ax-bx*t,z-az-bz*t));}return m;};
const FS={S:.625,seed:3,scarp:-40,cleft:41,th:330,pl:.8,pb:11,pads:[[-5,9.5,14.5,5],[0,-1,9.6,5,0,6],[-45,8.2,4],[45,8.2,4],[0,45,4],[1,-21.5,4,0]],north:[[8,10.4],[10.6,3],[10.4,-7],[5.6,-12.6],[3.2,-17.6]],west:[[10.4,-7],[14,-7],[18.6,-8.4]]};
const PATHS=[[[-48,8],[-24,9],[-8,10.4],[0,10],[8,10.4],[17.9,9.1]],[[0,10],[0,5.6]],[[0,10],[0,46]],FS.north,FS.west,[[35.9,8.7],[40,8.4],[48,8]]];
FS.keep=(x,z,m)=>(Math.abs(x)<9.5+m&&z>-8.1-m&&z<8+m)||(x>-20.5-m&&x<-8.5+m&&z>3.6-m&&z<15.4+m)||Math.hypot(x,z-18)<3.2+m||Math.hypot(x-1,z+20.5)<4+m||Math.hypot(x-45,z-8.2)<3+m||Math.hypot(x+45,z-8.2)<3+m;
${cut('/*FG*/','/*FG-END*/')}
${cut('/*FGO*/','/*FGO-END*/')}
return {FS,FG,PATHS,gorgeOpts};`;
const r=await pg.evaluate(js=>{const {FS,FG,PATHS,gorgeOpts}=new Function(js)();const S=.625,W=a=>a/S;
  const ren=window.ren=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,preserveDrawingBuffer:true});ren.outputEncoding=THREE.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
  const sc=window.sc=new THREE.Scene();sc.background=new THREE.Color(0xcfe0e8);sc.add(new THREE.HemisphereLight(0xffffff,0x9a9478,.72));const sun=new THREE.DirectionalLight(0xfff0d6,.95);sun.position.set(-34,60,50);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:200});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0012;sun.shadow.normalBias=.05;sc.add(sun);
  const t0=performance.now();const E=window.E=STREAMS_ENGINE.create({seed:3,lush:true,blades:true,scarp:-40,cleft:FS.cleft,pads:FS.pads.map(([x,z,r,l,sm,bl])=>[W(x),W(z),W(r),l,sm,bl]),paths:PATHS.map((p,i)=>({pts:p.map(([x,z])=>[W(x),W(z)]),w:W(i===0||i===5?2:1.5)})),pathLift:.8,padBlend:11,th:330,treeEngine:TreeEngine.create({firBare:.42,firThin:.45}),noGrow:(x,z,m)=>FS.keep(x*S,z*S,m*S),...gorgeOpts()});
  E.root.scale.setScalar(S);sc.add(E.root);const ms=performance.now()-t0,H=(x,z)=>S*E.gAt(W(x),W(z));
  const K=TIMBERKIT.create({heightAt:H,quality:'medium',seed:3}),B=FG.bridge;K.viaduct(Object.assign({y1:H(B.x1,B.z1)+.1,y2:H(B.x2,B.z2)+.1,w:2.7},B));K.finish();sc.add(K.root);
  const bx=(x,y,z,w,h,d,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y+h/2,z);sc.add(m);};bx(0,H(0,-2),-2,15,7,9,0x883f32);bx(1,H(1,-21.5),-21.5,3.6,3,2.8,0xcc8844);const wy=K.walkAt(26,8.9);bx(26,wy,8.9,.5,1.3,.5,0xff8800);
  const cross=[];PATHS.forEach((P,pi)=>{let inw=false,st;for(let i=0;i<P.length-1;i++)for(let k=0;k<=80;k++){const x=P[i][0]+(P[i+1][0]-P[i][0])*k/80,z=P[i][1]+(P[i+1][1]-P[i][1])*k/80,w=E.wetAt(W(x),W(z)).inWater;if(w&&!inw){st=[x,z];inw=true;}if(!w&&inw){cross.push([pi,...st.map(v=>+v.toFixed(1)),+x.toFixed(1),+z.toFixed(1)]);inw=false;}}});
  const gap=FS.pads.map(([x,z,r])=>{let m=1e9;E.streams.forEach(Q=>Q.forEach(p=>{m=Math.min(m,Math.hypot(p.x*S-x,p.z*S-z)-r-p.w*S/2);}));return +m.toFixed(1);});
  return {ms:ms|0,deck:[H(B.x1,B.z1),H(B.x2,B.z2),wy].map(v=>+v.toFixed(2)),slopeEnds:[E.slopeAt(W(16.8),W(9.1)),E.slopeAt(W(35.4),W(8.7))].map(v=>+v.toFixed(2)),cross,gap,pads:FS.pads.map(([x,z])=>+H(x,z).toFixed(1)),plunge:E.plunge.map(q=>[q.x*S,q.z*S,(q.top.y-q.y)*S].map(v=>+v.toFixed(1)))};},js);
console.log(JSON.stringify(r));
for(const [n,x,y,z,a,b2,c,f] of cams){const u=await pg.evaluate(([x,y,z,a,b,c,f])=>{const ca=new THREE.PerspectiveCamera(f||38,1.6,.5,600);ca.position.set(x,y,z);ca.lookAt(a,b,c);for(let i=0;i<8;i++)E.update(.4);ren.render(sc,ca);return [ren.info.render.triangles,ren.info.render.calls,ren.domElement.toDataURL('image/jpeg',.9)];},[x,y,z,a,b2,c,f]);fs.writeFileSync(process.argv[2]+n+'.jpg',Buffer.from(u[2].split(',')[1],'base64'));console.log(n,u[0],u[1]);}
await b.close();
