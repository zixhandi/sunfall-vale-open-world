// Sunfall Vale — full parchment world map and the frame composer.
// The map matches the real world layout: same biomes, roads, landmarks.
'use strict';
function drawWorldMap(ctx, state) {
  ctx.fillStyle = 'rgba(20,26,22,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  var mx = 90, my = 92, mw = 1100, mh = 566;
  ctx.fillStyle = '#f2e2b8'; roundRect(ctx, mx - 14, my - 52, mw + 28, mh + 104, 18); ctx.fill();
  ctx.strokeStyle = '#8a6a2b'; ctx.lineWidth = 4; roundRect(ctx, mx - 14, my - 52, mw + 28, mh + 104, 18); ctx.stroke();
  ctx.save(); roundRect(ctx, mx, my, mw, mh, 12); ctx.clip();
  ctx.fillStyle = '#a8dc7a'; ctx.fillRect(mx, my, mw, mh);
  BIOMES.forEach(function (b) {
    ctx.fillStyle = b.c1; ctx.globalAlpha = 0.62;
    ctx.fillRect(mx + b.x / WORLD_W * mw, my + b.y / WORLD_H * mh, b.w / WORLD_W * mw, b.h / WORLD_H * mh);
    ctx.globalAlpha = 1;
  });
  drawMapDensity(ctx, mx, my, mw, mh);
  var lake = landmarkById('lake');
  ctx.fillStyle = '#3fb6e8';
  ctx.beginPath(); ctx.ellipse(mx + lake.x / WORLD_W * mw, my + lake.y / WORLD_H * mh, 74, 44, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.stroke();
  // Sailboat waiting at the Crystal Lake dock.
  var bpx = mx + state.boat.x / WORLD_W * mw, bpy = my + state.boat.y / WORLD_H * mh;
  ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(bpx, bpy - 20); ctx.lineTo(bpx + 13, bpy + 6); ctx.lineTo(bpx - 13, bpy + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#a9713f'; ctx.fillRect(bpx - 15, bpy + 6, 30, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.2;
  [[-38, -14, 17], [6, 8, 22], [40, -18, 13], [-12, 22, 12]].forEach(function (rp) {
    var lpx = mx + lake.x / WORLD_W * mw + rp[0], lpy = my + lake.y / WORLD_H * mh + rp[1];
    ctx.beginPath(); ctx.arc(lpx, lpy, rp[2], 0.3, 2.5); ctx.stroke();
  });
  // Compass rose.
  ctx.save(); ctx.translate(mx + mw - 66, my + 66);
  ctx.fillStyle = '#8a6a2b';
  for (var i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(9, 0); ctx.lineTo(-9, 0); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#5a3a00'; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('N', 0, -50);
  ctx.restore();
  ctx.strokeStyle = '#c9a468'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ROAD_EDGES.forEach(function (e) {
    var a = ROAD_NODES[e[0]], b = ROAD_NODES[e[1]];
    ctx.beginPath();
    ctx.moveTo(mx + a.x / WORLD_W * mw, my + a.y / WORLD_H * mh);
    ctx.lineTo(mx + b.x / WORLD_W * mw, my + b.y / WORLD_H * mh); ctx.stroke();
  });
  var target = questTarget(state);
  if (target) {
    var pts = routePoints(state, target);
    [['rgba(96,54,0,0.95)', 12], ['#ffc21f', 7.6], ['rgba(255,246,200,0.95)', 2.8]].forEach(function (pass) {
      ctx.strokeStyle = pass[0]; ctx.lineWidth = pass[1]; ctx.setLineDash([16, 11]);
      ctx.lineDashOffset = -state.t * 40;
      ctx.beginPath();
      pts.forEach(function (pt, idx) {
        var px = mx + pt.x / WORLD_W * mw, py = my + pt.y / WORLD_H * mh;
        if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
    });
    ctx.setLineDash([]);
  }
  // Biome names anchored in open parchment, haloed so roads and the
  // gold route never swallow the lettering.
  var biomeLabels = [
    ['Pinewood', 620, 150], ['Sunmeadow', 2050, 170], ['Snowcap', 3350, 170],
    ['Lantern Fields', 660, 1280], ['Crystal Shore', 2320, 2080], ['Ember Dunes', 3650, 1520]
  ];
  ctx.font = 'italic bold 16px sans-serif'; ctx.textAlign = 'center';
  biomeLabels.forEach(function (bl) {
    var bx = mx + bl[1] / WORLD_W * mw, by = my + bl[2] / WORLD_H * mh;
    ctx.strokeStyle = 'rgba(242,226,184,0.9)'; ctx.lineWidth = 4.5;
    ctx.strokeText(bl[0], bx, by);
    ctx.fillStyle = 'rgba(70,50,20,0.72)';
    ctx.fillText(bl[0], bx, by);
  });
  LANDMARKS.forEach(function (l) {
    var px = mx + l.x / WORLD_W * mw, py = my + l.y / WORLD_H * mh;
    drawMapIcon(ctx, l.kind, px, py);
    ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'center';
    var w = ctx.measureText(l.name).width + 16;
    ctx.fillStyle = 'rgba(255,248,225,0.92)';
    roundRect(ctx, px - w / 2, py + 16, w, 26, 12); ctx.fill();
    ctx.fillStyle = '#4a3410'; ctx.fillText(l.name, px, py + 35);
  });
  if (target) {
    var tx = mx + target.x / WORLD_W * mw, ty = my + target.y / WORLD_H * mh - 34;
    ctx.fillStyle = '#ffd94d'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(tx, ty, 17 + Math.sin(state.t * 4) * 2, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a3a00'; ctx.font = 'bold 24px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('!', tx, ty + 8);
  }
  var p = state.player, px2 = mx + p.x / WORLD_W * mw, py2 = my + p.y / WORLD_H * mh;
  ctx.fillStyle = '#ff4d6d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(px2, py2, 11, 0, 7); ctx.fill(); ctx.stroke();
  ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,248,225,0.95)'; roundRect(ctx, px2 - 38, py2 - 42, 76, 24, 12); ctx.fill();
  ctx.fillStyle = '#a81c3c'; ctx.fillText('YOU', px2, py2 - 25);
  ctx.restore();
  ctx.fillStyle = '#4a3410'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('Sunfall Vale — 6 districts · 8 landmarks', mx, my - 18);
  ctx.textAlign = 'right'; ctx.font = 'bold 17px sans-serif';
  var q = questStep(state);
  ctx.fillText(q ? 'Quest: ' + q.title + '  ·  gold dashes = your route' : 'Festival complete — free roam', mx + mw, my - 18);
  // Legend along the bottom edge.
  ctx.textAlign = 'left'; ctx.font = 'bold 15px sans-serif'; ctx.fillStyle = '#5a4218';
  ctx.fillText('Legend:  tan = road    gold dashes = quest route    ! = target    pink = you    sailboat at Crystal Lake (F)    fish (R)    M / Esc = close', mx, my + mh + 38);
}
// Tiny trees, pines, peaks, dunes and flower specks so the parchment
// reads as a lived-in world, seeded to match every visit.
function drawMapDensity(ctx, mx, my, mw, mh) {
  var rnd = seededRand(20261225);
  for (var i = 0; i < 150; i++) {
    var wx = 90 + rnd() * (WORLD_W - 180), wy = 90 + rnd() * (WORLD_H - 180);
    var nearLm = LANDMARKS.some(function (l) { return Math.hypot(l.x - wx, l.y - wy) < 300; });
    var lakeDx = (wx - 1980) / 330, lakeDy = (wy - 1720) / 210;
    if (nearLm || lakeDx * lakeDx + lakeDy * lakeDy < 1) continue;
    var px = mx + wx / WORLD_W * mw, py = my + wy / WORLD_H * mh;
    var biome = biomeAt(wx, wy).name, s = 0.75 + rnd() * 0.6;
    ctx.globalAlpha = 0.82;
    if (biome === 'Pinewood' || biome === 'Snowcap') {
      ctx.fillStyle = biome === 'Snowcap' ? '#7d94b8' : '#256b3f';
      if (biome === 'Snowcap' && rnd() < 0.45) {
        ctx.beginPath(); ctx.moveTo(px - 13 * s, py + 8 * s); ctx.lineTo(px, py - 14 * s);
        ctx.lineTo(px + 13 * s, py + 8 * s); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.moveTo(px - 4.5 * s, py - 6 * s); ctx.lineTo(px, py - 14 * s);
        ctx.lineTo(px + 4.5 * s, py - 6 * s); ctx.fill();
      } else {
        ctx.beginPath(); ctx.moveTo(px - 8 * s, py + 7 * s); ctx.lineTo(px, py - 13 * s);
        ctx.lineTo(px + 8 * s, py + 7 * s); ctx.fill();
        ctx.fillStyle = '#6b4423'; ctx.fillRect(px - 1.6 * s, py + 6 * s, 3.2 * s, 5 * s);
      }
    } else if (biome === 'Ember Dunes') {
      ctx.strokeStyle = 'rgba(190,130,50,0.85)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(px, py, 11 * s, 0.3, 2.6); ctx.stroke();
      if (rnd() < 0.4) {
        ctx.fillStyle = '#2e9e5b';
        roundRect(ctx, px + 9 * s, py - 9 * s, 4.4 * s, 12 * s, 2 * s); ctx.fill();
      }
    } else {
      ctx.fillStyle = '#3d8b47';
      ctx.beginPath(); ctx.arc(px, py - 4 * s, 8.5 * s, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(px - 7 * s, py, 6 * s, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(px + 7 * s, py, 6 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#7a4a21'; ctx.fillRect(px - 1.8 * s, py + 3 * s, 3.6 * s, 6 * s);
      if (rnd() < 0.5) {
        ctx.fillStyle = '#ff8fab';
        ctx.beginPath(); ctx.arc(px + 13 * s, py + 6 * s, 2.4, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(px - 13 * s, py + 8 * s, 2.4, 0, 7); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}
function drawMapIcon(ctx, kind, x, y) {
  ctx.save(); ctx.translate(x, y);
  if (kind === 'village') {
    ctx.fillStyle = '#fff3da'; roundRect(ctx, -16, -6, 32, 20, 3); ctx.fill();
    ctx.fillStyle = '#c93b4a';
    ctx.beginPath(); ctx.moveTo(-20, -5); ctx.lineTo(0, -24); ctx.lineTo(20, -5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(0, 4, 5, 0, 7); ctx.fill();
  } else if (kind === 'windmill') {
    ctx.fillStyle = '#f7e8c8';
    ctx.beginPath(); ctx.moveTo(-11, 14); ctx.lineTo(-6, -14); ctx.lineTo(6, -14); ctx.lineTo(11, 14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 3.4;
    for (var i = 0; i < 4; i++) {
      var a = i * Math.PI / 2 + 0.5;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(Math.cos(a) * 22, -14 + Math.sin(a) * 22); ctx.stroke();
    }
  } else if (kind === 'castle') {
    ctx.fillStyle = '#a7b0c0'; roundRect(ctx, -19, -12, 38, 26, 3); ctx.fill();
    roundRect(ctx, -24, -24, 12, 38, 3); ctx.fill(); roundRect(ctx, 12, -24, 12, 38, 3); ctx.fill();
    ctx.fillStyle = '#3d5a99';
    ctx.beginPath(); ctx.moveTo(-26, -22); ctx.lineTo(-18, -38); ctx.lineTo(-10, -22); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, -22); ctx.lineTo(18, -38); ctx.lineTo(26, -22); ctx.fill();
  } else if (kind === 'lighthouse') {
    for (var s = 0; s < 3; s++) {
      ctx.fillStyle = s % 2 ? '#fff' : '#e84a5f';
      ctx.fillRect(-8 + s, 12 - (s + 1) * 13, 16 - s * 2, 13);
    }
    ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(0, -30, 7, 0, 7); ctx.fill();
  } else if (kind === 'spire') {
    ctx.fillStyle = '#7d6a8a';
    ctx.beginPath(); ctx.moveTo(-26, 14); ctx.lineTo(0, -34); ctx.lineTo(26, 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(-8, -20); ctx.lineTo(0, -34); ctx.lineTo(9, -19); ctx.lineTo(2, -14); ctx.lineTo(-3, -17); ctx.closePath(); ctx.fill();
  } else if (kind === 'grove') {
    ctx.fillStyle = '#fff3da'; roundRect(ctx, -5, -2, 10, 16, 3); ctx.fill();
    ctx.fillStyle = '#e84a5f';
    ctx.beginPath(); ctx.ellipse(0, -4, 19, 12, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-6, -10, 3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(7, -8, 2.6, 0, 7); ctx.fill();
  } else if (kind === 'ruins') {
    ctx.fillStyle = '#cfc4ae';
    [-15, 0, 15].forEach(function (ox, idx) { ctx.fillRect(ox - 4, -20 + idx * 5, 8, 34 - idx * 5); });
    ctx.fillRect(-22, -27, 44, 7);
  } else {
    ctx.fillStyle = 'rgba(150,230,255,0.95)';
    ctx.beginPath(); ctx.moveTo(-11, 12); ctx.lineTo(0, -26); ctx.lineTo(11, 12); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, 12); ctx.lineTo(17, -12); ctx.lineTo(25, 12); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
// Compose one full frame: horizon, ground, route, world, HUD or map.
function drawFrame(ctx, state, opts) {
  opts = opts || {};
  var cam = opts.cam || state.shotCam || { x: state.player.x, y: state.player.y };
  cam.x = Math.max(560, Math.min(WORLD_W - 560, cam.x));
  cam.y = Math.max(330, Math.min(WORLD_H - 360, cam.y));
  var v = viewTransform(cam);
  resetPlates(state);
  drawHorizon(ctx, state, cam);
  ctx.save(); ctx.beginPath(); ctx.rect(0, HORIZON_Y, VIEW_W, VIEW_H - HORIZON_Y); ctx.clip();
  drawGround(ctx, state, cam, v);
  ctx.restore();
  var routeInfo = null;
  // Everything standing on the ground, painter-sorted by world y.
  var drawables = [];
  DECOR.forEach(function (d) {
    var sx = v.x(d.x), sy = v.y(d.y);
    if (sx > -90 && sx < VIEW_W + 90 && sy > HORIZON_Y - 30 && sy < VIEW_H + 60) {
      var fade = (d.kind === 'tree' || d.kind === 'pine') &&
        Math.hypot(d.x - state.player.x, d.y - state.player.y) < 125;
      drawables.push({ y: d.y, fn: function () {
        if (fade) ctx.globalAlpha = 0.42;
        drawDecor(ctx, d, sx, sy);
        ctx.globalAlpha = 1;
      } });
    }
  });
  LANDMARKS.forEach(function (l) {
    var sx = v.x(l.x), sy = v.y(l.y);
    if (sx > -340 && sx < VIEW_W + 340 && sy > HORIZON_Y - 60 && sy < VIEW_H + 120) {
      drawables.push({ y: l.y - 6, fn: function () { drawLandmark(ctx, state, l, sx, sy); } });
    }
  });
  BEACON_SPOTS.forEach(function (b) {
    drawables.push({ y: b.y, fn: function () { drawBeacon(ctx, state, b, v.x(b.x), v.y(b.y)); } });
  });
  state.shardList.forEach(function (s) {
    if (s.taken) return;
    drawables.push({ y: s.y, fn: function () {
      var sx = v.x(s.x), sy = v.y(s.y) - 26 + Math.sin(state.t * 3 + s.x) * 5;
      var g = ctx.createRadialGradient(sx, sy, 2, sx, sy, 30);
      g.addColorStop(0, 'rgba(255,230,140,0.9)'); g.addColorStop(1, 'rgba(255,200,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, 30, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.moveTo(sx, sy - 17); ctx.lineTo(sx + 10, sy); ctx.lineTo(sx, sy + 17); ctx.lineTo(sx - 10, sy); ctx.closePath(); ctx.fill();
    } });
  });
  state.herbList.forEach(function (h) {
    if (h.taken) return;
    drawables.push({ y: h.y, fn: function () {
      var sx = v.x(h.x), sy = v.y(h.y);
      ctx.strokeStyle = '#2e8b47'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - 20); ctx.stroke();
      ctx.fillStyle = '#b8f0ff';
      [[-9, -22], [9, -27], [0, -36]].forEach(function (o) {
        ctx.beginPath(); ctx.arc(sx + o[0], sy + o[1], 7, 0, 7); ctx.fill();
      });
    } });
  });
  state.wildlife.forEach(function (w) {
    drawables.push({ y: w.y, fn: function () { drawWildlife(ctx, w, v.x(w.x), v.y(w.y), state.t); } });
  });
  var questNpcId = null;
  var qStep = questStep(state);
  if (qStep && qStep.kind === 'talk') questNpcId = qStep.npc;
  state.npcs.forEach(function (n) {
    // Only the quest NPC (and anyone very close) keeps a name plate:
    // fewer labels, readable when the cover shrinks to a contact sheet.
    var npcNear = n.id === questNpcId || Math.hypot(n.x - state.player.x, n.y - state.player.y) < 300;
    drawables.push({ y: n.y, fn: function () { drawNpc(ctx, n, v.x(n.x), v.y(n.y), state.t, npcNear); } });
  });
  state.slimes.forEach(function (s) {
    if (s.alive) drawables.push({ y: s.y, fn: function () { drawSlime(ctx, s, v.x(s.x), v.y(s.y), state.t); } });
  });
  var p = state.player;
  if (!p.riding) {
    drawables.push({ y: state.horse.y, fn: function () {
      drawHorse(ctx, v.x(state.horse.x), v.y(state.horse.y), state.horse.dir, false, state.t, Math.sin(state.horse.graze * 0.7) > 0.2);
      if (Math.hypot(state.horse.x - p.x, state.horse.y - p.y) < 720) {
        namePlate(ctx, 'Pepper', v.x(state.horse.x), v.y(state.horse.y) - 128, '#ffe9a8');
      }
    } });
  }
  if (!p.sailing) {
    drawables.push({ y: state.boat.y, fn: function () {
      drawSailboat(ctx, v.x(state.boat.x), v.y(state.boat.y), state.boat.dir, state.t, false);
      if (Math.hypot(state.boat.x - p.x, state.boat.y - p.y) < 560) {
        namePlate(ctx, 'Sailboat (F)', v.x(state.boat.x), v.y(state.boat.y) - 188, '#b8f0ff');
      }
    } });
  }
  drawables.push({ y: p.y + 2, fn: function () {
    if (p.sailing) {
      drawSailboat(ctx, v.x(p.x), v.y(p.y), p.dir, state.t, p.moving);
      drawHero(ctx, v.x(p.x) - p.dir * 16, v.y(p.y) - 18, p.dir, false, state.t, p.swing, true);
    } else if (p.riding) {
      drawHorse(ctx, v.x(p.x), v.y(p.y), p.dir, p.moving, state.t, false);
      drawHero(ctx, v.x(p.x) - p.dir * 4, v.y(p.y) - 76, p.dir, false, state.t, p.swing, true);
    } else {
      drawHero(ctx, v.x(p.x), v.y(p.y), p.dir, p.moving, state.t, p.swing, false);
    }
    namePlate(ctx, 'Wren (you)', v.x(p.x), v.y(p.y) - (p.sailing ? 238 : p.riding ? 238 : 168), '#ffffff');
  } });
  drawables.sort(function (a, b) { return a.y - b.y; });
  drawables.forEach(function (d) { d.fn(); });
  // Guidance overlay: gold route + horizon names above the scenery.
  routeInfo = drawRoute(ctx, state, v);
  drawFishingCast(ctx, state, v);
  drawHorizonLabels(ctx);
  // Particles, weather, day-night wash, festival fireworks.
  state.particles.forEach(function (pt) {
    ctx.globalAlpha = Math.max(0, pt.life);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(v.x(pt.x), v.y(pt.y), pt.size, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
  });
  var pal = skyPalette(state.clock);
  if (pal.ground !== 'rgba(255,255,255,0)') { ctx.fillStyle = pal.ground; ctx.fillRect(0, HORIZON_Y, VIEW_W, VIEW_H - HORIZON_Y); }
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(190,220,255,0.55)'; ctx.lineWidth = 2;
    for (var r = 0; r < 90; r++) {
      var rx = (r * 149 + state.t * 420) % VIEW_W, ry = (r * 97 + state.t * 640) % VIEW_H;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 17); ctx.stroke();
    }
  } else if (state.weather === 'petals') {
    ctx.fillStyle = 'rgba(255,183,213,0.85)';
    for (var pe = 0; pe < 46; pe++) {
      var px3 = (pe * 211 + state.t * 52) % VIEW_W;
      var py3 = (pe * 83 + state.t * 34 + Math.sin(state.t * 2 + pe) * 22) % VIEW_H;
      ctx.beginPath(); ctx.ellipse(px3, py3, 6, 3.6, pe, 0, 7); ctx.fill();
    }
  }
  drawForeground(ctx, cam);
  if (state.festival) drawFireworks(ctx, state);
  var vig = ctx.createRadialGradient(640, 420, 420, 640, 420, 860);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(30,20,40,0.30)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (opts.mapOpen) { drawWorldMap(ctx, state); return; }
  drawPlates(ctx);
  drawQuestPanel(ctx, state, routeInfo);
  drawMinimap(ctx, state, routeInfo ? routeInfo.pts : null);
  drawClockPill(ctx, state);
  drawStatusBar(ctx, state);
  drawBannerAndDialogue(ctx, state);
}
// Big soft grass and flower silhouettes along the bottom edge, so the
// foreground has depth instead of flat green.
function drawForeground(ctx, cam) {
  for (var i = 0; i < 26; i++) {
    var fx = i * 52 + ((Math.floor(cam.x / 52) + i * 7) % 23);
    if (fx > 380 && fx < 910) continue; // keep the hotbar clear
    var n = Math.sin((i + Math.floor(cam.x / 52)) * 91.7) * 43758.5453;
    var r = n - Math.floor(n);
    var h = 36 + r * 42;
    ctx.strokeStyle = 'rgba(26,84,40,0.44)'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    for (var b = -2; b <= 2; b++) {
      ctx.beginPath(); ctx.moveTo(fx + b * 7, VIEW_H + 4);
      ctx.quadraticCurveTo(fx + b * 11, VIEW_H - h * 0.6, fx + b * 16 + (r - 0.5) * 22, VIEW_H - h);
      ctx.stroke();
    }
    if (r > 0.45) {
      var cols = ['#ff8fab', '#ffd94d', '#ffffff', '#c39bff'];
      ctx.fillStyle = cols[i % 4];
      ctx.beginPath(); ctx.arc(fx + 14, VIEW_H - h + 8, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.arc(fx + 14, VIEW_H - h + 8, 2.8, 0, 7); ctx.fill();
    }
  }
}
function drawFireworks(ctx, state) {
  var spots = [[170, 120], [380, 84], [560, 150], [730, 92], [905, 140], [1085, 96], [300, 176], [985, 196]];
  for (var f = 0; f < spots.length; f++) {
    var cycle = (state.t * 0.5 + f * 0.23) % 1;
    var cx = spots[f][0], cy = spots[f][1];
    var cols = ['#ffd94d', '#ff7a9e', '#7ed9ff', '#b8ff9e', '#ffb37a', '#c39bff', '#ff8fab', '#ffe98a'];
    ctx.globalAlpha = Math.min(1, (1 - cycle) * 1.7);
    // Rising trail under each burst.
    ctx.strokeStyle = 'rgba(255,233,168,0.8)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(cx, cy + 130); ctx.lineTo(cx, cy + 26 + cycle * 60); ctx.stroke();
    for (var ring = 0; ring < 2; ring++) {
      ctx.strokeStyle = cols[(f + ring * 3) % cols.length];
      ctx.lineWidth = ring ? 3.4 : 4.6;
      var sparks = ring ? 16 : 24;
      for (var s = 0; s < sparks; s++) {
        var a = s / sparks * Math.PI * 2 + ring * 0.2;
        var r0 = (ring ? 16 : 26) + cycle * (ring ? 96 : 152);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0 * 0.68, cy + Math.sin(a) * r0 * 0.68 + cycle * 26);
        ctx.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 + cycle * 32);
        ctx.stroke();
        ctx.fillStyle = cols[(f + ring * 3) % cols.length];
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 + cycle * 32, ring ? 2.6 : 3.6, 0, 7);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
}
