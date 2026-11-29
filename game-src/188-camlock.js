// ---------- Camera tilt like the Tree Lab (Paul, 29 Nov 2026: 'ลอคมุมให้เอียงเท่า tree lab') ----------
// The Tree Lab's game view looks down at about 52 degrees (21 up, 16.5 back); the game looked down at about 37 degrees. The tilt is
// now the lab's on every map; distance, zoom buttons and turning stay as they were. ?oldcam = the old tilt.
var CAMLOCK_LIVE=true;
if(CAMLOCK_LIVE&&!/[?&#]oldcam\b/.test(location.search+location.hash)&&typeof CAM_DIR!=='undefined')CAM_DIR.set(0,21,16.5).normalize();
