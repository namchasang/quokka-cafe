import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/home/claude/quokka-cafe';
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html':'application/octet-stream'});r.end(fs.readFileSync(p));}).listen(0);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:960,height:540}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route(u=>!u.hostname.endsWith('localhost')&&u.hostname!=='127.0.0.1',r=>r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?noprologue&notheme`,{waitUntil:'commit',timeout:120000});
await pg.waitForFunction(()=>window.__t&&window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"),null,{timeout:400000,polling:3000});
await pg.evaluate(()=>{const T=window.__t;T.ev("try{localStorage.clear();}catch(e){}");T.startGame({});});await pg.waitForTimeout(6000);
const ev=js=>pg.evaluate(j=>{try{return window.__t.ev(j);}catch(e){return 'ERR '+e.message;}},js);
const clr="dlgQ=[];dlgDone&&(()=>{const f=dlgDone;dlgDone=null;f();})();ui.dlg.hidden=true;overlay=null;";
for(const pass of [false,true]){
await ev(clr+(pass?"S.pass=true;S.passOwned=true;":"")+"openHub('ferry','island');");await pg.waitForTimeout(800);
console.log('pass',pass,await ev("[...document.querySelectorAll('#travelOv button, #travelOv .opt, #travelOv li')].map(e=>e.innerText.replace(/\\s+/g,' ').slice(0,70)).filter(t=>/Fremantle/i.test(t)).join(' || ')"));}
console.log(errs.slice(0,3));await b.close();srv.close();
