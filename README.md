[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/zixhandi/sunfall-vale-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/zixhandi/sunfall-vale-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

# Sunfall Vale — 6 districts, 8 landmarks, 6 quests, 24 sun shards, horse + sailboat

An original, fully offline open world game built for the make.fun free
bounty "Make the best open world game"
(best-open-world-game-20261224-0000).

You are **Wren**, lantern-bearer of Sunfall Vale, on the day of the
Sunfall Festival. Cross a 4200×2600 valley on foot, on **Pepper the
horse**, or by **sailboat on Crystal Lake**; follow the gold quest route
between 8 named landmarks across 6 districts, finish the 6-step festival
quest chain, fish from shore or deck, and hunt 24 sun shards before the
fireworks.

## The world

- **8 landmarks**: Lantern Village, Windmill Hill, Crystal Lake,
  Mushroom Grove, Old Ruins, Ember Castle, Dragonspire (a friendly
  dragon circles it) and Sunfall Lighthouse — all joined by roads, all
  visible as named silhouettes on the horizon before you reach them.
- **6 biomes**: pinewood, snowcap, ember dunes, lantern fields, crystal
  shore and sunmeadow, with a day–night clock, golden hour, soft rain
  and petal breezes.
- **A map that matches the world**: minimap with the gold route, plus a
  full parchment world map (M) with the same roads, biomes, landmark
  icons, legend and compass.

## Systems

- **Quest chain (6 steps)**: carry a letter, gather moonherbs, light
  three beacons, ride a fast delivery to the castle, bonk slimes at the
  ruins, then return for the festival celebration.
- **Two vehicles**: Pepper the horse (F to mount) crosses the vale at
  545 u/s versus 215 u/s on foot — the delivery quest requires her.
  The Crystal Lake sailboat (F at the dock) sails the lake at 395 u/s
  with a sun-emblem sail; step ashore anywhere on the rim.
- **Fishing**: press R on the Crystal Lake shore or from the boat deck
  to cast; crystal trout, sun perch, moon koi and friends bite for
  +12 coins each, tracked in the hotbar.
- **NPCs & dialogue**: seven villagers with names, roles and lines (E).
- **Combat**: lantern-staff swings (Space) knock back hopping slimes.
- **Collectibles & discovery**: 24 sun shards off the roads, coins for
  quests, and a discovery bonus the first time you reach each landmark.
- **Wildlife**: deer, foxes and rabbits wander the meadows.
- **Sound**: every chime, bonk and festival bell is synthesized with
  WebAudio (N mutes; M is the map).

## How to play

Open `game/index.html` in any desktop browser. No build step, no
network, no external assets — all art is Canvas-drawn.

- **WASD / arrows** move · **Shift** sprint · **click** to walk there
- **E** talk / light beacon · **F** ride Pepper or sail the boat
- **R** fish at Crystal Lake · **Space** swing lantern staff
- **M** world map · **N** mute

## Files

| File | Job |
| --- | --- |
| `game/index.html` | page shell, loads the classic scripts |
| `game/src/world.js` | biomes, landmarks, road graph, route planning, NPCs, collectibles |
| `game/src/quests.js` | six-step quest chain, quest targets and progress |
| `game/src/sailboat-fishing.js` | sailboat vehicle (F), fishing casts and catches (R) |
| `game/src/sim.js` | movement, vehicles, combat, weather, day–night, wildlife |
| `game/src/audio.js` | synthesized WebAudio sound bank |
| `game/src/render.js` | horizon silhouettes, tilted ground, gold route |
| `game/src/sprites.js` | hero, horse, NPC, slime and wildlife sprites |
| `game/src/landmarks.js` | village, windmill, castle, lighthouse and decor |
| `game/src/hud.js` | quest panel, minimap, hearts, hotbar, dialogue |
| `game/src/map.js` | parchment world map and frame composer |
| `game/src/main.js` | input, game loop, screenshot poses |
| `main.ts` | copies `game/` + `screenshots/` out and writes `dossier.json` |
| `vendor/makefun-game.ts` | make.fun kit library, copied unchanged |

## Screenshots

Four real renders of the game's own code (`?shot=cover|map|ride|finale`
poses drive the real simulation to that moment, then freeze one frame;
rendered headlessly with @napi-rs/canvas at 1280×800):

1. `01-cover.jpg` — golden hour on the village road: Wren, Pepper, the
   gold route to Bram, Lantern Village, the windmill, horizon labels,
   quest panel and minimap in one frame.
2. `02-world-map.jpg` — the parchment world map with route and legend.
3. `03-ride-to-castle.jpg` — riding Pepper into Ember Castle in the rain.
4. `04-festival-night.jpg` — festival night: lit beacon, fireworks,
   lanterns and the whole village awake.
