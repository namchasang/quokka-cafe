import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root='/home/claude/quokka-cafe';
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(p)||fs.statSync(p).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(fs.readFileSync(p));}).listen(0);
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--no-proxy-server','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await(await b.newContext({viewport:{width:1280,height:720},serviceWorkers:'block'})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.route(u=>!u.hostname.endsWith('localhost')&&u.hostname!=='127.0.0.1',r=>r.abort());
await pg.addInitScript(()=>{try{localStorage.setItem('qc-gfx','medium');localStorage.setItem('qc-radio-tip','1')}catch(e){}});
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?startisland&shedreal`,{waitUntil:'commit',timeout:120000});
await pg.waitForFunction(()=>window.__t&&window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"),null,{timeout:150000,polling:2000});
const ev=s=>pg.evaluate(x=>window.__t.ev(x),s);
await pg.evaluate(()=>{window.__t.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}");window.__t.startGame({})});await pg.waitForTimeout(3000);
console.log('on',await ev("__SHEDREAL.on()"),'built',await ev("__SHEDREAL.built"));
await ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;try{__KIPHOME.build&&0}catch(e){}");
console.log('kiphome',await ev("JSON.stringify(window.__KIPHOME&&{keys:Object.keys(__KIPHOME).slice(0,12)})"));
await ev("(()=>{const K=__KIPHOME;player.x=K.x+1.5;player.z=K.z+7;player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);S.time=660;zm=1.1;updateCamera(0,true);document.querySelectorAll('.toast,#toast').forEach(e=>e.style.display='none')})()");
await pg.waitForFunction(()=>{const v=document.getElementById('ibVeil');return !v||getComputedStyle(v).display==='none'||v.style.opacity==='0'||v.hidden},null,{timeout:90000,polling:2000}).catch(()=>console.log('veil timeout'));await pg.waitForTimeout(4000);await ev("dlgQ=[];ui.dlg.hidden=true");
{const c=await pg.context().newCDPSession(pg);const {data}=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('/tmp/sr/game.png',Buffer.from(data,'base64'));}
console.log(errs.slice(0,5).join('\n')||'OK');await b.close();srv.close();
