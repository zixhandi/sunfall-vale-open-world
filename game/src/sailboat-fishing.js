// Sunfall Vale — second vehicle and fishing: sail the Crystal Lake
// boat (F at the dock), cast a line from shore or deck (R), catch fish.
// Pure logic plus the boat/rod sprites; sim.js drives it every frame.
'use strict';
var SAIL_SPEED = 395;
var LAKE = { x: 1980, y: 1720, rx: 282, ry: 154 };
var BOAT_DOCK = { x: 1746, y: 1826 };
var FISH_SPECIES = ['crystal trout', 'sun perch', 'moon koi', 'ember eel', 'lantern minnow'];

function lakeNorm(x, y) {
  var dx = (x - LAKE.x) / LAKE.rx, dy = (y - LAKE.y) / LAKE.ry;
  return dx * dx + dy * dy;
}
function canFishAt(x, y) { return lakeNorm(x, y) < 1.55; } // shore or open water
function toggleSailboat(state, events) {
  var p = state.player;
  if (p.sailing) {
    // Step ashore at the nearest point of the lake rim; boat stays put.
    var a = Math.atan2((p.y - LAKE.y) / LAKE.ry, (p.x - LAKE.x) / LAKE.rx);
    p.sailing = false;
    p.x = LAKE.x + Math.cos(a) * (LAKE.rx + 46);
    p.y = LAKE.y + Math.sin(a) * (LAKE.ry + 40);
    state.boat.x = LAKE.x + Math.cos(a) * (LAKE.rx - 30);
    state.boat.y = LAKE.y + Math.sin(a) * (LAKE.ry - 24);
    events.push({ type: 'boat', text: 'You step ashore from the sailboat.' });
    return true;
  }
  if (!p.riding && dist2(p.x, p.y, state.boat.x, state.boat.y) < 150 * 150) {
    p.sailing = true;
    p.x = state.boat.x; p.y = state.boat.y;
    events.push({ type: 'boat', text: 'Sailing Crystal Lake — R to fish from the deck!' });
    return true;
  }
  return false;
}
function clampToLake(state) {
  var p = state.player, n = lakeNorm(p.x, p.y);
  if (n > 0.92) {
    var s = Math.sqrt(0.92 / n);
    p.x = LAKE.x + (p.x - LAKE.x) * s;
    p.y = LAKE.y + (p.y - LAKE.y) * s;
  }
  state.boat.x = p.x; state.boat.y = p.y + 8; state.boat.dir = p.dir;
}
function castFishingLine(state, events) {
  var p = state.player;
  if (state.fishing.phase !== 'idle') return;
  if (!canFishAt(p.x, p.y)) {
    events.push({ type: 'hint', text: 'Fish at Crystal Lake: stand on its shore or sail out (R).' });
    return;
  }
  state.fishing = { phase: 'waiting', t: 1.4, bobX: p.x + p.dir * 120, bobY: p.y + 26 };
  events.push({ type: 'cast', text: 'You cast your line into Crystal Lake…' });
}
function updateFishing(state, dt, events) {
  if (state.fishing.phase !== 'waiting') return;
  state.fishing.t -= dt;
  if (state.fishing.t > 0) return;
  var species = FISH_SPECIES[state.fish % FISH_SPECIES.length];
  state.fish++; state.coins += 12;
  state.fishing = { phase: 'idle', t: 0, bobX: 0, bobY: 0 };
  burst(state, state.player.x + state.player.dir * 90, state.player.y - 30, '#9fe8ff', 16);
  events.push({ type: 'fish', text: 'Caught a ' + species + '! (+12 coins, ' + state.fish + ' fish)' });
}
// Big readable sailboat: striped hull, tall sun-emblem sail, stern lantern.
function drawSailboat(ctx, x, y, dir, t, moving) {
  longShadow(ctx, x, y + 16, 66);
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2.1) * 3); ctx.scale(dir, 1);
  // Wake and hull reflection.
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (var wI = 0; wI < 3; wI++) {
    ctx.beginPath();
    ctx.arc(-52 - wI * 26 - (moving ? (t * 60 + wI * 30) % 26 : 0), 22 + wI * 7, 17 + wI * 7, 0.4, 2.5);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(20,90,140,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 30, 78, 13, 0, 0, 7); ctx.fill();
  // Mast and rigging.
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(2, 6); ctx.lineTo(2, -158); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,58,28,0.75)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(2, -154); ctx.lineTo(72, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(2, -154); ctx.lineTo(-70, 0); ctx.stroke();
  // Main sail with the sun emblem, belly curved by the wind.
  var sail = ctx.createLinearGradient(0, -156, 0, -12);
  sail.addColorStop(0, '#fffaf0'); sail.addColorStop(1, '#ffe3b8');
  ctx.fillStyle = sail;
  ctx.beginPath();
  ctx.moveTo(8, -152);
  ctx.quadraticCurveTo(74 + Math.sin(t * 2.6) * 5, -84, 62, -14);
  ctx.lineTo(8, -14); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#d9a45e'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ff9a3d';
  ctx.beginPath(); ctx.arc(34, -84, 17, 0, 7); ctx.fill();
  ctx.strokeStyle = '#ff9a3d'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  for (var rI = 0; rI < 8; rI++) {
    var ra = rI * Math.PI / 4 + t * 0.15;
    ctx.beginPath();
    ctx.moveTo(34 + Math.cos(ra) * 22, -84 + Math.sin(ra) * 22);
    ctx.lineTo(34 + Math.cos(ra) * 31, -84 + Math.sin(ra) * 31);
    ctx.stroke();
  }
  // Teal foresail.
  ctx.fillStyle = '#17a398';
  ctx.beginPath();
  ctx.moveTo(-4, -146);
  ctx.quadraticCurveTo(-52, -80, -58, -16);
  ctx.lineTo(-4, -16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(-26, -76, 8, 0, 7); ctx.fill();
  // Pennant.
  ctx.fillStyle = '#c93b4a';
  ctx.beginPath(); ctx.moveTo(2, -158); ctx.lineTo(38, -150 + Math.sin(t * 6) * 3); ctx.lineTo(2, -142); ctx.closePath(); ctx.fill();
  // Hull with painted stripe and gunwale.
  var hull = ctx.createLinearGradient(0, -8, 0, 30);
  hull.addColorStop(0, '#a9713f'); hull.addColorStop(1, '#6e4423');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-78, -8); ctx.lineTo(80, -8);
  ctx.quadraticCurveTo(62, 26, 24, 30); ctx.lineTo(-38, 30);
  ctx.quadraticCurveTo(-68, 22, -78, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c93b4a'; ctx.fillRect(-76, -8, 154, 9);
  ctx.fillStyle = '#ffd94d'; ctx.fillRect(-70, 4, 142, 5);
  ctx.fillStyle = '#8a5a2b'; roundRect(ctx, -30, -20, 58, 13, 4); ctx.fill(); // bench
  // Stern lantern.
  var lg = ctx.createRadialGradient(-72, -34, 2, -72, -34, 34);
  lg.addColorStop(0, 'rgba(255,236,170,0.95)'); lg.addColorStop(1, 'rgba(255,180,70,0)');
  ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(-72, -34, 34, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.ellipse(-72, -34, 9, 11, 0, 0, 7); ctx.fill();
  ctx.restore();
}
// Fishing rod, line and bobber while a cast is waiting for a bite.
function drawFishingCast(ctx, state, v) {
  if (state.fishing.phase !== 'waiting') return;
  var p = state.player;
  var hx = v.x(p.x) + p.dir * 34, hy = v.y(p.y) - (p.sailing ? 128 : 92);
  var bx = v.x(state.fishing.bobX), by = v.y(state.fishing.bobY);
  ctx.strokeStyle = '#7a4a21'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(hx, hy);
  ctx.quadraticCurveTo(hx + p.dir * 62, hy - 58, hx + p.dir * 118, hy - 74);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(hx + p.dir * 118, hy - 74);
  ctx.quadraticCurveTo((hx + bx) / 2, Math.min(hy, by) - 26, bx, by);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(bx, by + 3, 17 + Math.sin(state.t * 5) * 4, 6, 0, 0, 7); ctx.stroke();
  ctx.fillStyle = '#e84a5f'; ctx.beginPath(); ctx.arc(bx, by - 3, 6.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(bx, by - 6, 3.4, 0, 7); ctx.fill();
}
