// The Saltwind Chart — hand-in program.
// Copies game/ and screenshots/ into the output directory and writes
// /output/dossier.json with buildDossier from the kit's vendor library.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'game'), { recursive: true });
mkdirSync(join(OUT, 'screenshots'), { recursive: true });
cpSync(join(REPO_ROOT, 'game'), join(OUT, 'game'), { recursive: true });
cpSync(join(REPO_ROOT, 'screenshots'), join(OUT, 'screenshots'), { recursive: true });
writeFileSync(join(OUT, 'dossier.json'), buildDossier(OUT, CAPS));
console.log('wrote ' + OUT + '/dossier.json');
