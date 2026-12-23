// Scratch QA (WO-9 step 1): python3 tools/qa-hooks.py && node tools/__qa-raid-game.mjs -> /tmp/raid/*.png
// Pub board -> Raid Boss window -> team picker -> Start the challenge -> Silk Arena lobby -> fight through the 4 phases (the QA lowers
// the boss HP through the same path as Kip's hits) -> one screenshot per attack marker -> result card -> Back to the pub.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), out = '/tmp/raid'; fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.json') ? 'application/json' : p.endsWith('.webp') ? 'image/webp' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: +(process.env.VW||1280), height: +(process.env.VH||720) }, serviceWorkers: 'block' }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message + ' ' + String(e.stack || '').split('\n')[1]));
pg.on('console', m => { const t = m.text(); if ((m.type() === 'error' || /\[raid\]/.test(t)) && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 240)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'low'); localStorage.setItem('qc-radio-tip', '1'); localStorage.setItem('qc-gm', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?edges&edge=fern&startisland&silkarena`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
const ev = s => pg.evaluate(s => window.__t.ev(s), s);
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;__EDGES.went=1;"); });
for (let i = 0; i < 40; i++) { await pg.waitForTimeout(1500); try { if (await ev('running')) break; } catch (e) { await pg.waitForFunction(() => window.__t, null, { timeout: 300000 }); } }
const shot = async n => { const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(out + '/' + n + '.png', Buffer.from(data, 'base64')); console.log('shot', n); };
await ev(`(()=>{const r0=acRpc;acRpc=async function(fn,a){if(fn==='qc_is_gm')return true;if(/^qc_battle|^qc_gear|^qc_cards/.test(fn))return {ok:true};try{return await r0.apply(this,arguments)}catch(e){return null}};
  AUTH.user={id:'qa',email_confirmed_at:1,app_metadata:{provider:'google'}};AUTH.s={at:'x',exp:Date.now()+1e9};FERN.authorize(AUTH.user,true);
  S.bw01={stage:9};S.fernRun=Object.assign(S.fernRun||{},{lv:30,xp:0,job:3,campaign:S.fernRun&&S.fernRun.campaign||{}});S.gm=true;return 1})()`);
await ev("tripEnsure('fernpub')"); await pg.waitForTimeout(12000);
await ev("player.bike=false;player.x=7143.4;player.z=-7.4;player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);updateCamera(0,true);dlgQ=[];dlgDone=null;ui.dlg.hidden=true;");
await pg.waitForTimeout(3000);
await ev("__RAIDB.open()"); await pg.waitForTimeout(800); await shot('01-board');
console.log('board:', await ev("document.querySelector('#raidOv .rc').innerText.replace(/\\n+/g,' | ').slice(0,400)"));
await ev("document.querySelector('#raidOv button[data-r=silkarena]').click()"); await pg.waitForTimeout(500); await shot('02-team');
console.log('team:', await ev("document.querySelector('#raidOv .rc').innerText.replace(/\\n+/g,' | ').slice(0,500)"));
// pick Mudge + Coral (already preselected): make sure exactly these
await ev(`(()=>{const on=[...document.querySelectorAll('#raidOv .tp.on')].map(e=>e.dataset.a);return on.join(',')})()`).then(v => console.log('preselected', v));
await ev("window.__BQA_ON=1;document.querySelector('#raidOv [data-x=go]').click()");
// wait for the arena and the raid
let ok = false; for (let i = 0; i < 60; i++) { await pg.waitForTimeout(2000); const s = await ev("zoneOf(player.x)+' '+!!window.__RAIDRUN+' '+!!(window.__RAIDRUN&&__RAIDRUN.core)"); if (/silkarena true true/.test(s)) { ok = true; break; } if (i % 5 === 0) console.log('waiting', s, await ev("!!window.brewSession")); }
console.log('in arena with raid:', ok); if (!ok) { console.log(errs.join('\n')); await b.close(); srv.close(); process.exit(1); }
await pg.waitForTimeout(1500); await shot('03-lobby');
console.log('party:', await ev("JSON.stringify(__RAIDRUN.core.M.map(m=>m.id))+' bossHP '+__RAIDRUN.core.boss.max"));
// wait for the countdown, keep Kip alive during the QA, follow each marker kind once with a screenshot
const seen = new Set(), phases = new Set(); let lastPhaseStep = Date.now(), lastPhaseT = null;
// the boss waits for Kip's first hit (Paul, 23 Dec 2026): walk up to her, stand still, nothing may happen
await ev("player.x=7540;player.z=-1;1"); await pg.waitForTimeout(14000); await shot('03b-waiting');
console.log('waiting: started', await ev("__RAIDRUN.core.st.started"), 'marks', await ev("__RAIDRUN.core.st.markers.length"), 'hp', await ev("__BQA.hp+'/'+__BQA.max()"), 'bar', await ev("document.querySelector('#raidHud .rb span').textContent"));
console.log('rects', await ev(`(()=>{const v=innerWidth+'x'+innerHeight,o=[...document.querySelectorAll('#h2ring,#raidHud .pf,#rot,#h2time,#h2wx,#h2place,#h2battleStatus,#raidHud .rb,#movePad,#chatBtn,#raidHud .music')].map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return (e.id||e.className)+' '+(r.width?[r.left,r.top,r.right,r.bottom].map(Math.round):'hidden')+' '+c.visibility+c.opacity});
 const tr=new Set();for(let x=innerWidth-160;x<innerWidth;x+=12)for(let y=3;y<60;y+=8){const e=document.elementFromPoint(x,y);if(e)tr.add((e.id||e.className||e.tagName)+'<'+(e.parentElement?.id||''));}return v+' | '+o.join(' | ')+' || topright: '+[...tr]})()`));
console.log('auto attack', await ev("(()=>{try{if(!__BQA.autoHunt)__BQA.toggleHunt();return __BQA.autoHunt}catch(e){return 'no BQA '+e.message}})()"));
const k0 = +(await ev("__RAIDRUN.core.st.dmgBy.kip||0")); await pg.waitForTimeout(12000);
console.log('started after attack', await ev('__RAIDRUN.core.st.started')); console.log('game time', await ev('__RAIDRUN.core.st.t.toFixed(1)'), 'aggro', await ev('__RAIDRUN.core.boss.aggro'), 'threat', await ev('JSON.stringify(__RAIDRUN.core.st.threat)'));
console.log('Kip real damage in 12 s:', Math.round(+(await ev("__RAIDRUN.core.st.dmgBy.kip||0")) - k0), ' boss hp', await ev("Math.round(__RAIDRUN.core.boss.hp)+'/'+__RAIDRUN.core.boss.max"), ' kip hp', await ev("__BQA.hp+'/'+__BQA.max()"));
await shot('04-autoattack');
for (let i = 0; i < 120; i++) { const b = await ev("(document.querySelector('#raidHud .bn')||{}).innerText||''"); if (/Shield Roar/.test(b)) { await shot('05-roar'); console.log('roar banner:', b.replace(/\n/g,' | '), ' frames:', await ev("document.querySelector('#raidHud .pf')?document.querySelector('#raidHud .pf').innerText.replace(/\\n/g,' '):''")); break; } await new Promise(r => setTimeout(r, 400)); }
console.log('aggro now', await ev('__RAIDRUN.core.boss.aggro')); lastPhaseStep = Date.now();
const keepAlive = "(()=>{const c=__RAIDRUN.core;if(!c)return;c.M.forEach(m=>{if(m.hp<.5)m.hp=1});return 1})()";
const t0 = Date.now(); let stepN = 0;
const want = ['stab', 'spit', 'dash', 'weblines', 'cocoon', 'bombs', 'slam', 'weblines2'];
while (Date.now() - t0 < 900000) {
  await pg.waitForTimeout(350);
  const s = JSON.parse(await ev("JSON.stringify((()=>{const c=__RAIDRUN&&__RAIDRUN.core;if(!c)return null;return {t:c.st.t,st:c.st.started,ph:c.boss.phase,hp:Math.round(c.boss.hp),max:c.boss.max,res:c.result,mk:c.st.markers.map(m=>m.key),air:c.boss.air,sh:c.boss.shield,adds:c.st.adds.filter(a=>a.alive).length}})())"));
  if (!s) continue; if (s.res) { console.log('result', JSON.stringify(s.res)); break; }
  phases.add(s.ph); await ev(keepAlive);
  for (const k of s.mk) if (!seen.has(k) && want.includes(k)) { seen.add(k); await shot('mk-' + k); }
  // after every attack of the current phase was seen (or 40 s), push the boss to the next gate the way Kip's hits do: lower the entity HP
  const phaseKeys = { 1: ['stab', 'spit', 'dash'], 2: ['weblines', 'cocoon'], 3: ['bombs', 'slam'], 4: ['weblines2'] }[s.ph] || [];
  if (lastPhaseT == null) lastPhaseT = s.t;
  const done = phaseKeys.every(k => seen.has(k)) || s.t - lastPhaseT > 35;
  if (s.st && done && !s.air) {
    const gate = [0, .69, .39, .14, 0][s.ph];
    await ev(`(()=>{const c=__RAIDRUN.core;const target=Math.floor(c.boss.max*${gate});let n=c.boss.hp-target+(c.boss.shield||0);if(n>0)c.dmgBoss(n,'kip');return c.boss.phase})()`);
    lastPhaseT = null; stepN++;
    if (s.ph === 4) await pg.waitForTimeout(500);
  }
}
console.log('phases seen:', [...phases].join(','), ' markers seen:', [...seen].join(','));
for (let i = 0; i < 20; i++) { await pg.waitForTimeout(1000); if (await ev('!!document.getElementById("raidCard")')) break; } await shot('09-result');
console.log('card:', await ev("(document.getElementById('raidCard')||{innerText:'none'}).innerText.replace(/\\n+/g,' | ')"));
await ev("document.querySelector('#raidCard [data-x=pub]')&&document.querySelector('#raidCard [data-x=pub]').click()");
await pg.waitForTimeout(6000); console.log('after pub:', await ev("zoneOf(player.x)+' cfg '+!!window.__RAIDCFG+' run '+!!window.__RAIDRUN"));
console.log(errs.length ? 'ERRORS:\n' + errs.slice(0, 12).join('\n') : 'no page errors');
await b.close(); srv.close();
