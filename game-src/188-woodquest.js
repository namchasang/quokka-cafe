// ---------- Side quest 'What Wood Builds' (Paul, 14 Dec 2026: 'ควรมีเควสบอกว่า ไอเทมไหนบ้างที่สร้างโดยใช้ไม้ได้') ----------
// Marlo (by her camper van) explains what the wood from the camp builds in the Island Builder: every house (8 wood) and every shop or
// business on land (1 wood per 500 coins of its price, at least 4); boats, paths, roads, trees, props and decor need none; shops need
// bricks too once Kip has met Ruby in Brick Town. Steps: ask Marlo, have 8 wood, build a house, build a shop. Moved on only by this part.
// '🪵 What does wood build?' at Marlo is always there to read the list again. ?nowoodq = off, window.__WOODQ
(()=>{if(/[?&#]nowoodq\b/.test(location.search+location.hash))return;
  const ID='woodbuild',W=()=>{S.wq=S.wq||{};return S.wq;},wood=()=>{try{return Math.max(0,+localStorage.getItem('qc-wood')||0);}catch(e){return S.wood||0;}};
  const marlo=()=>{try{const C=window.__CAMPFISH;return C&&C.npc?[C.npc.x,C.npc.z]:null;}catch(e){return null;}};
  const hut=()=>{try{const p=IW(-3.6,-.6);return[p.x,p.z];}catch(e){return null;}};
  const cnt=()=>{try{const D=IBMAP.doc;if(!D)return null;return{h:(D.bld||[]).length,b:(D.biz||[]).filter(o=>!/boat|ferry|jetski|kayak|sup/i.test(o.t||'')).length};}catch(e){return null;}};
  const LIST=[{who:'Marlo',text:'Wood from the camp builds things in the Island Builder. Here’s the list, love.'},
    {who:'Marlo',text:'🏠 Every house and holiday cottage: 8 wood each.'},
    {who:'Marlo',text:'🏪 Every shop, café, kiosk or business on land: 1 wood for each 500 coins of its price, never less than 4. Once you’ve met Ruby in Brick Town, shops want bricks too.'},
    {who:'Marlo',text:'🌳 Trees, 🛤️ paths, roads, benches, lamps, signs and boats need no wood at all, only builder money.'},
    {who:'Marlo',text:'Chop a camp tree for 2 wood (each tree once a day). The Island Builder shows the 🪵 cost before you place anything.'}];
  const Q={id:ID,title:'What Wood Builds',giver:'Marlo',coins:70,zone:'island',mood:'heart',
    desc:'Marlo knows which things in the Island Builder are made with wood: houses (8 wood) and shops on land (1 wood per 500 coins, at least 4). Get some wood, then build a house and a shop.',
    steps:[{l:'Ask Marlo what wood builds (by her camper van)',tp:marlo},{l:'Have 8 wood (chop camp trees at Serpentine Falls)',tp:marlo},{l:'Build a house with wood (🏗️ Island Builder)',tp:hut},{l:'Build a shop with wood (🏗️ Island Builder)',tp:hut}],
    outro:'Marlo grins: “Told you, timber makes a town.” Houses take 8 wood, shops 1 per 500 coins.'};
  Q.steps.forEach(s=>{s.zone='island';s.chk=()=>false;});SIDEQ.push(Q);
  thLoad({'What Wood Builds':'ไม้สร้างอะไรได้บ้าง','🪵 What does wood build? · Marlo':'🪵 ไม้สร้างอะไรได้บ้าง · Marlo',
    'Ask Marlo what wood builds (by her camper van)':'ถาม Marlo ว่าไม้สร้างอะไรได้บ้าง (ข้างรถแคมป์ของเธอ)','Have 8 wood (chop camp trees at Serpentine Falls)':'มีไม้ 8 ท่อน (ตัดต้นไม้ที่แคมป์ Serpentine Falls)',
    'Build a house with wood (🏗️ Island Builder)':'สร้างบ้านด้วยไม้ (🏗️ Island Builder)','Build a shop with wood (🏗️ Island Builder)':'สร้างร้านด้วยไม้ (🏗️ Island Builder)',
    'Wood from the camp builds things in the Island Builder. Here’s the list, love.':'ไม้จากแคมป์เอาไปสร้างของใน Island Builder ได้ นี่รายการจ้ะ',
    '🏠 Every house and holiday cottage: 8 wood each.':'🏠 บ้านและบ้านพักตากอากาศทุกหลัง: หลังละ 8 ท่อน',
    '🏪 Every shop, café, kiosk or business on land: 1 wood for each 500 coins of its price, never less than 4. Once you’ve met Ruby in Brick Town, shops want bricks too.':'🏪 ร้าน คาเฟ่ คีออสก์ หรือธุรกิจบนบกทุกแบบ: ใช้ไม้ 1 ท่อนต่อราคา 500 เหรียญ อย่างน้อย 4 ท่อน พอเจอ Ruby ที่ Brick Town แล้ว ร้านจะใช้อิฐด้วย',
    '🌳 Trees, 🛤️ paths, roads, benches, lamps, signs and boats need no wood at all, only builder money.':'🌳 ต้นไม้ 🛤️ ทางเดิน ถนน ม้านั่ง เสาไฟ ป้าย และเรือ ไม่ใช้ไม้เลย ใช้แค่เงินในโหมดสร้าง',
    'Chop a camp tree for 2 wood (each tree once a day). The Island Builder shows the 🪵 cost before you place anything.':'ตัดต้นไม้ที่แคมป์ได้ 2 ท่อน (ต้นละครั้งต่อวัน) Island Builder จะบอกจำนวน 🪵 ก่อนวางทุกครั้ง'});
  const talk=()=>say(LIST,()=>{W().told=1;try{save();}catch(e){}});
  const _bt=buildTargets;buildTargets=function(){const T=_bt.apply(this,arguments);try{if(zoneOf(player.x)==='island'){const m=marlo();if(m)T.push({x:m[0]+1.2,z:m[1]+.4,r:1.8,label:'🪵 What does wood build? · Marlo',act:talk});}}catch(e){}return T;};
  const done=[()=>!!W().told,()=>wood()>=8||W().b0!=null,()=>{const c=cnt();if(!c)return false;if(W().h0==null){W().h0=c.h;W().b0=c.b;return false;}return c.h>W().h0;},()=>{const c=cnt();return !!c&&W().b0!=null&&c.b>W().b0;}];
  setInterval(()=>{try{if(!running||VISIT)return;S.sq=S.sq||{};let i=S.sq[ID]||0;if(i>=Q.steps.length)return;let moved=false;
    while(i<Q.steps.length&&done[i]()){i++;moved=true;}if(i>=2)done[2]();if(!moved)return;S.sq[ID]=i;
    if(i>=Q.steps.length){const pay=rw(Q.coins);S.coins+=pay;if(S.track==='sq_'+ID)S.track=null;if(!overlay&&!dlgOpen())say([{who:'💛 Side quest complete',text:Q.title+' · +'+pay+' coins. '+Q.outro}]);else toast('Side quest complete: '+Q.title+' · +'+pay,3);}
    save();}catch(e){}},1500);
  const _tg=sqTarget;sqTarget=function(id){if(id!==ID)return _tg.apply(this,arguments);const s=Q.steps[(S.sq&&S.sq[ID])||0];const P=s&&s.tp();return P?{x:P[0],z:P[1],label:s.l}:null;};
  window.__WOODQ=Q;
})();
