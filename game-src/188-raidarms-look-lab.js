// ---------- Raid weapons in Kip's paws + their normal-attack effects (Paul, 23 Dec 2026: 'ออกแบบอาวุธที่จะดรอปจาก boss raid ให้ทุกอาชีพ ให้อาวุธมี vfx เวลาโจมตีปกติ') ----------
// Look Lab ?raidarms (Sylvara's set) or ?raidarms=thorn|ember|gale|coral|frost (the other bosses' sets), remembered qc-raidarms, ?noraidarms clears.
// RAIDARMS_LIVE=false until Paul says 'ขึ้นเกมได้'. Live = a raid weapon worn in the cup slot (Battle Journal, Job Gear) shows in Kip's paws and gives its
// effects; without one nothing changes. The set takes the form of the job in use (sword + shield, boomerang, staff, kettle), like its stats already do.
// Shapes and effects: game-src/brewmaster/raid-arms.js (scene.js asks window.__RAIDARMS.family()). Try-out page: raidlab.html.
var RAIDARMS_LIVE=false;
const RAIDARMS=(()=>{const q=location.search+location.hash,m=/[?&#]raidarms(?:=(\w+))?\b/.exec(q),NAMES={/* same names as FAMILIES in raid-arms.js (node tools/qa-raid-next.mjs checks it) */
    silk:['Silkguard','Thornwing','Lunar Spindle','Dew Kettle'],thorn:['Stormhorn Guard','Spinifex Crescent','Stormroot Staff','Greenstorm Kettle'],
    ember:['Cinderplate','Fireflick','Magma Sceptre','Ember Kettle'],gale:['Galeguard','Skyfeather','Tempest Rod','Cloud Kettle'],
    coral:['Reefguard','Shellwing','Tidecrown Staff','Foam Kettle'],frost:['Winterguard','Snowfall Crescent','Hoarfrost Staff','Frostcap Kettle']};
  let lab=null;try{if(/[?&#]noraidarms\b/.test(q))localStorage.removeItem('qc-raidarms');else if(m)localStorage.setItem('qc-raidarms',NAMES[m[1]]?m[1]:'silk');lab=localStorage.getItem('qc-raidarms');}catch(e){}
  if(!NAMES[lab])lab=null;
  const R={NAMES,lab,of:n=>{for(const k in NAMES)if(NAMES[k].includes(n))return k;return null;}};let v=null,t=-1e9;
  /* the family worn now, or null; read half a second at a time (scene.js asks several times a frame) */
  R.family=()=>{if(R.lab)return R.lab;if(!RAIDARMS_LIVE)return null;const n=performance.now();if(n-t<500)return v;t=n;v=null;
    try{const id=S.gearEq&&S.gearEq.cup,g=id&&window.__GEAR&&__GEAR.list.find(x=>x.id===id);if(g)v=R.of(g.name);}catch(e){}return v;};
  window.__RAIDARMS=R;return R;})();
