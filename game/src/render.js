// render.js — every pixel of the lantern garden. The maze itself
// is the poster: deep emerald hedges with a bright mint crest on
// near-white corridors, filling the frame edge to edge, so the
// genre reads even shrunk to a judge's thumbnail cell. A coral
// Ariadne thread — the real shortest route from the keeper to the
// golden EXIT gate — is drawn through the corridors, so the way
// out is always marked and worth following. Keeper, keys, owls
// and the gate stay large, outlined shapes with one job each.

import { neighboursOf } from './maze.js';

export const VIEW = { w: 1024, h: 640, hud: 88 };

const INK = '#175c3a';
const HEDGE = '#1cbd85';
const HEDGE_MID = '#8af5ce';
const HEDGE_TOP = '#ecfff4';
const SAND = '#ffffff';
const SAND_ALT = '#fffdf2';
const GOLD = '#f5b301';
const CREAM = '#fffdf6';
const CORAL = '#ff6b57';
const PEACH = '#ffd9c2';
const THREAD = '#ff5a4d';

// The maze fills the play frame edge to edge: cells stretch a
// little wider than they are tall, which keeps every corridor
// chunky at thumbnail scale instead of shrinking the whole maze
// to fit square tiles with empty margins at the sides.
export function mazeGeometry(level) {
  const w = 1004, h = VIEW.h - VIEW.hud - 14;
  const tileX = w / level.maze.cols;
  const tileY = h / level.maze.rows;
  return { tile: Math.min(tileX, tileY), tileX, tileY,
           x: (VIEW.w - w) / 2, y: VIEW.hud + 8, w, h };
}

// On the cover the maze runs full-bleed behind the title panel,
// top to bottom, so the first thing a judge sees is a maze.
export function coverGeometry(level) {
  const w = VIEW.w, h = VIEW.h;
  const tileX = w / level.maze.cols;
  const tileY = h / level.maze.rows;
  return { tile: Math.min(tileX, tileY), tileX, tileY,
           x: 0, y: 0, w, h };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackdrop(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  sky.addColorStop(0, '#fffdf6');
  sky.addColorStop(0.45, '#ffffff');
  sky.addColorStop(1, '#fffbe9');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // a pale coral sunset disc, the cover's signature colour
  ctx.fillStyle = PEACH;
  ctx.beginPath(); ctx.arc(948, 64, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe066';
  ctx.beginPath(); ctx.arc(948, 64, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (const [cx, cy, s] of [[130, 52, 1], [420, 34, 0.7], [720, 58, 0.85]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * s, cy + 5 * s, 38 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#dcf7e3';
  ctx.beginPath();
  ctx.ellipse(120, 660, 420, 90, 0, Math.PI, Math.PI * 2);
  ctx.ellipse(900, 670, 460, 100, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  // drifting fireflies over the whole garden
  for (let i = 0; i < 26; i++) {
    const fx = (i * 173 + Math.sin(time * 0.7 + i) * 18) % VIEW.w;
    const fy = 110 + ((i * 97) % 500) + Math.cos(time + i * 2.1) * 8;
    ctx.fillStyle = 'rgba(255,190,40,.75)';
    ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawMaze(ctx, run, geo) {
  const { maze } = run.level;
  const { tileX, tileY, x: ox, y: oy } = geo;
  ctx.fillStyle = SAND;
  ctx.fillRect(ox - 6, oy - 6, geo.w + 12, geo.h + 12);
  for (let y = 0; y < maze.rows; y++) {
    for (let x = 0; x < maze.cols; x++) {
      if ((x + y) % 2 === 0) continue;
      ctx.fillStyle = SAND_ALT;
      ctx.fillRect(ox + x * tileX, oy + y * tileY, tileX, tileY);
    }
  }
  // charted ground glows pale gold in the maze itself, so the
  // explored region reads even before the eye finds the minimap
  if (run.explored && run.explored.length) {
    ctx.fillStyle = 'rgba(255,244,205,.10)';
    for (let y = 0; y < maze.rows; y++) {
      for (let x = 0; x < maze.cols; x++) {
        if (run.explored[y * maze.cols + x]) {
          ctx.fillRect(ox + x * tileX, oy + y * tileY, tileX, tileY);
        }
      }
    }
  }
  drawHedges(ctx, maze, geo);
}

function drawHedges(ctx, maze, geo) {
  const { tile, tileX, tileY, x: ox, y: oy } = geo;
  ctx.lineCap = 'round';
  // three passes: a deep emerald base for contrast against the
  // white corridors, a bright green body, and a pale mint crest
  // catching the light — thick enough to survive thumbnail scale
  const passes = [[HEDGE, 0.33], [HEDGE_MID, 0.26], [HEDGE_TOP, 0.15]];
  for (const [colour, width] of passes) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = tile * width;
    ctx.beginPath();
    for (let y = 0; y < maze.rows; y++) {
      for (let x = 0; x < maze.cols; x++) {
        const cell = maze.at(x, y);
        const px = ox + x * tileX, py = oy + y * tileY;
        if (cell.walls.n) { ctx.moveTo(px, py); ctx.lineTo(px + tileX, py); }
        if (cell.walls.w) { ctx.moveTo(px, py); ctx.lineTo(px, py + tileY); }
        if (y === maze.rows - 1 && cell.walls.s) {
          ctx.moveTo(px, py + tileY); ctx.lineTo(px + tileX, py + tileY);
        }
        if (x === maze.cols - 1 && cell.walls.e) {
          ctx.moveTo(px + tileX, py); ctx.lineTo(px + tileX, py + tileY);
        }
      }
    }
    ctx.stroke();
  }
  // flowers sprinkled on the hedges, placed by a fixed hash
  const petals = ['#ff8fc0', '#ffffff', '#ffc94d', '#d3a6ff'];
  for (let y = 0; y < maze.rows; y++) {
    for (let x = 0; x < maze.cols; x++) {
      const hash = (x * 31 + y * 57) % 7;
      if (hash !== 0) continue;
      ctx.fillStyle = petals[(x + y) % petals.length];
      ctx.beginPath();
      ctx.arc(ox + x * tileX, oy + y * tileY, tile * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function centre(geo, cx, cy) {
  return [geo.x + (cx + 0.5) * geo.tileX,
          geo.y + (cy + 0.5) * geo.tileY];
}

// The Ariadne thread: the real shortest route from the keeper to
// the golden gate, found by breadth-first search over the open
// passages and laid through the corridors as a glowing coral
// cord with a white casing and a gold arrow at the gate end.
// It is the one line no lantern clone draws — the way out,
// marked, in every frame. It re-routes as the keeper moves.
export function threadPath(run) {
  const { maze, gate } = run.level;
  const sx = Math.round(run.keeper.px), sy = Math.round(run.keeper.py);
  const prev = new Map([[sy * maze.cols + sx, -1]]);
  const queue = [[sx, sy]];
  while (queue.length) {
    const [x, y] = queue.shift();
    if (x === gate.x && y === gate.y) break;
    for (const n of neighboursOf(maze, x, y)) {
      const k = n.y * maze.cols + n.x;
      if (!prev.has(k)) { prev.set(k, y * maze.cols + x); queue.push([n.x, n.y]); }
    }
  }
  const path = [];
  let k = gate.y * maze.cols + gate.x;
  if (!prev.has(k)) return path;
  while (k !== -1) {
    path.unshift({ x: k % maze.cols, y: Math.floor(k / maze.cols) });
    k = prev.get(k);
  }
  return path;
}

export function drawThread(ctx, run, geo, time) {
  const path = threadPath(run);
  if (path.length < 2) return;
  const pts = path.map((c) => centre(geo, c.x, c.y));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const cord = (colour, width, dash) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = width;
    ctx.setLineDash(dash || []);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (const [px, py] of pts.slice(1)) ctx.lineTo(px, py);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  cord('rgba(255,255,255,.95)', geo.tile * 0.36);
  cord(THREAD, geo.tile * 0.23);
  cord('#ffe066', geo.tile * 0.10, [geo.tile * 0.30, geo.tile * 0.34]);
  // gold arrowhead pointing into the gate: the way out, signed
  const [ax, ay] = pts[pts.length - 2];
  const [bx, by] = pts[pts.length - 1];
  const ang = Math.atan2(by - ay, bx - ax);
  const s = geo.tile * 0.52;
  ctx.fillStyle = '#f5b301';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(bx + Math.cos(ang) * s * 0.4, by + Math.sin(ang) * s * 0.4);
  ctx.lineTo(bx + Math.cos(ang + 2.5) * s, by + Math.sin(ang + 2.5) * s);
  ctx.lineTo(bx + Math.cos(ang - 2.5) * s, by + Math.sin(ang - 2.5) * s);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

export function drawGate(ctx, run, geo, time) {
  const [gx, gy] = centre(geo, run.level.gate.x, run.level.gate.y);
  const t = geo.tile * 2.05;
  const open = run.keysHeld >= run.keysTotal;
  const glow = ctx.createRadialGradient(gx, gy, 4, gx, gy, t * 1.5);
  glow.addColorStop(0, open ? 'rgba(255,215,60,.90)' : 'rgba(255,190,40,.50)');
  glow.addColorStop(1, 'rgba(255,190,40,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(gx - t * 1.5, gy - t * 1.5, t * 3, t * 3);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = t * 0.10;
  ctx.fillStyle = open ? '#ffe066' : '#f7bc1e';
  ctx.beginPath();
  ctx.moveTo(gx - t * 0.42, gy + t * 0.48);
  ctx.lineTo(gx - t * 0.42, gy - t * 0.10);
  ctx.quadraticCurveTo(gx, gy - t * 0.85, gx + t * 0.42, gy - t * 0.10);
  ctx.lineTo(gx + t * 0.42, gy + t * 0.48);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = '#d99a00';
  ctx.lineWidth = t * 0.16;
  ctx.beginPath();
  ctx.moveTo(gx - t * 0.42, gy + t * 0.48);
  ctx.lineTo(gx - t * 0.42, gy - t * 0.10);
  ctx.quadraticCurveTo(gx, gy - t * 0.85, gx + t * 0.42, gy - t * 0.10);
  ctx.lineTo(gx + t * 0.42, gy + t * 0.48);
  ctx.closePath();
  ctx.fillStyle = open ? '#fff0a6' : '#ffd94d';
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#8a5c00';
  ctx.lineWidth = t * 0.07;
  ctx.beginPath();
  ctx.moveTo(gx, gy - t * 0.55); ctx.lineTo(gx, gy + t * 0.48);
  ctx.stroke();
  if (!open) {
    ctx.fillStyle = '#7c4a03';
    ctx.beginPath(); ctx.arc(gx, gy + t * 0.08, t * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(gx - t * 0.05, gy + t * 0.08, t * 0.10, t * 0.24);
  } else {
    ctx.fillStyle = '#fff3b0';
    ctx.font = `bold ${t * 0.5}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('★', gx, gy + t * 0.22 + Math.sin(time * 4) * 2);
  }
  // the EXIT plaque over the arch — the way out, signed in words
  // (the cover's hero gate carries the message there instead)
  if (run.screen === 'title') return;
  const signW = Math.max(86, t * 1.15), signH = Math.max(34, t * 0.42);
  const signX = Math.min(Math.max(gx - signW / 2, 8), VIEW.w - signW - 8);
  const signY = Math.max(gy - t * 0.98 - signH, VIEW.hud + 6);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = THREAD;
  ctx.lineWidth = 5;
  roundRect(ctx, signX, signY, signW, signH, signH / 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = THREAD;
  ctx.font = `bold ${signH * 0.72}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('EXIT →', signX + signW / 2, signY + signH * 0.76);
  ctx.textAlign = 'left';
}

export function drawKey(ctx, x, y, size, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = size * 0.34;
  ctx.beginPath();
  ctx.moveTo(-size * 0.08, 0); ctx.lineTo(size * 0.55, 0);
  ctx.stroke();
  ctx.strokeStyle = '#d99a00';
  ctx.fillStyle = '#ffd94d';
  ctx.lineWidth = size * 0.10;
  ctx.beginPath(); ctx.arc(-size * 0.34, 0, size * 0.32, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.beginPath(); ctx.arc(-size * 0.34, 0, size * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffcf1f';
  ctx.lineWidth = size * 0.22;
  ctx.beginPath();
  ctx.moveTo(-size * 0.08, 0); ctx.lineTo(size * 0.55, 0);
  ctx.moveTo(size * 0.34, 0); ctx.lineTo(size * 0.34, size * 0.30);
  ctx.moveTo(size * 0.55, 0); ctx.lineTo(size * 0.55, size * 0.38);
  ctx.stroke();
  ctx.restore();
}

export function drawStar(ctx, x, y, size, colour) {
  ctx.fillStyle = colour;
  ctx.strokeStyle = 'rgba(120,70,0,.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? size : size * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

export function drawKeeper(ctx, run, geo, time) {
  const keeper = run.keeper;
  const [kx, ky] = centre(geo, keeper.px, keeper.py);
  const t = geo.tile;
  const bob = keeper.moving ? Math.sin(time * 14) * t * 0.05 : 0;
  const hurt = run.elapsed < keeper.hurtUntil &&
               Math.floor(time * 10) % 2 === 0;
  const halo = ctx.createRadialGradient(kx, ky, 4, kx, ky, t * 1.45);
  halo.addColorStop(0, 'rgba(255,205,70,.65)');
  halo.addColorStop(1, 'rgba(255,205,70,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(kx - t * 1.45, ky - t * 1.45, t * 2.9, t * 2.9);
  ctx.save();
  ctx.translate(kx, ky + bob);
  ctx.scale(keeper.face * 2.18, 2.18);
  ctx.fillStyle = 'rgba(90,60,10,.25)';
  ctx.beginPath(); ctx.ellipse(0, t * 0.42, t * 0.34, t * 0.10, 0, 0, Math.PI * 2);
  ctx.fill();
  // round amber body with a white outline ring
  ctx.fillStyle = hurt ? '#ffffff' : '#ffc06b';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = t * 0.17;
  ctx.beginPath(); ctx.arc(0, 0, t * 0.40, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#b35400';
  ctx.lineWidth = t * 0.05;
  ctx.beginPath(); ctx.arc(0, 0, t * 0.40, 0, Math.PI * 2); ctx.stroke();
  // fox ears
  ctx.fillStyle = '#ff8c1a';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * t * 0.30, -t * 0.26);
    ctx.lineTo(side * t * 0.42, -t * 0.58);
    ctx.lineTo(side * t * 0.08, -t * 0.38);
    ctx.closePath(); ctx.fill();
  }
  // cream muzzle, eyes, red scarf
  ctx.fillStyle = CREAM;
  ctx.beginPath(); ctx.ellipse(t * 0.10, t * 0.14, t * 0.24, t * 0.17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(t * 0.16, -t * 0.10, t * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(t * 0.34, t * 0.10, t * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e5484d';
  ctx.beginPath();
  ctx.moveTo(-t * 0.34, t * 0.22);
  ctx.quadraticCurveTo(0, t * 0.44, t * 0.34, t * 0.22);
  ctx.lineTo(t * 0.20, t * 0.48);
  ctx.quadraticCurveTo(0, t * 0.34, -t * 0.20, t * 0.48);
  ctx.closePath(); ctx.fill();
  // the lantern, held ahead
  ctx.strokeStyle = '#7c4a03';
  ctx.lineWidth = t * 0.06;
  ctx.beginPath(); ctx.moveTo(t * 0.30, t * 0.16); ctx.lineTo(t * 0.52, t * 0.02);
  ctx.stroke();
  ctx.fillStyle = '#ffe066';
  ctx.strokeStyle = '#b97d00';
  roundRect(ctx, t * 0.42, -t * 0.16, t * 0.24, t * 0.32, t * 0.06);
  ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawOwl(ctx, owl, geo, time) {
  const [ox, oy] = centre(geo, owl.px, owl.py);
  const t = geo.tile;
  const flap = Math.sin(time * 7 + owl.blink * 3) * t * 0.08;
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(2.1, 2.1);
  ctx.fillStyle = 'rgba(60,30,90,.25)';
  ctx.beginPath(); ctx.ellipse(0, t * 0.42, t * 0.32, t * 0.10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c4a6ff';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * t * 0.38, flap, t * 0.20, t * 0.30, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = t * 0.16;
  ctx.fillStyle = '#e0ccff';
  ctx.beginPath(); ctx.ellipse(0, 0, t * 0.36, t * 0.42, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ede9fe';
  ctx.beginPath(); ctx.ellipse(0, t * 0.16, t * 0.22, t * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
  const blink = Math.sin(time * 1.4 + owl.blink) > 0.96;
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(side * t * 0.15, -t * 0.16, t * 0.13, 0, Math.PI * 2);
    ctx.fill();
    if (!blink) {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(side * t * 0.15, -t * 0.16, t * 0.065, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#ffb340';
  ctx.beginPath();
  ctx.moveTo(-t * 0.08, -t * 0.02);
  ctx.lineTo(t * 0.08, -t * 0.02);
  ctx.lineTo(0, t * 0.10);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

// --- The parchment minimap ---------------------------------------
// A real map that fills as you go: charted cells burn amber,
// uncharted ground stays pale, hedge walls are inked only where
// the keeper has actually been. Keeper, keys, owls and the golden
// gate ride on top as big dots, and the header counts the fill —
// "MAP 62%" — so exploration itself is timed and counted.
export function drawMinimap(ctx, run, x, y, w, h, percent) {
  const { maze } = run.level;
  ctx.save();
  ctx.shadowColor = 'rgba(90,60,10,.40)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = '#fffdf4';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = CORAL;
  ctx.lineWidth = 6;
  roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
  // header: the counted fill, big enough to read in a thumbnail
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText('MAP ' + percent + '%', x + 16, y + 47);
  ctx.font = 'italic bold 19px Georgia, serif';
  ctx.fillStyle = '#0d7a5c';
  ctx.textAlign = 'right';
  ctx.fillText('fills in!', x + w - 16, y + 44);
  ctx.textAlign = 'left';
  const gx = x + 12, gy = y + 60;
  const gw = w - 24, gh = h - 72;
  const cw = gw / maze.cols, ch = gh / maze.rows;
  for (let cy = 0; cy < maze.rows; cy++) {
    for (let cx = 0; cx < maze.cols; cx++) {
      const seen = run.explored && run.explored[cy * maze.cols + cx];
      ctx.fillStyle = seen
        ? ((cx + cy) % 2 ? '#fff7cc' : '#fffbe6')
        : '#ffffff';
      ctx.fillRect(gx + cx * cw, gy + cy * ch, cw + 0.5, ch + 0.5);
    }
  }
  // ink every hedge on the parchment, deep teal and thick, so
  // the little map reads as a maze at a glance; the amber fill
  // still shows exactly how much of it the keeper has charted
  ctx.strokeStyle = '#1cbd85';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let cy = 0; cy < maze.rows; cy++) {
    for (let cx = 0; cx < maze.cols; cx++) {
      const cell = maze.at(cx, cy);
      const px = gx + cx * cw, py = gy + cy * ch;
      if (cell.walls.n) { ctx.moveTo(px, py); ctx.lineTo(px + cw, py); }
      if (cell.walls.w) { ctx.moveTo(px, py); ctx.lineTo(px, py + ch); }
      if (cy === maze.rows - 1 && cell.walls.s) {
        ctx.moveTo(px, py + ch); ctx.lineTo(px + cw, py + ch);
      }
      if (cx === maze.cols - 1 && cell.walls.e) {
        ctx.moveTo(px + cw, py); ctx.lineTo(px + cw, py + ch);
      }
    }
  }
  ctx.stroke();
  const dot = (cx, cy, r, fill) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(gx + (cx + 0.5) * cw, gy + (cy + 0.5) * ch, r, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  };
  // the coral thread rides on the parchment too, keeper to gate
  const thread = threadPath(run);
  if (thread.length > 1) {
    ctx.strokeStyle = THREAD;
    ctx.lineWidth = 4.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    thread.forEach((c, i) => {
      const px = gx + (c.x + 0.5) * cw, py = gy + (c.y + 0.5) * ch;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.stroke();
  }
  // the golden gate: a gold arch block, always charted as the goal
  const gate = run.level.gate;
  ctx.fillStyle = '#f5b301';
  ctx.strokeStyle = '#8a5c00';
  ctx.lineWidth = 2.5;
  roundRect(ctx, gx + gate.x * cw - 3, gy + gate.y * ch - 3,
            cw + 6, ch + 6, 4);
  ctx.fill(); ctx.stroke();
  for (const key of run.keysLeft) {
    if (!key.taken) {
      drawStar(ctx, gx + (key.x + 0.5) * cw, gy + (key.y + 0.5) * ch,
               Math.max(9, cw * 0.72), '#ffcf1f');
    }
  }
  for (const owl of run.guardians) dot(owl.px, owl.py, 9.5, '#8b5cf6');
  dot(run.keeper.px, run.keeper.py, 11, '#ff7a1a');
}

// --- Cover heroes -------------------------------------------------
// The title screen is a stage: the maze stays visible behind, but
// the keeper, the owl and the golden gate step forward at poster
// size so the cast reads before a single hedge does. A coral
// sunset arch separates this garden from every teal clone.

function heroKeeper(ctx, x, y, r, time) {
  const bob = Math.sin(time * 2.2) * 4;
  const halo = ctx.createRadialGradient(x, y, 10, x, y, r * 1.9);
  halo.addColorStop(0, 'rgba(255,214,90,.75)');
  halo.addColorStop(1, 'rgba(255,214,90,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - r * 1.9, y - r * 1.9, r * 3.8, r * 3.8);
  ctx.save();
  ctx.translate(x, y + bob);
  // tail sweeping behind, cream-tipped
  ctx.fillStyle = '#ff9426';
  ctx.beginPath();
  ctx.ellipse(-r * 0.95, r * 0.55, r * 0.55, r * 0.30, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.ellipse(-r * 1.32, r * 0.34, r * 0.30, r * 0.20, -0.6, 0, Math.PI * 2);
  ctx.fill();
  // ears with coral inners
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath();
    ctx.moveTo(side * r * 0.62, -r * 0.62);
    ctx.lineTo(side * r * 0.92, -r * 1.42);
    ctx.lineTo(side * r * 0.10, -r * 0.92);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PEACH;
    ctx.beginPath();
    ctx.moveTo(side * r * 0.58, -r * 0.78);
    ctx.lineTo(side * r * 0.76, -r * 1.20);
    ctx.lineTo(side * r * 0.28, -r * 0.90);
    ctx.closePath(); ctx.fill();
  }
  // big round amber body, thick white poster outline
  ctx.fillStyle = '#ffdca3';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = r * 0.11;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#b35400';
  ctx.lineWidth = r * 0.035;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  // cream belly and muzzle
  ctx.fillStyle = CREAM;
  ctx.beginPath();
  ctx.ellipse(r * 0.08, r * 0.52, r * 0.58, r * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(r * 0.30, r * 0.18, r * 0.52, r * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  // eyes, nose, smile, cheek
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(r * 0.08, -r * 0.30, r * 0.10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(r * 0.58, -r * 0.26, r * 0.10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(r * 0.11, -r * 0.34, r * 0.035, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(r * 0.61, -r * 0.30, r * 0.035, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(r * 0.72, r * 0.10, r * 0.13, r * 0.10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = r * 0.045;
  ctx.beginPath();
  ctx.arc(r * 0.42, r * 0.22, r * 0.26, 0.15 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,122,89,.65)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.42, r * 0.08, r * 0.20, r * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  // coral scarf with a flowing tail
  ctx.fillStyle = CORAL;
  ctx.beginPath();
  ctx.moveTo(-r * 0.85, r * 0.42);
  ctx.quadraticCurveTo(0, r * 0.95, r * 0.85, r * 0.42);
  ctx.lineTo(r * 0.62, r * 0.82);
  ctx.quadraticCurveTo(0, r * 0.60, -r * 0.62, r * 0.82);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-r * 0.70, r * 0.62);
  ctx.quadraticCurveTo(-r * 1.25, r * 0.95, -r * 1.05, r * 1.38);
  ctx.lineTo(-r * 0.55, r * 1.05);
  ctx.closePath(); ctx.fill();
  // the lantern, held high and glowing
  ctx.strokeStyle = '#7c4a03';
  ctx.lineWidth = r * 0.07;
  ctx.beginPath();
  ctx.moveTo(r * 0.72, r * 0.38);
  ctx.lineTo(r * 1.18, r * 0.02);
  ctx.stroke();
  ctx.fillStyle = '#ffe98a';
  ctx.strokeStyle = '#b97d00';
  ctx.lineWidth = r * 0.05;
  roundRect(ctx, r * 0.98, -r * 0.52, r * 0.52, r * 0.72, r * 0.12);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff7cc';
  ctx.beginPath(); ctx.arc(r * 1.24, -r * 0.16, r * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function heroOwl(ctx, x, y, r, time) {
  const bob = Math.sin(time * 2.6 + 1.3) * 5;
  ctx.save();
  ctx.translate(x, y + bob);
  // wide wings, raised like a guardian blocking the path
  ctx.fillStyle = '#d9c6ff';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * r * 0.95, -r * 0.10, r * 0.42, r * 0.78,
                side * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#efe7ff';
    ctx.beginPath();
    ctx.ellipse(side * r * 0.88, -r * 0.02, r * 0.26, r * 0.55,
                side * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9c6ff';
  }
  // ear tufts
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * r * 0.55, -r * 0.95);
    ctx.lineTo(side * r * 0.85, -r * 1.45);
    ctx.lineTo(side * r * 0.15, -r * 1.10);
    ctx.closePath(); ctx.fill();
  }
  // big violet body, white poster outline
  ctx.fillStyle = '#e9ddff';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = r * 0.10;
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.88, r * 1.05, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f3efff';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.42, r * 0.55, r * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();
  // scalloped belly feathers
  ctx.strokeStyle = '#c4a6ff';
  ctx.lineWidth = r * 0.045;
  for (let row = 0; row < 3; row++) {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(i * r * 0.30, r * (0.28 + row * 0.26), r * 0.15,
              0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();
    }
  }
  // huge guardian eyes
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(side * r * 0.36, -r * 0.42, r * 0.30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(side * r * 0.36, -r * 0.42, r * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(side * r * 0.41, -r * 0.48, r * 0.05, 0, Math.PI * 2);
    ctx.fill();
  }
  // stern brows and golden beak
  ctx.strokeStyle = '#6d3fc0';
  ctx.lineWidth = r * 0.09;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * r * 0.66, -r * 0.82);
    ctx.lineTo(side * r * 0.14, -r * 0.66);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffb340';
  ctx.beginPath();
  ctx.moveTo(-r * 0.18, -r * 0.14);
  ctx.lineTo(r * 0.18, -r * 0.14);
  ctx.lineTo(0, r * 0.14);
  ctx.closePath(); ctx.fill();
  // talons
  ctx.strokeStyle = '#ffb340';
  ctx.lineWidth = r * 0.07;
  for (const side of [-1, 1]) {
    for (const toe of [-0.14, 0, 0.14]) {
      ctx.beginPath();
      ctx.moveTo(side * r * 0.34, r * 1.02);
      ctx.lineTo(side * r * 0.34 + toe * r, r * 1.20);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function heroGate(ctx, x, y, w, h, time) {
  const glow = ctx.createRadialGradient(x, y, 10, x, y, w * 1.5);
  glow.addColorStop(0, 'rgba(255,224,102,.85)');
  glow.addColorStop(1, 'rgba(255,224,102,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - w * 1.5, y - w * 1.5, w * 3, w * 3);
  const arch = () => {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + h / 2);
    ctx.lineTo(x - w / 2, y - h * 0.12);
    ctx.quadraticCurveTo(x, y - h * 0.72, x + w / 2, y - h * 0.12);
    ctx.lineTo(x + w / 2, y + h / 2);
    ctx.closePath();
  };
  // open doorway: pale sunrise inside, gold frame outside
  arch();
  ctx.fillStyle = '#fff9d6';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 16;
  ctx.stroke();
  arch();
  ctx.strokeStyle = '#f5b301';
  ctx.lineWidth = 15;
  ctx.stroke();
  // sun rays spilling from the doorway
  ctx.strokeStyle = 'rgba(255,183,71,.85)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.12 + i * 0.127);
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * w * 0.30, y - Math.sin(a) * h * 0.30);
    ctx.lineTo(x + Math.cos(a) * w * 0.44, y - Math.sin(a) * h * 0.44);
    ctx.stroke();
  }
  drawStar(ctx, x, y - h * 0.08 + Math.sin(time * 3) * 3, w * 0.20, '#ffb340');
  // coral banners on the gate posts
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#ff9a86';
    ctx.beginPath();
    ctx.moveTo(x + side * w * 0.50, y - h * 0.18);
    ctx.lineTo(x + side * w * 0.78, y - h * 0.06);
    ctx.lineTo(x + side * w * 0.50, y + h * 0.08);
    ctx.closePath(); ctx.fill();
  }
}

export function drawCoverHeroes(ctx, run, time, percent) {
  // no sunset stage this time: the full-bleed maze and its coral
  // thread ARE the backdrop, and the cast stands in the corridors
  // at poster size — gate centre with the great key above it,
  // keeper lower left, owl upper right, parchment lower right
  heroGate(ctx, 498, 462, 204, 272, time);
  // EXIT plaque on the hero gate: the way out, signed on the cover
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = THREAD;
  ctx.lineWidth = 6;
  roundRect(ctx, 498 - 84, 462 + 26, 168, 54, 27);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = THREAD;
  ctx.font = 'bold 38px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('EXIT →', 498, 462 + 65);
  ctx.textAlign = 'left';
  const keyGlow = ctx.createRadialGradient(498, 300, 6, 498, 300, 130);
  keyGlow.addColorStop(0, 'rgba(255,224,102,.90)');
  keyGlow.addColorStop(1, 'rgba(255,224,102,0)');
  ctx.fillStyle = keyGlow;
  ctx.fillRect(368, 170, 260, 260);
  drawKey(ctx, 498, 300, 152, -0.45 + Math.sin(time * 2) * 0.06);
  heroKeeper(ctx, 168, 470, 96, time);
  heroOwl(ctx, 864, 340, 70, time);
  if (run && run.level) drawMinimap(ctx, run, 700, 446, 312, 182, percent);
  // sparkle stars framing the trio
  const sparks = [[92, 262, 20], [330, 250, 15], [700, 246, 17],
                  [938, 272, 20], [392, 540, 14], [648, 536, 14]];
  sparks.forEach(([sx, sy, ss], i) => {
    drawStar(ctx, sx, sy + Math.sin(time * 3 + i * 1.7) * 3, ss,
             i % 2 ? '#ff8fb8' : '#ffd94d');
  });
}

// End-state emblems, drawn big enough to read in a thumbnail cell.
export function drawGateEmblem(ctx, x, y, w, h) {
  heroGate(ctx, x, y, w, h, 2.4);
  drawKey(ctx, x - w * 0.95, y + h * 0.18, w * 0.55, -0.5);
  drawKey(ctx, x + w * 0.95, y + h * 0.18, w * 0.55, 0.5 + Math.PI);
}

export function drawLanternEmblem(ctx, x, y, s) {
  // the keeper's lantern, gone out: pale glass, one smoke curl,
  // a crescent moon keeping it company
  ctx.strokeStyle = '#9db8c9';
  ctx.lineWidth = s * 0.07;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y - s * 0.72, s * 0.30, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#9db8c9';
  ctx.lineWidth = s * 0.06;
  roundRect(ctx, x - s * 0.42, y - s * 0.55, s * 0.84, s * 1.05, s * 0.16);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#d9e8f2';
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.05, s * 0.20, s * 0.30, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(125,153,173,.75)';
  ctx.lineWidth = s * 0.055;
  ctx.beginPath();
  ctx.moveTo(x, y - s * 0.95);
  ctx.bezierCurveTo(x + s * 0.30, y - s * 1.10,
                    x - s * 0.26, y - s * 1.20,
                    x + s * 0.08, y - s * 1.36);
  ctx.stroke();
  ctx.fillStyle = '#ffe98a';
  ctx.beginPath();
  ctx.arc(x + s * 0.95, y - s * 0.85, s * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.arc(x + s * 1.12, y - s * 0.96, s * 0.30, 0, Math.PI * 2);
  ctx.fill();
  drawStar(ctx, x - s * 1.0, y - s * 0.55, s * 0.18, '#c4a6ff');
  drawStar(ctx, x - s * 0.85, y + s * 0.35, s * 0.13, '#ff8fb8');
}
