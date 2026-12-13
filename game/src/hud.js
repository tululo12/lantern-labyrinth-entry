// hud.js — the big readable bar on top, the title cover, and the
// victory / defeat banners. Text is sized to survive being shrunk:
// level, keys, hearts and the clock all read at thumbnail scale.
// The end banners also count the parchment: how much of the map
// the keeper filled before the gate, or before the light faded.

import { VIEW, drawKey, drawStar, drawGateEmblem,
         drawLanternEmblem } from './render.js';
import { exploredPercent } from './world.js';

const INK = '#173f35';
const CREAM = '#fff8e6';

function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
}

export function drawHud(ctx, run) {
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(0, 0, VIEW.w, VIEW.hud);
  ctx.fillStyle = '#ff7a59';
  ctx.fillRect(0, VIEW.hud - 7, VIEW.w, 7);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = 'bold 43px Georgia, serif';
  ctx.fillText('LEVEL ' + (run.levelIndex + 1) + ' / 3', 22, 46);
  ctx.font = 'italic bold 25px Georgia, serif';
  ctx.fillStyle = '#0d7a5c';
  ctx.fillText(run.level.spec.name, 26, 76);
  // keys: filled gold when held, pale outline while still hidden
  for (let i = 0; i < run.keysTotal; i++) {
    const kx = 332 + i * 62;
    ctx.globalAlpha = i < run.keysHeld ? 1 : 0.45;
    drawKey(ctx, kx, 38, 42, -0.5);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = INK;
  ctx.font = 'bold 33px Georgia, serif';
  ctx.fillText(run.keysHeld + ' / ' + run.keysTotal + ' keys', 312, 76);
  drawStar(ctx, 566, 36, 26, '#ff5fa2');
  ctx.fillText(String(run.stars), 598, 48);
  ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText('stars', 598, 78);
  // hearts
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < run.hearts ? '#e83e5f' : 'rgba(23,63,53,.22)';
    ctx.font = '42px Georgia, serif';
    ctx.fillText('♥', 686 + i * 42, 50);
  }
  ctx.fillStyle = INK;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText('score ' + run.score, 688, 78);
  // clock: seconds plus a shrinking bar that turns red when low
  const secs = Math.max(0, Math.ceil(run.secondsLeft));
  ctx.textAlign = 'right';
  ctx.font = 'bold 47px Georgia, serif';
  ctx.fillStyle = secs <= 15 ? '#d92c2c' : INK;
  ctx.fillText(secs + 's', 1000, 48);
  const frac = Math.max(0, run.secondsLeft / run.level.spec.seconds);
  pill(ctx, 856, 58, 144, 16, 'rgba(13,122,92,.20)');
  pill(ctx, 856, 58, Math.max(16, 144 * frac), 16,
       secs <= 15 ? '#e83e5f' : '#f59e0b');
  ctx.textAlign = 'left';
}

export function drawMessage(ctx, run) {
  if (run.elapsed > run.messageUntil || !run.message) return;
  ctx.font = 'bold 34px Georgia, serif';
  const w = Math.min(680, ctx.measureText(run.message).width + 60);
  // centred on the maze, clear of the parchment at lower right
  const cx = 372;
  pill(ctx, cx - w / 2, VIEW.h - 72, w, 60, 'rgba(255,252,244,.98)');
  ctx.strokeStyle = '#ff7a59';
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
  ctx.fillStyle = 'rgba(255,253,244,.97)';
  ctx.beginPath();
  ctx.roundRect(52, 16, 920, 152, 28);
  ctx.fill();
  ctx.strokeStyle = '#ff7a59';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText('LANTERN LABYRINTH', VIEW.w / 2, 98);
  ctx.font = 'italic bold 29px Georgia, serif';
  ctx.fillStyle = '#0d5c4a';
  ctx.fillText('Chart the map. Find the golden keys. Outrun the owls!',
               VIEW.w / 2, 146);
  const chips = ['3 maze levels', 'map fills as you go',
                 'timed & counted'];
  ctx.font = 'bold 23px Georgia, serif';
  let cx = 48;
  for (const chip of chips) {
    const w = ctx.measureText(chip).width + 34;
    pill(ctx, cx, VIEW.h - 66, w, 52, '#ffd94d');
    ctx.strokeStyle = '#b97d00';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cx, VIEW.h - 66, w, 52, 26);
    ctx.stroke();
    ctx.fillStyle = '#5c3a00';
    ctx.fillText(chip, cx + w / 2, VIEW.h - 32);
    cx += w + 12;
  }
  const pulse = 1 + Math.sin(time * 3) * 0.03;
  ctx.save();
  ctx.translate(VIEW.w / 2, 206);
  ctx.scale(pulse, pulse);
  pill(ctx, -228, -31, 456, 62, '#ff6b57');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-228, -31, 456, 62, 31);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText('PRESS ENTER TO PLAY', 0, 13);
  ctx.restore();
  ctx.textAlign = 'left';
}

function banner(ctx, title, colour, titleSize) {
  ctx.fillStyle = 'rgba(255,254,248,.98)';
  ctx.beginPath();
  ctx.roundRect(92, 108, 840, 428, 34);
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = colour;
  ctx.font = 'bold ' + titleSize + 'px Georgia, serif';
  ctx.fillText(title, VIEW.w / 2, 348);
}

export function drawVictory(ctx, run) {
  banner(ctx, 'YOU ESCAPED!', '#0e9a5a', 88);
  drawGateEmblem(ctx, VIEW.w / 2, 208, 128, 150);
  ctx.fillStyle = INK;
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText('All 3 golden gates opened · Map ' +
               exploredPercent(run) + '% charted', VIEW.w / 2, 398);
  for (let i = 0; i < 5; i++) {
    drawStar(ctx, VIEW.w / 2 - 144 + i * 72, 438, 30,
             i < 4 ? '#f5b301' : '#e5d9b8');
  }
  ctx.fillStyle = INK;
  ctx.font = 'bold 37px Georgia, serif';
  ctx.fillText('Score ' + run.score + '   ·   Stars ' + run.stars +
               ' / ' + run.starsTotal + '   ·   Hearts ' + run.hearts + ' ♥',
               VIEW.w / 2, 492);
  ctx.font = 'italic bold 27px Georgia, serif';
  ctx.fillStyle = '#0d5c4a';
  ctx.fillText('Press Enter to wander the garden again', VIEW.w / 2, 526);
  ctx.textAlign = 'left';
}

export function drawDefeat(ctx, run) {
  const timedOut = run.secondsLeft <= 0;
  banner(ctx, 'THE LANTERN FADES', '#d96c1e', 76);
  drawLanternEmblem(ctx, VIEW.w / 2, 232, 88);
  ctx.fillStyle = INK;
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText(timedOut ? 'Time ran out in ' + run.level.spec.name
                        : 'The owl guardians caught you',
               VIEW.w / 2, 402);
  ctx.font = 'bold 33px Georgia, serif';
  ctx.fillText('Level ' + (run.levelIndex + 1) + ' of 3   ·   Keys ' +
               run.keysHeld + ' / ' + run.keysTotal + '   ·   Map ' +
               exploredPercent(run) + '%   ·   Score ' + run.score,
               VIEW.w / 2, 458);
  ctx.font = 'italic bold 27px Georgia, serif';
  ctx.fillStyle = '#0d5c4a';
  ctx.fillText('Press Enter — the garden is brighter the second time',
               VIEW.w / 2, 508);
  ctx.textAlign = 'left';
}
