// main.js — wires the garden together: backdrop, maze, actors,
// the parchment minimap, HUD and screens, on one
// requestAnimationFrame loop. A frozen screenshot preset skips
// the simulation and pins the clock.

import { newRun, startRun, loadLevel, tickWorld,
         exploredPercent } from './world.js';
import { drawBackdrop, drawMaze, drawThread, drawGate, drawKey,
         drawStar, drawKeeper, drawOwl, drawCoverHeroes,
         drawMinimap, mazeGeometry, coverGeometry } from './render.js';
import { drawHud, drawMessage, drawTitle, drawVictory,
         drawDefeat } from './hud.js';
import { createInput, drawControlsHint } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const run = newRun();
startRun(run);
run.screen = 'title';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const frozen = shot ? applyShot(run, shot) : false;

const { input, attachTouch } = createInput(canvas, () => {
  if (frozen) return;
  if (run.screen !== 'play') startRun(run);
});
attachTouch();

function drawActors(time, geo) {
  drawMaze(ctx, run, geo);
  drawThread(ctx, run, geo, time);
  drawGate(ctx, run, geo, time);
  for (const star of run.starsLeft) {
    if (star.taken) continue;
    const sx = geo.x + (star.x + 0.5) * geo.tileX;
    const sy = geo.y + (star.y + 0.5) * geo.tileY +
               Math.sin(time * 3 + star.x) * 2;
    drawStar(ctx, sx, sy, geo.tile * 0.58, '#ff8fc0');
  }
  for (const key of run.keysLeft) {
    if (key.taken) continue;
    const kx = geo.x + (key.x + 0.5) * geo.tileX;
    const ky = geo.y + (key.y + 0.5) * geo.tileY +
               Math.sin(time * 2.6 + key.y) * 3;
    const halo = ctx.createRadialGradient(kx, ky, 2, kx, ky, geo.tile * 1.45);
    halo.addColorStop(0, 'rgba(255,214,90,.90)');
    halo.addColorStop(1, 'rgba(255,214,90,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(kx - geo.tile * 1.45, ky - geo.tile * 1.45,
                 geo.tile * 2.9, geo.tile * 2.9);
    drawKey(ctx, kx, ky, geo.tile * 1.5, -0.5 + Math.sin(time * 2) * 0.12);
  }
  for (const owl of run.guardians) drawOwl(ctx, owl, geo, time);
  drawKeeper(ctx, run, geo, time);
  for (const s of run.sparkles) {
    const age = run.elapsed - s.born;
    ctx.globalAlpha = Math.max(0, 1 - age / 0.8);
    drawStar(ctx, geo.x + (s.x + 0.5) * geo.tileX,
             geo.y + (s.y + 0.5) * geo.tileY, 9, s.colour);
    ctx.globalAlpha = 1;
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const time = frozen ? 2.4 : now / 1000;
  if (!frozen) tickWorld(run, input.dir, dt);
  drawBackdrop(ctx, time);
  if (run.screen === 'title') {
    // full-bleed maze behind the title: the genre fills the frame
    drawActors(time, coverGeometry(run.level));
    drawCoverHeroes(ctx, run, time, exploredPercent(run));
    drawTitle(ctx, run, time);
  } else {
    drawActors(time, mazeGeometry(run.level));
    // the parchment rides lower-right, over the corner furthest
    // from the gate, filling amber as the keeper charts the maze
    if (run.screen === 'play') {
      drawMinimap(ctx, run, 692, 422, 320, 206, exploredPercent(run));
    }
    drawHud(ctx, run);
    drawMessage(ctx, run);
    if (run.screen === 'victory') drawVictory(ctx, run);
    if (run.screen === 'defeat') drawDefeat(ctx, run);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// a tiny handle for play-testing in the console
window.lanternLabyrinth = { run, startRun, loadLevel, exploredPercent };
