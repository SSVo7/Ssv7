import { seal } from './seal.js';

// Local-only state. Every read and write is guarded: storage can be blocked or full.
const KEY = 'ss707.cortex.v1';

export function seed() {
  return {
    settings: { lang: 'ar', apiBase: '' },
    currentProject: 'p1',
    projects: [
      { id: 'p1', name: 'مبادرة الأجهزة الطبية — IPC (تجريبي)' },
      { id: 'p2', name: 'مشروع تجريبي' },
    ],
    tasks: [
      { id: 't1', projectId: 'p1', title: 'مراجعة قائمة أجهزة التعقيم (بيانات اصطناعية)', done: false },
      { id: 't2', projectId: 'p1', title: 'مسودة خطة التدريب على مكافحة العدوى', done: false },
    ],
    cache: {},
    audit: [],
  };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const s = JSON.parse(raw);
    return { ...seed(), ...s, settings: { ...seed().settings, ...(s.settings || {}) } };
  } catch {
    return seed();
  }
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function reset() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  return seed();
}

export function uid(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

// Audit entries never hold the command text, only what happened. Each entry is sealed (seal.js).
export async function addAudit(state, entry) {
  const prev = state.audit.length ? state.audit[0].hash : undefined;
  const sealed = await seal({ at: new Date().toISOString(), ...entry }, prev);
  state.audit = [sealed, ...state.audit].slice(0, 200);
}
