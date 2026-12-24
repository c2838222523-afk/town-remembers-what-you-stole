# The Town Remembers What You Stole
[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/c2838222523-afk/town-remembers-what-you-stole/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/c2838222523-afk/town-remembers-what-you-stole/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**12 neighbours who remember · 44 stealable things · 1 gossip mill.**

An original open-world town in the browser. Bramblewick is small and dense —
a market plaza, clock tower, windmill, bakery, smithy, inn, farm, herb
garden, river, bridge and pond, all crossed on foot, by bicycle or by
rowboat. There are almost no markers: you find things by looking.

The one new mechanism: **the town remembers**. Every neighbour keeps a
memory of what you did — stole, lied, returned, gifted, sold. Witnesses
remember at once; owners notice missing things later; neighbours who meet
swap what they know, so a deed travels across town faster than you can.
Carry stolen goods past their owner and they will name them. Try to sell
Marta her own spoon and the whole town hears about it. Read it all on the
notice board. At dusk the festival bell rings and Bramblewick delivers its
verdict: beloved, barely a rumour, or the reason doors lock.

Along the roads: a cat that adopts you, a goose with a grudge, a lost
wedding ring, beehives that know your face, a fountain that gives financial
advice, and wind combing the grass under drifting pollen the whole time.

## Controls

| Input | Action |
|---|---|
| WASD / Arrow keys | Walk |
| Shift | Run |
| E / Space | Talk, steal, take, use, ride — whatever is in front of you |
| Mouse click | Walk there; click a nearby person or thing to use it |
| 1–7 | Choose a dialogue reply |
| I | Bag (stolen goods are marked) |
| M | Full map of Bramblewick |
| Q | Show/hide the route |
| Mouse wheel | Zoom |
| N | Sound on/off |

## Run it

Plain static files, no build step, no network requests. Serve `game/` with
any static server and open it in a desktop browser:

```sh
cd game && python3 -m http.server 8080
```

`main.ts` at the repository root hands the entry in: it copies `game/` and
`screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes
`dossier.json` with the vendored make.fun library.

## Structure

`game/src/` splits the game into one job per file: `data` (the 12
neighbours, 44 things, buildings and props), `state` (world state and the
town's memory/gossip system), `actions` (stealing, dialogue with receipts,
trading, props, road surprises), `render` (the living town: wind-blown
grass, pollen, smoke, speech bubbles), `hud` (task, reputation, minimap,
dialogue, bag, map, notice board), `audio` (all sound synthesised),
`shots` (screenshot scenes and a headless self-test of the core loop) and
`main` (input, camera, the day). Art is Canvas vector shapes; no assets.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
