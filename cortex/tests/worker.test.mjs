import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../worker/src/index.js';
import { pickModel } from '../worker/src/providers.js';

const ORIGIN = 'https://cortex.test';
const env = { ALLOWED_ORIGIN: ORIGIN, ANTHROPIC_API_KEY: 'test-key', RATE_LIMIT_PER_MIN: '3' };
let ipSeq = 0;
function req(body, { origin = ORIGIN, method = 'POST', path = '/api/route', ip } = {}) {
  return new Request(`https://api.test${path}`, {
    method,
    headers: { 'content-type': 'application/json', Origin: origin, 'CF-Connecting-IP': ip || `10.0.0.${++ipSeq}` },
    body: method === 'POST' ? JSON.stringify(body) : undefined,
  });
}
const fake = (out) => ({ callClaude: async (args) => ({ model: args.tier === 'high' ? 'claude-sonnet-5-5' : 'claude-haiku-5-5', usage: { input_tokens: 10, output_tokens: 5 }, refused: false, text: 'ok', ...out, args }) });

test('rejects unknown origins and paths', async () => {
  assert.equal((await handle(req({ text: 'سؤال' }, { origin: 'https://evil.test' }), env)).status, 403);
  assert.equal((await handle(req({}, { path: '/x' }), env)).status, 404);
  assert.equal((await handle(new Request('https://api.test/api/route', { method: 'OPTIONS', headers: { Origin: ORIGIN } }), env)).status, 204);
});

test('server re-validates: personal data is blocked with 422', async () => {
  const r = await handle(req({ text: 'رقم هويتي 1023456789' }), env, fake());
  assert.equal(r.status, 422);
  assert.deepEqual((await r.json()).kinds, ['national_id']);
});

test('deterministic work never reaches the model', async () => {
  let called = false;
  const r = await handle(req({ text: 'احسب 2+2' }), env, { callClaude: async () => { called = true; } });
  assert.equal(r.status, 400);
  assert.equal(called, false);
});

test('server decides the tier and returns text', async () => {
  const low = await (await handle(req({ text: 'ما معنى تعقيم؟' }), env, fake())).json();
  assert.equal(low.status, 'DONE');
  assert.equal(low.tier, 'low');
  const high = await (await handle(req({ text: 'حلل خطة التوريد', tier: 'low' }), env, fake())).json();
  assert.equal(high.tier, 'high'); // a client asking for "low" does not override
});

test('refusal maps to BLOCKED; upstream errors to 502; missing key to 503', async () => {
  const refused = await (await handle(req({ text: 'سؤال عام' }), env, fake({ refused: true, text: '' }))).json();
  assert.equal(refused.status, 'BLOCKED');
  const err = await handle(req({ text: 'سؤال عام' }), env, { callClaude: async () => { throw Object.assign(new Error('x'), { status: 529 }); } });
  assert.equal(err.status, 502);
  assert.equal((await handle(req({ text: 'سؤال عام' }), { ...env, ANTHROPIC_API_KEY: '' }, fake())).status, 503);
});

test('rate limit per client', async () => {
  const codes = [];
  for (let i = 0; i < 4; i++) codes.push((await handle(req({ text: 'سؤال عام' }, { ip: '9.9.9.9' }), env, fake())).status);
  assert.deepEqual(codes, [200, 200, 200, 429]);
});

test('model defaults follow the plan', () => {
  assert.equal(pickModel({}, 'low'), 'claude-haiku-5-5');
  assert.equal(pickModel({}, 'high'), 'claude-sonnet-5-5');
  assert.equal(pickModel({ LOW_MODEL: 'x' }, 'low'), 'x');
});
