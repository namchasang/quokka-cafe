import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/home/claude/quokka-cafe';
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript'}[path.extname(p)]||'application/octet-stream'});r.end(fs.readFileSync(p));}).listen(0);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:1100,height:700}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
const C=root+'/.qa-cache';await pg.route(/three\.min\.js$/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(C+'/three.min.js')}));await pg.route(/OrbitControls\.js$/,r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(C+'/OrbitControls.js')}));
await pg.route(u=>u.hostname!=='127.0.0.1'&&!/three|OrbitControls/.test(u.pathname),r=>r.abort());
for(const k of process.argv.slice(2)){await pg.goto(`http://127.0.0.1:${srv.address().port}/lib/engines/decokit/lab.html?k=${k}`,{waitUntil:'load',timeout:120000});await pg.waitForTimeout(5000);
const c=await pg.context().newCDPSession(pg);const s=await c.send('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync('/home/claude/dk-'+k+'.jpg',Buffer.from(s.data,'base64'));}
console.log(errs.slice(0,4));await b.close();srv.close();
