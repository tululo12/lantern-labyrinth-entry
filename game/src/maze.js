// maze.js — seeded maze generation and the three garden levels.
// A level is a grid of cells; each cell knows which of its four
// hedge walls still stand. Carving uses a recursive backtracker,
// then a few extra loops are knocked through so a chase always
// has an escape route instead of a single dead corridor.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LEVELS = [
  { name: 'Dawn Garden', cols: 15, rows: 11, keys: 2, stars: 6,
    guardians: 1, seconds: 95, seed: 1201 },
  { name: 'Firefly Court', cols: 19, rows: 13, keys: 3, stars: 9,
    guardians: 2, seconds: 120, seed: 1202 },
  { name: 'The Golden Hedge', cols: 23, rows: 15, keys: 3, stars: 12,
    guardians: 3, seconds: 145, seed: 1203 },
];

const DIRS = [
  { dx: 0, dy: -1, wall: 'n', opposite: 's' },
  { dx: 1, dy: 0, wall: 'e', opposite: 'w' },
  { dx: 0, dy: 1, wall: 's', opposite: 'n' },
  { dx: -1, dy: 0, wall: 'w', opposite: 'e' },
];

export function carveMaze(cols, rows, seed) {
  const rand = mulberry32(seed);
  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      cells.push({ x, y, walls: { n: true, e: true, s: true, w: true },
                   seen: false });
    }
  }
  const at = (x, y) => cells[y * cols + x];
  const stack = [at(0, rows - 1)];
  stack[0].seen = true;
  while (stack.length) {
    const cell = stack[stack.length - 1];
    const options = DIRS.filter((d) => {
      const nx = cell.x + d.dx, ny = cell.y + d.dy;
      return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !at(nx, ny).seen;
    });
    if (!options.length) { stack.pop(); continue; }
    const dir = options[Math.floor(rand() * options.length)];
    const next = at(cell.x + dir.dx, cell.y + dir.dy);
    cell.walls[dir.wall] = false;
    next.walls[dir.opposite] = false;
    next.seen = true;
    stack.push(next);
  }
  return { cols, rows, cells, at, rand };
}

// Knock a handful of extra openings through interior hedges so the
// garden has loops: being chased into a corner should be a mistake,
// never a certainty. Outer walls always stay shut.
export function openLoops(maze, count) {
  const { cols, rows, at, rand } = maze;
  let opened = 0, guard = 0;
  while (opened < count && guard++ < 400) {
    const x = Math.floor(rand() * cols);
    const y = Math.floor(rand() * rows);
    const dir = DIRS[Math.floor(rand() * DIRS.length)];
    const nx = x + dir.dx, ny = y + dir.dy;
    if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
    if (!at(x, y).walls[dir.wall]) continue;
    at(x, y).walls[dir.wall] = false;
    at(nx, ny).walls[dir.opposite] = false;
    opened++;
  }
  return opened;
}

// Breadth-first distances from one cell, through open hedges only.
// Used to place keys far from the start and to steer the guardians.
export function distancesFrom(maze, sx, sy) {
  const { cols, rows, at } = maze;
  const dist = new Array(cols * rows).fill(-1);
  const queue = [[sx, sy]];
  dist[sy * cols + sx] = 0;
  while (queue.length) {
    const [x, y] = queue.shift();
    for (const dir of DIRS) {
      if (at(x, y).walls[dir.wall]) continue;
      const nx = x + dir.dx, ny = y + dir.dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      if (dist[ny * cols + nx] !== -1) continue;
      dist[ny * cols + nx] = dist[y * cols + x] + 1;
      queue.push([nx, ny]);
    }
  }
  return dist;
}

export function neighboursOf(maze, x, y) {
  const out = [];
  for (const dir of DIRS) {
    if (maze.at(x, y).walls[dir.wall]) continue;
    out.push({ x: x + dir.dx, y: y + dir.dy });
  }
  return out;
}

// Pick spread-out far cells for keys, stars and guardian roosts:
// sort by walking distance from the start, then take cells that are
// also far from everything already chosen, so no two prizes huddle.
export function pickFarCells(maze, dist, count, taken) {
  const { cols, rows, rand } = maze;
  const pool = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const d = dist[y * cols + x];
      if (d > 4) pool.push({ x, y, d, jitter: rand() * 6 });
    }
  }
  pool.sort((a, b) => (b.d + b.jitter) - (a.d + a.jitter));
  const chosen = [];
  for (const cell of pool) {
    if (chosen.length >= count) break;
    const clash = [...taken, ...chosen].some(
      (c) => Math.abs(c.x - cell.x) + Math.abs(c.y - cell.y) < 4);
    if (!clash) chosen.push({ x: cell.x, y: cell.y });
  }
  return chosen;
}

export function buildLevel(index) {
  const spec = LEVELS[index];
  const maze = carveMaze(spec.cols, spec.rows, spec.seed);
  openLoops(maze, Math.floor(spec.cols * spec.rows / 14));
  const start = { x: 0, y: spec.rows - 1 };
  const gate = { x: spec.cols - 1, y: 0 };
  const dist = distancesFrom(maze, start.x, start.y);
  const keys = pickFarCells(maze, dist, spec.keys, [start, gate]);
  const stars = pickFarCells(maze, dist, spec.stars, [start, gate, ...keys]);
  const roosts = pickFarCells(maze, dist, spec.guardians,
                              [start, gate, ...keys]);
  return { spec, maze, start, gate, keys, stars, roosts, dist };
}
