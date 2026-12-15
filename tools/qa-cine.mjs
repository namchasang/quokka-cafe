// Cinematic QA (15 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-cine.mjs a.js b.js ...  Each file is evaluated inside the game after a new game starts;
// first line "//wait<ms>" waits first, "//shot" anywhere saves /tmp/cine/<file>.png. Open with ?cine so QuokkaCinematic loads.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/home/claude/quokka-cafe',out='/tmp/cine';fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{let p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}
 const e=path.extname(p);r.writeHead(200,{'content-type':{'.html':'text/html','.webp':'image/webp','.js':'text/javascript','.json':'application/json','.png':'image/png','.mp3':'audio/mpeg'}[e]||'application/octet-stream'});r.end(fs.readFileSync(p));}).listen(0);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:960,height:540}});const errs=[];pg.on('pageerror',e=>errs.push(e.message));
pg.on('console',m=>{const t=m.text();if(m.type()==='error'&&!/Failed to load|net::|favicon|api\/config/.test(t))errs.push(t.slice(0,200));if(/QuokkaCin|cine/i.test(t))console.log('LOG',t.slice(0,200));});
await pg.addInitScript(()=>{try{localStorage.setItem('qc-radio-tip','1');}catch(e){}});
await pg.route(u=>!u.hostname.endsWith('localhost')&&u.hostname!=='127.0.0.1',r=>r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?cine&noprologue`,{waitUntil:'commit',timeout:120000});
await pg.waitForFunction(()=>window.__t&&window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"),null,{timeout:300000,polling:2000});
const ev=s=>pg.evaluate(x=>window.__t.ev(x),s);
const shot=async n=>{const s=await pg.context().newCDPSession(pg);const {data}=await s.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,n+'.png'),Buffer.from(data,'base64'));};
await pg.evaluate(()=>{window.__t.startGame({});window.__t.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;");});
await pg.waitForTimeout(8000);
globalThis.ev=ev;
for(const js of process.argv.slice(2)){const src=fs.readFileSync(js,'utf8');if(src.startsWith('//wait')){await pg.waitForTimeout(+src.split('\n')[0].slice(6)||5000);}try{console.log(js,JSON.stringify(await ev(src.replace(/^\/\/wait.*\n/,''))));}catch(e){console.log(js,'ERR',e.message.slice(0,200));}if(src.includes('//shot'))await shot(path.basename(js,'.js'));}
console.log('errors',errs.slice(0,6));await b.close();srv.close();
