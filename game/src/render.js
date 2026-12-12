// render.js — every pixel of the lantern garden. The maze is drawn
// as thick teal hedges on warm sand so the route reads at a glance,
// even shrunk to a thumbnail: keeper, keys, owls and the golden
// gate are all large, outlined shapes with one job each.

export const VIEW = { w: 1024, h: 640, hud: 88 };

const INK = '#173f35';
const HEDGE = '#17856a';
const HEDGE_TOP = '#2bb583';
const SAND = '#fbeec2';
const SAND_ALT = '#f6e2a8';
const GOLD = '#f5b301';
const CREAM = '#fff8e6';

export function mazeGeometry(level) {
  const tile = Math.min(964 / level.maze.cols, 512 / level.maze.rows);
  const w = tile * level.maze.cols;
  const h = tile * level.maze.rows;
  return { tile, x: (VIEW.w - w) / 2, y: VIEW.hud + (VIEW.h - VIEW.hud - h) / 2,
           w, h };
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
  sky.addColorStop(0, '#d2f4f6');
  sky.addColorStop(0.45, '#fef7e2');
  sky.addColorStop(1, '#ffecbc');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(948, 64, 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (const [cx, cy, s] of [[130, 52, 1], [420, 34, 0.7], [720, 58, 0.85]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34 * s, cy + 5 * s, 38 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#a8e6b4';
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
  const { tile, x: ox, y: oy } = geo;
  ctx.save();
  ctx.shadowColor = 'rgba(90,60,10,.35)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = SAND;
  roundRect(ctx, ox - 12, oy - 12, geo.w + 24, geo.h + 24, 18);
  ctx.fill();
  ctx.restore();
  for (let y = 0; y < maze.rows; y++) {
    for (let x = 0; x < maze.cols; x++) {
      if ((x + y) % 2 === 0) continue;
      ctx.fillStyle = SAND_ALT;
      ctx.fillRect(ox + x * tile, oy + y * tile, tile, tile);
    }
  }
  // the keeper's lantern-lit trail, so progress is visible
  for (const step of run.trail) {
    ctx.fillStyle = 'rgba(255,140,30,.40)';
    ctx.beginPath();
    ctx.arc(ox + (step.x + 0.5) * tile, oy + (step.y + 0.5) * tile,
            tile * 0.27, 0, Math.PI * 2);
    ctx.fill();
  }
  drawHedges(ctx, maze, geo);
}

function drawHedges(ctx, maze, geo) {
  const { tile, x: ox, y: oy } = geo;
  ctx.lineCap = 'round';
  for (const pass of [0, 1]) {
    ctx.strokeStyle = pass === 0 ? HEDGE : HEDGE_TOP;
    ctx.lineWidth = tile * (pass === 0 ? 0.34 : 0.20);
    ctx.beginPath();
    for (let y = 0; y < maze.rows; y++) {
      for (let x = 0; x < maze.cols; x++) {
        const cell = maze.at(x, y);
        const px = ox + x * tile, py = oy + y * tile;
        if (cell.walls.n) { ctx.moveTo(px, py); ctx.lineTo(px + tile, py); }
        if (cell.walls.w) { ctx.moveTo(px, py); ctx.lineTo(px, py + tile); }
        if (y === maze.rows - 1 && cell.walls.s) {
          ctx.moveTo(px, py + tile); ctx.lineTo(px + tile, py + tile);
        }
        if (x === maze.cols - 1 && cell.walls.e) {
          ctx.moveTo(px + tile, py); ctx.lineTo(px + tile, py + tile);
        }
      }
    }
    ctx.stroke();
  }
  // flowers sprinkled on the hedges, placed by a fixed hash
  const petals = ['#ff7ab6', '#ffffff', '#ffb340', '#c084fc'];
  for (let y = 0; y < maze.rows; y++) {
    for (let x = 0; x < maze.cols; x++) {
      const hash = (x * 31 + y * 57) % 7;
      if (hash !== 0) continue;
      ctx.fillStyle = petals[(x + y) % petals.length];
      ctx.beginPath();
      ctx.arc(ox + x * tile, oy + y * tile, tile * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function centre(geo, cx, cy) {
  return [geo.x + (cx + 0.5) * geo.tile, geo.y + (cy + 0.5) * geo.tile];
}

export function drawGate(ctx, run, geo, time) {
  const [gx, gy] = centre(geo, run.level.gate.x, run.level.gate.y);
  const t = geo.tile * 1.52;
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
  ctx.strokeStyle = '#b97d00';
  ctx.lineWidth = t * 0.16;
  ctx.beginPath();
  ctx.moveTo(gx - t * 0.42, gy + t * 0.48);
  ctx.lineTo(gx - t * 0.42, gy - t * 0.10);
  ctx.quadraticCurveTo(gx, gy - t * 0.85, gx + t * 0.42, gy - t * 0.10);
  ctx.lineTo(gx + t * 0.42, gy + t * 0.48);
  ctx.closePath();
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
}

export function drawKey(ctx, x, y, size, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = '#b97d00';
  ctx.fillStyle = GOLD;
  ctx.lineWidth = size * 0.16;
  ctx.beginPath(); ctx.arc(-size * 0.34, 0, size * 0.30, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.beginPath(); ctx.arc(-size * 0.34, 0, size * 0.13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = size * 0.20;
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
  ctx.scale(keeper.face * 1.48, 1.48);
  ctx.fillStyle = 'rgba(90,60,10,.25)';
  ctx.beginPath(); ctx.ellipse(0, t * 0.42, t * 0.34, t * 0.10, 0, 0, Math.PI * 2);
  ctx.fill();
  // round amber body with a white outline ring
  ctx.fillStyle = hurt ? '#ffffff' : '#ff9426';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = t * 0.14;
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
  ctx.scale(1.44, 1.44);
  ctx.fillStyle = 'rgba(60,30,90,.25)';
  ctx.beginPath(); ctx.ellipse(0, t * 0.42, t * 0.32, t * 0.10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5fd0';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * t * 0.38, flap, t * 0.20, t * 0.30, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = t * 0.13;
  ctx.fillStyle = '#9d6ff5';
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
