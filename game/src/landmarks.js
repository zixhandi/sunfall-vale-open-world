// Sunfall Vale — landmark structures and scattered decor drawing.
// Village, windmill, castle, lighthouse, spire, grove, ruins, lake shore.
'use strict';
function drawDecor(ctx, d, x, y) {
  if (d.kind === 'pine') {
    longShadow(ctx, x, y, 20 * d.s);
    ctx.fillStyle = '#6b4423'; ctx.fillRect(x - 3 * d.s, y - 16 * d.s, 6 * d.s, 16 * d.s);
    ctx.fillStyle = '#256b3f';
    for (var i = 0; i < 3; i++) {
      var w = (34 - i * 8) * d.s, top = y - (66 - i * 17) * d.s;
      ctx.beginPath(); ctx.moveTo(x - w / 2, top + 30 * d.s); ctx.lineTo(x, top); ctx.lineTo(x + w / 2, top + 30 * d.s); ctx.fill();
    }
  } else if (d.kind === 'tree') {
    longShadow(ctx, x, y, 26 * d.s);
    ctx.fillStyle = '#7a4a21'; ctx.fillRect(x - 4 * d.s, y - 26 * d.s, 8 * d.s, 26 * d.s);
    var g = ctx.createRadialGradient(x - 10 * d.s, y - 58 * d.s, 8, x, y - 46 * d.s, 42 * d.s);
    g.addColorStop(0, '#7ed957'); g.addColorStop(1, '#2e8b47');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y - 48 * d.s, 30 * d.s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 22 * d.s, y - 34 * d.s, 20 * d.s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 22 * d.s, y - 34 * d.s, 20 * d.s, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(24,84,40,0.55)'; ctx.lineWidth = 3 * d.s;
    ctx.beginPath(); ctx.arc(x, y - 48 * d.s, 30 * d.s, 0.4, 2.6); ctx.stroke();
    ctx.fillStyle = 'rgba(190,255,170,0.5)';
    [[-14, -62], [4, -70], [16, -56]].forEach(function (hl) {
      ctx.beginPath(); ctx.arc(x + hl[0] * d.s, y + hl[1] * d.s, 6.5 * d.s, 0, 7); ctx.fill();
    });
    ctx.fillStyle = '#ff5a5a';
    for (var a = 0; a < 5; a++) { ctx.beginPath(); ctx.arc(x + Math.sin(a * 2.4 + d.r * 9) * 22 * d.s, y - (36 + (a % 3) * 12) * d.s, 3.4 * d.s, 0, 7); ctx.fill(); }
  } else if (d.kind === 'cactus') {
    longShadow(ctx, x, y, 14 * d.s);
    ctx.fillStyle = '#2e9e5b';
    roundRect(ctx, x - 7 * d.s, y - 52 * d.s, 14 * d.s, 52 * d.s, 7 * d.s); ctx.fill();
    roundRect(ctx, x - 20 * d.s, y - 40 * d.s, 10 * d.s, 24 * d.s, 5 * d.s); ctx.fill();
    roundRect(ctx, x + 11 * d.s, y - 34 * d.s, 10 * d.s, 20 * d.s, 5 * d.s); ctx.fill();
    ctx.fillStyle = '#ff8fab'; ctx.beginPath(); ctx.arc(x, y - 55 * d.s, 5 * d.s, 0, 7); ctx.fill();
  } else if (d.kind === 'rock') {
    longShadow(ctx, x, y, 18 * d.s);
    ctx.fillStyle = '#9aa3ad';
    ctx.beginPath(); ctx.moveTo(x - 20 * d.s, y); ctx.lineTo(x - 8 * d.s, y - 22 * d.s);
    ctx.lineTo(x + 9 * d.s, y - 27 * d.s); ctx.lineTo(x + 21 * d.s, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c3ccd4';
    ctx.beginPath(); ctx.moveTo(x - 8 * d.s, y - 22 * d.s); ctx.lineTo(x + 9 * d.s, y - 27 * d.s); ctx.lineTo(x + 4 * d.s, y - 8 * d.s); ctx.closePath(); ctx.fill();
  } else {
    var cols = ['#ff8fab', '#ffd94d', '#ffffff', '#c39bff'];
    ctx.fillStyle = cols[Math.floor(d.r * 4) % 4];
    for (var f = 0; f < 4; f++) { ctx.beginPath(); ctx.arc(x + (f - 1.5) * 9, y - 4 - (f % 2) * 5, 3.6, 0, 7); ctx.fill(); }
  }
}
function drawHouse(ctx, x, y, s, roof) {
  longShadow(ctx, x, y, 52 * s);
  ctx.fillStyle = '#fff3da'; roundRect(ctx, x - 42 * s, y - 52 * s, 84 * s, 52 * s, 4); ctx.fill();
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(x - 52 * s, y - 48 * s); ctx.lineTo(x, y - 92 * s); ctx.lineTo(x + 52 * s, y - 48 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a4a21'; roundRect(ctx, x - 11 * s, y - 34 * s, 22 * s, 34 * s, 8 * s); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  roundRect(ctx, x - 34 * s, y - 40 * s, 15 * s, 15 * s, 3); ctx.fill();
  roundRect(ctx, x + 20 * s, y - 40 * s, 15 * s, 15 * s, 3); ctx.fill();
}
function drawMarketStall(ctx, x, y, stripe, cloth) {
  longShadow(ctx, x, y, 46);
  ctx.fillStyle = '#a9743f'; roundRect(ctx, x - 44, y - 30, 88, 30, 4); ctx.fill();
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(x - 44, y - 12, 88, 5);
  // Crates of festival fruit on the counter.
  var fruit = ['#ff5a5a', '#ffb347', '#b8e986', '#c39bff'];
  for (var i = 0; i < 8; i++) {
    ctx.fillStyle = fruit[i % 4];
    ctx.beginPath(); ctx.arc(x - 34 + i * 10, y - 36 - (i % 2) * 6, 6.4, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#c98d4b';
  roundRect(ctx, x - 58, y - 16, 24, 16, 3); ctx.fill();
  roundRect(ctx, x + 36, y - 13, 22, 13, 3); ctx.fill();
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 46, y - 28); ctx.lineTo(x - 46, y - 76); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 46, y - 28); ctx.lineTo(x + 46, y - 76); ctx.stroke();
  // Striped awning with a scalloped edge.
  for (var sI = 0; sI < 6; sI++) {
    ctx.fillStyle = sI % 2 ? cloth : stripe;
    var ax = x - 60 + sI * 20;
    ctx.beginPath();
    ctx.moveTo(ax, y - 74); ctx.lineTo(ax + 10, y - 96); ctx.lineTo(ax + 30, y - 96); ctx.lineTo(ax + 20, y - 74);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(ax + 10, y - 74, 10, 0, Math.PI); ctx.fill();
  }
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.ellipse(x, y - 62, 7, 9, 0, 0, 7); ctx.fill();
}
function drawLanternString(ctx, x1, y1, x2, y2, t) {
  var sag = 34, mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag;
  ctx.strokeStyle = 'rgba(70,48,28,0.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
  var cols = ['#ff7a3d', '#ffd94d', '#ff8fab', '#7ed9ff', '#b8ff9e'];
  for (var i = 1; i <= 7; i++) {
    var u = i / 8;
    var px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
    var py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;
    var sway = Math.sin(t * 2.2 + i * 1.3) * 2;
    var g = ctx.createRadialGradient(px + sway, py + 11, 1, px + sway, py + 11, 17);
    g.addColorStop(0, 'rgba(255,220,140,0.85)'); g.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px + sway, py + 11, 17, 0, 7); ctx.fill();
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath(); ctx.ellipse(px + sway, py + 11, 6.4, 8.2, 0, 0, 7); ctx.fill();
  }
}
function drawLandmark(ctx, state, l, x, y) {
  var t = state.t;
  if (l.kind === 'village') {
    drawHouse(ctx, x - 150, y - 30, 1.05, '#c93b4a');
    drawHouse(ctx, x + 155, y - 46, 0.95, '#e8762d');
    drawHouse(ctx, x - 40, y - 118, 0.9, '#7a5fc9');
    drawHouse(ctx, x + 95, y + 62, 0.85, '#2e8b8b');
    drawMarketStall(ctx, x + 218, y + 34, '#c93b4a', '#fff3da');
    drawMarketStall(ctx, x + 302, y - 32, '#2e8b8b', '#fff3da');
    drawMarketStall(ctx, x + 182, y + 108, '#e8762d', '#ffe9a8');
    // Fence along the village green, with a gap for the road.
    ctx.strokeStyle = '#8a6a45'; ctx.lineCap = 'round';
    [-248, -150].forEach(function (fx0) {
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + fx0, y + 82); ctx.lineTo(x + fx0 + 88, y + 82); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + fx0, y + 96); ctx.lineTo(x + fx0 + 88, y + 96); ctx.stroke();
      for (var fp = 0; fp <= 4; fp++) {
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(x + fx0 + fp * 22, y + 72); ctx.lineTo(x + fx0 + fp * 22, y + 104); ctx.stroke();
      }
    });
    // Lantern strings sagging between the rooftops.
    drawLanternString(ctx, x - 150, y - 118, x - 40, y - 196, t);
    drawLanternString(ctx, x - 40, y - 196, x + 155, y - 124, t + 2);
    drawLanternString(ctx, x - 150, y - 118, x + 95, y - 16, t + 4);
    // Lantern poles strung with glowing festival lanterns.
    for (var i = -2; i <= 2; i++) {
      var px = x + i * 95, py = y + 26 - Math.abs(i) * 8;
      ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - 74); ctx.stroke();
      var lg = ctx.createRadialGradient(px, py - 82, 2, px, py - 82, 30);
      lg.addColorStop(0, 'rgba(255,210,110,0.95)'); lg.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(px, py - 82, 30, 0, 7); ctx.fill();
      ctx.fillStyle = i % 2 ? '#ff7a3d' : '#ffd94d';
      ctx.beginPath(); ctx.ellipse(px, py - 82, 11, 14, 0, 0, 7); ctx.fill();
    }
  } else if (l.kind === 'windmill') {
    longShadow(ctx, x, y, 60);
    ctx.fillStyle = '#8a6a45';
    ctx.beginPath(); ctx.ellipse(x, y + 8, 130, 30, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#f7e8c8';
    ctx.beginPath(); ctx.moveTo(x - 42, y); ctx.lineTo(x - 26, y - 150); ctx.lineTo(x + 26, y - 150); ctx.lineTo(x + 42, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c93b4a';
    ctx.beginPath(); ctx.moveTo(x - 36, y - 146); ctx.lineTo(x, y - 196); ctx.lineTo(x + 36, y - 146); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a21'; roundRect(ctx, x - 13, y - 42, 26, 42, 10); ctx.fill();
    ctx.fillStyle = '#ffd94d'; roundRect(ctx, x - 9, y - 108, 18, 18, 3); ctx.fill();
    ctx.save(); ctx.translate(x, y - 158); ctx.rotate(t * 0.55);
    for (var b = 0; b < 4; b++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#fff7e0'; ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(16, -86); ctx.lineTo(34, -80); ctx.lineTo(10, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#5a3a1c'; ctx.beginPath(); ctx.arc(x, y - 158, 9, 0, 7); ctx.fill();
    // Golden wheat field beside the mill, on its own tilled patch.
    ctx.fillStyle = '#dcb45e';
    ctx.beginPath(); ctx.ellipse(x - 108, y + 56, 158, 46, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#cfa64e';
    ctx.beginPath(); ctx.ellipse(x - 108, y + 62, 140, 36, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(160,116,44,0.55)'; ctx.lineWidth = 3;
    for (var row = 0; row < 4; row++) {
      ctx.beginPath(); ctx.ellipse(x - 108, y + 40 + row * 15, 138 - row * 12, 12, 0, 0.25, Math.PI - 0.25); ctx.stroke();
    }
    for (var wI = 0; wI < 44; wI++) {
      var wx = x - 228 + (wI % 11) * 24 + (Math.floor(wI / 11) % 2) * 9;
      var wy = y + 42 + Math.floor(wI / 11) * 17;
      var bend = Math.sin(t * 2 + wI) * 4;
      ctx.strokeStyle = '#d9a93a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + bend, wy - 20, wx + 3 + bend, wy - 36); ctx.stroke();
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath(); ctx.ellipse(wx + 3 + bend, wy - 42, 5, 10, 0.35, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath(); ctx.ellipse(wx + 1 + bend, wy - 46, 2.6, 6, 0.35, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = '#8a6a45'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - 252, y + 92); ctx.lineTo(x + 30, y + 92); ctx.stroke();
    for (var fp2 = 0; fp2 <= 7; fp2++) {
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x - 252 + fp2 * 40, y + 82); ctx.lineTo(x - 252 + fp2 * 40, y + 108); ctx.stroke();
    }
  } else if (l.kind === 'castle') {
    longShadow(ctx, x, y, 110);
    ctx.fillStyle = '#b8bfcc'; roundRect(ctx, x - 105, y - 128, 210, 128, 6); ctx.fill();
    [-105, 63].forEach(function (ox) {
      ctx.fillStyle = '#a7b0c0'; roundRect(ctx, x + ox, y - 196, 42, 196, 6); ctx.fill();
      ctx.fillStyle = '#3d5a99';
      ctx.beginPath(); ctx.moveTo(x + ox - 8, y - 192); ctx.lineTo(x + ox + 21, y - 252); ctx.lineTo(x + ox + 50, y - 192); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd94d'; roundRect(ctx, x + ox + 13, y - 168, 16, 24, 7); ctx.fill();
    });
    ctx.fillStyle = '#98a2b4';
    for (var m = 0; m < 7; m++) ctx.fillRect(x - 102 + m * 30, y - 146, 18, 20);
    ctx.fillStyle = '#4a3525';
    ctx.beginPath(); ctx.moveTo(x - 30, y); ctx.lineTo(x - 30, y - 52); ctx.quadraticCurveTo(x, y - 86, x + 30, y - 52); ctx.lineTo(x + 30, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c93b4a';
    ctx.beginPath(); ctx.moveTo(x, y - 146); ctx.lineTo(x, y - 196); ctx.lineTo(x + 44, y - 184 + Math.sin(t * 5) * 3); ctx.lineTo(x, y - 170); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y - 146); ctx.lineTo(x, y - 198); ctx.stroke();
  } else if (l.kind === 'lighthouse') {
    longShadow(ctx, x, y, 46);
    for (var sI = 0; sI < 5; sI++) {
      ctx.fillStyle = sI % 2 ? '#ffffff' : '#e84a5f';
      var wBot = 46 - sI * 4, wTop = 42 - sI * 4, yBot = y - sI * 44;
      ctx.beginPath(); ctx.moveTo(x - wBot / 2, yBot); ctx.lineTo(x - wTop / 2, yBot - 44);
      ctx.lineTo(x + wTop / 2, yBot - 44); ctx.lineTo(x + wBot / 2, yBot); ctx.closePath(); ctx.fill();
    }
    var beamA = t * 0.5;
    ctx.fillStyle = 'rgba(255,240,170,0.30)';
    ctx.beginPath(); ctx.moveTo(x, y - 238);
    ctx.lineTo(x + Math.cos(beamA) * 330, y - 238 + Math.sin(beamA) * 60 - 42);
    ctx.lineTo(x + Math.cos(beamA) * 330, y - 238 + Math.sin(beamA) * 60 + 42);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#33415e'; roundRect(ctx, x - 20, y - 262, 40, 30, 4); ctx.fill();
    ctx.fillStyle = '#ffe98a'; ctx.beginPath(); ctx.arc(x, y - 247, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#e84a5f';
    ctx.beginPath(); ctx.moveTo(x - 26, y - 260); ctx.lineTo(x, y - 292); ctx.lineTo(x + 26, y - 260); ctx.closePath(); ctx.fill();
  } else if (l.kind === 'spire') {
    longShadow(ctx, x, y, 120);
    ctx.fillStyle = '#7d6a8a';
    ctx.beginPath(); ctx.moveTo(x - 150, y); ctx.lineTo(x - 30, y - 260); ctx.lineTo(x + 34, y - 300); ctx.lineTo(x + 150, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9785a8';
    ctx.beginPath(); ctx.moveTo(x - 30, y - 260); ctx.lineTo(x + 34, y - 300); ctx.lineTo(x + 60, y); ctx.lineTo(x - 6, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(x - 6, y - 282); ctx.lineTo(x + 34, y - 300); ctx.lineTo(x + 52, y - 258); ctx.lineTo(x + 20, y - 244); ctx.lineTo(x + 2, y - 258); ctx.closePath(); ctx.fill();
    // A small friendly dragon circling the peak.
    var da = t * 0.45, dx2 = x + Math.cos(da) * 120, dy2 = y - 300 + Math.sin(da) * 26;
    ctx.save(); ctx.translate(dx2, dy2); ctx.scale(Math.cos(da) > 0 ? -1 : 1, 1);
    ctx.fillStyle = '#58b368';
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 11, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(28, -6, 11, 8, 0, 0, 7); ctx.fill();
    var flap = Math.sin(t * 9) * 12;
    ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-26, -30 - flap); ctx.lineTo(8, -16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-52, 8); ctx.lineTo(-24, 8); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (l.kind === 'grove') {
    for (var gI = 0; gI < 7; gI++) {
      var gx = x + Math.cos(gI * 0.9) * (60 + (gI % 3) * 46), gy = y + Math.sin(gI * 0.9) * 44 + (gI % 2) * 26;
      var gs = 0.8 + (gI % 3) * 0.45;
      longShadow(ctx, gx, gy, 22 * gs);
      ctx.fillStyle = '#fff3da'; roundRect(ctx, gx - 8 * gs, gy - 34 * gs, 16 * gs, 34 * gs, 6 * gs); ctx.fill();
      ctx.fillStyle = gI % 2 ? '#c95fd6' : '#e84a5f';
      ctx.beginPath(); ctx.ellipse(gx, gy - 36 * gs, 30 * gs, 17 * gs, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#fff';
      [[-14, -44], [4, -52], [16, -42]].forEach(function (dot) {
        ctx.beginPath(); ctx.arc(gx + dot[0] * gs, gy + dot[1] * gs, 4 * gs, 0, 7); ctx.fill();
      });
    }
  } else if (l.kind === 'ruins') {
    longShadow(ctx, x, y, 90);
    ctx.fillStyle = '#cfc4ae';
    [-110, -38, 38, 110].forEach(function (ox, idx) {
      var hgt = [120, 86, 132, 64][idx];
      roundRect(ctx, x + ox - 15, y - hgt, 30, hgt, 4); ctx.fill();
      ctx.fillRect(x + ox - 21, y - hgt - 12, 42, 13);
    });
    ctx.fillRect(x - 138, y - 152, 276, 16);
    ctx.fillStyle = '#b8ab90'; roundRect(ctx, x - 60, y - 26, 120, 26, 4); ctx.fill();
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(x, y - 92, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a6a2b'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('S', x, y - 86);
  } else if (l.kind === 'lake') {
    // Crystal shards rising from the water.
    [[-120, -40, 64], [90, -70, 84], [170, 30, 52], [-190, 40, 44]].forEach(function (c) {
      ctx.fillStyle = 'rgba(150,230,255,0.92)';
      ctx.beginPath(); ctx.moveTo(x + c[0] - 17, y + c[1]); ctx.lineTo(x + c[0], y + c[1] - c[2]);
      ctx.lineTo(x + c[0] + 17, y + c[1]); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.moveTo(x + c[0], y + c[1] - c[2]); ctx.lineTo(x + c[0] + 17, y + c[1]); ctx.lineTo(x + c[0] + 3, y + c[1]); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = '#a9743f'; // little dock
    ctx.fillRect(x - 250, y + 92, 130, 16);
    for (var dI = 0; dI < 4; dI++) ctx.fillRect(x - 244 + dI * 34, y + 104, 8, 22);
  }
  if (Math.hypot(l.x - state.player.x, l.y - state.player.y) < 560 && x > -50 && x < VIEW_W + 50) {
    namePlate(ctx, l.name, x, y - (l.kind === 'castle' ? 272 : l.kind === 'lighthouse' ? 312 : l.kind === 'spire' ? 330 : l.kind === 'windmill' ? 238 : 150), '#ffe9a8');
  }
}
function drawBeacon(ctx, state, b, x, y) {
  var lit = state.beacons[b.id];
  longShadow(ctx, x, y, 30);
  ctx.fillStyle = '#8a93a3'; roundRect(ctx, x - 17, y - 84, 34, 84, 5); ctx.fill();
  ctx.fillStyle = '#6e7686'; roundRect(ctx, x - 24, y - 96, 48, 15, 4); ctx.fill();
  if (lit) {
    var fl = 1 + Math.sin(state.t * 9 + x) * 0.14;
    var g = ctx.createRadialGradient(x, y - 118, 4, x, y - 118, 74);
    g.addColorStop(0, 'rgba(255,220,140,0.95)'); g.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 118, 74, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff8a2a';
    ctx.beginPath(); ctx.moveTo(x - 15, y - 96); ctx.quadraticCurveTo(x - 12, y - 132 * fl, x, y - 152 * fl);
    ctx.quadraticCurveTo(x + 13, y - 130 * fl, x + 15, y - 96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.moveTo(x - 8, y - 96); ctx.quadraticCurveTo(x, y - 126 * fl, x + 8, y - 96); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#4a3a28'; roundRect(ctx, x - 13, y - 108, 26, 13, 4); ctx.fill();
    var bq = questStep(state);
    if ((bq && bq.kind === 'beacons') || Math.hypot(b.x - state.player.x, b.y - state.player.y) < 260) {
      namePlate(ctx, b.name, x, y - 128, '#ffffff');
    }
  }
}
