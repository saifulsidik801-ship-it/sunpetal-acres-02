// Goldleaf Hollow — scene rendering: sky, hills, farmhouse, fences, pond,
// chicken coop, beehive, compost, market stall, scarecrow, the cat, and
// the garden beds with their crops. Every picture in this game is drawn
// here in code: gradients, layered shapes and speckles, never a flat
// coloured rectangle standing alone.

import { BED_COLS, BED_ROWS, CROPS, CROP_ORDER, SEASONS } from './config.js';
import { seasonOf, seasonDay, stageOf, weatherOf, isMarketDay } from './world.js';

export const BED_X0 = 56;
export const BED_Y0 = 300;
export const BED_W = 132;
export const BED_H = 74;
export const BED_GAP_X = 12;
export const BED_GAP_Y = 14;

export function bedRect(col, row) {
  return {
    x: BED_X0 + col * (BED_W + BED_GAP_X),
    y: BED_Y0 + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function bedAt(state, px, py) {
  for (let r = 0; r < BED_ROWS; r++) {
    for (let c = 0; c < BED_COLS; c++) {
      const b = bedRect(c, r);
      if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
        return r * BED_COLS + c;
      }
    }
  }
  return -1;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function speckles(ctx, x, y, w, h, n, color, rng) {
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const sx = x + rng() * w;
    const sy = y + rng() * h;
    ctx.fillRect(sx, sy, 2, 2);
  }
}

// Deterministic pseudo-random from a seed, so screenshots are stable.
export function mulberry(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function drawSky(ctx, state, t) {
  const season = seasonOf(state);
  const g = ctx.createLinearGradient(0, 80, 0, 280);
  g.addColorStop(0, season.sky[0]);
  g.addColorStop(1, season.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 80, 1280, 200);
  // Sun with rays, top left.
  const sunX = 150, sunY = 132;
  ctx.save();
  ctx.translate(sunX, sunY);
  ctx.fillStyle = 'rgba(255, 236, 150, 0.55)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(34, -5); ctx.lineTo(58, 0); ctx.lineTo(34, 5);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const sg = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 44);
  sg.addColorStop(0, '#fff7c0');
  sg.addColorStop(0.7, '#ffe066');
  sg.addColorStop(1, 'rgba(255, 224, 102, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, Math.PI * 2); ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  const clouds = [[420, 114, 1], [760, 96, 0.8], [1040, 144, 1.1], [240, 174, 0.7]];
  for (const [cx, cy, s] of clouds) {
    const drift = ((t * 6 + cx * 3) % 1400) - 60;
    const x = 60 + ((drift + cx) % 1240);
    ctx.beginPath();
    ctx.ellipse(x, cy, 46 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 28 * s, cy + 5 * s, 28 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 30 * s, cy + 6 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Birds.
  ctx.strokeStyle = 'rgba(60,60,80,0.7)';
  ctx.lineWidth = 2;
  for (const [bx, by, ph] of [[560, 104, 0], [620, 88, 2], [900, 120, 4]]) {
    const flap = Math.sin(t * 6 + ph) * 4;
    const x = bx + Math.sin(t * 0.2 + ph) * 30;
    ctx.beginPath();
    ctx.moveTo(x - 9, by);
    ctx.quadraticCurveTo(x - 3, by - 5 - flap, x, by);
    ctx.quadraticCurveTo(x + 3, by - 5 - flap, x + 9, by);
    ctx.stroke();
  }
  // Distant hills.
  ctx.fillStyle = '#8fbf7a';
  ctx.beginPath();
  ctx.moveTo(0, 280);
  ctx.quadraticCurveTo(220, 210, 480, 272);
  ctx.quadraticCurveTo(700, 218, 940, 270);
  ctx.quadraticCurveTo(1140, 222, 1280, 262);
  ctx.lineTo(1280, 280); ctx.lineTo(0, 280);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7cb069';
  ctx.beginPath();
  ctx.moveTo(0, 280);
  ctx.quadraticCurveTo(320, 238, 640, 274);
  ctx.quadraticCurveTo(980, 240, 1280, 272);
  ctx.lineTo(1280, 280); ctx.lineTo(0, 280);
  ctx.closePath(); ctx.fill();
}

export function drawGrass(ctx, state) {
  const season = seasonOf(state);
  const g = ctx.createLinearGradient(0, 280, 0, 648);
  g.addColorStop(0, season.grass);
  g.addColorStop(1, '#4c8a3f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 280, 1280, 368);
  // Mown stripes.
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 6; i++) {
    if (i % 2 === 0) ctx.fillRect(0, 300 + i * 58, 1280, 58);
  }
  // Grass blades and tiny wildflowers scattered.
  const rng = mulberry(42);
  for (let i = 0; i < 220; i++) {
    const x = rng() * 1280;
    const y = 288 + rng() * 350;
    if (x > 48 && x < 916 && y > 292 && y < 556) continue; // keep beds clear
    if (x > 280 && x < 560 && y > 566 && y < 644) continue; // keep coop + hive clear
    ctx.strokeStyle = rng() > 0.5 ? '#3f7a33' : '#5da84a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2, y - 6);
    ctx.stroke();
    if (rng() > 0.86) {
      ctx.fillStyle = ['#ff8fb3', '#ffd94d', '#ffffff', '#c9a7ff'][Math.floor(rng() * 4)];
      ctx.beginPath(); ctx.arc(x, y - 8, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Stone path from the bottom to the gardener.
  ctx.fillStyle = '#d9c9a8';
  const stones = [[640, 640], [636, 612], [648, 586], [638, 560], [652, 536], [700, 520], [760, 512], [830, 508], [890, 500]];
  for (const [sx, sy] of stones) {
    ctx.beginPath();
    ctx.ellipse(sx, sy, 22, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8a67e';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function drawFence(ctx) {
  ctx.fillStyle = '#a9805a';
  ctx.fillRect(0, 262, 1280, 6);
  ctx.fillStyle = '#8a6a44';
  for (let x = 8; x < 1280; x += 64) {
    ctx.fillRect(x, 244, 8, 34);
    ctx.beginPath();
    ctx.moveTo(x - 1, 244); ctx.lineTo(x + 4, 236); ctx.lineTo(x + 9, 244);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, 268, 1280, 3);
}

export function drawFarmhouse(ctx, state, t) {
  const x = 930, y = 128;
  // Walls.
  ctx.fillStyle = '#f7e8c8';
  rr(ctx, x, y + 46, 300, 120, 6); ctx.fill();
  ctx.strokeStyle = '#b98a5a'; ctx.lineWidth = 3; ctx.stroke();
  // Roof.
  ctx.fillStyle = '#c65b4e';
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 52); ctx.lineTo(x + 150, y - 6); ctx.lineTo(x + 312, y + 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a84a3e';
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 52); ctx.lineTo(x + 150, y - 6); ctx.lineTo(x + 150, y + 10); ctx.lineTo(x - 12, y + 64);
  ctx.closePath(); ctx.fill();
  // Chimney with smoke.
  ctx.fillStyle = '#9a8a7a';
  ctx.fillRect(x + 236, y - 2, 26, 44);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  const puff = (t * 0.5) % 1;
  for (let i = 0; i < 3; i++) {
    const p = (puff + i * 0.33) % 1;
    ctx.beginPath();
    ctx.arc(x + 249 + Math.sin(p * 9) * 8, y - 10 - p * 46, 6 + p * 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door + windows.
  ctx.fillStyle = '#7a5230';
  rr(ctx, x + 132, y + 96, 36, 70, 6); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(x + 164, y + 132, 3, 0, Math.PI * 2); ctx.fill();
  for (const wx of [x + 30, x + 96, x + 200, x + 252]) {
    ctx.fillStyle = '#bfe8ff';
    rr(ctx, wx, y + 70, 40, 34, 4); ctx.fill();
    ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + 20, y + 70); ctx.lineTo(wx + 20, y + 104);
    ctx.moveTo(wx, y + 87); ctx.lineTo(wx + 40, y + 87);
    ctx.stroke();
    // Flower box under each window.
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(wx - 3, y + 106, 46, 8);
    ctx.fillStyle = '#ff8fb3';
    for (let f = 0; f < 4; f++) {
      ctx.beginPath(); ctx.arc(wx + 4 + f * 11, y + 102, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Climbing roses on the wall.
  ctx.strokeStyle = '#4e8a3f'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 166); ctx.quadraticCurveTo(x + 22, y + 120, x + 12, y + 80);
  ctx.stroke();
  ctx.fillStyle = '#e4577a';
  for (const [rx, ry] of [[x + 12, y + 96], [x + 20, y + 118], [x + 10, y + 140]]) {
    ctx.beginPath(); ctx.arc(rx, ry, 5, 0, Math.PI * 2); ctx.fill();
  }
  // The porch cat, asleep by the door, tail flicking.
  const cx = x + 96, cy = y + 168;
  const flick = Math.sin(t * 1.2) * 4;
  ctx.fillStyle = '#e8a34c';
  ctx.beginPath(); ctx.ellipse(cx, cy, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 14, cy - 6, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 8, cy - 12); ctx.lineTo(cx + 10, cy - 20); ctx.lineTo(cx + 14, cy - 12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + 16, cy - 12); ctx.lineTo(cx + 19, cy - 20); ctx.lineTo(cx + 22, cy - 12); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e8a34c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx - 14, cy + 4); ctx.quadraticCurveTo(cx - 26, cy + 8 + flick, cx - 20, cy - 4); ctx.stroke();
  ctx.strokeStyle = '#5d3d24'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(cx + 18, cy - 6); ctx.lineTo(cx + 22, cy - 6); ctx.stroke();
}

export function drawTrees(ctx, t) {
  // Two big trees framing the garden, left and right of the farmhouse.
  drawOneTree(ctx, 40, 250, 1.15, t, 0);
  drawOneTree(ctx, 890, 246, 0.95, t, 3);
}

function drawOneTree(ctx, x, y, s, t, ph) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#6e4a2c';
  ctx.fillRect(-7, -30, 14, 58);
  ctx.fillStyle = '#5d3d24';
  ctx.fillRect(-16, -12, 10, 26);
  ctx.fillRect(6, -18, 10, 30);
  const sway = Math.sin(t * 0.8 + ph) * 2;
  const blobs = [[0, -62, 42], [-30, -42, 28], [30, -44, 30], [-14, -78, 26], [16, -76, 24]];
  for (const [bx, by, br] of blobs) {
    const g = ctx.createRadialGradient(bx + sway, by - 8, 4, bx + sway, by, br);
    g.addColorStop(0, '#7cc46a');
    g.addColorStop(1, '#4e8a3f');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(bx + sway, by, br, 0, Math.PI * 2); ctx.fill();
  }
  // Fruit dots.
  ctx.fillStyle = '#ff6b5e';
  for (const [fx, fy] of [[-26, -56], [18, -70], [34, -40], [-6, -84], [2, -50]]) {
    ctx.beginPath(); ctx.arc(fx + sway, fy, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawPond(ctx, state, t) {
  const cx = 130, cy = 606;
  ctx.fillStyle = '#7ec8e8';
  ctx.beginPath(); ctx.ellipse(cx, cy, 112, 36, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 112);
  g.addColorStop(0, 'rgba(255,255,255,0.35)');
  g.addColorStop(1, 'rgba(30,90,140,0.25)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(cx, cy, 112, 36, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const p = ((t * 0.4 + i * 0.33) % 1);
    ctx.beginPath();
    ctx.ellipse(cx - 30 + i * 30, cy - 4 + i * 6, 8 + p * 22, 3 + p * 6, 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.7 * (1 - p);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Lily pads and a flower.
  ctx.fillStyle = '#4e8a3f';
  for (const [lx, ly] of [[cx - 52, cy + 8], [cx + 44, cy - 10], [cx + 10, cy + 14]]) {
    ctx.beginPath(); ctx.ellipse(lx, ly, 14, 7, 0.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ff8fb3';
  ctx.beginPath(); ctx.arc(cx + 44, cy - 16, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(cx + 44, cy - 16, 2, 0, Math.PI * 2); ctx.fill();
  // A frog on the bank.
  ctx.fillStyle = '#5da24a';
  ctx.beginPath(); ctx.arc(cx - 96, cy - 22, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx - 100, cy - 30, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx - 92, cy - 30, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(cx - 100, cy - 31, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx - 92, cy - 31, 1.5, 0, Math.PI * 2); ctx.fill();
}

export function drawScarecrow(ctx, t) {
  const x = 1010, y = 330;
  ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x, y + 90); ctx.lineTo(x, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 34, y + 18); ctx.lineTo(x + 34, y + 18); ctx.stroke();
  // Shirt.
  ctx.fillStyle = '#e4572e';
  rr(ctx, x - 30, y + 8, 60, 46, 6); ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(x - 30, y + 26, 60, 6);
  // Head + hat.
  ctx.fillStyle = '#f7e8c8';
  ctx.beginPath(); ctx.arc(x, y - 12, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(x - 5, y - 14, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5, y - 14, 2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c65b4e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y - 8, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath(); ctx.ellipse(x, y - 26, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 12, y - 44, 24, 20);
  // Straw sticking out.
  ctx.strokeStyle = '#f7c948'; ctx.lineWidth = 2;
  for (const [sx, sy, dx] of [[x - 30, y + 52, -8], [x + 30, y + 52, 8], [x - 12, y - 26, -6]]) {
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + dx, sy + 12); ctx.stroke();
  }
  // A crow perched, flapping off now and then.
  const flap = Math.sin(t * 3) * 3;
  ctx.fillStyle = '#2b2b3a';
  ctx.beginPath(); ctx.ellipse(x + 44, y + 6 + flap, 10, 6, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 52, y + 2); ctx.lineTo(x + 60, y + 4); ctx.lineTo(x + 52, y + 7); ctx.closePath(); ctx.fill();
}

export function drawMarketStall(ctx, state, t) {
  const x = 920, y = 500;
  // Posts and counter.
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x, y + 40, 10, 100);
  ctx.fillRect(x + 300, y + 40, 10, 100);
  ctx.fillStyle = '#a9805a';
  rr(ctx, x - 6, y + 96, 322, 44, 6); ctx.fill();
  ctx.fillStyle = '#c9a06a';
  ctx.fillRect(x - 6, y + 96, 322, 8);
  // Striped awning.
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e4572e' : '#fff3d6';
    ctx.beginPath();
    ctx.moveTo(x - 12 + i * 42, y + 44);
    ctx.lineTo(x - 12 + (i + 1) * 42, y + 44);
    ctx.lineTo(x - 4 + (i + 1) * 42, y);
    ctx.lineTo(x - 4 + i * 42, y);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#c65b4e';
  rr(ctx, x - 14, y - 4, 340, 10, 4); ctx.fill();
  // Sign.
  ctx.fillStyle = '#7a5230';
  rr(ctx, x + 96, y + 14, 128, 26, 8); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARKET', x + 160, y + 32);
  // Market Day banner: the stall pays 1.5x every 7th day.
  if (isMarketDay(state)) {
    const bounce = Math.sin(t * 4) * 2;
    ctx.fillStyle = '#ffe066';
    rr(ctx, x + 52, y + 44 + bounce, 216, 26, 8); ctx.fill();
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#5d3d24';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('MARKET DAY — 1.5x PRICES!', x + 160, y + 62 + bounce);
  }
  // Baskets of produce on the counter.
  const baskets = [
    { crop: 'sunpetal', bx: x + 26 }, { crop: 'tomato', bx: x + 96 },
    { crop: 'carrot', bx: x + 166 }, { crop: 'pumpkin', bx: x + 236 },
  ];
  for (const b of baskets) {
    const crop = CROPS[b.crop];
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.ellipse(b.bx + 24, y + 96, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.petal;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(b.bx + 8 + i * 8, y + 88 - (i % 2) * 5, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText(`${crop.sell}c`, b.bx + 24, y + 84);
  }
  // Coins jar.
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath(); ctx.arc(x + 292, y + 84, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#8a5a33';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('$', x + 292, y + 88);
}

export function drawCoop(ctx, state, t) {
  // Chicken coop, bottom-left of the beds: three hens lay eggs every morning.
  const x = 290, y = 566;
  ctx.fillStyle = '#a9805a';
  ctx.beginPath();
  ctx.moveTo(x, y + 52); ctx.lineTo(x + 34, y + 8); ctx.lineTo(x + 68, y + 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c65b4e';
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 52); ctx.lineTo(x + 34, y + 2); ctx.lineTo(x + 74, y + 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x + 24, y + 34, 20, 18);
  ctx.fillStyle = '#5d3d24';
  ctx.beginPath(); ctx.arc(x + 34, y + 43, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('COOP', x + 34, y + 66);
  // Eggs in a little nest beside the coop.
  ctx.fillStyle = '#d9c9a8';
  ctx.beginPath(); ctx.ellipse(x + 92, y + 48, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  for (const [ex, ey] of [[x + 86, y + 44], [x + 96, y + 42], [x + 91, y + 38]]) {
    ctx.beginPath(); ctx.ellipse(ex, ey, 4, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // The hens, pecking and wandering.
  for (const ch of state.chickens) {
    const px = ch.x + Math.sin(t * 0.5 + ch.ph) * 14;
    const py = ch.y + Math.cos(t * 0.4 + ch.ph) * 4;
    const peck = Math.sin(t * 6 + ch.ph) > 0.4 ? 5 : 0;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(px, py, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px + 9 * ch.dir, py - 8 + peck, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.moveTo(px + 9 * ch.dir - 3, py - 13 + peck); ctx.lineTo(px + 9 * ch.dir + 3, py - 13 + peck); ctx.lineTo(px + 9 * ch.dir, py - 17 + peck); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7c948';
    ctx.beginPath(); ctx.moveTo(px + 15 * ch.dir, py - 8 + peck); ctx.lineTo(px + 20 * ch.dir, py - 6 + peck); ctx.lineTo(px + 15 * ch.dir, py - 5 + peck); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f7c948'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px - 3, py + 8); ctx.lineTo(px - 3, py + 13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px + 4, py + 8); ctx.lineTo(px + 4, py + 13); ctx.stroke();
  }
}

export function drawBeehive(ctx, state, t) {
  // Beehive on a post: honey pays 5 coins every morning, bees pollinate.
  const x = 500, y = 566;
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x + 16, y + 30, 8, 26);
  const layers = ['#f7c948', '#e8a33d', '#f7c948', '#e8a33d'];
  layers.forEach((c, i) => {
    ctx.fillStyle = c;
    rr(ctx, x - i * 2, y - 6 + i * 10, 44 + i * 4, 12, 6); ctx.fill();
  });
  ctx.fillStyle = '#5d3d24';
  ctx.beginPath(); ctx.arc(x + 20, y + 14, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIVE · +5/day', x + 20, y + 70);
  // Bees orbiting the hive.
  ctx.fillStyle = '#f7c948';
  for (let i = 0; i < 3; i++) {
    const a = t * 1.6 + (i * Math.PI * 2) / 3;
    const bx = x + 20 + Math.cos(a) * 26;
    const by = y + 8 + Math.sin(a) * 12;
    ctx.beginPath(); ctx.ellipse(bx, by, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(bx - 1, by - 3); ctx.lineTo(bx - 1, by + 3); ctx.stroke();
    ctx.fillStyle = '#f7c948';
  }
}

export function drawCompost(ctx, state, t) {
  // Compost bin: weeds go here, and the garden thanks you.
  const x = 700, y = 566;
  ctx.fillStyle = '#6e4a2c';
  rr(ctx, x, y, 52, 46, 6); ctx.fill();
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(x, y, 52, 10);
  ctx.fillStyle = '#4e8a3f';
  for (let i = 0; i < 5; i++) {
    const lx = x + 8 + i * 9;
    ctx.beginPath();
    ctx.moveTo(lx, y + 2); ctx.lineTo(lx + 3, y - 8 - (i % 2) * 3); ctx.lineTo(lx + 6, y + 2);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#7a5230';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('COMPOST', x + 26, y + 64);
}

// ---- Beds and crops ----

function drawSoil(ctx, b, bed, t) {
  const wet = bed.watered;
  const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
  g.addColorStop(0, wet ? '#5d3d24' : '#8a5a33');
  g.addColorStop(1, wet ? '#4a2f1c' : '#6e4526');
  ctx.fillStyle = g;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#5d3d24';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const fy = b.y + (b.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(b.x + 10, fy);
    ctx.quadraticCurveTo(b.x + b.w / 2, fy + 3, b.x + b.w - 10, fy);
    ctx.stroke();
  }
  // Speckles and pebbles.
  const rng = mulberry(b.x * 7 + b.y);
  speckles(ctx, b.x + 6, b.y + 6, b.w - 12, b.h - 12, 14, 'rgba(255,255,255,0.14)', rng);
  speckles(ctx, b.x + 6, b.y + 6, b.w - 12, b.h - 12, 8, 'rgba(0,0,0,0.25)', rng);
  if (wet) {
    ctx.fillStyle = 'rgba(140,200,255,0.5)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(b.x + 18 + rng() * (b.w - 36), b.y + 12 + rng() * (b.h - 24), 5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function leaf(ctx, x, y, len, ang, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCropPlant(ctx, b, bed, stage, t) {
  const crop = CROPS[bed.crop];
  const cx = b.x + b.w / 2;
  const base = b.y + b.h - 10;
  const sway = Math.sin(t * 1.4 + b.x * 0.05) * 1.5;
  if (stage === 1) {
    // Seed mound.
    ctx.fillStyle = '#5d3d24';
    ctx.beginPath(); ctx.ellipse(cx, base, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.seedColor;
    ctx.beginPath(); ctx.arc(cx, base - 4, 3, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (stage === 2) {
    leaf(ctx, cx, base, 22, -0.7, crop.sprout);
    leaf(ctx, cx, base, 22, -2.4, crop.sprout);
    ctx.strokeStyle = '#4e8a3f';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 12); ctx.stroke();
    return;
  }
  // Stages 3-5: a real plant, taller and fuller each stage.
  const h = stage === 3 ? 26 : stage === 4 ? 36 : 44;
  const spread = stage === 3 ? 16 : stage === 4 ? 24 : 30;
  ctx.strokeStyle = '#4e8a3f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + sway, base - h * 0.6, cx + sway * 1.6, base - h);
  ctx.stroke();
  leaf(ctx, cx, base - h * 0.45, spread, -0.6, crop.sprout);
  leaf(ctx, cx, base - h * 0.45, spread, -2.5, crop.sprout);
  leaf(ctx, cx, base - h * 0.75, spread * 0.8, -1.2, '#8fbf5a');
  if (bed.crop === 'carrot') {
    // Feathery carrot tops.
    ctx.strokeStyle = '#6fae4e';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx, base - h);
      ctx.quadraticCurveTo(cx + i * 6 + sway, base - h - 12, cx + i * 9 + sway, base - h - 16);
      ctx.stroke();
    }
  }
  if (bed.crop === 'corn') {
    // Tall corn stalk with a second leaf pair.
    ctx.strokeStyle = '#5da24a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, base - h * 0.5); ctx.lineTo(cx + 12 + sway, base - h - 8); ctx.stroke();
    leaf(ctx, cx, base - h * 0.6, spread, -0.9, '#7cc46a');
  }
  if (bed.crop === 'lettuce') {
    // A round lettuce head forming.
    ctx.fillStyle = '#9ed69a';
    ctx.beginPath(); ctx.arc(cx + sway, base - h * 0.7, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7cc46a';
    ctx.beginPath(); ctx.arc(cx + sway - 4, base - h * 0.7 - 3, 5, 0, Math.PI * 2); ctx.fill();
  }
  if (stage >= 4) {
    // Flower bud / blossom.
    ctx.fillStyle = crop.flower;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + sway * 1.6 + Math.cos(a) * 6, base - h - 4 + Math.sin(a) * 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx + sway * 1.6, base - h - 4, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 5) {
    // The harvest itself, crop by crop.
    const hx = cx + sway * 1.6, hy = base - h - 2;
    if (bed.crop === 'sunpetal') {
      ctx.fillStyle = crop.flower;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(hx + Math.cos(a) * 11, hy + Math.sin(a) * 11, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#8a5a33';
      ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5d3d24';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.arc(hx - 3 + (i % 3) * 3, hy - 3 + Math.floor(i / 3) * 6, 1, 0, Math.PI * 2); ctx.fill();
      }
    } else if (bed.crop === 'tomato') {
      ctx.fillStyle = '#e4572e';
      for (const [tx, ty] of [[-10, -6], [10, -8], [0, 4]]) {
        ctx.beginPath(); ctx.arc(hx + tx, hy + ty, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath(); ctx.arc(hx + tx - 2, hy + ty - 2, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e4572e';
      }
    } else if (bed.crop === 'carrot') {
      ctx.fillStyle = '#ff8c42';
      for (const [tx, ty] of [[-8, 0], [8, -2], [0, 6]]) {
        ctx.beginPath();
        ctx.moveTo(hx + tx - 4, hy + ty - 8);
        ctx.lineTo(hx + tx + 4, hy + ty - 8);
        ctx.lineTo(hx + tx, hy + ty + 8);
        ctx.closePath(); ctx.fill();
      }
    } else if (bed.crop === 'pumpkin') {
      ctx.fillStyle = '#f4842b';
      ctx.beginPath(); ctx.ellipse(hx, hy + 2, 15, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c65b1e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(hx - 5, hy - 8); ctx.quadraticCurveTo(hx - 5, hy + 12, hx - 5, hy + 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx + 5, hy - 8); ctx.quadraticCurveTo(hx + 5, hy + 12, hx + 5, hy + 12); ctx.stroke();
      ctx.fillStyle = '#4e8a3f';
      ctx.fillRect(hx - 2, hy - 14, 4, 8);
    } else if (bed.crop === 'moonberry') {
      ctx.fillStyle = '#8e6cc8';
      for (const [tx, ty] of [[-9, -4], [9, -6], [0, 2], [-3, -10], [5, 4]]) {
        ctx.beginPath(); ctx.arc(hx + tx, hy + ty, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d9c8ff';
        ctx.beginPath(); ctx.arc(hx + tx - 1.5, hy + ty - 1.5, 1.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8e6cc8';
      }
    } else if (bed.crop === 'corn') {
      // A golden cob peeking from its husk.
      ctx.fillStyle = '#7cc46a';
      ctx.beginPath(); ctx.ellipse(hx, hy, 8, 14, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.ellipse(hx + 2, hy - 2, 5, 11, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f7c948';
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 2; c++) {
          ctx.beginPath(); ctx.arc(hx + c * 4 - 1, hy - 8 + r * 6, 1.4, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (bed.crop === 'lettuce') {
      ctx.fillStyle = '#9ed69a';
      ctx.beginPath(); ctx.arc(hx, hy, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c8ecc8';
      ctx.beginPath(); ctx.arc(hx - 3, hy - 3, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7cc46a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(hx, hy, 8, 0.3, Math.PI - 0.3); ctx.stroke();
    } else if (bed.crop === 'strawberry') {
      ctx.fillStyle = '#ff5e7a';
      for (const [tx, ty] of [[-9, -4], [9, -6], [0, 3]]) {
        ctx.beginPath();
        ctx.moveTo(hx + tx - 6, hy + ty - 4);
        ctx.quadraticCurveTo(hx + tx, hy + ty + 10, hx + tx + 6, hy + ty - 4);
        ctx.quadraticCurveTo(hx + tx, hy + ty - 8, hx + tx - 6, hy + ty - 4);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(hx + tx - 2, hy + ty - 1, 1, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(hx + tx + 2, hy + ty + 3, 1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff5e7a';
      }
    }
    // Sparkles: ready to harvest.
    const tw = 0.5 + 0.5 * Math.sin(t * 4 + b.x);
    ctx.fillStyle = `rgba(255, 240, 150, ${0.5 + tw * 0.5})`;
    for (const [sx, sy, s] of [[-22, -26, 4], [20, -30, 3], [26, -8, 4], [-26, -6, 3]]) {
      drawStar(ctx, b.x + b.w / 2 + sx, b.y + 18 + sy, s * (0.8 + tw * 0.4));
    }
  }
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.4;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawBed(ctx, state, index, t) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  const b = bedRect(col, row);
  const bed = state.beds[index];
  drawSoil(ctx, b, bed, t);
  if (bed.crop) {
    const stage = stageOf(bed);
    drawCropPlant(ctx, b, bed, stage, t);
  } else {
    // Bare bed: a few hopeful sprouts of grass and a garden marker.
    ctx.strokeStyle = '#5da84a';
    ctx.lineWidth = 2;
    const rng = mulberry(index * 13 + 5);
    for (let i = 0; i < 3; i++) {
      const gx = b.x + 20 + rng() * (b.w - 40);
      const gy = b.y + 16 + rng() * (b.h - 28);
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 2, gy - 6); ctx.stroke();
    }
  }
  if (bed.weed) {
    ctx.strokeStyle = '#2f6b2f';
    ctx.lineWidth = 2.5;
    for (const [wx, wy] of [[b.x + 24, b.y + 20], [b.x + b.w - 26, b.y + 46], [b.x + b.w / 2, b.y + 14]]) {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + i * 5, wy - 12); ctx.stroke();
      }
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('WEEDS!', b.x + b.w / 2, b.y - 6);
  }
  if (bed.pest) {
    ctx.fillStyle = '#3a2b1a';
    for (const [px, py] of [[b.x + 30, b.y + 22], [b.x + 44, b.y + 40], [b.x + b.w - 34, b.y + 26]]) {
      ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(px + 6, py + 4, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('APHIDS!', b.x + b.w / 2, b.y - 6);
  }
  // Selection ring + stage label.
  if (state.selectedBed === index) {
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 4;
    rr(ctx, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 14);
    ctx.stroke();
  }
  if (bed.crop) {
    const stage = stageOf(bed);
    const label = stage === 5 ? 'READY!' : stage === 1 ? 'seed' : stage === 2 ? 'sprout' : stage === 3 ? 'growing' : 'mature';
    ctx.fillStyle = stage === 5 ? '#ffe066' : 'rgba(255,255,255,0.85)';
    ctx.font = stage === 5 ? 'bold 12px Georgia, serif' : '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, b.x + b.w / 2, b.y + b.h - 4);
    if (!bed.watered && stage < 5) {
      // Thirsty drop.
      ctx.fillStyle = '#7ec8e8';
      ctx.beginPath();
      ctx.moveTo(b.x + b.w - 14, b.y + 10);
      ctx.quadraticCurveTo(b.x + b.w - 8, b.y + 20, b.x + b.w - 14, b.y + 22);
      ctx.quadraticCurveTo(b.x + b.w - 20, b.y + 20, b.x + b.w - 14, b.y + 10);
      ctx.fill();
    }
  }
}

export function drawButterflies(ctx, t) {
  const flies = [
    { x: 300, y: 330, c: '#ff8fb3', ph: 0 },
    { x: 700, y: 430, c: '#ffd94d', ph: 2 },
    { x: 520, y: 300, c: '#b388ff', ph: 4 },
    { x: 150, y: 480, c: '#ff8fb3', ph: 1 },
    { x: 860, y: 340, c: '#7ec8e8', ph: 3 },
    { x: 620, y: 580, c: '#ff9f1c', ph: 5 },
  ];
  for (const f of flies) {
    const x = f.x + Math.sin(t * 0.7 + f.ph) * 26;
    const y = f.y + Math.cos(t * 0.9 + f.ph) * 14;
    const flap = Math.sin(t * 14 + f.ph) * 0.6;
    ctx.fillStyle = f.c;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(flap * 0.3);
    ctx.beginPath(); ctx.ellipse(-5, 0, 6, 4, -0.5 - flap * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5, 0, 6, 4, 0.5 + flap * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.fillRect(-1, -4, 2, 8);
    ctx.restore();
  }
  // Bees.
  ctx.fillStyle = '#f7c948';
  for (const [bx, by, ph] of [[420, 360, 0], [640, 500, 3], [240, 420, 5], [560, 330, 1], [760, 580, 2]]) {
    const x = bx + Math.sin(t * 2.2 + ph) * 18;
    const y = by + Math.cos(t * 1.7 + ph) * 10;
    ctx.beginPath(); ctx.ellipse(x, y, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 1, y - 3); ctx.lineTo(x - 1, y + 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 2, y - 3); ctx.lineTo(x + 2, y + 3); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.ellipse(x - 1, y - 5, 4, 2.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f7c948';
  }
}

export function drawRain(ctx, state, t) {
  if (state.weather !== 'rainy') return;
  ctx.strokeStyle = 'rgba(160,200,255,0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 60; i++) {
    const x = ((i * 97 + t * 220) % 1320) - 20;
    const y = ((i * 53 + t * 520) % 600) + 60;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 18);
    ctx.stroke();
  }
}

export function drawSnow(ctx, state, t) {
  if (state.weather !== 'snowy') return;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 70; i++) {
    const x = ((i * 113 + t * 24) % 1300) - 10;
    const y = ((i * 71 + t * 60) % 580) + 70;
    ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3) * 0.6, 0, Math.PI * 2); ctx.fill();
  }
}

export function drawLeaves(ctx, state, t) {
  // Autumn leaves drifting across the garden.
  if (seasonOf(state).id !== 'autumn') return;
  for (let i = 0; i < 14; i++) {
    const x = ((i * 173 + t * 30) % 1340) - 30;
    const y = 90 + ((i * 97 + t * 46) % 520);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 2 + i) * 0.8);
    ctx.fillStyle = ['#e8a33d', '#c65b4e', '#f7c948'][i % 3];
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function drawFireflies(ctx, state, t) {
  // Fireflies glow over the beds at dusk in summer and autumn.
  if (seasonOf(state).id !== 'summer' && seasonOf(state).id !== 'autumn') return;
  for (let i = 0; i < 10; i++) {
    const x = 120 + ((i * 127 + Math.sin(t * 0.6 + i) * 40) % 1040);
    const y = 320 + ((i * 89 + Math.cos(t * 0.5 + i) * 30) % 260);
    const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 2 + i * 1.7));
    ctx.fillStyle = `rgba(255, 240, 130, ${glow})`;
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255, 240, 130, ${glow * 0.25})`;
    ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
  }
}
