// Raid weapons (Paul, 23 Dec 2026: 'ออกแบบอาวุธที่จะดรอปจาก boss raid ให้ทุกอาชีพ ให้อาวุธมี vfx เวลาโจมตีปกติ').
// One family per raid boss, four forms per family: the weapon in Kip's hand always takes the form of the job he is using.
// Everything is sculpted in code (no files to load): raid-forge.js = materials and sculpting, raid-smith.js = the models, raid-elements.js = the
// normal-attack effects by element. A new raid boss needs an entry in FAMILIES, its models in raid-smith.js and its element in raid-elements.js.
// Used by scene.js (the game) and raidlab.html (the Look Lab page).
import {createForge} from './raid-forge.js?b10';
import {sculpt} from './raid-smith.js?b10';
import {createArmsFx as elements} from './raid-elements.js?b10';
export const FAMILIES={
 silk:{boss:'Sylvara',names:['Silkguard','Thornwing','Lunar Spindle','Dew Kettle'],style:0,
  body:0x6a45a0,deep:0x2c1a48,trim:0xf2c266,pale:0xf8e9f4,a:0xc77dff,b:0x7dffd6,lite:0xfff0ff},
 thorn:{boss:'Thorny-Strider',names:['Stormhorn Guard','Spinifex Crescent','Stormroot Staff','Greenstorm Kettle'],style:1,
  body:0x7d6a3c,deep:0x3c3420,trim:0xc9ae62,pale:0xe6e6b4,a:0x3df08a,b:0xc8ff5a,lite:0xf2ffd8},
 ember:{boss:'Goanna-Fiend',names:['Cinderplate','Fireflick','Magma Sceptre','Ember Kettle'],style:2,
  body:0x6a4a42,deep:0x2a1a1a,trim:0xf0b040,pale:0xffdf9a,a:0xff6a1e,b:0xffd54a,lite:0xfff3c8},
 gale:{boss:'Vaelwing',names:['Galeguard','Skyfeather','Tempest Rod','Cloud Kettle'],style:3,
  body:0x4478bc,deep:0x1f3a6a,trim:0xe3ebf2,pale:0xf6fbff,a:0x3fd2ff,b:0xc8f8ff,lite:0xffffff},
 coral:{boss:'Maristelle',names:['Reefguard','Shellwing','Tidecrown Staff','Foam Kettle'],style:4,
  body:0xe8667f,deep:0x2a6f84,trim:0xf6d79a,pale:0xfff0e8,a:0x35e0d6,b:0xffa6c0,lite:0xf4fffb},
 frost:{boss:'Old Hoarfrost',names:['Winterguard','Snowfall Crescent','Hoarfrost Staff','Frostcap Kettle'],style:5,
  body:0x7cb0e0,deep:0x2f4f86,trim:0xe6f1ff,pale:0xffffff,a:0x3a9df0,b:0xa8e4ff,lite:0xeefaff}
};
export const familyOf=name=>{for(const k in FAMILIES)if(FAMILIES[k].names.includes(name))return k;return null};

const JOBFORM=['sword','boomerang','staff','kettle'];

/* ---------- models: one geometry per family + form, built when first needed (0.03-0.3 s each) and shared by every Kip on screen ---------- */
export function createArmory(T,{detail=1}={}){
 const forge=createForge(T,detail),cache=new Map();
 function geo(fam,form){const k=fam+':'+form;let g=cache.get(k);if(!g){const s=forge.sculptor();sculpt(s.K,fam,form);cache.set(k,g=s.done(form!=='gem'))}return g}
 const material=fam=>forge.material(FAMILIES[fam]);
 function make(fam,form){const g=new T.Group(),m=new T.Mesh(geo(fam,form),material(fam));m.castShadow=form!=='crest'&&form!=='gem';g.add(m);g.name='raid-'+fam+'-'+form;g.traverse(x=>{x.__pxSkip=1;x.__islKeep=1});return g}
 return {make,geo,material,pics:forge.pics,pulse(t){forge.clock.value=t%600},
  /* how much daylight falls on the metal (1 = noon) and its colour; what glows keeps glowing */
  light(day,c){forge.day.value=day;if(c)forge.tint.value.set(c)},
  dispose(){cache.forEach(g=>g.dispose());cache.clear();forge.dispose()}};
}

/* Where each form sits on Kip 2 (units of his arm groups: the paw is at 0,-.135,0). arm 0 = left, 1 = right. */
export const GRIP={
 sword:{arm:1,p:[.01,-.15,.03],r:[1.5,1.35,0],s:.95},
 shield:{arm:0,p:[-.045,-.13,.075],r:[.62,-.42,0],s:.84},
 boomerang:{arm:1,p:[.05,-.16,.05],r:[1.15,1.25,-.5],s:1.05},
 staff:{arm:1,p:[.035,-.145,.02],r:[.95,.75,.1],s:1},
 kettle:{arm:1,p:[.03,-.225,.1],r:[.95,-.9,0],s:1.08}
};
/* put the family's weapon for `job` into an actor's paws; call it every frame, it only works when something changed */
export function createWielder(T,armory){
 const worn=new Map();
 return {
  wear(actor,job,fam,hide=false){
   let w=worn.get(actor);
   if(!fam){if(w&&w.key){w.parts.forEach(g=>g.parent&&g.parent.remove(g));w.key=null;w.parts=[]}return null}
   if(!w)worn.set(actor,w={key:null,parts:[]});
   const key=fam+job;
   if(w.key!==key){
    w.parts.forEach(g=>g.parent&&g.parent.remove(g));w.parts=[];w.key=key;
    for(const form of job===0?['sword','shield']:[JOBFORM[job]]){
     const G=GRIP[form],m=armory.make(fam,form);m.position.set(...G.p);m.rotation.set(...G.r);m.scale.setScalar(G.s);
     actor.arms[G.arm].add(m);w.parts.push(m);
    }
   }
   w.parts[0].visible=!hide;return w;
  },
  drop(actor){this.wear(actor,0,null);worn.delete(actor)},clear(){for(const a of [...worn.keys()])this.drop(a)}
 };
}

export const createArmsFx=o=>elements({...o,FAMILIES});
