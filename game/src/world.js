// The Last Light of Gullrock — game state and puzzle logic.
// The story runs in four stages: wind the mechanism, fuel the lamp, mend the
// lens, pull the lever. Inventory items are selected, then used on hotspots.
// Old Bram remembers what has been done: his dialogue follows the stage.

import {
  BRAM_LINES,
  EXAMINE,
  HINTS,
  HOTSPOTS,
  ITEMS,
  MARA_LINES,
  STAGE_FUEL,
  STAGE_LEVER,
  STAGE_LIT,
  STAGE_MEND,
  STAGE_WIND,
  WIN_LINE,
} from './config.js';

export function createWorld(seed) {
  return {
    seed,
    stage: STAGE_WIND,
    // What Mara carries. The candle starts unlit; lighting it swaps it.
    inventory: [ITEMS.key, ITEMS.oil, ITEMS.candle],
    selected: null,
    // What has been done, so Bram (and the room) can remember it.
    done: { wound: false, oiled: false, mended: false, candleLit: false, lit: false },
    // The line shown in the dialogue box at the bottom of the screen.
    dialogue: MARA_LINES.start,
    speaker: 'Mara',
    // A soft pulse on the hotspot that just answered, for the hover glow.
    lastHotspot: null,
    // Seconds since the game began; drives the rain, the sea and the flicker.
    time: 0,
  };
}

/** The names of the items Mara currently carries. */
export function inventoryIds(world) {
  return world.inventory.map((item) => item.id);
}

/** Set the dialogue line and who says it. */
export function say(world, speaker, line) {
  world.speaker = speaker;
  world.dialogue = line;
}

/** Bram's current line, from what has been done so far. */
export function bramLine(world) {
  return BRAM_LINES[world.stage];
}

/** Clicking an inventory item selects it (click again to put it away). */
export function selectItem(world, itemId) {
  world.selected = world.selected === itemId ? null : itemId;
  const item = world.inventory.find((i) => i.id === itemId);
  if (item) say(world, 'Mara', item.hint);
  return world.selected;
}

/** Light the candle at the workbench: the unlit candle becomes a lit one. */
function lightCandle(world) {
  world.inventory = world.inventory.map((item) => (item.id === 'candle' ? ITEMS.litCandle : item));
  world.done.candleLit = true;
  world.selected = 'litCandle';
  say(world, 'Mara', MARA_LINES.lightCandle);
}

/** Try to use the selected item on a hotspot. Returns true when it did something. */
function useItemOn(world, hotspotId, itemId) {
  // The lever takes no tool at all.
  if (hotspotId === 'lever') {
    say(world, 'Mara', HINTS.wrongItemLever);
    return false;
  }
  if (hotspotId === 'mechanism') {
    if (itemId === 'key' && world.stage === STAGE_WIND) {
      world.done.wound = true;
      world.stage = STAGE_FUEL;
      world.inventory = world.inventory.filter((i) => i.id !== 'key');
      world.selected = null;
      say(world, 'Mara', MARA_LINES.wind);
      return true;
    }
    if (itemId !== 'key') { say(world, 'Mara', HINTS.wrongItemMechanism); return false; }
    say(world, 'Mara', HINTS.wrongOrder);
    return false;
  }
  if (hotspotId === 'lamp') {
    if (itemId === 'oil' && world.stage === STAGE_FUEL) {
      world.done.oiled = true;
      world.stage = STAGE_MEND;
      world.inventory = world.inventory.filter((i) => i.id !== 'oil');
      world.selected = null;
      say(world, 'Mara', MARA_LINES.fuel);
      return true;
    }
    if (itemId !== 'oil') { say(world, 'Mara', HINTS.wrongItemLamp); return false; }
    say(world, 'Mara', HINTS.wrongOrder);
    return false;
  }
  if (hotspotId === 'lens') {
    if (itemId === 'candle') { say(world, 'Mara', HINTS.needFlame); return false; }
    if (itemId === 'litCandle' && world.stage === STAGE_MEND) {
      world.done.mended = true;
      world.stage = STAGE_LEVER;
      world.inventory = world.inventory.filter((i) => i.id !== 'litCandle');
      world.selected = null;
      say(world, 'Mara', MARA_LINES.mend);
      return true;
    }
    if (itemId !== 'litCandle') { say(world, 'Mara', HINTS.wrongItemLens); return false; }
    say(world, 'Mara', HINTS.wrongOrder);
    return false;
  }
  if (hotspotId === 'workbench') {
    if (itemId === 'candle' && !world.done.candleLit) {
      lightCandle(world);
      return true;
    }
    say(world, 'Mara', 'The workbench is where the candle waits for a flame.');
    return false;
  }
  // Bram and Mara take no items; they talk instead.
  say(world, 'Mara', 'That is not for them.');
  return false;
}

/**
 * The main click: a hotspot id, or 'inventory:<itemId>' for the strip.
 * Returns 'used' when a puzzle step advanced, 'lit' when the lamp lit,
 * 'talked' when Bram spoke, and 'examined' otherwise.
 */
export function clickHotspot(world, hotspotId) {
  world.lastHotspot = hotspotId;
  if (hotspotId.startsWith('inventory:')) {
    selectItem(world, hotspotId.slice('inventory:'.length));
    return 'examined';
  }
  if (hotspotId === 'bram') {
    say(world, 'Old Bram', bramLine(world));
    return 'talked';
  }
  if (world.selected) {
    const used = useItemOn(world, hotspotId, world.selected);
    return used ? 'used' : 'examined';
  }
  if (hotspotId === 'lever') {
    if (world.stage === STAGE_LEVER) {
      world.done.lit = true;
      world.stage = STAGE_LIT;
      say(world, 'Mara', MARA_LINES.lever);
      return 'lit';
    }
    say(world, 'Mara', EXAMINE.lever[world.stage]);
    return 'examined';
  }
  if (hotspotId === 'workbench' && !world.done.candleLit && world.stage === STAGE_MEND) {
    // A gentle nudge: the candle can be lit here once the lens is the task.
    say(world, 'Mara', 'The candle on the workbench — select it in your inventory, then use it here to light it.');
    return 'examined';
  }
  const lines = EXAMINE[hotspotId];
  if (lines) say(world, 'Mara', lines[world.stage]);
  return 'examined';
}

/** Advance the clock; the room's rain, sea and flicker follow it. */
export function tick(world, dt) {
  world.time += dt;
}

/** The goal line, for the win screen. */
export function winLine() {
  return WIN_LINE;
}

/** Which hotspots glow as usable right now (the next step, plus Bram, who always talks). */
export function activeHotspots(world) {
  const next = ['mechanism', 'lamp', 'lens', 'lever'][world.stage] || null;
  const list = ['bram'];
  if (next) list.push(next);
  if (world.stage === STAGE_MEND && !world.done.candleLit) list.push('workbench');
  return list;
}

export { HOTSPOTS };
