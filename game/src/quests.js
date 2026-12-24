// Sunfall Vale — the six-step festival quest chain and dialogue state.
// Each step names a target the gold route, minimap and quest panel share.
'use strict';
var QUEST_CHAIN = [
  { id: 'letter',  title: 'A Letter for the Miller',
    text: 'Carry Mira\'s letter to Bram at the windmill',
    kind: 'talk', npc: 'bram', reward: 20 },
  { id: 'herbs',   title: 'Moonherbs for Sella',
    text: 'Gather 3 moonherbs by Crystal Lake',
    kind: 'gather', item: 'herb', need: 3, at: 'lake', reward: 30 },
  { id: 'beacons', title: 'Light the Beacons',
    text: 'Light 3 beacons: village, windmill, lighthouse',
    kind: 'beacons', need: 3, reward: 40 },
  { id: 'delivery',title: 'Pepper\'s Fast Delivery',
    text: 'Ride Pepper, deliver crates to Ember Castle',
    kind: 'talk', npc: 'warden', ride: true, reward: 50 },
  { id: 'slimes',  title: 'Slimes at the Ruins',
    text: 'Bonk 4 slimes with your lantern staff (Space)',
    kind: 'slimes', need: 4, at: 'ruins', reward: 50 },
  { id: 'festival',title: 'The Sunfall Festival',
    text: 'Return to Lantern Village for the festival',
    kind: 'talk', npc: 'mira', reward: 100 }
];
function questStep(state) { return QUEST_CHAIN[state.questIndex] || null; }
function questProgress(state) {
  var q = questStep(state);
  if (!q) return '';
  if (q.kind === 'gather') return state.herbs + ' / ' + q.need;
  if (q.kind === 'beacons') return state.beaconsLit + ' / ' + q.need;
  if (q.kind === 'slimes') return state.slimesBonked + ' / ' + q.need;
  return '';
}
// Where the gold route should lead right now, as a world point + label.
function questTarget(state) {
  var q = questStep(state);
  if (!q) return null;
  if (q.kind === 'talk') {
    var npc = null;
    NPC_DEFS.forEach(function (n) { if (n.id === q.npc) npc = n; });
    return { x: npc.x, y: npc.y, label: npc.name, node: nearestRoadNode(npc.x, npc.y) };
  }
  if (q.kind === 'beacons') {
    var next = null;
    BEACON_SPOTS.forEach(function (b) { if (!next && !state.beacons[b.id]) next = b; });
    if (next) return { x: next.x, y: next.y, label: next.name, node: nearestRoadNode(next.x, next.y) };
  }
  var lm = landmarkById(q.at || 'village');
  return { x: lm.x, y: lm.y, label: lm.name, node: lm.id };
}
// Player -> road nodes -> target, dropping the nearest node when the
// next one is already closer than doubling back to it.
function routePoints(state, target) {
  var p = state.player;
  var nodes = planRoute(nearestRoadNode(p.x, p.y), target.node);
  if (nodes.length >= 2) {
    var dFirst = Math.hypot(nodes[0].x - p.x, nodes[0].y - p.y);
    var dSecond = Math.hypot(nodes[1].x - p.x, nodes[1].y - p.y);
    var dLeg = Math.hypot(nodes[1].x - nodes[0].x, nodes[1].y - nodes[0].y);
    if (dSecond <= dFirst + dLeg * 0.6) nodes = nodes.slice(1);
  }
  return [{ x: p.x, y: p.y }].concat(nodes, [{ x: target.x, y: target.y }]);
}
function completeQuestStep(state, events) {
  var q = questStep(state);
  if (!q) return;
  state.coins += q.reward;
  events.push({ type: 'quest', text: 'Quest complete: ' + q.title + '  (+' + q.reward + ' coins)' });
  state.questIndex++;
  var next = questStep(state);
  if (next) events.push({ type: 'quest', text: 'New quest: ' + next.title });
  else { state.festival = true; events.push({ type: 'festival', text: 'The Sunfall Festival begins!' }); }
}
