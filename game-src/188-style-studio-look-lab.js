// ---------- Kip's Style Studio (Look Lab ?style, Paul 12 Dec 2026: 'character and vehicle customisation ... ขายไอเท็มชุดตกแต่ง') ----------
// Phase 1 of the cosmetics plan: a wardrobe for Kip from Paul's mock-up (categories left, Kip on a podium in the middle, item grid with
// All/Casual/Beach/Adventure/Premium tabs right, item card, Try On / Buy). Clothes come from the Anime Character Engine's wardrobe
// options (acc.top / acc.bottom / acc.boots + acc.sole / acc.shades / hat kinds straw, cap, bucket, helmet).
// Rules Paul agreed: direct purchase only, you always see the item before you pay, no random boxes; cosmetic only, no stat boosts;
// every item can be tried on for free. Coin items are bought with game coins now. Premium (💎) items can be tried on but not bought
// yet: real-money gems (Stripe, Google sign-in) come in a later phase. Saved in localStorage 'qc-style' {own, wear, sets}.
// It draws with the game's own renderer while overlay==='sty' (the main loop in part 069 rests), like the world map.
var STYLE_LIVE=!/[?&]nostyle\b/.test(location.search);/* live (Paul, 14 Dec 2026: 'จากนั้นขึ้นเกมได้'): the ring menu's Outfit button opens it; ?nostyle = off */
if(STYLE_LIVE||/[?&#]style\b/.test(location.search+location.hash))(()=>{try{
const ST={open:false};window.__STYLE=ST;
// ---------- catalogue ----------
// slot: top, bottom, shoes, hat, face, neck, bag. tag: casual, beach, adventure. price: {c} coins or {g} gems (premium).
const CAT=[
 ['top','tee_sun','Sunny Tee','casual',{c:300},{top:{k:'tee',c:'#f2c230',pat:'plain',trim:'#e8a81a'}},'A bright tee for café mornings.'],
 ['top','tee_stripe','Harbour Stripes','casual',{c:400},{top:{k:'tee',c:'#24407a',pat:'stripes',trim:'#f4f0e6'}},'Navy and white, like the jetty ropes.'],
 ['top','tee_wave','Wave Tee','beach',{c:350},{top:{k:'tee',c:'#2a9a9a',pat:'plain',trim:'#1e7a7a'}},'Sea-green and soft.'],
 ['top','tank_red','Lifesaver Tank','beach',{c:250},{top:{k:'tank',c:'#d8423a',pat:'plain',trim:'#f2c230'}},'Cool on hot afternoons.'],
 ['top','shirt_island','Island Vibes Shirt','beach',{g:120},{top:{k:'shirt',c:'#2f6fd0',pat:'hibiscus',trim:'#ffffff',c2:'#f6f4ee'}},'Feel the island breeze!'],
 ['top','shirt_pink','Sunset Shirt','beach',{c:900},{top:{k:'shirt',c:'#ef8fa8',pat:'hibiscus',trim:'#fff4f0',c2:'#f6f4ee'}},'Pink flowers for golden hour.'],
 ['top','shirt_leaf','Palm Leaf Shirt','beach',{c:1200},{top:{k:'shirt',c:'#efe6cc',pat:'floral',trim:'#5a9a4a',c2:'#f6f4ee'}},'Cream with little green flowers.'],
 ['top','sweater_knit','Cosy Knit','casual',{c:700},{top:{k:'sweater',c:'#efe2c8',pat:'knit',trim:'#d8c8a8'}},'For windy nights by the fire.'],
 ['top','hoodie_purple','Starry Hoodie','casual',{c:800},{top:{k:'hoodie',c:'#8a5ac8',pat:'plain',trim:'#6a3aa8'}},'Warm for meteor nights.'],
 ['top','hoodie_pink','Candy Hoodie','casual',{g:150},{top:{k:'hoodie',c:'#ef6aa8',pat:'plain',trim:'#c8508a'}},'Soft, sweet and very pink.'],
 ['top','flannel','Bush Flannel','adventure',{c:1100},{top:{k:'shirt',c:'#c8322a',pat:'check',trim:'#2a1a1a',c2:'#2a2a30'}},'Ready for the camp and the bush.'],
 ['top','jacket_orange','Trail Jacket','adventure',{c:1500},{top:{k:'jacket',c:'#e0782a',pat:'plain',trim:'#7a3a16',c2:'#2a2a30'}},'Bright so friends can find you.'],
 ['top','jacket_denim','Denim Jacket','adventure',{g:180},{top:{k:'jacket',c:'#3a5a8a',pat:'plain',trim:'#24406a',c2:'#f6f4ee'}},'A classic that goes with everything.'],
 ['bottom','shorts_khaki','Khaki Shorts','casual',{c:200},{bottom:{k:'shorts',c:'#d8c39a'}},'Easy everyday shorts.'],
 ['bottom','shorts_navy','Navy Shorts','casual',{c:300},{bottom:{k:'shorts',c:'#2a3a6a'}},'Goes with every tee.'],
 ['bottom','board_red','Board Shorts','beach',{c:350},{bottom:{k:'shorts',c:'#d84a3a',trim:'#f4f0e6'}},'Made for the water.'],
 ['bottom','pants_denim','Denim Jeans','casual',{c:600},{bottom:{k:'pants',c:'#3a4a6a'}},'Blue jeans for town days.'],
 ['bottom','pants_cargo','Cargo Pants','adventure',{c:800},{bottom:{k:'pants',c:'#6a6a4a'}},'Pockets for every adventure.'],
 ['bottom','shorts_gold','Golden Shorts','beach',{g:80},{bottom:{k:'shorts',c:'#e8b83a',trim:'#fff4d0'}},'Shine on the sand.'],
 ['shoes','snk_blue','Blue Sneakers','casual',{c:400},{boots:'#2f6fd0',sole:'#ffffff'},'Quick feet around the café.'],
 ['shoes','snk_white','White Sneakers','casual',{c:300},{boots:'#f2f0ea',sole:'#c8c4bc'},'Clean and simple.'],
 ['shoes','boots_brown','Hiking Boots','adventure',{c:600},{boots:'#7a4a26',sole:'#3a2a1a'},'Good grip on the trail.'],
 ['shoes','sandals','Beach Sandals','beach',{c:200},{sole:'#2a9a9a'},'Sandy toes are happy toes.'],
 ['shoes','snk_red','Racer Sneakers','casual',{g:60},{boots:'#d8322a',sole:'#ffffff'},'Go fast, look good.'],
 ['hat','straw','Flower Straw Hat','beach',{c:500},{hat:{k:'straw',c:'#e2b86a',b:'#2a4fa0',f:'#fff6e0'}},'Shade for sunny days.'],
 ['hat','cap_red','Red Cap','casual',{c:300},{hat:{k:'cap',c:'#d84a3a',b:'#f2efe6'}},'A cap for every day.'],
 ['hat','bucket','Bucket Hat','adventure',{c:450},{hat:{k:'bucket',c:'#6a7a4a',b:'#4a5a3a'}},'For the bush and the beach.'],
 ['hat','beanie','Cosy Beanie','casual',{c:350},{hat:{k:'beanie',c:'#5a6a8a',b:'#efe2c8'}},'Warm ears on cold nights.'],
 ['hat','ranger','Ranger Hat','adventure',{c:700},{hat:{k:'ranger',c:'#8a7a52',b:'#4a3a24'}},'Explore like a ranger.'],
 ['hat','helmet','Bike Helmet','adventure',{c:400},{hat:{k:'helmet',c:'#2a9ad8',b:'#f2f0ea'}},'Safety first on the island loop.'],
 ['hat','bandana','Bandana','beach',{c:250},{hat:{k:'bandana',c:'#2a6ac8'}},'A splash of colour.'],
 ['hat','straw_gold','Golden Straw Hat','beach',{g:100},{hat:{k:'straw',c:'#f2d27a',b:'#d84a3a',f:'#ffd23a'}},'The fanciest hat on the island.'],
 ['face','shades','Sunglasses','beach',{c:300},{shades:'#1e1e24'},'Cool in the sun.'],
 ['face','shades_pink','Heart Shades','beach',{g:80},{shades:'#e85a9a'},'Pink and playful.'],
 ['neck','scarf_blue','Kip’s Blue Scarf','casual',{c:0},{scarf:'#2f5fc0',scarfPat:'knot',scarfTrim:'#f4f0e6'},'Kip’s favourite since uni.'],
 ['neck','scarf_red','Red Scarf','casual',{c:250},{scarf:'#c83a2a',scarfPat:'knot',scarfTrim:'#f4f0e6'},'Warm and bright.'],
 ['bag','satchel','Leather Satchel','adventure',{c:0},{satchel:'#b8562e',strap:'#6a3a22'},'Kip’s trusty bag.'],
 ['bag','satchel_green','Green Satchel','adventure',{c:300},{satchel:'#4a7a4a',strap:'#3a2a1a'},'Room for snacks and maps.'],
].map(r=>({slot:r[0],id:r[1],name:r[2],tag:r[3],price:r[4],patch:r[5],note:r[6]}));
const BY={};CAT.forEach(i=>BY[i.id]=i);
const CATS=[['k2','Outfit sets',[]],['top','Tops',['top']],['bottom','Bottoms',['bottom']],['shoes','Shoes',['shoes']],['hat','Hats',['hat']],['acc','Accessories',['face','neck','bag']],['sets','Saved',[]]];
// ---------- save ----------
// Outfit sets for the new Kip (part 188-kipsets): whole looks, free to try and wear in the Look Lab. D.set = the set Kip wears in the game
// ('everyday' = his scarf and apron); null = the older clothes below, which still fit only the older Kip body.
const K2I=[['everyday','neck','Everyday Kip','His red scarf and the café apron.',{scarf:'#C8553D',scarfTrim:'#F3EBDD'}],
 ['island','top','Island Vibes','Flower straw hat, hibiscus shirt, palm tee, khaki shorts, blue sneakers.',{top:{k:'shirt',c:'#2a66c8',pat:'hibiscus',trim:'#ffffff',c2:'#f6f4ee'}}],
 ['brewmaster','top','Brewmaster','Brewmaster apron, field gear and kettle · reward for completing BW01.',{top:{k:'shirt',c:'#8d342d',pat:'stripes',trim:'#e6d0a5'}}],
 ['barista','top','Barista','The apron and a fresh cup, steam and all.',{top:{k:'tank',c:'#F3EBDD',pat:'plain',trim:'#8FA98A'}}],
 ['daytrip','top','Island Day Trip','Straw hat, striped tee, shorts, satchel and sandals.',{top:{k:'tee',c:'#F6F1E4',pat:'stripes',trim:'#4F7F8C'}}],
 ['camp','top','Camping','Beanie, puffer vest, cargo pants, boots, backpack and bedroll.',{top:{k:'jacket',c:'#D9822B',pat:'plain',trim:'#B5651D',c2:'#AD8259'}}],
 ['brick','top','Brick Town','Hard hat, hi-vis vest, jeans and work boots.',{top:{k:'tank',c:'#F28C28',pat:'stripes',trim:'#EDEFEA'}}]].map(r=>({k2:true,sid:r[0],id:'k2_'+r[0],slot:r[1],name:r[2],note:r[3],patch:r[4],price:{c:0},tag:'k2'}));
K2I.forEach(i=>BY[i.id]=i);const KS=()=>window.__KIPSETS;
const availableSet=it=>it.sid!=='brewmaster'||(typeof BW01!=='undefined'&&BW01.unlocked());
let D={own:['scarf_blue','satchel'],wear:{neck:'scarf_blue',bag:'satchel'},sets:[null,null,null],set:'everyday'};
try{const j=JSON.parse(localStorage.getItem('qc-style')||'null');if(j&&j.own)D=Object.assign(D,j);}catch(e){}
// Cloud save (Paul, 14 Dec 2026: 'ทำ cloud save'): the wardrobe lives in the game save as S.style, so it goes up and comes back with the
// slot's cloud save (part 188-auth, qc_cloud_save) with no server change. localStorage 'qc-style' stays as a copy for the parts that read it
// before a game starts (part 188-kipsets). bind() runs when a save is loaded: a save with S.style wins over the device copy; a save without
// one takes the device's wardrobe once (then 'qc-style-moved' is set, so later new games start with the two free pieces only).
let bound=null;const D0=()=>({own:['scarf_blue','satchel'],wear:{neck:'scarf_blue',bag:'satchel'},sets:[null,null,null],set:'everyday'});
const local=()=>{try{localStorage.setItem('qc-style',JSON.stringify(D));}catch(e){}try{if(KS())KS().id=D.set||KS().wearKey(D.wear);}catch(e){}};
const store=()=>{local();try{if(bound&&bound===S){S.style=D;save();}}catch(e){}};
function bind(){try{if(typeof S==='undefined'||!S||typeof running==='undefined'||!running||bound===S)return;bound=S;
    if(S.style&&Array.isArray(S.style.own))D=Object.assign(D0(),JSON.parse(JSON.stringify(S.style)));
    else if(S.ng||(S.day||1)<=1&&!(S.servedTotal>0)){/* a new game starts in Island Vibes (Paul, 20 Dec 2026: 'เริ่มเกมใหม่ ให้ใส่ชุด island vibe ตั้งแต่แรก') */
      D=D0();D.set='island';try{localStorage.setItem('qc-style-moved','1');}catch(e){}}
    else{let moved=false;try{moved=!!localStorage.getItem('qc-style-moved');}catch(e){}if(moved)D=D0();try{localStorage.setItem('qc-style-moved','1');}catch(e){}}
    D.own=D.own.filter(id=>BY[id]);Object.keys(D.wear||{}).forEach(k=>{if(!BY[D.wear[k]])delete D.wear[k];});S.style=D;local();}catch(e){console.warn('style bind',e);}}
setInterval(bind,1000);ST.bind=bind;
const owns=id=>D.own.includes(id)||(BY[id]&&BY[id].price.c===0);
// ---------- the spec: Kip's cast spec plus what he wears ----------
function specFor(wear){const sp=JSON.parse(JSON.stringify(ANIME_CHARS.CAST.kip));delete sp.look;/* the studio's clothes fit the older Kip body until they are re-made for Kip 2 */const acc=Object.assign({},sp.acc);delete acc.scarf;delete acc.scarfPat;delete acc.scarfTrim;delete acc.satchel;delete acc.strap;delete sp.hat;
  Object.values(wear||{}).forEach(id=>{const it=BY[id];if(!it)return;const p=JSON.parse(JSON.stringify(it.patch));if(p.hat){sp.hat=p.hat;delete p.hat;}Object.assign(acc,p);});
  sp.acc=acc;return sp;}
ST.specFor=specFor;
// ---------- Kip in the game wears what he owns and wears ----------
function dressGame(){try{const A=window.__ANIME;if(!A||!A.list)return;const a=A.list.find(x=>x.id==='kip');if(!a||!a.C)return;
  const k2=!!KS();if(k2&&a.C.kip2)return;/* a set on the new Kip: kip2Sync (part 188-anime-cast) dresses him */
  const old=a.C.root,C=ANIME_CHARS.create(k2?JSON.parse(JSON.stringify(ANIME_CHARS.CAST.kip)):specFor(D.wear),{gammaOut:true});try{if(KS())KS().apply(a.C,null);}catch(e){}
  C.root.traverse(o=>{o.__pxSkip=1;o.__islKeep=1;if(o.isMesh){o.castShadow=!o.userData.noShadow;o.receiveShadow=!o.userData.noShadow;}});C.root.__islKeep=1;C.root.__animeCast=1;
  C.root.scale.setScalar((k2?(typeof KIP2_H!=='undefined'?KIP2_H:1.305):2.3)*.95/(C.spec.h||1.55));C.root.position.copy(old.position);C.root.rotation.copy(old.rotation);C.root.visible=old.visible;
  if(C.hivis&&a.C.hivis)C.hivis.visible=a.C.hivis.visible;(old.parent||scene).add(C.root);if(old.parent)old.parent.remove(old);a.C=C;
  setTimeout(()=>old.traverse(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose();}),0);}catch(e){console.warn('style dress',e);}}
ST.dressGame=dressGame;
// ---------- styles ----------
const css=document.createElement('style');css.textContent=`
#styOv{position:fixed;inset:0;z-index:2147483000;font-family:inherit;color:#4a2e1a;pointer-events:none;user-select:none;-webkit-user-select:none}
#styOv[hidden]{display:none}#styOv>*{pointer-events:auto}
#styOv .sg{position:absolute;left:14px;top:10px;background:linear-gradient(#8a5a32,#6a4224);border:3px solid #4a2e18;border-radius:18px;padding:8px 18px 9px;box-shadow:0 4px 0 #3a2210,0 8px 18px rgba(0,0,0,.25);transform:rotate(-2deg)}
#styOv .sg b{display:block;font-size:26px;line-height:1;color:#fff;text-shadow:0 2px 0 #7a3a8a,0 3px 0 #3a1a10;letter-spacing:.5px}#styOv .sg i{display:block;font-style:normal;font-size:12px;color:#ffe9b0;margin-top:3px}
#styOv .cats{position:absolute;left:14px;top:96px;display:flex;flex-direction:column;gap:8px;width:180px}
#styOv .cat,#styOv .tb,#styOv .bt{font:inherit;border:0;cursor:pointer}
#styOv .cat{display:flex;align-items:center;gap:10px;padding:9px 14px;border-radius:14px;background:#fbf4e6;border:2px solid #e8d8bc;box-shadow:0 3px 0 #d8c4a0;font-size:16px;font-weight:700;color:#5a3a22;text-align:left}
#styOv .cat.on{background:linear-gradient(#ffd96a,#f6b93a);border-color:#e09a1a;box-shadow:0 3px 0 #c8801a}
#styOv .cat canvas{width:34px;height:30px;flex:none}
#styOv .top{position:absolute;right:14px;top:10px;display:flex;gap:8px;align-items:center}
#styOv .pill{display:flex;align-items:center;gap:6px;background:rgba(74,46,26,.78);color:#fff;border-radius:22px;padding:5px 12px;font-weight:800;font-size:17px}
#styOv .x{width:44px;height:44px;border-radius:50%;background:#fbf4e6;border:3px solid #e8d8bc;font-size:22px;color:#5a3a22;cursor:pointer}
#styOv .pane{position:absolute;right:14px;top:66px;width:min(470px,46vw);bottom:150px;background:rgba(251,246,236,.96);border:2px solid #eadcc2;border-radius:20px;box-shadow:0 8px 24px rgba(0,0,0,.18);display:flex;flex-direction:column;overflow:hidden}
#styOv .tabs{display:flex;gap:4px;padding:8px 8px 6px;flex:none;overflow-x:auto}
#styOv .tb{flex:1 0 auto;padding:7px 10px;border-radius:12px;background:#f1e6d2;font-weight:700;color:#6a4a2a;font-size:14px}
#styOv .tb.on{background:linear-gradient(#ffd96a,#f6b93a);color:#4a2e1a}
#styOv .grid{flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px;padding:6px 10px 12px;align-content:start}
#styOv .it{position:relative;aspect-ratio:1;border-radius:14px;background:#efe6d6;border:3px solid transparent;cursor:pointer;display:flex;align-items:center;justify-content:center}
#styOv .it canvas{width:78%;height:78%}
#styOv .it.sel{border-color:#f2a81a;background:#fff4d6}
#styOv .it .ck{position:absolute;top:-6px;right:-6px;width:24px;height:24px;border-radius:50%;background:#f2a81a;color:#fff;font-size:14px;display:flex;align-items:center;justify-content:center;border:2px solid #fff}
#styOv .it .gm{position:absolute;left:4px;bottom:3px;font-size:11px;font-weight:800;color:#7a4ad8}
#styOv .it .own{position:absolute;left:5px;bottom:3px;font-size:10px;font-weight:800;color:#3a8a4a}
#styOv .card{position:absolute;right:14px;bottom:76px;width:min(470px,46vw);height:66px;background:#fbf6ec;border:2px solid #eadcc2;border-radius:16px;display:flex;align-items:center;gap:10px;padding:0 12px;box-sizing:border-box}
#styOv .card canvas{width:54px;height:54px;background:#efe6d6;border-radius:10px;flex:none}
#styOv .card .t{flex:1;min-width:0}#styOv .card .t b{display:block;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#styOv .card .t i{display:block;font-style:normal;font-size:12px;color:#7a5a3a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#styOv .card .pr{font-weight:800;font-size:18px;white-space:nowrap}#styOv .card .pr.g{color:#7a4ad8}
#styOv .btns{position:absolute;right:14px;bottom:12px;width:min(470px,46vw);display:flex;gap:8px}
#styOv .bt{flex:1;height:52px;border-radius:16px;font-weight:800;font-size:18px;color:#fff;box-shadow:0 4px 0 rgba(0,0,0,.2)}
#styOv .bt.try{background:linear-gradient(#6ab8f8,#3a8ae8)}#styOv .bt.buy{background:linear-gradient(#8ad85a,#4aa832)}#styOv .bt.buy.wear{background:linear-gradient(#ffc84a,#f29a1a)}
#styOv .bt[disabled]{background:#c8bca8;box-shadow:none;cursor:default}
#styOv .low{position:absolute;left:14px;bottom:12px;display:flex;gap:8px;flex-wrap:wrap;max-width:calc(100% - min(470px,46vw) - 44px)}
#styOv .sm{font:inherit;font-weight:700;font-size:14px;padding:9px 14px;border-radius:14px;background:#fbf4e6;border:2px solid #e8d8bc;color:#5a3a22;cursor:pointer}
#styOv .sm.rot{background:#6a3a5a;color:#fff;border-color:#4a2a3a}
#styOv .bub{position:absolute;left:14px;bottom:62px;background:#fffaf0;border:2px solid #eadcc2;border-radius:14px;padding:6px 12px;font-size:13px;font-weight:700;max-width:260px}
#styOv .sets{display:flex;flex-direction:column;gap:10px;padding:10px 12px}
#styOv .set{display:flex;align-items:center;gap:10px;background:#efe6d6;border-radius:14px;padding:10px}
#styOv .set b{flex:1}#styOv .set button{font:inherit;font-weight:700;border:0;border-radius:10px;padding:8px 12px;cursor:pointer;background:#f6b93a;color:#4a2e1a}
#styOv .set button.s{background:#fbf4e6;border:2px solid #e8d8bc}
#styOv .lab{position:absolute;left:50%;top:8px;transform:translateX(-50%);background:#3a2a5a;color:#fff;font-size:11px;font-weight:700;padding:3px 10px;border-radius:10px;opacity:.85}
body.styOn>*:not(#styOv){visibility:hidden!important}body.styOn .styCv{visibility:visible!important}
#styBtn{position:fixed;right:10px;top:132px;z-index:30;font:inherit;font-weight:800;font-size:14px;padding:9px 12px;border-radius:14px;background:#fbf4e6;border:2px solid #e8a81a;color:#5a3a22;box-shadow:0 3px 0 #d8c4a0;cursor:pointer}
@media (max-aspect-ratio:1/1){
 #styOv .sg{transform:scale(.62) rotate(-2deg);transform-origin:left top;left:8px;top:8px}#styOv .lab{top:auto;bottom:calc(34vh + 176px);left:auto;right:8px;transform:none}
 #styOv .top{right:8px;top:8px}#styOv .top .pill{font-size:14px;padding:4px 9px}#styOv .x{width:38px;height:38px;font-size:18px}
 #styOv .cats{top:auto;bottom:calc(34vh + 130px);left:8px;right:8px;width:auto;flex-direction:row;flex-wrap:nowrap;overflow-x:auto;gap:5px;scrollbar-width:none}
 #styOv .cat{flex:none;padding:6px 9px;font-size:12px;gap:5px;box-shadow:0 2px 0 #d8c4a0}#styOv .cat canvas{width:22px;height:18px}
 #styOv .pane{left:8px;right:8px;width:auto;top:auto;height:34vh;bottom:124px}#styOv .grid{grid-template-columns:repeat(auto-fill,minmax(70px,1fr))}
 #styOv .card{left:8px;right:8px;width:auto;bottom:64px;height:54px}#styOv .card canvas{width:44px;height:44px}
 #styOv .btns{left:8px;right:8px;width:auto;bottom:8px}#styOv .bt{height:48px;font-size:16px}
 #styOv .low{bottom:auto;top:64px;left:auto;right:8px;flex-direction:column;max-width:none;gap:6px}#styOv .sm{font-size:12px;padding:6px 10px}
 #styOv .bub{display:none}
}`;document.head.appendChild(css);
// ---------- icons (2D, drawn in each item's own colours) ----------
function patFill(g,w,h,t){const c=t.c||'#888',tr=t.trim||'#fff';g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle=tr;
  if(t.pat==='stripes')for(let y=4;y<h;y+=12)g.fillRect(0,y,w,5);
  else if(t.pat==='check'){g.globalAlpha=.45;for(let x=0;x<w;x+=14)g.fillRect(x,0,6,h);for(let y=0;y<h;y+=14)g.fillRect(0,y,w,6);g.globalAlpha=1;}
  else if(t.pat==='hibiscus'||t.pat==='floral'){const r=t.pat==='hibiscus'?5:3;for(let i=0;i<9;i++){const x=(i*37+10)%w,y=(i*53+12)%h;g.fillStyle=tr;for(let p=0;p<5;p++){g.beginPath();g.arc(x+Math.cos(p*1.26)*r,y+Math.sin(p*1.26)*r,r*.8,0,7);g.fill();}g.fillStyle='#f6d23a';g.beginPath();g.arc(x,y,r*.5,0,7);g.fill();}}
  else if(t.pat==='knit'){g.globalAlpha=.18;g.fillStyle='#000';for(let y=0;y<h;y+=5)for(let x=(y/5%2)*4;x<w;x+=8)g.fillRect(x,y,4,2);g.globalAlpha=1;}}
function icon(it,sz){const c=document.createElement('canvas');c.width=c.height=sz||96;const g=c.getContext('2d'),W=c.width,s=W/96;g.scale(s,s);g.lineJoin='round';g.lineWidth=3;g.strokeStyle='rgba(60,36,20,.55)';
  const P=it.patch,clip=(path,fill)=>{g.save();path();g.clip();fill();g.restore();path();g.stroke();};
  if(it.slot==='top'){const t=P.top,long=/hoodie|jacket|sweater/.test(t.k),tank=t.k==='tank';
    const body=()=>{g.beginPath();if(tank){g.moveTo(32,16);g.lineTo(40,16);g.quadraticCurveTo(48,30,56,16);g.lineTo(64,16);g.lineTo(68,82);g.lineTo(28,82);g.closePath();return;}
      g.moveTo(34,14);g.quadraticCurveTo(48,24,62,14);g.lineTo(84,26);g.lineTo(long?90:80,long?70:44);g.lineTo(long?78:70,long?72:50);g.lineTo(68,40);g.lineTo(68,84);g.lineTo(28,84);g.lineTo(28,40);g.lineTo(long?18:26,long?72:50);g.lineTo(long?6:16,long?70:44);g.lineTo(12,26);g.closePath();};
    clip(body,()=>patFill(g,96,96,t));
    if(t.k==='shirt'||t.k==='jacket'){g.fillStyle=t.c2||'#f6f4ee';g.beginPath();g.moveTo(42,18);g.lineTo(54,18);g.lineTo(52,84);g.lineTo(44,84);g.closePath();g.fill();g.stroke();g.fillStyle=t.trim;g.beginPath();g.moveTo(34,14);g.lineTo(44,30);g.lineTo(40,16);g.fill();g.beginPath();g.moveTo(62,14);g.lineTo(52,30);g.lineTo(56,16);g.fill();}
    if(t.k==='hoodie'){g.fillStyle=t.trim;g.beginPath();g.ellipse(48,16,15,7,0,0,7);g.fill();g.stroke();g.beginPath();g.roundRect?g.roundRect(34,56,28,14,5):g.rect(34,56,28,14);g.fill();}
    if(t.k==='sweater'){g.fillStyle=t.trim;g.fillRect(28,78,40,6);}}
  else if(it.slot==='bottom'){const b=P.bottom,L=b.k==='pants'?86:62;const p=()=>{g.beginPath();g.moveTo(24,20);g.lineTo(72,20);g.lineTo(76,L);g.lineTo(52,L);g.lineTo(48,38);g.lineTo(44,L);g.lineTo(20,L);g.closePath();};
    clip(p,()=>{g.fillStyle=b.c;g.fillRect(0,0,96,96);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(0,20,96,7);if(b.trim){g.fillStyle=b.trim;g.fillRect(0,L-7,96,4);}});}
  else if(it.slot==='shoes'){const sh=(x,y)=>{if(P.boots){g.fillStyle=P.boots;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x,y-26,x+16,y-26);g.lineTo(x+22,y-26);g.quadraticCurveTo(x+24,y-12,x+42,y-8);g.quadraticCurveTo(x+46,y,x+42,y);g.closePath();g.fill();g.stroke();}
      g.fillStyle=P.sole;g.beginPath();g.ellipse(x+22,y+1,24,5,0,0,7);g.fill();g.stroke();if(!P.boots){g.strokeStyle=P.sole;g.lineWidth=4;g.beginPath();g.moveTo(x+12,y-2);g.lineTo(x+20,y-12);g.lineTo(x+28,y-2);g.stroke();g.lineWidth=3;g.strokeStyle='rgba(60,36,20,.55)';}};
    sh(6,52);sh(46,80);}
  else if(it.slot==='hat'){const h=P.hat;g.fillStyle=h.c;
    if(h.k==='cap'){g.beginPath();g.arc(48,58,26,Math.PI,0);g.closePath();g.fill();g.stroke();g.fillStyle=h.b;g.beginPath();g.ellipse(68,58,22,6,0,0,7);g.fill();g.stroke();}
    else if(h.k==='beanie'||h.k==='helmet'||h.k==='bandana'){g.beginPath();g.arc(48,62,28,Math.PI,0);g.closePath();g.fill();g.stroke();g.fillStyle=h.b||h.c;g.fillRect(20,58,56,10);g.strokeRect(20,58,56,10);if(h.k==='beanie'){g.beginPath();g.arc(48,32,6,0,7);g.fill();g.stroke();}}
    else{const br=h.k==='bucket'?30:40;g.beginPath();g.ellipse(48,62,br,10,0,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(30,62);g.quadraticCurveTo(30,30,48,30);g.quadraticCurveTo(66,30,66,62);g.fill();g.stroke();g.fillStyle=h.b;g.fillRect(30,52,36,7);if(h.f){g.fillStyle=h.f;for(let p=0;p<5;p++){g.beginPath();g.arc(62+Math.cos(p*1.26)*5,52+Math.sin(p*1.26)*5,4,0,7);g.fill();}}}}
  else if(it.slot==='face'){g.fillStyle=P.shades;[30,66].forEach(x=>{g.beginPath();g.ellipse(x,50,15,11,0,0,7);g.fill();g.stroke();});g.strokeStyle=P.shades;g.lineWidth=4;g.beginPath();g.moveTo(44,46);g.lineTo(52,46);g.stroke();}
  else if(it.slot==='neck'){g.strokeStyle=P.scarf;g.lineWidth=12;g.beginPath();g.ellipse(48,40,26,12,0,0,7);g.stroke();g.lineWidth=11;g.beginPath();g.moveTo(58,48);g.lineTo(64,82);g.stroke();g.fillStyle=P.scarfTrim||'#fff';g.fillRect(58,78,12,4);}
  else if(it.slot==='bag'){g.strokeStyle=P.strap;g.lineWidth=4;g.beginPath();g.moveTo(22,52);g.quadraticCurveTo(48,4,74,52);g.stroke();g.fillStyle=P.satchel;g.lineWidth=3;g.strokeStyle='rgba(60,36,20,.55)';g.fillRect(20,48,56,34);g.strokeRect(20,48,56,34);g.fillStyle=P.strap;g.fillRect(20,48,56,12);g.fillStyle='#e8c35a';g.fillRect(44,58,8,6);}
  return c;}
const catIcon=k=>{const m={top:'tee_wave',bottom:'shorts_navy',shoes:'snk_blue',hat:'straw',acc:'shades'}[k];if(m)return icon(BY[m],64);const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.strokeStyle='#7a6a8a';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(32,14);g.lineTo(32,22);g.lineTo(8,46);g.lineTo(56,46);g.lineTo(32,22);g.stroke();return c;};
// ---------- the page ----------
const ov=document.createElement('div');ov.id='styOv';ov.hidden=true;
ov.innerHTML='<div class="sg"><b>Outfit</b><i>Look good. Feel great!</i></div>'+
 '<div class="cats"></div><div class="top"><div class="pill">💎 <span id="styGem">0</span></div><div class="pill">🪙 <span id="styCoin">0</span></div><button class="x" title="Close">✕</button></div>'+
 '<div class="pane"><div class="tabs"></div><div class="grid"></div></div>'+
 '<div class="card"><canvas width="96" height="96"></canvas><div class="t"><b></b><i></i></div><div class="pr"></div></div>'+
 '<div class="btns"><button class="bt try">👕 Try On</button><button class="bt buy">🛒 Buy</button></div>'+
 '<div class="low"><button class="sm rot">⟳ Rotate</button><button class="sm undo">↺ Undo try-ons</button><button class="sm off">Take off</button></div>'+
 '<div class="bub">Tap an item to try it on. Show off your style!</div>';
document.body.appendChild(ov);
const $=s=>ov.querySelector(s);
let cat='k2',tab='all',sel=null,trial=null,trialSet=null;/* trialSet = the new-Kip set on the podium (null = the older clothes) *//* trial = what Kip wears on the podium (a copy of D.wear plus try-ons) */
const say=(t)=>{const b=$('.bub');b.textContent=t;b.style.display='block';b.animate([{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:260});};
const TABS=[['all','All'],['casual','Casual'],['beach','Beach'],['adventure','Adventure'],['premium','Premium']];
function drawCats(){$('.cats').innerHTML='';CATS.forEach(([k,t])=>{const b=document.createElement('button');b.className='cat'+(k===cat?' on':'');b.append(catIcon(k));b.append(t);b.onclick=()=>{cat=k;sel=null;drawAll();};$('.cats').append(b);});
  /* no Bag tab here any more (Paul, 14 Dec 2026: ลบปุ่ม bag); the bag stays in Settings and its own panel */
}
function drawTabs(){$('.tabs').innerHTML='';if(cat==='k2'){$('.tabs').innerHTML='<b style="padding:8px 6px">Whole outfits · free to try</b>';return;}if(cat==='sets'){$('.tabs').innerHTML='<b style="padding:8px 6px">Saved outfits</b>';return;}TABS.forEach(([k,t])=>{const b=document.createElement('button');b.className='tb'+(k===tab?' on':'');b.textContent=t;b.onclick=()=>{tab=k;drawGrid();drawTabs();};$('.tabs').append(b);});}
const slotsOf=k=>(CATS.find(c=>c[0]===k)||[0,0,[]])[2];
function list(){return CAT.filter(i=>slotsOf(cat).includes(i.slot)&&(tab==='all'||(tab==='premium'?!!i.price.g:i.tag===tab&&!i.price.g)));}
function drawGrid(){const G=$('.grid');G.innerHTML='';G.style.display=cat==='sets'?'block':'';
  if(cat==='sets'){const box=document.createElement('div');box.className='sets';D.sets.forEach((s,i)=>{const r=document.createElement('div');r.className='set';
      r.innerHTML='<b>Outfit '+(i+1)+(s?' · '+Object.keys(s).length+' items':' · empty')+'</b>';
      const w=document.createElement('button');w.textContent='Wear';w.disabled=!s;w.onclick=()=>{trialSet=null;D.set=null;trial=Object.assign({},s);D.wear=Object.assign({},s);store();rebuild();say('Wearing outfit '+(i+1)+'.');};
      const sv=document.createElement('button');sv.className='s';sv.textContent='Save here';sv.onclick=()=>{D.sets[i]=Object.assign({},D.wear);store();drawGrid();say('Saved what Kip wears as outfit '+(i+1)+'.');};
      r.append(w,sv);box.append(r);});
    const n=document.createElement('p');n.style.cssText='font-size:12px;color:#7a5a3a;margin:4px 2px';n.textContent='Outfits save the clothes Kip owns and wears now (not try-ons).';box.append(n);G.append(box);return;}
  if(cat==='k2'){K2I.filter(availableSet).forEach(it=>{const d=document.createElement('div');d.className='it'+(sel===it.id?' sel':'');d.append(icon(it));
      if(trialSet===it.sid){const k=document.createElement('span');k.className='ck';k.textContent='✓';d.append(k);}
      if(D.set===it.sid){const o=document.createElement('span');o.className='own';o.textContent='WEARING';d.append(o);}
      d.onclick=()=>{sel=it.id;trialSet=it.sid;rebuild();drawGrid();drawCard();};G.append(d);});return;}
  list().forEach(it=>{const d=document.createElement('div');d.className='it'+(sel===it.id?' sel':'');d.append(icon(it));
    if(trial[it.slot]===it.id){const k=document.createElement('span');k.className='ck';k.textContent='✓';d.append(k);}
    if(owns(it.id)){const o=document.createElement('span');o.className='own';o.textContent='OWNED';d.append(o);}else if(it.price.g){const o=document.createElement('span');o.className='gm';o.textContent='💎'+it.price.g;d.append(o);}
    d.onclick=()=>{sel=it.id;tryOn(it.id);};G.append(d);});}
function drawCard(){const it=BY[sel],cv=$('.card canvas'),g=cv.getContext('2d');g.clearRect(0,0,96,96);const try_=$('.bt.try'),buy=$('.bt.buy');
  if(!it){$('.card b').textContent=cat==='sets'?'Outfits':'Pick an item';$('.card i').textContent=cat==='sets'?'Save up to three looks and switch in one tap.':'Every item can be tried on for free.';$('.card .pr').textContent='';try_.disabled=true;try_.textContent='👕 Try On';buy.disabled=true;buy.className='bt buy';buy.textContent='🛒 Buy';return;}
  g.drawImage(icon(it),0,0);$('.card b').textContent=it.name;$('.card i').textContent=it.note;
  if(it.k2){const pr=$('.card .pr');pr.className='pr';pr.textContent='Free';try_.disabled=false;try_.textContent=trialSet===it.sid?'👕 On Kip now':'👕 Try On';
    buy.className='bt buy wear';buy.disabled=false;buy.textContent=D.set===it.sid?'✓ Wearing in the game':'Wear in the game';return;}
  const pr=$('.card .pr');pr.className='pr'+(it.price.g?' g':'');pr.textContent=owns(it.id)?'Owned':it.price.g?'💎 '+it.price.g:'🪙 '+it.price.c.toLocaleString();
  const on=trial[it.slot]===it.id;try_.disabled=false;try_.textContent=on?'👕 Take off':'👕 Try On';
  buy.className='bt buy';
  if(owns(it.id)){const w=D.wear[it.slot]===it.id;buy.disabled=false;buy.classList.add('wear');buy.textContent=w?'✓ Wearing · take off':'Wear';}
  else if(it.price.g){buy.disabled=true;buy.textContent='💎 Gems coming soon';}
  else{buy.disabled=false;buy.textContent='🛒 Buy · '+it.price.c.toLocaleString();}}
function drawTop(){$('#styCoin').textContent=(S.coins||0).toLocaleString();$('#styGem').textContent='0';}
function drawAll(){drawCats();drawTabs();drawGrid();drawCard();drawTop();}
function tryOn(id){const it=BY[id];if(it.k2){trialSet=it.sid;rebuild();drawGrid();drawCard();return;}const was=trialSet;trialSet=null;if(was)trial=Object.assign({},D.wear);if(trial[it.slot]===id)delete trial[it.slot];else trial[it.slot]=id;rebuild();drawGrid();drawCard();}
$('.bt.try').onclick=()=>{if(sel)tryOn(sel);};
$('.bt.buy').onclick=()=>{const it=BY[sel];if(!it)return;
  if(it.k2){if(!availableSet(it))return;D.set=it.sid;trialSet=it.sid;store();rebuild();drawGrid();drawCard();say('Kip wears '+it.name+' in the game now.');return;}
  if(owns(it.id)){D.set=null;trialSet=null;if(D.wear[it.slot]===it.id){delete D.wear[it.slot];delete trial[it.slot];}else{D.wear[it.slot]=it.id;trial[it.slot]=it.id;}store();rebuild();drawGrid();drawCard();return;}
  if(it.price.g)return;
  if((S.coins||0)<it.price.c){say('Not enough coins: '+it.name+' costs '+it.price.c.toLocaleString()+'.');return;}
  S.coins-=it.price.c;try{save();}catch(e){}D.own.push(it.id);D.set=null;trialSet=null;D.wear[it.slot]=it.id;trial[it.slot]=it.id;store();rebuild();drawAll();say('Bought '+it.name+'! Kip is wearing it.');};
$('.undo').onclick=()=>{trialSet=D.set||null;trial=Object.assign({},D.wear);rebuild();drawGrid();drawCard();};
$('.off').onclick=()=>{if(cat==='k2')trialSet='everyday';slotsOf(cat).forEach(s=>delete trial[s]);rebuild();drawGrid();drawCard();};
$('.x').onclick=()=>close();
// ---------- the 3D podium ----------
let SC=null,CAM=null,KIP=null,POD=null,yaw=-.35,spin=0,raf=0,lastT=0,drag=null;
function build(){SC=new THREE.Scene();CAM=new THREE.PerspectiveCamera(28,1,.1,80);
  // background: the start-screen painting, softened
  const bg=document.createElement('canvas');bg.width=960;bg.height=540;const bgx=bg.getContext('2d');bgx.fillStyle='#f2c890';bgx.fillRect(0,0,960,540);
  const img=new Image();img.onload=()=>{try{bgx.filter='blur(7px) saturate(1.1)';const r=Math.max(960/img.width,540/img.height);bgx.drawImage(img,(960-img.width*r)/2,(540-img.height*r)/2,img.width*r,img.height*r);bgx.filter='none';
      const gr=bgx.createLinearGradient(0,0,0,540);gr.addColorStop(0,'rgba(255,236,200,.15)');gr.addColorStop(1,'rgba(255,214,160,.35)');bgx.fillStyle=gr;bgx.fillRect(0,0,960,540);tex.needsUpdate=true;}catch(e){}};img.src='home-art.webp';
  const tex=new THREE.CanvasTexture(bg);SC.background=tex;
  SC.add(new THREE.HemisphereLight(0xfff4e0,0x8a6a4a,.75));const d=new THREE.DirectionalLight(0xfff0d8,.95);d.position.set(2.5,5,4);SC.add(d);
  // round wooden podium
  const pm=new THREE.MeshToonMaterial({color:0xd8b08a}),pm2=new THREE.MeshToonMaterial({color:0xb8865a});
  POD=new THREE.Group();const top=new THREE.Mesh(new THREE.CylinderGeometry(.82,.86,.16,48),pm);top.position.y=-.09;const rim=new THREE.Mesh(new THREE.CylinderGeometry(.88,.9,.1,48),pm2);rim.position.y=-.2;POD.add(top,rim);SC.add(POD);}
function rebuild(){if(!SC)return;if(KIP){try{if(KS())KS().apply(KIP,null);}catch(e){}SC.remove(KIP.root);KIP.root.traverse(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose();});}
  const k2=!!KS();if(k2&&trialSet)KS().preload(trialSet);KIP=ANIME_CHARS.create(k2?JSON.parse(JSON.stringify(ANIME_CHARS.CAST.kip)):specFor(trial),{gammaOut:true});const k=1.9/(KIP.spec.ah||1.25);KIP.root.scale.setScalar(k);SC.add(KIP.root);}
function frame(now){if(!ST.open)return;raf=requestAnimationFrame(frame);const dt=Math.min(.05,((now||0)-lastT)/1000)||.016;lastT=now||0;
  const R=renderer,cw=R.domElement.clientWidth||innerWidth,ch=R.domElement.clientHeight||innerHeight,port=cw<ch;
  if(spin>0){yaw+=dt*2.2;spin-=dt;}if(!drag)yaw+=0;KIP.root.rotation.y=yaw;if(KIP.kip2&&KS())KS().apply(KIP,trialSet||KS().wearKey(trial));KIP.update(dt,0);KIP.head.rotation.x+=-.05;
  CAM.aspect=cw/ch;const fx=port?.44:.39,fy=port?.27:.5;CAM.setViewOffset(cw,ch,(.5-fx)*cw,(.5-fy)*ch,cw,ch);CAM.fov=port?30:24;CAM.updateProjectionMatrix();
  CAM.position.set(0,1.6,port?10.6:8.6);CAM.lookAt(0,.95,0);
  const ac=R.autoClear;R.setRenderTarget(null);R.autoClear=true;R.render(SC,CAM);R.autoClear=ac;}
// drag on the empty middle to turn Kip
ov.addEventListener('pointerdown',e=>{if(e.target!==ov)return;drag={x:e.clientX,y:yaw};});
addEventListener('pointermove',e=>{if(drag)yaw=drag.y+(e.clientX-drag.x)*.012;});addEventListener('pointerup',()=>drag=null);
ov.style.pointerEvents='auto';ov.style.touchAction='none';
$('.rot').onclick=()=>{spin=Math.PI*2/2.2;};
// ---------- open / close ----------
function open(){if(typeof running!=='undefined'&&!running)return;bind();try{hideOverlays();}catch(e){}if(!SC)build();trial=Object.assign({},D.wear);trialSet=D.set||null;sel=null;
  rebuild();ST.open=true;overlay='sty';ov.hidden=false;renderer.domElement.classList.add('styCv');document.body.classList.add('styOn');drawAll();lastT=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);}
function close(){ST.open=false;cancelAnimationFrame(raf);ov.hidden=true;document.body.classList.remove('styOn');if(overlay==='sty')overlay=null;dressGame();}
ST.BY=BY;ST.tryOn=id=>tryOn(id);ST.wearOnly=w=>{D.set=null;trialSet=null;D.wear=Object.assign({},w);trial=Object.assign({},w);store();rebuild();drawAll();};ST.open_=open;ST.close=close;ST.trySet=id=>{sel='k2_'+id;trialSet=id;rebuild();drawGrid();drawCard();};ST.wearSet=id=>{D.set=id;trialSet=id;store();rebuild();drawAll();};ST.yaw=v=>{yaw=v;};ST.D=()=>D;ST.CAT=CAT;ST.coins=n=>{if(n!=null)S.coins=n;return S.coins;};ST.running=()=>typeof running==='undefined'||!!running;/* QA handles */
// ---------- way in (Look Lab): a Style button on the left; ?style opens it once the game runs ----------
/* no HUD button: the ring menu's Outfit opens this page (part 188-hud2) */
// dress Kip in the game once the anime cast exists, then open the studio for the lab link
let tries=0;const t=setInterval(()=>{tries++;const A=window.__ANIME;if(A&&A.list&&A.list.some(x=>x.id==='kip'&&x.C)){clearInterval(t);dressGame();}if(tries>240)clearInterval(t);},500);
console.log('STYLE studio (Look Lab) on');
}catch(e){console.warn('style studio',e);}})();
