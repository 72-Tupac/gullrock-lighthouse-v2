// Boot and the one loop: clicks are taken every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between three screens: title, play and win.
//
// ?seed=N fixes the random pattern. ?shot=start|play|dialogue|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady for
// a screenshot.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

/** Play the named sound, when there is one to play. */
function playSound(name) {
  if (name) audio.play(name);
}

function runShot(name) {
  const scene = stageShot(name, world);
  void scene;
  // Paint once synchronously: a headless screenshot can fire before the first
  // requestAnimationFrame, so the frame must already be on the canvas at load.
  renderer.draw(world.state);
  let painted = 0;
  function paint() {
    renderer.draw(world.state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      audio.unlock();
      const state = world.state;
      if (state.screen === 'title') {
        world.beginGame();
        announce('Playing. Talk to Bram, and light the lamp.');
      } else if (state.screen === 'win') {
        world.reset();
        announce('The Last Light of Gullrock. Click to begin.');
      } else if (state.dialogue.length > 0) {
        world.advanceDialogue();
        playSound('click');
      }
    }

    for (const click of input.takeClicks()) {
      audio.unlock();
      const state = world.state;
      if (state.screen === 'title') {
        world.beginGame();
        announce('Playing. Talk to Bram, and light the lamp.');
      } else if (state.screen === 'win') {
        world.reset();
        announce('The Last Light of Gullrock. Click to begin.');
      } else {
        playSound(world.clickAt(click.x, click.y));
      }
    }

    while (accumulator >= STEP) {
      const sound = world.step(STEP);
      playSound(sound);
      accumulator -= STEP;
    }

    renderer.draw(world.state);
  }

  // Leaving the tab pauses nothing (a point-and-click waits for you), but the loop keeps
  // its own time honest by dropping a long stall rather than replaying it.
  announce('The Last Light of Gullrock. Click to begin.');
  // Paint once synchronously so the title is on the canvas before the first frame.
  renderer.draw(world.state);
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
