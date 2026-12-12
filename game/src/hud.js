// hud.js — the big readable bar on top, the title cover, and the
// victory / defeat banners. Text is sized to survive being shrunk:
// level, keys, hearts and the clock all read at thumbnail scale.

import { VIEW, drawKey, drawStar } from './render.js';

const INK = '#173f35';
const CREAM = '#fff8e6';

function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
}

export function drawHud(ctx, run) {
  ctx.fillStyle = '#0d5c4a';
  ctx.fillRect(0, 0, VIEW.w, VIEW.hud);
  ctx.fillStyle = '#f5b301';
  ctx.fillRect(0, VIEW.hud - 5, VIEW.w, 5);
  ctx.textAlign = 'left';
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('LEVEL ' + (run.levelIndex + 1) + ' / 3', 24, 42);
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillStyle = '#bfeef2';
  ctx.fillText(run.level.spec.name, 26, 72);
  // keys: filled gold when held, pale outline while still hidden
  for (let i = 0; i < run.keysTotal; i++) {
    const kx = 330 + i * 58;
    ctx.globalAlpha = i < run.keysHeld ? 1 : 0.35;
    drawKey(ctx, kx, 40, 34, -0.5);
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(run.keysHeld + ' / ' + run.keysTotal + ' keys', 318, 76);
  drawStar(ctx, 560, 36, 19, '#ff7ab6');
  ctx.fillText(String(run.stars), 588, 46);
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('stars', 588, 74);
  // hearts
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < run.hearts ? '#ff5d73' : 'rgba(255,255,255,.28)';
    ctx.font = '34px Georgia, serif';
    ctx.fillText('♥', 680 + i * 38, 48);
  }
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('score ' + run.score, 682, 76);
  // clock: seconds plus a shrinking bar that turns red when low
  const secs = Math.max(0, Math.ceil(run.secondsLeft));
  ctx.textAlign = 'right';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillStyle = secs <= 15 ? '#ff8a8a' : CREAM;
  ctx.fillText(secs + 's', 1000, 46);
  const frac = Math.max(0, run.secondsLeft / run.level.spec.seconds);
  pill(ctx, 862, 58, 138, 13, 'rgba(255,255,255,.25)');
  pill(ctx, 862, 58, Math.max(13, 138 * frac), 13,
       secs <= 15 ? '#ff5d73' : '#ffd94d');
  ctx.textAlign = 'left';
}

export function drawMessage(ctx, run) {
  if (run.elapsed > run.messageUntil || !run.message) return;
  ctx.font = 'bold 27px Georgia, serif';
  const w = ctx.measureText(run.message).width + 44;
  pill(ctx, (VIEW.w - w) / 2, VIEW.h - 58, w, 44, 'rgba(13,92,74,.92)');
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'center';
  ctx.fillText(run.message, VIEW.w / 2, VIEW.h - 28);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, run, time) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,248,230,.88)';
  ctx.beginPath();
  ctx.roundRect(82, 26, 860, 150, 26);
  ctx.fill();
  ctx.strokeStyle = '#f5b301';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 60px Georgia, serif';
  ctx.fillText('LANTERN LABYRINTH', VIEW.w / 2, 102);
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillStyle = '#0d5c4a';
  ctx.fillText('Find the golden keys. Dodge the owl guardians. Escape the hedge!',
               VIEW.w / 2, 146);
  const chips = ['3 levels of maze', 'owl guardians hunt you',
                 'stars & a ticking clock'];
  ctx.font = 'bold 24px Georgia, serif';
  let cx = 150;
  for (const chip of chips) {
    const w = ctx.measureText(chip).width + 36;
    pill(ctx, cx, VIEW.h - 64, w, 46, '#0d5c4a');
    ctx.fillStyle = CREAM;
    ctx.fillText(chip, cx + w / 2, VIEW.h - 33);
    cx += w + 18;
  }
  const pulse = 1 + Math.sin(time * 3) * 0.03;
  ctx.save();
  ctx.translate(VIEW.w / 2, 212);
  ctx.scale(pulse, pulse);
  pill(ctx, -190, -26, 380, 52, '#e5484d');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('▶  PRESS ENTER TO PLAY', 0, 10);
  ctx.restore();
  ctx.textAlign = 'left';
}

function banner(ctx, title, colour) {
  ctx.fillStyle = 'rgba(255,248,230,.94)';
  ctx.beginPath();
  ctx.roundRect(162, 178, 700, 264, 30);
  ctx.fill();
  ctx.strokeStyle = colour;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = colour;
  ctx.font = 'bold 62px Georgia, serif';
  ctx.fillText(title, VIEW.w / 2, 282);
}

export function drawVictory(ctx, run) {
  banner(ctx, 'YOU ESCAPED! 🎉', '#0d7a4a');
  ctx.fillStyle = INK;
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('All 3 golden gates opened', VIEW.w / 2, 336);
  for (let i = 0; i < 5; i++) {
    drawStar(ctx, VIEW.w / 2 - 120 + i * 60, 378, 24,
             i < 4 ? '#f5b301' : '#e5d9b8');
  }
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Score ' + run.score + '   ·   Stars ' + run.stars +
               ' / ' + run.starsTotal + '   ·   Hearts ' + run.hearts + ' ♥',
               VIEW.w / 2, 424);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = '#0d5c4a';
  ctx.fillText('Press Enter to wander the garden again', VIEW.w / 2, 472);
  ctx.textAlign = 'left';
}

export function drawDefeat(ctx, run) {
  const timedOut = run.secondsLeft <= 0;
  banner(ctx, 'THE LANTERN FADES', '#b35400');
  ctx.fillStyle = INK;
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText(timedOut ? 'Time ran out in ' + run.level.spec.name
                        : 'The owl guardians caught you',
               VIEW.w / 2, 336);
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('Reached level ' + (run.levelIndex + 1) + ' of 3   ·   Keys ' +
               run.keysHeld + ' / ' + run.keysTotal + '   ·   Score ' + run.score,
               VIEW.w / 2, 388);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = '#0d5c4a';
  ctx.fillText('Press Enter — the garden is brighter the second time',
               VIEW.w / 2, 440);
  ctx.textAlign = 'left';
}
