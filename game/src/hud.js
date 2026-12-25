// Sunfall Vale — HUD: quest panel with world counts, minimap with gold route, hearts,
// hotbar, dialogue, banner, and the full parchment world map (M key).
'use strict';
function panel(ctx, x, y, w, h, alpha) {
  ctx.fillStyle = 'rgba(22,34,30,' + (alpha || 0.78) + ')';
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.65)'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
}
function drawQuestPanel(ctx, state, routeInfo) {
  panel(ctx, 18, 16, 372, 118);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 14.5px sans-serif';
  ctx.fillText('SUNFALL VALE · 6 districts · 8 landmarks', 36, 42);
  var q = questStep(state);
  if (!q) {
    ctx.fillStyle = '#fff'; ctx.font = 'bold 21px sans-serif';
    ctx.fillText('Festival complete — free roam!', 36, 74);
    ctx.font = '16px sans-serif'; ctx.fillStyle = '#cfe8d8';
    ctx.fillText('Sail Crystal Lake · fish (R) · map (M)', 36, 100);
    return;
  }
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Quest ' + (state.questIndex + 1) + '/6: ' + q.title, 36, 72);
  ctx.font = '16.5px sans-serif'; ctx.fillStyle = '#e6f2e4';
  wrapText(ctx, q.text, 36, 96, 338, 20);
  var prog = questProgress(state);
  if (prog) {
    ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(prog, 372, 72); ctx.textAlign = 'left';
  }
  if (routeInfo) {
    var p = state.player;
    var d = Math.round(Math.hypot(routeInfo.target.x - p.x, routeInfo.target.y - p.y) / 10);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText('Follow the gold route: ' + routeInfo.target.label + ' · ' + d + 'm', 36, 126);
  }
}
function wrapText(ctx, text, x, y, maxW, lh) {
  var words = text.split(' '), line = '', yy = y;
  words.forEach(function (w) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = ''; }
    line += w + ' ';
  });
  if (line) ctx.fillText(line, x, yy);
  return yy;
}
function drawMinimap(ctx, state, routePts) {
  var mx = VIEW_W - 272, my = 16, mw = 254, mh = 158;
  panel(ctx, mx - 6, my - 6, mw + 12, mh + 30, 0.82);
  ctx.save();
  roundRect(ctx, mx, my, mw, mh, 10); ctx.clip();
  ctx.fillStyle = '#79b657'; ctx.fillRect(mx, my, mw, mh);
  BIOMES.forEach(function (b) {
    ctx.fillStyle = b.c1;
    ctx.fillRect(mx + b.x / WORLD_W * mw, my + b.y / WORLD_H * mh, b.w / WORLD_W * mw, b.h / WORLD_H * mh);
  });
  var lake = landmarkById('lake');
  ctx.fillStyle = '#3fb6e8';
  ctx.beginPath(); ctx.ellipse(mx + lake.x / WORLD_W * mw, my + lake.y / WORLD_H * mh, 18, 11, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#e3c58c'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ROAD_EDGES.forEach(function (e) {
    var a = ROAD_NODES[e[0]], b = ROAD_NODES[e[1]];
    ctx.beginPath();
    ctx.moveTo(mx + a.x / WORLD_W * mw, my + a.y / WORLD_H * mh);
    ctx.lineTo(mx + b.x / WORLD_W * mw, my + b.y / WORLD_H * mh); ctx.stroke();
  });
  if (routePts && routePts.length > 1) {
    [['rgba(96,54,0,0.95)', 7], ['#ffc21f', 4.4]].forEach(function (pass) {
      ctx.strokeStyle = pass[0]; ctx.lineWidth = pass[1]; ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -state.t * 26;
      ctx.beginPath();
      routePts.forEach(function (pt, i) {
        var px = mx + pt.x / WORLD_W * mw, py = my + pt.y / WORLD_H * mh;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
    });
    ctx.setLineDash([]);
  }
  LANDMARKS.forEach(function (l) {
    var px = mx + l.x / WORLD_W * mw, py = my + l.y / WORLD_H * mh;
    ctx.fillStyle = state.visited[l.id] ? '#fff' : 'rgba(255,255,255,0.45)';
    ctx.strokeStyle = '#5a3a00'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(px, py, 4.4, 0, 7); ctx.fill(); ctx.stroke();
  });
  // Sailboat marker on Crystal Lake.
  var bx = mx + state.boat.x / WORLD_W * mw, by = my + state.boat.y / WORLD_H * mh;
  ctx.fillStyle = '#fffaf0'; ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(bx, by - 8); ctx.lineTo(bx + 6, by + 4); ctx.lineTo(bx - 6, by + 4); ctx.closePath(); ctx.fill(); ctx.stroke();
  var target = questTarget(state);
  if (target) {
    var tx = mx + target.x / WORLD_W * mw, ty = my + target.y / WORLD_H * mh;
    ctx.fillStyle = '#ffd94d'; ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(tx, ty, 9 + Math.sin(state.t * 4) * 1.6, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5a3a00'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('!', tx, ty + 4);
  }
  var p = state.player, px2 = mx + p.x / WORLD_W * mw, py2 = my + p.y / WORLD_H * mh;
  ctx.fillStyle = '#ff4d6d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(px2, py2, 6, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('MAP — Sunfall Vale  (M)', mx + 2, my + mh + 20);
  ctx.textAlign = 'right'; ctx.fillStyle = '#cfe8d8';
  ctx.fillText(state.discovered + '/8 places', mx + mw - 2, my + mh + 20);
  ctx.textAlign = 'left';
}
function drawStatusBar(ctx, state) {
  var p = state.player;
  panel(ctx, 18, VIEW_H - 96, 300, 80);
  for (var i = 0; i < 6; i++) {
    drawHeart(ctx, 46 + i * 34, VIEW_H - 72, 13, i < p.hp ? '#ff4d6d' : 'rgba(255,255,255,0.25)');
  }
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; roundRect(ctx, 34, VIEW_H - 50, 180, 13, 6); ctx.fill();
  ctx.fillStyle = '#7ed957'; roundRect(ctx, 34, VIEW_H - 50, 180 * p.stamina / 100, 13, 6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(p.sailing ? 'Sailing' : p.riding ? 'Riding' : 'Stamina', 230, VIEW_H - 39);
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(46, VIEW_H - 28, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3a00'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('c', 46, VIEW_H - 24);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(state.coins + ' coins', 62, VIEW_H - 22);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Sun shards ' + state.shards + '/24', 176, VIEW_H - 22);
  // Hotbar: staff, letter, herbs, shard, map.
  var items = [
    { label: 'Staff', key: 'Space', draw: 'staff' },
    { label: 'Letter', key: 'Quest', draw: 'letter' },
    { label: 'Herbs ' + state.herbs, key: 'Gather', draw: 'herb' },
    { label: 'Shards', key: state.shards + '/24', draw: 'shard' },
    { label: 'Sailboat', key: 'F at lake', draw: 'boat' },
    { label: 'Fish ' + state.fish, key: 'R at lake', draw: 'fish' }
  ];
  items.forEach(function (it, idx) {
    var hx = VIEW_W / 2 - 229 + idx * 78, hy = VIEW_H - 92;
    panel(ctx, hx, hy, 68, 76, 0.72);
    drawHotbarIcon(ctx, it.draw, hx + 34, hy + 30);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(it.label, hx + 34, hy + 58);
    ctx.fillStyle = '#cfe8d8'; ctx.font = '11px sans-serif';
    ctx.fillText(it.key, hx + 34, hy + 71);
  });
  ctx.textAlign = 'left';
}
function drawHeart(ctx, x, y, s, color) {
  ctx.fillStyle = color; ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.3, y - s * 0.1, x - s * 0.7, y - s * 1.1, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.7, y - s * 1.1, x + s * 1.3, y - s * 0.1, x, y + s * 0.9);
  ctx.fill();
}
function drawHotbarIcon(ctx, kind, x, y) {
  if (kind === 'staff') {
    ctx.strokeStyle = '#c98d4b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 10, y + 15); ctx.lineTo(x + 2, y - 13);
    ctx.quadraticCurveTo(x + 4, y - 19, x + 12, y - 18); ctx.stroke();
    var hg = ctx.createRadialGradient(x + 12, y - 6, 1, x + 12, y - 6, 15);
    hg.addColorStop(0, 'rgba(255,236,170,0.95)'); hg.addColorStop(1, 'rgba(255,180,70,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x + 12, y - 6, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath(); ctx.ellipse(x + 12, y - 6, 7.5, 9, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#c93b4a'; roundRect(ctx, x + 8, y - 17, 8, 4, 1.5); ctx.fill();
    roundRect(ctx, x + 8, y + 2, 8, 4, 1.5); ctx.fill();
  } else if (kind === 'letter') {
    ctx.fillStyle = '#fff7e0'; roundRect(ctx, x - 15, y - 10, 30, 20, 3); ctx.fill();
    ctx.strokeStyle = '#c93b4a'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x - 15, y - 10); ctx.lineTo(x, y + 2); ctx.lineTo(x + 15, y - 10); ctx.stroke();
  } else if (kind === 'herb') {
    ctx.strokeStyle = '#58c94e'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.lineTo(x, y - 8); ctx.stroke();
    ctx.fillStyle = '#b8f0ff';
    [[-8, -8], [8, -12], [0, -18]].forEach(function (o) { ctx.beginPath(); ctx.arc(x + o[0], y + o[1], 6, 0, 7); ctx.fill(); });
  } else if (kind === 'shard') {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.moveTo(x, y - 17); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 17); ctx.lineTo(x - 9, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath(); ctx.moveTo(x, y - 17); ctx.lineTo(x + 9, y); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
  } else if (kind === 'boat') {
    ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x, y - 18); ctx.stroke();
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath(); ctx.moveTo(x + 2, y - 17); ctx.quadraticCurveTo(x + 17, y - 6, x + 14, y + 5); ctx.lineTo(x + 2, y + 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#17a398';
    ctx.beginPath(); ctx.moveTo(x - 2, y - 15); ctx.quadraticCurveTo(x - 14, y - 5, x - 13, y + 5); ctx.lineTo(x - 2, y + 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a9713f';
    ctx.beginPath(); ctx.moveTo(x - 19, y + 8); ctx.lineTo(x + 19, y + 8); ctx.quadraticCurveTo(x + 12, y + 17, x, y + 17); ctx.quadraticCurveTo(x - 12, y + 17, x - 19, y + 8); ctx.fill();
    ctx.fillStyle = '#c93b4a'; ctx.fillRect(x - 19, y + 8, 38, 3.4);
  } else if (kind === 'fish') {
    ctx.fillStyle = '#3fb6e8';
    ctx.beginPath(); ctx.ellipse(x - 2, y, 16, 9, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 12, y); ctx.lineTo(x + 22, y - 10); ctx.lineTo(x + 22, y + 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 10, y - 2, 3, 0, 7); ctx.fill();
    ctx.fillStyle = '#17301f'; ctx.beginPath(); ctx.arc(x - 10, y - 2, 1.6, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x - 4, y, 7, -1, 1); ctx.stroke();
  } else {
    ctx.fillStyle = '#f2e2b8'; roundRect(ctx, x - 16, y - 12, 32, 24, 3); ctx.fill();
    ctx.strokeStyle = '#c93b4a'; ctx.lineWidth = 2.4; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(x - 11, y + 7); ctx.quadraticCurveTo(x - 2, y - 8, x + 9, y - 5); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#c93b4a'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('X', x + 10, y - 2);
  }
}
function drawClockPill(ctx, state) {
  panel(ctx, VIEW_W / 2 - 128, 16, 256, 46, 0.72);
  var d = daylight(state.clock);
  ctx.fillStyle = d > 0.15 ? '#ffd94d' : '#dfe6ff';
  ctx.beginPath(); ctx.arc(VIEW_W / 2 - 96, 39, 13, 0, 7); ctx.fill();
  if (d <= 0.15) { ctx.fillStyle = 'rgba(22,34,30,0.9)'; ctx.beginPath(); ctx.arc(VIEW_W / 2 - 90, 35, 11, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#fff'; ctx.font = 'bold 19px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(clockLabel(state.clock), VIEW_W / 2 - 74, 46);
  ctx.font = '15px sans-serif'; ctx.fillStyle = '#cfe8d8';
  var wLabel = state.weather === 'rain' ? 'soft rain' : state.weather === 'petals' ? 'petal breeze' : 'clear skies';
  ctx.fillText(wLabel, VIEW_W / 2 - 8, 46);
}
function drawBannerAndDialogue(ctx, state) {
  if (state.banner && state.bannerT > 0) {
    ctx.font = 'bold 25px sans-serif'; ctx.textAlign = 'center';
    var w = ctx.measureText(state.banner).width + 52;
    panel(ctx, VIEW_W / 2 - w / 2, 76, w, 50, 0.85);
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(state.banner, VIEW_W / 2, 109);
  }
  if (state.dialogue) {
    panel(ctx, VIEW_W / 2 - 330, VIEW_H - 196, 660, 88, 0.9);
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffd94d'; ctx.font = 'bold 18px sans-serif';
    ctx.fillText(state.dialogue.name, VIEW_W / 2 - 302, VIEW_H - 164);
    ctx.fillStyle = '#fff'; ctx.font = '18px sans-serif';
    wrapText(ctx, state.dialogue.lines.join(' '), VIEW_W / 2 - 302, VIEW_H - 136, 604, 23);
  }
  var near = nearestInteractable(state);
  if (near && !state.dialogue) {
    ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
    var tw = ctx.measureText(near.label).width + 44;
    panel(ctx, VIEW_W / 2 - tw / 2, VIEW_H - 168, tw, 42, 0.85);
    ctx.fillStyle = '#fff'; ctx.fillText(near.label, VIEW_W / 2, VIEW_H - 141);
  }
  ctx.textAlign = 'left';
}
