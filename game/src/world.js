// Sunfall Vale — world data: biomes, landmarks, roads, NPCs, collectibles.
// A hand-built 4200x2600 open world you cross on foot or on horseback.
'use strict';
var WORLD_W = 4200, WORLD_H = 2600;

var LANDMARKS = [
  { id: 'village',    name: 'Lantern Village',   x: 880,  y: 1520, icon: '🏮', kind: 'village' },
  { id: 'windmill',   name: 'Windmill Hill',     x: 1560, y: 1120, icon: '🌾', kind: 'windmill' },
  { id: 'lake',       name: 'Crystal Lake',      x: 1980, y: 1720, icon: '💎', kind: 'lake' },
  { id: 'grove',      name: 'Mushroom Grove',    x: 620,  y: 880,  icon: '🍄', kind: 'grove' },
  { id: 'ruins',      name: 'Old Ruins',         x: 2350, y: 980,  icon: '🏛', kind: 'ruins' },
  { id: 'castle',     name: 'Ember Castle',      x: 3320, y: 720,  icon: '🏰', kind: 'castle' },
  { id: 'lighthouse', name: 'Sunfall Lighthouse',x: 3720, y: 2050, icon: '🗼', kind: 'lighthouse' },
  { id: 'spire',      name: 'Dragonspire',       x: 3050, y: 1980, icon: '🐉', kind: 'spire' }
];
function landmarkById(id) { for (var i = 0; i < LANDMARKS.length; i++) if (LANDMARKS[i].id === id) return LANDMARKS[i]; return null; }

// Biome regions painted under everything; later regions paint over earlier.
var BIOMES = [
  { name: 'Sunmeadow',     x: 0,    y: 0,    w: 4200, h: 2600, c1: '#7ec850', c2: '#5da83e' },
  { name: 'Pinewood',      x: 0,    y: 0,    w: 1500, h: 1150, c1: '#3f7d4a', c2: '#2e6339' },
  { name: 'Snowcap',       x: 2600, y: 0,    w: 1600, h: 900,  c1: '#eef4fb', c2: '#c9dcf2' },
  { name: 'Ember Dunes',   x: 2500, y: 1300, w: 1700, h: 1300, c1: '#f2c96b', c2: '#e0a94e' },
  { name: 'Lantern Fields',x: 350,  y: 1150, w: 1500, h: 1000, c1: '#93d65e', c2: '#74ba47' },
  { name: 'Crystal Shore', x: 1500, y: 1300, w: 1100, h: 900,  c1: '#a8dc7a', c2: '#86c45c' }
];
function biomeAt(x, y) {
  var found = BIOMES[0];
  for (var i = 0; i < BIOMES.length; i++) {
    var b = BIOMES[i];
    if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) found = b;
  }
  return found;
}

// Road graph: nodes are landmarks plus junctions; edges are walkable roads.
var ROAD_NODES = {};
LANDMARKS.forEach(function (l) { ROAD_NODES[l.id] = { x: l.x, y: l.y }; });
ROAD_NODES.cross = { x: 1750, y: 1380 };
ROAD_NODES.ford = { x: 2450, y: 1500 };
ROAD_NODES.pass = { x: 2850, y: 1050 };
var ROAD_EDGES = [
  ['village', 'windmill'], ['village', 'grove'], ['village', 'lake'],
  ['windmill', 'cross'], ['cross', 'lake'], ['cross', 'ruins'],
  ['ruins', 'pass'], ['pass', 'castle'], ['ruins', 'ford'],
  ['ford', 'spire'], ['spire', 'lighthouse'], ['lake', 'ford'],
  ['grove', 'windmill'], ['castle', 'spire']
];
function roadNeighbours(id) {
  var out = [];
  ROAD_EDGES.forEach(function (e) {
    if (e[0] === id) out.push(e[1]);
    if (e[1] === id) out.push(e[0]);
  });
  return out;
}
// Dijkstra over the road graph: the gold route the minimap draws.
function planRoute(fromId, toId) {
  var dist = {}, prev = {}, open = [fromId];
  dist[fromId] = 0;
  while (open.length) {
    open.sort(function (a, b) { return (dist[a] || 1e9) - (dist[b] || 1e9); });
    var cur = open.shift();
    if (cur === toId) break;
    roadNeighbours(cur).forEach(function (nb) {
      var a = ROAD_NODES[cur], b = ROAD_NODES[nb];
      var d = dist[cur] + Math.hypot(b.x - a.x, b.y - a.y);
      if (dist[nb] === undefined || d < dist[nb]) { dist[nb] = d; prev[nb] = cur; open.push(nb); }
    });
  }
  var path = [], at = toId;
  while (at) { path.unshift(at); at = prev[at]; }
  return path.map(function (id) { return ROAD_NODES[id]; });
}
function nearestRoadNode(x, y) {
  var best = 'village', bd = 1e18;
  for (var id in ROAD_NODES) {
    var n = ROAD_NODES[id], d = (n.x - x) * (n.x - x) + (n.y - y) * (n.y - y);
    if (d < bd) { bd = d; best = id; }
  }
  return best;
}

// Villagers and travellers: talk with E, each has a name, role and lines.
var NPC_DEFS = [
  { id: 'mira',  name: 'Elder Mira',   role: 'village elder', x: 900,  y: 1460, hue: '#e8b4d8', lines: ['The Sunfall Festival is tonight, Wren!', 'Take my letter to Bram at Windmill Hill, please.'] },
  { id: 'bram',  name: 'Bram',         role: 'miller',        x: 1585, y: 1175, hue: '#f2c96b', lines: ['A letter from Mira? Ha! She still owes me flour.', 'My sister Sella at Crystal Lake needs moonherbs.'] },
  { id: 'sella', name: 'Sella',        role: 'herbalist',     x: 1880, y: 1620, hue: '#8fd6c9', lines: ['Moonherbs glow by the shore at dusk.', 'Gather three, and I will brew the festival tonic.'] },
  { id: 'tomas', name: 'Tomas',        role: 'stablehand',    x: 1010, y: 1610, hue: '#a8c686', lines: ['Pepper the horse is yours today. Press F to ride!', 'She crosses the whole vale faster than any cart.'] },
  { id: 'pip',   name: 'Pip',          role: 'lantern kid',   x: 790,  y: 1580, hue: '#ffb37a', lines: ['I counted forty lanterns this year!', 'Slimes stole my kite near the Old Ruins. Boo!'] },
  { id: 'warden',name: 'Warden Ash',   role: 'castle warden', x: 3280, y: 810,  hue: '#c9c9d6', lines: ['Light the three beacons and the vale is safe.', 'Ember Castle watches over every road.'] },
  { id: 'noor',  name: 'Noor',         role: 'lighthouse keeper', x: 3660, y: 1960, hue: '#f6e3a1', lines: ['The Sunfall light guides every traveller home.', 'Mind the dunes — and the slimes in them.'] }
];

// Sun shards: 24 collectibles scattered off the roads to reward exploring.
var SHARD_SPOTS = [
  [420, 420], [980, 640], [1420, 380], [2050, 560], [2620, 420], [3480, 380], [3950, 620],
  [300, 1180], [1180, 980], [1760, 880], [2280, 1240], [2920, 1420], [3560, 1180], [4020, 1560],
  [520, 2050], [1120, 2220], [1680, 2080], [2220, 2280], [2780, 2240], [3380, 2380], [3980, 2320],
  [760, 1820], [2540, 1780], [3180, 1620]
];
// Moonherbs for the herbalist quest, glowing around Crystal Lake.
var HERB_SPOTS = [[1820, 1560], [2140, 1600], [2060, 1860], [1860, 1840], [2220, 1760]];
// Festival beacons: village, windmill, lighthouse.
var BEACON_SPOTS = [
  { id: 'b-village', name: 'Village Beacon', x: 960, y: 1400 },
  { id: 'b-windmill', name: 'Windmill Beacon', x: 1500, y: 1060 },
  { id: 'b-light', name: 'Lighthouse Beacon', x: 3720, y: 1980 }
];
// Slime dens: soft enemies that hop at you; Space swings your lantern staff.
var SLIME_DENS = [
  { x: 2280, y: 1080, n: 3 }, { x: 2980, y: 1560, n: 3 },
  { x: 1320, y: 1960, n: 2 }, { x: 3520, y: 980, n: 2 }
];
// Ambient wildlife that wanders the meadows.
var WILDLIFE_DEFS = [
  { kind: 'deer', x: 1250, y: 1750 }, { kind: 'deer', x: 2150, y: 1150 },
  { kind: 'fox', x: 700, y: 1250 }, { kind: 'rabbit', x: 1650, y: 1950 },
  { kind: 'rabbit', x: 2650, y: 1950 }, { kind: 'fox', x: 3150, y: 1250 }
];

// Deterministic scatter (trees, rocks, flowers) so every visit matches.
function seededRand(seed) {
  var s = seed >>> 0;
  return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function scatterDecor(count, seed) {
  var rnd = seededRand(seed), out = [];
  for (var i = 0; i < count; i++) {
    var x = 60 + rnd() * (WORLD_W - 120), y = 60 + rnd() * (WORLD_H - 120);
    var nearLm = LANDMARKS.some(function (l) { return Math.hypot(l.x - x, l.y - y) < 230; });
    if (nearLm) { i--; continue; }
    var b = biomeAt(x, y).name;
    var kind = b === 'Pinewood' || b === 'Snowcap' ? 'pine'
      : b === 'Ember Dunes' ? (rnd() < 0.5 ? 'cactus' : 'rock')
      : rnd() < 0.45 ? 'tree' : rnd() < 0.75 ? 'flower' : 'rock';
    out.push({ kind: kind, x: x, y: y, s: 0.8 + rnd() * 0.7, r: rnd() });
  }
  return out;
}
var DECOR = scatterDecor(680, 20261224);
