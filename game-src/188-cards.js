// ---------- Card album, deck and card bonuses (Paul, 20 Dec 2026: 'ทำข้อ 5 เต็มระบบ'; numbers from cardlab.html SETS; contract section 12) ----------
// Cards are won in battle (server rolls them, qc_battle_kill) and counted in qc_battle.cards (copies per species) with qc_battle.dust.
// Level comes from copies (server qc_battle_me -> card_lv; same thresholds here as a fallback): normal 1/2/4/7/11, boss 1/2/3/5/7.
// Deck: 3 slots, 4th/5th/6th open at battle level 15/30/45 (proposal). Saved in S.cardDeck (rides the cloud save). Deck bonus per stat <= +15%.
// Album bonus: each different card owned gives +0.5% attack and +0.5% max HP, <= +10% each. The Brewmaster's own character card is always on.
// scene.js reads __CARDS.bonus() (fractions: atk hp regen heal speed cdr taken cost) in combatStats, max, regen, value(3), pace, incoming, skill cost.
// Visible to GM or ?cards until Paul says 'ขึ้นเกมได้' (CARDS_PLAYERS). ?nocards = off. Not for sale, not tradeable (no gems, no Flint).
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
  async function refresh(){try{if(!AUTH||!AUTH.user)return;const j=await acRpc('qc_battle_me');if(j){CARDS.me=j;if(CARDS.ovOn)render();}}catch(e){}}
  CARDS.refresh=refresh;
  setInterval(()=>{if(CARDS.ready()&&(!CARDS.t||Date.now()-CARDS.t>90000)){CARDS.t=Date.now();refresh();}},4000);
  /* ---------------- the album ---------------- */
  const css=document.createElement('style');css.textContent='#cdOv{position:fixed;inset:0;z-index:73;display:none;align-items:center;justify-content:center;background:rgba(30,25,15,.45)}#cdOv.on{display:flex}#cdOv .c{width:min(860px,96vw);max-height:92vh;overflow:auto;background:#fdf6e7;border:4px solid #a8703f;border-radius:18px;padding:12px 14px;box-shadow:0 6px 0 #6e4220;font-family:Kanit,sans-serif;color:#5a3a1e;scrollbar-width:none}#cdOv .c::-webkit-scrollbar{display:none}#cdOv h3{margin:0 0 4px;font-size:20px}#cdOv .sub{font-size:12.5px;color:#7a5a3c;margin-bottom:8px}#cdOv .deck{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px}#cdOv .slot{width:82px;height:62px;border:2px dashed #c8a070;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:11px;text-align:center;background:#fff8ea;background-size:cover;background-position:center;color:#a07c50}#cdOv .slot.lock{background:#efe2cc;color:#b9a07a}#cdOv .slot.f{border-style:solid;color:#fff;text-shadow:0 1px 3px #000;font-weight:600}#cdOv .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px}#cdOv .cd{border-radius:12px;border:3px solid var(--b);background:linear-gradient(#fffaf0,var(--a));overflow:hidden;cursor:pointer;position:relative}#cdOv .cd.no{filter:grayscale(.9) brightness(.85);opacity:.75;cursor:default}#cdOv .cd.in{outline:3px solid #2f9f5a}#cdOv .art{height:88px;background-size:cover;background-position:center}#cdOv .nm{padding:4px 7px 0;font-weight:600;font-size:13px}#cdOv .st{padding:0 7px;font-size:12px;color:#8a3d12;font-weight:600}#cdOv .ft{padding:2px 7px 6px;font-size:10.5px;color:#7a5a3c}#cdOv .lv{position:absolute;top:4px;right:4px;background:#5a3a1e;color:#ffd98a;border-radius:8px;padding:0 6px;font-size:11px}#cdOv .common{--a:#e8c9a4;--b:#a86a3c}#cdOv .medium{--a:#dbe6ee;--b:#93a4b3}#cdOv .boss{--a:#ffe9a8;--b:#e0903a}#cdOv .hero{--a:#bdeee6;--b:#2f8f8a}#cdOv button.x{float:right;font:inherit;border:2px solid #a8703f;background:#fff;border-radius:10px;padding:2px 12px;cursor:pointer}#cdOv .tot{font-size:12.5px;margin:4px 0 8px}';
  document.head.appendChild(css);
  const ov=document.createElement('div');ov.id='cdOv';ov.setAttribute('data-notr','');document.body.appendChild(ov);
  const mark={common:'COMMON',medium:'ELITE',boss:'BOSS',hero:'CHARACTER'};
  function render(){const sl=slots(),dk=deck();const me=CARDS.me;
    const b=CARDS.bonus(),tot=Object.keys(b).filter(k=>b[k]>0).map(k=>LBL[k].replace(' −','')+(/−/.test(LBL[k])?' −':' +')+(b[k]*100).toFixed(1).replace(/\.0$/,'')+'%').join(' · ');
    let h='<button class="x" data-x="1">✕</button><h3>🃏 Card album</h3><div class="sub">Win cards in battle. Extra copies level a card up by themselves; past Lv 5 a copy becomes Card Dust ('+((me&&me.dust)||0)+'). Tap an owned card to put it in your deck. Cards cannot be sold or traded.</div>';
    if(!(AUTH&&AUTH.user))h+='<div class="sub"><b>Sign in with Google</b> to collect cards.</div>';
    h+='<div class="deck">';for(let i=0;i<6;i++){const c=T.find(x=>x.id===dk[i]);h+=i<sl?(c?'<div class="slot f" data-rm="'+c.id+'" style="background-image:linear-gradient(#0003,#0006),url(art/cards/'+c.art+'.webp)">'+c.name.split(' ').slice(-2).join(' ')+'<br>Lv '+lvFor(c)+'</div>':'<div class="slot">Empty slot</div>'):'<div class="slot lock">🔒 battle Lv '+[0,0,0,15,30,45][i]+'</div>';}
    h+='</div><div class="tot"><b>Active bonus:</b> '+(tot||'none yet')+' <span style="color:#a07c50">(deck ≤ +15% each, album ≤ +10%)</span></div><div class="grid">';
    T.forEach(c=>{const l=lvFor(c),n=copies(c),own=l>0,nx=c.kind==='hero'?null:need(c.kind==='boss')[Math.min(l,4)];
      h+='<div class="cd '+c.kind+(own?'':' no')+(dk.includes(c.id)?' in':'')+'" data-c="'+c.id+'"><div class="art" style="background-image:url(art/cards/'+c.art+'.webp)"></div>'+(own?'<span class="lv">Lv '+l+'</span>':'')+'<div class="nm">'+c.name+'</div><div class="st">'+LBL[c.st[0]]+(own?(/−/.test(LBL[c.st[0]])?' ':' +')+pct(c,l)+'%':' ?')+'</div><div class="ft">'+(c.kind==='hero'?(own?'Job card · level follows your battle level':c.from):(own?'Copies '+n+(l<5?' / '+nx:' · max')+(dk.includes(c.id)?' · in deck':''):c.from))+'</div></div>';});
    h+='</div>';ov.innerHTML='<div class="c">'+h+'</div>';}
  ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('[data-x]')){close();return;}
    const rm=e.target.closest('[data-rm]');if(rm){S.cardDeck=(S.cardDeck||[]).filter(i=>i!==rm.dataset.rm);try{save();}catch(x){}render();return;}
    const cd=e.target.closest('[data-c]');if(!cd)return;const c=T.find(x=>x.id===cd.dataset.c);if(!c||c.kind==='hero'||lvFor(c)<1)return;
    S.cardDeck=S.cardDeck||[];const k=S.cardDeck.indexOf(c.id);if(k>=0)S.cardDeck.splice(k,1);else if(deck().length<slots())S.cardDeck.push(c.id);else{try{toast('Deck full: tap a deck card to take it out',2.2);}catch(x){}return;}
    try{save();}catch(x){}render();});
  function open(){refresh();CARDS.ovOn=true;render();ov.classList.add('on');}
  function close(){CARDS.ovOn=false;ov.classList.remove('on');}
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  CARDS.open=open;CARDS.close=close;CARDS.render=render;
  (function add(n){const u=document.getElementById('langBtn')||document.getElementById('tiltBtn')||document.getElementById('unstuckBtn');if(!u)return n<60&&setTimeout(()=>add((n||0)+1),500);
    if(document.getElementById('cardsBtn'))return;
    const b=document.createElement('button');b.id='cardsBtn';b.type='button';b.className='panel hudBtn more';b.setAttribute('data-notr','');b.textContent='🃏 Cards';b.style.display='none';
    b.addEventListener('click',e=>{e.stopPropagation();setTimeout(open,0);});u.parentNode.insertBefore(b,u);
    setInterval(()=>{b.style.display=CARDS.ready()?'':'none';},1500);})(0);
}catch(e){console.error('cards',e);}})();
