import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..'),out='/tmp/tt3';fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(fs.readFileSync(p));}).listen(0);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const tag of ['old','new']){
 const pg=await b.newPage({viewport:{width:1280,height:720}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
 await pg.route(u=>!u.hostname.endsWith('localhost')&&u.hostname!=='127.0.0.1',r=>r.abort());
 await pg.addInitScript(()=>{try{localStorage.setItem('qc-gfx','high');localStorage.setItem('qc-radio-tip','1')}catch(e){}});
 await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?timber${tag==='new'?'&ttlook3':'&nottlook3'}`,{waitUntil:'commit',timeout:120000});
 await pg.waitForFunction(()=>window.__t&&window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"),null,{timeout:300000,polling:2000});
 await pg.evaluate(()=>{const T=window.__t;T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}");T.startGame({});T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;__EDGES.went=1;")});
 await pg.waitForTimeout(3000);
 const ev=s=>pg.evaluate(x=>window.__t.ev(x),s);
 await ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast,#scOv,#rtipOv').forEach(e=>e.style.display='none')");
 console.log(tag,await ev("JSON.stringify({t3:window.__TTLOOK3,zone:zoneOf(player.x)})"));
 await pg.waitForTimeout(8000);
 await ev("(()=>{player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);updateCamera(0,true);})()");
 await pg.waitForTimeout(4000);
 const s=await pg.context().newCDPSession(pg);const {data}=await s.send('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(`${out}/${tag}.jpg`,Buffer.from(data,'base64'));
 console.log(tag,'errs',errs.slice(0,3));await pg.close();}
await b.close();srv.close();
