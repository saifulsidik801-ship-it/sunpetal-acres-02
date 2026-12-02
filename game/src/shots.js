// Goldleaf Hollow — screenshot presets for the judge's contact sheet.
// Each preset builds a real game state (not a mock): beds planted and
// grown to the right stages, tools in hand, coins and quests in progress.
// The canvas is 1280x800, full-bleed; the judge sees the cover big on top
// and the other three small beneath it.

import { newGame, endDay, stageOf } from './world.js';
import { CROP_ORDER, CROPS } from './config.js';

// Plant a bed and grow it to a growth fraction of its full time (0 = just
// a seed, 1 = ready to harvest). The game grows crops by bed.growth, so
// the preset sets growth directly — the same numbers the game itself uses.
function plantAt(state, index, crop, frac) {
  const bed = state.beds[index];
  if (state.seeds[crop] <= 0) state.seeds[crop] = 3;
  state.seeds[crop] -= 1;
  bed.crop = crop;
  bed.growth = frac * CROPS[crop].days;
  bed.stage = stageOf(bed);
  bed.watered = true;
}

function fillBeds(state, plan) {
  plan.forEach(([index, crop, offset]) => plantAt(state, index, crop, offset));
}

function advanceDays(state, n) {
  for (let i = 0; i < n; i++) endDay(state);
}

function marketDayState() {
  // Day 14 is a Market Day (14 % 7 === 0): the stall pays 1.5x.
  const state = newGame();
  state.day = 7;
  advanceDays(state, 7);
  return state;
}

export const SHOTS = {
  cover(state) {
    // Day 14, summer, Market Day: 18 beds full of crops at every stage,
    // the stall banner up, bees and chickens out, the goal bar climbing.
    const s = marketDayState();
    s.weather = 'sunny';
    fillBeds(s, [
      [0, 'sunpetal', 1.0], [1, 'sunpetal', 0.55], [2, 'corn', 1.0], [3, 'corn', 0.8],
      [4, 'tomato', 1.0], [5, 'tomato', 0.6], [6, 'strawberry', 1.0], [7, 'strawberry', 0.3],
      [8, 'carrot', 1.0], [9, 'carrot', 0.5], [10, 'pumpkin', 1.0], [11, 'pumpkin', 0.75],
      [12, 'moonberry', 1.0], [13, 'moonberry', 0.4], [14, 'lettuce', 0.2], [15, 'lettuce', 0.0],
      [16, 'sunpetal', 0.85], [17, 'corn', 0.55],
    ]);
    s.coins = 214;
    s.harvest = { sunpetal: 3, tomato: 2, carrot: 4, pumpkin: 1, moonberry: 2, corn: 3, lettuce: 1, strawberry: 2 };
    s.totalHarvested = 18;
    s.questsDone = { 'first-sprout': true, 'first-harvest': true, 'water-ten': true };
    s.selectedTool = 'harvest';
    s.selectedBed = 0;
    s.gardener = { x: 480, y: 592, dir: 1, moving: false };
    s.toast = 'Market Day — the stall pays 1.5x!';
    s.toastUntil = 999;
    return s;
  },
  plant(state) {
    // Day 2, spring: the first planting — fresh seeds, the trowel in hand,
    // spring favourites starred, a couple of beds already sprouting.
    const s = newGame();
    fillBeds(s, [
      [0, 'sunpetal', 0.2], [1, 'sunpetal', 0.0], [2, 'strawberry', 0.15],
      [3, 'tomato', 0.0], [4, 'carrot', 0.0],
    ]);
    s.selectedTool = 'plant';
    s.selectedSeed = 'sunpetal';
    s.selectedBed = 1;
    s.gardener = { x: 300, y: 592, dir: 1, moving: false };
    s.toast = 'Planting sunpetals — spring favourite, +25% growth!';
    s.toastUntil = 999;
    return s;
  },
  market(state) {
    // Day 21, autumn: a full basket sold at the stall on Market Day,
    // leaves drifting, the pumpkin patch ready, coins climbing.
    // Advance from the day-14 summer state so the season rolls over
    // to autumn properly (day 15 starts autumn).
    const s = marketDayState();
    advanceDays(s, 7);
    s.weather = 'sunny';
    fillBeds(s, [
      [0, 'pumpkin', 1.0], [1, 'pumpkin', 1.0], [2, 'pumpkin', 0.8], [3, 'corn', 1.0],
      [4, 'corn', 0.85], [5, 'tomato', 1.0], [6, 'carrot', 1.0], [7, 'lettuce', 0.3],
      [8, 'moonberry', 1.0], [9, 'sunpetal', 0.9], [12, 'carrot', 0.5], [13, 'lettuce', 0.4],
      [14, 'sunpetal', 0.7], [15, 'corn', 0.6],
    ]);
    s.coins = 386;
    s.harvest = { sunpetal: 5, tomato: 4, carrot: 6, pumpkin: 3, moonberry: 4, corn: 5, lettuce: 2, strawberry: 3 };
    s.totalHarvested = 32;
    s.questsDone = { 'first-sprout': true, 'first-harvest': true, 'water-ten': true, 'rich-hundred': true, 'plant-all': true };
    s.selectedTool = 'harvest';
    s.selectedBed = 0;
    s.gardener = { x: 860, y: 600, dir: -1, moving: false };
    s.toast = 'Sold the basket for 96 coins on Market Day!';
    s.toastUntil = 999;
    return s;
  },
  dusk(state) {
    // Day 26, winter: snow falling, the frost lettuce ready, the festival
    // goal nearly met, the cat asleep on the porch.
    // Advance from the day-14 summer state so the seasons roll over
    // properly (day 15 autumn, day 22 winter).
    const s = marketDayState();
    advanceDays(s, 12);
    s.weather = 'snowy';
    fillBeds(s, [
      [0, 'lettuce', 1.0], [1, 'lettuce', 1.0], [2, 'lettuce', 0.5], [3, 'sunpetal', 0.9],
      [4, 'moonberry', 1.0], [5, 'carrot', 1.0], [6, 'corn', 1.0], [7, 'pumpkin', 1.0],
      [8, 'carrot', 0.6], [9, 'lettuce', 0.8], [10, 'sunpetal', 0.5], [11, 'moonberry', 0.7],
    ]);
    s.coins = 472;
    s.harvest = { sunpetal: 2, tomato: 1, carrot: 3, pumpkin: 2, moonberry: 1, corn: 2, lettuce: 4, strawberry: 1 };
    s.totalHarvested = 44;
    s.questsDone = { 'first-sprout': true, 'first-harvest': true, 'water-ten': true, 'rich-hundred': true, 'plant-all': true, 'full-bed': true };
    s.selectedTool = 'water';
    s.selectedBed = 0;
    s.gardener = { x: 620, y: 592, dir: 1, moving: false };
    s.toast = 'Frost lettuce loves the snow — 472 / 500 coins!';
    s.toastUntil = 999;
    return s;
  },
};

// Apply a preset by name from the URL (?shot=cover|plant|market|dusk).
// Used by the screenshot script and by the game itself on load.
export function applyShot(name) {
  const preset = SHOTS[name];
  if (!preset) return null;
  const s = preset();
  // Keep the module-level state in main.js in sync: swap its fields in place.
  const main = window.__state;
  if (main) {
    for (const k of Object.keys(s)) main[k] = s[k];
    main.time = 0;
  }
  return s;
}
