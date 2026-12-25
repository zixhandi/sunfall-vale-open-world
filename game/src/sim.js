// Sunfall Vale — simulation: movement, horse + sailboat vehicles, fishing, combat, weather,
// day-night clock, wildlife, collectibles and quest interactions.
// Pure logic (no DOM) so the maker can play the whole game headlessly.
'use strict';
var WALK_SPEED = 215, SPRINT_SPEED = 315, HORSE_SPEED = 545; // SAIL_SPEED in sailboat-fishing.js

function newGame() {
  var state = {
    t: 0, clock: 17.4, weather: 'clear', weatherT: 0,
    player: { x: 880, y: 1580, vx: 0, vy: 0, dir: 1, moving: false, hp: 6, stamina: 100, riding: false, sailing: false, swing: 0, hurt: 0 },
    boat: { x: BOAT_DOCK.x, y: BOAT_DOCK.y, dir: 1 }, fish: 0, fishing: { phase: 'idle', t: 0, bobX: 0, bobY: 0 },
    horse: { x: 985, y: 1635, dir: -1, graze: 0 },
    coins: 12, shards: 0, herbs: 0, questIndex: 0,
    beacons: {}, beaconsLit: 0, slimesBonked: 0, festival: false,
    dialogue: null, banner: null, bannerT: 0, clickTarget: null,
    visited: { village: true }, discovered: 1
  };
  state.shardList = SHARD_SPOTS.map(function (p) { return { x: p[0], y: p[1], taken: false }; });
  state.herbList = HERB_SPOTS.map(function (p) { return { x: p[0], y: p[1], taken: false }; });
  state.npcs = NPC_DEFS.map(function (d) {
    return { id: d.id, name: d.name, role: d.role, x: d.x, y: d.y, homeX: d.x, homeY: d.y, hue: d.hue, lines: d.lines, phase: Math.random() * 6 };
  });
  state.slimes = [];
  SLIME_DENS.forEach(function (den) {
    for (var i = 0; i < den.n; i++) {
      state.slimes.push({ x: den.x + (i - 1) * 70, y: den.y + (i % 2) * 60, hp: 2, hop: Math.random() * 6, stun: 0, alive: true, homeX: den.x, homeY: den.y });
    }
  });
  state.wildlife = WILDLIFE_DEFS.map(function (d) {
    return { kind: d.kind, x: d.x, y: d.y, tx: d.x, ty: d.y, wait: Math.random() * 3, dir: 1 };
  });
  state.particles = [];
  return state;
}
function dist2(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; }
function nearestInteractable(state) {
  var p = state.player, best = null, bd = 95 * 95;
  state.npcs.forEach(function (n) {
    var d = dist2(p.x, p.y, n.x, n.y);
    if (d < bd) { bd = d; best = { kind: 'npc', npc: n, label: 'E — Talk to ' + n.name }; }
  });
  BEACON_SPOTS.forEach(function (b) {
    if (state.beacons[b.id]) return;
    var d = dist2(p.x, p.y, b.x, b.y);
    if (d < bd) { bd = d; best = { kind: 'beacon', beacon: b, label: 'E — Light the ' + b.name }; }
  });
  var hd = dist2(p.x, p.y, state.horse.x, state.horse.y);
  if (!p.riding && !p.sailing && hd < 110 * 110 && hd < bd + 4000) best = { kind: 'horse', label: 'F — Ride Pepper the horse' };
  var bdock = dist2(p.x, p.y, state.boat.x, state.boat.y);
  if (p.sailing) best = { kind: 'boat', label: 'F — Step ashore · R — Fish from the deck' };
  else if (!p.riding && bdock < 150 * 150) best = { kind: 'boat', label: 'F — Sail the Crystal Lake boat · R — Fish' };
  else if (canFishAt(p.x, p.y) && state.fishing.phase === 'idle') best = { kind: 'fish', label: 'R — Cast a fishing line' };
  return best;
}
function talkTo(state, npc, events) {
  var q = questStep(state);
  state.dialogue = { name: npc.name + ' · ' + npc.role, lines: npc.lines.slice(), t: 5 };
  events.push({ type: 'talk', text: npc.name + ': ' + npc.lines[0] });
  if (q && q.kind === 'talk' && q.npc === npc.id) {
    if (q.ride && !state.player.riding) {
      state.dialogue.lines = ['Those crates need Pepper\'s speed, Wren.', 'Ride your horse here and I will sign for them.'];
      events.push({ type: 'hint', text: 'Warden Ash wants the crates delivered on horseback.' });
      return;
    }
    completeQuestStep(state, events);
  }
}
function lightBeacon(state, beacon, events) {
  state.beacons[beacon.id] = true;
  state.beaconsLit++;
  burst(state, beacon.x, beacon.y - 60, '#ffb347', 26);
  events.push({ type: 'beacon', text: beacon.name + ' lit! (' + state.beaconsLit + ' / 3)' });
  var q = questStep(state);
  if (q && q.kind === 'beacons' && state.beaconsLit >= q.need) completeQuestStep(state, events);
}
function burst(state, x, y, color, n) {
  for (var i = 0; i < n; i++) {
    var a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 130;
    state.particles.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0.9, color: color, size: 3 + Math.random() * 4 });
  }
}
function swingStaff(state, events) {
  var p = state.player;
  if (p.swing > 0) return;
  p.swing = 0.32;
  events.push({ type: 'swing' });
  state.slimes.forEach(function (s) {
    if (!s.alive) return;
    if (dist2(p.x, p.y, s.x, s.y) < 120 * 120) {
      s.hp--; s.stun = 0.7;
      var dx = s.x - p.x, dy = s.y - p.y, m = Math.hypot(dx, dy) || 1;
      s.x += dx / m * 90; s.y += dy / m * 90;
      burst(state, s.x, s.y - 20, '#9fe870', 10);
      if (s.hp <= 0) {
        s.alive = false; state.slimesBonked++; state.coins += 8;
        events.push({ type: 'slime', text: 'Slime bonked! (+8 coins) ' + state.slimesBonked + ' total' });
        var q = questStep(state);
        if (q && q.kind === 'slimes' && state.slimesBonked >= q.need) completeQuestStep(state, events);
      }
    }
  });
}
function toggleHorse(state, events) {
  var p = state.player;
  if (p.riding) {
    p.riding = false;
    state.horse.x = p.x + 40; state.horse.y = p.y + 16;
    events.push({ type: 'horse', text: 'You hop off Pepper.' });
  } else if (dist2(p.x, p.y, state.horse.x, state.horse.y) < 130 * 130) {
    p.riding = true;
    events.push({ type: 'horse', text: 'Riding Pepper — much faster than walking!' });
  }
}
// input: {mx,my,sprint,interact,attack,ride} — mx/my in -1..1.
function updateGame(state, dt, input) {
  var events = [], p = state.player;
  state.t += dt;
  state.clock = (state.clock + dt / 90) % 24; // a full day in 36 minutes
  state.weatherT -= dt;
  if (state.weatherT <= 0) {
    state.weatherT = 45 + Math.random() * 50;
    var roll = Math.random();
    state.weather = roll < 0.55 ? 'clear' : roll < 0.8 ? 'petals' : 'rain';
    if (state.weather !== 'clear') events.push({ type: 'weather', text: state.weather === 'rain' ? 'A soft rain drifts over the vale.' : 'Petals dance on the breeze.' });
  }
  if (state.bannerT > 0) state.bannerT -= dt;
  if (state.dialogue) { state.dialogue.t -= dt; if (state.dialogue.t <= 0) state.dialogue = null; }
  if (p.swing > 0) p.swing -= dt;
  if (p.hurt > 0) p.hurt -= dt;

  var mx = input.mx || 0, my = input.my || 0;
  if ((mx || my) ) state.clickTarget = null;
  if (!mx && !my && state.clickTarget) {
    var dx = state.clickTarget.x - p.x, dy = state.clickTarget.y - p.y, m = Math.hypot(dx, dy);
    if (m < 14) state.clickTarget = null; else { mx = dx / m; my = dy / m; }
  }
  var mag = Math.hypot(mx, my);
  if (mag > 1) { mx /= mag; my /= mag; mag = 1; }
  var speed = p.sailing ? SAIL_SPEED : p.riding ? HORSE_SPEED : (input.sprint && p.stamina > 1 ? SPRINT_SPEED : WALK_SPEED);
  if (!p.riding && input.sprint && mag > 0) p.stamina = Math.max(0, p.stamina - dt * 26);
  else p.stamina = Math.min(100, p.stamina + dt * 16);
  p.moving = mag > 0.05;
  p.vx = mx * speed; p.vy = my * speed * 0.88;
  p.x = Math.max(40, Math.min(WORLD_W - 40, p.x + p.vx * dt));
  p.y = Math.max(40, Math.min(WORLD_H - 40, p.y + p.vy * dt));
  if (mx) p.dir = mx > 0 ? 1 : -1;
  if (p.riding) { state.horse.x = p.x; state.horse.y = p.y + 6; state.horse.dir = p.dir; }
  else state.horse.graze += dt;
  if (p.sailing) clampToLake(state);
  updateFishing(state, dt, events);

  if (input.ride && !toggleSailboat(state, events)) toggleHorse(state, events);
  if (input.fish) castFishingLine(state, events);
  if (input.attack) swingStaff(state, events);
  if (input.interact) {
    var near = nearestInteractable(state);
    if (near && near.kind === 'npc') talkTo(state, near.npc, events);
    else if (near && near.kind === 'beacon') lightBeacon(state, near.beacon, events);
  }

  // Pickups: sun shards anywhere, moonherbs for the quest.
  state.shardList.forEach(function (s) {
    if (!s.taken && dist2(p.x, p.y, s.x, s.y) < 46 * 46) {
      s.taken = true; state.shards++; state.coins += 5;
      burst(state, s.x, s.y - 24, '#ffd94d', 14);
      events.push({ type: 'shard', text: 'Sun shard ' + state.shards + ' / 24 (+5 coins)' });
    }
  });
  state.herbList.forEach(function (h) {
    if (!h.taken && dist2(p.x, p.y, h.x, h.y) < 48 * 48) {
      h.taken = true; state.herbs++;
      burst(state, h.x, h.y - 18, '#b8f0ff', 14);
      events.push({ type: 'herb', text: 'Moonherb gathered (' + state.herbs + ' / 3)' });
      var q = questStep(state);
      if (q && q.kind === 'gather' && state.herbs >= q.need) completeQuestStep(state, events);
    }
  });

  // NPCs amble around their homes; wildlife wanders and flees a little.
  state.npcs.forEach(function (n) {
    n.phase += dt * 0.5;
    n.x = n.homeX + Math.sin(n.phase) * 26;
    n.y = n.homeY + Math.cos(n.phase * 0.8) * 14;
  });
  state.wildlife.forEach(function (w) {
    w.wait -= dt;
    if (w.wait <= 0) { w.wait = 2 + Math.random() * 4; w.tx = w.x + (Math.random() - 0.5) * 420; w.ty = w.y + (Math.random() - 0.5) * 300; }
    var wx = w.tx - w.x, wy = w.ty - w.y, wm = Math.hypot(wx, wy);
    if (wm > 8) { w.x += wx / wm * 55 * dt; w.y += wy / wm * 55 * dt; w.dir = wx > 0 ? 1 : -1; }
  });

  // Slimes hop toward you when close, bump you when they land on you.
  state.slimes.forEach(function (s) {
    if (!s.alive) return;
    s.hop += dt * 5;
    if (s.stun > 0) { s.stun -= dt; return; }
    var d = Math.hypot(p.x - s.x, p.y - s.y);
    if (d < 340 && d > 44) { s.x += (p.x - s.x) / d * 92 * dt; s.y += (p.y - s.y) / d * 92 * dt; }
    else if (d <= 48 && p.hurt <= 0 && !p.riding) {
      p.hurt = 1.1; p.hp = Math.max(1, p.hp - 1);
      events.push({ type: 'hurt', text: 'A slime bumps you! Swing with Space.' });
    }
  });

  // Discovering landmarks rewards exploring off the route.
  LANDMARKS.forEach(function (l) {
    if (!state.visited[l.id] && dist2(p.x, p.y, l.x, l.y) < 300 * 300) {
      state.visited[l.id] = true; state.discovered++; state.coins += 10;
      events.push({ type: 'discover', text: 'Discovered ' + l.name + ' (+10 coins)' });
    }
  });

  state.particles = state.particles.filter(function (pt) {
    pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 190 * dt;
    return pt.life > 0;
  });
  events.forEach(function (e) {
    if (e.text && (e.type === 'quest' || e.type === 'festival' || e.type === 'discover' || e.type === 'fish' || e.type === 'boat')) {
      state.banner = e.text; state.bannerT = 3.4;
    }
  });
  return events;
}
function daylight(clock) {
  // 0 = deep night, 1 = full day; golden around 17-19.
  var s = Math.sin((clock - 5.5) / 13.5 * Math.PI);
  return Math.max(0, Math.min(1, s * 1.25));
}
function clockLabel(clock) {
  var h = Math.floor(clock), m = Math.floor((clock - h) * 60);
  return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
}
