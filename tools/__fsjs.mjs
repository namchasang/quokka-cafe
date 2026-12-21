// scratch: build the Fern stream layout without the game and run a JS snippet with E (engine) and S (scale)
import { chromium } from 'playwright';import fs from 'fs';
const cfg=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),js=fs.readFileSync(process.argv[3],'utf8');
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:800,height:600}});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.setContent('<html><body></body></html>');
await pg.addScriptTag({content:fs.readFileSync('.qa-cache/three.min.js','utf8')});
await pg.addScriptTag({content:fs.readFileSync('lib/engines/trees/trees.js','utf8')});
await pg.addScriptTag({content:fs.readFileSync('lib/engines/streams/streams.js','utf8')});
const r=await pg.evaluate(([cfg,js])=>{const S=.625,W=a=>a/S;
  const paths=(cfg.paths||[]).map(p=>({pts:p.pts.map(([x,z])=>[W(x),W(z)]),w:W(p.w||2)}));
  const pads=(cfg.pads||[]).map(([x,z,r,l,sm,bl])=>[W(x),W(z),W(r),l,sm,bl]);
  const E=STREAMS_ENGINE.create({seed:cfg.seed,lite:true,lush:true,scarp:cfg.scarp,cleft:cfg.cleft,pads,paths,pathLift:cfg.pl||0,padBlend:cfg.pb||5,th:cfg.th||160,noGrow:null});
  return (new Function('E','S',js))(E,S);},[cfg,js]);
console.log(typeof r==='string'?r:JSON.stringify(r));await b.close();
