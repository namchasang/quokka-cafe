/* Guide as a book with tabs (Paul, 20 Dec 2026: 'ในหน้าต่างข้อมูล ทำให้เป็น tab ดูข้อมูลหลายแบบ ได้แบบ battle journal ที่มีหลายหน้า'; Look Lab ?guide2, remembered qc-guide2, ?noguide2 clears; GUIDE2_LIVE=false; window.__GUIDE2) */
(function(){
var GUIDE2_LIVE=false;
var on=GUIDE2_LIVE;
try{const q=location.search;if(/[?&]noguide2\b/.test(q))localStorage.removeItem('qc-guide2');else if(/[?&]guide2\b/.test(q))localStorage.setItem('qc-guide2','1');if(localStorage.getItem('qc-guide2')==='1')on=true;}catch(e){}
if(!on||typeof renderGuide!=='function')return;
const T=s=>typeof trS==='function'?trS(s):s;
/* ---- the pages. p = paragraphs, ul = bullet lines, rows = [name, text] pairs, where = "where to find it" line ---- */
const SOON='Coming soon';
const TABS=[
{id:'start',ic:'📖',n:'Start',pic:'home-art.webp',pages:[
 {t:'Your story',p:['Kip the quokka has just graduated and has dreamed since childhood of owning a business. He leaves his little home in Victoria Park for a café by the jetty on Rottnest Island.','Serve the ferry crowds, rebuild the island, make friends and explore. At the end of the story Mum and Dad move to the island too.']},
 {t:'A day in the game',p:['Time keeps running. The café opens at 7:00 and closes at 16:00. At night you can sleep in a bed at Kip\u2019s Home (after 20:00 it skips to morning).','Daily quests, daily gifts and shop picks reset by the real-world day on your device, not by the game day.']},
 {t:'Controls',rows:()=>typeof GUIDE_KEYS!=='undefined'?GUIDE_KEYS:[],p:['On phones and tablets the game plays sideways: the walk stick is bottom left and the round action button is bottom right.']},
 {t:'The book menu',p:['The book button (top right) opens a ring of buttons round Kip.'],rows:()=>[['Quests','The quest log'],['Outfit','Dress Kip'],['Bag','Items, seeds, keys, collections'],['Radio','Island Café station, volume, on/off'],['Shop','Kip\u2019s Garage & Shop'],['Settings','Options, language, account, help'],['Map','Local map and World map']]},
 {t:'Saving and your account',p:['The game saves by itself. Sign in with Google (Settings \u2192 Account & Shop) to keep a cloud save, show up in the world ranking and get your gems back on any device.','Open the title screen to load another save slot.']},
 {t:'Progress and unlocks',p:['New systems open up as the story moves on.'],rows:()=>typeof UNLOCKS!=='undefined'?UNLOCKS.map(u=>[(u.ok()?'\u2713 ':'\u{1F512} ')+u.name,u.ok()?'Unlocked':u.how]):[]}
]},
{id:'cafe',ic:'☕',n:'Café',pic:'art/scenes/rottnest-icecream.webp',pages:[
 {t:'Serving customers',p:['Gus shows you the counter, the coffee machine and the cake case. Make the order first, then serve it. Ferry waves bring the customers.','A customer waits longer when a seat is still free, and a little longer again under an umbrella.']},
 {t:'Café HQ',p:['Tap your coins (top right) to open Café HQ: hire staff, upgrade the café and change its style.','The Decorate box inside has big buttons for the Café Builder and the Deco Shop. Café levels add tables but never change the building.'],where:'Coins, top right'},
 {t:'Café Builder',p:['Use \u201C\u{1F3A8} Café Builder\u201D at the café front. Pick a piece, tap the ground to place it, then move, turn, paint, copy or put it away. Undo and redo are there, and a snap grid.','Chairs and stools become real seats for customers. Paths & floors can go under tables. You can save 3 layouts and add trees from the Trees tab.'],where:'Tap point at the café front'},
 {t:'Deco Shop',p:['Posy\u2019s Deco Shop stands near the Fresh Market. It sells decor pieces and sets. Three picks a day are 20% off. What you buy goes into storage and is free to place.','You can also open it from Shop in the book menu (the Decor tab).'],where:'Posy\u2019s shop, or Shop in the book menu'},
 {t:'Eating and stamina',p:['Skills and hard work use stamina. Food, a nap or a night\u2019s sleep restore it.','The Café menu next to the café sells flat white, smoothies, banana bread, lamingtons and bigger meals. Kip\u2019s Home has a fridge, a range and a coffee counter too.'],where:'\u201CCafé menu \u00B7 eat & drink\u201D'}
]},
{id:'maps',ic:'🗺️',n:'Maps & travel',pic:'art/scenes/world-map-painted.webp',pages:[
 {t:'Places to visit',p:['Rottnest Island is home. From there the world opens up:'],ul:['Quokka Farm: Kip\u2019s garden, through the hut on Rottnest','Serpentine Falls: camp, creek, forest and lookouts','Brick Town: outback mining town, with its Outpost, Salt Lake, Old Diggings and Wildflower Plains','Fremantle: needs the Perth Pass','Timber Town and the lands beyond it','Perth and Columbus Town are coming soon']},
 {t:'Minimap and World map',p:['The round minimap shows your quest pin. Tap it for the big map: signs for shops, people, ferries and things to do, with filter chips. Tap a sign to see its name.','The World map button opens the painted map of every place, with its state: Open, Perth Pass, Quest or Soon, and a pin where you are.'],where:'Map in the book menu'},
 {t:'Trains and stations',p:['Trains leave from Fremantle Station. One loop line runs round the stations, and a red shuttle runs to Brick Town from Platform 2 across the footbridge. A ride costs one fare.','Tap the ticket gates to go onto the platforms, and tap the gate out to reach the town. Every station is open even if its town is still locked.'],where:'Fremantle Station'},
 {t:'Ferries and boats',p:['Talk to Gus at the jetty desk for the ferry to Fremantle Station and for his harbour and boat menus. The ticket office at Fremantle Station (Mavis) sends you home to Rottnest, landing at the café.']},
 {t:'Postie Ken',p:['Postie Ken stands by a red post box in every town. Pay 100 coins and he takes you to any open town straight away. The first time you open the map in a new town he explains how it works.']},
 {t:'Marlo\u2019s van and your campervan',p:['Ride to Serpentine Falls with Marlo at her van, free from day one.','You can buy your own campervan in the Garage for 5,000 coins. It parks at Fremantle Station, and you can drive it to the Serpentine camp and sleep in it to refill stamina.']},
 {t:'Take me there',p:['The \u{1F9ED} Take me there button follows your tracked quest through gates and maps with a walking line. It never does café work for you. If a gate is locked it tells you why.']}
]},
{id:'quests',ic:'📜',n:'Quests',pic:'art/scenes/rottnest-jetty-fishing.webp',pages:[
 {t:'Main, side and daily',p:['Open the quest log from the book menu. Tabs: All, Main, Side, Daily and Completed.','Main story lines open chapters and places. Side quests join the log when you talk to their person. Daily quests reset by the real-world day.']},
 {t:'Track a quest',p:['Press Track Quest and it shows on the HUD card with a pin on the map. The card also holds the Take me there button. A new quest appears as a notice in the middle of the screen once you close the talk box.']},
 {t:'Island life',p:['The first main line teaches the core of the game: serve 5 customers, hire your first staff at Café HQ, chop wood with Marlo, build something in the Island Builder, decorate with the Café Builder, grow a crop at Quokka Farm and open the map.','After that, Gus has a line for Brick Town: bricks for the island.']},
 {t:'Rebuild quests',p:['The storm wrecked some buildings. Their owners return when you build their building in the Island Builder. Buildings and items that belong to a quest are locked: you can move and turn them but not remove them.']},
 {t:'Daily gift',p:['A calendar of 28 gifts opens once a day: coins, wood, café stock, bricks and decor pieces. A month\u2019s last day brings a special gift. Missing a day never resets the calendar.'],where:'Café HQ \u2192 Daily gift'},
 {t:'Mail and friends',p:['Check the mailbox beside the café: letters from Mum, friends and new places. Press Friend (F) near a character to chat daily and give one gift a day. Hearts open friendship events.']}
]},
{id:'adv',ic:'⚔️',n:'Adventure',tag:SOON,pic:'art/scenes/brick-town.webp',pages:[
 {t:'Adventure and battle',tag:SOON,p:['Real-time action in the wild lands around the towns. Walk up to a monster, use your skills and keep an eye on health and stamina. Win fights to earn XP, coins, drops and monster cards.','Battle opens for every player soon.'],ul:['Skills 1 to 4 on the keys 1-4 or the skill buttons','Hotbar keys 5 6 7 8 9 0 hold Health and Stamina Tonics','Auto Attack walks to the next monster and fights for you']},
 {t:'Jobs',tag:SOON,p:['Your job decides how you fight. Job quests unlock the others.'],rows:()=>[['Brewmaster','Café-style support fighter and healer. The first job'],['Guardian','Acorn Shield, quest from Mudge at Brick Outpost, Lv 8'],['Ranger','Boomerang Season, quest from Quill in Jarrah Forest, Lv 15'],['Tide Mage','Songs of the Shell, quest from Coral at Mill Lake, Lv 22']]},
 {t:'Where to fight',tag:SOON,p:['Each map has its own monsters and level range. Levels go up to 50 and each map stays within a few levels of the one before.'],ul:['Fern Falls and Valley Bridge: Capy Mushroom, Leaf Boar, Honeybee and the boss Queen Weaver','Salt Lake, Wildflower Plains, Brick Outpost and Old Diggings: Sand-Scuttler, Scrub-Emu, Bush-Wombat and the elite Ironbark Goanna-Brute','Old Diggings also hides the boss Goliath Red-Ridge Megalania'],where:'Battle Journal \u2192 Monsters tab \u2192 Take me there'},
 {t:'Monsters, elites and bosses',tag:SOON,p:['Normal monsters come in groups. Elites hit harder and drop more. Bosses stand alone and have a level gate.','Some monsters dodge now and then: Sand-Scuttler, Scrub-Emu and the Goanna-Brute. A dodged hit does no damage, so keep attacking.','Numbers pop up over each hit: big gold ones are crits, green is healing, small pink is damage you take.']},
 {t:'Cards',tag:SOON,p:['Monsters can drop a card when they fall. A centred box tells you when you get one. Cards live in the Cards tab of the Battle Journal.','Extra copies level a card up by themselves. After level 5 a copy turns into Card Dust.','Put up to three cards in your deck. Slots 4, 5 and 6 open at battle levels 15, 30 and 45. Deck cards give small bonuses such as attack, max health, stamina regen, heal power, move speed, skill cooldown, less damage taken and cheaper skills. Every different card you own adds a little attack and health too.']},
 {t:'The adventurers\u2019 pub',tag:SOON,p:['Fern Falls pub is the safe base: the adventure board, Mara at the bar and rooms upstairs where you rest to refill health and stamina. If Kip is knocked out he wakes in a guest bed with nothing lost.','Kip\u2019s Home also stands in Fern Falls, by the pool, with a bed, kitchen and your decor.']},
 {t:'Battle Journal',tag:SOON,p:['The Battle Journal is a book with tabs for your gear, items, monsters and cards. Equipment has a Job outfit switch: on shows the job\u2019s battle outfit, off shows the outfit you chose in Outfit.','The Monsters tab lists every monster with a picture, level, health, drops, moves and the maps where it lives. It opens on monsters near your own level. Take me there walks you to the right map.'],where:'Book menu \u2192 Quests, or the Journal button in Fern Falls'}
]},
{id:'home',ic:'🏡',n:'Home & Farm',pic:'art/scenes/quokka-shed-path.webp',pages:[
 {t:'Island Builder',p:['Build your own Rottnest: roads, paths, houses, shops, trees and decorations. Open it from Settings \u2192 Play \u2192 Island Builder.','Houses and shops need wood. Once you have met Foreman Ruby in Brick Town they need bricks too. Tapping the café or the jetty in the builder shows an Upgrade button.'],where:'Settings \u2192 Play'},
 {t:'Wood and bricks',p:['Chop wood at any tree in the camp (2 wood, each tree once a day). Ask Marlo what wood builds.','In Brick Town, make bricks at the kilns with three taps in time. Big Mick\u2019s clay haul and the hardware pallets bring bricks too.']},
 {t:'Quokka Farm',p:['Enter the garden hut on Rottnest to reach Kip\u2019s farm: raised beds, a shed, a tank and a view of the bay. Plant, water (Kip carries a watering can) and harvest when a bed sparkles. Kupt the Botanist gives growing tips.','The camera buttons turn the view round Kip.'],where:'Garden hut on Rottnest'},
 {t:'Kip\u2019s Home and the Shed',p:['Kip\u2019s Home stands near the café, and the Quokka Shed stands at the farm. Both open into the same room.','Inside you can nap or sleep in a bed, sit on a sofa, eat from the fridge, cook on the range, make coffee and open your bag from the chest of drawers.']},
 {t:'Decorate the room',p:['Use \u201C\u{1F3A8} Decorate\u201D inside. Pick a piece, tap the floor to move it, or press and hold a placed piece to drag it. Buy pieces in the Deco Shop or make furniture in Timber Town. The outside look has wall, roof, window, porch, fence and flower options.']}
]},
{id:'fun',ic:'🎣',n:'Activities',pic:'art/scenes/serpentine.webp',pages:[
 {t:'Fishing',p:['Cast, wait for the float to go under, then tap in time. Rare fish need 2 to 4 taps with the needle in the green; two misses lose the fish. Sell fish at the Fresh Market.']},
 {t:'Boat race',p:['The race board at the Main Jetty starts a race round the island in a jet ski, tour boat or your own boat. The first three races of the real day pay coins.']},
 {t:'At the Serpentine camp',p:['Swim in the falls pool, roast a marshmallow, go stargazing after dark, fish in the creek, ride the quad bike or grill food at the barbecue. Kookaburra families laugh in the early morning.']},
 {t:'Brick Town jobs',p:['Drive the loader on the clay haul job, fossick for gold and fossils, bring pies to Digger Dan and race land yachts on Salt Lake.']},
 {t:'Timber Town crafts',p:['Chop logs, saw planks and work at the bench to make furniture for the townsfolk. Each piece you make joins your decor collection.']},
 {t:'Photos',p:['The Photo button only appears at a photo spot. Postcards and photo sets reward you for finding the best views.']}
]},
{id:'shop',ic:'🛍️',n:'Shop & Outfit',pic:'art/scenes/shop-beach.webp',pages:[
 {t:'Kip\u2019s Garage & Shop',p:['Shop in the book menu opens the Garage: Vehicles, Boats, Decor and Gems. Drag the model to turn it. You can test-ride a vehicle before you buy.','Colours for every vehicle are free.'],where:'Shop in the book menu'},
 {t:'Gems',p:['Gem packs are bought with a card through the secure Stripe checkout and need a Google sign-in. Your balance and what you own are kept on the server, so they follow you to any device.']},
 {t:'Outfit',p:['Outfit in the book menu dresses Kip: whole outfit sets, tops, bottoms, shoes, hats and accessories. Coin items can be bought; gem items you can try on. What you wear is saved with the game.']},
 {t:'Your own car',p:['Pick \u201CDrive this one\u201D on a car you own, and V (or the Ride button) gives you that car on every map except Rottnest Island, the farm, the shed and the stations. On Rottnest Kip keeps his bike.']},
 {t:'Support the developer',p:['If you enjoy the game, the Tip the developer button in the Deco Shop panel and the Supporter Pack help a lot. Thank you.']}
]},
{id:'help',ic:'❓',n:'Help',pic:'home-art.webp',pages:[
 {t:'Settings',p:['Settings (book menu) holds Graphics Low, Medium or High, Camera tilt, Outline strength, Language, the Radio and your Account. Phones start on Medium. The game speaks English, Thai, Chinese, Japanese and Korean, with more on the way.']},
 {t:'Hide the HUD',p:['The small eye button above Photo hides every button for clean screenshots. Tap the faint eye to bring them back.']},
 {t:'Stuck?',p:['If Kip can\u2019t move, open Settings \u2192 Unstuck. Kip hops to the nearest safe spot and clears any stuck ride or dialog.'],where:'Settings \u2192 Unstuck'},
 {t:'Pause',p:['Press Esc or the pause button to stop time. The game also pauses when you switch apps or tabs, and when you open a menu.']},
 {t:'Radio',p:['The Island Café station plays the songs made for the game. Skip songs, set the volume or turn it off in Radio.']},
 {t:'Island Code',p:['In Settings \u2192 Island Code you get a code like QK-4821. Friends type it to visit your island. Never share codes you don\u2019t want visited.']}
]}
];
const CSS=`
#guideOv.gb2 .card{display:none!important}
#gbk{--ink:#4a2f1d;--gold:#c9a24a;position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;width:min(1100px,97vw);height:min(640px,calc(100dvh - 16px));display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);border-radius:24px;color:var(--ink);font-family:Fredoka,Mitr,sans-serif;font-weight:600;
 background:radial-gradient(130% 100% at 50% 0,#8c5232,#6b3a22 55%,#4a2616);box-shadow:0 0 0 3px #351a0e,0 24px 64px #000c,inset 0 0 0 2px #a86d44,inset 0 0 36px #2a1209}
#gbk:before{content:'';position:absolute;inset:7px;border:2px dashed #c79a5c99;border-radius:18px;pointer-events:none}
#gbk .gbH{position:relative;display:flex;align-items:flex-end;gap:6px;padding:14px 70px 0 26px;min-height:54px;z-index:2}
#gbk .gbH>span{flex:none;align-self:flex-end;margin-right:8px;padding:9px 22px 8px;border-radius:14px 14px 0 0;font:900 20px Fredoka,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#f5dfae;background:linear-gradient(#7d4529,#5d2f1b);border:2px solid #3c1d10;border-bottom:0}
#gbk nav{flex:1;display:flex;gap:5px;align-items:flex-end;min-width:0;overflow-x:auto;scrollbar-width:none}
#gbk nav::-webkit-scrollbar{display:none}
#gbk nav button{position:relative;flex:none;padding:8px 15px 7px;border-radius:11px 11px 0 0;font:700 15px Fredoka,sans-serif;color:#f1d9a3;background:linear-gradient(#6f3d24,#54291a);border:2px solid #3c1d10;border-bottom:0;white-space:nowrap;cursor:pointer;box-shadow:inset 0 0 0 2px #a8714a55}
#gbk nav button.sel{margin-bottom:-2px;padding-bottom:10px;color:#4b2a12;background:linear-gradient(#fbe7ae,#eec770 70%,#e8bd62);border-color:#7b4a22;z-index:2}
#gbk nav button i{font-style:normal;margin-right:5px}
#gbk .gbX{position:absolute;right:16px;top:10px;width:42px;height:42px;padding:0;border-radius:50%;font:900 20px/1 Fredoka,sans-serif;color:#5a3414;cursor:pointer;background:radial-gradient(circle at 40% 30%,#f9e3a0,#d3a23c 70%,#a97520);border:3px solid #7a4b17;box-shadow:0 0 0 3px #4a2a10,0 4px 8px #0006}
#gbk .gbM{position:relative;z-index:1;margin:0 22px 22px;display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.25fr);min-height:0;border-radius:6px 6px 12px 12px;border:2px solid #8f6a3a;
 background:linear-gradient(90deg,#e9d6a8 0,#f8edcf 7%,#f6e8c6 50%,#f8edcf 93%,#e8d4a4 100%);
 box-shadow:-4px 0 0 #e8d7ad,-7px 0 0 #c9ae79,4px 0 0 #e8d7ad,7px 0 0 #c9ae79,inset 0 0 50px #b8935655}
#gbk .gbL{min-height:0;overflow-y:auto;scrollbar-width:none;padding:22px 30px 18px 34px}
#gbk .gbL::-webkit-scrollbar,#gbk .gbR::-webkit-scrollbar{display:none}
#gbk .gbL h3{margin:0 0 10px;font:900 26px Fredoka,sans-serif;color:#4a2c18}
#gbk .gbL h3 small{display:block;font:600 13px Fredoka,sans-serif;color:#7a5636;letter-spacing:.04em}
#gbk .gbL button{display:grid;grid-template-columns:28px minmax(0,1fr) auto;align-items:center;gap:6px;width:100%;text-align:left;padding:8px 10px;margin:0 0 3px;border:0;border-bottom:1px dotted #b79a68;background:none;font:700 16px Fredoka,sans-serif;color:#4a2c18;cursor:pointer;border-radius:8px}
#gbk .gbL button em{font:600 13px Fredoka,sans-serif;color:#8a6a46;font-style:normal}
#gbk .gbL button.sel{background:linear-gradient(90deg,#f6d77d,#f0c25a);box-shadow:inset 0 0 0 2px #c9953a}
#gbk .gbR{min-height:0;overflow-y:auto;scrollbar-width:none;padding:18px 34px 14px 30px;display:flex;flex-direction:column}
#gbk .pic{flex:none;height:clamp(70px,24dvh,170px);border-radius:12px;background:#bfe3ef center/cover no-repeat;box-shadow:inset 0 0 0 3px #fffbe9,0 0 0 2px #b9985f}
#gbk .gbR h4{margin:12px 0 4px;font:900 24px Fredoka,sans-serif;color:#4a2c18;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
#gbk .tag{padding:2px 12px;border-radius:999px;background:#ffd86b;color:#5a3a08;font:700 13px Fredoka,sans-serif}
#gbk .gbR p{margin:6px 0 0;font:600 16px/1.5 Fredoka,Mitr,sans-serif;color:#5a3d28}
#gbk .gbR ul{margin:8px 0 0;padding-left:20px;font:600 15.5px/1.45 Fredoka,Mitr,sans-serif;color:#5a3d28}
#gbk .rows{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;margin:10px 0 0;font:600 15px/1.35 Fredoka,Mitr,sans-serif}
#gbk .rows b{color:#4a2c18}#gbk .rows span{color:#6a4d34}
#gbk .where{margin-top:10px;padding:6px 12px;border-radius:10px;background:#f3e1b2;border:1px dashed #b98a45;font:700 14px Fredoka,sans-serif;color:#6a4520}
#gbk .pg{margin-top:auto;position:sticky;bottom:-10px;padding:12px 0 6px;background:linear-gradient(rgba(246,232,198,0),#f6e8c6 40%);display:flex;align-items:center;justify-content:center;gap:16px;font:700 15px Fredoka,sans-serif;color:#7a5636}
#gbk .pg button{width:40px;height:34px;border-radius:12px;border:2px solid #7b4a22;background:linear-gradient(#fbe7ae,#eec770);color:#4b2a12;font:900 22px/1 Fredoka,sans-serif;cursor:pointer;padding:0}
#gbk .pg button:disabled{opacity:.35;cursor:default}
@media (max-height:520px){#gbk{border-radius:16px}#gbk .gbH{min-height:42px;padding-top:8px}#gbk .gbH>span{font-size:15px;padding:6px 14px 5px}#gbk nav button{font-size:13px;padding:6px 10px 5px}#gbk .gbX{width:34px;height:34px;top:6px;font-size:16px}#gbk .gbM{margin:0 14px 14px}#gbk .gbL{padding:12px 16px 10px 20px}#gbk .gbL h3{font-size:19px;margin-bottom:6px}#gbk .gbL button{font-size:13.5px;padding:5px 6px}#gbk .gbR{padding:10px 18px 8px 16px}#gbk .gbR h4{font-size:19px;margin-top:8px}#gbk .gbR p{font-size:13.5px;line-height:1.4}#gbk .gbR ul,#gbk .rows{font-size:13px}#gbk .pic{height:clamp(46px,22dvh,100px)}#gbk .pg{padding-top:6px}}
@media (max-width:700px){#gbk .gbM{grid-template-columns:minmax(0,.8fr) minmax(0,1.3fr)}}`;
let tab=0;const pgs={};let root=null;
function ensure(){if(root&&root.isConnected)return root;const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);const ov=document.getElementById('guideOv');if(!ov)return null;root=document.createElement('div');root.id='gbk';ov.appendChild(root);ov.classList.add('gb2');return root;}
function build(){const R=ensure();if(!R)return;const D=TABS[tab];const i=Math.min(pgs[D.id]||0,D.pages.length-1);const P=D.pages[i];
 R.innerHTML='<div class="gbH"><span></span><nav></nav><button type="button" class="gbX" aria-label="Close">\u2715</button></div><div class="gbM"><div class="gbL"></div><div class="gbR"></div></div>';
 R.querySelector('.gbH>span').textContent=T('Guide');
 const nav=R.querySelector('nav');TABS.forEach((d,k)=>{const b=document.createElement('button');b.type='button';if(k===tab)b.className='sel';b.innerHTML='<i></i><b></b>';b.querySelector('i').textContent=d.ic;b.querySelector('b').textContent=T(d.n);b.onclick=()=>{tab=k;build();};nav.appendChild(b);});
 R.querySelector('.gbX').onclick=()=>hideOverlays();
 const L=R.querySelector('.gbL');L.innerHTML='<h3><small></small></h3>';L.querySelector('h3').insertBefore(document.createTextNode(T(D.n)),L.querySelector('small'));L.querySelector('small').textContent=(i+1)+' / '+D.pages.length;
 D.pages.forEach((p,k)=>{const b=document.createElement('button');b.type='button';if(k===i)b.className='sel';b.innerHTML='<b></b><span></span><em></em>';b.querySelector('b').textContent=(k+1)+'.';b.querySelector('span').textContent=T(p.t);b.querySelector('em').textContent=p.tag?T(p.tag):'';b.onclick=()=>{pgs[D.id]=k;build();};L.appendChild(b);});
 const Rr=R.querySelector('.gbR');const pic=document.createElement('div');pic.className='pic';pic.style.backgroundImage='url('+D.pic+')';pic.style.backgroundPosition=['50% 45%','20% 60%','80% 50%','50% 70%'][i%4];Rr.appendChild(pic);
 const h=document.createElement('h4');h.textContent=T(P.t);if(P.tag){const s=document.createElement('span');s.className='tag';s.textContent=T(P.tag);h.appendChild(s);}Rr.appendChild(h);
 (P.p||[]).forEach(t=>{const e=document.createElement('p');e.textContent=T(t);Rr.appendChild(e);});
 if(P.ul){const u=document.createElement('ul');P.ul.forEach(t=>{const li=document.createElement('li');li.textContent=T(t);u.appendChild(li);});Rr.appendChild(u);}
 if(P.rows){let rw=[];try{rw=P.rows()||[];}catch(e){}if(rw.length){const g=document.createElement('div');g.className='rows';rw.forEach(([a,b])=>{const x=document.createElement('b');x.textContent=T(a);const y=document.createElement('span');y.textContent=T(b);g.append(x,y);});Rr.appendChild(g);}}
 if(P.where){const w=document.createElement('div');w.className='where';w.textContent='\u{1F4CD} '+T(P.where);Rr.appendChild(w);}
 const pg=document.createElement('div');pg.className='pg';pg.innerHTML='<button type="button" class="pv" aria-label="Previous">\u2039</button><span></span><button type="button" class="nx" aria-label="Next">\u203A</button>';pg.querySelector('span').textContent=(i+1)+' / '+D.pages.length;
 const pv=pg.querySelector('.pv'),nx=pg.querySelector('.nx');pv.disabled=i<=0&&tab<=0;nx.disabled=i>=D.pages.length-1&&tab>=TABS.length-1;
 pv.onclick=()=>step(-1);nx.onclick=()=>step(1);Rr.appendChild(pg);{const sn=nav.querySelector('.sel');if(sn){var nr=nav.getBoundingClientRect(),sr=sn.getBoundingClientRect();nav.scrollLeft=Math.max(0,nav.scrollLeft+sr.left-nr.left-nr.width/2+sr.width/2)};}}
/* ‹ › turn the page; past the last page of a tab it goes on to the next tab */
function step(d){const D=TABS[tab];const i=(pgs[D.id]||0)+d;if(i>=0&&i<D.pages.length){pgs[D.id]=i;}else if(d>0&&tab<TABS.length-1){tab++;pgs[TABS[tab].id]=0;}else if(d<0&&tab>0){tab--;pgs[TABS[tab].id]=TABS[tab].pages.length-1;}build();}
renderGuide=function(){build();};
window.addEventListener('keydown',e=>{if(typeof overlay==='undefined'||overlay!=='guide')return;if(e.key==='ArrowRight'){step(1);e.preventDefault();}else if(e.key==='ArrowLeft'){step(-1);e.preventDefault();}});
window.__GUIDE2={on:true,TABS,open(t,p){if(t!=null)tab=Math.max(0,Math.min(TABS.length-1,+t||0));if(p!=null)pgs[TABS[tab].id]=+p||0;showOverlay('guide');build();}};
})();
