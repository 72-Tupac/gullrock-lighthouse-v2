// The Last Light of Gullrock — mouse input: hotspot hit-testing, inventory
// selection, and the cursor that says what will answer back.

import { HOTSPOTS } from './config.js';
import { clickHotspot } from './world.js';

/** The inventory strip's item boxes, laid out as render.js draws them. */
const STRIP_Y = 646;
const STRIP_FIRST_X = 420;
const STRIP_STEP_X = 90;
const STRIP_BOX = 60;

/** Which hotspot (or inventory item) sits under canvas point (x, y), if any. */
export function hitTest(world, x, y) {
  // Inventory first: the strip is drawn over the bottom of the room.
  if (y >= STRIP_Y && y <= STRIP_Y + STRIP_BOX) {
    for (let i = 0; i < world.inventory.length; i += 1) {
      const cx = STRIP_FIRST_X + i * STRIP_STEP_X;
      if (x >= cx - 30 && x <= cx + 30) return `inventory:${world.inventory[i].id}`;
    }
  }
  // Then the room's hotspots, frontmost first.
  const order = ['bram', 'mara', 'lever', 'workbench', 'lamp', 'lens', 'mechanism'];
  for (const id of order) {
    const h = HOTSPOTS[id];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return id;
  }
  return null;
}

/**
 * Wire the canvas to the world. `onSound` is called with 'click', 'use' or
 * 'win' so audio.js can answer at once.
 */
export function bindInput(canvas, world, onSound) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('click', (event) => {
    const point = toCanvas(event);
    const hit = hitTest(world, point.x, point.y);
    if (!hit) return;
    const result = clickHotspot(world, hit);
    if (onSound) onSound(result === 'lit' ? 'win' : result === 'used' ? 'use' : 'click');
  });

  canvas.addEventListener('mousemove', (event) => {
    const point = toCanvas(event);
    const hit = hitTest(world, point.x, point.y);
    canvas.style.cursor = hit ? 'pointer' : 'default';
    // A tooltip on the canvas title, so the hovered thing names itself.
    canvas.title = hit ? hotspotLabel(world, hit) : '';
  });
}

/** A human label for a hit-test result, for the hover tooltip. */
function hotspotLabel(world, hit) {
  if (hit.startsWith('inventory:')) {
    const item = world.inventory.find((i) => i.id === hit.slice('inventory:'.length));
    return item ? `${item.name} — ${item.hint}` : '';
  }
  return HOTSPOTS[hit] ? HOTSPOTS[hit].label : '';
}
