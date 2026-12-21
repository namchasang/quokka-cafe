import {queen} from '../game-src/brewmaster/sylvara.js';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const T=createRequire(import.meta.url)('../three.min.js'),q=queen(T);
const nodes=[],ids=new Map();
q.root.traverse(o=>{ids.set(o,nodes.length);nodes.push({name:o.name||'Sylvara',p:ids.get(o.parent)??-1,x:o.position.toArray(),s:o.scale.toArray(),r:o.rotation.toArray().slice(0,3),keys:[]})});
for(const {o,c,type} of q.parts)Object.assign(nodes[ids.get(o)],{c,type});
for(let f=0;f<=300;f+=4){
 q.pose(f/60,{moving:f>=60&&f<156},f>=156&&f<=228?{tele:72,t:228-f}:null,Math.max(0,(f-240)/60));
 for(const [o,i] of ids)if(/^(Hip|Knee|Mask|Abdomen|Thorax)/.test(o.name))nodes[i].keys.push([f,o.position.toArray(),o.rotation.toArray().slice(0,3)])
}
fs.writeFileSync('sylvara-rig.json',JSON.stringify(nodes))
