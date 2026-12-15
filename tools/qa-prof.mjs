// Scratch: CPU profile (CDP) while Kip walks a loop on Rottnest. python3 tools/qa-hooks.py && node tools/__qa-prof.mjs [query] [out.json]
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const q = process.argv[2] || '', outf = process.argv[3] || '/tmp/prof.json';
const srv = http.createServer((r, s) => { let p = path.join(root, decodeURIComponent(r.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.webp') ? 'image/webp' : p.endsWith('.json') ? 'application/json' : p.endsWith('.mp3') ? 'audio/mpeg' : 'text/javascript' }); s.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 960, height: 540 } });
await pg.addInitScript(() => { try { localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html${q}`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 400000, polling: 2000 });
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
await pg.evaluate(() => { const T = window.__t; T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(8000);
const cdp = await pg.context().newCDPSession(pg);
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
// instrument: per-call timing of key calls
await ev(`window.__T={};const W=(o,k,n)=>{const f=o[k];o[k]=function(){const a=performance.now();const r=f.apply(this,arguments);const d=performance.now()-a;const t=window.__T[n]=window.__T[n]||{n:0,sum:0,max:0,over20:0};t.n++;t.sum+=d;if(d>t.max)t.max=d;if(d>20)t.over20++;return r;};};
 W(renderer,'render','render');W(IBMAP.I,'update','islandUpdate');try{W(IBMAP.I.E.fol,'update','folUpdate');}catch(e){}try{W(IBMAP.I.E.life,'update','lifeUpdate');}catch(e){}`);
await cdp.send('Profiler.start');
const t0 = Date.now();
while (Date.now() - t0 < 40000) {
  const k = ((Date.now() - t0) / 1000);
  await ev(`(()=>{const k=${k};const a=k*0.35;const R=25;player.x=-20+Math.cos(a)*R*2;player.z=8+Math.sin(a)*R;})()`);
  await pg.waitForTimeout(250);
}
const { profile } = await cdp.send('Profiler.stop');
const T = await ev('JSON.stringify(window.__T)');
const self = new Map(); const nodes = new Map(profile.nodes.map(n => [n.id, n]));
const dt = profile.timeDeltas; let tot = 0;
profile.samples.forEach((id, i) => { const n = nodes.get(id), cf = n.callFrame; const key = cf.functionName + ' ' + cf.url.split('/').pop() + ':' + cf.lineNumber; self.set(key, (self.get(key) || 0) + dt[i]); tot += dt[i]; });
const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => [k, +(v / 1000).toFixed(0) + 'ms', +(100 * v / tot).toFixed(1) + '%']);
fs.writeFileSync(outf, JSON.stringify({ T: JSON.parse(T), top }, null, 1));
console.log(T); top.forEach(r => console.log(r.join('  ')));
await b.close(); srv.close();
