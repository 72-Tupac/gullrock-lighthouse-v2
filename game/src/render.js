// Every pixel the game shows, painted on one canvas. The scene is a lantern room at
// night: warm wood, a great brass-and-glass lens, the sea through the windows, Mara in
// her red coat and old Bram by the door. Nothing is an image file; it is all drawn.
import { FIELD, FONT, FONT_UI, HOTSPOTS, INVENTORY, ITEMS, MARA, NARRATION, PALETTE } from './config.js';

const MARA_FEET_Y = 500;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line !== '') lines.push(line);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fitCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
  }

  function draw(state) {
    fitCanvas();
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    if (state.screen === SCREEN_TITLE) {
      drawScene(state);
      drawInventory(state);
      drawTitle(state);
      return;
    }
    drawScene(state);
    if (state.screen === SCREEN_WIN) {
      drawInventory(state);
      drawWin(state);
    } else {
      drawHotspotGlows(state);
      drawInventory(state);
      drawDialogue(state);
      drawHoverLabel(state);
    }
  }

  // ---- the room ----

  function drawScene(state) {
    const flags = state.flags;
    // Walls: warm wood planks with a soft vertical fall of light.
    const wall = ctx.createLinearGradient(0, 0, 0, FIELD.floorY);
    wall.addColorStop(0, PALETTE.wallLight);
    wall.addColorStop(1, PALETTE.wallDark);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.floorY);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let x = 40; x < FIELD.width; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, FIELD.floorY);
      ctx.stroke();
    }
    // Floor: darker planks.
    const floor = ctx.createLinearGradient(0, FIELD.floorY, 0, FIELD.inventoryY);
    floor.addColorStop(0, PALETTE.floor);
    floor.addColorStop(1, PALETTE.floorDark);
    ctx.fillStyle = floor;
    ctx.fillRect(0, FIELD.floorY, FIELD.width, FIELD.inventoryY - FIELD.floorY);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    for (let x = 0; x < FIELD.width; x += 110) {
      ctx.beginPath();
      ctx.moveTo(x, FIELD.floorY);
      ctx.lineTo(x - 30, FIELD.inventoryY);
      ctx.stroke();
    }

    drawWindow(160, 180, 100, 120, state.time);
    drawWindow(1015, 140, 65, 80, state.time + 40);
    drawDoor();
    drawWorkbench(state);
    drawToolbox(state);
    drawBarrel();
    drawMechanism(state);
    drawLever(state);
    drawLens(state);
    drawBram(state);
    drawMara(state);
    if (flags.lit) drawBeam(state);
    drawVignette();
  }

  function drawWindow(cx, cy, rx, ry, time) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0);
    ctx.rect(cx - rx, cy, rx * 2, ry);
    ctx.clip();
    // Night sky, moon, sea and a drifting cloud.
    const sky = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry);
    sky.addColorStop(0, PALETTE.sky);
    sky.addColorStop(1, PALETTE.skyLight);
    ctx.fillStyle = sky;
    ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    ctx.fillStyle = PALETTE.moon;
    ellipse(ctx, cx + rx * 0.45, cy - ry * 0.5, 16, 16);
    ctx.fill();
    ctx.fillStyle = 'rgba(245, 233, 200, 0.25)';
    ellipse(ctx, cx + rx * 0.45 + 6, cy - ry * 0.5 - 4, 14, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(cx - rx, cy + ry * 0.35, rx * 2, ry * 0.65);
    ctx.strokeStyle = 'rgba(191, 227, 234, 0.5)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row += 1) {
      const y = cy + ry * 0.45 + row * 14;
      const offset = ((time * 12 + row * 37) % 60) - 30;
      ctx.beginPath();
      for (let x = cx - rx; x <= cx + rx; x += 8) {
        const wave = Math.sin((x + offset) * 0.08 + row) * 3;
        if (x === cx - rx) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
    // A storm cloud drifting past.
    ctx.fillStyle = 'rgba(22, 40, 62, 0.85)';
    const cloudX = cx - rx + ((time * 8) % (rx * 2 + 80)) - 40;
    ellipse(ctx, cloudX, cy - ry * 0.55, 34, 14);
    ctx.fill();
    ellipse(ctx, cloudX + 22, cy - ry * 0.5, 26, 12);
    ctx.fill();
    ctx.restore();
    // Brass window frame.
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy);
    ctx.lineTo(cx - rx, cy + ry);
    ctx.moveTo(cx + rx, cy);
    ctx.lineTo(cx + rx, cy + ry);
    ctx.moveTo(cx - rx, cy + ry);
    ctx.lineTo(cx + rx, cy + ry);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx, cy + ry);
    ctx.stroke();
  }

  function drawDoor() {
    ctx.fillStyle = '#2e2012';
    roundRect(ctx, 1150, 150, 110, 390, 40);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 6;
    roundRect(ctx, 1150, 150, 110, 390, 40);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1205, 150);
    ctx.lineTo(1205, 540);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, 1192, 360, 7, 7);
    ctx.fill();
    ellipse(ctx, 1218, 360, 7, 7);
    ctx.fill();
  }

  function drawWorkbench(state) {
    // A heavy oak bench with a candle and tools.
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(60, 430, 220, 18);
    ctx.fillStyle = '#5d3d22';
    ctx.fillRect(70, 448, 14, 92);
    ctx.fillRect(256, 448, 14, 92);
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(90, 408, 60, 8);
    ctx.fillRect(90, 408, 8, 22);
    // The beeswax candle, until Mara takes it.
    if (!state.flags || (!state.inventory.includes('candle') && !state.inventory.includes('litCandle'))) {
      ctx.fillStyle = '#f5e9c8';
      roundRect(ctx, 196, 392, 14, 38, 4);
      ctx.fill();
      ctx.fillStyle = '#e0cfa0';
      ctx.fillRect(196, 392, 14, 6);
    }
    // A rag and a small hammer.
    ctx.fillStyle = '#7a6a8a';
    ctx.beginPath();
    ctx.moveTo(120, 430);
    ctx.lineTo(150, 424);
    ctx.lineTo(160, 430);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(230, 430);
    ctx.lineTo(252, 416);
    ctx.stroke();
  }

  function drawToolbox(state) {
    const open = state.flags.toolboxOpen;
    ctx.fillStyle = '#5d3d22';
    roundRect(ctx, 300, 570, 110, 55, 8);
    ctx.fill();
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(300, 570, 110, 12);
    if (open) {
      // Lid swung open, the key gone.
      ctx.fillStyle = '#6b4a2c';
      ctx.save();
      ctx.translate(300, 570);
      ctx.rotate(-0.7);
      ctx.fillRect(0, -34, 110, 12);
      ctx.restore();
      ctx.fillStyle = '#2a1f14';
      ctx.fillRect(312, 576, 86, 30);
    } else {
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(348, 566, 14, 14);
      ctx.fillStyle = '#2a1f14';
      ctx.fillRect(312, 576, 86, 6);
    }
  }

  function drawBarrel() {
    ctx.fillStyle = '#6b4a2c';
    ellipse(ctx, 1015, 435, 62, 16);
    ctx.fill();
    ctx.fillStyle = '#54371f';
    ctx.fillRect(953, 435, 124, 150);
    ctx.fillStyle = '#6b4a2c';
    ellipse(ctx, 1015, 585, 62, 16);
    ctx.fill();
    ctx.strokeStyle = '#2a1f14';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(953, 480);
    ctx.lineTo(1077, 480);
    ctx.moveTo(953, 540);
    ctx.lineTo(1077, 540);
    ctx.stroke();
    ctx.fillStyle = '#1d4a5e';
    ellipse(ctx, 1015, 435, 48, 10);
    ctx.fill();
  }

  function drawMechanism(state) {
    // Brass gear box under the lens, with a keyhole.
    ctx.fillStyle = PALETTE.brassDark;
    roundRect(ctx, 640, 470, 160, 75, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    roundRect(ctx, 640, 470, 160, 75, 10);
    ctx.stroke();
    // Two gears, turning slowly once wound.
    const spin = state.flags.wound ? state.time * 0.8 : 0;
    drawGear(690, 507, 22, spin);
    drawGear(748, 507, 16, -spin * 1.4);
    ctx.fillStyle = '#2a1f14';
    ellipse(ctx, 720, 530, 5, 5);
    ctx.fill();
    ctx.fillRect(718, 530, 4, 8);
    if (state.flags.wound) {
      ctx.fillStyle = PALETTE.lensGlow;
      ellipse(ctx, 690, 507, 4, 4);
      ctx.fill();
    }
  }

  function drawGear(cx, cy, r, angle) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.brass;
    for (let i = 0; i < 8; i += 1) {
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-3, -r - 5, 6, 10);
    }
    ellipse(ctx, 0, 0, r, r);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ellipse(ctx, 0, 0, r * 0.45, r * 0.45);
    ctx.fill();
    ctx.restore();
  }

  function drawLever(state) {
    ctx.fillStyle = '#3a2a1a';
    roundRect(ctx, 855, 175, 50, 95, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    roundRect(ctx, 855, 175, 50, 95, 8);
    ctx.stroke();
    // The lever arm: down until the lamp is ready, up when it is pulled.
    const up = state.flags.lit;
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(880, 222);
    ctx.lineTo(up ? 905 : 858, up ? 195 : 250);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassLight;
    ellipse(ctx, up ? 905 : 858, up ? 195 : 250, 8, 8);
    ctx.fill();
    if (state.flags.wound && state.flags.fueled && state.flags.mended && !state.flags.lit) {
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 4);
      ctx.strokeStyle = `rgba(255, 217, 122, ${0.4 + 0.5 * pulse})`;
      ctx.lineWidth = 3;
      roundRect(ctx, 849, 169, 62, 107, 10);
      ctx.stroke();
    }
  }

  function drawLens(state) {
    const cx = 710;
    const cy = 275;
    const flags = state.flags;
    // Warm glow around the lens, brighter once the lamp is lit.
    const glowR = flags.lit ? 320 : 190;
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, glowR);
    glow.addColorStop(0, flags.lit ? 'rgba(255, 214, 120, 0.55)' : 'rgba(255, 214, 120, 0.18)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - glowR, cy - glowR, glowR * 2, glowR * 2);
    // Brass frame: two concentric rings and a base.
    ctx.fillStyle = PALETTE.brassDark;
    ellipse(ctx, cx, cy, 128, 190);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, cx, cy, 116, 178);
    ctx.fill();
    // Glass: pale blue-white with Fresnel rings.
    const glass = ctx.createRadialGradient(cx - 30, cy - 50, 10, cx, cy, 170);
    glass.addColorStop(0, flags.lit ? '#fff6d8' : '#e8f4f6');
    glass.addColorStop(1, flags.lit ? '#ffd97a' : PALETTE.glassDark);
    ctx.fillStyle = glass;
    ellipse(ctx, cx, cy, 104, 166);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    for (const r of [30, 58, 86]) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.62, r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(127, 179, 196, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 166);
    ctx.lineTo(cx, cy + 166);
    ctx.moveTo(cx - 104, cy);
    ctx.lineTo(cx + 104, cy);
    ctx.stroke();
    // The crack, until the warm wax mends it.
    if (!flags.mended) {
      ctx.strokeStyle = '#2a1f14';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - 40, cy - 140);
      ctx.lineTo(cx - 12, cy - 80);
      ctx.lineTo(cx - 34, cy - 30);
      ctx.lineTo(cx + 6, cy + 20);
      ctx.lineTo(cx - 8, cy + 80);
      ctx.lineTo(cx + 22, cy + 130);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 40, cy - 140);
      ctx.lineTo(cx - 12, cy - 80);
      ctx.lineTo(cx - 34, cy - 30);
      ctx.stroke();
    } else {
      // A thin golden seam where the wax sealed it.
      ctx.strokeStyle = 'rgba(242, 201, 76, 0.8)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 40, cy - 140);
      ctx.lineTo(cx - 12, cy - 80);
      ctx.lineTo(cx - 34, cy - 30);
      ctx.lineTo(cx + 6, cy + 20);
      ctx.lineTo(cx - 8, cy + 80);
      ctx.lineTo(cx + 22, cy + 130);
      ctx.stroke();
    }
    // Brass base and feet.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(cx - 90, 460, 180, 16);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(cx - 70, 476, 20, 14);
    ctx.fillRect(cx + 50, 476, 20, 14);
  }

  function drawBeam(state) {
    // The beam sweeps slowly out of the left window once the lamp is lit: it points
    // to the sea (the negative-x direction), rocking a little as it sweeps.
    const cx = 710;
    const cy = 275;
    const sweep = Math.sin(state.time * 0.35) * 0.22;
    const angle = sweep;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -700, 0);
    beam.addColorStop(0, 'rgba(255, 220, 130, 0.5)');
    beam.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-700, -150);
    ctx.lineTo(-700, 150);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawBram(state) {
    // Old Bram on his stool by the door: round navy coat, white beard, cap, pipe.
    const x = 1130;
    const baseY = 560;
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(x - 30, baseY - 8, 60, 10);
    ctx.fillRect(x - 24, baseY + 2, 8, 22);
    ctx.fillRect(x + 16, baseY + 2, 8, 22);
    // Body.
    ctx.fillStyle = PALETTE.bramCoat;
    ctx.beginPath();
    ctx.moveTo(x - 42, baseY - 8);
    ctx.quadraticCurveTo(x - 48, baseY - 110, x - 18, baseY - 118);
    ctx.lineTo(x + 18, baseY - 118);
    ctx.quadraticCurveTo(x + 48, baseY - 110, x + 42, baseY - 8);
    ctx.closePath();
    ctx.fill();
    // Beard and face.
    ctx.fillStyle = '#e8c9a0';
    ellipse(ctx, x, baseY - 132, 20, 22);
    ctx.fill();
    ctx.fillStyle = PALETTE.bramBeard;
    ctx.beginPath();
    ctx.moveTo(x - 18, baseY - 128);
    ctx.quadraticCurveTo(x - 22, baseY - 92, x, baseY - 88);
    ctx.quadraticCurveTo(x + 22, baseY - 92, x + 18, baseY - 128);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2e4a6b';
    ctx.beginPath();
    ctx.ellipse(x, baseY - 148, 24, 10, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x - 24, baseY - 150, 48, 6);
    // Pipe.
    ctx.strokeStyle = '#3a2a1a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 14, baseY - 118);
    ctx.lineTo(x + 30, baseY - 108);
    ctx.stroke();
    ctx.fillStyle = '#5d3d22';
    ellipse(ctx, x + 32, baseY - 106, 6, 7);
    ctx.fill();
    // A soft glow marks him as someone to talk to.
    const pulse = 0.35 + 0.2 * Math.sin(state.time * 2);
    ctx.strokeStyle = `rgba(255, 217, 122, ${pulse})`;
    ctx.lineWidth = 2;
    ellipse(ctx, x, baseY - 90, 58, 88);
    ctx.stroke();
  }

  function drawMara(state) {
    const mara = state.mara;
    const x = mara.x;
    const bob = mara.walking ? Math.abs(Math.sin(mara.bob)) * 4 : 0;
    const y = MARA_FEET_Y - bob;
    const dir = mara.facing;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    // Boots.
    ctx.fillStyle = '#2b2018';
    ctx.fillRect(-16, -10, 14, 10);
    ctx.fillRect(2, -10, 14, 10);
    // Red coat, flared at the hem.
    ctx.fillStyle = PALETTE.maraCoat;
    ctx.beginPath();
    ctx.moveTo(-20, -8);
    ctx.lineTo(-14, -78);
    ctx.lineTo(14, -78);
    ctx.lineTo(20, -8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a93226';
    ctx.fillRect(-14, -52, 28, 6);
    // Arms.
    ctx.fillStyle = PALETTE.maraCoat;
    ctx.fillRect(-22, -72, 8, 34);
    ctx.fillRect(14, -72, 8, 34);
    // Yellow scarf, its end fluttering.
    ctx.fillStyle = PALETTE.maraScarf;
    ctx.fillRect(-12, -84, 24, 10);
    const flutter = mara.walking ? Math.sin(mara.bob * 1.3) * 5 : Math.sin(state.time * 2) * 2;
    ctx.beginPath();
    ctx.moveTo(-10, -78);
    ctx.lineTo(-30 - flutter, -66);
    ctx.lineTo(-26 - flutter, -58);
    ctx.lineTo(-6, -76);
    ctx.closePath();
    ctx.fill();
    // Head: hair bun and a small lantern in her hand.
    ctx.fillStyle = '#e8c9a0';
    ellipse(ctx, 0, -96, 15, 16);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ellipse(ctx, 0, -106, 15, 9);
    ctx.fill();
    ellipse(ctx, 0, -114, 7, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, 20, -58, 12, 18, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 217, 122, 0.9)';
    ellipse(ctx, 26, -49, 4, 5);
    ctx.fill();
    ctx.restore();
    // A soft shadow under her feet.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ellipse(ctx, x, MARA_FEET_Y + 2, 30, 6);
    ctx.fill();
  }

  function drawVignette() {
    const v = ctx.createRadialGradient(640, 330, 260, 640, 330, 760);
    v.addColorStop(0, 'rgba(0,0,0,0)');
    v.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = v;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  // ---- hotspots, inventory, dialogue ----

  function drawHotspotGlows(state) {
    // Every hotspot a player will need gets a slow golden shimmer, so the room reads
    // as clickable at a glance. The one under the pointer gets a bright outline.
    const pulse = 0.45 + 0.35 * Math.sin(state.time * 2.4);
    for (const [id, spot] of Object.entries(HOTSPOTS)) {
      if (id === 'door') continue;
      const cx = spot.x + spot.w / 2;
      const cy = spot.y + spot.h / 2;
      const r = Math.max(spot.w, spot.h) / 2 + 8;
      const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      glow.addColorStop(0, `rgba(255, 217, 122, ${pulse * 0.5})`);
      glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      // A small four-point star at the hotspot's centre.
      ctx.fillStyle = `rgba(255, 233, 160, ${0.5 + 0.4 * pulse})`;
      const sx = cx;
      const sy = spot.y + 14;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 7);
      ctx.lineTo(sx + 2, sy - 2);
      ctx.lineTo(sx + 7, sy);
      ctx.lineTo(sx + 2, sy + 2);
      ctx.lineTo(sx, sy + 7);
      ctx.lineTo(sx - 2, sy + 2);
      ctx.lineTo(sx - 7, sy);
      ctx.lineTo(sx - 2, sy - 2);
      ctx.closePath();
      ctx.fill();
    }
    if (state.hover) {
      const spot = HOTSPOTS[state.hover];
      if (spot) {
        ctx.strokeStyle = PALETTE.hotspot;
        ctx.lineWidth = 3;
        roundRect(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12);
        ctx.stroke();
      }
    }
  }

  function drawHoverLabel(state) {
    if (!state.hover || state.dialogue.length > 0) return;
    const spot = HOTSPOTS[state.hover];
    if (!spot) return;
    ctx.font = `600 17px ${FONT_UI}`;
    const text = spot.label;
    const width = ctx.measureText(text).width + 24;
    const x = Math.max(8, Math.min(FIELD.width - width - 8, spot.x + spot.w / 2 - width / 2));
    const y = Math.max(8, spot.y - 34);
    ctx.fillStyle = 'rgba(42, 31, 20, 0.92)';
    roundRect(ctx, x, y, width, 28, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + width / 2, y + 15);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  function drawItemIcon(item, x, y, size) {
    const s = size;
    ctx.save();
    ctx.translate(x, y);
    if (item === 'matches') {
      ctx.fillStyle = '#c0392b';
      roundRect(ctx, 4, s * 0.28, s * 0.7, s * 0.44, 4);
      ctx.fill();
      ctx.fillStyle = '#f5e9c8';
      ctx.fillRect(6, s * 0.34, s * 0.66, s * 0.1);
      ctx.fillStyle = '#f2c94c';
      ctx.fillRect(s * 0.2, s * 0.5, 4, s * 0.2);
      ctx.fillRect(s * 0.36, s * 0.5, 4, s * 0.2);
      ctx.fillRect(s * 0.52, s * 0.5, 4, s * 0.2);
    } else if (item === 'oilcan' || item === 'oilcanFull') {
      ctx.fillStyle = PALETTE.brass;
      roundRect(ctx, s * 0.2, s * 0.4, s * 0.44, s * 0.4, 5);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(s * 0.64, s * 0.5);
      ctx.lineTo(s * 0.86, s * 0.3);
      ctx.stroke();
      ctx.fillStyle = PALETTE.brassDark;
      ellipse(ctx, s * 0.42, s * 0.4, s * 0.08, s * 0.05);
      ctx.fill();
      if (item === 'oilcanFull') {
        ctx.fillStyle = '#1d4a5e';
        ellipse(ctx, s * 0.42, s * 0.36, s * 0.05, s * 0.03);
        ctx.fill();
      }
    } else if (item === 'key') {
      ctx.strokeStyle = PALETTE.brassLight;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(s * 0.32, s * 0.32, s * 0.14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.42, s * 0.42);
      ctx.lineTo(s * 0.78, s * 0.78);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.62, s * 0.62);
      ctx.lineTo(s * 0.72, s * 0.52);
      ctx.moveTo(s * 0.72, s * 0.72);
      ctx.lineTo(s * 0.82, s * 0.62);
      ctx.stroke();
    } else if (item === 'candle' || item === 'litCandle') {
      ctx.fillStyle = '#f5e9c8';
      roundRect(ctx, s * 0.4, s * 0.42, s * 0.2, s * 0.4, 3);
      ctx.fill();
      ctx.fillStyle = '#e0cfa0';
      ctx.fillRect(s * 0.4, s * 0.42, s * 0.2, s * 0.08);
      if (item === 'litCandle') {
        ctx.fillStyle = '#ffd97a';
        ctx.beginPath();
        ctx.ellipse(s * 0.5, s * 0.28, s * 0.07, s * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff6d8';
        ctx.beginPath();
        ctx.ellipse(s * 0.5, s * 0.3, s * 0.035, s * 0.06, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawInventory(state) {
    const { slot, gap } = INVENTORY;
    const stripY = FIELD.inventoryY;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, stripY, FIELD.width, FIELD.height - stripY);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, stripY, FIELD.width, 3);
    ctx.font = `600 14px ${FONT_UI}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('POCKET', 24, stripY + 78);
    for (let index = 0; index < INVENTORY.slots; index += 1) {
      const sx = 100 + index * (slot + gap);
      const sy = stripY + 8;
      const item = state.inventory[index];
      ctx.fillStyle = '#1d150d';
      roundRect(ctx, sx, sy, slot, slot, 8);
      ctx.fill();
      ctx.strokeStyle = state.selected === item ? PALETTE.hotspot : '#4a3a26';
      ctx.lineWidth = state.selected === item ? 3 : 1.5;
      roundRect(ctx, sx, sy, slot, slot, 8);
      ctx.stroke();
      if (item) drawItemIcon(item, sx, sy, slot);
    }
    // The selected item's name, and a hint, at the strip's right end.
    ctx.font = `600 16px ${FONT_UI}`;
    ctx.fillStyle = PALETTE.text;
    const label = state.selected
      ? `${ITEMS[state.selected].name} — ${ITEMS[state.selected].blurb}`
      : state.dialogue.length > 0
        ? 'Click to continue…'
        : 'Click a thing to use it. Click an item, then a thing, to use them together.';
    ctx.fillText(label, 560, stripY + 46);
  }

  function drawDialogue(state) {
    const line = state.dialogue.length > 0 ? state.dialogue[0] : null;
    if (!line) return;
    const boxX = 90;
    const boxY = 470;
    const boxW = 1100;
    const boxH = 150;
    ctx.fillStyle = 'rgba(42, 31, 20, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.parchment;
    roundRect(ctx, boxX, boxY, boxW, boxH, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 3;
    roundRect(ctx, boxX, boxY, boxW, boxH, 14);
    ctx.stroke();
    // A small portrait: Bram's white beard, or Mara's red hood.
    const px = boxX + 52;
    const py = boxY + 62;
    if (line.speaker === 'Bram') {
      ctx.fillStyle = PALETTE.bramCoat;
      ellipse(ctx, px, py + 34, 34, 22);
      ctx.fill();
      ctx.fillStyle = '#e8c9a0';
      ellipse(ctx, px, py, 22, 24);
      ctx.fill();
      ctx.fillStyle = PALETTE.bramBeard;
      ctx.beginPath();
      ctx.moveTo(px - 20, py - 2);
      ctx.quadraticCurveTo(px - 24, py + 34, px, py + 38);
      ctx.quadraticCurveTo(px + 24, py + 34, px + 20, py - 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2e4a6b';
      ctx.beginPath();
      ctx.ellipse(px, py - 20, 26, 10, 0, Math.PI, 0);
      ctx.fill();
    } else {
      ctx.fillStyle = PALETTE.maraCoat;
      ellipse(ctx, px, py + 34, 34, 22);
      ctx.fill();
      ctx.fillStyle = '#e8c9a0';
      ellipse(ctx, px, py, 20, 22);
      ctx.fill();
      ctx.fillStyle = '#3a2a1a';
      ellipse(ctx, px, py - 12, 20, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.maraScarf;
      ctx.fillRect(px - 18, py + 14, 36, 9);
      ctx.fill();
    }
    ctx.fillStyle = '#8a2f26';
    ctx.font = `700 19px ${FONT}`;
    ctx.fillText(line.speaker, boxX + 110, boxY + 36);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `20px ${FONT}`;
    const lines = wrapText(ctx, line.text, boxW - 150);
    lines.forEach((text, index) => {
      ctx.fillText(text, boxX + 110, boxY + 68 + index * 28);
    });
    ctx.fillStyle = '#8a6420';
    ctx.font = `600 15px ${FONT_UI}`;
    ctx.fillText('click to continue  ▼', boxX + boxW - 190, boxY + boxH - 16);
  }

  // ---- title and win ----

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(16, 22, 34, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.lensGlow;
    ctx.font = `700 64px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('The Last Light of Gullrock', 640, 300);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 24px ${FONT}`;
    ctx.fillText('A point-and-click tale of one lamp, one storm, and one keeper.', 640, 348);
    ctx.font = `19px ${FONT_UI}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Click a thing to walk to it and use it. Click an item in your pocket,', 640, 420);
    ctx.fillText('then a thing in the room, to use them together. Talk to Bram — he remembers.', 640, 448);
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 3);
    ctx.fillStyle = `rgba(255, 217, 122, ${pulse})`;
    ctx.font = `700 22px ${FONT_UI}`;
    ctx.fillText('— Click to begin —', 640, 520);
    ctx.textAlign = 'left';
  }

  function drawWin(state) {
    // The lit room behind a soft dark veil, then the ending.
    ctx.fillStyle = 'rgba(16, 22, 34, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.lensGlow;
    ctx.font = `700 58px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(NARRATION.winTitle, 640, 270);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 24px ${FONT}`;
    const lines = wrapText(ctx, NARRATION.winBody, 760);
    lines.forEach((text, index) => {
      ctx.fillText(text, 640, 330 + index * 34);
    });
    ctx.font = `19px ${FONT_UI}`;
    ctx.fillStyle = PALETTE.muted;
    const minutes = Math.floor(state.winSeconds / 60);
    const seconds = Math.floor(state.winSeconds % 60);
    ctx.fillText(`The lamp was lit in ${minutes}:${String(seconds).padStart(2, '0')}.`, 640, 420);
    const pulse = 0.75 + 0.25 * Math.sin(state.time * 3);
    ctx.fillStyle = `rgba(255, 217, 122, ${pulse})`;
    ctx.font = `700 22px ${FONT_UI}`;
    ctx.fillText('— Click to play again —', 640, 500);
    ctx.textAlign = 'left';
  }

  return { draw, drawItemIcon };
}
