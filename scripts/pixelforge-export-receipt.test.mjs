import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { quarantineReceipt, writeReceipt } from './pixelforge-export-receipt.mjs';

const revision = 'a'.repeat(40);
function envelope() {
  const b = Buffer.alloc(24);
  b.writeUInt32LE(0x46546c67,0); b.writeUInt32LE(2,4); b.writeUInt32LE(b.length,8);
  return b; // synthetic envelope only, no real asset
}
test('receipt binds exact bytes but never grants clearance', () => {
  const b = envelope();
  const r = quarantineReceipt(b,{generic:true,revision});
  assert.equal(r.artifact.sha256,createHash('sha256').update(b).digest('hex'));
  assert.equal(r.status,'quarantine');
  assert.equal(r.declaredSourceRevision,revision);
  assert.ok(r.reviewRequired.includes('animation'));
  assert.ok(!('rights' in r));
});
test('refuses missing generic declaration, mutable source revision and malformed envelope', () => {
  assert.throws(()=>quarantineReceipt(envelope(),{generic:false,revision}),/generic/);
  assert.throws(()=>quarantineReceipt(envelope(),{generic:true,revision:'main'}),/commit/);
  assert.throws(()=>quarantineReceipt(Buffer.alloc(24),{generic:true,revision}),/GLB/);
});
test('creates exclusive receipt without identifying path or filename', () => {
  const d=mkdtempSync(join(tmpdir(),'ara-receipt-'));
  try {
    const input=join(d,'private-test-name.glb'), output=join(d,'receipt.json');
    writeFileSync(input,envelope());
    assert.throws(()=>writeReceipt({input,output,revision,generic:false}),/generic/);
    assert.equal(existsSync(output),false);
    writeReceipt({input,output,revision,generic:true});
    const receipt=readFileSync(output,'utf8');
    assert.ok(!receipt.includes('private-test-name'));
    assert.throws(()=>writeReceipt({input,output,revision,generic:true}),/EEXIST/);
    assert.equal(readFileSync(output,'utf8'),receipt);
  } finally { rmSync(d,{recursive:true,force:true}); }
});
