// make.fun hand-in: copies game/ and screenshots/ to /output and writes dossier.json.
// Run locally with: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const root = import.meta.dirname;
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const gameDir = join(root, 'game');
const shotsDir = join(root, 'screenshots');
const outGame = join(out, 'game');
const outShots = join(out, 'screenshots');

if (!existsSync(join(gameDir, 'index.html'))) {
  throw new Error('main.ts: game/index.html is missing');
}
if (!existsSync(shotsDir)) {
  throw new Error('main.ts: screenshots/ is missing');
}

mkdirSync(outGame, { recursive: true });
cpSync(gameDir, outGame, { recursive: true });

const shots = readdirSync(shotsDir).filter((name) => /\.(png|jpe?g)$/i.test(name));
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`main.ts: need 3 or 4 screenshots in screenshots/, found ${shots.length}`);
}
mkdirSync(outShots, { recursive: true });
for (const name of shots) cpSync(join(shotsDir, name), join(outShots, name));

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1024,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(`main.ts: wrote ${join(out, 'dossier.json')} (${shots.length} screenshots)`);
