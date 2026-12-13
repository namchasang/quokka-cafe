import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/home/claude/quokka-cafe';
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');if(!fs.existsSync(p)){r.writeHead(404);return r.end();}
 r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'}[path.extname(p)]||'application/octet-stream'});r.end(fs.readFileSync(p));}).listen(0);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1000,height:640}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?pnew=6${process.argv[2]||''}`,{waitUntil:'commit',timeout:120000});
await pg.waitForFunction(()=>window.__t&&__t.running&&__t.IBMAP&&__t.IBMAP.done,null,{timeout:500000});await pg.waitForTimeout(8000);
const js=fs.readFileSync(process.argv[3],'utf8');const r=await pg.evaluate(js);console.log(typeof r==='string'?r:JSON.stringify(r));
if(process.argv[4]){await pg.waitForTimeout(+process.argv[5]||4000);const c=await pg.context().newCDPSession(pg);const s=await c.send('Page.captureScreenshot',{format:'jpeg',quality:78});fs.writeFileSync(process.argv[4],Buffer.from(s.data,'base64'));}
console.log(errs.slice(0,4));await b.close();srv.close();
