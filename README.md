# Goldleaf Hollow — 4 seasons, 8 crops, bees & chickens, market days: plant, water, harvest, earn 500 coins before winter ends

[![Competition](https://make.fun/badge/competition/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A tiny garden game with a big year in it. You are the gardener of Goldleaf Hollow — a fenced plot with a farmhouse, a pond, a scarecrow, a chicken coop, a beehive and a market stall. Plant eight crops on eighteen beds across four seasons of seven days each, water them, chase weeds and aphids, and sell the harvest at the stall.

## How it plays

- **8 crops, 18 beds** — sunpetals, tomatoes, carrots, pumpkins, moonberries, golden corn, frost lettuce and star strawberries, each with its own price, growth time and favourite season (+25% growth).
- **4 seasons × 7 days** — spring, summer, autumn, winter, each with its own sky, grass and weather. Winter brings snow; frost lettuce loves it.
- **Market Day every 7th day** — the stall pays 1.5×. Every morning the hens lay eggs and the bees make honey.
- **8 quests** — from your first sprout to the Harvest Festival goal: **500 coins by the end of Winter (day 28)**.
- **Living garden** — butterflies, bees, a frog on the pond, a cat asleep on the porch, rain, snow, autumn leaves, fireflies at dusk, and a scarecrow with a crow that flaps off now and then.
- **Controls** — click a bed to plant / water / harvest; arrow keys walk, Space acts on the nearest bed; Q/W/E switch tools; 1–8 pick seeds; N ends the day; S sells the basket; M toggles music.

## Tech

Pure JavaScript + Canvas 2D. Every picture in the game is drawn in code — gradients, layered shapes and speckles, never a flat coloured rectangle standing alone. All sound is synthesized with WebAudio: no audio files. Source is split into files with one clear job each: `config.js` (numbers), `world.js` (state and rules), `render.js` (scene and crops), `hud.js` (top bar, quests, toolbar, basket), `gardener.js` (the character), `input.js` (clicks and keys), `audio.js` (synth music and effects), `main.js` (loop and actions), `shots.js` (screenshot presets).

## Play locally

```bash
node serve.ts
# open http://localhost:8000/
```

Screenshots: `?shot=cover` (day 14 summer Market Day), `?shot=plant` (day 2 spring), `?shot=market` (day 21 autumn Market Day), `?shot=dusk` (day 26 winter).

## License

MIT
