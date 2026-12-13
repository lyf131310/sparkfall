// Sparkfall — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into /output and
// writes /output/dossier.json with buildDossier from the kit's vendored
// library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's own caps, so a local run refuses exactly what the scorer
// would refuse: at most 4 screenshots of 256 KiB, at most 993 files and
// 48 MiB under game/, paths under 1000 bytes, dossier text under 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(listRefusals(out, caps, err));
  process.exitCode = 1;
}

// Every refusal buildDossier would make of `dir`, one line each.
// buildDossier stops at its first refusal; this lists them all so a local
// run shows everything to fix at once.
function listRefusals(dir: string, caps: DossierCaps, first: DossierError): string[] {
  const found: string[] = [`dossier: ${first.message}`];
  const n = (v: number): string => v.toLocaleString('en-US');

  const isDir = (p: string): boolean => {
    try { return lstatSync(p).isDirectory(); } catch { return false; }
  };
  const readDir = (p: string, shown: string) => {
    try { return readdirSync(p, { withFileTypes: true }); } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return [];
    }
  };

  const gameDir = join(dir, 'game');
  const countEntries = (p: string): number => {
    let total = 0;
    for (const e of readDir(p, p)) {
      total += 1;
      if (e.isDirectory()) total += countEntries(join(p, e.name));
    }
    return total;
  };
  const sumBytes = (p: string): number => {
    let total = 0;
    for (const e of readDir(p, p)) {
      const fp = join(p, e.name);
      if (e.isDirectory()) total += sumBytes(fp);
      else if (e.isFile()) total += lstatSync(fp).size;
    }
    return total;
  };

  if (isDir(gameDir)) {
    const files = countEntries(gameDir);
    if (caps.game_max_files !== undefined && files > caps.game_max_files) {
      found.push(`dossier cap: game/ holds ${n(files)} files and directories, over the ${n(caps.game_max_files)} allowed (game_max_files)`);
    }
    const bytes = sumBytes(gameDir);
    if (caps.game_max_bytes !== undefined && bytes > caps.game_max_bytes) {
      found.push(`dossier cap: game/ holds ${n(bytes)} bytes, over the ${n(caps.game_max_bytes)} allowed (game_max_bytes)`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  if (isDir(shotsDir)) {
    for (const e of readDir(shotsDir, 'screenshots/')) {
      if (!e.isFile()) continue;
      const size = lstatSync(join(shotsDir, e.name)).size;
      if (caps.screenshots && size > caps.screenshots.max_bytes) {
        found.push(`dossier cap: screenshots/${e.name} is ${n(size)} bytes, over the ${n(caps.screenshots.max_bytes)} allowed (screenshots.max_bytes)`);
      }
    }
  }
  return found;
}
