import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/home/claude/quokka-cafe';const q=process.argv[2]||'';const expr=process.argv[3];
const srv=http.createServer((rq,r)=>{let p=path.join(root,decodeURIComponent(rq.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(fs.readFileSync(p));}).listen(0);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:720},serviceWorkers:'block'});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route(u=>!u.hostname.endsWith('localhost')&&u.hostname!=='127.0.0.1',r=>r.abort());
await pg.addInitScript(()=>{try{localStorage.setItem('qc-gfx','medium');localStorage.setItem('qc-radio-tip','1');}catch(e){}});
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html${q}`,{waitUntil:'commit',timeout:120000});
await pg.waitForFunction(()=>window.__t&&window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"),null,{timeout:300000,polling:2000});
const SG=process.env.SG||'{}';await pg.evaluate(sg=>{const T=window.__t;T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}");T.startGame(JSON.parse(sg));},SG);
await pg.waitForTimeout(4000);
const ev=s=>pg.evaluate(x=>window.__t.ev(x),s);globalThis.ev=ev;globalThis.pg=pg;
const code=fs.readFileSync(expr,'utf8');const fn=new Function('ev','pg','fs','return (async()=>{'+code+'})()');
try{console.log(await fn(ev,pg,fs));}catch(e){console.log('ERR',e.message)}
console.log('errors:',errs.slice(0,5));await b.close();srv.close();
