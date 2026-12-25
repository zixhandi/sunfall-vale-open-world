// Sunfall Vale — character and landmark sprites, all Canvas-drawn.
// The hero Wren is big in frame (1.38x): teal cloak, orange scarf, lantern staff.
'use strict';
function longShadow(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(34,54,26,0.34)';
  ctx.beginPath(); ctx.ellipse(x + w * 0.85, y + 5, w * 1.3, w * 0.26, 0.3, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(34,54,26,0.18)';
  ctx.beginPath(); ctx.ellipse(x + w * 1.5, y + 9, w * 1.1, w * 0.2, 0.3, 0, 7); ctx.fill();
}
function drawHero(ctx, x, y, dir, moving, t, swing, riding) {
  var bob = moving ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.2) * 1.6;
  var baseY = y - bob;
  longShadow(ctx, x, y + 6, 46);
  ctx.save(); ctx.translate(x, baseY); ctx.scale(dir * 1.38, 1.38);
  // Legs (hidden when riding).
  if (!riding) {
    var step = moving ? Math.sin(t * 11) * 13 : 0;
    ctx.strokeStyle = '#4a3525'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -30); ctx.lineTo(-6 + step, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -30); ctx.lineTo(8 - step, -2); ctx.stroke();
    ctx.fillStyle = '#6b4423';
    ctx.beginPath(); ctx.ellipse(-4 + step, -2, 9, 5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10 - step, -2, 9, 5, 0, 0, 7); ctx.fill();
  }
  // Flowing orange scarf behind.
  ctx.fillStyle = '#ff7a3d';
  ctx.beginPath();
  ctx.moveTo(-8, -66);
  ctx.quadraticCurveTo(-44 - Math.sin(t * 6) * 7, -58, -58 - Math.sin(t * 6 + 1) * 9, -38);
  ctx.quadraticCurveTo(-34, -44, -10, -50);
  ctx.closePath(); ctx.fill();
  // Teal cloak body.
  var cloak = ctx.createLinearGradient(0, -78, 0, -18);
  cloak.addColorStop(0, '#17a398'); cloak.addColorStop(1, '#0b6e6b');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-17, -20); ctx.quadraticCurveTo(-22, -58, -11, -74);
  ctx.lineTo(13, -74); ctx.quadraticCurveTo(22, -54, 18, -20);
  ctx.quadraticCurveTo(0, -12, -17, -20); ctx.fill();
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(-14, -42, 29, 6); // belt
  ctx.fillStyle = '#8a5a2b'; roundRect(ctx, -6, -44, 12, 10, 2); ctx.fill(); // satchel
  // Head with hood and hair.
  ctx.fillStyle = '#ffd9b3'; ctx.beginPath(); ctx.arc(2, -86, 15, 0, 7); ctx.fill();
  ctx.fillStyle = '#0b6e6b';
  ctx.beginPath(); ctx.arc(0, -90, 17, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-16, -90); ctx.lineTo(-4, -112); ctx.lineTo(6, -96); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a3520';
  ctx.beginPath(); ctx.arc(8, -94, 10, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#26221f'; ctx.beginPath(); ctx.arc(10, -85, 2.4, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,140,120,0.7)'; ctx.beginPath(); ctx.arc(13, -79, 4, 0, 7); ctx.fill();
  // Arm + lantern staff (swings when attacking).
  var swingA = swing > 0 ? Math.sin((0.32 - swing) / 0.32 * Math.PI) * 1.5 : 0;
  ctx.save(); ctx.translate(14, -62); ctx.rotate(0.35 - swingA);
  ctx.strokeStyle = '#ffd9b3'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, 14); ctx.stroke();
  // Staff with a curved hook; a round paper lantern hangs from it.
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10, 36); ctx.lineTo(17, -38);
  ctx.quadraticCurveTo(19, -52, 33, -52); ctx.stroke();
  var sway = Math.sin(t * 3.1) * 2.4;
  var lx = 35 + sway, ly = -34;
  ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(33, -52); ctx.lineTo(lx, ly - 15); ctx.stroke();
  var lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 46);
  lg.addColorStop(0, 'rgba(255,236,170,0.98)'); lg.addColorStop(0.45, 'rgba(255,196,90,0.55)');
  lg.addColorStop(1, 'rgba(255,180,70,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 46, 0, 7); ctx.fill();
  var paper = ctx.createRadialGradient(lx - 5, ly - 6, 3, lx, ly, 19);
  paper.addColorStop(0, '#ffe9a8'); paper.addColorStop(0.65, '#ffb347'); paper.addColorStop(1, '#f07f2e');
  ctx.fillStyle = paper;
  ctx.beginPath(); ctx.ellipse(lx, ly, 15, 17, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(190,90,30,0.65)'; ctx.lineWidth = 1.8;
  [-9, -4.5, 0, 4.5, 9].forEach(function (o) {
    ctx.beginPath(); ctx.ellipse(lx + o * 0.55, ly, Math.max(2, 15 - Math.abs(o) * 1.15), 17, 0, 0, 7); ctx.stroke();
  });
  ctx.fillStyle = '#c93b4a';
  roundRect(ctx, lx - 7, ly - 20, 14, 6, 2); ctx.fill();
  roundRect(ctx, lx - 7, ly + 14, 14, 6, 2); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(lx, ly + 20); ctx.lineTo(lx + sway * 0.7, ly + 32); ctx.stroke();
  ctx.fillStyle = '#fff7e0'; ctx.beginPath(); ctx.arc(lx, ly, 4.6, 0, 7); ctx.fill();
  ctx.restore();
  ctx.restore();
}
function drawHorse(ctx, x, y, dir, moving, t, grazing) {
  var bob = moving ? Math.abs(Math.sin(t * 13)) * 4 : 0;
  longShadow(ctx, x, y + 8, 74);
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(dir * 1.2, 1.2);
  var gallop = moving ? Math.sin(t * 13) * 20 : 0;
  ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  [[-38, gallop], [-26, -gallop], [34, -gallop], [46, gallop]].forEach(function (leg) {
    ctx.beginPath(); ctx.moveTo(leg[0], -34); ctx.lineTo(leg[0] + leg[1] * 0.6, -2); ctx.stroke();
  });
  var body = ctx.createLinearGradient(0, -78, 0, -30);
  body.addColorStop(0, '#a9713f'); body.addColorStop(1, '#7a4a2b');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(2, -54, 56, 27, 0, 0, 7); ctx.fill();
  // Neck and head (dips to graze when idle).
  var dip = !moving && grazing ? 16 : 0;
  ctx.save(); ctx.translate(46, -66); ctx.rotate(0.5 + dip * 0.02);
  ctx.fillStyle = '#96633a'; roundRect(ctx, -11, -8, 24, 52, 11); ctx.fill();
  ctx.fillStyle = '#a9713f';
  ctx.beginPath(); ctx.ellipse(16, 40 + dip, 24, 13, 0.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3520';
  ctx.beginPath(); ctx.moveTo(-8, -10); ctx.lineTo(-2, -26); ctx.lineTo(4, -10); ctx.fill();
  ctx.beginPath(); ctx.arc(12, 34 + dip, 3, 0, 7); ctx.fill();
  ctx.restore();
  // Mane, tail, saddle and festival blanket.
  ctx.fillStyle = '#4a2c17';
  ctx.beginPath(); ctx.moveTo(38, -84); ctx.quadraticCurveTo(58, -60, 52, -34);
  ctx.quadraticCurveTo(40, -56, 30, -72); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-54, -70);
  ctx.quadraticCurveTo(-82 - (moving ? 14 : 0), -46, -74, -12);
  ctx.quadraticCurveTo(-60, -40, -46, -56); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c93b4a'; roundRect(ctx, -24, -82, 46, 26, 6); ctx.fill();
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(-24, -62, 46, 5);
  ctx.fillStyle = '#6b4423'; roundRect(ctx, -14, -90, 28, 13, 5); ctx.fill();
  ctx.restore();
}
function drawNpc(ctx, npc, x, y, t, showPlate) {
  longShadow(ctx, x, y + 4, 30);
  var bob = Math.sin(t * 2.4 + npc.phase) * 2;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(1.22, 1.22);
  ctx.fillStyle = npc.hue;
  ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(-18, -44, -8, -56);
  ctx.lineTo(10, -56); ctx.quadraticCurveTo(18, -40, 15, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd9b3'; ctx.beginPath(); ctx.arc(1, -66, 13, 0, 7); ctx.fill();
  ctx.fillStyle = '#6b4423'; ctx.beginPath(); ctx.arc(1, -71, 13, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#26221f';
  ctx.beginPath(); ctx.arc(-4, -65, 2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -65, 2, 0, 7); ctx.fill();
  ctx.restore();
  if (showPlate !== false) namePlate(ctx, npc.name, x, y - 112, '#ffffff');
}
// Name plates register their rect each frame and step aside (up,
// then down) instead of overlapping each other or the HUD panels.
var PLATE_RECTS = [], PLATE_QUEUE = [];
function resetPlates(state) {
  PLATE_QUEUE = [];
  PLATE_RECTS = [
    { x: 18, y: 16, w: 372, h: 118 },        // quest panel
    { x: 512, y: 16, w: 256, h: 46 },        // clock pill
    { x: 1000, y: 8, w: 274, h: 202 },       // minimap
    { x: 18, y: 700, w: 300, h: 84 },        // status bar
    { x: 446, y: 704, w: 388, h: 80 }        // hotbar
  ];
  if (state && state.banner && state.bannerT > 0) PLATE_RECTS.push({ x: 400, y: 72, w: 480, h: 58 });
}
function namePlate(ctx, text, x, y, color) {
  PLATE_QUEUE.push({ text: text, x: x, y: y, color: color });
}
// Overlay pass after the world: plates step aside instead of
// overlapping each other or the HUD, and are never covered by trees.
function drawPlates(ctx) {
  ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  PLATE_QUEUE.forEach(function (pl) {
    var w = ctx.measureText(pl.text).width + 18, h = 23;
    var px = Math.max(w / 2 + 6, Math.min(VIEW_W - w / 2 - 6, pl.x));
    var offsets = [0, -29, -58, 29, -87, 58, 87, -116, 116];
    var py = pl.y;
    for (var i = 0; i < offsets.length; i++) {
      py = Math.max(24, pl.y + offsets[i]);
      var rect = { x: px - w / 2, y: py - 15, w: w, h: h };
      var clash = PLATE_RECTS.some(function (r) {
        return rect.x < r.x + r.w && rect.x + rect.w > r.x && rect.y < r.y + r.h && rect.y + rect.h > r.y;
      });
      if (!clash) break;
    }
    PLATE_RECTS.push({ x: px - w / 2, y: py - 15, w: w, h: h });
    ctx.fillStyle = 'rgba(24,32,28,0.66)';
    roundRect(ctx, px - w / 2, py - 15, w, h, 11); ctx.fill();
    ctx.fillStyle = pl.color || '#fff'; ctx.fillText(pl.text, px, py + 2);
  });
  PLATE_QUEUE = [];
}
function drawSlime(ctx, s, x, y, t) {
  var squash = 1 + Math.sin(s.hop) * 0.16, lift = Math.max(0, Math.sin(s.hop)) * 12;
  longShadow(ctx, x, y + 4, 24);
  ctx.save(); ctx.translate(x, y - lift); ctx.scale(2 - squash > 1.2 ? 1.08 : 1, squash);
  var g = ctx.createRadialGradient(-8, -30, 6, 0, -18, 34);
  g.addColorStop(0, '#c9ffb0'); g.addColorStop(1, '#58c94e');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(0, -17, 27, 21, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#1e4d22';
  ctx.beginPath(); ctx.arc(-9, -22, 3.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(9, -22, 3.4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#1e4d22'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(0, -13, 6, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.restore();
}
function drawWildlife(ctx, w, x, y, t) {
  longShadow(ctx, x, y + 3, w.kind === 'deer' ? 30 : 16);
  ctx.save(); ctx.translate(x, y); ctx.scale(w.dir, 1);
  if (w.kind === 'deer') {
    ctx.fillStyle = '#b07a45';
    ctx.beginPath(); ctx.ellipse(0, -34, 34, 19, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#96633a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    [[-22, 0], [-12, 6], [18, 6], [27, 0]].forEach(function (l) {
      ctx.beginPath(); ctx.moveTo(l[0], -22); ctx.lineTo(l[0] + l[1], 0); ctx.stroke();
    });
    ctx.fillStyle = '#b07a45'; roundRect(ctx, 24, -66, 15, 36, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(42, -62, 15, 9, 0.3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(32, -72); ctx.lineTo(24, -92); ctx.moveTo(28, -82); ctx.lineTo(16, -88); ctx.stroke();
    ctx.fillStyle = '#fff';
    [[-14, -40], [2, -30], [14, -42]].forEach(function (s) { ctx.beginPath(); ctx.arc(s[0], s[1], 3.4, 0, 7); ctx.fill(); });
  } else if (w.kind === 'fox') {
    ctx.fillStyle = '#e8762d';
    ctx.beginPath(); ctx.ellipse(0, -17, 25, 13, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(27, -25, 12, 9, 0.2, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(20, -32); ctx.lineTo(23, -44); ctx.lineTo(29, -33); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-22, -20); ctx.quadraticCurveTo(-46, -26, -50, -8);
    ctx.quadraticCurveTo(-34, -6, -22, -10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-48, -10, 6, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#e8e2d6';
    ctx.beginPath(); ctx.ellipse(0, -11, 16, 11, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(15, -17, 8, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -32, 4, 11, -0.25, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(19, -31, 4, 10, 0.3, 0, 7); ctx.fill();
  }
  ctx.restore();
}
