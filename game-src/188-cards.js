// ---------- Card album, deck and card bonuses (Paul, 20 Dec 2026: 'ทำข้อ 5 เต็มระบบ'; numbers from cardlab.html SETS; contract section 12) ----------
// Cards are won in battle (server rolls them, qc_battle_kill) and counted in qc_battle.cards (copies per species) with qc_battle.dust.
// Level comes from copies (server qc_battle_me -> card_lv; same thresholds here as a fallback): normal 1/2/4/7/11, boss 1/2/3/5/7.
// Deck: 3 slots, 4th/5th/6th open at battle level 15/30/45 (proposal). Saved in S.cardDeck (rides the cloud save). Deck bonus per stat <= +15%.
// Album bonus: each different card owned gives +0.5% attack and +0.5% max HP, <= +10% each. The Brewmaster's own character card is always on.
// scene.js reads __CARDS.bonus() (fractions: atk hp regen heal speed cdr taken cost) in combatStats, max, regen, value(3), pace, incoming, skill cost.
// Lives as the 'Cards' tab of the Battle Journal (after Inventory); the journal itself is GM-only for now. Bonuses count for GM or ?cards until Paul says 'ขึ้นเกมได้' (CARDS_PLAYERS). ?nocards = off. Not for sale, not tradeable (no gems, no Flint).
var CARDS_PLAYERS=false;
const CARDS={on:!/[?&#]nocards\b/.test(location.search+location.hash)};
window.__CARDS=CARDS;
if(CARDS.on)(()=>{try{
  const L=(a,b)=>n=>a+(b-a)*(n-1)/4;
  /* id, name, kind, [stat keys], level->percent, where from */
  const T=[
   ['kip_brewmaster','Kip the Brewmaster','hero',['heal'],L(3,8),'Always on for the Brewmaster'],
   ['kip_guardian','Kip the Guardian','hero',['taken'],L(3,8),'Unlocked with the Guardian job'],
   ['kip_ranger','Kip the Ranger','hero',['speed'],L(2,5),'Unlocked with the Ranger job'],
   ['kip_tidemage','Kip the Tide Mage','hero',['cost'],L(3,8),'Unlocked with the Tide Mage job'],
   ['platycrab','Coral-Shell Platycrab','boss',['hp'],L(3,8),'Boss · Salt Lake'],
   ['thorny_strider','Spinifex Thorny-Strider','boss',['regen'],L(3,8),'Boss · Wildflower Plains'],
   ['goanna_fiend','Ironbark Goanna-Fiend','boss',['atk'],L(3,8),'Boss · Old Diggings'],
   ['weaver_spider','Queen Weaver','boss',['cdr'],L(3,8),'Boss · Valley Bridge',  'queen_weaver'],
   ['goanna','Ironbark Goanna-Brute','medium',['taken'],L(2,6),'Elite · Old Diggings'],
   ['scuttler','Outback Sand-Scuttler','common',['speed'],L(1,3),'Salt Lake, Brick Outpost, Plains, Diggings'],
   ['emu','Red-Dirt Scrub-Emu','common',['atk'],L(2,6),'Salt Lake, Plains, Diggings'],
   ['wombat','Spiny Bush-Wombat','common',['hp'],L(2,6),'Salt Lake, Brick Outpost, Plains, Diggings'],
   ['capy_mushroom','Capy Mushroom','common',['regen'],L(2,6),'Mill Lake, Jarrah, Valley Bridge'],
   ['leaf_boar','Leaf Boar','common',['atk'],L(2,6),'Mill Lake, Jarrah, Valley Bridge'],
   ['honeybee','Honeybee','common',['heal'],L(2,6),'Mill Lake, Jarrah, Valley Bridge']
  ].map(r=>({id:r[0],name:r[1],kind:r[2],st:r[3],f:r[4],from:r[5],art:r[6]||r[0]}));
  const LBL={atk:'Attack',hp:'Max HP',regen:'Stamina regen',heal:'Heal power',speed:'Move speed',cdr:'Skill cooldown −',taken:'Damage taken −',cost:'Skill stamina cost −'};
  CARDS.T=T;CARDS.me=null;
  const need=(boss)=>boss?[1,2,3,5,7]:[1,2,4,7,11];
  const lvOf=(c,n)=>{if(CARDS.me&&CARDS.me.card_lv&&CARDS.me.card_lv[c.id]!=null&&n>0)return CARDS.me.card_lv[c.id];const a=need(c.kind==='boss');let l=0;a.forEach((v,i)=>{if(n>=v)l=i+1;});return l;};
  const copies=c=>(CARDS.me&&CARDS.me.cards&&CARDS.me.cards[c.id])||0;
  const kLv=()=>{try{return S.fernRun?.lv||(CARDS.me&&CARDS.me.lv)||1;}catch(e){return 1;}};
  const jobs=()=>{try{return(S.advq&&S.advq.jobs)||{};}catch(e){return{};}};
  const heroOn=c=>c.id==='kip_brewmaster'||!!jobs()[c.id.replace('kip_','').replace('tidemage','tide')];
  const heroLv=()=>Math.max(1,Math.min(5,1+Math.floor(kLv()/10)));
  const lvFor=c=>c.kind==='hero'?(heroOn(c)?heroLv():0):lvOf(c,copies(c));
  const slots=()=>{const l=kLv();return 3+(l>=15?1:0)+(l>=30?1:0)+(l>=45?1:0);};
  const deck=()=>{try{S.cardDeck=(S.cardDeck||[]).filter(id=>T.some(c=>c.id===id&&c.kind!=='hero'));return S.cardDeck.slice(0,slots());}catch(e){return[];}};
  const pct=(c,l)=>Math.round(c.f(l)*10)/10;
  /* fractions per stat; deck and hero capped at 15% each, album adds attack and HP (<=10%) */
  CARDS.bonus=function(){const b={atk:0,hp:0,regen:0,heal:0,speed:0,cdr:0,taken:0,cost:0};
    if(!CARDS.ready())return b;
    const add=c=>{const l=lvFor(c);if(l<1)return;c.st.forEach(k=>{b[k]+=pct(c,l)/100;});};
    const hero=T.find(c=>c.id==='kip_brewmaster');add(hero);
    deck().forEach(id=>add(T.find(c=>c.id===id)));
    Object.keys(b).forEach(k=>{b[k]=Math.min(.15,b[k]);});
    const n=T.filter(c=>c.kind!=='hero'&&copies(c)>0).length;const alb=Math.min(.1,n*.005);b.atk+=alb;b.hp+=alb;
    return b;};
  CARDS.ready=()=>{try{return running&&!VISIT&&(CARDS_PLAYERS||isGM()||/[?&#]cards\b/.test(location.search+location.hash));}catch(e){return false;}};
  async function refresh(){try{if(!AUTH||!AUTH.user)return;const j=await acRpc('qc_battle_me');if(j){CARDS.me=j;render();}}catch(e){}}
  CARDS.refresh=refresh;
  setInterval(()=>{if(CARDS.ready()&&(!CARDS.t||Date.now()-CARDS.t>90000)){CARDS.t=Date.now();refresh();}},4000);
  /* ---------------- the album: a page of the Battle Journal (tab 'Cards' after Inventory, Paul 20 Dec 2026) ---------------- */
  const css=document.createElement('style');css.textContent='.cdw{font-family:Kanit,sans-serif;color:#5a3a1e}.cdw h3{margin:0 0 4px;font-size:20px}.cdw .c_sub{font-size:12.5px;color:#7a5a3c;margin-bottom:8px}.cdw .c_deck{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px}.cdw .c_slot{width:82px;height:62px;border:2px dashed #c8a070;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:11px;text-align:center;background:#fff8ea;background-size:cover;background-position:center;color:#a07c50}.cdw .c_slot.c_lock{background:#efe2cc;color:#b9a07a}.cdw .c_slot.c_f{border-style:solid;color:#fff;text-shadow:0 1px 3px #000;font-weight:600;cursor:pointer}.cdw .c_grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px}.cdw .c_cd{border-radius:12px;border:3px solid var(--b);background:linear-gradient(#fffaf0,var(--a));overflow:hidden;cursor:pointer;position:relative}.cdw .c_cd.c_no{filter:grayscale(.9) brightness(.85);opacity:.75;cursor:default}.cdw .c_cd.c_in{outline:3px solid #2f9f5a}.cdw .c_art{width:100%;aspect-ratio:4/3;background-size:cover;background-position:center top}.cdw .c_cd.c_hero .c_art{aspect-ratio:4/5}.cdw .c_nm{padding:4px 7px 0;font-weight:600;font-size:13px}.cdw .c_st{padding:0 7px;font-size:12px;color:#8a3d12;font-weight:600}.cdw .c_ft{padding:2px 7px 6px;font-size:10.5px;color:#7a5a3c}.cdw .c_lv{position:absolute;top:4px;right:4px;background:#5a3a1e;color:#ffd98a;border-radius:8px;padding:0 6px;font-size:11px}.cdw .c_common{--a:#e8c9a4;--b:#a86a3c}.cdw .c_medium{--a:#dbe6ee;--b:#93a4b3}.cdw .c_boss{--a:#ffe9a8;--b:#e0903a}.cdw .c_hero{--a:#bdeee6;--b:#2f8f8a}.cdw .c_tot{font-size:12.5px;margin:4px 0 8px}';
  css.id='cdStyle';document.head.appendChild(css);
  function html(){const sl=slots(),dk=deck();const me=CARDS.me;
    const b=CARDS.bonus(),tot=Object.keys(b).filter(k=>b[k]>0).map(k=>LBL[k].replace(' \u2212','')+(/\u2212/.test(LBL[k])?' \u2212':' +')+(b[k]*100).toFixed(1).replace(/\.0$/,'')+'%').join(' \u00B7 ');
    let h='<h3>\u{1F0CF} Card album</h3><div class="c_sub">Win cards in battle. Extra copies level a card up by themselves; past Lv 5 a copy becomes Card Dust ('+((me&&me.dust)||0)+'). Tap an owned card to put it in your deck. Cards cannot be sold or traded.</div>';
    if(!(AUTH&&AUTH.user))h+='<div class="c_sub"><strong>Sign in with Google</strong> to collect cards.</div>';
    h+='<div class="c_deck">';for(let i=0;i<6;i++){const c=T.find(x=>x.id===dk[i]);h+=i<sl?(c?'<div class="c_slot c_f" data-rm="'+c.id+'" style="background-image:linear-gradient(#0003,#0006),url(art/cards/'+c.art+'.webp)">'+c.name.split(' ').slice(-2).join(' ')+'<br>Lv '+lvFor(c)+'</div>':'<div class="c_slot">Empty slot</div>'):'<div class="c_slot c_lock">\u{1F512} battle Lv '+[0,0,0,15,30,45][i]+'</div>';}
    h+='</div><div class="c_tot"><strong>Active bonus:</strong> '+(tot||'none yet')+' <span style="color:#a07c50">(deck \u2264 +15% each, album \u2264 +10%)</span></div><div class="c_grid">';
    T.forEach(c=>{const l=lvFor(c),n=copies(c),own=l>0,nx=c.kind==='hero'?null:need(c.kind==='boss')[Math.min(l,4)];
      h+='<div class="c_cd '+'c_'+c.kind+(own?'':' c_no')+(dk.includes(c.id)?' c_in':'')+'" data-c="'+c.id+'"><div class="c_art" style="background-image:url(art/cards/'+c.art+'.webp)"></div>'+(own?'<span class="c_lv">Lv '+l+'</span>':'')+'<div class="c_nm">'+c.name+'</div><div class="c_st">'+LBL[c.st[0]]+(own?(/\u2212/.test(LBL[c.st[0]])?' ':' +')+pct(c,l)+'%':' ?')+'</div><div class="c_ft">'+(c.kind==='hero'?(own?'Job card \u00B7 level follows your battle level':c.from):(own?'Copies '+n+(l<5?' / '+nx:' \u00B7 max')+(dk.includes(c.id)?' \u00B7 in deck':''):c.from))+'</div></div>';});
    h+='</div>';return '<div class="cdw">'+h+'</div>';}
  function render(){if(!CARDS.host||!CARDS.host.isConnected)return;CARDS.host.innerHTML=html();}
  function click(e){const rm=e.target.closest('[data-rm]');if(rm){S.cardDeck=(S.cardDeck||[]).filter(i=>i!==rm.dataset.rm);try{save();}catch(x){}render();return;}
    const cd=e.target.closest('[data-c]');if(!cd)return;const c=T.find(x=>x.id===cd.dataset.c);if(!c||c.kind==='hero'||lvFor(c)<1)return;
    S.cardDeck=S.cardDeck||[];const k=S.cardDeck.indexOf(c.id);if(k>=0)S.cardDeck.splice(k,1);else if(deck().length<slots())S.cardDeck.push(c.id);else{try{toast('Deck full: tap a deck card to take it out',2.2);}catch(x){}return;}
    try{save();}catch(x){}render();}
  /* the journal calls this with its #sheet element when the Cards tab is open */
  CARDS.mount=function(el){try{const rn=el.getRootNode();if(rn&&rn!==document&&!rn.querySelector('#cdStyle')){const c2=css.cloneNode(true);c2.id='cdStyle';rn.appendChild(c2);}}catch(e){}if(CARDS.host!==el){CARDS.host=el;el.addEventListener('click',click);}CARDS.host=el;refresh();render();};
  CARDS.render=render;CARDS.html=html;
}catch(e){console.error('cards',e);}})();
