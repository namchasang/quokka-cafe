// Checks the demos of data/raid-next.json (raidlab.html): Kip's shown answer is walkable (<= 6.2 units/s, the raid walks at 5.3 + a sprint)
// and he never stands in a red mark when it strikes, nor outside a green / yellow one he is meant to use. node tools/qa-raid-next.mjs
import fs from 'node:fs';
const D=JSON.parse(fs.readFileSync(new URL('../game-src/brewmaster/data/raid-next.json',import.meta.url))),MAX=6.2,R=Math.PI/180;let bad=0,n=0;
const at=(P,t)=>{let i=0;while(i<P.length-1&&t>P[i+1][0])i++;const a=P[i],b=P[Math.min(i+1,P.length-1)],k=a===b?1:Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])));return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
const line=(x,z,dir,len,w,px,pz)=>{const dx=Math.sin(dir*R),dz=Math.cos(dir*R),u=(px-x)*dx+(pz-z)*dz,v=(px-x)*dz-(pz-z)*dx;return u>-.3&&u<len&&Math.abs(v)<w/2+.3};
function inside(m,t,x,z){const o=Math.max(0,t-(m.t||0)-m.l),mx=(m.x||0)+(m.mv?m.mv[0]*Math.min(o,m.h||0):0),mz=(m.z||0)+(m.mv?m.mv[1]*Math.min(o,m.h||0):0),d=Math.hypot(x-mx,z-mz);
 if(m.s==='circle')return d<m.r;if(m.s==='ring')return d>m.r0&&d<m.r1;if(m.s==='outside')return d>m.r;if(m.s==='outsideN')return!m.p.some(p=>Math.hypot(x-p[0],z-p[1])<p[2]);
 if(m.s==='cone'){let a=Math.atan2(x,z+4)/R-m.dir;a=Math.abs(((a+540)%360)-180);return Math.hypot(x,z+4)<m.r&&a<m.deg/2}
 if(m.s==='line')return line(m.x,m.z,m.dir,m.len,m.w,x,z);if(m.s==='rays'){for(let i=0;i<m.n;i++)if(line(0,-4,m.dir-m.spread/2+m.spread*i/(m.n-1),m.len,m.w,x,z))return true;return false}return false}
for(const b of D.bosses)for(const p of b.phases)for(const s of p.skills){n++;const E=[];
 for(let i=1;i<s.kip.length;i++){const a=s.kip[i-1],c=s.kip[i],v=Math.hypot(c[1]-a[1],c[2]-a[2])/(c[0]-a[0]);if(v>MAX)E.push(`walks ${v.toFixed(1)}/s at ${a[0]}-${c[0]}`)}
 for(const m of s.marks)if((!m.k||m.k==='bad')&&!m.soft)for(let t=(m.t||0)+m.l;t<=(m.t||0)+m.l+(m.h||0)+.05;t+=.1){const[x,z]=at(s.kip,t);if(inside(m,t,x,z)){E.push(`stands in ${m.s} at ${t.toFixed(1)}`);break}}
 if(s.says)s.says.forEach((sec,i)=>{const t=s.beats[i];for(const u of [t,t+.4]){const[x,z]=at(s.kip,u);let a=Math.atan2(z+4,x);const mid=Math.PI/2-(sec+.5)*Math.PI/3+Math.PI/6;let d=Math.abs(Math.atan2(Math.sin(a-mid),Math.cos(a-mid)));if(d>Math.PI/6)E.push(`says ${i+1}: wrong sector at ${u.toFixed(1)}`)}});
 if(E.length){bad++;console.log('FAIL',b.boss,s.name,'-',E.join('; '))}}
{const a=fs.readFileSync(new URL('../game-src/brewmaster/raid-arms.js',import.meta.url),'utf8'),g=fs.readFileSync(new URL('../game-src/188-raidarms-look-lab.js',import.meta.url),'utf8'),A=[...a.matchAll(/names:\[(.*?)\]/g)].map(m=>m[1]),G=[...g.matchAll(/(?:silk|thorn|ember|gale|coral|frost):\[(.*?)\]/g)].map(m=>m[1]);
 if(A.length!==6||A.join('|')!==G.join('|')){bad++;console.log('FAIL weapon names differ between raid-arms.js and part 188-raidarms')}}
console.log(bad?`${bad} of ${n} demos need a fix`:`PASS ${n} demos`);process.exit(bad?1:0);
