// SS.707 CORTEX API: the only place that holds the Claude API key.
// POST /api/route { text } -> { status, tier, model, text } | { status: "BLOCKED", reason }
import { validate, classify, localRules, STATUS } from '../../pwa/router.js';
import { callClaude } from './providers.js';

const MAX_BODY = 8 * 1024;
const buckets = new Map(); // best-effort per-isolate limiter; use a Durable Object or KV for a strict limit

function allowRequest(key, perMinute, now) {
  const windowStart = now - 60_000;
  const hits = (buckets.get(key) || []).filter((t) => t > windowStart);
  if (hits.length >= perMinute) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  return true;
}

function json(body, status, headers) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...headers } });
}

function corsHeaders(origin, env) {
  const allowed = String(env.ALLOWED_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!origin || !allowed.includes(origin)) return null;
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '600',
    vary: 'Origin',
  };
}

// Audit line: what happened, never the prompt or the answer.
function audit(entry) {
  console.log(JSON.stringify({ at: new Date().toISOString(), ...entry }));
}

export async function handle(request, env, deps = {}) {
  const now = deps.now ? deps.now() : Date.now();
  const origin = request.headers.get('Origin') || '';
  const cors = corsHeaders(origin, env);
  const url = new URL(request.url);

  if (request.method === 'OPTIONS') return new Response(null, { status: cors ? 204 : 403, headers: cors || {} });
  if (url.pathname !== '/api/route' || request.method !== 'POST') return json({ error: 'not_found' }, 404, cors || {});
  if (!cors) return json({ error: 'origin_not_allowed' }, 403, {});

  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  if (!allowRequest(ip, Number(env.RATE_LIMIT_PER_MIN || 20), now)) {
    audit({ event: 'rate_limited' });
    return json({ error: 'rate_limited' }, 429, cors);
  }

  const len = Number(request.headers.get('content-length') || 0);
  if (len > MAX_BODY) return json({ error: 'too_large' }, 413, cors);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'bad_json' }, 400, cors);
  }

  // The server re-checks everything; the client's checks are a convenience, not a control.
  const v = validate(body && body.text);
  if (!v.ok) {
    audit({ event: 'blocked', reason: v.reason, kinds: v.kinds });
    return json({ status: STATUS.BLOCKED, reason: v.reason, kinds: v.kinds }, 422, cors);
  }
  if (localRules(v.text)) {
    // Deterministic work never needs a model call.
    return json({ status: STATUS.BLOCKED, reason: 'handled_locally' }, 400, cors);
  }

  if (!env.ANTHROPIC_API_KEY) return json({ error: 'not_configured' }, 503, cors);

  const { tier } = classify(v.text); // the server decides the tier
  const call = deps.callClaude || callClaude;
  try {
    const out = await call({ env, tier, text: v.text });
    audit({ event: 'ai', tier, model: out.model, refused: out.refused, usage: out.usage });
    if (out.refused) return json({ status: STATUS.BLOCKED, reason: 'refusal', tier, model: out.model }, 200, cors);
    return json({ status: STATUS.DONE, tier, model: out.model, text: out.text, truncated: Boolean(out.truncated) }, 200, cors);
  } catch (err) {
    audit({ event: 'upstream_error', tier, status: err && err.status ? err.status : null });
    return json({ error: 'upstream_error' }, 502, cors);
  }
}

export default {
  fetch(request, env) {
    return handle(request, env);
  },
};
