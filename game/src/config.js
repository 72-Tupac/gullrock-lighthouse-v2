// Every tuning number, colour and piece of text in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends on
// the screen size. The game is "The Last Light of Gullrock": Mara, keeper of the Gullrock
// lighthouse, must light the great lamp before the storm reaches the ships.

export const FIELD = { width: 1280, height: 720, floorY: 500, inventoryY: 640 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How fast Mara walks across the lantern room, in logical pixels per second. */
export const WALK_SPEED = 300;

/** Where Mara stands when the game begins, and how wide she is (for hit-testing the floor). */
export const MARA = { startX: 450, width: 54, height: 118 };

export const PALETTE = {
  wall: '#4a3220',
  wallDark: '#3a2718',
  wallLight: '#5d4128',
  floor: '#6b4a2c',
  floorDark: '#54371f',
  sky: '#16283e',
  skyLight: '#274a6b',
  sea: '#1d4a5e',
  moon: '#f5e9c8',
  brass: '#c9973f',
  brassDark: '#8a6420',
  brassLight: '#f2c94c',
  glass: '#bfe3ea',
  glassDark: '#7fb3c4',
  lensGlow: '#ffd97a',
  beam: 'rgba(255, 214, 120, 0.28)',
  maraCoat: '#c0392b',
  maraScarf: '#f2c94c',
  bramCoat: '#2e4a6b',
  bramBeard: '#e8e2d4',
  parchment: '#f5e9c8',
  parchmentDark: '#e0cfa0',
  ink: '#2b2018',
  panel: '#2a1f14',
  panelEdge: '#6b4a2c',
  text: '#f5e9c8',
  muted: '#c9b18a',
  hotspot: '#ffd97a',
  danger: '#e5534b',
};

/** The inventory strip: how many slots it shows and how big each one is. */
export const INVENTORY = { slots: 6, slot: 64, gap: 12 };

/** Every item the game can hold, in the order its icon is drawn. */
export const ITEMS = {
  matches: { name: 'Matches', blurb: 'A box of matches, half full.' },
  oilcan: { name: 'Oil can', blurb: 'A brass oil can. Empty.' },
  oilcanFull: { name: 'Oil can', blurb: 'A brass oil can, full of lamp oil.' },
  key: { name: 'Winding key', blurb: 'A brass winding key, heavy and warm.' },
  candle: { name: 'Candle', blurb: 'A stub of a beeswax candle.' },
  litCandle: { name: 'Lit candle', blurb: 'A lit beeswax candle, its flame steady.' },
};

/**
 * The clickable places in the lantern room. Each one names the rect the pointer tests,
 * the label shown on hover, and the floor x Mara walks to before she acts on it.
 */
export const HOTSPOTS = {
  lens: { x: 590, y: 80, w: 240, h: 400, walkX: 700, label: 'The great lens' },
  mechanism: { x: 640, y: 470, w: 160, h: 75, walkX: 700, label: 'The winding mechanism' },
  toolbox: { x: 300, y: 555, w: 110, h: 70, walkX: 360, label: 'The toolbox' },
  barrel: { x: 950, y: 430, w: 130, h: 170, walkX: 1010, label: 'The oil barrel' },
  workbench: { x: 60, y: 380, w: 230, h: 160, walkX: 200, label: 'The workbench' },
  bram: { x: 1080, y: 380, w: 110, h: 180, walkX: 1050, label: 'Old Bram' },
  lever: { x: 855, y: 175, w: 55, h: 100, walkX: 860, label: 'The lamp lever' },
  door: { x: 1150, y: 150, w: 110, h: 390, walkX: 1150, label: 'The gallery door' },
};

/** What Bram says. He remembers what Mara has done, so his lines change as the lamp is fixed. */
export const BRAM_LINES = {
  intro: [
    "Storm's coming in off the sea, Mara. The lamp's dark, and the ships are out there.",
    'Wind her, fuel her, and mend that cracked lens — in that order, if you can. Start with my old toolbox.',
  ],
  afterKey: [
    'There she hums! The gears remember your grandfather’s hands.',
    'Now she needs oil. The barrel by the door is full — take the can to it.',
  ],
  afterOil: [
    'Oil in her belly. Good. But that crack in the lens will scatter the light.',
    'Beeswax and a warm flame, girl — my grandmother mended glass that way. There’s a candle on the bench.',
  ],
  afterMend: [
    'The crack’s sealed tight as a drum. Pull the lever, Mara. Light her up.',
  ],
  win: [
    'Look at her go! The ships will see Gullrock tonight. Your grandfather would be proud.',
  ],
  idle: [
    'The sea doesn’t wait, Mara. Wind her, fuel her, mend her — then light her.',
  ],
};

/** Narration lines Mara thinks or says when something happens. */
export const NARRATION = {
  title: 'Gullrock Lighthouse — the last night of the storm season.',
  takeKey: 'Mara takes the brass winding key. It is heavy, and warm from the toolbox.',
  wound: 'The key turns. Deep inside the lamp, the gears catch and begin to hum.',
  needKey: 'The mechanism is still. It needs the winding key first.',
  fillCan: 'Mara fills the oil can from the barrel. It sloshes, full and heavy.',
  needCan: 'The barrel is full of lamp oil — but Mara needs the empty oil can to carry it.',
  fueled: 'Mara pours the oil into the lamp. The wick drinks it up.',
  takeCandle: 'Mara takes the beeswax candle from the workbench.',
  litCandle: 'The match flares. The candle burns steady and warm.',
  needCandle: 'The lens is cracked. Bram said beeswax and a warm flame would mend it.',
  mended: 'Mara holds the flame to the crack. The wax melts in, and the glass is whole again.',
  leverLocked: 'The lever will not move. The lamp still needs something — wind, oil, or a mended lens.',
  leverReady: 'Mara pulls the lever. The great lens wakes.',
  winTitle: 'The light is lit.',
  winBody: 'The beam sweeps out over the black sea, and the ships turn toward home. Gullrock shines again.',
  wrongUse: 'That does not work here.',
  examineLens: 'The great lens — a wall of glass and brass. A crack runs through it like lightning.',
  examineLensMended: 'The great lens, whole again. The glass is clear as still water.',
  examineDoor: 'The gallery door, shut against the wind. The storm rattles it in its frame.',
  examineBarrel: 'A barrel of lamp oil, full to the brim.',
  examineBench: 'The workbench: tools, rags, and a stub of a beeswax candle.',
  examineToolbox: 'Bram’s old toolbox. The lid is shut.',
  examineToolboxOpen: 'The toolbox stands open. The winding key is gone — Mara has it now.',
  examineMechanism: 'The winding mechanism: brass gears and a keyhole, still as a held breath.',
  examineMechanismWound: 'The mechanism hums softly, wound and ready.',
  examineLever: 'The lamp lever, brass and worn smooth by a hundred years of keepers.',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
