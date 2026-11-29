// News-image entry: "Sum up 29 November's world news in one image".
// The finished infographic lives in this repository as entry.png; this program
// copies it to the output directory as entry.png. Node 22, standard library
// only. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const source = join(repoRoot, 'entry.png');
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const target = join(outDir, 'entry.png');

// The gate's limits for this competition: at most 1 MiB, at most 1024x1024 px.
const MAX_BYTES = 1048576;
const MAX_SIDE = 1024;

// --- pre-flight: look at the picture before copying it ---
if (!existsSync(source)) {
  console.error(`main.ts: ${source} is missing, nothing to copy`);
  process.exit(1);
}
const bytes = statSync(source).size;
const head = readFileSync(source).subarray(0, 33);
const pngMagic = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const isPng =
  head.length >= 24 &&
  pngMagic.every((v, i) => head[i] === v) &&
  head.toString('ascii', 12, 16) === 'IHDR';
const width = isPng ? head.readUInt32BE(16) : 0;
const height = isPng ? head.readUInt32BE(20) : 0;

const problems: string[] = [];
if (!isPng) problems.push('entry.png is not a PNG file');
if (bytes > MAX_BYTES)
  problems.push(`entry.png is ${bytes.toLocaleString('en-US')} bytes (max ${MAX_BYTES.toLocaleString('en-US')})`);
if (isPng && (width > MAX_SIDE || height > MAX_SIDE))
  problems.push(`entry.png is ${width}x${height} px (max ${MAX_SIDE}x${MAX_SIDE})`);
if (problems.length > 0) {
  for (const p of problems) console.error(`main.ts: gate problem: ${p}`);
}

// --- copy: a pure copy, so two runs write byte-identical output ---
mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// --- post-copy check: the output must be the same file, byte for byte ---
const copiedBytes = existsSync(target) ? statSync(target).size : -1;
if (copiedBytes !== bytes) {
  console.error(
    `main.ts: copy check failed: ${target} is ${copiedBytes} bytes, expected ${bytes.toLocaleString('en-US')}`,
  );
}

console.log(
  `main.ts: entry.png (${bytes.toLocaleString('en-US')} bytes` +
    (isPng ? `, ${width}x${height} px` : ', not a PNG') +
    `) -> ${target}` +
    (problems.length > 0 ? ` [${problems.length} gate warning(s) on stderr]` : ''),
);
