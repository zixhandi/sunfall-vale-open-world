// Sunfall Vale — rendering: horizon with landmark silhouettes, tilted
// golden-hour ground, big readable hero, minimap, quest HUD, world map.
'use strict';
var VIEW_W = 1280, VIEW_H = 800, HORIZON_Y = 196, TILT = 0.86;
function viewTransform(cam) {
  return {
    x: function (wx) { return VIEW_W / 2 + (wx - cam.x); },
    y: function (wy) { return 478 + (wy - cam.y) * TILT; }
  };
}
function skyPalette(clock) {
  var d = daylight(clock), golden = Math.max(0, 1 - Math.abs(clock - 17.8) / 2.2);
  if (d < 0.12) return { top: '#141c3d', mid: '#2a3560', low: '#4a4a7d', sun: '#f4f1de', ground: 'rgba(18,22,52,0.42)' };
  if (golden > 0.45) return { top: '#3d6fb8', mid: '#e88ca0', low: '#ffc46b', sun: '#fff3b0', ground: 'rgba(255,150,60,0.10)' };
  return { top: '#4aa3e8', mid: '#8fd0f5', low: '#dff3ff', sun: '#fff7ae', ground: 'rgba(255,255,255,0)' };
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawHorizon(ctx, state, cam) {
  var pal = skyPalette(state.clock);
  var sky = ctx.createLinearGradient(0, 0, 0, HORIZON_Y + 30);
  sky.addColorStop(0, pal.top); sky.addColorStop(0.62, pal.mid); sky.addColorStop(1, pal.low);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_W, HORIZON_Y + 30);
  // Sun or moon riding the clock.
  var sunA = (state.clock - 6) / 12 * Math.PI;
  var sunX = 140 + (state.clock / 24) * 1000, sunY = HORIZON_Y - Math.max(0, Math.sin(sunA)) * 128 - 14;
  var glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  glow.addColorStop(0, pal.sun); glow.addColorStop(0.25, 'rgba(255,220,130,0.55)'); glow.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(sunX, sunY, 130, 0, 7); ctx.fill();
  ctx.fillStyle = pal.sun; ctx.beginPath(); ctx.arc(sunX, sunY, 27, 0, 7); ctx.fill();
  if (daylight(state.clock) < 0.15) { // stars
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (var i = 0; i < 70; i++) ctx.fillRect((i * 173) % VIEW_W, (i * 61) % 150, 2, 2);
  }
  // Clouds drifting with parallax.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (var c = 0; c < 7; c++) {
    var cx = ((c * 330 + state.t * 7 - cam.x * 0.06) % 1500 + 1500) % 1500 - 110;
    var cy = 34 + (c % 3) * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 17, 0, 0, 7); ctx.ellipse(cx + 42, cy + 5, 44, 13, 0, 0, 7);
    ctx.ellipse(cx - 44, cy + 6, 40, 12, 0, 0, 7); ctx.fill();
  }
  // Three mountain layers: the horizon that pulls you forward.
  mountainLayer(ctx, cam.x * 0.03, HORIZON_Y, 128, 'rgba(120,130,190,0.42)', 3);
  mountainLayer(ctx, cam.x * 0.055, HORIZON_Y + 2, 96, 'rgba(96,110,168,0.58)', 7);
  mountainLayer(ctx, cam.x * 0.105, HORIZON_Y + 5, 62, 'rgba(64,92,116,0.85)', 11);
  // Warm haze where sky meets ground: depth cue for the horizon.
  var haze = ctx.createLinearGradient(0, HORIZON_Y - 46, 0, HORIZON_Y + 34);
  haze.addColorStop(0, 'rgba(255,220,170,0)'); haze.addColorStop(0.72, 'rgba(255,220,170,0.30)');
  haze.addColorStop(1, 'rgba(255,220,170,0)');
  ctx.fillStyle = haze; ctx.fillRect(0, HORIZON_Y - 46, VIEW_W, 80);
  // Distant landmark silhouettes on the horizon. Ember Castle and
  // Dragonspire always anchor the skyline; labels go to the nearest
  // few that fit without overlapping each other or the minimap.
  var horizonCands = [];
  LANDMARKS.forEach(function (l) {
    var dx = l.x - cam.x, dy = l.y - cam.y, d = Math.hypot(dx, dy);
    var anchor = l.kind === 'castle' || l.kind === 'spire';
    if (d < 620 || (dy > 140 && !anchor)) return;
    if (l.kind === 'spire' && Math.abs(dx) < 520) return;
    var sx = VIEW_W / 2 + dx * 0.16;
    if (sx < 24 || sx > VIEW_W - 24) return;
    horizonCands.push({ l: l, sx: sx, d: d, h: Math.max(34, Math.min(104, 34000 / d)) });
  });
  horizonCands.forEach(function (c) { drawSilhouette(ctx, state, c.l, c.sx, c.h); });
  ctx.font = 'bold 13px sans-serif';
  var placedLabels = [{ x: VIEW_W - 278, w: 278 }]; // keep clear of minimap
  horizonCands.sort(function (a, b) { return a.d - b.d; });
  HORIZON_LABELS = [];
  horizonCands.forEach(function (c) {
    if (HORIZON_LABELS.length >= 3) return;
    var tw = ctx.measureText(c.l.name).width + 14;
    var lx = Math.max(tw / 2 + 6, Math.min(VIEW_W - tw / 2 - 6, c.sx));
    var clash = placedLabels.some(function (p) { return Math.abs(lx - p.x) < (tw + p.w) / 2 + 8; });
    if (clash) return;
    placedLabels.push({ x: lx, w: tw });
    HORIZON_LABELS.push({ name: c.l.name, x: lx, w: tw });
  });
}
var HORIZON_LABELS = [];
// Drawn after the world so trees and towers never swallow the names.
function drawHorizonLabels(ctx) {
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  HORIZON_LABELS.forEach(function (lb) {
    ctx.fillStyle = 'rgba(20,26,48,0.66)';
    roundRect(ctx, lb.x - lb.w / 2, HORIZON_Y - 27, lb.w, 20, 10); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(lb.name, lb.x, HORIZON_Y - 13);
  });
}
function drawSilhouette(ctx, state, l, sx, h) {
  ctx.fillStyle = 'rgba(48,60,98,0.94)';
  ctx.strokeStyle = 'rgba(48,60,98,0.94)';
  if (l.kind === 'castle') {
    ctx.fillRect(sx - h * 0.34, HORIZON_Y - h * 0.62, h * 0.68, h * 0.62);
    [-0.34, 0.16].forEach(function (o) {
      ctx.fillRect(sx + h * o, HORIZON_Y - h, h * 0.18, h);
      ctx.beginPath(); ctx.moveTo(sx + h * (o - 0.04), HORIZON_Y - h);
      ctx.lineTo(sx + h * (o + 0.09), HORIZON_Y - h * 1.24);
      ctx.lineTo(sx + h * (o + 0.22), HORIZON_Y - h); ctx.fill();
    });
    ctx.beginPath(); ctx.moveTo(sx, HORIZON_Y - h * 0.62); ctx.lineTo(sx, HORIZON_Y - h * 0.92);
    ctx.lineTo(sx + h * 0.24, HORIZON_Y - h * 0.84); ctx.lineTo(sx, HORIZON_Y - h * 0.76); ctx.fill();
  } else if (l.kind === 'spire') {
    ctx.beginPath(); ctx.moveTo(sx - h * 0.72, HORIZON_Y); ctx.lineTo(sx - h * 0.08, HORIZON_Y - h);
    ctx.lineTo(sx + h * 0.14, HORIZON_Y - h * 1.12); ctx.lineTo(sx + h * 0.72, HORIZON_Y); ctx.fill();
    ctx.fillStyle = 'rgba(240,246,255,0.9)';
    ctx.beginPath(); ctx.moveTo(sx - h * 0.02, HORIZON_Y - h * 0.94); ctx.lineTo(sx + h * 0.14, HORIZON_Y - h * 1.12);
    ctx.lineTo(sx + h * 0.26, HORIZON_Y - h * 0.88); ctx.lineTo(sx + h * 0.1, HORIZON_Y - h * 0.82); ctx.fill();
    var da = state.t * 0.45, drx = sx + Math.cos(da) * h * 0.62, dry = HORIZON_Y - h * 1.18 + Math.sin(da) * 7;
    ctx.fillStyle = 'rgba(48,60,98,0.94)';
    ctx.beginPath(); ctx.ellipse(drx, dry, 13, 5.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(drx - 3, dry - 3); ctx.lineTo(drx - 15, dry - 15 - Math.sin(state.t * 9) * 4);
    ctx.lineTo(drx + 5, dry - 8); ctx.fill();
  } else if (l.kind === 'lighthouse' || l.kind === 'windmill') {
    ctx.beginPath(); ctx.moveTo(sx - h * 0.2, HORIZON_Y); ctx.lineTo(sx - h * 0.11, HORIZON_Y - h);
    ctx.lineTo(sx + h * 0.11, HORIZON_Y - h); ctx.lineTo(sx + h * 0.2, HORIZON_Y); ctx.fill();
    ctx.beginPath(); ctx.moveTo(sx - h * 0.2, HORIZON_Y - h); ctx.lineTo(sx, HORIZON_Y - h * 1.26);
    ctx.lineTo(sx + h * 0.2, HORIZON_Y - h); ctx.fill();
    if (l.kind === 'windmill') {
      ctx.lineWidth = 4;
      for (var b = 0; b < 4; b++) {
        var a = state.t * 0.7 + b * Math.PI / 2 + 0.4;
        ctx.beginPath(); ctx.moveTo(sx, HORIZON_Y - h * 0.94);
        ctx.lineTo(sx + Math.cos(a) * h * 0.55, HORIZON_Y - h * 0.94 + Math.sin(a) * h * 0.55); ctx.stroke();
      }
    }
  } else if (l.kind === 'grove') {
    ctx.fillRect(sx - 4, HORIZON_Y - h * 0.42, 8, h * 0.42);
    ctx.beginPath(); ctx.ellipse(sx, HORIZON_Y - h * 0.42, h * 0.42, h * 0.3, 0, Math.PI, 0); ctx.fill();
  } else if (l.kind === 'ruins') {
    [-0.3, -0.1, 0.1, 0.3].forEach(function (o, i) {
      var ch = h * (0.62 + (i % 2) * 0.24);
      ctx.fillRect(sx + h * o - 3.5, HORIZON_Y - ch, 7, ch);
    });
    ctx.fillRect(sx - h * 0.42, HORIZON_Y - h * 0.94, h * 0.84, 7);
  } else {
    ctx.beginPath(); ctx.moveTo(sx - h * 0.3, HORIZON_Y); ctx.lineTo(sx, HORIZON_Y - h);
    ctx.lineTo(sx + h * 0.3, HORIZON_Y); ctx.fill();
    ctx.beginPath(); ctx.moveTo(sx + h * 0.18, HORIZON_Y); ctx.lineTo(sx + h * 0.42, HORIZON_Y - h * 0.55);
    ctx.lineTo(sx + h * 0.62, HORIZON_Y); ctx.fill();
  }
}
function mountainLayer(ctx, offset, baseY, amp, color, seed) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-20, baseY + 6);
  for (var x = -20; x <= VIEW_W + 20; x += 46) {
    var wx = x + offset;
    var h = amp * (0.45 + 0.55 * Math.abs(Math.sin(wx * 0.006 + seed) * Math.cos(wx * 0.0021 + seed * 2)));
    ctx.lineTo(x, baseY - h);
  }
  ctx.lineTo(VIEW_W + 20, baseY + 6); ctx.closePath(); ctx.fill();
}
function drawGround(ctx, state, cam, v) {
  var base = ctx.createLinearGradient(0, HORIZON_Y, 0, VIEW_H);
  base.addColorStop(0, '#8fd35f'); base.addColorStop(1, '#57a83e');
  ctx.fillStyle = base; ctx.fillRect(0, HORIZON_Y, VIEW_W, VIEW_H - HORIZON_Y);
  BIOMES.forEach(function (b) {
    var x = v.x(b.x), y = v.y(b.y), w = b.w, h = b.h * TILT;
    if (x + w < 0 || x > VIEW_W || y + h < HORIZON_Y || y > VIEW_H) return;
    var g = ctx.createRadialGradient(x + w / 2, y + h / 2, 40, x + w / 2, y + h / 2, Math.max(w, h) * 0.62);
    g.addColorStop(0, b.c1); g.addColorStop(0.78, b.c2); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w * 0.58, h * 0.58, 0, 0, 7); ctx.fill();
  });
  drawGroundTexture(ctx, state, cam, v);
  // Crystal Lake with a sparkling shore.
  var lake = landmarkById('lake'), lx = v.x(lake.x), ly = v.y(lake.y);
  ctx.fillStyle = '#e8d9a0'; ctx.beginPath(); ctx.ellipse(lx, ly, 300, 168, 0, 0, 7); ctx.fill();
  var wg = ctx.createRadialGradient(lx - 60, ly - 40, 30, lx, ly, 300);
  wg.addColorStop(0, '#9fe8ff'); wg.addColorStop(0.6, '#3fb6e8'); wg.addColorStop(1, '#1d7fc4');
  ctx.fillStyle = wg; ctx.beginPath(); ctx.ellipse(lx, ly, 282, 154, 0, 0, 7); ctx.fill();
  // Sun glints dancing on the water.
  ctx.fillStyle = 'rgba(255,246,190,0.85)';
  for (var gi = 0; gi < 26; gi++) {
    var gx2 = lx - 240 + ((gi * 97 + Math.floor(state.t * 14)) % 480);
    var gy2 = ly - 118 + ((gi * 61) % 236);
    var gdx = (gx2 - lx) / 270, gdy = (gy2 - ly) / 146;
    if (gdx * gdx + gdy * gdy < 0.92) {
      ctx.beginPath(); ctx.ellipse(gx2, gy2, 7 + (gi % 3) * 4, 2.2, 0, 0, 7); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
  for (var i = 0; i < 6; i++) {
    var rx = lx - 190 + i * 72 + Math.sin(state.t * 1.4 + i) * 8, ry = ly - 66 + (i % 3) * 58;
    ctx.beginPath(); ctx.arc(rx, ry, 20 + (i % 2) * 12, 0.25, 2.4); ctx.stroke();
  }
  // Roads: wide packed-earth ribbons joining every landmark.
  ctx.lineCap = 'round';
  ROAD_EDGES.forEach(function (e) {
    var a = ROAD_NODES[e[0]], b = ROAD_NODES[e[1]];
    ctx.strokeStyle = '#c9a468'; ctx.lineWidth = 44;
    ctx.beginPath(); ctx.moveTo(v.x(a.x), v.y(a.y)); ctx.lineTo(v.x(b.x), v.y(b.y)); ctx.stroke();
    ctx.strokeStyle = '#e3c58c'; ctx.lineWidth = 34;
    ctx.beginPath(); ctx.moveTo(v.x(a.x), v.y(a.y)); ctx.lineTo(v.x(b.x), v.y(b.y)); ctx.stroke();
  });
  ctx.setLineDash([4, 26]); ctx.strokeStyle = 'rgba(255,250,230,0.8)'; ctx.lineWidth = 5;
  ROAD_EDGES.forEach(function (e) {
    var a = ROAD_NODES[e[0]], b = ROAD_NODES[e[1]];
    ctx.beginPath(); ctx.moveTo(v.x(a.x), v.y(a.y)); ctx.lineTo(v.x(b.x), v.y(b.y)); ctx.stroke();
  });
  ctx.setLineDash([]);
}
function roadDist(wx, wy) {
  var best = 1e18;
  ROAD_EDGES.forEach(function (e) {
    var a = ROAD_NODES[e[0]], b = ROAD_NODES[e[1]];
    var abx = b.x - a.x, aby = b.y - a.y;
    var tt = Math.max(0, Math.min(1, ((wx - a.x) * abx + (wy - a.y) * aby) / (abx * abx + aby * aby)));
    var dx = wx - (a.x + abx * tt), dy = wy - (a.y + aby * tt);
    best = Math.min(best, dx * dx + dy * dy);
  });
  return Math.sqrt(best);
}
// Dense deterministic ground texture: grass tufts, flower clusters,
// dirt patches and pebbles (snow sparkle / sand ripples in biomes),
// hashed from world cells so it is stable as the camera moves.
function drawGroundTexture(ctx, state, cam, v) {
  var cell = 46;
  var x0 = Math.floor((cam.x - 700) / cell), x1 = Math.ceil((cam.x + 700) / cell);
  var y0 = Math.floor((cam.y - 360) / cell), y1 = Math.ceil((cam.y + 400) / cell);
  var flowerCols = ['#ff8fab', '#ffd94d', '#ffffff', '#c39bff', '#ff7a5c'];
  for (var cy = y0; cy <= y1; cy++) for (var cx = x0; cx <= x1; cx++) {
    var n = Math.sin(cx * 127.1 + cy * 311.7) * 43758.5453;
    var r = n - Math.floor(n);
    var n2 = Math.sin(cx * 269.5 + cy * 183.3) * 28001.8384;
    var r2 = n2 - Math.floor(n2);
    var wx = cx * cell + r * 34, wy = cy * cell + r2 * 34;
    if (wx < 20 || wy < 20 || wx > WORLD_W - 20 || wy > WORLD_H - 20) continue;
    var lakeDx = (wx - 1980) / 315, lakeDy = (wy - 1720) / 190;
    if (lakeDx * lakeDx + lakeDy * lakeDy < 1) continue;
    if (roadDist(wx, wy) < 34) continue;
    var sx = v.x(wx), sy = v.y(wy);
    if (sx < -50 || sx > VIEW_W + 50 || sy < HORIZON_Y - 6 || sy > VIEW_H + 30) continue;
    var biome = biomeAt(wx, wy).name;
    if (biome === 'Snowcap') {
      ctx.fillStyle = r < 0.5 ? 'rgba(255,255,255,0.55)' : 'rgba(150,190,235,0.34)';
      ctx.beginPath(); ctx.ellipse(sx, sy, 7 + r2 * 10, 2.6 + r * 2.2, 0, 0, 7); ctx.fill();
      if (r > 0.72) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx + 8, sy - 5, 2.2, 0, 7); ctx.fill(); }
    } else if (biome === 'Ember Dunes') {
      ctx.strokeStyle = 'rgba(190,130,50,0.5)'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(sx, sy, 13 + r2 * 12, 0.3, 2.5); ctx.stroke();
      if (r > 0.6) {
        ctx.fillStyle = 'rgba(150,110,70,0.65)';
        ctx.beginPath(); ctx.ellipse(sx + 12, sy + 4, 5, 3, 0, 0, 7); ctx.fill();
      }
    } else if (r < 0.34) { // grass tuft
      ctx.strokeStyle = biome === 'Pinewood' ? 'rgba(24,80,44,0.75)' : 'rgba(38,110,46,0.7)';
      ctx.lineWidth = 2.8; ctx.lineCap = 'round';
      for (var bI = -2; bI <= 2; bI++) {
        ctx.beginPath(); ctx.moveTo(sx + bI * 4, sy);
        ctx.quadraticCurveTo(sx + bI * 6, sy - 9, sx + bI * 8 + (r2 - 0.5) * 6, sy - 14 - Math.abs(bI) * -2 - r * 7);
        ctx.stroke();
      }
    } else if (r < 0.58) { // flower cluster
      if (r2 > 0.82) {
        ctx.fillStyle = 'rgba(255,170,200,0.28)';
        ctx.beginPath(); ctx.ellipse(sx, sy, 44, 15, 0, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(38,110,46,0.65)'; ctx.lineWidth = 2;
      for (var fI = 0; fI < 6; fI++) {
        var fx = sx + Math.sin(fI * 2.3 + r * 9) * 17, fy = sy + Math.cos(fI * 1.7 + r2 * 7) * 7;
        ctx.beginPath(); ctx.moveTo(fx, fy + 5); ctx.lineTo(fx, fy - 2); ctx.stroke();
        ctx.fillStyle = flowerCols[(fI + Math.floor(r * 9)) % flowerCols.length];
        ctx.beginPath(); ctx.arc(fx, fy - 4, 3.6, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(fx, fy - 4, 1.4, 0, 7); ctx.fill();
      }
    } else if (r < 0.78) { // dirt patch
      ctx.fillStyle = 'rgba(146,104,58,0.34)';
      ctx.beginPath(); ctx.ellipse(sx, sy, 17 + r2 * 17, 6 + r * 6, r2 * 0.7, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(120,84,44,0.3)';
      ctx.beginPath(); ctx.ellipse(sx + 8, sy + 2, 9 + r * 8, 4, 0.4, 0, 7); ctx.fill();
    } else { // pebbles
      ctx.fillStyle = 'rgba(140,150,158,0.8)';
      [[0, 0, 5.5], [11, 3, 4], [-10, 4, 3.6]].forEach(function (pb) {
        ctx.beginPath(); ctx.ellipse(sx + pb[0], sy + pb[1], pb[2], pb[2] * 0.62, 0, 0, 7); ctx.fill();
      });
      ctx.strokeStyle = 'rgba(38,110,46,0.6)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(sx - 15, sy + 3); ctx.lineTo(sx - 19, sy - 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx + 16, sy + 3); ctx.lineTo(sx + 20, sy - 8); ctx.stroke();
    }
  }
}
// The gold quest route: player -> road nodes -> target, dashed and glowing.
function drawRoute(ctx, state, v) {
  var target = questTarget(state);
  if (!target) return null;
  var pts = routePoints(state, target);
  function strokeRoute(color, width) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash([26, 16]);
    ctx.lineDashOffset = -state.t * 52;
    ctx.beginPath();
    pts.forEach(function (pt, i) { if (i === 0) ctx.moveTo(v.x(pt.x), v.y(pt.y)); else ctx.lineTo(v.x(pt.x), v.y(pt.y)); });
    ctx.stroke();
  }
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.rect(0, HORIZON_Y, VIEW_W, VIEW_H - HORIZON_Y); ctx.clip();
  strokeRoute('rgba(96,54,0,0.92)', 10.5);          // dark outline
  ctx.shadowColor = '#ffcf3d'; ctx.shadowBlur = 14;
  strokeRoute('#ffc21f', 6.4);                      // bold gold dashes
  ctx.shadowBlur = 0;
  strokeRoute('rgba(255,246,200,0.95)', 2.7);       // bright core
  ctx.restore(); ctx.setLineDash([]);
  // Pulsing gold ! over the target, on a stem so it clears name plates.
  var tx = v.x(target.x), groundY = v.y(target.y);
  var ty = groundY - 152 + Math.sin(state.t * 3) * 7;
  if (tx > -40 && tx < VIEW_W + 40 && groundY > HORIZON_Y - 30) {
    ty = Math.max(ty, 42);
    ctx.strokeStyle = 'rgba(138,90,0,0.85)'; ctx.lineWidth = 3.4; ctx.setLineDash([5, 6]);
    ctx.beginPath(); ctx.moveTo(tx, ty + 24); ctx.lineTo(tx, groundY - 8); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(255,194,31,' + (0.55 + Math.sin(state.t * 4) * 0.3) + ')'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(tx, groundY - 4, 30 + Math.sin(state.t * 4) * 5, 10, 0, 0, 7); ctx.stroke();
    ctx.save(); ctx.shadowColor = '#ffcf3d'; ctx.shadowBlur = 18;
    ctx.fillStyle = '#ffcf3d'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(tx, ty, 22, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#5a3a00'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('!', tx, ty + 11);
  }
  return { target: target, pts: pts };
}
