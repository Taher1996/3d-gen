/** Restore Ara's pinned, prebuilt CC0 character data before the normal site build. */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync } from 'fflate';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pin = JSON.parse(readFileSync(join(root, 'packages/cli/src/data-version.json'), 'utf8'));
const thumbnails = JSON.parse(readFileSync(join(root, 'deployment/character-thumbnails.json'), 'utf8'));
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const cache = join(root, 'node_modules/.cache/myreal3dclone-assets', pin.asset);
const destination = join(root, 'public/assets');
const staging = join(root, 'public/.character-assets-staging');

function verified(bytes) {
  return bytes.length === pin.size && digest(bytes) === pin.sha256;
}

async function download() {
  if (existsSync(cache)) {
    const bytes = readFileSync(cache);
    if (verified(bytes)) {
      console.log(`[character-assets] Using verified cached ${pin.asset}`);
      return bytes;
    }
    rmSync(cache);
  }
  const url = `https://github.com/${pin.repo}/releases/download/${pin.release}/${pin.asset}`;
  let failure;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      console.log(`[character-assets] Downloading ${(pin.size / 1e6).toFixed(1)} MB (attempt ${attempt}/3)`);
      const response = await fetch(url, { signal: AbortSignal.timeout(180_000) });
      if (!response.ok || !response.body) throw Error(`Asset server returned HTTP ${response.status}`);
      const chunks = [];
      let size = 0;
      for await (const chunk of response.body) {
        size += chunk.length;
        if (size > pin.size) throw Error('Character archive is larger than its pinned size');
        chunks.push(chunk);
      }
      const bytes = Buffer.concat(chunks);
      if (!verified(bytes)) throw Error('Character archive failed its size/SHA-256 check');
      mkdirSync(dirname(cache), { recursive: true });
      writeFileSync(`${cache}.part`, bytes);
      renameSync(`${cache}.part`, cache);
      return bytes;
    } catch (error) {
      failure = error;
      if (attempt < 3) await new Promise((done) => setTimeout(done, attempt * 1000));
    }
  }
  throw failure;
}

function unpack(bytes, allowed) {
  const entries = unzipSync(bytes);
  for (const [path, content] of Object.entries(entries)) {
    if (path.endsWith('/')) continue;
    const output = resolve(staging, path);
    if (!output.startsWith(staging + sep) || path.includes('\\')) throw Error(`Unsafe archive path: ${path}`);
    if (allowed && (!allowed[path] || digest(content) !== allowed[path])) throw Error(`Unverified thumbnail: ${path}`);
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, content);
  }
}

function validate() {
  const catalog = JSON.parse(readFileSync(join(staging, 'catalog.json'), 'utf8'));
  const required = new Set(['base.pack', 'targets.pack', 'LICENSE.txt', catalog.eyeMesh]);
  const items = Object.values(catalog).flatMap((value) => Array.isArray(value) ? value : []);
  items.push(catalog.tongue);
  for (const item of items) {
    for (const key of ['file', 'thumb']) if (item[key]) required.add(item[key]);
    for (const key of ['diffuse', 'normal', 'dye', 'solid']) {
      if (item.material?.[key]) required.add(`textures/${item.material[key]}`);
    }
  }
  for (const path of required) {
    const file = resolve(staging, path);
    if (!file.startsWith(staging + sep) || !existsSync(file)) throw Error(`Character asset is missing: ${path}`);
  }
  console.log(`[character-assets] Verified ${required.size} required files, ${catalog.skins.length} skins, ${catalog.hair.length} hairstyles and ${catalog.outfits.length} outfits`);
}

if (thumbnails.characterDataSha256 !== pin.sha256) throw Error('Update the thumbnail snapshot when changing the character data pin');
const bytes = await download();
const previewBytes = readFileSync(join(root, 'deployment/character-thumbnails.zip'));
if (digest(previewBytes) !== thumbnails.sha256) throw Error('Thumbnail snapshot failed its SHA-256 check');
rmSync(staging, { recursive: true, force: true });
mkdirSync(staging, { recursive: true });
try {
  unpack(bytes);
  unpack(previewBytes, thumbnails.files);
  validate();
  rmSync(destination, { recursive: true, force: true });
  renameSync(staging, destination);
} finally {
  rmSync(staging, { recursive: true, force: true });
}
