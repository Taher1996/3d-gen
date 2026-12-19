/** Offline, unapproved handoff receipt for generic GLB exports. No photos, params, names or paths are serialized. */
import { createHash } from 'node:crypto';
import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function quarantineReceipt(bytes, { generic, revision }) {
  if (generic !== true) throw Error('Confirm the export is a generic, non-personal character');
  if (typeof revision !== 'string' || !/^[a-f0-9]{40}$/.test(revision)) throw Error('Supply the exact source commit SHA');
  if (!Buffer.isBuffer(bytes) || bytes.length < 20 || bytes.length > 64 * 1024 * 1024 ||
      bytes.readUInt32LE(0) !== 0x46546c67 || bytes.readUInt32LE(4) !== 2 ||
      bytes.readUInt32LE(8) !== bytes.length) throw Error('Expected bounded GLB 2 file');
  return {
    version: 1, producer: 'Taher1996/3d-gen', declaredSourceRevision: revision,
    artifact: { kind: 'glb', sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length },
    declaredGenericNonPersonal: true,
    status: 'quarantine',
    reviewRequired: ['mesh', 'skin', 'hair', 'clothing', 'texture', 'rig', 'animation', 'third-party rights', 'training permissions'],
    note: 'Unverified declaration and checksum only. Not a license clearance, identity check, or proof of game readiness.'
  };
}

export function writeReceipt({ input, output, revision, generic }) {
  if (extname(input).toLowerCase() !== '.glb' || !statSync(input).isFile() ||
      statSync(input).size > 64 * 1024 * 1024) throw Error('Expected local GLB under 64 MiB');
  const receipt = quarantineReceipt(readFileSync(input), { generic, revision });
  writeFileSync(output, JSON.stringify(receipt, null, 2) + '\n', { flag: 'wx' });
  return receipt;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [input, output, revision, generic] = process.argv.slice(2);
    if (!input || !output || generic !== '--confirm-generic' || process.argv.length !== 6)
      throw Error('Usage: node scripts/pixelforge-export-receipt.mjs INPUT.glb RECEIPT.json EXACT_COMMIT_SHA --confirm-generic');
    console.log(JSON.stringify(writeReceipt({ input, output, revision, generic: true }), null, 2));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
