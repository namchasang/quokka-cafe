// Battle Journal as a leather-bound book (Paul, 19 Dec 2026: "ปรับ ui ให้มี design แบบในรูป").
// Skin only: it is appended after every older journal rule, so the markup and the logic in scene.js stay the same.
const uri=svg=>'url("data:image/svg+xml;utf8,'+encodeURIComponent(svg)+'")';
const leaf=(x,y,r,fill)=>`<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0C8-9 20-9 24-3 30-4 34 2 30 6 34 11 28 16 22 13 16 19 6 15 4 8Z" fill="${fill}" stroke="#8a7440" stroke-width="1"/><path transform="translate(${x} ${y}) rotate(${r})" d="M2 3C12 3 20 4 27 3" stroke="#8a7440" stroke-width="1" fill="none"/>`;
const vine=flip=>`<svg xmlns="http://www.w3.org/2000/svg" width="52" height="150" viewBox="0 0 52 150"><g ${flip?'transform="translate(52 0) scale(-1 1)"':''}><path d="M8 0C20 30 -2 60 10 90 18 112 8 130 12 150" stroke="#9a8450" stroke-width="2.4" fill="none"/>${leaf(10,14,-30,'#cdb77d')}${leaf(10,48,200,'#d8c48a')}${leaf(11,84,-20,'#cdb77d')}${leaf(12,118,205,'#d8c48a')}<g transform="translate(24 66)"><ellipse cx="0" cy="8" rx="7" ry="9" fill="#d3b36e" stroke="#8a7440"/><path d="M-8 2Q0-8 8 2Z" fill="#b99552" stroke="#8a7440"/></g></g></svg>`;
const ribbon=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 600" preserveAspectRatio="none"><path d="M12 0C28 60-4 140 12 220 28 300 0 380 14 460 24 520 30 560 26 592L38 574 52 598C50 560 56 520 48 470 34 400 54 320 40 240 28 160 52 90 42 0Z" fill="#a82424"/><path d="M12 0C28 60-4 140 12 220 28 300 0 380 14 460 24 520 30 560 26 592" stroke="#e5b653" stroke-width="1.6" stroke-dasharray="6 5" fill="none" transform="translate(5 0)"/><path d="M42 0C52 90 28 160 40 240 54 320 34 400 48 470" stroke="#e5b653" stroke-width="1.6" stroke-dasharray="6 5" fill="none" transform="translate(-5 0)"/></svg>`;
const corner=`<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" viewBox="0 0 84 84"><path d="M4 4H64V16H16V64H4Z" fill="#c9a24a" stroke="#6b4a14" stroke-width="2"/><path d="M10 10H58M10 10V58" stroke="#f1d891" stroke-width="2"/><circle cx="26" cy="26" r="5" fill="#f1d891" stroke="#6b4a14"/></svg>`;
const paper='linear-gradient(90deg,#e9d6a8 0,#f8edcf 7%,#f6e8c4 44%,#e2cc98 49%,#b49a68 49.8%,#e6d2a0 50.4%,#f6e8c6 55%,#f8edcf 93%,#e8d4a4 100%)';
export const bookCss=`
/* ---- the book ---- */
.brewRoot #book.brew-journal{--ink:#4a2f1d;--gold:#c9a24a;--serif:'Cinzel','Trajan Pro','Palatino Linotype',Georgia,serif;
 width:min(1180px,97vw);height:min(690px,94dvh);max-height:94dvh;padding:0;border:0;border-radius:26px;overflow:visible;color:var(--ink);font-weight:700;
 background:radial-gradient(130% 100% at 50% 0,#8c5232,#6b3a22 55%,#4a2616);
 box-shadow:0 0 0 3px #351a0e,0 24px 64px #000c,inset 0 0 0 2px #a86d44,inset 0 0 36px #2a1209}
.brewRoot #book.brew-journal[open]{display:grid!important;grid-template-rows:auto minmax(0,1fr) auto;overflow:visible}
html #book.brew-journal::backdrop{background:repeating-linear-gradient(95deg,#5b3e26 0 22px,#654529 22px 25px,#563a23 25px 52px),#4a3220;backdrop-filter:none}
.brewRoot #book.brew-journal:before{content:'';position:absolute;inset:7px;border:2px dashed #c79a5c99;border-radius:20px;pointer-events:none;z-index:0}
.brewRoot #book.brew-journal:after{content:'';position:absolute;inset:-6px;pointer-events:none;z-index:6;
 background:${uri(corner)} left top/54px 54px no-repeat,${uri(corner.replace('<path','<g transform="translate(84 0) scale(-1 1)"><path').replace('</svg>','</g></svg>'))} right top/54px 54px no-repeat,${uri(corner.replace('<path','<g transform="translate(0 84) scale(1 -1)"><path').replace('</svg>','</g></svg>'))} left bottom/54px 54px no-repeat,${uri(corner.replace('<path','<g transform="translate(84 84) scale(-1 -1)"><path').replace('</svg>','</g></svg>'))} right bottom/54px 54px no-repeat}

/* tabs on the top edge */
.brewRoot #book.brew-journal header{position:relative;z-index:3;display:flex;align-items:flex-end;gap:6px;padding:20px 78px 0 34px;background:transparent;top:auto;color:#f3deb0;min-height:68px}
.brewRoot #book.brew-journal header span{flex:none;align-self:flex-end;margin-right:10px;padding:13px 30px 11px;border-radius:16px 16px 0 0;font:900 25px var(--serif);letter-spacing:.04em;text-transform:uppercase;color:#f5dfa6;text-shadow:0 2px #2a1209;
 background:linear-gradient(#7d4529,#5d2f1b);border:2px solid #3c1d10;border-bottom:0;box-shadow:inset 0 0 0 2px #a8714a77,inset 0 -3px 6px #0004}
.brewRoot #book.brew-journal header nav{flex:1;display:flex;gap:6px;align-items:flex-end;min-width:0}
.brewRoot #book.brew-journal header nav button{position:relative;flex:none;padding:10px 20px 8px;border-radius:12px 12px 0 0;font:800 17px var(--serif);letter-spacing:.03em;text-transform:uppercase;color:#f1d9a3;text-shadow:0 1px #2a1209;
 background:linear-gradient(#6f3d24,#54291a);border:2px solid #3c1d10;border-bottom:0;box-shadow:inset 0 0 0 2px #a8714a55;white-space:nowrap}
.brewRoot #book.brew-journal header nav button:before{content:'';position:absolute;inset:3px;border:1px dashed #d1a36a77;border-bottom:0;border-radius:9px 9px 0 0;pointer-events:none}
.brewRoot #book.brew-journal header nav button.sel{margin-bottom:-2px;padding-bottom:12px;color:#4b2a12;text-shadow:0 1px #fff5;background:linear-gradient(#fbe7ae,#eec770 70%,#e8bd62);border-color:#7b4a22;z-index:2}
.brewRoot #book.brew-journal header nav button.sel:before{border-color:#a9782e88}
.brewRoot #book.brew-journal header #done{position:absolute;right:24px;top:18px;width:50px;height:50px;padding:0;border-radius:50%;font:900 26px/1 var(--serif);color:#5a3414;
 background:radial-gradient(circle at 40% 30%,#f9e3a0,#d3a23c 70%,#a97520);border:3px solid #7a4b17;box-shadow:0 0 0 3px #4a2a10,0 4px 8px #0006,inset 0 2px #fff8}

/* the two pages */
.brewRoot #book.brew-journal main{position:relative;z-index:1;margin:0 26px;padding:30px 44px 26px;gap:0;min-height:0;overflow-y:auto;overflow-x:hidden;border-radius:6px 6px 14px 14px;border:2px solid #8f6a3a;
 background:${paper};
 box-shadow:-4px 0 0 #e8d7ad,-7px 0 0 #c9ae79,-10px 0 0 #e8d7ad,-13px 0 0 #b9985f,4px 0 0 #e8d7ad,7px 0 0 #c9ae79,10px 0 0 #e8d7ad,13px 0 0 #b9985f,inset 0 0 50px #b8935655,inset 0 8px 14px #8a653a33}
.brewRoot #book.brew-journal main:before{content:'';position:absolute;inset:14px;border:1px solid #cdb27e;border-radius:6px;pointer-events:none}
.brewRoot #book.brew-journal main>*{position:relative}
.brewRoot #book.brew-journal #ribbon{display:block;grid-area:1/1/-1/-1;position:absolute;z-index:5;pointer-events:none;top:86px;bottom:auto;height:calc(min(690px,94dvh) - 100px);left:calc(50% - 26px);width:52px;background:${uri(ribbon)} center/100% 100% no-repeat;filter:drop-shadow(2px 3px 2px #0005)}

/* the journal pages that use the whole spread */
.brewRoot #book.brew-journal.job-page #gear,.brewRoot #book.brew-journal.job-page aside{display:none!important}
.brewRoot #book.brew-journal.job-page #sheet{width:100%}

/* page layout: profile on the left, content on the right */
.brewRoot #book.brew-journal main{display:grid;grid-template-columns:1fr 1fr;column-gap:84px}
.brewRoot #book.brew-journal.equipment main{grid-template-columns:27% 21% 1fr;column-gap:26px}
.brewRoot #book.brew-journal.equipment main>#gear{padding-right:6px}
.brewRoot #book.brew-journal.inventory-page main,.brewRoot #book.brew-journal.job-page main{display:block;padding:26px 44px}
.brewRoot #book.brew-journal.inventory-page aside,.brewRoot #book.brew-journal.job-page aside{display:none}
.brewRoot #book.brew-journal.inventory-page #sheet,.brewRoot #book.brew-journal.job-page #sheet{padding:0}

/* ink */
.brewRoot #book.brew-journal h3{font:900 30px var(--serif);color:#4a2c18;margin:0 0 8px;letter-spacing:.02em}
.brewRoot #book.brew-journal #gear>h3:first-letter,.brewRoot #book.brew-journal #sheet>.line:first-child>h3:first-letter{}
.brewRoot #book.brew-journal #gear>h3:first-letter{font-size:1.15em;color:#f1d68e;background:#6e3d22;padding:0 6px;margin-right:2px;border:2px solid #b98a45;border-radius:3px}
.brewRoot #book.brew-journal small{color:#7a5636;letter-spacing:.04em}
.brewRoot #book.brew-journal p{font-weight:600;color:#5a3d28}
.brewRoot #book.brew-journal .line{color:#4a2c18}

/* buttons on the page */
.brewRoot #book.brew-journal main button{border-radius:12px;color:#4a2c18;background:linear-gradient(#fff6dc,#f0dcad);border:2px solid #b08a52;box-shadow:0 2px #9a763f66,inset 0 1px #fff9}
.brewRoot #book.brew-journal main button.sel,.brewRoot #book.brew-journal main button.primary{background:linear-gradient(#fbe29a,#e8b852);border-color:#9a6a22;box-shadow:0 2px #7a521866,inset 0 1px #fffa;color:#4a2a10}
.brewRoot #book.brew-journal main button.picked{background:linear-gradient(#fff2c4,#f4d886);border-color:#c18a2a}
.brewRoot #book.brew-journal main button:disabled{opacity:.45}

/* Character Profile (left page of Skill Tree, Auto Combat) */
.brewRoot #book.brew-journal aside{display:flex;flex-direction:column;align-items:center;justify-content:space-between;align-self:stretch;min-height:0;padding:70px 48px 66px;border:0;border-radius:0;text-align:center;overflow:visible;
 background:${uri(vine(false))} left 0 top 70px/40px auto repeat-y,${uri(vine(true))} right 0 top 70px/40px auto repeat-y}
.brewRoot #book.brew-journal aside:before{display:block;content:'CHARACTER PROFILE';position:absolute;left:0;right:0;top:4px;inset-inline:0;bottom:auto;height:auto;background:none;font:900 28px var(--serif);letter-spacing:.04em;color:#4a2c18;text-align:center;border-bottom:2px solid #c9ae79;padding-bottom:10px}
.brewRoot #book.brew-journal aside:after{content:'';position:absolute;z-index:0;left:46px;right:46px;top:58px;bottom:24px;border:3px double #c8ad78;border-radius:999px 999px 16px 16px/190px 190px 16px 16px;background:radial-gradient(circle at 50% 36%,#fffdf5,#f8edcf 62%,#efdfb6)}
.brewRoot #book.brew-journal aside>*{position:relative;z-index:1}
.brewRoot #book.brew-journal aside small{color:#6b4a2d;font:700 15px var(--serif);letter-spacing:.06em;text-transform:uppercase}
.brewRoot #book.brew-journal aside h2{font:900 52px var(--serif);margin:0;line-height:1;color:#4a2c18;text-shadow:0 1px #fff8}
.brewRoot #book.brew-journal aside #rank{font:800 20px var(--serif);color:#4a2c18}
.brewRoot #book.brew-journal aside #model{flex:1;min-height:0;width:100%;display:grid;place-items:center}
.brewRoot #book.brew-journal aside #model:before{display:none}
.brewRoot #book.brew-journal aside canvas{max-height:100%;width:auto;max-width:100%;filter:drop-shadow(0 6px 5px #5a3a1a33)}
.brewRoot #book.brew-journal aside>div:last-child{font:800 19px var(--serif);color:#4a2c18;display:flex;flex-direction:column;gap:2px;padding-bottom:8px}
.brewRoot #book.brew-journal aside>div:last-child small{font:700 15px var(--serif);text-transform:none;letter-spacing:.02em}
.brewRoot #book.brew-journal.equipment aside{padding:18px 8px 12px;background:none;border:2px solid #cdb27e;border-radius:10px;box-shadow:inset 0 0 0 4px #f6e9c6,inset 0 0 0 5px #d6bd88}
.brewRoot #book.brew-journal.equipment aside:before{display:none}
.brewRoot #book.brew-journal.equipment aside:after{display:none}
.brewRoot #book.brew-journal.equipment aside h2{font-size:46px}

/* Equipment page */
.brewRoot #book.brew-journal #gear .closet{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}
.brewRoot #book.brew-journal #gear .closet button{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;aspect-ratio:1.05;padding:6px 4px;border-radius:6px;color:#f3dca5;font:800 15px var(--serif);
 background:radial-gradient(circle at 50% 34%,#8d2a35,#5f111b 75%);border:3px solid #b98d3c;box-shadow:inset 0 0 0 2px #3e0a11,0 2px #6b4a1e}
.brewRoot #book.brew-journal #gear .closet button.picked{background:radial-gradient(circle at 50% 34%,#9f3340,#6a1621 75%);box-shadow:inset 0 0 0 2px #3e0a11,0 0 0 2px #f0cf7c,0 2px #6b4a1e}
.brewRoot #book.brew-journal #gear .closet button.picked:after{content:'✓';right:4px;top:3px;width:22px;height:22px;display:grid;place-items:center;border-radius:5px;background:#f7e8c0;color:#4a2c18;font:900 15px system-ui}
.brewRoot #book.brew-journal #gear .closet svg{width:46px;height:46px;margin:0}
.brewRoot #book.brew-journal #gear>small{display:block;margin:6px 0 4px;font:800 15px var(--serif);color:#4a2c18;text-transform:none;letter-spacing:0}
.brewRoot #book.brew-journal #gear .wear{display:flex;align-items:center;gap:10px;width:100%;margin-top:7px;padding:8px 10px;text-align:left;border-radius:8px;font:800 17px var(--serif);background:linear-gradient(#f6ead0,#e6d4a8);border:2px solid #bda06c;box-shadow:inset 0 0 0 2px #fff7;outline:0}
.brewRoot #book.brew-journal #gear .wear.picked{background:linear-gradient(#fdf0c4,#f1d887);border-color:#c79a3a;outline:0}
.brewRoot #book.brew-journal #gear .wear svg{width:42px;height:42px;flex:none;padding:3px;border-radius:7px;background:#3d291c}
.brewRoot #book.brew-journal #gear .wear small{display:block;font:700 15px system-ui;color:#6b4a2d;text-transform:none;letter-spacing:0}

/* Base stats */
.brewRoot #book.brew-journal #sheet>nav{display:flex;gap:4px;margin-bottom:-2px;position:relative;z-index:1}
.brewRoot #book.brew-journal #sheet>nav button{flex:1;padding:10px 6px;border-radius:12px 12px 0 0;font:800 20px var(--serif);background:linear-gradient(#e0cc9c,#cdb482);border-bottom:0}
.brewRoot #book.brew-journal #sheet>nav button.sel{background:linear-gradient(#fff6dc,#f6e8c4);color:#4a2c18}
.brewRoot #book.brew-journal .card{background:#f9efd2;border:2px solid #bda06c;border-radius:10px;box-shadow:inset 0 0 0 3px #fff7,inset 0 0 0 4px #d8c18d;padding:14px 18px}
.brewRoot #book.brew-journal #sheet>nav+.card{border-radius:0 0 10px 10px}
.brewRoot #book.brew-journal .card .line{font:800 22px var(--serif);color:#4a2c18}
.brewRoot #book.brew-journal .card .line small{font:800 19px var(--serif);color:#5b3b22;letter-spacing:0}
.brewRoot #book.brew-journal .meter{position:relative;height:16px;margin:4px 14px 14px;border-radius:8px;overflow:visible;background:#c9b387;border:2px solid #8c6c3c;box-shadow:inset 0 2px 3px #0005}
.brewRoot #book.brew-journal .meter div{border-radius:6px;background-image:linear-gradient(#ffffff55,#0000 55%,#0003)!important;box-shadow:inset 0 0 0 1px #fff3}
.brewRoot #book.brew-journal .meter:before,.brewRoot #book.brew-journal .meter:after{content:'';position:absolute;top:50%;width:14px;height:14px;background:#d4a948;border:2px solid #7a5718;transform:translateY(-50%) rotate(45deg);z-index:1}
.brewRoot #book.brew-journal .meter:before{left:-10px}.brewRoot #book.brew-journal .meter:after{right:-10px}
.brewRoot #book.brew-journal .numbers{display:grid;grid-template-columns:1fr 1fr;gap:0;margin:14px 0 0;background:#f9efd2;border:2px solid #bda06c;border-radius:10px;box-shadow:inset 0 0 0 3px #fff7,inset 0 0 0 4px #d8c18d;padding:4px 8px;counter-reset:st}
.brewRoot #book.brew-journal .numbers div{display:flex;align-items:center;gap:8px;padding:9px 8px;margin:0;border-radius:0;background:none;border-bottom:1px solid #d3bb86;font:700 18px system-ui;color:#4a2c18}
.brewRoot #book.brew-journal .numbers div:nth-last-child(-n+2){border-bottom:0}
.brewRoot #book.brew-journal .numbers div:before{counter-increment:st;content:'⚔';width:22px;text-align:center;color:#7a4a22;font-size:18px}
.brewRoot #book.brew-journal .numbers div:nth-child(2):before{content:'➶'}.brewRoot #book.brew-journal .numbers div:nth-child(3):before{content:'◷'}.brewRoot #book.brew-journal .numbers div:nth-child(4):before{content:'⛨'}
.brewRoot #book.brew-journal .numbers div:nth-child(5):before{content:'☻'}.brewRoot #book.brew-journal .numbers div:nth-child(6):before{content:'⚡'}.brewRoot #book.brew-journal .numbers div:nth-child(7):before{content:'♥'}.brewRoot #book.brew-journal .numbers div:nth-child(8):before{content:'★'}
.brewRoot #book.brew-journal .numbers strong{margin-left:auto;float:none;color:#4a2c18;font-weight:900}

/* Skill Tree + Auto Combat */
.brewRoot #book.brew-journal #sheet>.line:first-child h3{font:italic 900 46px Georgia,serif;margin:0}
.brewRoot #book.brew-journal #sheet>.line:first-child>span{padding:5px 18px;border-radius:6px;background:#eadbb2;border:2px solid #bda06c;font:800 18px var(--serif);clip-path:polygon(0 50%,8% 0,92% 0,100% 50%,92% 100%,8% 100%)}
.brewRoot #book.brew-journal .root{padding:8px 34px;margin:18px auto 0;border-radius:6px;font:800 21px var(--serif);color:#f5dfa6;background:linear-gradient(#7d4529,#5a2c19);border:2px solid #c9a24a;box-shadow:inset 0 0 0 2px #3c1d10;clip-path:polygon(0 50%,5% 0,95% 0,100% 50%,95% 100%,5% 100%)}
.brewRoot #book.brew-journal .tree{background:none;padding:8px 0 0;margin:0}
.brewRoot #book.brew-journal .tree:before,.brewRoot #book.brew-journal .tree .row:before{border-color:#8a5a2c;border-width:3px}
.brewRoot #book.brew-journal .node{border-radius:12px;font:800 16px var(--serif);color:#4a2c18;background:transparent;border-color:transparent;box-shadow:none}
.brewRoot #book.brew-journal .node small{font:700 15px system-ui;letter-spacing:0;text-transform:none;color:#6b4a2d}
.brewRoot #book.brew-journal .node .badge{width:74px;height:74px;border:4px solid #7a4f24;box-shadow:0 0 0 3px #c9a24a,0 4px 6px #5a3a1a66,inset 0 -4px #0003}
.brewRoot #book.brew-journal .slot .badge{width:54px;height:54px}
.brewRoot #book.brew-journal .node.picked,.brewRoot #book.brew-journal .slot.picked{background:linear-gradient(#fff2c4,#f4d886)}
.brewRoot #book.brew-journal .slot{background:linear-gradient(#f9efd2,#ecd9ab);border:2px solid #bda06c}
.brewRoot #book.brew-journal #sheet select{border:2px solid #b08a52;background:#fff6dc;border-radius:8px;font-weight:800;color:#4a2c18}
.brewRoot #book.brew-journal #sheet input[type=checkbox]{accent-color:#8a5a2c}

/* Inventory */
.brewRoot #book.brew-journal .inventory-layout{gap:84px;min-height:0;height:100%}
.brewRoot #book.brew-journal .inventory-list,.brewRoot #book.brew-journal .inventory-details{background:none;border:0;box-shadow:none;padding:0 6px}
.brewRoot #book.brew-journal .inventory-list>h3,.brewRoot #book.brew-journal .inventory-details>h3{text-align:center;font:900 44px Georgia,serif;font-style:normal;border-bottom:0;margin-bottom:16px;position:relative}
.brewRoot #book.brew-journal .inventory-list>h3:after,.brewRoot #book.brew-journal .inventory-details>h3:after{content:'';display:block;height:12px;margin:6px auto 0;width:80%;background:linear-gradient(90deg,transparent,#a98a54 20%,#a98a54 80%,transparent) center/100% 2px no-repeat}
.brewRoot #book.brew-journal #inventory-filters{display:flex;flex-wrap:wrap;gap:6px}
.brewRoot #book.brew-journal #inventory-filters button{padding:7px 14px;border-radius:4px;font:800 17px var(--serif);color:#f1d9a3;background:linear-gradient(#7f4a2c,#5e2f1b);border:2px solid #3c1d10;box-shadow:inset 0 0 0 2px #a8714a55;clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)}
.brewRoot #book.brew-journal #inventory-filters button.sel{background:linear-gradient(#fbe7ae,#eec770);color:#4a2a10}
.brewRoot #book.brew-journal #inventory-search{height:46px;margin:6px 0;border:3px double #a98a54;border-radius:10px;background:#fbf2d8;font:600 20px system-ui;color:#4a2c18;padding:6px 14px}
.brewRoot #book.brew-journal .inventory-grid{grid-template-columns:repeat(7,1fr);gap:12px 8px;align-items:start;align-content:start}
.brewRoot #book.brew-journal .inventory-list{padding-right:46px}
.brewRoot #book.brew-journal .inventory-details{padding-left:46px}
.brewRoot #book.brew-journal #inventory-filters button{padding:6px 10px;font-size:15px}
.brewRoot #book.brew-journal .inventory-empty{display:grid;place-items:center;aspect-ratio:1;border:3px solid #9b7a3a;border-radius:8px;background:#5f111b;box-shadow:inset 0 0 0 2px #3e0a11,0 2px #6b4a1e;color:#d9b45a;font:900 34px var(--serif);line-height:1;opacity:.85}
.brewRoot #book.brew-journal .inventory-tile{background:none!important;border:0!important;box-shadow:none!important;padding:0}
.brewRoot #book.brew-journal .inventory-tile .item-art{border:3px solid #b98d3c;border-radius:8px;box-shadow:inset 0 0 0 2px #3e0a11,0 2px #6b4a1e;background-color:#5f111b}
.brewRoot #book.brew-journal .item-art.item-icon{background:#4a2d1f url(img/item-icons.webp) var(--ix) var(--iy)/1000% 1400% no-repeat}
.brewRoot #book.brew-journal .inventory-tile.picked .item-art{box-shadow:inset 0 0 0 2px #3e0a11,0 0 0 3px #f0cf7c}
.brewRoot #book.brew-journal .inventory-tile .item-name{font:700 15px system-ui;text-align:center;color:#4a2c18;white-space:normal;line-height:1.1}
.brewRoot #book.brew-journal .item-count{background:#3a1d10;color:#f6e1a8;border:2px solid #c9a24a;border-radius:12px;font:800 14px system-ui;padding:0 6px}
.brewRoot #book.brew-journal footer.inventory-coins{justify-content:flex-start;font:800 22px var(--serif);color:#4a2c18}
.brewRoot #book.brew-journal .item-feature{grid-template-columns:150px 1fr;gap:18px}
.brewRoot #book.brew-journal .item-feature .item-art{border:4px solid #b98d3c;border-radius:14px 14px 40px 40px;box-shadow:inset 0 0 0 3px #3e0a11,0 3px #6b4a1e;background-color:#5f111b}
.brewRoot #book.brew-journal .item-feature h4{font:900 40px Georgia,serif;margin:2px 0}
.brewRoot #book.brew-journal .inventory-details>p{min-height:150px;padding:16px;margin:12px 0;font:600 22px system-ui;background:#f7ebc8;border:2px solid #d3bb86;border-radius:6px;box-shadow:inset 0 0 14px #c7a86466}
.brewRoot #book.brew-journal .inventory-use{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border:2px solid #d3bb86;border-radius:10px;background:#f3e4bd;font-size:20px}
.brewRoot #book.brew-journal .inventory-use button{padding:10px 40px;border-radius:8px;font:900 24px var(--serif);letter-spacing:.06em;text-transform:uppercase;color:#4a2a10;background:linear-gradient(#f9dd8f,#d9a43c);border:3px solid #7a4b17;box-shadow:0 0 0 2px #f1d891 inset,0 3px #5a3410}

/* Job */
.brewRoot #book.brew-journal .job-layout{display:grid;grid-template-columns:1fr 1fr;column-gap:84px;height:100%}
.brewRoot #book.brew-journal .job-col>h3{text-align:center;font:900 46px var(--serif);text-transform:uppercase;margin:6px 0 26px;position:relative}
.brewRoot #book.brew-journal .job-col>h3:after{content:'';display:block;height:12px;margin:6px auto 0;width:84%;background:linear-gradient(90deg,transparent,#a98a54 20%,#a98a54 80%,transparent) center/100% 2px no-repeat}
.brewRoot #book.brew-journal .job-row{display:flex;align-items:center;gap:16px;margin:0 0 30px}
.brewRoot #book.brew-journal .job-row.locked{opacity:.6;filter:saturate(.5)}
.brewRoot #book.brew-journal .job-ic{flex:none;width:68px;height:68px;border-radius:12px;display:grid;place-items:center;background:var(--c);border:3px solid #b98d3c;box-shadow:inset 0 0 0 2px #0003,0 2px #6b4a1e}
.brewRoot #book.brew-journal .job-ic svg{width:44px;height:44px}
.brewRoot #book.brew-journal .job-row>div{flex:1;min-width:0}
.brewRoot #book.brew-journal .job-row .line{display:flex;align-items:baseline;gap:10px;font:900 26px Georgia,serif;color:#4a2c18}
.brewRoot #book.brew-journal .job-row .line small{font:700 17px system-ui;letter-spacing:0}
.brewRoot #book.brew-journal .job-row .line em{margin-left:auto;font:800 17px system-ui;font-style:normal;color:#8a5a22}
.brewRoot #book.brew-journal .job-row .meter{margin:6px 12px 0}

/* footer */
.brewRoot #book.brew-journal footer{position:relative;z-index:3;display:flex;align-items:center;justify-content:space-between;padding:12px 40px 16px 44px;background:transparent;border:0;color:#e4c98f}
.brewRoot #book.brew-journal footer small{color:#e4c98f;font:600 19px system-ui;letter-spacing:.02em}
.brewRoot #book.brew-journal footer #returnGame{padding:10px 34px;border-radius:12px;font:900 24px var(--serif);letter-spacing:.08em;text-transform:uppercase;color:#f5dfa6;text-shadow:0 2px #2a1209;
 background:linear-gradient(#8a512f,#5d3118);border:3px solid #c9a24a;box-shadow:0 0 0 2px #3c1d10,0 4px 0 #2d1509,inset 0 1px #f0c97a66}

/* phones and short screens */
@media(max-width:900px),(max-height:560px){
 .brewRoot #book.brew-journal{width:98vw;height:96dvh;max-height:96dvh;border-radius:16px}
 .brewRoot #book.brew-journal:before{inset:4px;border-radius:13px}
 .brewRoot #book.brew-journal:after{display:none}
 .brewRoot #book.brew-journal header{padding:8px 52px 0 16px;gap:3px;min-height:0}
 .brewRoot #book.brew-journal header span{display:none}
 .brewRoot #book.brew-journal header nav{gap:3px;overflow-x:auto;scrollbar-width:none}
 .brewRoot #book.brew-journal header nav button{padding:7px 10px 6px;font-size:12px;letter-spacing:0}
 .brewRoot #book.brew-journal header #done{right:10px;top:6px;width:36px;height:36px;font-size:20px}
 .brewRoot #book.brew-journal main{margin:0 10px;padding:14px 22px;column-gap:44px}
 .brewRoot #book.brew-journal main:before{inset:7px}
 .brewRoot #book.brew-journal #ribbon{top:40px;height:calc(96dvh - 56px);left:calc(50% - 15px);width:30px}
 .brewRoot #book.brew-journal h3{font-size:20px}
 .brewRoot #book.brew-journal aside{padding:42px 24px 40px}
 .brewRoot #book.brew-journal aside:before{font-size:15px;padding-bottom:4px}
 .brewRoot #book.brew-journal aside:after{left:22px;right:22px;top:34px;bottom:14px}
 .brewRoot #book.brew-journal aside h2{font-size:30px}
 .brewRoot #book.brew-journal aside small{font-size:11px}
 .brewRoot #book.brew-journal aside>div:last-child{font-size:13px}
 .brewRoot #book.brew-journal aside>div:last-child small{font-size:11px}
 .brewRoot #book.brew-journal aside #rank{font-size:14px}
 .brewRoot #book.brew-journal.equipment main{grid-template-columns:30% 22% 1fr;column-gap:12px}
 .brewRoot #book.brew-journal.equipment aside h2{font-size:28px}
 .brewRoot #book.brew-journal #gear .closet{gap:5px;margin:6px 0}
 .brewRoot #book.brew-journal #gear .closet button{font-size:11px;aspect-ratio:auto;padding:3px}
 .brewRoot #book.brew-journal #gear .closet svg{width:28px;height:28px}
 .brewRoot #book.brew-journal #gear .wear{font-size:12px;padding:5px;margin-top:4px}
 .brewRoot #book.brew-journal #gear .wear svg{width:26px;height:26px}
 .brewRoot #book.brew-journal #gear .wear small{font-size:11px}
 .brewRoot #book.brew-journal #sheet>nav button{font-size:13px;padding:6px 4px}
 .brewRoot #book.brew-journal .card{padding:8px 10px}
 .brewRoot #book.brew-journal .card .line,.brewRoot #book.brew-journal .card .line small{font-size:13px}
 .brewRoot #book.brew-journal .meter{height:11px;margin:2px 10px 8px}
 .brewRoot #book.brew-journal .numbers div{font-size:12px;padding:5px 4px;gap:4px}
 .brewRoot #book.brew-journal .numbers div:before{width:14px;font-size:12px}
 .brewRoot #book.brew-journal #sheet>.line:first-child h3{font-size:26px}
 .brewRoot #book.brew-journal .node{font-size:11px}
 .brewRoot #book.brew-journal .node .badge{width:44px;height:44px}
 .brewRoot #book.brew-journal .slot .badge{width:34px;height:34px}
 .brewRoot #book.brew-journal .root{font-size:13px;padding:5px 18px;margin-top:8px}
 .brewRoot #book.brew-journal .inventory-layout,.brewRoot #book.brew-journal .job-layout{gap:44px}
 .brewRoot #book.brew-journal .inventory-list>h3,.brewRoot #book.brew-journal .inventory-details>h3,.brewRoot #book.brew-journal .job-col>h3{font-size:24px;margin-bottom:8px}
 .brewRoot #book.brew-journal #inventory-filters button{font-size:11px;padding:4px 7px}
 .brewRoot #book.brew-journal #inventory-search{height:30px;font-size:13px}
 .brewRoot #book.brew-journal .inventory-grid{grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:6px}
 .brewRoot #book.brew-journal .inventory-empty{font-size:20px;border-width:2px}
 .brewRoot #book.brew-journal .inventory-tile .item-name{font-size:10px}
 .brewRoot #book.brew-journal .item-feature{grid-template-columns:70px 1fr;gap:10px}
 .brewRoot #book.brew-journal .item-feature h4{font-size:22px}
 .brewRoot #book.brew-journal .inventory-details>p{min-height:60px;font-size:14px;padding:8px}
 .brewRoot #book.brew-journal .inventory-use button{font-size:15px;padding:6px 18px}
 .brewRoot #book.brew-journal .job-row{margin-bottom:12px;gap:10px}
 .brewRoot #book.brew-journal .job-ic{width:42px;height:42px}.brewRoot #book.brew-journal .job-ic svg{width:28px;height:28px}
 .brewRoot #book.brew-journal .job-row .line{font-size:16px}.brewRoot #book.brew-journal .job-row .line small,.brewRoot #book.brew-journal .job-row .line em{font-size:11px}
 .brewRoot #book.brew-journal footer{padding:4px 18px 8px}
 .brewRoot #book.brew-journal footer small{font-size:11px}
 .brewRoot #book.brew-journal footer #returnGame{font-size:13px;padding:6px 16px;border-width:2px}
}
@media(max-width:640px){
 .brewRoot #book.brew-journal main,.brewRoot #book.brew-journal.equipment main{display:block;padding:12px 14px}
 .brewRoot #book.brew-journal #ribbon{display:none}
 .brewRoot #book.brew-journal aside{flex-direction:row;padding:10px;margin-bottom:10px}
 .brewRoot #book.brew-journal aside:before,.brewRoot #book.brew-journal aside:after{display:none}
 .brewRoot #book.brew-journal .job-layout,.brewRoot #book.brew-journal .inventory-layout{grid-template-columns:1fr}
}
/* one font, shorter window, no scroll bars (Paul, 19 Dec 2026) */
.brewRoot #book.brew-journal,.brewRoot #book.brew-journal *{font-family:'QCNum','Kanit','Trebuchet MS',system-ui,sans-serif!important;font-style:normal!important}
.brewRoot #book.brew-journal main{padding:20px 40px 16px;scrollbar-width:none;-ms-overflow-style:none}
.brewRoot #book.brew-journal main::-webkit-scrollbar,.brewRoot #book.brew-journal *::-webkit-scrollbar{display:none;width:0;height:0}
.brewRoot #book.brew-journal *{scrollbar-width:none}
@media(min-width:901px) and (min-height:561px){
.brewRoot #book.brew-journal{--serif:'QCNum','Kanit','Trebuchet MS',system-ui,sans-serif;height:min(860px,96dvh);max-height:96dvh}
.brewRoot #book.brew-journal #ribbon{height:calc(min(860px,96dvh) - 100px)}
.brewRoot #book.brew-journal .inventory-list>h3,.brewRoot #book.brew-journal .inventory-details>h3{font-size:36px;margin-bottom:8px}
.brewRoot #book.brew-journal .inventory-layout{gap:70px}
.brewRoot #book.brew-journal .item-feature{grid-template-columns:104px 1fr;gap:14px}
.brewRoot #book.brew-journal .item-feature h4{font-size:30px;line-height:1.05}
.brewRoot #book.brew-journal .inventory-details>p{min-height:0;padding:10px 14px;margin:8px 0;font-size:18px}
.brewRoot #book.brew-journal .inventory-use button{padding:7px 32px;font-size:20px}
.brewRoot #book.brew-journal .inventory-empty{aspect-ratio:1.25}
.brewRoot #book.brew-journal .job-col>h3{font-size:36px;margin:2px 0 14px}
.brewRoot #book.brew-journal #sheet>.line:first-child h3{font-size:38px}
}

/* Monsters tab (20 Dec 2026) */
.brewRoot #book.brew-journal.monster-page #gear,.brewRoot #book.brew-journal.monster-page aside{display:none!important}
.brewRoot #book.brew-journal.monster-page main{display:block;padding:26px 44px}
.brewRoot #book.brew-journal.monster-page #sheet{width:100%;padding:0}
.brewRoot #book.brew-journal .monster-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:96px;height:100%;min-height:0}
.brewRoot #book.brew-journal .monster-list,.brewRoot #book.brew-journal .monster-details{min-height:0;min-width:0}
.brewRoot #book.brew-journal .mon-tabs{display:flex;gap:6px;margin:6px 0 10px;flex-wrap:wrap}
.brewRoot #book.brew-journal .mon-tabs button{padding:5px 12px;border-radius:14px;border:2px solid #c9a46b;background:#fff3d6;font:inherit;font-size:13px;color:#5a3d2b}
.brewRoot #book.brew-journal .mon-tabs button.sel{background:#e0903a;color:#fff;border-color:#b8641f}
.brewRoot #book.brew-journal .mon-rows{display:flex;flex-direction:column;gap:6px;max-height:calc(100% - 70px);overflow:auto;scrollbar-width:none}
.brewRoot #book.brew-journal .mon-rows::-webkit-scrollbar{display:none}
.brewRoot #book.brew-journal .mon-row{display:flex;align-items:center;gap:10px;text-align:left;padding:8px 12px;border-radius:12px;border:2px solid #d9bf8e;background:#fff8e6;font:inherit;color:#4a3320;cursor:pointer}
.brewRoot #book.brew-journal .mon-row.sel{border-color:#e0903a;background:#ffe9b8}
.brewRoot #book.brew-journal .mon-row .mon-th{width:68px;height:52px;object-fit:contain;flex:none;border-radius:10px;background:radial-gradient(circle at 50% 60%,#fff6dc,#ecd29a);border:2px solid #d9b06a}
.brewRoot #book.brew-journal .mon-row .mon-th[hidden]{display:block;visibility:hidden}
.brewRoot #book.brew-journal .mon-map{padding:2px 0}.brewRoot #book.brew-journal .mon-map.near{color:#3f7a2c;font-weight:700}
.brewRoot #book.brew-journal .mon-row span{flex:1;min-width:0}
.brewRoot #book.brew-journal .mon-row strong{display:block;font-size:15px;font-weight:700}
.brewRoot #book.brew-journal .mon-row small{opacity:.75}
.brewRoot #book.brew-journal .mon-row em{color:#4f8f3f;font-style:normal;font-weight:700}
.brewRoot #book.brew-journal .mon-row.boss strong{color:#a2321f}.brewRoot #book.brew-journal .mon-row.elite strong{color:#8a5a12}
.brewRoot #book.brew-journal .mon-kind{display:inline-block;padding:2px 10px;border-radius:10px;background:#7aa0c4;color:#fff;font-size:12px}
.brewRoot #book.brew-journal .mon-kind.elite{background:#c58a24}.brewRoot #book.brew-journal .mon-kind.boss{background:#b8402c}
.brewRoot #book.brew-journal .monster-details h2{margin:6px 0 4px;font-size:30px}
.brewRoot #book.brew-journal .mon-pic{float:right;width:150px;height:116px;object-fit:contain;margin:0 0 6px 12px;border-radius:14px;background:radial-gradient(circle at 50% 60%,#fff6dc,#ecd29a);border:2px solid #d9b06a}
.brewRoot #book.brew-journal .mon-blurb{margin:0 0 10px;line-height:1.4}
.brewRoot #book.brew-journal .monster-details dl{display:grid;grid-template-columns:90px 1fr;gap:5px 12px;margin:0 0 12px}
.brewRoot #book.brew-journal .monster-details dt{font-weight:700;color:#8a5a2c}.brewRoot #book.brew-journal .monster-details dd{margin:0}
.brewRoot #book.brew-journal .mon-goes{display:flex;flex-direction:column;gap:7px}
.brewRoot #book.brew-journal .mon-go{padding:10px 14px;border-radius:14px;border:2px solid #b8641f;background:linear-gradient(#ffb85c,#e0903a);color:#fff;font:inherit;font-weight:700;cursor:pointer;text-align:left}
.brewRoot #book.brew-journal .mon-go.locked{background:#d8cdb8;border-color:#b5a78c;color:#7a6c55;cursor:not-allowed}
@media (max-width:900px),(max-height:560px){
 .brewRoot #book.brew-journal.monster-page main{padding:12px 16px}
 .brewRoot #book.brew-journal .monster-layout{gap:70px}
 .brewRoot #book.brew-journal .monster-details h2{font-size:22px}
 .brewRoot #book.brew-journal .mon-row{padding:5px 8px}.brewRoot #book.brew-journal .mon-row strong{font-size:13px}
 .brewRoot #book.brew-journal .mon-row .mon-th{width:52px;height:40px}
 .brewRoot #book.brew-journal .mon-blurb,.brewRoot #book.brew-journal .monster-details dl{font-size:12px}
 .brewRoot #book.brew-journal .mon-go{padding:7px 10px;font-size:12px}
}
/* Job Tree page with the job rows on top (Paul, 20 Dec 2026: 'หน้าหนังสือกับ tab auto battle หลุดกรอบ'): 6 tabs keep clear of the close button, the rows are compact */
.brewRoot #book.brew-journal header nav{padding-right:72px}
.brewRoot #book.brew-journal header nav button{padding:10px 14px 8px;font-size:15px;letter-spacing:.02em}
.brewRoot #book.brew-journal .job-mini{margin:0 0 12px;padding:0 0 10px;border-bottom:2px dashed #c9a46b}
.brewRoot #book.brew-journal .job-mini .job-layout{column-gap:22px;height:auto}
.brewRoot #book.brew-journal .job-mini .job-col{min-width:0}
.brewRoot #book.brew-journal .job-mini .job-col>h3{font-size:16px;margin:0 0 6px;text-align:left}
.brewRoot #book.brew-journal .job-mini .job-col>h3:after{display:none}
.brewRoot #book.brew-journal .job-mini .job-row{gap:8px;margin:0 0 6px}
.brewRoot #book.brew-journal .job-mini .job-ic{width:32px;height:32px;border-radius:8px;border-width:2px}
.brewRoot #book.brew-journal .job-mini .job-ic svg{width:20px;height:20px}
.brewRoot #book.brew-journal .job-mini .job-row .line{font-size:14px;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.brewRoot #book.brew-journal .job-mini .job-row .line small,.brewRoot #book.brew-journal .job-mini .job-row .line em{font-size:10px}
.brewRoot #book.brew-journal .job-mini .job-row .meter{margin:2px 6px 0;transform:scaleY(.7);transform-origin:top}
/* bars about 70% of each page (Paul, 20 Dec 2026) */
.brewRoot #book.brew-journal .job-mini .job-row,.brewRoot #book.brew-journal .job-mini .job-col>h3{width:70%;margin-left:auto;margin-right:auto}
/* each page scrolls on its own, so a tall right page no longer stretches the profile page and pushes Kip out of the frame */
.brewRoot #book.brew-journal:not(.inventory-page):not(.job-page):not(.monster-page) main{overflow:hidden;grid-template-rows:minmax(0,100%)}
.brewRoot #book.brew-journal:not(.inventory-page):not(.job-page):not(.monster-page) main>*:not(#ribbon){min-height:0;max-height:100%;overflow-y:auto;overflow-x:hidden;scrollbar-width:none}
.brewRoot #book.brew-journal main>*::-webkit-scrollbar{display:none}
.brewRoot #book.brew-journal:not(.inventory-page):not(.job-page):not(.monster-page) main>aside{overflow:hidden}
.brewRoot #book.brew-journal aside #model{position:relative;overflow:hidden}
.brewRoot #book.brew-journal aside #model canvas{position:absolute;inset:0;margin:auto;width:100%!important;height:100%!important;max-width:none;max-height:none;object-fit:contain}
@media (max-width:900px),(max-height:560px){.brewRoot #book.brew-journal header nav{padding-right:0}.brewRoot #book.brew-journal header nav button{padding:7px 10px 6px;font-size:12px;letter-spacing:0}}
/* Job Tree, Cards, Auto Combat: no Character Profile page, it is on Job Gear (Paul, 20 Dec 2026) */
.brewRoot #book.brew-journal.noprof aside,.brewRoot #book.brew-journal.noprof #ribbon{display:none!important}
.brewRoot #book.brew-journal.noprof main{display:block;padding:26px 44px;overflow-y:auto;scrollbar-width:none}
.brewRoot #book.brew-journal.noprof main>#sheet{width:100%;padding:0;max-height:none;overflow:visible}
@media (max-width:900px),(max-height:560px){.brewRoot #book.brew-journal.noprof main{padding:12px 16px}}
`;
