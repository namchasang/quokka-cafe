/* Wooden signs (Paul, 13 Dec 2026: 'ป้าย sign ปรับให้เป็น wooden sign ที่ผมเคยส่ง reference ให้'): Look Lab ?woodsign.
   Every Props Engine 'sign' (island builder signs, Brick Town welcome, edge maps...) becomes a carved timber board on two square posts
   (burnt edges, grain, dark carved Georgia letters), like the Deco Kit 'signwood' from Paul's farm-sign board. WOODSIGN_LIVE turns it on for everyone. */
const WOODSIGN_LIVE=false;
try{if((WOODSIGN_LIVE&&!/[?&]nowoodsign/.test(location.search))||/[?&]woodsign\b/.test(location.search))PropsEngine.STYLE.sign='wood';}catch(e){}
