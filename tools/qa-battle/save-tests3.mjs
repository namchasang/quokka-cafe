// (1) fractional cafe wallet -> store() float error; (2) journal-only session regenerates stamina in real frames. node tests3.mjs
import { boot, pageHelpers } from './save-lib.mjs';
const H = await boot();
for (const coins of [100.2, 100.7, 37.4]) { const { pg } = await H.open({ z: 'tgorge', lv: 22, cfg: { coins } }); await pg.addScriptTag({ content: pageHelpers });
  console.log('cafe coins ' + coins + ' -> ' + JSON.stringify(await pg.evaluate(() => { window.__killOne(window.__BQA.foes.find(f => f.k === 0)); return { fails: window.__storeFails.map(f => f.msg + ' :: ' + f.why), exits: window.__exits, Scoins: window.__S.coins } }))); await pg.close(); }
{ const { pg } = await H.open({ z: 'island', lv: 22, cfg: { journalOnly: 1, stamina: 30 } });
  const e0 = await pg.evaluate(() => { window.__world.paused = () => false; return window.__BQA.energy }); await pg.waitForTimeout(4000);
  console.log('journal-only, real frames (no step() from QA): energy at mount ' + e0 + ' -> after 4 s ' + JSON.stringify(await pg.evaluate(() => { const e = window.__BQA.energy; window.__S.stamina = 12; window.__game.flush(); return { energy: e, cafeStaminaWas: 12, cafeStaminaAfterFlush: window.__S.stamina } }))); await pg.close(); }
await H.close();
