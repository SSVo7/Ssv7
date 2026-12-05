import test from 'node:test';
import assert from 'node:assert/strict';
import { seal, verifyChain } from '../pwa/seal.js';

async function chain(n) {
  const log = [];
  for (let i = 0; i < n; i++) log.unshift(await seal({ at: `2026-12-02T00:00:0${i}Z`, status: 'DONE', route: 'local', kind: `k${i}` }, log[0] && log[0].hash));
  return log; // newest first
}

test('an untouched chain verifies', async () => {
  const log = await chain(4);
  const r = await verifyChain(log);
  assert.equal(r.ok, true);
  assert.equal(r.count, 4);
  assert.equal(log[3].prev, 'GENESIS');
});

test('editing an entry is detected at that entry', async () => {
  const log = await chain(4);
  log[2] = { ...log[2], status: 'BLOCKED' };
  assert.deepEqual(await verifyChain(log), { ok: false, index: 2, reason: 'content' });
});

test('deleting an entry in the middle breaks the link', async () => {
  const log = await chain(4);
  log.splice(1, 1);
  assert.deepEqual(await verifyChain(log), { ok: false, index: 0, reason: 'link' });
});

test('re-sealing one edited entry still breaks the next link', async () => {
  const log = await chain(3);
  log[2] = await seal({ ...log[2], hash: undefined, kind: 'forged' }, 'GENESIS');
  const r = await verifyChain(log);
  assert.equal(r.ok, false);
  assert.equal(r.reason, 'link');
});
