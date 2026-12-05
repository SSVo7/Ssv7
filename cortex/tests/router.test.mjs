import test from 'node:test';
import assert from 'node:assert/strict';
import { route, validate, evaluateArithmetic, localRules, classify, estimateCost, cacheKey, STATUS } from '../pwa/router.js';

const cacheOf = (obj) => ({ get: (k) => obj[k] });

test('blocks empty and too-long input', () => {
  assert.equal(validate('   ').reason, 'empty');
  assert.equal(validate('a'.repeat(2001)).reason, 'too_long');
});

test('blocks personal data, including Arabic digits and spaced phone numbers', () => {
  assert.deepEqual(validate('هويتي ١٠٢٣٤٥٦٧٨٩').kinds, ['national_id']);
  assert.ok(validate('جوالي 055 123 4567').kinds.includes('phone'));
  assert.ok(validate('راسلني a.b@example.com').kinds.includes('email'));
  assert.ok(validate('MRN 4455 للمريض').kinds.includes('medical_record'));
  assert.equal(route('رقم الملف الطبي 12').status, STATUS.BLOCKED);
});

test('safe arithmetic with Arabic digits and symbols, no eval', () => {
  assert.equal(evaluateArithmetic('٢+٣×٤'), 14);
  assert.equal(evaluateArithmetic('(10-4)÷3'), 2);
  assert.equal(evaluateArithmetic('50%*200'), 100);
  assert.equal(evaluateArithmetic('1/0'), null);
  assert.equal(evaluateArithmetic('alert(1)'), null);
  assert.equal(evaluateArithmetic('42'), null); // a bare number is not a calculation
});

test('local rules: VAT 15%, percent, date, search', () => {
  const vat = localRules('ضريبة 1000');
  assert.equal(vat.tax, 150);
  assert.equal(vat.total, 1150);
  assert.equal(localRules('15% من 200').value, 30);
  const d = localRules('التاريخ', { now: new Date('2026-12-02T09:00:00Z') });
  assert.equal(d.kind, 'date');
  assert.match(d.text, /2026|٢٠٢٦/);
  const s = localRules('بحث: IPC', { data: { projects: [{ name: 'مبادرة IPC' }], tasks: [{ title: 'مراجعة IPC' }] } });
  assert.equal(s.hits.length, 2);
});

test('route: calculations are LOCAL, mutations need approval', () => {
  assert.equal(route('احسب ٢+٢').status, STATUS.LOCAL);
  const r = route('مهمة: جرد الأجهزة');
  assert.equal(r.status, STATUS.NEEDS_APPROVAL);
  assert.equal(r.via, STATUS.LOCAL);
  assert.equal(r.action.title, 'جرد الأجهزة');
});

test('route: cache hit beats AI', () => {
  const key = cacheKey('ما هو IPC؟');
  const r = route('ما   هو IPC؟', { cache: cacheOf({ [key]: 'مكافحة العدوى' }) });
  assert.equal(r.status, STATUS.CACHED);
  assert.equal(r.result.text, 'مكافحة العدوى');
});

test('route: AI tiers and estimate', () => {
  const low = route('ما معنى تعقيم؟');
  assert.equal(low.status, STATUS.NEEDS_APPROVAL);
  assert.equal(low.tier, 'low');
  assert.equal(low.model, 'claude-haiku-5-5');
  const high = route('حلل خطة توريد الأجهزة الطبية');
  assert.equal(high.tier, 'high');
  assert.equal(classify('x'.repeat(300)).tier, 'high');
  const e = estimateCost('ما معنى تعقيم؟', 'low');
  assert.ok(e.usd > 0 && e.usd < 0.001);
});
