// Perf ruler (20 Dec 2026, performance plan step 0, claude/quokka-cafe-performance-plan.md).
//   python3 tools/qa-hooks.py && node tools/qa-perf.mjs <maps comma list> [gfx=medium] [query=""] [out.json]
// Visits each map in one browser session (teleport to its arrival spot), waits for it to settle, then prints one row per visit:
// draw calls, triangles, visible meshes, point lights that really count (visible chain), programs, geometries, textures, JS heap MB.
// Give the same map twice (a,b,a) to see whether memory and programs keep growing. Counts are valid anywhere; frame times are not (software GL).
// Maps: any TRIPS id (tgorge, sjar, bflow, bdig, outpost, fern, timber, tlow, bsalt, brk, col ...). Add ?edges to the query for lab maps.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const maps = (process.argv[2] || 'tgorge,sjar,tgorge').split(','), gfx = process.argv[3] || 'medium', query = process.argv[4] || '', outf = process.argv[5] || '';
const srv = http.createServer((r, s) => { let p = path.join(root, decodeURIComponent(r.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.webp') ? 'image/webp' : p.endsWith('.json') ? 'application/json' : p.endsWith('.mp3') ? 'audio/mpeg' : p.endsWith('.glb') ? 'model/gltf-binary' : 'text/javascript' }); s.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
pg.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 200)));
await pg.addInitScript(g => { try { localStorage.setItem('qc-radio-tip', '1'); localStorage.setItem('qc-gfx', g); } catch (e) { } }, gfx);
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html${query}`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 400000, polling: 2000 });
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
await pg.evaluate(() => { const T = window.__t; T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(6000);
const rows = [];
for (const k of maps) {
  const t0 = Date.now();
  const ok = await ev(`(()=>{try{S.seenZ=S.seenZ||{};if(!TRIPS[${JSON.stringify(k)}])return 'no such map';tripEnsure(${JSON.stringify(k)});const K=TRIPS[${JSON.stringify(k)}].K;player.bike=false;player.x=K.arrive[0];player.z=K.arrive[1];S.seenZ[${JSON.stringify(k)}]=1;updateCamera(0,true);return 'ok'}catch(e){return 'ERR '+e.message}})()`);
  if (ok !== 'ok') { console.log(k, ok); continue; }
  await pg.waitForTimeout(9000);
  const r = JSON.parse(await ev(`(()=>{const info=renderer.info;try{renderer.shadowMap.needsUpdate=true}catch(e){}info.reset();renderer.render(scene,camera);
    const calls=info.render.calls,tris=info.render.triangles;let vis=0,meshes=0,casters=0,pl=0,lights=0,objs=0;
    const walk=(o,v)=>{objs++;if(o.visible===false)v=false;if(o.isLight){lights++;if(v){pl+=o.isPointLight?1:0}}if(o.isMesh){meshes++;if(v){vis++;if(o.castShadow)casters++}}for(const c of o.children)walk(c,v)};walk(scene,true);
    const m=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):-1;
    return JSON.stringify({zone:zoneOf(player.x),calls,tris,objs,meshes,vis,casters,lights,pointLights:pl,programs:info.programs.length,geometries:info.memory.geometries,textures:info.memory.textures,heapMB:m})})()`));
  r.map = k; r.sec = Math.round((Date.now() - t0) / 1000); rows.push(r);
  console.log(JSON.stringify(r));
}
if (outf) fs.writeFileSync(outf, JSON.stringify(rows, null, 1));
await b.close(); srv.close();
