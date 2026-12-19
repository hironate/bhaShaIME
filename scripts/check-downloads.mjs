import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const origin = process.argv[2] || 'http://localhost:3000';
const page = await (await fetch(origin)).text();
const manifest = readFileSync('website/public/downloads/SHA256SUMS','utf8');
assert.equal(await (await fetch(origin+'/downloads/SHA256SUMS')).text(),manifest);
const rows = manifest.trim().split('\n');
assert.equal(rows.length,3);
for (const row of rows) {
  const [hash,file] = row.split(/\s+/);
  const path='/downloads/'+file;
  assert.ok(page.includes('href="'+path+'"'),file+' missing on home page');
  const response = await fetch(origin+path);
  assert.equal(response.status,200);
  assert.equal(createHash('sha256').update(new Uint8Array(await response.arrayBuffer())).digest('hex'),hash);
  console.log(file,'verified');
}
