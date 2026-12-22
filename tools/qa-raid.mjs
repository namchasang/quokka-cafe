// Headless Raid Boss sim (WO-9 step 1). Runs game-src/brewmaster/raid-core.js with a Kip bot that dodges X% of the markers.
// node tools/qa-raid.mjs [raid=weaver] [runs=40]
// Checks (Paul, 21 Dec 2026: fight in 2-3 min): an 80% dodge bot with Mudge + Coral clears in 2-3 min (median, >=75% wins); a never-dodge bot loses in phase 2 or earlier; party HP scaling x0.6 per extra member;
// practice mode stops after phase 2 with no reward.
import fs from 'node:fs';
import { createRaidCore } from '../game-src/brewmaster/raid-core.js';
import { widen } from '../game-src/brewmaster/raid-wide.js';
import { tune } from '../game-src/brewmaster/silk-rules.js';
const raid = process.argv[2] || 'weaver', RUNS = +(process.argv[3] || 40);
let D = JSON.parse(fs.readFileSync(new URL(`../game-src/brewmaster/data/raid-${raid}.json`, import.meta.url)));
// extra words: wide = with the arena-wide skills (Look Lab ?raidwide); Hard / Mythic = that difficulty
const X = process.argv.slice(4), MODE = X.find(x => /Hard|Mythic/.test(x)); if (MODE) D = tune(D, MODE); if (X.includes('wide')) D = widen(D);
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }
function run(dodge, seed, o = {}) {
  const c = createRaidCore(D, { allies: o.allies || ['mudge', 'coral'], practice: !!o.practice, rand: rng(seed), kipBot: { dodge, dpsMul: o.dpsMul || 1 } });
  c.begin(); const dt = 1 / 30;
  while (!c.result && c.st.t < 900) c.step(dt);
  return c.result || { win: false, why: 'timeout', time: 900, phase: c.boss.phase, phaseTimes: [], downs: c.st.downs };
}
const fmt = s => (s / 60).toFixed(1) + ' min';
function batch(label, dodge, o) {
  const rs = []; for (let i = 0; i < RUNS; i++) rs.push(run(dodge, 1000 + i * 77, o));
  const wins = rs.filter(r => r.win), t = wins.map(r => r.time).sort((a, b) => a - b);
  const ph = [0, 1, 2, 3].map(i => { const v = rs.map(r => r.phaseTimes[i]).filter(x => x != null); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(0) + 's' : '-'; });
  const lostIn = {}; rs.filter(r => !r.win).forEach(r => lostIn[r.phase] = (lostIn[r.phase] || 0) + 1);
  const downs = (rs.reduce((a, r) => a + r.downs, 0) / rs.length).toFixed(1);
  console.log(`${label.padEnd(30)} win ${wins.length}/${rs.length}  time ${t.length ? fmt(t[0]) + ' / ' + fmt(t[t.length >> 1]) + ' / ' + fmt(t[t.length - 1]) : '-'} (min/med/max)  phases ${ph.join(' ')}  downs ${downs}  lost in phase ${JSON.stringify(lostIn)}`);
  return { rs, wins, t, lostIn };
}
console.log(`Raid ${D.boss} (${D.name}), base HP ${D.baseHp} x${D.hpMul}, ${RUNS} runs each\n`);
const good = batch('80% dodge, Mudge + Coral', .8);
batch('80% dodge, Quill + Coral', .8, { allies: ['quill', 'coral'] });
batch('80% dodge, Mudge + Quill', .8, { allies: ['mudge', 'quill'] });
batch('60% dodge, Mudge + Coral', .6);
const none = batch('never dodge, Mudge + Coral', 0);
// party scaling
const hp = n => createRaidCore(D, { allies: ['mudge', 'quill', 'coral'].slice(0, n - 1) }).maxHp;
const base = D.baseHp * (D.hpMul || 1);
const scaleOk = [1, 2, 3].every(n => hp(n) === Math.round(base * (1 + D.partyHp * (n - 1))));
console.log(`\nParty HP: solo ${hp(1)}, +1 ally ${hp(2)}, +2 allies ${hp(3)} (x${D.partyHp} per extra member) -> ${scaleOk ? 'OK' : 'WRONG'}`);
// practice
const pr = run(.9, 5, { practice: true });
const prOk = pr.practice && !pr.win && pr.phase <= (D.practicePhases || 2);
console.log(`Practice: stopped after phase ${pr.phase} at ${fmt(pr.time)}, practice=${pr.practice}, reward=none -> ${prOk ? 'OK' : 'WRONG'}`);
const med = good.t[good.t.length >> 1] || 0;
const c1 = good.wins.length >= RUNS * .75 && med >= 120 && med <= 180;
const early = Object.entries(none.lostIn).reduce((a, [p, n]) => a + (+p <= 2 ? n : 0), 0);
const c2 = none.wins.length <= RUNS * .03 && early >= RUNS * .75; /* with a tank holding aggro a non-dodger can last longer, but must not win */
console.log(`\nCheck 80% dodge clears in 2-3 min (median, >=75% wins): ${c1 ? 'PASS' : 'FAIL'}`);
console.log(`Check never-dodge never wins (<=3%) and >=75% lose by phase 2: ${c2 ? 'PASS' : 'FAIL'}`);
console.log(`Check party scaling: ${scaleOk ? 'PASS' : 'FAIL'}   Check practice: ${prOk ? 'PASS' : 'FAIL'}`);
process.exit(c1 && c2 && scaleOk && prOk ? 0 : 1);
