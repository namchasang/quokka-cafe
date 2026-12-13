// Brick Town layout check (Paul, 13 Dec 2026: 'เชคตึกที่ bricktown ไม่ให้ขวางถนน หรือวางซ้อนกัน'):
//   python3 tools/qa-hooks.py && node tools/qa-brick-layout.mjs [outdir]
// Q='&goldst' checks the gold-rush look. Builds Brick Town in __t.html?brick and checks every building (walls, and verandahs over the footpath) against the other buildings,
// the street carriageways (verandah posts may stand on the footpath, never on the road), the lanes, and the Mine Kit pieces. Prints overlaps.
import { chromium } from 'playwright'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');const out=process.argv[2]||'/tmp/bricklayout';fs.mkdirSync(out,{recursive:true});
const srv = http.createServer((q, r) => { let p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(fs.readFileSync(p)); }).listen(0);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-proxy-server', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message));
await pg.route(u => !u.hostname.endsWith('localhost') && u.hostname !== '127.0.0.1', r => r.abort());
await pg.addInitScript(() => { try { localStorage.setItem('qc-gfx', 'medium'); localStorage.setItem('qc-radio-tip', '1'); } catch (e) { } });
await pg.goto(`http://127.0.0.1:${srv.address().port}/__t.html?brick${process.env.Q||""}`, { waitUntil: 'commit', timeout: 120000 });
await pg.waitForFunction(() => window.__t && window.__t.ev("typeof IBMAP!=='undefined'&&IBMAP.done"), null, { timeout: 300000, polling: 2000 });
await pg.evaluate(() => { const T = window.__t; T.ev("try{localStorage.removeItem('qc-slot1')}catch(e){}"); T.startGame({}); T.ev("dlgQ=[];dlgDone=null;ui.dlg.hidden=true;"); });
await pg.waitForTimeout(3000);
const ev = s => pg.evaluate(x => window.__t.ev(x), s);
await ev("tripEnsure('brk')"); await pg.waitForTimeout(3000);
const R = JSON.parse(await ev(`(()=>{const B=__BRICK2,VD={goldfields:2.1,goldhotel:2.1,goldhall:2.1};const rects=[];
  B.BODY.forEach((o,i)=>{const r=o.rot||0,q=Math.abs(Math.sin(r))>.5,f=Math.cos(r)<0?-1:1;let x0=-o.w/2,x1=o.w/2,z0=-o.d/2,z1=o.d/2;const wall=[x0,z0,x1,z1];
    const vd=VD[o.style]||(o.verandah?1.8:0);let v=[x0,z0,x1,z1+vd];if(o.cornerSide==='l')v[0]-=vd;if(o.cornerSide==='r')v[2]+=vd;
    const T=a=>{let [a0,b0,a1,b1]=a;if(q){[a0,b0,a1,b1]=[b0,a0,b1,a1];}const X=[a0*f,a1*f].sort((m,n)=>m-n),Z=[b0*f,b1*f].sort((m,n)=>m-n);if(q){/* 90 deg turns: z->x */}return[o.x+X[0],o.z+Z[0],o.x+X[1],o.z+Z[1]];};
    rects.push({i,n:o.sign||o.style,wall:T(wall),ver:T(v)});});
  const hit=(a,b,m)=>a[0]<b[2]-m&&a[2]>b[0]+m&&a[1]<b[3]-m&&a[3]>b[1]+m;
  const segD=(x,z,p,q)=>{const dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t);};
  const rectRoad=(r,L,h)=>{for(let x=r[0];x<=r[2]+1e-6;x+=.25)for(let z=r[1];z<=r[3]+1e-6;z+=.25)for(let k=1;k<L.length;k++)if(segD(x,z,L[k-1],L[k])<h)return[+x.toFixed(1),+z.toFixed(1)];return null;};
  const out=[];
  for(let a=0;a<rects.length;a++)for(let c=a+1;c<rects.length;c++){const A=rects[a],C=rects[c];if(hit(A.ver,C.wall,.02)||hit(A.wall,C.ver,.02)||hit(A.wall,C.wall,.02))out.push('overlap: '+A.n+' x '+C.n);}
  rects.forEach(A=>{B.ROADS.street.forEach(L=>{const p=rectRoad(A.wall,L,2.82);if(p)out.push('walls on street/footpath: '+A.n+' '+p);const q=rectRoad(A.ver,L,1.62);if(q)out.push('verandah on carriageway: '+A.n+' '+q);});
    B.ROADS.lane.forEach(L=>{const p=rectRoad(A.ver,L,1.35);if(p)out.push('on lane: '+A.n+' '+p);});
    (B.MK.solids||[]).forEach(s=>{const cx=Math.max(A.ver[0],Math.min(s[0],A.ver[2])),cz=Math.max(A.ver[1],Math.min(s[1],A.ver[3]));if(Math.hypot(cx-s[0],cz-s[1])<s[2])out.push('mine piece in '+A.n+' at '+s[0].toFixed(1)+','+s[1].toFixed(1));});});
  return JSON.stringify({n:rects.length,out,rects:rects.map(r=>r.n+' '+r.ver.map(v=>v.toFixed(1)).join(','))});})()`));
console.log('buildings', R.n); console.log(R.out.length ? R.out.join('\n') : 'no overlaps'); if (process.env.V) console.log(R.rects.join('\n'));
/* shots: main street from the camera's side, and from above */
await ev("(()=>{const _c=updateCamera;updateCamera=function(a,b){_c(a,b);if(window.__OV){camera.position.set(...__OV.p);camera.lookAt(...__OV.t);}};})()");
const C = JSON.parse(await ev('JSON.stringify([__BRICK2.CX,__BRICK2.CZ])'));
const shots = [['street_west', [C[0] - 54, 4.5, 6], [C[0] - 20, 4, 6]], ['street_east', [C[0] + 2, 5, 6], [C[0] - 34, 4, 6]], ['crossroads', [C[0] - 12, 9, 2], [C[0] - 28, 4, 8]], ['hall', [C[0] - 26, 6, 4], [C[0] - 31, 5, -6]], ['game_view', [C[0] - 30, 15, 19.5], [C[0] - 30, 1.5, 5.5]], ['game_view2', [C[0] - 16, 15, 19.5], [C[0] - 16, 1.5, 5.5]]];
for (const [n, p, t] of shots) { await ev(`player.x=${t[0]};player.z=${t[2]};window.__OV={p:${JSON.stringify(p)},t:${JSON.stringify(t)}};dlgQ=[];ui.dlg.hidden=true;S.time=600;`); await pg.waitForTimeout(4500); await pg.screenshot({ path: path.join(out, n + '.png') }); }
console.log('errs', JSON.stringify(errs.slice(0, 6))); await b.close(); srv.close();
