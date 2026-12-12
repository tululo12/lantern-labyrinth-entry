// world.js — the living state of one run: the lantern keeper, the
// owl guardians, keys, stars, hearts and the clock. Movement is
// smooth between cells; walls are consulted cell by cell so the
// keeper slides along hedges instead of sticking to them.

import { buildLevel, distancesFrom, neighboursOf, LEVELS } from './maze.js';

export const TILE = 40;

export function newRun() {
  return {
    screen: 'title', levelIndex: 0, level: null,
    keeper: null, guardians: [], keysHeld: 0, keysTotal: 0,
    stars: 0, starsTotal: 0, hearts: 3, score: 0,
    secondsLeft: 0, elapsed: 0, message: '', messageUntil: 0,
    trail: [], sparkles: [], finishedAt: 0, wonAll: false,
  };
}

export function loadLevel(run, index) {
  const level = buildLevel(index);
  run.levelIndex = index;
  run.level = level;
  run.keeper = { x: level.start.x, y: level.start.y, px: level.start.x,
                 py: level.start.y, face: 1, moving: false, hurtUntil: 0 };
  run.guardians = level.roosts.map((roost, i) => ({
    x: roost.x, y: roost.y, px: roost.x, py: roost.y,
    home: roost, stepAt: 0.6 + i * 0.35, blink: i * 1.7,
  }));
  run.keysHeld = 0;
  run.keysTotal = level.keys.length;
  run.keysLeft = level.keys.map((k) => ({ ...k, taken: false }));
  run.starsLeft = level.stars.map((s) => ({ ...s, taken: false }));
  run.secondsLeft = level.spec.seconds;
  run.trail = [];
  run.message = level.spec.name + ' — find ' + run.keysTotal + ' golden keys';
  run.messageUntil = run.elapsed + 3.2;
  return run;
}

export function startRun(run) {
  run.hearts = 3;
  run.score = 0;
  run.stars = 0;
  run.starsTotal = LEVELS.reduce((sum, l) => sum + l.stars, 0);
  run.wonAll = false;
  loadLevel(run, 0);
  run.screen = 'play';
  return run;
}

function cellOf(actor) {
  return { x: Math.round(actor.px), y: Math.round(actor.py) };
}

function canStep(level, x, y, dx, dy) {
  const cell = level.maze.at(x, y);
  if (dx === 1) return !cell.walls.e;
  if (dx === -1) return !cell.walls.w;
  if (dy === 1) return !cell.walls.s;
  if (dy === -1) return !cell.walls.n;
  return false;
}

// Move the keeper toward the held direction. The keeper only turns
// at cell centres, which keeps corners honest and readable.
export function moveKeeper(run, dir, dt) {
  const keeper = run.keeper;
  const speed = 4.6; // cells per second
  keeper.moving = false;
  if (!dir) return;
  const cell = cellOf(keeper);
  const nearCentre = Math.abs(keeper.px - cell.x) < 0.08 &&
                     Math.abs(keeper.py - cell.y) < 0.08;
  if (nearCentre && keeper.tx === undefined) {
    keeper.px = cell.x; keeper.py = cell.y;
    if (!canStep(run.level, cell.x, cell.y, dir.x, dir.y)) return;
    keeper.tx = cell.x + dir.x;
    keeper.ty = cell.y + dir.y;
  }
  if (keeper.tx === undefined) return;
  const dx = keeper.tx - keeper.px;
  const dy = keeper.ty - keeper.py;
  const step = Math.min(Math.hypot(dx, dy), speed * dt);
  if (step > 0) {
    const len = Math.hypot(dx, dy) || 1;
    keeper.px += (dx / len) * step;
    keeper.py += (dy / len) * step;
    keeper.moving = true;
    if (dx !== 0) keeper.face = Math.sign(dx);
  }
  if (Math.hypot(keeper.tx - keeper.px, keeper.ty - keeper.py) < 0.02) {
    keeper.px = keeper.tx; keeper.py = keeper.ty;
    keeper.x = keeper.tx; keeper.y = keeper.ty;
    keeper.tx = undefined;
    onEnterCell(run, keeper.x, keeper.y);
  }
}

function burst(run, x, y, colour) {
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    run.sparkles.push({ x, y, vx: Math.cos(angle) * 1.6,
                        vy: Math.sin(angle) * 1.6 - 0.6,
                        born: run.elapsed, colour });
  }
}

function onEnterCell(run, x, y) {
  run.trail.push({ x, y });
  if (run.trail.length > 90) run.trail.shift();
  for (const key of run.keysLeft) {
    if (!key.taken && key.x === x && key.y === y) {
      key.taken = true;
      run.keysHeld++;
      run.score += 150;
      burst(run, x, y, '#f5b301');
      run.message = run.keysHeld >= run.keysTotal
        ? 'The golden gate is open — run for it!'
        : 'Key ' + run.keysHeld + ' of ' + run.keysTotal + ' — keep going';
      run.messageUntil = run.elapsed + 2.6;
    }
  }
  for (const star of run.starsLeft) {
    if (!star.taken && star.x === x && star.y === y) {
      star.taken = true;
      run.stars++;
      run.score += 40;
      burst(run, x, y, '#ff7ab6');
    }
  }
  const gate = run.level.gate;
  if (x === gate.x && y === gate.y) {
    if (run.keysHeld >= run.keysTotal) finishLevel(run);
    else {
      run.message = 'Locked! ' + (run.keysTotal - run.keysHeld) +
                    ' more key' + (run.keysTotal - run.keysHeld > 1 ? 's' : '');
      run.messageUntil = run.elapsed + 2.2;
    }
  }
}

function finishLevel(run) {
  run.score += 300 + Math.round(run.secondsLeft) * 5;
  burst(run, run.level.gate.x, run.level.gate.y, '#ffd94d');
  if (run.levelIndex + 1 >= LEVELS.length) {
    run.wonAll = true;
    run.screen = 'victory';
    run.finishedAt = run.elapsed;
  } else {
    loadLevel(run, run.levelIndex + 1);
    run.message = 'Level ' + (run.levelIndex + 1) + ' — ' +
                  run.level.spec.name;
    run.messageUntil = run.elapsed + 3;
  }
}

// Guardians hunt by walking distance: each step they pick the open
// neighbour closest to the keeper, but they move slower than the
// keeper and pause to blink, so a clever loop always shakes them.
export function moveGuardians(run, dt) {
  const keeperCell = cellOf(run.keeper);
  const dist = distancesFrom(run.level.maze, keeperCell.x, keeperCell.y);
  const cols = run.level.maze.cols;
  for (const owl of run.guardians) {
    if (owl.tx !== undefined) {
      const dx = owl.tx - owl.px, dy = owl.ty - owl.py;
      const len = Math.hypot(dx, dy);
      const step = Math.min(len, 2.1 * dt);
      if (len > 0) { owl.px += (dx / len) * step; owl.py += (dy / len) * step; }
      if (len - step < 0.02) {
        owl.px = owl.tx; owl.py = owl.ty;
        owl.x = owl.tx; owl.y = owl.ty; owl.tx = undefined;
      }
      continue;
    }
    owl.stepAt -= dt;
    if (owl.stepAt > 0) continue;
    owl.stepAt = 0.52;
    const options = neighboursOf(run.level.maze, owl.x, owl.y)
      .sort((a, b) => dist[a.y * cols + a.x] - dist[b.y * cols + b.x]);
    if (options.length) { owl.tx = options[0].x; owl.ty = options[0].y; }
  }
}

export function tickWorld(run, dir, dt) {
  if (run.screen !== 'play') return;
  run.elapsed += dt;
  run.secondsLeft -= dt;
  moveKeeper(run, dir, dt);
  moveGuardians(run, dt);
  run.sparkles = run.sparkles.filter((s) => run.elapsed - s.born < 0.8);
  for (const s of run.sparkles) { s.x += s.vx * dt; s.y += s.vy * dt; }
  const keeper = run.keeper;
  for (const owl of run.guardians) {
    const close = Math.hypot(owl.px - keeper.px, owl.py - keeper.py) < 0.55;
    if (close && run.elapsed > keeper.hurtUntil) {
      run.hearts--;
      keeper.hurtUntil = run.elapsed + 1.6;
      burst(run, keeper.px, keeper.py, '#e5484d');
      run.message = run.hearts > 0
        ? 'The owl guardian bumped your lantern!'
        : 'Your lantern went out…';
      run.messageUntil = run.elapsed + 2.4;
      owl.px = owl.home.x; owl.py = owl.home.y;
      owl.x = owl.home.x; owl.y = owl.home.y; owl.tx = undefined;
      if (run.hearts <= 0) { run.screen = 'defeat'; run.finishedAt = run.elapsed; }
    }
  }
  if (run.secondsLeft <= 0 && run.screen === 'play') {
    run.secondsLeft = 0;
    run.screen = 'defeat';
    run.finishedAt = run.elapsed;
  }
}
