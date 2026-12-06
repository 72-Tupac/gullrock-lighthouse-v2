// The Last Light of Gullrock — all canvas painting.
// A dusk lantern room, painted in code: stormy sea and moon through tall
// windows, the great cracked lens, brass, oil, a workbench, Old Bram by the
// door, and Mara in her red coat. No images are loaded; every brushstroke is
// a canvas call, so the game runs with no network at all.

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  GAME_TITLE,
  HOTSPOTS,
  STAGE_LIT,
  WIN_LINE,
} from './config.js';
import { activeHotspots } from './world.js';
import { makeRng } from './random.js';

const INVENTORY_Y = 636;
const DIALOGUE_Y = 566;
const DIALOGUE_H = 62;

/** A soft radial glow centred at (x, y). */
function glow(ctx, x, y, radius, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

/** A five-pointed star, the marker over a hotspot that can be used. */
function star(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawSkyAndSea(ctx, world, rng) {
  // Dusk sky through the windows, deep indigo to a bruised orange horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#1b2340');
  sky.addColorStop(0.55, '#3a3f6e');
  sky.addColorStop(0.8, '#8a5570');
  sky.addColorStop(1, '#d98a4e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 430);

  // The moon, low and pale, with a halo.
  glow(ctx, 1050, 120, 130, 'rgba(240,230,190,0.55)', 0.8);
  ctx.fillStyle = '#f2e9c8';
  ctx.beginPath();
  ctx.arc(1050, 120, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(200,190,150,0.7)';
  ctx.beginPath();
  ctx.arc(1038, 110, 8, 0, Math.PI * 2);
  ctx.arc(1062, 132, 6, 0, Math.PI * 2);
  ctx.fill();

  // Storm clouds, seeded so the same seed paints the same sky.
  ctx.fillStyle = 'rgba(20,24,48,0.75)';
  for (let i = 0; i < 9; i += 1) {
    const cx = rng() * CANVAS_WIDTH;
    const cy = 30 + rng() * 180;
    const cw = 120 + rng() * 180;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw, 26 + rng() * 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // The sea: dark, rolling bands with pale foam lines.
  const sea = ctx.createLinearGradient(0, 300, 0, 430);
  sea.addColorStop(0, '#2c4a6b');
  sea.addColorStop(1, '#16283e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 300, CANVAS_WIDTH, 130);
  ctx.strokeStyle = 'rgba(220,230,240,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    const y = 315 + i * 16;
    ctx.beginPath();
    for (let x = 0; x <= CANVAS_WIDTH; x += 16) {
      const wave = Math.sin((x / 90) + world.time * 0.7 + i * 1.3) * 5;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // Moonlight on the water.
  ctx.fillStyle = 'rgba(242,233,200,0.25)';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(990 + i * 14, 310 + i * 20, 130 - i * 22, 5);
  }
}

function drawRoom(ctx, world) {
  // Stone walls and floor of the lantern room.
  const wall = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  wall.addColorStop(0, '#4a3f38');
  wall.addColorStop(0.6, '#5d4f45');
  wall.addColorStop(1, '#3a2f28');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // Stone courses.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 60; y < CANVAS_HEIGHT; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y);
    ctx.stroke();
  }
  // Wooden floor.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, 560, CANVAS_WIDTH, 76);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let x = 0; x < CANVAS_WIDTH; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x, 636);
    ctx.stroke();
  }
}

/** The two arched window openings, as a path, for clipping the sky into them. */
function windowPath(ctx, f) {
  ctx.beginPath();
  ctx.moveTo(f.x, f.y + f.h);
  ctx.lineTo(f.x, f.y + 40);
  ctx.quadraticCurveTo(f.x + f.w / 2, f.y - 30, f.x + f.w, f.y + 40);
  ctx.lineTo(f.x + f.w, f.y + f.h);
  ctx.closePath();
}

const WINDOW_FRAMES = [
  { x: 60, y: 60, w: 200, h: 380 },
  { x: 1020, y: 60, w: 200, h: 380 },
];

/** Paint the sky and sea, clipped to the window openings, over the wall. */
function drawWindowViews(ctx, world, rng) {
  ctx.save();
  for (const f of WINDOW_FRAMES) windowPath(ctx, f);
  ctx.clip();
  drawSkyAndSea(ctx, world, rng);
  ctx.restore();
}

function drawWindows(ctx) {
  // Tall arched window frames over the painted sky; the glass is the view.
  for (const f of WINDOW_FRAMES) {
    ctx.strokeStyle = '#241a12';
    ctx.lineWidth = 12;
    windowPath(ctx, f);
    ctx.stroke();
    // Mullions.
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(f.x + f.w / 2, f.y + 20);
    ctx.lineTo(f.x + f.w / 2, f.y + f.h);
    ctx.moveTo(f.x + 14, f.y + 200);
    ctx.lineTo(f.x + f.w - 14, f.y + 200);
    ctx.stroke();
  }
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(220,230,245,0.28)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 24; i += 1) {
    const x = 70 + ((i * 53) % 190);
    const y = 80 + ((i * 97) % 300);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 22);
    ctx.stroke();
  }
}

function drawLens(ctx, world) {
  const cx = 640;
  const cy = 240;
  // Brass housing ring.
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath();
  ctx.arc(cx, cy, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b08a3e';
  ctx.beginPath();
  ctx.arc(cx, cy, 136, 0, Math.PI * 2);
  ctx.fill();
  // Glass: pale blue, brighter once mended, glowing once lit.
  const glass = ctx.createRadialGradient(cx - 30, cy - 40, 10, cx, cy, 135);
  if (world.done.lit) {
    glass.addColorStop(0, '#fff6c8');
    glass.addColorStop(0.6, '#ffe98a');
    glass.addColorStop(1, '#e8b64a');
  } else if (world.done.mended) {
    glass.addColorStop(0, '#dceef5');
    glass.addColorStop(0.6, '#a8cfe0');
    glass.addColorStop(1, '#6f9db5');
  } else {
    glass.addColorStop(0, '#c8dde8');
    glass.addColorStop(0.6, '#8fb2c4');
    glass.addColorStop(1, '#5d8296');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(cx, cy, 128, 0, Math.PI * 2);
  ctx.fill();
  // Fresnel rings.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  for (const r of [40, 75, 105]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (!world.done.mended) {
    // The crack: a jagged dark line across the glass.
    ctx.strokeStyle = 'rgba(30,30,40,0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(560, 140);
    ctx.lineTo(600, 190);
    ctx.lineTo(585, 230);
    ctx.lineTo(640, 260);
    ctx.lineTo(625, 310);
    ctx.lineTo(680, 350);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(600, 190);
    ctx.lineTo(640, 175);
    ctx.lineTo(668, 195);
    ctx.moveTo(625, 310);
    ctx.lineTo(590, 330);
    ctx.stroke();
  } else {
    // The mended seam: a golden line where the wax sealed the crack, with a
    // warm halo so the repair reads at a glance, even shrunken.
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(560, 140);
    ctx.lineTo(600, 190);
    ctx.lineTo(585, 230);
    ctx.lineTo(640, 260);
    ctx.lineTo(625, 310);
    ctx.lineTo(680, 350);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffe98a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(560, 140);
    ctx.lineTo(600, 190);
    ctx.lineTo(585, 230);
    ctx.lineTo(640, 260);
    ctx.lineTo(625, 310);
    ctx.lineTo(680, 350);
    ctx.stroke();
    glow(ctx, 620, 245, 110, 'rgba(242,193,78,0.55)', 0.55);
  }
  if (world.done.lit) glow(ctx, cx, cy, 260, 'rgba(255,230,140,0.75)', 0.9);
}

function drawLampAndMechanism(ctx, world) {
  // The oil lamp beneath the lens, with a flame when lit.
  const flicker = world.done.lit ? 1 + Math.sin(world.time * 9) * 0.12 : 0;
  ctx.fillStyle = '#7a5a28';
  ctx.fillRect(600, 380, 80, 26);
  ctx.beginPath();
  ctx.ellipse(640, 380, 52, 14, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#a8843c';
  ctx.fillRect(632, 352, 16, 30);
  if (world.done.lit) {
    glow(ctx, 640, 340, 60 * flicker, 'rgba(255,200,90,0.8)', 0.9);
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.ellipse(640, 338, 10, 18 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.ellipse(640, 342, 5, 9 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (world.done.oiled) {
    ctx.fillStyle = '#3a2c14';
    ctx.beginPath();
    ctx.arc(640, 348, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // The brass mechanism: gears under the lamp, turning once wound.
  const gearAngle = world.done.wound ? world.time * 0.8 : 0;
  ctx.save();
  ctx.translate(640, 470);
  ctx.rotate(gearAngle);
  ctx.fillStyle = '#8a6a2f';
  for (let i = 0; i < 8; i += 1) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -52, 12, 18);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b08a3e';
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4420';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // A small keyhole in the mechanism's side.
  ctx.fillStyle = '#2c1e0c';
  ctx.beginPath();
  ctx.arc(700, 470, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawLever(ctx, world) {
  // The great lever on the right wall, pulled down once the lamp is lit.
  const pulled = world.done.lit;
  ctx.fillStyle = '#4a3a22';
  ctx.fillRect(1108, 430, 34, 150);
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath();
  ctx.arc(1125, 440, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1125, 440);
  if (pulled) ctx.lineTo(1150, 520);
  else ctx.lineTo(1095, 500);
  ctx.stroke();
  ctx.fillStyle = '#e8c25e';
  ctx.beginPath();
  ctx.arc(pulled ? 1150 : 1095, pulled ? 520 : 500, 12, 0, Math.PI * 2);
  ctx.fill();
}

function drawWorkbench(ctx, world) {
  // Workbench with tools, rags and the stub of candle.
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(880, 500, 220, 18);
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(892, 518, 14, 60);
  ctx.fillRect(1074, 518, 14, 60);
  // Tools: a wrench and a hammer.
  ctx.strokeStyle = '#9aa0a8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(910, 500);
  ctx.lineTo(950, 500);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(960, 500);
  ctx.lineTo(985, 492);
  ctx.stroke();
  // A rag.
  ctx.fillStyle = '#7a6a8a';
  ctx.beginPath();
  ctx.moveTo(1000, 500);
  ctx.lineTo(1040, 492);
  ctx.lineTo(1055, 500);
  ctx.closePath();
  ctx.fill();
  // The candle stub on the bench.
  ctx.fillStyle = '#f2e8d0';
  ctx.fillRect(1020, 478, 12, 22);
  if (world.done.candleLit && !world.done.mended) {
    glow(ctx, 1026, 470, 30, 'rgba(255,200,90,0.7)', 0.8);
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.ellipse(1026, 470, 4, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPerson(ctx, x, y, scale, coat, skin, hair, hat) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Coat: a long bell shape, the silhouette that reads at a glance.
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.quadraticCurveTo(-30, -70, -12, -95);
  ctx.lineTo(12, -95);
  ctx.quadraticCurveTo(30, -70, 26, 0);
  ctx.closePath();
  ctx.fill();
  // Head.
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -110, 17, 0, Math.PI * 2);
  ctx.fill();
  // Hair or hat.
  if (hat === 'cap') {
    ctx.fillStyle = '#2c3a4a';
    ctx.beginPath();
    ctx.arc(0, -114, 18, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-19, -116, 38, 5);
  } else {
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.arc(0, -114, 18, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    ctx.fillRect(-18, -112, 6, 22);
    ctx.fillRect(12, -112, 6, 22);
  }
  // Arms, folded or at the sides.
  ctx.strokeStyle = coat;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -88);
  ctx.lineTo(-22, -55);
  ctx.moveTo(14, -88);
  ctx.lineTo(22, -55);
  ctx.stroke();
  ctx.restore();
}

function drawMara(ctx) {
  // Mara, the keeper, in her red coat, standing by the lens.
  drawPerson(ctx, 345, 590, 1.0, '#b03a2e', '#e8c39a', '#3a2418', 'hair');
  // A brass key glints at her belt when she still carries it.
  ctx.fillStyle = '#e8c25e';
  ctx.fillRect(360, 540, 4, 14);
  ctx.beginPath();
  ctx.arc(362, 556, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawBram(ctx, world) {
  // The door behind him, set into the wall.
  ctx.fillStyle = '#2e2113';
  ctx.fillRect(130, 300, 150, 290);
  ctx.fillStyle = '#4a3a24';
  ctx.fillRect(140, 310, 130, 280);
  ctx.fillStyle = '#c9a24a';
  ctx.beginPath();
  ctx.arc(255, 450, 6, 0, Math.PI * 2);
  ctx.fill();
  // Old Bram by the door, in a grey-blue coat and flat cap, arms folded.
  drawPerson(ctx, 205, 590, 1.05, '#4a5a6a', '#d8b48f', '#c8c8c8', 'cap');
  // His beard, in absolute canvas coordinates (head centre ~205, 475).
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.moveTo(192, 476);
  ctx.lineTo(218, 476);
  ctx.lineTo(205, 498);
  ctx.closePath();
  ctx.fill();
  // (No bubble tail: the dialogue box below already names the speaker, and a
  // triangle here used to collide with Bram's hotspot star.)
}

function drawBeam(ctx, world) {
  if (!world.done.lit) return;
  // The beam sweeps out to sea through the lens, swaying gently.
  const sway = Math.sin(world.time * 0.4) * 0.12;
  ctx.save();
  ctx.translate(640, 240);
  ctx.rotate(sway);
  const beam = ctx.createLinearGradient(0, 0, 620, 0);
  beam.addColorStop(0, 'rgba(255,240,170,0.85)');
  beam.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(620, -130);
  ctx.lineTo(620, 130);
  ctx.lineTo(0, 30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  glow(ctx, 640, 240, 300, 'rgba(255,230,140,0.6)', 0.7);
}

function drawHotspots(ctx, world) {
  const active = activeHotspots(world);
  const pulse = 0.65 + Math.sin(world.time * 3) * 0.35;
  for (const id of Object.keys(HOTSPOTS)) {
    const h = HOTSPOTS[id];
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const isActive = active.includes(id);
    const isLast = world.lastHotspot === id;
    if (isActive) {
      // The star breathes: it grows and fades with the pulse, so a usable
      // hotspot catches the eye without ever standing still.
      ctx.globalAlpha = 0.5 + pulse * 0.4;
      star(ctx, cx, cy - h.h / 2 - 6, 11 + pulse * 4, '#ffd94d');
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffe98a';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(h.label, cx, cy - h.h / 2 - 22);
    } else if (isLast) {
      star(ctx, cx, cy - h.h / 2 - 6, 9, 'rgba(255,255,255,0.6)');
    }
  }
}

function drawItemIcon(ctx, item, x, y, selected) {
  ctx.save();
  ctx.translate(x, y);
  if (selected) {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    ctx.strokeRect(-26, -26, 52, 52);
  }
  if (item.id === 'key') {
    ctx.strokeStyle = '#e8c25e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-6, 0, 8, 0, Math.PI * 2);
    ctx.moveTo(2, 0);
    ctx.lineTo(20, 0);
    ctx.moveTo(14, 0);
    ctx.lineTo(14, 8);
    ctx.moveTo(20, 0);
    ctx.lineTo(20, 8);
    ctx.stroke();
  } else if (item.id === 'oil') {
    ctx.fillStyle = '#7a6a8a';
    ctx.fillRect(-14, -8, 26, 22);
    ctx.fillStyle = '#5a4a6a';
    ctx.beginPath();
    ctx.moveTo(12, -8);
    ctx.lineTo(20, -14);
    ctx.lineTo(20, 2);
    ctx.lineTo(12, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8c25e';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OIL', -1, 8);
  } else if (item.id === 'candle' || item.id === 'litCandle') {
    ctx.fillStyle = '#f2e8d0';
    ctx.fillRect(-5, -12, 10, 26);
    if (item.id === 'litCandle') {
      glow(ctx, 0, -18, 18, 'rgba(255,200,90,0.8)', 0.9);
      ctx.fillStyle = '#ffdf6b';
      ctx.beginPath();
      ctx.ellipse(0, -18, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawInventory(ctx, world) {
  // The inventory strip along the bottom: a wooden shelf with the held objects.
  ctx.fillStyle = 'rgba(20,14,8,0.85)';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, CANVAS_HEIGHT - INVENTORY_Y);
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, 4);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, INVENTORY_Y + 34);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#b8a888';
  ctx.fillText('Click an object, then click where to use it.', 24, INVENTORY_Y + 56);
  let x = 420;
  for (const item of world.inventory) {
    ctx.fillStyle = world.selected === item.id ? 'rgba(255,217,77,0.25)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(x - 30, INVENTORY_Y + 10, 60, 60);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 30, INVENTORY_Y + 10, 60, 60);
    drawItemIcon(ctx, item, x, INVENTORY_Y + 40, world.selected === item.id);
    ctx.fillStyle = '#e8dcc0';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, x, INVENTORY_Y + 78);
    x += 90;
  }
  // The goal, on the right of the strip.
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'right';
  const goal = world.done.lit ? 'The light is lit!' : 'Light the lamp before the storm hits.';
  ctx.fillText(goal, CANVAS_WIDTH - 24, INVENTORY_Y + 34);
  ctx.font = '12px sans-serif';
  ctx.fillStyle = '#b8a888';
  const steps = ['Wind', 'Oil', 'Mend', 'Pull the lever'];
  const doneCount = world.stage >= STAGE_LIT ? 4 : world.stage;
  ctx.fillText(`${steps.slice(0, doneCount).join(' ✓ ')}${doneCount > 0 ? ' ✓' : ''}  ·  ${4 - doneCount} step${4 - doneCount === 1 ? '' : 's'} left`, CANVAS_WIDTH - 24, INVENTORY_Y + 56);
}

function drawDialogue(ctx, world) {
  // The dialogue box above the inventory strip.
  ctx.fillStyle = 'rgba(16,12,8,0.88)';
  ctx.fillRect(24, DIALOGUE_Y, CANVAS_WIDTH - 48, DIALOGUE_H);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, DIALOGUE_Y, CANVAS_WIDTH - 48, DIALOGUE_H);
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${world.speaker}:`, 40, DIALOGUE_Y + 24);
  ctx.fillStyle = '#f2ead8';
  ctx.font = '16px sans-serif';
  ctx.fillText(world.dialogue, 40, DIALOGUE_Y + 48, CANVAS_WIDTH - 96);
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(10,8,6,0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, 90);
  ctx.fillStyle = '#f2e8c8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(GAME_TITLE, CANVAS_WIDTH / 2, 48);
  ctx.fillStyle = '#c8b890';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('A lighthouse keeper’s race against the storm — click the glowing stars to act.', CANVAS_WIDTH / 2, 74);
}

/** Paint one frame of the game. */
export function render(ctx, world) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const rng = makeRng(world.seed);
  drawRoom(ctx, world);
  drawWindowViews(ctx, world, rng);
  drawWindows(ctx);
  drawLens(ctx, world);
  drawLampAndMechanism(ctx, world);
  drawLever(ctx, world);
  drawWorkbench(ctx, world);
  drawBram(ctx, world);
  drawMara(ctx);
  drawBeam(ctx, world);
  drawHotspots(ctx, world);
  drawTitle(ctx);
  drawDialogue(ctx, world);
  drawInventory(ctx, world);
  if (world.done.lit) {
    // The win banner across the lit room.
    ctx.fillStyle = 'rgba(10,8,6,0.55)';
    ctx.fillRect(0, 250, CANVAS_WIDTH, 90);
    ctx.fillStyle = '#ffe98a';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE LIGHT IS LIT', CANVAS_WIDTH / 2, 300);
    ctx.fillStyle = '#f2ead8';
    ctx.font = '18px Georgia, serif';
    ctx.fillText(WIN_LINE, CANVAS_WIDTH / 2, 328);
  }
}

export { DIALOGUE_Y, INVENTORY_Y };
