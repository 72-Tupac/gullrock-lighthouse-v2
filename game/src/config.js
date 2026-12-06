// The Last Light of Gullrock — constants: canvas, hotspots, puzzle order, dialogue.
// Every hotspot is a rectangle on the 1280x720 canvas; the game logic in world.js
// reads these shapes, and render.js draws the markers over them.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const GAME_TITLE = 'The Last Light of Gullrock';

// Puzzle stages, in the order the story demands them.
export const STAGE_WIND = 0;
export const STAGE_FUEL = 1;
export const STAGE_MEND = 2;
export const STAGE_LEVER = 3;
export const STAGE_LIT = 4;

export const STAGE_NAMES = ['wind the mechanism', 'fuel the lamp', 'mend the lens', 'pull the lever'];

// Hotspots: what the player can click. x, y, w, h in canvas pixels.
export const HOTSPOTS = {
  mechanism: { x: 560, y: 415, w: 160, h: 120, label: 'Brass mechanism' },
  lamp: { x: 590, y: 340, w: 100, h: 70, label: 'Oil lamp' },
  lens: { x: 480, y: 110, w: 320, h: 260, label: 'Cracked lens' },
  lever: { x: 1080, y: 430, w: 90, h: 150, label: 'Great lever' },
  bram: { x: 150, y: 330, w: 110, h: 260, label: 'Old Bram' },
  workbench: { x: 880, y: 480, w: 220, h: 120, label: 'Workbench' },
  mara: { x: 300, y: 380, w: 90, h: 210, label: 'Mara' },
};

// Inventory items, in the order they appear on the strip.
export const ITEMS = {
  key: { id: 'key', name: 'Brass key', hint: 'A heavy brass key, warm from Mara’s pocket.' },
  oil: { id: 'oil', name: 'Oil can', hint: 'A dented can of lamp oil, sloshing half full.' },
  candle: { id: 'candle', name: 'Candle', hint: 'A stub of candle, unlit. It needs a flame.' },
  litCandle: { id: 'litCandle', name: 'Lit candle', hint: 'A candle burning steady — hot enough to seal wax.' },
};

// What each hotspot says when clicked with no item selected, per stage.
export const EXAMINE = {
  mechanism: [
    'The brass mechanism stands still. Its gears need winding before anything else will move.',
    'The mechanism ticks along nicely now, wound and ready.',
    'The mechanism ticks along nicely now, wound and ready.',
    'The mechanism ticks along nicely now, wound and ready.',
    'The mechanism hums beneath the light it helped wake.',
  ],
  lamp: [
    'The lamp is dark and dry. It cannot burn until the mechanism is wound.',
    'The lamp is dry as bone. It needs oil before it can burn.',
    'The lamp is full of oil now, waiting for a whole lens to hold its flame.',
    'The lamp is ready. Pull the lever and let it burn.',
    'The lamp burns bright — the light is lit!',
  ],
  lens: [
    'A great crack runs through the lens. No light could pass through it whole — yet.',
    'The lens is still cracked. Oil will not mend glass.',
    'The crack gapes open. Wax and a steady flame could seal it — if you had one lit.',
    'The lens is whole again, its seam shining gold. Pull the lever!',
    'The lens throws the beam far out to sea, clear and true.',
  ],
  lever: [
    'The great lever will not budge. The lamp is not ready for it.',
    'The great lever will not budge. The lamp is not ready for it.',
    'The great lever will not budge. The lamp is not ready for it.',
    'The lever waits, heavy and patient. One pull, and the light wakes.',
    'The lever rests where Mara pulled it. The light is lit.',
  ],
  workbench: [
    'The workbench holds tools, rags, and a stub of candle. The candle is unlit.',
    'The workbench holds tools, rags, and a stub of candle. The candle is unlit.',
    'The workbench holds tools, rags, and a stub of candle. The candle is unlit.',
    'The workbench holds tools, rags, and a stub of candle. The candle is unlit.',
    'The workbench can wait. The light is lit.',
  ],
  bram: [
    'Old Bram leans by the door, arms folded, watching the storm roll in.',
    'Old Bram leans by the door, arms folded, watching the storm roll in.',
    'Old Bram leans by the door, arms folded, watching the storm roll in.',
    'Old Bram leans by the door, arms folded, watching the storm roll in.',
    'Old Bram stands tall in the doorway, lit gold by the beam.',
  ],
  mara: [
    'Mara, keeper of Gullrock Light, wipes her hands and looks to the lamp.',
    'Mara, keeper of Gullrock Light, wipes her hands and looks to the lamp.',
    'Mara, keeper of Gullrock Light, wipes her hands and looks to the lamp.',
    'Mara, keeper of Gullrock Light, wipes her hands and looks to the lamp.',
    'Mara stands in the beam’s glow, smiling at last.',
  ],
};

// Hints for a wrong item or a wrong order.
export const HINTS = {
  wrongOrder: 'Not yet — the lamp must be readied in order: wind, then oil, then mend.',
  wrongItemMechanism: 'That will not wind the mechanism. The brass key is made for this.',
  wrongItemLamp: 'That will not fuel the lamp. The oil can is what it drinks.',
  wrongItemLens: 'That will not mend the lens. A lit candle, and wax, could seal the crack.',
  wrongItemLever: 'The lever needs no tool — only a lamp that is ready.',
  needFlame: 'The candle is unlit. Light it at the workbench candle first.',
};

// Old Bram remembers what has been done: his lines follow the stage.
export const BRAM_LINES = [
  '“The storm is coming, Mara. You’ll never get that light lit in time.”',
  '“Well — the old gears are ticking again. Maybe there’s hope yet.”',
  '“Hear that? The lamp sounds healthier already. Keep at it, girl.”',
  '“The lens holds! The crack is sealed! Pull the lever, Mara — pull it!”',
  '“Ha! There she shines! Gullrock Light lives again!”',
];

// Mara's own spoken line, shown when the player does something right.
export const MARA_LINES = {
  wind: '“There — the gears catch. The mechanism winds, slow and sure.”',
  fuel: '“Oil in the lamp. She’ll burn now, if the lens will hold her.”',
  lightCandle: '“A flame, at last. Steady now — this will seal the lens.”',
  mend: '“Wax in the crack… there. The lens is whole. Gold as sunrise.”',
  lever: '“Now — light! THE LIGHT IS LIT!”',
  start: '“The storm is coming, and the lamp is dark. Wind the mechanism, Mara. Begin.”',
};

export const WIN_LINE = 'The light is lit. Gullrock Light sweeps out to sea, and the ships will find their way home.';
