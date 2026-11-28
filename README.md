# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/auroranightseeu/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/auroranightseeu/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**DINNER BELL** is a three-lane turkey escape runner: you sprint from the farmyard through the barn into the kitchen, dodging thrown carving knives and breathing oven doors, while the farmer with his dinner bell chases you. The twist is that the only way to speed up is to gobble — and the gobble *is* his bell, so every burst of speed raises his rage until he corners you.

## Run it

```sh
# open the game directly (no server, no network)
open game/index.html

# or serve the same files over localhost
python3 -m http.server 8000 --directory game
```

## Two ways to render the same game

The game runs in **2D by default** — plain canvas, no dependencies, the version this entry was
play-tested and balanced on. It is what you get from `game/index.html` as-is.

An **optional 3D view** is available by adding `?render3d=1`:

```sh
open "game/index.html?render3d=1"
```

The 3D view is a separate renderer (`game/src/render3d.js`) that reads the live game state and draws
it with **three.js 0.186.1**, vendored locally at `game/vendor/three.min.js` (MIT, licence alongside).
It is a classic script with a global `THREE` — no build step, no import map, no network request, and
nothing is loaded from outside `game/`. Every model is built from three.js primitives at runtime:
turkey, farmer, oven, knives, lasso, corn, barn, fences and kitchen, plus a procedural sky that shifts
from farmyard amber to kitchen brown as the distance grows.

The 3D view is **presentation only**. Collision, scoring, spawn logic and the difficulty curve all
still run in the 2D code, unchanged — the renderer never mutates game state. Both modes play
identically; the 2D canvas remains the default so the game works on any machine, including ones
without WebGL.

The four screenshots in `screenshots/` were captured from the 3D view.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
