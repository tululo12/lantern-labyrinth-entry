// input.js — keyboard arrows / WASD plus touch swipes, so the game
// plays on a desktop and on a phone held in one hand. The last key
// pressed wins, which makes quick zig-zags feel responsive.

const KEY_DIRS = {
  ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 },
};

export function createInput(canvas, onConfirm) {
  const held = [];
  const input = { dir: null };
  function refresh() {
    input.dir = held.length ? KEY_DIRS[held[held.length - 1]] : input.swipeDir;
  }
  window.addEventListener('keydown', (event) => {
    if (KEY_DIRS[event.code]) {
      event.preventDefault();
      if (!held.includes(event.code)) held.push(event.code);
      input.swipeDir = null;
      refresh();
    }
    if (event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      onConfirm();
    }
  });
  window.addEventListener('keyup', (event) => {
    const i = held.indexOf(event.code);
    if (i >= 0) held.splice(i, 1);
    refresh();
  });
  return { input, attachTouch: () => attachTouch(canvas, input, onConfirm) };
}

function attachTouch(canvas, input, onConfirm) {
  let startX = 0, startY = 0, startAt = 0;
  canvas.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    startX = touch.clientX; startY = touch.clientY;
    startAt = performance.now();
  }, { passive: true });
  canvas.addEventListener('touchend', (event) => {
    const touch = event.changedTouches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    if (Math.hypot(dx, dy) < 24) {
      if (performance.now() - startAt < 300) onConfirm();
      return;
    }
    input.swipeDir = Math.abs(dx) > Math.abs(dy)
      ? { x: Math.sign(dx), y: 0 }
      : { x: 0, y: Math.sign(dy) };
    input.dir = input.swipeDir;
  }, { passive: true });
  canvas.addEventListener('mousedown', () => onConfirm());
}

// On-screen hint drawn under the maze for first-time players.
export function drawControlsHint(ctx) {
  ctx.fillStyle = 'rgba(23,63,53,.75)';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('Arrows / WASD / swipe to move', 1000, 628);
  ctx.textAlign = 'left';
}
