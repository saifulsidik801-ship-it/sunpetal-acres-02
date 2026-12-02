// Goldleaf Hollow — input: pointer clicks (beds, toolbar, buttons) and
// keyboard (arrows to walk, Q/W/E tools, 1–8 seeds, N end day, S sell,
// Space acts on the nearest bed, M toggles music).

import { bedAt } from './render.js';
import { hudHit } from './hud.js';
import { nearestBedIndex } from './gardener.js';
import { CROP_ORDER } from './config.js';

export function setupInput(state, canvas, act) {
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    const y = (e.clientY - r.top) * (canvas.height / r.height);
    handleClick(state, x, y, act);
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key;
    if (k === 'ArrowLeft') moveGardener(state, -1, 0, act);
    else if (k === 'ArrowRight') moveGardener(state, 1, 0, act);
    else if (k === 'ArrowUp') moveGardener(state, 0, -1, act);
    else if (k === 'ArrowDown') moveGardener(state, 0, 1, act);
    else if (k === 'q' || k === 'Q') act({ type: 'tool', id: 'water' });
    else if (k === 'w' || k === 'W') act({ type: 'tool', id: 'plant' });
    else if (k === 'e' || k === 'E') act({ type: 'tool', id: 'harvest' });
    else if (k >= '1' && k <= '8') act({ type: 'seed', id: CROP_ORDER[+k - 1] });
    else if (k === 'n' || k === 'N') act({ type: 'endDay' });
    else if (k === 's' || k === 'S') act({ type: 'sell' });
    else if (k === 'm' || k === 'M') act({ type: 'music' });
    else if (k === ' ') {
      e.preventDefault();
      const idx = nearestBedIndex(state);
      if (idx >= 0) act({ type: 'bed', index: idx });
    }
  });
}

function handleClick(state, x, y, act) {
  const hit = hudHit(state, x, y);
  if (hit) {
    act({ type: hit.kind, id: hit.id });
    return;
  }
  const bed = bedAt(state, x, y);
  if (bed >= 0) {
    act({ type: 'bed', index: bed });
    return;
  }
  // Clicked the stall counter: sell.
  if (x >= 914 && x <= 1242 && y >= 500 && y <= 640) {
    act({ type: 'sell' });
    return;
  }
  // Clicked the coop or hive: a small petting bonus.
  if ((x >= 280 && x <= 380 && y >= 560 && y <= 640) ||
      (x >= 490 && x <= 560 && y >= 560 && y <= 640)) {
    act({ type: 'pet' });
  }
}

function moveGardener(state, dx, dy, act) {
  act({ type: 'move', dx, dy });
}
