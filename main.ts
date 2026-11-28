// DINNER BELL — entry program for make.fun's turkey-run-game-01 (Node 22, standard library only).
//
// The game is this directory's game/: plain static files a desktop browser opens offline from
// game/index.html (classic scripts, no library, no network request). This program hands it in: it
// copies game/ and screenshots/ from beside this file into /output and writes /output/dossier.json,
// the summary the judge reads, with the vendored make.fun library.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program runs twice and both runs must write the same bytes, so nothing here reads the clock,
// the random generator, or the order of a Map.

import { cpSync, existsSync, mkdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The copies below are cleared before they are remade, so an output directory that is this directory
// (or holds it) would delete the entry's own sources. Refuse that instead of guessing.
const hereReal = realpathSync(here);
const outReal = existsSync(out) ? realpathSync(out) : resolve(out);
if (outReal === hereReal || hereReal.startsWith(outReal + '/')) {
  throw new Error(`main.ts: refusing to write into ${outReal}, which holds the entry's own files`);
}

mkdirSync(out, { recursive: true });

// Clear last run's copies first: a file deleted from game/ must not survive in /output and reach the
// dossier, or the rebuilt dossier stops matching the tree the gate reads.
rmSync(join(out, 'game'), { recursive: true, force: true });
rmSync(join(out, 'screenshots'), { recursive: true, force: true });
rmSync(join(out, 'dossier.json'), { force: true });

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });

mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others refuse an entry the scorer
// would refuse (more than 4 screenshots or one over 256 KiB; more than 993 entries or 48 MiB under
// game/, or a path under game/ over 1000 bytes, beside /output's own 1000-entry cap).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
