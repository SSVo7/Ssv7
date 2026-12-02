// SS.707 CORTEX router: validate -> local rules -> cache -> low-cost AI -> high-capability AI.
// Pure module: no DOM, no network. Used by the PWA, the Worker and the tests.

export const STATUS = Object.freeze({
  LOCAL: 'LOCAL',
  CACHED: 'CACHED',
  AI_LOW: 'AI LOW',
  AI_HIGH: 'AI HIGH',
  NEEDS_APPROVAL: 'NEEDS APPROVAL',
  DONE: 'DONE',
  BLOCKED: 'BLOCKED',
});

export const MAX_INPUT = 2000;
export const SAUDI_VAT = 0.15;
export const SAR_PER_USD = 3.75;

// Per-million-token prices used for estimates only (Anthropic first-party, cached 2026-11-03).
export const PRICES = Object.freeze({
  low: { model: 'claude-haiku-5-5', inUsd: 0.1, outUsd: 0.5 },
  high: { model: 'claude-sonnet-5-5', inUsd: 2.0, outUsd: 10.0 },
});

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

// Eastern Arabic and Persian digits -> ASCII, Arabic comma/decimal -> ASCII.
export function normalizeDigits(s) {
  let out = '';
  for (const ch of s) {
    const a = AR_DIGITS.indexOf(ch);
    const f = FA_DIGITS.indexOf(ch);
    if (a >= 0) out += String(a);
    else if (f >= 0) out += String(f);
    else if (ch === '٫') out += '.';
    else if (ch === '٬' || ch === '،') out += ',';
    else out += ch;
  }
  return out;
}

export function cacheKey(text) {
  return normalizeDigits(text).toLowerCase().replace(/\s+/g, ' ').trim();
}

// Personal or medical data never enters the MVP (PDPL: health data is sensitive).
const PII_RULES = [
  { kind: 'national_id', re: /(?<!\d)[12]\d{9}(?!\d)/ },
  { kind: 'phone', re: /(?<!\d)(?:\+?966|00966|0)?5\d{8}(?!\d)/ },
  { kind: 'email', re: /[^\s@]+@[^\s@]+\.[a-z]{2,}/i },
  { kind: 'iban', re: /\bSA\d{2}[0-9A-Z]{20}\b/i },
  { kind: 'medical_record', re: /\bMRN\b|رقم الملف الطبي|الملف الطبي رقم|سجل المريض/i },
];

export function validate(raw) {
  if (typeof raw !== 'string') return { ok: false, reason: 'empty', kinds: [] };
  const text = raw.trim();
  if (!text) return { ok: false, reason: 'empty', kinds: [] };
  if (text.length > MAX_INPUT) return { ok: false, reason: 'too_long', kinds: [] };
  const plain = normalizeDigits(text);
  // Also check a copy with separators between digits removed: "055 123 4567", "055-123-4567".
  const joined = plain.replace(/(\d)[\s-]+(?=\d)/g, '$1');
  const kinds = PII_RULES.filter((r) => r.re.test(plain) || r.re.test(joined)).map((r) => r.kind);
  if (kinds.length) return { ok: false, reason: 'personal_data', kinds };
  return { ok: true, text };
}

// ---------- safe arithmetic (no eval) ----------
function tokenize(expr) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const c = expr[i];
    if (c === ' ') { i++; continue; }
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < expr.length && /[0-9.]/.test(expr[j])) j++;
      const n = Number(expr.slice(i, j));
      if (!Number.isFinite(n)) throw new Error('bad number');
      tokens.push(n);
      i = j;
      continue;
    }
    if ('+-*/()%'.includes(c)) { tokens.push(c); i++; continue; }
    throw new Error('bad char');
  }
  return tokens;
}

function parseExpr(tokens) {
  let pos = 0;
  const peek = () => tokens[pos];
  const next = () => tokens[pos++];
  function primary() {
    const t = next();
    if (typeof t === 'number') return t;
    if (t === '-') return -primary();
    if (t === '+') return primary();
    if (t === '(') {
      const v = sum();
      if (next() !== ')') throw new Error('paren');
      return v;
    }
    throw new Error('unexpected');
  }
  function postfix() {
    let v = primary();
    while (peek() === '%') { next(); v = v / 100; }
    return v;
  }
  function product() {
    let v = postfix();
    while (peek() === '*' || peek() === '/') {
      const op = next();
      const r = postfix();
      if (op === '/' && r === 0) throw new Error('div0');
      v = op === '*' ? v * r : v / r;
    }
    return v;
  }
  function sum() {
    let v = product();
    while (peek() === '+' || peek() === '-') {
      const op = next();
      const r = product();
      v = op === '+' ? v + r : v - r;
    }
    return v;
  }
  const v = sum();
  if (pos !== tokens.length) throw new Error('trailing');
  return v;
}

export function evaluateArithmetic(expr) {
  const clean = normalizeDigits(expr).replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '');
  if (!/^[\d\s.+\-*/()%]+$/.test(clean) || !/\d/.test(clean) || !/[+\-*/%]/.test(clean)) return null;
  try {
    const v = parseExpr(tokenize(clean));
    return Number.isFinite(v) ? Math.round(v * 1e10) / 1e10 : null;
  } catch {
    return null;
  }
}

function fmt(n, lang) {
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-SA' : 'en-US', { maximumFractionDigits: 2 }).format(n);
}

// ---------- local rules ----------
export function localRules(text, { now = new Date(), lang = 'ar', data = { projects: [], tasks: [] } } = {}) {
  const t = normalizeDigits(text).trim();

  const task = t.match(/^(?:مهمة|task)\s*[:：]\s*(.+)$/i);
  if (task) return { kind: 'create_task', title: task[1].trim(), mutates: true };

  const proj = t.match(/^(?:مشروع|project)\s*[:：]\s*(.+)$/i);
  if (proj) return { kind: 'create_project', name: proj[1].trim(), mutates: true };

  const search = t.match(/^(?:بحث|search)\s*[:：]\s*(.+)$/i);
  if (search) {
    const q = search[1].trim().toLowerCase();
    const hits = [
      ...data.projects.filter((p) => p.name.toLowerCase().includes(q)).map((p) => ({ type: 'project', label: p.name })),
      ...data.tasks.filter((x) => x.title.toLowerCase().includes(q)).map((x) => ({ type: 'task', label: x.title })),
    ];
    return { kind: 'search', query: q, hits, mutates: false };
  }

  const vat = t.match(/^(?:ضريبة|vat)\s*[:：]?\s*([\d.,]+)$/i);
  if (vat) {
    const base = Number(vat[1].replace(/,/g, ''));
    if (Number.isFinite(base)) {
      const tax = Math.round(base * SAUDI_VAT * 100) / 100;
      return { kind: 'vat', base, tax, total: Math.round((base + tax) * 100) / 100, text: `${fmt(tax, lang)} + ${fmt(base, lang)} = ${fmt(base + tax, lang)}`, mutates: false };
    }
  }

  const pct = t.match(/^([\d.]+)\s*%\s*(?:من|of)\s*([\d.,]+)$/i);
  if (pct) {
    const v = (Number(pct[1]) / 100) * Number(pct[2].replace(/,/g, ''));
    if (Number.isFinite(v)) return { kind: 'percent', value: v, text: fmt(v, lang), mutates: false };
  }

  if (/^(?:التاريخ|تاريخ اليوم|اليوم كم|today|date)$/i.test(t)) {
    const greg = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory' : 'en-GB', { dateStyle: 'full' }).format(now);
    let hijri = '';
    try {
      hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { dateStyle: 'long' }).format(now);
    } catch {
      hijri = '';
    }
    return { kind: 'date', text: hijri ? `${greg} — ${hijri}` : greg, mutates: false };
  }

  const calc = t.replace(/^(?:احسب|calc|calculate)\s*/i, '').replace(/[=؟?]\s*$/, '');
  const value = evaluateArithmetic(calc);
  if (value !== null) return { kind: 'arithmetic', value, text: fmt(value, lang), mutates: false };

  return null;
}

// ---------- AI tiering ----------
const HIGH_HINTS = /(حلل|تحليل|خطة|خطط|استراتيج|برمج|كود|قارن|صمم|هندس|راجع|architecture|analy[sz]e|plan|strategy|code|design|compare|review)/i;

export function classify(text) {
  const tier = text.length > 280 || HIGH_HINTS.test(text) ? 'high' : 'low';
  return { tier, status: tier === 'high' ? STATUS.AI_HIGH : STATUS.AI_LOW, model: PRICES[tier].model };
}

export function estimateCost(text, tier) {
  const inputTokens = Math.ceil(text.length / 3) + 300; // system prompt + Arabic-heavy text
  const outputTokens = tier === 'high' ? 1500 : 500;
  const p = PRICES[tier];
  const usd = (inputTokens * p.inUsd + outputTokens * p.outUsd) / 1e6;
  return { inputTokens, outputTokens, usd, sar: usd * SAR_PER_USD };
}

// ---------- the full decision ----------
// cache: an object with get(key) -> string|undefined.
export function route(raw, { cache, now, lang = 'ar', data } = {}) {
  const v = validate(raw);
  if (!v.ok) return { status: STATUS.BLOCKED, reason: v.reason, kinds: v.kinds };

  const local = localRules(v.text, { now, lang, data });
  if (local) {
    return local.mutates
      ? { status: STATUS.NEEDS_APPROVAL, via: STATUS.LOCAL, action: local, text: v.text }
      : { status: STATUS.LOCAL, result: local, text: v.text };
  }

  const key = cacheKey(v.text);
  const hit = cache && cache.get(key);
  if (hit) return { status: STATUS.CACHED, result: { kind: 'ai', text: hit }, text: v.text, key };

  const c = classify(v.text);
  return {
    status: STATUS.NEEDS_APPROVAL,
    via: c.status,
    tier: c.tier,
    model: c.model,
    estimate: estimateCost(v.text, c.tier),
    text: v.text,
    key,
  };
}
