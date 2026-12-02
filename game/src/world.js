// Goldleaf Hollow — world state: beds, gardener, days, seasons, coins,
// the festival goal, market days, bees and chickens. One clear job: hold
// the state and the rules that change it. Drawing lives in render.js.

import {
  BED_COUNT, CROPS, CROP_ORDER, QUESTS, SEASONS, SEASON_DAYS, STAGE_NAMES,
  START_COINS, START_SEEDS, WEATHERS, FESTIVAL_GOAL, FESTIVAL_DAY,
  MARKET_DAY_MULT, HONEY_PER_DAY, EGG_PRICE,
} from './config.js';

export function makeBed() {
  return { crop: null, stage: 0, growth: 0, watered: false, weed: false, pest: false };
}

export function newGame() {
  const state = {
    day: 1,
    seasonIndex: 0,
    weather: 'sunny',
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { sunpetal: 0, tomato: 0, carrot: 0, pumpkin: 0, moonberry: 0, corn: 0, lettuce: 0, strawberry: 0 },
    beds: Array.from({ length: BED_COUNT }, () => makeBed()),
    questsDone: {},
    stats: { planted: 0, watered: 0, harvested: 0, sold: 0, earned: 0, sprouts: 0, plantedKinds: new Set(), eggs: 0, honey: 0 },
    gardener: { x: 640, y: 560, facing: 1, walking: false, watering: false, carrying: 'water' },
    chickens: [
      { x: 330, y: 600, ph: 0, dir: 1 },
      { x: 380, y: 612, ph: 2, dir: -1 },
      { x: 350, y: 622, ph: 4, dir: 1 },
    ],
    selectedSeed: 'sunpetal',
    selectedTool: 'water',
    log: [],
    toast: null,
    toastUntil: 0,
    time: 0, // seconds since load, drives animation
    marketOpen: true,
    selectedBed: -1,
    festival: false,
    over: false,
  };
  return state;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex % SEASONS.length];
}

export function seasonDay(state) {
  return ((state.day - 1) % SEASON_DAYS) + 1;
}

export function weatherOf(state) {
  return WEATHERS[state.weather];
}

export function isMarketDay(state) {
  return state.day % SEASON_DAYS === 0;
}

export function growthNeeded(cropId) {
  return CROPS[cropId].days;
}

// A crop in its favourite season grows 25% faster — the packet shows a star.
export function seasonBonus(state, cropId) {
  return CROPS[cropId].fav === seasonOf(state).id ? 1.25 : 1.0;
}

export function stageOf(bed) {
  if (!bed.crop) return 0;
  if (bed.growth >= growthNeeded(bed.crop)) return 5;
  const frac = bed.growth / growthNeeded(bed.crop);
  if (frac <= 0.01) return 1;
  if (frac < 0.4) return 2;
  if (frac < 0.75) return 3;
  return 4;
}

export function say(state, text) {
  state.log.unshift(text);
  if (state.log.length > 5) state.log.pop();
  state.toast = text;
  state.toastUntil = state.time + 3.2;
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.crop) return false;
  const seed = state.selectedSeed;
  if ((state.seeds[seed] ?? 0) <= 0) {
    say(state, `Out of ${CROPS[seed].name} seeds — buy more at the market stall!`);
    return false;
  }
  state.seeds[seed]--;
  bed.crop = seed;
  bed.growth = 0;
  bed.stage = 1;
  bed.watered = false;
  state.stats.planted++;
  state.stats.plantedKinds.add(seed);
  say(state, `Planted ${CROPS[seed].name} in bed ${bedIndex + 1}.`);
  return true;
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return false;
  if (!bed.crop) {
    say(state, 'Nothing planted here yet — plant a seed first.');
    return false;
  }
  if (bed.watered) {
    say(state, 'This bed is already watered today.');
    return false;
  }
  bed.watered = true;
  bed.growth = Math.min(growthNeeded(bed.crop), bed.growth + 0.5);
  bed.stage = stageOf(bed);
  state.stats.watered++;
  state.gardener.watering = true;
  setTimeout(() => { state.gardener.watering = false; }, 450);
  if (bed.stage === 2) state.stats.sprouts++;
  say(state, `Watered the ${CROPS[bed.crop].name}. It drinks it up!`);
  return true;
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return false;
  if (stageOf(bed) < 5) {
    say(state, `${CROPS[bed.crop].name} is not ready yet — ${STAGE_NAMES[stageOf(bed)]}.`);
    return false;
  }
  const crop = bed.crop;
  state.harvest[crop] = (state.harvest[crop] ?? 0) + 1;
  state.stats.harvested++;
  state.beds[bedIndex] = makeBed();
  say(state, `Harvested a ${CROPS[crop].name}! It goes in the basket.`);
  return true;
}

export function clearWeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.weed) return false;
  bed.weed = false;
  say(state, 'Pulled the weeds. The bed breathes again.');
  return true;
}

export function shooPest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.pest) return false;
  bed.pest = false;
  say(state, 'Shooed the aphids away!');
  return true;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) {
    say(state, `Need ${crop.seedCost} coins for ${crop.name} seeds — you have ${state.coins}.`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  say(state, `Bought ${crop.name} seeds for ${crop.seedCost} coins.`);
  return true;
}

// Market Day pays 1.5x — the stall banner and the top bar both say so.
export function sellPrice(state, cropId) {
  const base = CROPS[cropId].sell;
  return isMarketDay(state) ? Math.round(base * MARKET_DAY_MULT) : base;
}

export function sellHarvest(state) {
  let total = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    const n = state.harvest[id] ?? 0;
    if (n > 0) {
      total += n * sellPrice(state, id);
      count += n;
      state.harvest[id] = 0;
    }
  }
  if (count === 0) {
    say(state, 'Basket is empty — harvest something first!');
    return false;
  }
  state.coins += total;
  state.stats.sold += count;
  state.stats.earned += total;
  const bonus = isMarketDay(state) ? ' (Market Day 1.5x!)' : '';
  say(state, `Sold ${count} crops at the market stall for ${total} coins!${bonus}`);
  checkFestival(state);
  return true;
}

export function checkFestival(state) {
  if (!state.festival && state.coins >= FESTIVAL_GOAL) {
    state.festival = true;
    say(state, 'HARVEST FESTIVAL! 500 coins — the whole hollow celebrates!');
  }
}

export function endDay(state) {
  const season = seasonOf(state);
  const weather = weatherOf(state);
  const growthRate = season.growth * weather.growth;
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    if (bed.weed || bed.pest) continue; // neglected beds stall
    const waterBonus = bed.watered || weather.rain ? 1 : 0.35;
    const favBonus = seasonBonus(state, bed.crop);
    bed.growth = Math.min(growthNeeded(bed.crop), bed.growth + growthRate * waterBonus * favBonus);
    bed.stage = stageOf(bed);
    if (bed.stage === 2) state.stats.sprouts++;
    bed.watered = weather.rain; // rain leaves the soil damp
  }
  // A little mischief overnight: a weed or a pest may appear.
  const roll = Math.random();
  if (roll < 0.22) {
    const planted = state.beds.map((b, i) => (b.crop ? i : -1)).filter((i) => i >= 0);
    if (planted.length > 0) {
      const pick = planted[Math.floor(Math.random() * planted.length)];
      if (Math.random() < 0.5) state.beds[pick].weed = true;
      else state.beds[pick].pest = true;
    }
  }
  // The bees and the chickens pay a little every morning.
  const eggs = Math.floor(Math.random() * 3);
  state.stats.eggs += eggs;
  state.stats.honey += HONEY_PER_DAY;
  const morning = HONEY_PER_DAY + eggs * EGG_PRICE;
  state.coins += morning;
  state.day++;
  if ((state.day - 1) % SEASON_DAYS === 0) {
    state.seasonIndex++;
    say(state, `A new season begins: ${seasonOf(state).name}! ${seasonOf(state).note}`);
  } else if (isMarketDay(state)) {
    say(state, `Day ${state.day} — MARKET DAY! The stall pays 1.5x today.`);
  } else {
    say(state, `Day ${state.day} — ${seasonOf(state).name}. Honey +${HONEY_PER_DAY}, eggs +${eggs}.`);
  }
  // New day, new weather. Snow only falls in winter.
  let keys = Object.keys(WEATHERS);
  if (seasonOf(state).id !== 'winter') keys = keys.filter((k) => k !== 'snowy');
  state.weather = keys[Math.floor(Math.random() * keys.length)];
  if (state.weather === 'rainy') {
    for (const bed of state.beds) if (bed.crop) bed.watered = true;
    say(state, 'Rain overnight! Every bed is watered.');
  }
  if (state.day > FESTIVAL_DAY && !state.festival) {
    state.over = true;
    say(state, `Winter ended at ${state.coins} coins — the festival goal was 500. Plant on!`);
  }
  checkFestival(state);
  checkQuests(state);
}

export function checkQuests(state) {
  for (const q of QUESTS) {
    if (!state.questsDone[q.id] && q.check(state)) {
      state.questsDone[q.id] = true;
      state.coins += q.reward;
      say(state, `Quest complete: ${q.text} (+${q.reward} coins!)`);
    }
  }
  checkFestival(state);
}

export function applyBedAction(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return;
  if (bed.weed) return clearWeed(state, bedIndex);
  if (bed.pest) return shooPest(state, bedIndex);
  if (!bed.crop) return plantSeed(state, bedIndex);
  if (stageOf(bed) >= 5) return harvestBed(state, bedIndex);
  if (!bed.watered) return waterBed(state, bedIndex);
  say(state, `${CROPS[bed.crop].name} is growing nicely — come back tomorrow.`);
}

export function totalHarvest(state) {
  return CROP_ORDER.reduce((n, id) => n + (state.harvest[id] ?? 0), 0);
}

export function totalSeeds(state) {
  return CROP_ORDER.reduce((n, id) => n + (state.seeds[id] ?? 0), 0);
}
