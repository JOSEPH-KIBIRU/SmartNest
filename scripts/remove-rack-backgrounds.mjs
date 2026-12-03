import { removeBackground } from '@imgly/background-removal-node';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// One-off helper: turns RGBA product photos into transparent garment PNGs.
// Run from the repo root:
//   node scripts/remove-rack-backgrounds.mjs <input-dir> <output-dir>
//
// The runtime script does not use this helper. It needs:
//   npm install --no-save @imgly/background-removal-node

const [inputDir, outputDir] = process.argv.slice(2);

if (!inputDir || !outputDir) {
  console.error('Usage: node scripts/remove-rack-backgrounds.mjs <input-dir> <output-dir>');
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });

const files = readdirSync(inputDir)
  .filter((file) => file.toLowerCase().endsWith('.png'))
  .sort();

for (const file of files) {
  const source = readFileSync(join(inputDir, file));
  const blob = new Blob([source], { type: 'image/png' });
  const cutout = await removeBackground(blob, {
    output: { format: 'image/png' },
  });
  const buffer = Buffer.from(await cutout.arrayBuffer());
  writeFileSync(join(outputDir, file), buffer);
  console.log(`cut ${file}`);
}

console.log(`Prepared ${files.length} transparent cut-outs.`);
