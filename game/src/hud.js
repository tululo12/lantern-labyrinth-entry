// hud.js — the big readable bar on top, the title cover, and the
// victory / defeat banners. Text is sized to survive being shrunk:
// level, keys, hearts and the clock all read at thumbnail scale.
// The end banners also count the parchment: how much of the map
// the keeper filled before the gate, or before the light faded.

import { VIEW, drawKey, drawStar, drawGateEmblem,
         drawLanternEmblem } from './render.js';
import { exploredPercent } from './world.js';

const INK = '#175c3a';
const CREAM = '#fff8e6';

function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
}

export function drawHud(ctx, run) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, VIEW.w, VIEW.hud);
  ctx.fillStyle = '#ff6b57';
  ctx.fillRect(0, VIEW.hud - 7, VIEW.w, 7);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = 'bold 47px Georgia, serif';
  ctx.fillText('LEVEL ' + (run.levelIndex + 1) + ' / 3', 20, 48);
  ctx.font = 'italic bold 26px Georgia, serif';
  ctx.fillStyle = '#0d7a5c';
  ctx.fillText(run.level.spec.name, 24, 78);
  // keys: filled gold when held, pale outline while still hidden
  for (let i = 0; i < run.keysTotal; i++) {
    const kx = 326 + i * 58;
    ctx.globalAlpha = i < run.keysHeld ? 1 : 0.45;
    drawKey(ctx, kx, 34, 40, -0.5);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = INK;
  ctx.font = 'bold 35px Georgia, serif';
  ctx.fillText(run.keysHeld + ' / ' + run.keysTotal + ' keys', 302, 78);
  drawStar(ctx, 562, 36, 28, '#ff8fc0');
  ctx.fillStyle = INK;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText(String(run.stars), 598, 50);
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('stars', 598, 78);
  // hearts
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < run.hearts ? '#ff6b81' : 'rgba(23,63,53,.14)';
    ctx.font = '46px Georgia, serif';
    ctx.fillText('♥', 682 + i * 44, 52);
  }
  ctx.fillStyle = INK;
  ctx.font = 'bold 31px Georgia, serif';
  ctx.fillText('SCORE ' + run.score, 684, 80);
  // clock: seconds plus a shrinking bar that turns red when low
  const secs = Math.max(0, Math.ceil(run.secondsLeft));
  ctx.textAlign = 'right';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillStyle = secs <= 15 ? '#e11d48' : INK;
  ctx.fillText('⏱ ' + secs + 's', 1004, 54);
  const frac = Math.max(0, run.secondsLeft / run.level.spec.seconds);
  pill(ctx, 856, 58, 144, 16, 'rgba(13,122,92,.20)');
  pill(ctx, 856, 58, Math.max(16, 144 * frac), 16,
       secs <= 15 ? '#e83e5f' : '#f59e0b');
  ctx.textAlign = 'left';
}

export function drawMessage(ctx, run) {
  if (run.elapsed > run.messageUntil || !run.message) return;
  ctx.font = 'bold 37px Georgia, serif';
  const w = Math.min(680, ctx.measureText(run.message).width + 64);
  // centred on the maze, clear of the parchment at lower right
  const cx = 360;
  pill(ctx, cx - w / 2, VIEW.h - 74, w, 62, 'rgba(255,255,255,.98)');
  ctx.strokeStyle = '#ff6b57';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, VIEW.h - 72, w, 60, 30);
  ctx.stroke();
  ctx.fillStyle = '#0d5c4a';
  ctx.textAlign = 'center';
  ctx.fillText(run.message, cx, VIEW.h - 32);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, run, time) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,.98)';
  ctx.beginPath();
  ctx.roundRect(44, 14, 936, 158, 28);
  ctx.fill();
  ctx.strokeStyle = '#ff6b57';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 78px Georgia, serif';
  ctx.fillText('LANTERN LABYRINTH', VIEW.w / 2, 102);
  ctx.font = 'italic bold 31px Georgia, serif';
  ctx.fillStyle = '#12805f';
  ctx.fillText('Follow the red thread. Chart the map. Escape the maze!',
               VIEW.w / 2, 150);
  // the counted run, in chips big enough to read in a cell:
  // the clock, the score, and the three mazes ahead
  const chips = ['⏱ ' + Math.max(0, Math.ceil(run.secondsLeft)) + 's',
                 'SCORE ' + run.score,
                 '3 MAZE LEVELS'];
  ctx.font = 'bold 30px Georgia, serif';
  let cx = 36;
  for (const chip of chips) {
    const w = ctx.measureText(chip).width + 40;
    pill(ctx, cx, VIEW.h - 68, w, 56, '#fff3b0');
    ctx.strokeStyle = '#d99a00';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(cx, VIEW.h - 68, w, 56, 28);
    ctx.stroke();
    ctx.fillStyle = '#5c3a00';
    ctx.fillText(chip, cx + w / 2, VIEW.h - 30);
    cx += w + 12;
  }
  const pulse = 1 + Math.sin(time * 3) * 0.03;
  ctx.save();
  ctx.translate(VIEW.w / 2, 210);
  ctx.scale(pulse, pulse);
  pill(ctx, -252, -34, 504, 68, '#ff7a66');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-252, -34, 504, 68, 34);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('PRESS ENTER TO PLAY', 0, 14);
  ctx.restore();
  ctx.textAlign = 'left';
}

function banner(ctx, title, colour, titleSize) {
  ctx.fillStyle = 'rgba(255,255,255,.99)';
  ctx.beginPath();
  ctx.roundRect(42, 94, 940, 464, 36);
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = colour;
  ctx.font = 'bold ' + titleSize + 'px Georgia, serif';
  ctx.fillText(title, VIEW.w / 2, 356);
}

export function drawVictory(ctx, run) {
  banner(ctx, 'YOU ESCAPED!', '#12b76a', 98);
  drawGateEmblem(ctx, VIEW.w / 2, 202, 140, 164);
  ctx.fillStyle = INK;
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText('All 3 golden gates opened · Map ' +
               exploredPercent(run) + '% charted', VIEW.w / 2, 410);
  for (let i = 0; i < 5; i++) {
    drawStar(ctx, VIEW.w / 2 - 160 + i * 80, 452, 34,
             i < 4 ? '#ffcf1f' : '#f7ecd2');
  }
  ctx.fillStyle = INK;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('SCORE ' + run.score + '   ·   ★ ' + run.stars +
               ' / ' + run.starsTotal + '   ·   ⏱ ' +
               Math.max(0, Math.ceil(run.secondsLeft)) + 's left',
               VIEW.w / 2, 510);
  ctx.textAlign = 'left';
}

export function drawDefeat(ctx, run) {
  const timedOut = run.secondsLeft <= 0;
  banner(ctx, 'THE LANTERN FADES', '#f08c2e', 84);
  drawLanternEmblem(ctx, VIEW.w / 2, 226, 94);
  ctx.fillStyle = INK;
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(timedOut ? '⏱ Time ran out in ' + run.level.spec.name
                        : 'The owl guardians caught you',
               VIEW.w / 2, 414);
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText('Level ' + (run.levelIndex + 1) + ' of 3   ·   Keys ' +
               run.keysHeld + ' / ' + run.keysTotal + '   ·   Map ' +
               exploredPercent(run) + '%',
               VIEW.w / 2, 470);
  ctx.fillText('SCORE ' + run.score + '   ·   ★ ' + run.stars +
               ' stars', VIEW.w / 2, 520);
  ctx.textAlign = 'left';
}
