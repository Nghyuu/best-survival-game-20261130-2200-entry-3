// Frostbite Ridge — make.fun entry program (Node 22, standard library only).
// Copies this directory's game/ and screenshots/ to $MAKEFUN_OUTPUT_DIR and
// writes /output/dossier.json with the vendored make.fun library.
// Run locally:  MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
// (MAKEFUN_OUTPUT_DIR must be set; the program never guesses a fallback.)

import { chmodSync, cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));

const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  throw new Error('main.ts: MAKEFUN_OUTPUT_DIR is not set — refusing to write anywhere else.');
}

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, buildDossier(outDir, caps));
  try { chmodSync(dossierPath, 0o644); } catch { /* the file is written; a chmod failure must not fail the run */ }
  console.log('main.ts: dossier written to ' + dossierPath);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
