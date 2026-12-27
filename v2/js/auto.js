/* Auto attack and auto skill, as easy as in the first game: one ring each, on or off.
   Auto skill never walks, never dodges and leaves the falling stars to the player: great bosses still need hands. */
(()=>{'use strict';const {P,G,clamp}=Q,SV=Q.SV,$=i=>document.getElementById(i),cds=Q.cds,ord=['bolt','whirl','shell','spring'];
const inc=n=>!(SV.asx&&SV.asx[n]);
const show=()=>{$('asb').classList.toggle('on',!!SV.autoS);ord.forEach((n,i)=>{const e=$('s'+(i+1)).querySelector('.ab');e.hidden=!(SV.autoS&&inc(n));});$('asb').setAttribute('aria-pressed',!!SV.autoS);$('atk').setAttribute('aria-pressed',!!G.auto);};Q.autoShow=show;
Q.setAutoS=v=>{SV.autoS=v?1:0;show();Q.snd.play('ui');Q.toast(v?'ใช้สกิลอัตโนมัติ: เปิด · กดค้างที่สกิลเพื่อเลือกเข้าหรือออก':'ใช้สกิลอัตโนมัติ: ปิด');Q.save();};
Q.autoPick=n=>{if(!SV.autoS)return;SV.asx=SV.asx||{};SV.asx[n]=SV.asx[n]?0:1;show();Q.snd.play('ui');Q.toast(Q.SN[n]+(SV.asx[n]?' ไม่ใช้อัตโนมัติแล้ว':' ใช้อัตโนมัติ'));Q.save();};
const set0=Q.setAuto;Q.setAuto=v=>{const was=!!G.auto;set0(v);if(was!==!!v)show();};
let wait=0;const step0=Q.step;Q.step=dt=>{step0(dt);const w=Q.w;if(!SV.autoS||!w||!w.def.fight||Q.mode!=='play'||Q.fly||G.hp<=0)return;wait-=dt;if(wait>0||P.lock>0||P.clk>G.T||P.jp||Q.want())return;wait=.12;
 const heal=Q.kit().heal;if(heal&&inc('spring')&&cds.spring<=0&&G.hp<(w.raid?64:52)){if(Q.cast('spring'))wait=.5;return;}
 /* the shield goes up by itself when something is about to land on him: that blocks, but only a hand is quick enough to catch it clean */const gk=Q.kit().quick;if(gk&&inc(gk)&&cds[gk]<=0&&Q.MK.some(k=>!k.hit&&k.t>-.2&&k.wind-k.t<1.25&&k.wind-k.t>.62&&Q.hitIn(k.q))){if(Q.cast(gk)){wait=.4;return;}}
 if(P.dash>0)return;const run=!!Q.steer();let t=Q.tgt();if(!t||t.st==='dead')t=null;if(!t||t.shield>0){t=null;let bd=9;for(const m of Q.mobs){if(m.st==='dead'||m.shield>0||!(m.hot>0||m.raid||m.still))continue;const d=Math.hypot(m.x-P.x,m.z-P.z)-m.m.r;if(d<bd){bd=d;t=m;}}}
 if(!t||!(G.auto||t.hot>0||t.raid))return;const d=Math.hypot(t.x-P.x,t.z-P.z)-t.m.r;if(d>8)return;let n=0;for(const m of Q.mobs)if(m.st!=='dead'&&!(m.shield>0)&&Math.hypot(m.x-t.x,m.z-t.z)<4.6)n++;const big=t.boss||t.elite||t.raid,hp=t.hp/t.max;
 /* wide moves for groups and big ones, the arrow for everything; nothing strong on what is nearly down */
 /* never root the hero inside a mark that is about to land */const hot=Q.MK.some(k=>!k.hit&&k.t>-.2&&k.wind-k.t<2.1&&Q.hitIn(k.q));
 for(const k of gk?['shell','bolt']:heal?['shell','whirl','bolt']:['shell','whirl','spring','bolt']){if(!inc(k)||cds[k]>0||hot&&!run||run&&k!=='bolt')continue;if(k!=='bolt'&&!(big||n>1||hp>.55))continue;if(!big&&n<2&&hp<.16)continue;Q.setTgt(t);if(Q.cast(k)){wait=.62;return;}}};
Q.on('map',show);show();
/* a tapped skill that is waiting for its moment glows blue until it goes out */
let pd='';const PS='0 0 0 2px #0b1428,0 0 0 5px #9be8ff,0 0 24px 7px rgba(120,220,255,.85)';const step1=Q.step;Q.step=dt=>{step1(dt);const n=Q.want()||'';if(n===pd)return;if(pd)$('s'+(ord.indexOf(pd)+1)).style.boxShadow='';if(n)$('s'+(ord.indexOf(n)+1)).style.boxShadow=PS;pd=n;};
})();
