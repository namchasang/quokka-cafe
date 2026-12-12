// ---------- Menu wording for HUD 2 (Paul, 12 Dec 2026: 'แก้ข้อความเลย') ----------
// The ☰ button is gone: text now points to the menu (📖 book button, top right) → Settings, and to the coins for Café HQ.
// The Thai lines are copied from the old English keys so the Thai mode keeps working.
(()=>{const M='เมนู (📖 มุมขวาบน) → ตั้งค่า → ',m='เมนู → ตั้งค่า → ';
  const P=[
    ['Open Café HQ (☰ menu → Café HQ)','Open Café HQ (tap your coins, top right)',()=>'เปิด Café HQ (แตะยอดเหรียญมุมขวาบน)'],
    ['☰ → Café HQ','Tap your coins (top right)',()=>'แตะยอดเหรียญมุมขวาบน'],
    ['Rottnest Island, South Perth and Heirisson Island are free. Fremantle and Victoria Park need the Perth Pass: buy it on itch.io or Payhip, then open ☰ → Perth Pass and type your code. The full itch.io and Google Play versions include it.',
     'Rottnest Island, South Perth and Heirisson Island are free. Fremantle and Victoria Park need the Perth Pass: buy it on itch.io or Payhip, then open Menu (📖 top right) → Settings → Perth Pass and type your code. The full itch.io and Google Play versions include it.',t=>t.replace('☰ → ',M)],
    ['If Kip ever gets stuck or can’t move, open ☰ → Unstuck. Kip hops to the nearest road sign or bus stop and any stuck ride or dialog is cleared.',
     'If Kip ever gets stuck or can’t move, open Menu (📖 top right) → Settings → Unstuck. Kip hops to the nearest road sign or bus stop and any stuck ride or dialog is cleared.',t=>t.replace('☰ → ',M)],
    ['Keyboard keys in brackets work on desktop; on phones use the on-screen buttons and the ☰ menu.','Keyboard keys in brackets work on desktop; on phones use the on-screen buttons and the menu button (📖, top right).',t=>t.replace('เมนู ☰','ปุ่มเมนู 📖 มุมขวาบน')],
    ['The quokka went for a quick smoko ☕ · ☰ → Unstuck if Kip can’t move (','The quokka went for a quick smoko ☕ · Menu → Settings → Unstuck if Kip can’t move (',t=>t.replace('☰ → ',m)],
    ['★ Game Master mode · open ☰ → GM for tools','★ Game Master mode · open Menu → Settings → GM for tools',t=>t.replace('☰ → ',m)]];
  /* the other guide lines: the same swaps on every old key that still has ☰ */
  const EN=[['Open ☰ → Café HQ from anywhere to collect','Tap your coins (top right) from anywhere to open Café HQ, then collect'],['(or ☰ → Café)','(or tap your coins, top right)'],
    ['then open ☰ → Perth Pass','then open Menu (📖 top right) → Settings → Perth Pass'],['☰ → Island Code → Get my','Menu (📖 top right) → Settings → Island Code → Get my']];
  try{Object.keys(TH).forEach(k=>{if(k.indexOf('☰')<0)return;let n=k;EN.forEach(([a,b])=>{n=n.split(a).join(b);});if(n===k||TH[n]!=null)return;
    TH[n]=TH[k].replace('เปิด ☰ → ศูนย์บัญชาการคาเฟ่','แตะยอดเหรียญมุมขวาบนเพื่อเปิดศูนย์บัญชาการคาเฟ่').replace('(หรือ ☰ → คาเฟ่)','(หรือแตะยอดเหรียญมุมขวาบน)').split('☰ → ').join(M);});}catch(e){}
  try{P.forEach(([o,n,f])=>{const v=TH[o];if(v!=null&&TH[n]==null)TH[n]=f(v);});}catch(e){}
  try{thLoad({
    'Menu (📖 top right) → Radio: the Island Café station plays 17 songs made for the game. Skip songs, set the volume or turn it off.':'เมนู (📖 มุมขวาบน) → วิทยุ: สถานี Island Café เล่น 17 เพลงที่แต่งให้เกมนี้ ข้ามเพลง ปรับเสียง หรือปิดวิทยุได้',
    'Build something in the Island Builder (Menu 📖 → Settings → Island Builder)':'สร้างอะไรสักอย่างใน Island Builder (เมนู 📖 → ตั้งค่า → Island Builder)',
    '📋 New island jobs today · Menu → Settings → Island jobs':'📋 งานบนเกาะวันนี้มาแล้ว · เมนู → ตั้งค่า → Island jobs',
    'Menu → Settings → Island Code → Mailbox':'เมนู → ตั้งค่า → รหัสเกาะ → ตู้จดหมาย'});}catch(e){}
})();
