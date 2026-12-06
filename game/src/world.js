// The game itself: Mara, the lantern room, the inventory, the puzzles and Bram, the
// sailor who remembers what Mara has done. The world knows nothing about pixels or the
// pointer; the renderer paints this state and the input layer calls its actions.
import { BRAM_LINES, FIELD, HOTSPOTS, INVENTORY, MARA, NARRATION, WALK_SPEED } from './config.js';

/** The three jobs that must be done before the lamp will light, in story order. */
const JOBS = ['wound', 'fueled', 'mended'];

/** How close Mara must get to a hotspot's floor x before she acts on it. */
const ARRIVE = 4;

export function createWorld() {
  const state = freshState();

  /** A brand-new game: Mara by the workbench, matches and an empty oil can in her pocket. */
  function freshState() {
    return {
      screen: 'title',
      mara: { x: MARA.startX, targetX: MARA.startX, walking: false, facing: 1, bob: 0 },
      inventory: ['matches', 'oilcan'],
      selected: null,
      flags: { toolboxOpen: false, wound: false, fueled: false, mended: false, lit: false, talked: false },
      dialogue: [],
      hover: null,
      time: 0,
      elapsed: 0,
      clicks: 0,
      winSeconds: 0,
      pendingAction: null,
    };
  }

  function reset() {
    const next = freshState();
    for (const key of Object.keys(next)) state[key] = next[key];
  }

  /** Say a line (or several) in the dialogue box: { speaker, text }. */
  function say(speaker, lines) {
    for (const text of lines) state.dialogue.push({ speaker, text });
  }

  function hasItem(id) {
    return state.inventory.includes(id);
  }

  function takeItem(id) {
    const index = state.inventory.indexOf(id);
    if (index !== -1) state.inventory.splice(index, 1);
    if (state.selected === id) state.selected = null;
  }

  function giveItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
  }

  /** How many of the three lamp jobs are done: what Bram remembers when Mara talks to him. */
  function jobsDone() {
    return JOBS.filter((job) => state.flags[job]).length;
  }

  /** Bram's lines, chosen by what Mara has already done. */
  function talkToBram() {
    const flags = state.flags;
    if (flags.lit) say('Bram', BRAM_LINES.win);
    else if (flags.mended) say('Bram', BRAM_LINES.afterMend);
    else if (flags.fueled) say('Bram', BRAM_LINES.afterOil);
    else if (flags.wound) say('Bram', BRAM_LINES.afterKey);
    else if (!flags.talked) {
      flags.talked = true;
      say('Bram', BRAM_LINES.intro);
    } else say('Bram', BRAM_LINES.idle);
  }

  /**
   * What happens when Mara reaches a hotspot, with `item` the inventory item she is
   * carrying to it (or null when she just clicks it). Each puzzle is solved from the story:
   * the key winds the gears, the oil fuels the wick, the warm wax mends the glass.
   */
  function actOn(hotspot, item) {
    const flags = state.flags;
    switch (hotspot) {
      case 'toolbox': {
        if (!flags.toolboxOpen) {
          flags.toolboxOpen = true;
          giveItem('key');
          say('Mara', [NARRATION.takeKey]);
          return 'pickup';
        }
        say('Mara', [NARRATION.examineToolboxOpen]);
        return 'click';
      }
      case 'mechanism': {
        if (!flags.wound) {
          if (item === 'key') {
            flags.wound = true;
            takeItem('key');
            say('Mara', [NARRATION.wound]);
            return 'success';
          }
          say('Mara', [item ? NARRATION.wrongUse : NARRATION.needKey]);
          return item ? 'wrong' : 'click';
        }
        say('Mara', [NARRATION.examineMechanismWound]);
        return 'click';
      }
      case 'barrel': {
        if (item === 'oilcan' || (item === null && hasItem('oilcan'))) {
          takeItem('oilcan');
          giveItem('oilcanFull');
          say('Mara', [NARRATION.fillCan]);
          return 'pickup';
        }
        if (hasItem('oilcanFull')) {
          say('Mara', [NARRATION.examineBarrel]);
          return 'click';
        }
        say('Mara', [NARRATION.needCan]);
        return 'click';
      }
      case 'workbench': {
        if (!hasItem('candle') && !hasItem('litCandle')) {
          giveItem('candle');
          say('Mara', [NARRATION.takeCandle]);
          return 'pickup';
        }
        say('Mara', [NARRATION.examineBench]);
        return 'click';
      }
      case 'lens': {
        if (!flags.fueled && item === 'oilcanFull') {
          flags.fueled = true;
          takeItem('oilcanFull');
          giveItem('oilcan');
          say('Mara', [NARRATION.fueled]);
          return 'success';
        }
        if (!flags.mended && item === 'litCandle') {
          flags.mended = true;
          say('Mara', [NARRATION.mended]);
          return 'success';
        }
        if (!flags.fueled && !flags.mended) {
          say('Mara', [NARRATION.examineLens]);
          return 'click';
        }
        if (flags.fueled && !flags.mended) {
          say('Mara', [item ? NARRATION.wrongUse : NARRATION.needCandle]);
          return item ? 'wrong' : 'click';
        }
        say('Mara', [NARRATION.examineLensMended]);
        return 'click';
      }
      case 'bram': {
        talkToBram();
        return 'click';
      }
      case 'lever': {
        if (flags.wound && flags.fueled && flags.mended) {
          flags.lit = true;
          state.screen = 'win';
          state.winSeconds = state.elapsed;
          state.dialogue = [];
          say('Bram', BRAM_LINES.win);
          return 'win';
        }
        say('Mara', [NARRATION.leverLocked]);
        return 'wrong';
      }
      case 'door': {
        say('Mara', [NARRATION.examineDoor]);
        return 'click';
      }
      default:
        return 'click';
    }
  }

  /**
   * Using one inventory item on another: the matches light the candle. Anything else is
   * the wrong pairing, and the game says so rather than silently doing nothing.
   */
  function useItemOn(item, target) {
    if ((item === 'matches' && target === 'candle') || (item === 'candle' && target === 'matches')) {
      takeItem('candle');
      giveItem('litCandle');
      say('Mara', [NARRATION.litCandle]);
      return 'success';
    }
    say('Mara', [NARRATION.wrongUse]);
    return 'wrong';
  }

  /** Walk Mara to a floor x, then run `action` when she arrives. */
  function walkTo(x, action) {
    state.mara.targetX = Math.max(60, Math.min(FIELD.width - 60, x));
    state.pendingAction = action ?? null;
    if (Math.abs(state.mara.x - state.mara.targetX) <= ARRIVE) {
      state.mara.walking = false;
      const pending = state.pendingAction;
      state.pendingAction = null;
      return pending ? pending() : 'click';
    }
    state.mara.walking = true;
    state.mara.facing = state.mara.targetX >= state.mara.x ? 1 : -1;
    return null;
  }

  /**
   * One click in the scene, in logical coordinates. Returns the sound to play
   * ('click' | 'pickup' | 'wrong' | 'success' | 'win' | null when Mara is still walking).
   */
  function clickAt(x, y) {
    state.clicks += 1;
    if (state.screen !== 'play') return 'click';
    if (state.dialogue.length > 0) {
      state.dialogue.shift();
      return 'click';
    }
    if (y >= FIELD.inventoryY) {
      const item = itemAt(x, y);
      if (item) {
        if (state.selected && state.selected !== item) {
          const used = state.selected;
          state.selected = null;
          return useItemOn(used, item);
        }
        state.selected = state.selected === item ? null : item;
        return 'click';
      }
      return 'click';
    }
    const hotspot = hotspotAt(x, y);
    if (hotspot) {
      const item = state.selected;
      state.selected = null;
      const spot = HOTSPOTS[hotspot];
      return walkTo(spot.walkX, () => actOn(hotspot, item));
    }
    if (state.selected) {
      const item = state.selected;
      state.selected = null;
      return walkTo(x, () => {
        say('Mara', [NARRATION.wrongUse]);
        return 'wrong';
      });
    }
    return walkTo(x, null);
  }

  /** The hotspot under a logical point, or null. The topmost (smallest) rect wins. */
  function hotspotAt(x, y) {
    let best = null;
    let bestArea = Infinity;
    for (const [id, spot] of Object.entries(HOTSPOTS)) {
      if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) {
        const area = spot.w * spot.h;
        if (area < bestArea) {
          bestArea = area;
          best = id;
        }
      }
    }
    return best;
  }

  /** The inventory item under a logical point in the inventory strip, or null. */
  function itemAt(x, y) {
    if (y < FIELD.inventoryY) return null;
    const { slot, gap } = INVENTORY;
    const stripX = 100;
    const stripY = FIELD.inventoryY + 8;
    for (let index = 0; index < state.inventory.length; index += 1) {
      const sx = stripX + index * (slot + gap);
      if (x >= sx && x <= sx + slot && y >= stripY && y <= stripY + slot) return state.inventory[index];
    }
    return null;
  }

  /** Advance one frame: the clock, Mara's walk, and the action she arrives to do. */
  function step(dt) {
    state.time += dt;
    if (state.screen === 'play') state.elapsed += dt;
    const mara = state.mara;
    if (mara.walking) {
      const distance = mara.targetX - mara.x;
      const stride = WALK_SPEED * dt;
      mara.bob += dt * 10;
      if (Math.abs(distance) <= Math.max(stride, ARRIVE)) {
        mara.x = mara.targetX;
        mara.walking = false;
        const pending = state.pendingAction;
        state.pendingAction = null;
        if (pending) return pending();
      } else {
        mara.x += Math.sign(distance) * stride;
        mara.facing = distance >= 0 ? 1 : -1;
      }
    }
    return null;
  }

  /** Dismiss the title and begin: Bram speaks his first lines. */
  function beginGame() {
    if (state.screen !== 'title') return;
    state.screen = 'play';
    state.elapsed = 0;
    talkToBram();
  }

  /** The dialogue line on screen now, or null. */
  function currentLine() {
    return state.dialogue.length > 0 ? state.dialogue[0] : null;
  }

  /** Advance the dialogue box by one line; true when a line was shown. */
  function advanceDialogue() {
    if (state.dialogue.length === 0) return false;
    state.dialogue.shift();
    return true;
  }

  return {
    state,
    reset,
    step,
    clickAt,
    hotspotAt,
    itemAt,
    actOn,
    useItemOn,
    walkTo,
    beginGame,
    talkToBram,
    currentLine,
    advanceDialogue,
    jobsDone,
    hasItem,
    giveItem,
    takeItem,
    say,
  };
}
