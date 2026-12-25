// Sunfall Vale — boot, keyboard/mouse input (F ride/sail, R fish), game loop, screenshot poses.
// ?shot=cover|map|ride|finale freezes a real simulated moment for renders.
'use strict';
var SunfallVale = (function () {
  var state = newGame();
  var keys = {}, pressed = {}, mapOpen = false, started = false;
  var canvas = null, ctx = null, lastTs = 0;

  function inputFromKeys() {
    var mx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    var my = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    var input = {
      mx: mx, my: my,
      sprint: !!(keys.ShiftLeft || keys.ShiftRight),
      interact: !!pressed.KeyE, attack: !!pressed.Space, ride: !!pressed.KeyF, fish: !!pressed.KeyR
    };
    pressed = {};
    return input;
  }
  function handleEvents(events) {
    events.forEach(function (e) {
      if (e.type === 'shard' || e.type === 'herb') SoundBank.pickup();
      else if (e.type === 'quest' || e.type === 'discover') SoundBank.quest();
      else if (e.type === 'beacon') SoundBank.beacon();
      else if (e.type === 'swing') SoundBank.swing();
      else if (e.type === 'slime') SoundBank.bonk();
      else if (e.type === 'talk') SoundBank.talk();
      else if (e.type === 'horse') SoundBank.horse();
      else if (e.type === 'boat') SoundBank.boat();
      else if (e.type === 'cast') SoundBank.cast();
      else if (e.type === 'fish') SoundBank.fish();
      else if (e.type === 'hurt') SoundBank.hurt();
      else if (e.type === 'festival') SoundBank.festival();
    });
  }
  function frame(ts) {
    var dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    if (started && !mapOpen) handleEvents(updateGame(state, dt, inputFromKeys()));
    else pressed = {};
    drawFrame(ctx, state, { mapOpen: mapOpen });
    requestAnimationFrame(frame);
  }
  function onKey(down) {
    return function (ev) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(ev.code) >= 0) ev.preventDefault();
      if (down && !keys[ev.code]) {
        pressed[ev.code] = true;
        if (ev.code === 'KeyM') mapOpen = !mapOpen;
        if (ev.code === 'Escape') mapOpen = false;
        if (ev.code === 'KeyN') SoundBank.toggleMute();
        started = true;
      }
      keys[ev.code] = down;
    };
  }
  function onClick(ev) {
    started = true;
    var rect = canvas.getBoundingClientRect();
    var sx = (ev.clientX - rect.left) / rect.width * VIEW_W;
    var sy = (ev.clientY - rect.top) / rect.height * VIEW_H;
    if (mapOpen) { mapOpen = false; return; }
    if (sx > VIEW_W - 280 && sy < 210) { mapOpen = true; return; } // minimap click
    var camX = Math.max(560, Math.min(WORLD_W - 560, state.player.x));
    var camY = Math.max(330, Math.min(WORLD_H - 360, state.player.y));
    var wx = camX + (sx - VIEW_W / 2), wy = camY + (sy - 478) / TILT;
    // Clicking a nearby NPC talks; clicking ground walks there.
    var near = nearestInteractable(state);
    if (near && near.kind === 'npc' && Math.hypot(wx - near.npc.x, wy - near.npc.y) < 90) {
      handleEvents(updateGame(state, 0.001, { mx: 0, my: 0, interact: true }));
      return;
    }
    state.clickTarget = { x: Math.max(40, Math.min(WORLD_W - 40, wx)), y: Math.max(40, Math.min(WORLD_H - 40, wy)) };
  }
  // Drive the real simulation to a named moment, then freeze one frame.
  function applyShotPose(name) {
    var steps = Math.round(2.2 * 60);
    function run(input, n) { for (var i = 0; i < (n || steps); i++) updateGame(state, 1 / 60, input); }
    if (name === 'cover') {
      state.clock = 17.55; state.weather = 'petals'; state.weatherT = 999;
      // On the village-windmill road: village + market behind-left,
      // the whole windmill clear of the minimap, Bram + gold route ahead.
      state.player.x = 1194; state.player.y = 1412; state.player.dir = 1;
      state.horse.x = 1246; state.horse.y = 1566; state.horse.dir = 1;
      run({ mx: 0.55, my: -0.28, sprint: false }, 46);
      state.horse.graze = 4.5; // head up, not grazing, for the cover
      state.shotCam = { x: state.player.x + 34, y: state.player.y - 54 };
      state.banner = null; state.dialogue = null;
    } else if (name === 'map') {
      state.clock = 10.2; state.weather = 'clear'; state.weatherT = 999;
      state.player.x = 1420; state.player.y = 1540;
      state.questIndex = 1; state.visited.windmill = true; state.visited.lake = true; state.discovered = 3;
      run({ mx: 0, my: 0 }, 30);
      mapOpen = true;
    } else if (name === 'ride') {
      state.clock = 16.4; state.weather = 'clear'; state.weatherT = 999;
      state.questIndex = 3;
      state.beacons = { 'b-village': true, 'b-windmill': true, 'b-light': true }; state.beaconsLit = 3;
      // Letter, herbs and beacons done: four landmarks discovered so far.
      state.visited = { village: true, windmill: true, lake: true, lighthouse: true };
      state.discovered = 4; state.herbs = 3; state.coins = 148; state.shards = 6; state.fish = 3;
      state.player.x = 2630; state.player.y = 1148;
      state.horse.x = state.player.x; state.horse.y = state.player.y;
      state.player.riding = true; state.player.dir = 1;
      run({ mx: 0.92, my: -0.39, sprint: false }, 54);
      state.shotCam = { x: state.player.x + 132, y: state.player.y - 42 };
      state.banner = null;
    } else if (name === 'finale') {
      state.clock = 20.35; state.weather = 'clear'; state.weatherT = 999;
      state.questIndex = 6; state.festival = true;
      state.beacons = { 'b-village': true, 'b-windmill': true, 'b-light': true }; state.beaconsLit = 3;
      // Whole chain done: every landmark but Dragonspire discovered.
      state.visited = { village: true, windmill: true, lake: true, grove: true,
                        ruins: true, castle: true, lighthouse: true };
      state.discovered = 7; state.herbs = 3;
      state.shards = 17; state.coins = 342; state.fish = 5;
      state.player.x = 900; state.player.y = 1615; state.player.dir = 1;
      state.horse.x = 1132; state.horse.y = 1686; state.horse.dir = -1;
      state.banner = 'The Sunfall Festival begins!';
      state.bannerT = 99;
      run({ mx: 0, my: 0 }, 132);
      state.horse.graze = 4.5;
      state.shotCam = { x: state.player.x + 44, y: state.player.y - 34 };
      state.bannerT = 99;
    }
    started = true;
  }
  function boot() {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    var shot = null;
    try { shot = new URLSearchParams(window.location.search).get('shot'); } catch (e) { shot = null; }
    if (shot) {
      document.body.classList.add('shot');
      applyShotPose(shot);
      drawFrame(ctx, state, { mapOpen: mapOpen });
      return;
    }
    window.addEventListener('keydown', onKey(true));
    window.addEventListener('keyup', onKey(false));
    canvas.addEventListener('click', onClick);
    var btn = document.getElementById('btn-start');
    if (btn) btn.addEventListener('click', function () {
      started = true; btn.style.display = 'none'; SoundBank.quest();
    });
    requestAnimationFrame(frame);
  }
  return { boot: boot, state: function () { return state; }, applyShotPose: applyShotPose,
           setMapOpen: function (v) { mapOpen = v; }, isMapOpen: function () { return mapOpen; } };
})();
if (typeof document !== 'undefined' && document.getElementById) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', SunfallVale.boot);
  else SunfallVale.boot();
}
