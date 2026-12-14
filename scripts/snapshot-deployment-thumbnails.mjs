/** Run after rebuilding public/assets from MakeHuman to refresh the deployment's CC0 previews. */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pin = JSON.parse(readFileSync(join(root, 'packages/cli/src/data-version.json'), 'utf8'));
const catalog = JSON.parse(readFileSync(join(root, 'public/assets/catalog.json'), 'utf8'));
const items = Object.values(catalog).flatMap((value) => Array.isArray(value) ? value : []);
items.push(catalog.tongue);
const paths = [...new Set(items.flatMap((item) => item.thumb ? [item.thumb] : []))].sort();
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const entries = {}, files = {};
for (const path of paths) {
  const bytes = readFileSync(join(root, 'public/assets', path));
  files[path] = digest(bytes);
  entries[path] = [bytes, { mtime: new Date('2026-01-01T00:00:00Z'), level: 6 }];
}
const bytes = zipSync(entries);
const manifest = {
  source: 'CC0 MakeHuman system assets and community packs; URLs and authors in scripts/setup-assets.ts, scripts/extra-assets.ts and scripts/ASSETS_LICENSE.txt',
  generatedBy: 'scripts/build-assets.ts and scripts/sportsuit-racer-variant.ts; packaged by scripts/snapshot-deployment-thumbnails.mjs',
  license: 'CC0-1.0; see scripts/ASSETS_LICENSE.txt',
  characterDataSha256: pin.sha256,
  sha256: digest(bytes),
  files,
};
mkdirSync(join(root, 'deployment'), { recursive: true });
writeFileSync(join(root, 'deployment/character-thumbnails.zip'), bytes);
writeFileSync(join(root, 'deployment/character-thumbnails.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Snapshotted ${paths.length} CC0 thumbnails (${bytes.length} bytes)`);
