// Edge gates + edge maps Look Lab check (13 Dec 2026): python3 tools/qa-hooks.py && node tools/qa-edges.mjs <outdir> [maps=srps,bsalt,bdig] [gfx=high]
// Fresh game in __t.html?edges${process.env.Q||'&fernstream&nostartcover&startisland'}; for each edge map: drop Kip at its arrival spot, screenshot, then walk onto every gate of that map and
// check Kip lands in the gate's target zone; also walks through the main map's gate to it.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const out = process.argv[2] || '/tmp/fst', gfx = process.argv[3] || 'medium', V = JSON.parse(process.env.V || '[[0,18,1],[0,18,1.8],[-13,-18,1.2],[12,-12,1.4],[31,10,1.3],[-30,9,1.4],[3,-13.5,1],[0,40,1.5]]'); fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' }); const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(e.message));
pg.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/Failed to load|net::|favicon|api\/config/.test(t)) errs.push(t.slice(0, 200)); if (/EDGEMAP|edges|edgemaps|CBD2|home|shed/i.test(t)) console.log(t.slice(0, 300)); });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(g => { try { localStorage.setItem('qc-gfx', g); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } }, gfx);
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?edges${process.env.Q||'&fernstream&nostartcover&startisland'}`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(3000);
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
const clr = () => ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;document.querySelectorAll('.toast,#toast,#scOv,.scene-card,#rtipOv,#startCover,#ibVeil').forEach(e=>e.style.display='none');try{hideOverlays()}catch(e){}");
const shot = async n => { await clr(); await pg.waitForTimeout(2500); const s = await pg.context().newCDPSession(pg); const { data } = await s.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(out, n + '.png'), Buffer.from(data, 'base64')); };
const tp = (x, z) => ev(`(()=>{player.x=${x};player.z=${z};player.mesh.position.set(player.x,groundY(player.x,player.z),player.z);updateCamera(0,true);})()`);
const settle = async () => { await pg.waitForTimeout(1500); for (let i = 0; i < 40 && await ev('transit'); i++) await pg.waitForTimeout(500); await pg.waitForTimeout(1500); };/* the first switch into a big old town (Fremantle) can take 6+ s on software WebGL */
/* Take me there for every quest in the quest log, from every open map (Paul, 21 Dec 2026). Data check, no walking:
   target of each quest from each start map, then a route (huntRoute) or 'same map'. Prints a table; NOROUTE = would show the Postie Ken hint. */
await ev("AUTH.user={email_confirmed_at:1,app_metadata:{provider:'google'}};AUTH.s={};try{FERN.authorize(AUTH.user,true)}catch(e){}");
const res = JSON.parse(await ev(`(()=>{const out={zones:[],rows:[]};
 const zs=[];for(const k in TRIPS){const T=TRIPS[k];if(!T||!T.K)continue;zs.push(k)}
 const ids=QUESTS().filter(q=>!q.locked).map(q=>q.id);
 const zoneX={island:0};for(const k of ['island','farm','srp','brk','outpost','timber','r2fre']){}
 const starts=(typeof WREG!=='undefined'?WREG.list():[]).filter(m=>m.status==='live'&&m.zone).map(m=>m.zone);
 out.starts=starts;
 const keep=[player.x,player.z],tr=S.track;
 for(const id of ids){const q=QUESTS().find(x=>x.id===id);const row={id,title:q.title||q.name||'',cells:{}};
  for(const z of starts){let cx=null;try{const T=TRIPS[z];cx=T&&T.cx!=null?T.cx:(T&&T.K&&T.K.arrive?T.K.arrive[0]:null)}catch(e){}
   if(cx==null&&z!=='island')continue;player.x=cx==null?0:cx;player.z=0;S.track=id;
   let t=null;try{t=trackTarget(id)}catch(e){}
   if(!t){row.cells[z]='-';continue}
   const tz=zoneOf(t.x);
   if(tz===z){row.cells[z]='here';continue}
   let r=null;try{r=__HUNTROUTE.route(z,tz)}catch(e){}
   row.cells[z]=r?'ok>'+tz:'NOROUTE>'+tz;}
  out.rows.push(row)}
 player.x=keep[0];player.z=keep[1];S.track=tr;return JSON.stringify(out)})()`));
console.log('starts', res.starts.join(' '));
let bad = 0;
for (const r of res.rows) { const nr = Object.entries(r.cells).filter(([, v]) => v.startsWith('NOROUTE')); const none = Object.values(r.cells).every(v => v === '-');
  console.log((nr.length ? 'FAIL ' : none ? 'NOTGT' : 'ok   '), r.id.padEnd(22), r.title.slice(0, 34).padEnd(34), nr.map(([z, v]) => z + ':' + v.slice(9)).join(' ')); bad += nr.length ? 1 : 0; }
const pairs={};for(const r of res.rows)for(const [z,v] of Object.entries(r.cells))if(v.startsWith('NOROUTE')){const k=z+' -> '+v.slice(8);(pairs[k]=pairs[k]||[]).push(r.id)}
console.log('--- start -> target with no route (count)');for(const [k,v] of Object.entries(pairs).sort())console.log(k.padEnd(24),v.length,v.slice(0,3).join(','));
console.log('quests', res.rows.length, 'with no-route starts', bad, 'errs', JSON.stringify(errs.slice(0, 5)));
await b.close(); srv.close();
