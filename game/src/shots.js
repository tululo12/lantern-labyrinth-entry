// shots.js — deterministic screenshot presets (?shot=cover|play|
// victory|defeat). Each preset puts the real game into a real state
// — same maze generator, same actors — so the pictures show exactly
// what a player sees, never a mock-up. Cover first by name, then
// mid-maze play, then both end states: victory and defeat.

import { loadLevel, startRun } from './world.js';

export function applyShot(run, name) {
  if (name === 'cover') {
    startRun(run);
    loadLevel(run, 1); // Firefly Court: denser maze, two owls
    run.screen = 'title';
    run.hearts = 3;
    run.stars = 4;
    run.score = 620;
    placeKeeperMidMaze(run);
    run.keysHeld = 1;
    run.keysLeft[0].taken = true;
    showRemainingKeys(run);
    run.secondsLeft = 84;
    run.message = '';
    return true;
  }
  if (name === 'play') {
    startRun(run);
    loadLevel(run, 1);
    run.screen = 'play';
    run.hearts = 2;
    run.stars = 7;
    run.score = 1180;
    placeKeeperMidMaze(run);
    run.keysHeld = 2;
    run.keysLeft[0].taken = true;
    run.keysLeft[1].taken = true;
    showRemainingKeys(run);
    run.secondsLeft = 67;
    run.message = 'Key 2 of 3 — one more, then the golden gate!';
    run.messageUntil = 9999;
    return true;
  }
  return applyEndShot(run, name);
}

function placeKeeperMidMaze(run) {
  const { maze } = run.level;
  const x = Math.floor(maze.cols / 2);
  const y = Math.floor(maze.rows / 2) + 1;
  run.keeper.x = x; run.keeper.y = y;
  run.keeper.px = x; run.keeper.py = y;
  run.keeper.face = 1;
  run.trail = [];
  const route = [[0, 0], [-1, 0], [-2, 0], [-2, 1], [-3, 1], [-4, 1],
                 [-4, 2], [-5, 2], [-6, 2], [-6, 3], [-7, 3], [-8, 3]];
  for (const [dx, dy] of route) {
    run.trail.push({ x: Math.max(0, x + dx),
                     y: Math.min(maze.rows - 1, y + dy) });
  }
  // bring one owl into view, a few hedges away from the keeper
  if (run.guardians[0]) {
    const owl = run.guardians[0];
    owl.x = Math.min(maze.cols - 1, x + 4);
    owl.y = Math.max(0, y - 2);
    owl.px = owl.x; owl.py = owl.y; owl.tx = undefined;
  }
}

function applyEndShot(run, name) {
  if (name === 'victory') {
    startRun(run);
    loadLevel(run, 2);
    run.screen = 'victory';
    run.hearts = 2;
    run.stars = 23;
    run.score = 3420;
    run.keysHeld = run.keysTotal;
    run.keysLeft.forEach((k) => { k.taken = true; });
    run.secondsLeft = 41;
    run.keeper.x = run.level.gate.x;
    run.keeper.y = run.level.gate.y;
    run.keeper.px = run.level.gate.x;
    run.keeper.py = run.level.gate.y;
    run.message = '';
    return true;
  }
  if (name === 'defeat') {
    startRun(run);
    loadLevel(run, 1);
    run.screen = 'defeat';
    run.hearts = 0;
    run.stars = 9;
    run.score = 1470;
    run.keysHeld = 2;
    run.keysLeft[0].taken = true;
    run.keysLeft[1].taken = true;
    run.secondsLeft = 0;
    placeKeeperMidMaze(run);
    run.message = '';
    return true;
  }
  return false;
}

// Keep the still-hidden keys where a viewer can actually see them:
// upper corridors, away from the banner and the message pill.
function showRemainingKeys(run) {
  const spots = [{ x: 3, y: 3 }, { x: 15, y: 4 }];
  let i = 0;
  for (const key of run.keysLeft) {
    if (key.taken) continue;
    key.x = spots[i % spots.length].x;
    key.y = spots[i % spots.length].y;
    i++;
  }
}
