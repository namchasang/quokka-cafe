// Scratch QA (WO-9 step 1): python3 tools/qa-hooks.py && node tools/__qa-raid-game.mjs -> /tmp/raid/*.png
// Pub board -> Raid Boss window -> team picker -> Start the challenge -> Silk Arena lobby -> fight through the 4 phases (the QA lowers
// the boss HP through the same path as Kip's hits) -> one screenshot per attack marker -> result card -> Back to the pub.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), out = '/tmp/rw'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.json') ? 'application/json' : p.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: +(process.env.VW||1280), height: +(process.env.VH||720) }, serviceWorkers: 'block' }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message + ' ' + String(e.stack || '').split('\n')[1]));
pg.on('console', m => { const t = m.text(); if ((m.type() === 'error' || /\[raid\]/.test(t)) && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 240)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'low'); localStorage.setItem('qc-radio-tip', '1'); localStorage.setItem('qc-gm', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?edges&edge=fern&startisland&raidwide`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
const ev = s => pg.evaluate(s => window.__t.ev(s), s);
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;__EDGES.went=1;"); });
for (let i = 0; i < 40; i++) { await pg.waitForTimeout(1500); try { if (await ev('running')) break; } catch (e) { await pg.waitForFunction(() => window.__t, null, { timeout: 300000 }); } }
const shot = async n => { const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(out + '/' + n + '.png', Buffer.from(data, 'base64')); console.log('shot', n); };
await ev(`(()=>{const r0=acRpc;acRpc=async function(fn,a){if(fn==='qc_is_gm')return true;if(/^qc_battle|^qc_gear|^qc_cards/.test(fn))return {ok:true};try{return await r0.apply(this,arguments)}catch(e){return null}};
  AUTH.user={id:'qa',email_confirmed_at:1,app_metadata:{provider:'google'}};AUTH.s={at:'x',exp:Date.now()+1e9};FERN.authorize(AUTH.user,true);
  S.bw01={stage:9};S.fernRun=Object.assign(S.fernRun||{},{lv:30,xp:0,job:3,campaign:S.fernRun&&S.fernRun.campaign||{}});S.gm=true;return 1})()`);

let ok=false;for(let i=0;i<60;i++){await pg.waitForTimeout(2000);const s=await ev("zoneOf(player.x)+' '+!!(window.__RAIDRUN&&__RAIDRUN.core)");if(/silkarena true/.test(s)){ok=true;break;}if(i%5===0)console.log('waiting',s,await ev("overlay+' '+brewAllowed()+' '+JSON.stringify(__RAID.canEnter('silkarena'))+' dlg '+!ui.dlg.hidden"));if(i===8)await ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;try{hideOverlays()}catch(e){};__RAID.enter('silkarena',{allies:['mudge','coral'],mode:'Normal'})");}
console.log('arena',ok);await pg.waitForTimeout(3000);await shot('00-lobby');
await ev("__RAIDRUN.core.begin();1");for(let i=0;i<40;i++){if(await ev("__RAIDRUN.core.st.started"))break;await pg.waitForTimeout(700);}
await ev("window.__alive=setInterval(()=>{const c=__RAIDRUN&&__RAIDRUN.core;if(c)c.M.forEach(m=>{m.hp=1})},50);1");
const cam=()=>ev("(()=>{const c=__RAIDRUN.core,v=new THREE.Vector3(7540+c.boss.x,groundY(7540+c.boss.x,c.boss.z)+1,c.boss.z).project(camera),k=new THREE.Vector3(player.x,groundY(player.x,player.z)+.6,player.z).project(camera);return JSON.stringify({act:__RAIDCAM.act,boss:[v.x.toFixed(2),v.y.toFixed(2)],kip:[k.x.toFixed(2),k.y.toFixed(2)],fov:camera.fov,yaw:yaw.toFixed(2),calls:renderer.info.render.calls})})()");
await pg.waitForTimeout(4000);await shot('01-fight');console.log(await cam());
const go=async(key,phase)=>{await ev(`(()=>{const c=__RAIDRUN.core;c.boss.phase=Math.max(c.boss.phase,${phase});c.st.markers.length=0;c.boss.air=false;c.boss.slam=null;c.boss.goC='${key}';c.boss.cur=null;c.boss.busy=9;return 1})()`);
  let seen=new Set();for(let i=0;i<400;i++){const s=JSON.parse(await ev("JSON.stringify((()=>{const w=__RAIDRUN.core.st.markers.filter(m=>m.wide);const a=w.find(m=>!m.hold);return a?{w:a.wave,k:1-a.t/a.tele,n:a.waves}:null})())"));
    if(s&&s.k>.55&&!seen.has(s.w)){seen.add(s.w);await shot(key+'-'+s.w);if(s.w===0)console.log(key,await cam());}
    if(!s&&seen.size){await shot(key+'-burst');break;}await pg.waitForTimeout(60);}
  console.log(key,'waves shot',[...seen].join(','));};
await go('cross',2);await go('petals',3);await go('nova',4);
// Kip at the north, east and west edge: is anything in the way of the low camera?
for(const [n,x,z] of [['north',0,-19],['east',18,-4],['west',-18,-4]]){await ev(`(()=>{const c=__RAIDRUN.core;c.st.markers.length=0;player.x=7540+${x};player.z=${z};c.boss.goC=null;c.boss.x=0;c.boss.z=0;return 1})()`);await pg.waitForTimeout(6000);await shot('edge-'+n);console.log(n,await cam());}
await ev("__RAIDRUN.core.boss.hp=1;__RAIDRUN.core.dmgBoss(1e6,'kip');1");await pg.waitForTimeout(6000);await shot('zz-result');
await ev("document.querySelector('#raidCard [data-x=pub]')&&document.querySelector('#raidCard [data-x=pub]').click()");await pg.waitForTimeout(7000);console.log('after pub',await ev("zoneOf(player.x)+' act '+__RAIDCAM.act+' fov '+camera.fov+' yaw '+yaw.toFixed(2)"));
console.log(errs.length?'ERRORS:\n'+errs.slice(0,12).join('\n'):'no page errors');await b.close();srv.close();
