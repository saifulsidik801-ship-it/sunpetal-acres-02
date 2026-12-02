// Goldleaf Hollow — build dossier for the make.fun gardening competition.
// Writes dossier.json: the title, a short description of what the game is
// and how it plays, and the list of source files the judge reads.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || 'out';
mkdirSync(outDir, { recursive: true });

const README = readFileSync(join(__dirname, 'README.md'), 'utf8');

const dossier = {
  title: 'Goldleaf Hollow — 4 seasons, 8 crops, bees & chickens, market days: plant, water, harvest, earn 500 coins before winter ends',
  description:
    'A tiny garden game with a big year in it. You are the gardener of Goldleaf Hollow, a fenced plot with a farmhouse, a pond, a scarecrow, a chicken coop, a beehive and a market stall. Plant eight crops on eighteen beds across four seasons of seven days each — sunpetals, tomatoes, carrots, pumpkins, moonberries, golden corn, frost lettuce and star strawberries — water them, chase weeds and aphids, and sell the harvest at the stall. Every seventh day is Market Day and the stall pays 1.5x. Every morning the hens lay eggs and the bees make honey. Every crop has a favourite season that grows 25% faster, so the real choice is what to plant now versus what the season rewards. Eight quests track your progress, and the Harvest Festival goal is 500 coins by the end of Winter on day 28. The game is drawn entirely in code: sky, hills, farmhouse, pond, coop, hive, compost, crops at five growth stages, rain, snow, autumn leaves, fireflies, butterflies, bees and a cat asleep on the porch. All sound is synthesized with WebAudio — no audio files. Click a bed to act, or walk with the arrow keys and press Space. Q/W/E switch tools, 1-8 pick seeds, N ends the day, S sells the basket.',
  readme: README,
  files: [
    'game/index.html',
    'game/src/main.js',
    'game/src/config.js',
    'game/src/world.js',
    'game/src/render.js',
    'game/src/hud.js',
    'game/src/gardener.js',
    'game/src/input.js',
    'game/src/audio.js',
    'game/src/shots.js',
  ],
};

const dossierPath = join(outDir, 'dossier.json');
writeFileSync(dossierPath, JSON.stringify(dossier, null, 2));
console.log('wrote', dossierPath, JSON.stringify(dossier).length, 'bytes');
