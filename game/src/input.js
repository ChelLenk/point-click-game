// Pointer and keyboard input: the mouse position in stage coordinates,
// which hotspot it hovers, and one-shot clicks queued for the loop, so a
// click between two frames is never lost and never counted twice.

import { VIEW } from './config.js';

/** The mute button's rectangle, in stage coordinates. */
export const MUTE_BUTTON = { x: 1216, y: 4, width: 56, height: 28 };

/** The restart button on the ending screen, in stage coordinates. */
export const RESTART_BUTTON = { x: 540, y: 636, width: 200, height: 52 };

export function createInput(canvas, toStage) {
  let mouseX = -1;
  let mouseY = -1;
  let clicks = [];

  function stagePoint(event) {
    const rect = canvas.getBoundingClientRect();
    const px = (event.clientX - rect.left) * (canvas.width / rect.width);
    const py = (event.clientY - rect.top) * (canvas.height / rect.height);
    return toStage(px, py);
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = stagePoint(event);
    mouseX = point.x;
    mouseY = point.y;
  });
  canvas.addEventListener('pointerleave', () => {
    mouseX = -1;
    mouseY = -1;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = stagePoint(event);
    clicks.push({ x: point.x, y: point.y });
  });
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Enter' || event.code === 'Space') {
      if (!event.repeat) clicks.push({ x: VIEW.width / 2, y: VIEW.height / 2, key: true });
      event.preventDefault();
    }
  });

  return {
    /** The mouse position in stage coordinates, or (-1, -1) when away. */
    mouse() {
      return { x: mouseX, y: mouseY };
    },
    /** The clicks since the last call, oldest first. */
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
  };
}
