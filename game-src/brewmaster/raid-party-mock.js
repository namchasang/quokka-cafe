// Clickable mock of the party flow for raidlab.html (Paul, 23 Dec 2026: 'วางแผนระบบ form party กับเพื่อนในออนไลน์ แบบไหนใช้งานง่าย ไม่ซับซ้อน').
// Two phones side by side: the leader's and the friend's. Nothing here talks to a server. Plan: project doc claude/quokka-cafe-party-plan.md.
export function partyLab(host){
 const F=[['Mina','🐦','อยู่ในเกม',1],['Bob','🐨','อยู่ในเกม',1],['Remy','🐾','ออฟไลน์',0]];
 let st='lobby',mina='none',count=0,timer=0;
 host.innerHTML=`<p style="margin:4px 0 12px">ลองกดได้เลย จอแรกเป็นของหัวหน้าห้อง อีกจอเป็นของเพื่อน</p>
 <div class="phones"><div class="ph"><h3>จอของคุณ (หัวหน้าห้อง)</h3><div class="scr" id="pa"></div></div><div class="ph"><h3>จอของ Mina</h3><div class="scr" id="pb"></div></div></div>
 <div class="bar" style="margin-top:12px"><button id="prs">เริ่มดูใหม่</button></div>
 <div class="info"><h2>ผู้เล่นทำแค่ 3 อย่าง</h2><ol><li><b>ชวน</b> แตะช่องว่าง เลือกเพื่อนจากรายชื่อแชทที่มีอยู่แล้ว หรือส่งลิงก์ทาง LINE</li><li><b>กดไป</b> เพื่อนกดปุ่มเดียวจากแมพไหนก็ได้ เกมพาไปห้องให้ฟรี ไม่ต้องเดินไปผับ</li><li><b>เริ่ม</b> หัวหน้ากดเริ่ม ช่องที่ว่างเกมใส่เพื่อน NPC ให้เอง</li></ol></div>`;
 const A=host.querySelector('#pa'),B=host.querySelector('#pb');
 const set=(s,m)=>{if(s)st=s;if(m)mina=m;draw()};
 function draw(){
  const joined=mina==='in';
  if(st==='lobby'||st==='pick'||st==='link'){
   if(st==='lobby'){A.innerHTML=`<div class="t">Sylvara · Normal</div><small>ห้อง KIP7 · ได้รางวัลวันนี้อีก 3 ครั้ง</small><div class="slots">
     <div class="slot rdy"><b>👑 Kip (คุณ)</b>Brewmaster Lv 34</div>
     ${joined?'<div class="slot rdy"><b>🐦 Mina</b>Ranger Lv 32 · พร้อมแล้ว</div>':mina==='ask'?'<div class="slot"><b>🐦 Mina</b>รอตอบ…</div>':'<button class="slot" data-a="pick"><b>＋ ชวนเพื่อน</b>แตะเพื่อเลือก</button>'}
     <div class="slot npc"><b>🛡️ Mudge</b>NPC · แทงค์</div><div class="slot npc"><b>💧 Coral</b>NPC · ฮีล</div></div>
     <small>ช่อง NPC จะถูกแทนที่เมื่อเพื่อนเข้ามา</small><button class="go" data-a="start" style="margin-top:auto">${joined?'เริ่มสู้':'เริ่มสู้กับ NPC'}</button>`}
   else if(st==='pick'){A.innerHTML='<div class="t">ชวนใครดี?</div><small>เพื่อนจากหน้าแชท คนที่ออนไลน์อยู่บนสุด</small>'+F.map(([n,i,s,on])=>`<div class="fr"><span>${i} <b>${n}</b> <small class="${on?'on':''}">${s}</small></span>${on?`<button data-a="inv" data-n="${n}">ชวน</button>`:''}</div>`).join('')+'<div class="bar" style="margin:auto 0 0"><button data-a="link" style="flex:1">ส่งลิงก์ชวน</button><button data-a="back" style="flex:1">กลับ</button></div>'}
   else A.innerHTML='<div class="t">ลิงก์ชวนเพื่อน</div><small>ใช้ได้ 30 นาที เฉพาะห้องนี้</small><div class="slot" style="margin:14px 0;text-align:center;min-height:0"><b>quokka-cafe.com/play/?party=KIP7</b></div><p>เพื่อนที่ยังไม่เคยเล่นกดลิงก์แล้วเข้าเกมได้เลย แต่ต้องถึงเลเวลก่อนถึงจะเข้าห้องสู้ได้</p><button data-a="back" style="margin-top:auto">กลับ</button>';
  }else{const n=count>0?count:'สู้!';A.innerHTML=B.innerHTML=`<div class="t" style="margin:auto;text-align:center;font-size:54px">${n}</div><small style="text-align:center;margin-bottom:auto">${joined?'Kip, Mina, Mudge, Coral':'Kip, Mudge, Coral'}</small>`;if(!joined)B.innerHTML='<div class="world">Mina กำลังเดินเล่นอยู่ที่ Rottnest</div>'}
  if(st!=='go'){
   if(mina==='none'||mina==='no')B.innerHTML='<div class="world">Mina กำลังเดินเล่นอยู่ที่ Rottnest</div>'+(mina==='no'?'<small>ตอบไว้ก่อน ห้องนี้จะไม่ชวนซ้ำใน 5 นาที</small>':'<small>ยังไม่มีคำชวน</small>');
   else if(mina==='ask')B.innerHTML='<div class="world">Mina กำลังเดินเล่นอยู่ที่ Rottnest</div><div class="toast"><b>Kip ชวนไปสู้ Sylvara</b><small>Lv 30 ขึ้นไป · ห้องรออยู่</small><div class="bar"><button data-a="yes" style="background:#efcf8e;color:#33210f">ไปเลย</button><button data-a="no">ไว้ก่อน</button></div></div>';
   else B.innerHTML='<div class="t">Sylvara · Normal</div><small>ห้องของ Kip</small><div class="slots"><div class="slot rdy"><b>👑 Kip</b>Brewmaster Lv 34</div><div class="slot rdy"><b>🐦 Mina (คุณ)</b>Ranger Lv 32</div><div class="slot npc"><b>🛡️ Mudge</b>NPC · แทงค์</div><div class="slot npc"><b>💧 Coral</b>NPC · ฮีล</div></div><small>รอหัวหน้ากดเริ่ม · จบแล้วเกมพากลับไปที่เดิม</small><button data-a="leave" style="margin-top:auto">ออกจากห้อง</button>'}
  host.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='pick')set('pick');else if(a==='back')set('lobby');else if(a==='link')set('link');else if(a==='inv')set('lobby','ask');else if(a==='yes')set(null,'in');else if(a==='no')set(null,'no');else if(a==='leave')set(null,'none');else if(a==='start'){st='go';count=3;clearInterval(timer);draw();timer=setInterval(()=>{count--;draw();if(count<=0)clearInterval(timer)},700)}});
 }
 host.querySelector('#prs').onclick=()=>{clearInterval(timer);st='lobby';mina='none';draw()};draw();
}
