// Goldleaf Hollow — the gardener: a small character who walks the garden,
// carries the selected tool in hand, and faces the direction she walks.

import { bedRect } from './render.js';

// Where the gardener stands for each shot: facing the beds.
export function gardenerFor(state) {
  return {
    x: state.gardener.x,
    y: state.gardener.y,
    dir: state.gardener.dir,
    moving: state.gardener.moving,
    t: state.time,
    tool: state.selectedTool,
  };
}

export function drawGardener(ctx, g) {
  const { x, y, dir, moving, t, tool } = g;
  const bob = moving ? Math.abs(Math.sin(t * 8)) * 3 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(dir, 1);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 2, 14, 5, 0, 0, Math.PI * 2); ctx.fill();

  // Legs (walking swing).
  const swing = moving ? Math.sin(t * 8) * 6 : 0;
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3, -14); ctx.lineTo(-3 + swing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(3, -14); ctx.lineTo(3 - swing, 0); ctx.stroke();

  // Apron dress.
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(-9, -32); ctx.lineTo(9, -32); ctx.lineTo(13, -12); ctx.lineTo(-13, -12);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.moveTo(-6, -32); ctx.lineTo(6, -32); ctx.lineTo(8, -18); ctx.lineTo(-8, -18);
  ctx.closePath(); ctx.fill();

  // Arms: one holds the tool out in front.
  ctx.strokeStyle = '#f7c9a8';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(6, -28); ctx.lineTo(16, -18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, -28); ctx.lineTo(-12, -18); ctx.stroke();

  // Head + straw hat.
  ctx.fillStyle = '#f7c9a8';
  ctx.beginPath(); ctx.arc(0, -40, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7c948';
  ctx.beginPath(); ctx.ellipse(0, -46, 15, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-7, -58, 14, 12);
  ctx.strokeStyle = '#c65b4e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-7, -48); ctx.lineTo(7, -48); ctx.stroke();
  // Hair.
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath(); ctx.arc(-8, -40, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -40, 3, 0, Math.PI * 2); ctx.fill();
  // Eyes + smile.
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(3, -41, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(7, -41, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a84a3e'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(5, -37, 2.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

  // The tool in hand.
  drawHeldTool(ctx, tool, t);
  ctx.restore();
}

function drawHeldTool(ctx, tool, t) {
  ctx.save();
  ctx.translate(16, -18);
  if (tool === 'water') {
    ctx.rotate(-0.4 + Math.sin(t * 2) * 0.05);
    ctx.fillStyle = '#3fa8a8';
    ctx.beginPath();
    ctx.moveTo(-8, -6); ctx.lineTo(8, -6); ctx.lineTo(6, 8); ctx.lineTo(-6, 8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2a7a7a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(18, 6); ctx.stroke();
    ctx.fillStyle = '#7ec8e8';
    ctx.beginPath(); ctx.arc(20, 9, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(16, 12, 1.6, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 'plant') {
    ctx.rotate(-0.5);
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-2, -12, 4, 12);
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(5, 0); ctx.lineTo(0, 12); ctx.closePath(); ctx.fill();
  } else {
    // Harvest basket.
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(10, -4); ctx.lineTo(7, 10); ctx.lineTo(-7, 10); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = '#ffcf3d';
    ctx.beginPath(); ctx.arc(-3, -8, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e4572e';
    ctx.beginPath(); ctx.arc(4, -8, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Target ring under the nearest bed the gardener will act on with Space.
export function drawTargetRing(ctx, state) {
  const idx = nearestBedIndex(state);
  if (idx < 0) return;
  const col = idx % 6;
  const row = Math.floor(idx / 6);
  const b = bedRect(col, row);
  ctx.strokeStyle = 'rgba(255, 224, 102, 0.9)';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.arc(b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w, b.h) / 2 + 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function nearestBedIndex(state) {
  let best = -1;
  let bestD = Infinity;
  for (let i = 0; i < state.beds.length; i++) {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const b = bedRect(col, row);
    const dx = b.x + b.w / 2 - state.gardener.x;
    const dy = b.y + b.h / 2 - state.gardener.y;
    const d = Math.hypot(dx, dy);
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}
