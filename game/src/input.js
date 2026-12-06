// Pointer and keyboard input. Clicks are queued with their logical coordinates and taken
// once by the loop, so a click between two frames is never lost. Hover is tracked live:
// the pointer shows what is clickable, and the world knows which hotspot is under it.
import { FIELD } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_ESCAPE = 2;

const CONFIRM = new Set(['Space', 'Enter']);
const ESCAPE = new Set(['Escape']);

export function createInput(canvas, world) {
  let clicks = [];
  let actions = 0;

  /** Window pixels to logical playfield coordinates, undoing the renderer's fit. */
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const ox = (rect.width - FIELD.width * scale) / 2;
    const oy = (rect.height - FIELD.height * scale) / 2;
    return { x: (event.clientX - rect.left - ox) / scale, y: (event.clientY - rect.top - oy) / scale };
  }

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toLogical(event);
    let hover = null;
    if (y < FIELD.inventoryY) hover = world.hotspotAt(x, y);
    else if (world.itemAt(x, y)) hover = 'item';
    world.state.hover = hover;
    canvas.style.cursor = hover ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    clicks.push(toLogical(event));
  });

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (ESCAPE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_ESCAPE;
      event.preventDefault();
    }
  });

  return {
    /** The clicks since the last call, in logical coordinates. */
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
    /** The one-shot key presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
