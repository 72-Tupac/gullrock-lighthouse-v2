// The Last Light of Gullrock — screenshot scenes behind ?shot=start|play|
// dialogue|end (plus &seed=). Each scene plays the real rules forward from
// a fresh world by calling the same clickHotspot the player uses, so every
// frame is what a short game really looks like, and the same seed always
// gives the same frame.

import { createWorld, clickHotspot, selectItem } from './world.js';
import { BRAM_LINES, MARA_LINES } from './config.js';

/** Use an inventory item on a hotspot, the way a player would. The selection
 * is set directly (not toggled): the candle is already selected after it is
 * lit, and toggling would put it away again. */
function use(world, itemId, hotspotId) {
  world.selected = itemId;
  clickHotspot(world, hotspotId);
}

/**
 * Set `world` to the named scene and return the dialogue line to show.
 * Unknown names fall back to the opening scene.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    // Mid-game: the mechanism is wound, and Mara holds the oil can over the
    // lamp — two objects still in the strip (oil can, candle).
    use(world, 'key', 'mechanism');
    selectItem(world, 'oil');
    world.lastHotspot = 'lamp';
    world.speaker = 'Mara';
    world.dialogue = '“The gears tick again. Now the lamp — she needs oil before she can burn.”';
    return world;
  }
  if (name === 'dialogue') {
    // Bram talking, after the mechanism has been wound: his line has changed.
    use(world, 'key', 'mechanism');
    clickHotspot(world, 'bram');
    world.lastHotspot = 'bram';
    return world;
  }
  if (name === 'end') {
    // The win: all three puzzles solved, the lever pulled, the beam lit.
    use(world, 'key', 'mechanism');
    use(world, 'oil', 'lamp');
    selectItem(world, 'candle');
    clickHotspot(world, 'workbench');
    use(world, 'litCandle', 'lens');
    clickHotspot(world, 'lever');
    world.lastHotspot = 'lever';
    return world;
  }
  // start: the opening scene, fresh world, Mara's opening line.
  world.lastHotspot = 'mechanism';
  world.speaker = 'Mara';
  world.dialogue = MARA_LINES.start;
  return world;
}

/** Read the shot name from the page's URL (?shot=...). */
export function shotFromUrl(search) {
  const params = new URLSearchParams(search || '');
  return params.get('shot') || 'start';
}

export { BRAM_LINES, createWorld };
