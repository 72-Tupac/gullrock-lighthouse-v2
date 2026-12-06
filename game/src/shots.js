// The screenshot scenes behind ?shot=start|play|dialogue|end. Each one plays the real
// rules forward from a fresh world — the same clicks a player would make, walked by Mara
// herself — so the frame is what a short game really looks like, and the same seed always
// gives the same frame.
//
//   start    the room as Mara finds it: Bram's first lines, matches and oil can in her pocket
//   play     the gears wound and the lamp fuelled, Bram on about the cracked lens
//   dialogue the candle lit, the lens mended, Bram telling her to pull the lever
//   end      the lamp lit and the beam sweeping out to sea
import { HOTSPOTS, STEP } from './config.js';

/** Steps of world time to run while Mara is still walking to an action. */
const SETTLE_STEPS = 60 * 8;

/** Dismiss every open dialogue line, the way a player's clicks would. */
function clearDialogue(world) {
  while (world.advanceDialogue()) {
    // Each advance drops one line.
  }
}

/**
 * Run the world forward until Mara has stopped walking and no action is pending
 * (or the cap is hit), then run a few more steps so the paint settles.
 */
function settle(world, extraSeconds = 0.5) {
  for (let index = 0; index < SETTLE_STEPS; index += 1) {
    world.step(STEP);
    if (!world.state.mara.walking && !world.state.pendingAction) break;
  }
  for (let index = 0; index < Math.round(extraSeconds / STEP); index += 1) world.step(STEP);
}

/** Walk Mara to a hotspot and act on it there, the way a player's click would. */
function goTo(world, hotspot, item) {
  clearDialogue(world);
  const spot = HOTSPOTS[hotspot];
  const held = item ?? world.state.selected;
  world.state.selected = null;
  world.walkTo(spot.walkX, () => world.actOn(hotspot, held));
  settle(world);
}

/** Use one inventory item on another, the way a player's two clicks would. */
function useOn(world, item, target) {
  clearDialogue(world);
  world.useItemOn(item, target);
  settle(world, 0.2);
}

/** The fixed click-script for a shot: the game played forward to that moment. */
const SCRIPTS = {
  start(world) {
    world.beginGame();
    settle(world, 1.2);
  },
  play(world) {
    world.beginGame();
    goTo(world, 'toolbox');
    goTo(world, 'mechanism', 'key');
    goTo(world, 'barrel', 'oilcan');
    goTo(world, 'lens', 'oilcanFull');
    goTo(world, 'workbench');
    goTo(world, 'bram');
    settle(world, 1.2);
  },
  dialogue(world) {
    SCRIPTS.play(world);
    useOn(world, 'matches', 'candle');
    goTo(world, 'lens', 'litCandle');
    goTo(world, 'bram');
    settle(world, 1.2);
  },
  end(world) {
    SCRIPTS.dialogue(world);
    goTo(world, 'lever');
    settle(world, 2.5);
  },
};

/**
 * Set `world` to the named scene (start, play, dialogue or end; any other name is start)
 * and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  const script = SCRIPTS[name] ?? SCRIPTS.start;
  script(world);
  return { screen: world.state.screen };
}
