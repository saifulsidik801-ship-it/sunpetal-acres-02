// Goldleaf Hollow — main loop: draw the world, the beds, the gardener and
// the HUD every frame; route every player action (clicks and keys) into
// the world state; end the day and pay the market on time.

import { newGame, applyBedAction, endDay, sellHarvest, buySeed, weatherOf } from './world.js';
import {
  drawSky, drawGrass, drawFence, drawFarmhouse, drawTrees, drawPond,
  drawScarecrow, drawMarketStall, drawCoop, drawBeehive, drawCompost,
  drawBed, drawButterflies, drawRain, drawSnow, drawLeaves, drawFireflies,
} from './render.js';
import { drawTopBar, drawGoalBar, drawQuestBoard, drawToolbar, drawToast, drawFestival } from './hud.js';
import { drawGardener, gardenerFor, drawTargetRing } from './gardener.js';
import { setupInput } from './input.js';
import { sfx, startMusic, toggleMusic } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export let state = newGame();
let musicStarted = false;

function act(a) {
  if (!musicStarted) { startMusic(); musicStarted = true; }
  if (a.type === 'tool') {
    state.selectedTool = a.id;
    sfx.click();
    return;
  }
  if (a.type === 'seed') {
    state.selectedSeed = a.id;
    state.selectedTool = 'plant';
    sfx.click();
    return;
  }
  if (a.type === 'buy') {
    const ok = buySeed(state, a.id);
    if (ok) { sfx.coin(); toast(`Bought 1 ${a.id} seed`); }
    else { sfx.error(); toast('Not enough coins'); }
    return;
  }
  if (a.type === 'bed') {
    const msg = applyBedAction(state, a.index);
    if (msg) toast(msg);
    if (state.lastSfx === 'plant') sfx.plant();
    else if (state.lastSfx === 'water') sfx.water();
    else if (state.lastSfx === 'harvest') sfx.harvest();
    else if (state.lastSfx === 'error') sfx.error();
    return;
  }
  if (a.type === 'endDay') {
    endDay(state);
    sfx.dayEnd();
    toast(`Day ${state.day} begins — ${weatherLabel(state.weather)}`);
    return;
  }
  if (a.type === 'sell') {
    const paid = sellHarvest(state);
    if (paid > 0) { sfx.coin(); toast(`Sold the basket for ${paid} coins!`); }
    else { sfx.error(); toast('Basket is empty'); }
    return;
  }
  if (a.type === 'music') {
    const on = toggleMusic();
    toast(on ? 'Music on' : 'Music off');
    return;
  }
  if (a.type === 'pet') {
    sfx.chicken();
    toast('The hens cluck happily!');
    return;
  }
  if (a.type === 'move') {
    const g = state.gardener;
    g.x = Math.max(40, Math.min(1240, g.x + a.dx * 26));
    g.y = Math.max(300, Math.min(640, g.y + a.dy * 20));
    if (a.dx !== 0) g.dir = a.dx;
    g.moving = true;
    setTimeout(() => { g.moving = false; }, 120);
  }
}

function weatherLabel(w) {
  return w === 'sunny' ? 'sunny day' : w === 'rainy' ? 'rainy day' : w === 'snowy' ? 'snowy day' : 'cloudy day';
}

function toast(text) {
  state.toast = text;
  state.toastUntil = state.time + 2.4;
}

function render(t) {
  ctx.clearRect(0, 0, 1280, 800);
  drawSky(ctx, state, t);
  drawGrass(ctx, state);
  drawFence(ctx);
  drawFarmhouse(ctx, state, t);
  drawTrees(ctx, t);
  drawPond(ctx, state, t);
  drawScarecrow(ctx, t);
  drawMarketStall(ctx, state, t);
  drawCoop(ctx, state, t);
  drawBeehive(ctx, state, t);
  drawCompost(ctx, state, t);
  for (let i = 0; i < state.beds.length; i++) drawBed(ctx, state, i, t);
  drawButterflies(ctx, t);
  drawLeaves(ctx, state, t);
  drawFireflies(ctx, state, t);
  drawGardener(ctx, gardenerFor(state));
  drawTargetRing(ctx, state);
  drawRain(ctx, state, t);
  drawSnow(ctx, state, t);
  // Dusk tint: warm amber over the scene on market days' evenings.
  if (state.day % 7 === 0) {
    ctx.fillStyle = 'rgba(255, 170, 80, 0.08)';
    ctx.fillRect(0, 80, 1280, 568);
  }
  drawFestival(ctx, state, t);
  drawTopBar(ctx, state);
  drawGoalBar(ctx, state);
  drawQuestBoard(ctx, state);
  drawToolbar(ctx, state);
  drawToast(ctx, state);
  if (state.over) drawGameOver(ctx);
}

function drawGameOver(ctx) {
  ctx.fillStyle = 'rgba(30,20,10,0.72)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = '#ffe066';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.festival ? '★ HARVEST FESTIVAL! ★' : 'Winter has come', 640, 330);
  ctx.fillStyle = '#fff';
  ctx.font = '22px Georgia, serif';
  ctx.fillText(`You ended the year with ${state.coins} coins and ${state.totalHarvested} crops harvested.`, 640, 380);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(state.festival ? 'The hollow feasts in your honour!' : 'The festival needed 500 coins — try again next spring!', 640, 416);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Refresh the page to play again.', 640, 470);
}

// Shot presets are set by shots.js before the first frame; render once
// immediately so screenshots never catch a blank canvas.
export function renderOnce(t = 0) {
  state.time = t;
  render(t);
}

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  render(state.time);
  requestAnimationFrame(loop);
}

setupInput(state, canvas, act);
renderOnce(0);
requestAnimationFrame(loop);

// Expose the state for the shot presets and for debugging in the console.
window.__state = state;
window.__renderOnce = renderOnce;
