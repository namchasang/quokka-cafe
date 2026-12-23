// Scratch QA (WO-9 step 1): python3 tools/qa-hooks.py && node tools/__qa-raid-game.mjs -> /tmp/raid/*.png
// Pub board -> Raid Boss window -> team picker -> Start the challenge -> Silk Arena lobby -> fight through the 4 phases (the QA lowers
// the boss HP through the same path as Kip's hits) -> one screenshot per attack marker -> result card -> Back to the pub.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), out = '/tmp/ra'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.json') ? 'application/json' : p.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: +(process.env.VW||1280), height: +(process.env.VH||720) }, serviceWorkers: 'block' }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message + ' ' + String(e.stack || '').split('\n')[1]));
pg.on('console', m => { const t = m.text(); if ((m.type() === 'error' || /\[raid\]/.test(t)) && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 240)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'low'); localStorage.setItem('qc-radio-tip', '1'); localStorage.setItem('qc-gm', '1');window.__BQA_ON=true; } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?edges&edge=fern&startisland&raidwide&${process.env.FAM==='off'?'noraidarms':'raidarms='+(process.env.FAM||'silk')}`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
const ev = s => pg.evaluate(s => window.__t.ev(s), s);
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;__EDGES.went=1;"); });
for (let i = 0; i < 40; i++) { await pg.waitForTimeout(1500); try { if (await ev('running')) break; } catch (e) { await pg.waitForFunction(() => window.__t, null, { timeout: 300000 }); } }
const shot = async n => { const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(out + '/' + n + '.png', Buffer.from(data, 'base64')); console.log('shot', n); };
await ev(`(()=>{const r0=acRpc;acRpc=async function(fn,a){if(fn==='qc_is_gm')return true;if(/^qc_battle|^qc_gear|^qc_cards/.test(fn))return {ok:true};try{return await r0.apply(this,arguments)}catch(e){return null}};
  AUTH.user={id:'qa',email_confirmed_at:1,app_metadata:{provider:'google'}};AUTH.s={at:'x',exp:Date.now()+1e9};FERN.authorize(AUTH.user,true);
  S.bw01={stage:9};S.fernRun=Object.assign(S.fernRun||{},{lv:30,xp:0,job:${process.env.JOB||3},campaign:S.fernRun&&S.fernRun.campaign||{}});S.gm=true;S.advq={jobs:{guardian:1,ranger:1,tide:1}};return 1})()`);

let ok=false;for(let i=0;i<60;i++){await pg.waitForTimeout(2000);const s=await ev("zoneOf(player.x)+' '+!!(window.__RAIDRUN&&__RAIDRUN.core)");if(/silkarena true/.test(s)){ok=true;break;}if(i%5===0)console.log('waiting',s,await ev("overlay+' '+brewAllowed()+' '+JSON.stringify(__RAID.canEnter('silkarena'))+' dlg '+!ui.dlg.hidden"));if(i===8)await ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;try{hideOverlays()}catch(e){};__RAID.enter('silkarena',{allies:['mudge','coral'],mode:'Normal'})");}
console.log('arena',ok);await pg.waitForTimeout(3000);await shot('00-lobby');


await ev("__RAIDRUN.core.begin();1");await ev("window.__alive=setInterval(()=>{const c=__RAIDRUN&&__RAIDRUN.core;if(c)c.M.forEach(m=>{m.hp=1})},50);1");
console.log(await ev("JSON.stringify({p:__BQA.p,px:player.x-7540,pz:player.z,b:[__RAIDRUN.core.boss.x,__RAIDRUN.core.boss.z],foe:__BQA.foes.map(f=>[f.p.x,f.p.z,f.hp]),hero:[__BQA.hero.visible,__BQA.hero.position.x,__BQA.hero.position.z]})"));
for(const J of (process.env.JOBS||'0,1,2,3').split(',')){const r=J==='0'?2.2:6;
 await ev(`(()=>{const q=__BQA,c=__RAIDRUN.core;q.data.job=${J};c.boss.busy=99;if(q.sync)q.sync();c.st.markers.length=0;zm=.55;const f=q.foes[0];q.p.x=f.p.x-${r}*.8;q.p.z=f.p.z+${r}*.6;player.x=q.p.x;player.z=q.p.z;if(!q.autoHunt)q.toggleHunt();return 1})()`);
 await pg.waitForTimeout(1500);for(let i=0;i<14;i++){await shot(`j${J}-${String(i).padStart(2,'0')}`)}}
console.log(errs.length?'ERRORS:\n'+errs.slice(0,12).join('\n'):'no page errors');await b.close();srv.close();
