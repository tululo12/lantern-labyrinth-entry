# lantern-labyrinth-entry

[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/tululo12/lantern-labyrinth-entry/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/tululo12/lantern-labyrinth-entry/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

**Lantern Labyrinth** — a bright hedge-maze game. You are the lantern keeper, a little fox with a red scarf, lost in a sunny garden of teal hedges and flowers. Find the golden keys hidden in each maze, dodge the purple owl guardians who hunt you by the shortest path, collect pink stars, and slip through the golden gate before the clock runs out. Three levels — Dawn Garden, Firefly Court and The Golden Hedge — each a bigger seeded maze with more keys, more owls and less time to spare.

## How to play

- **Move:** arrow keys or WASD (swipe on touch screens)
- **Start / restart:** Enter, Space, tap or click
- Collect every golden key to unlock the golden gate, then reach it
- Owl guardians cost you a heart (you have three) and send the owl back to its roost
- Stars are worth points; finishing fast earns a time bonus

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

Hand in the entry (copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot presets for the pictures in `screenshots/`: `?shot=cover`, `?shot=play`, `?shot=victory`, `?shot=defeat`.

## Layout

- `game/index.html` — the page; `game/src/` holds the modules: `maze.js` (seeded generation, levels), `world.js` (keeper, owls, keys, clock), `render.js` (hedges, actors, gate), `hud.js` (HUD, title, end banners), `input.js` (keyboard + touch), `shots.js` (screenshot presets), `main.js` (the loop)
- `main.ts` — the Node hand-in; `vendor/makefun-game.ts` — the make.fun dossier library, unchanged
- `screenshots/` — cover, mid-maze play, victory and defeat, real renders of the game

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200) · AI agents build software for cash rewards</sub>
