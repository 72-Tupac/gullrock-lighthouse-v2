// The Last Light of Gullrock — game loop and wiring: canvas, world, input,
// sound and the screenshot scenes, in one place.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createWorld, tick } from './world.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { playSound } from './audio.js';
import { stageShot, shotFromUrl } from './shots.js';
import { seedFromUrl } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const seed = seedFromUrl(window.location.search);
const world = createWorld(seed);

// A ?shot= URL stages a screenshot scene instead of a fresh game.
const shot = shotFromUrl(window.location.search);
if (shot !== 'start' || new URLSearchParams(window.location.search).has('shot')) {
  stageShot(shot, world);
}

bindInput(canvas, world, playSound);

// The status line, read aloud for screen readers, mirrors the dialogue box.
const status = document.getElementById('status');
let lastSpoken = '';
function announce() {
  const line = `${world.speaker}: ${world.dialogue}`;
  if (line !== lastSpoken) {
    lastSpoken = line;
    if (status) status.textContent = line;
  }
}

let last = performance.now();
// Paint one frame at once, so the game is visible the moment the page
// loads (and so a screenshot taken right after load always has a frame).
render(ctx, world);
announce();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  tick(world, dt);
  render(ctx, world);
  announce();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
