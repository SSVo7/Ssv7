import { route, STATUS } from './router.js';
import { t } from './i18n.js';
import { load, save, reset, uid, addAudit } from './store.js';
import { verifyChain } from './seal.js';

let state = load();
let pending = null; // a decision waiting for the user's approval

const $ = (id) => document.getElementById(id);
const lang = () => state.settings.lang;
const tr = (key, vars) => t(lang(), key, vars);

const ICON = {
  plus: 'M10 3v14M3 10h14',
  check: 'M4 10.5l4 4 8-9',
  search: 'M9 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM14 14l3.5 3.5',
  chart: 'M4 16V10M10 16V4M16 16V9',
  file: 'M5 3h7l3 3v11H5zM12 3v3h3',
  settings: 'M3 6h9M16 6h1M3 14h1M8 14h9M14 4v4M6 12v4',
};

const QUICK = [
  { id: 'newProject', key: 'qaNewProject', icon: 'plus', prefill: { ar: 'مشروع: ', en: 'project: ' } },
  { id: 'task', key: 'qaTask', icon: 'check', prefill: { ar: 'مهمة: ', en: 'task: ' } },
  { id: 'search', key: 'qaSearch', icon: 'search', prefill: { ar: 'بحث: ', en: 'search: ' } },
  { id: 'analyze', key: 'qaAnalyze', icon: 'chart', prefill: { ar: 'حلل: ', en: 'analyze: ' } },
  { id: 'files', key: 'qaFiles', icon: 'file', sheet: 'files' },
  { id: 'settings', key: 'qaSettings', icon: 'settings', sheet: 'settings' },
];

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const c of children) if (c !== null && c !== undefined) node.append(c);
  return node;
}

function svgIcon(name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 20 20');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', ICON[name]);
  svg.append(path);
  return svg;
}

function persist() {
  save(state);
}

// ---------- rendering ----------
function applyLanguage() {
  document.documentElement.lang = lang();
  document.documentElement.dir = lang() === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((n) => { n.textContent = tr(n.dataset.i18n); });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((n) => { n.placeholder = tr(n.dataset.i18nPlaceholder); });
  $('lang').textContent = lang() === 'ar' ? 'EN' : 'عربي';
}

function renderProjects() {
  const sel = $('project');
  sel.replaceChildren(...state.projects.map((p) => el('option', { value: p.id }, p.name)));
  sel.value = state.currentProject;
}

function renderQuick() {
  $('quick').replaceChildren(
    ...QUICK.map((q) =>
      el('button', { class: 'qa', type: 'button', 'data-qa': q.id, onclick: () => onQuick(q) }, svgIcon(q.icon), el('span', {}, tr(q.key))),
    ),
  );
}

function renderTasks() {
  const list = state.tasks.filter((x) => x.projectId === state.currentProject);
  if (!list.length) {
    $('tasks').replaceChildren(el('li', { class: 'empty' }, tr('noTasks')));
    return;
  }
  $('tasks').replaceChildren(
    ...list.map((task) => {
      const id = `task-${task.id}`;
      const box = el('input', { type: 'checkbox', id });
      box.checked = task.done;
      box.addEventListener('change', () => {
        task.done = box.checked;
        persist();
      });
      return el('li', {}, box, el('label', { for: id }, task.title));
    }),
  );
}

function renderAll() {
  applyLanguage();
  renderProjects();
  renderQuick();
  renderTasks();
}

function setStatus(s) {
  const chip = $('status');
  chip.textContent = s;
  chip.dataset.s = s;
}

function showResult(status, body, needsApproval = false) {
  $('result').hidden = false;
  const chip = $('chip');
  chip.textContent = status;
  chip.dataset.s = status;
  const b = $('result-body');
  if (typeof body === 'string') b.textContent = body;
  else b.replaceChildren(body);
  $('approve-row').hidden = !needsApproval;
  setStatus(status);
}

// ---------- the main action ----------
function currentProjectName() {
  const p = state.projects.find((x) => x.id === state.currentProject);
  return p ? p.name : '';
}

async function doIt() {
  pending = null;
  const text = $('cmd').value;
  const cache = { get: (k) => state.cache[k] };
  const d = route(text, { cache, lang: lang(), data: { projects: state.projects, tasks: state.tasks } });

  if (d.status === STATUS.BLOCKED) {
    const msg = d.reason === 'personal_data' ? tr('personal', { kinds: d.kinds.join(', ') }) : d.reason === 'too_long' ? tr('tooLong') : tr('empty');
    showResult(STATUS.BLOCKED, msg);
    await addAudit(state, { route: 'validate', status: STATUS.BLOCKED, reason: d.reason });
    persist();
    return;
  }

  if (d.status === STATUS.LOCAL) {
    const r = d.result;
    let body;
    if (r.kind === 'vat') body = tr('vat', { text: r.text });
    else if (r.kind === 'search') {
      body = r.hits.length
        ? el('div', {}, el('p', {}, tr('searchHits', { n: r.hits.length })), el('ul', { class: 'list' }, ...r.hits.map((h) => el('li', {}, h.label))))
        : tr('searchNone', { q: r.query });
    } else body = r.kind === 'arithmetic' || r.kind === 'percent' ? `= ${r.text}` : r.text;
    showResult(STATUS.LOCAL, body);
    await addAudit(state, { route: 'local', status: STATUS.LOCAL, kind: r.kind });
    persist();
    return;
  }

  if (d.status === STATUS.CACHED) {
    showResult(STATUS.CACHED, d.result.text);
    await addAudit(state, { route: 'cache', status: STATUS.CACHED });
    persist();
    return;
  }

  // NEEDS APPROVAL: a local change, or an AI call
  pending = d;
  if (d.action) {
    const msg = d.action.kind === 'create_task'
      ? tr('confirmTask', { project: currentProjectName(), title: d.action.title })
      : tr('confirmProject', { name: d.action.name });
    showResult(STATUS.NEEDS_APPROVAL, msg, true);
  } else {
    const sar = new Intl.NumberFormat(lang() === 'ar' ? 'ar-SA' : 'en-US', { maximumFractionDigits: 4 }).format(d.estimate.sar);
    showResult(
      STATUS.NEEDS_APPROVAL,
      tr('aiPreview', { model: d.model, tier: d.via, sar, tin: d.estimate.inputTokens, tout: d.estimate.outputTokens }),
      true,
    );
  }
}

async function approve() {
  const d = pending;
  pending = null;
  if (!d) return;

  if (d.action) {
    if (d.action.kind === 'create_task') {
      state.tasks.push({ id: uid('t'), projectId: state.currentProject, title: d.action.title, done: false });
      showResult(STATUS.DONE, tr('taskAdded'));
    } else {
      const id = uid('p');
      state.projects.push({ id, name: d.action.name });
      state.currentProject = id;
      showResult(STATUS.DONE, tr('projectAdded'));
    }
    await addAudit(state, { route: 'local', status: STATUS.DONE, kind: d.action.kind });
    persist();
    renderProjects();
    renderTasks();
    $('cmd').value = '';
    return;
  }

  const base = (state.settings.apiBase || '').replace(/\/+$/, '');
  if (!base) {
    showResult(STATUS.BLOCKED, tr('noServer'));
    await addAudit(state, { route: d.tier, status: STATUS.BLOCKED, reason: 'no_server' });
    persist();
    return;
  }

  showResult(d.via, '…');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const res = await fetch(`${base}/api/route`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text: d.text }),
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 422) {
      showResult(STATUS.BLOCKED, tr('personal', { kinds: (data.kinds || []).join(', ') }));
      await addAudit(state, { route: d.tier, status: STATUS.BLOCKED, reason: 'server_validation' });
    } else if (!res.ok) {
      showResult(STATUS.BLOCKED, tr('serverError', { code: res.status }));
      await addAudit(state, { route: d.tier, status: STATUS.BLOCKED, reason: `http_${res.status}` });
    } else if (data.status === STATUS.DONE && typeof data.text === 'string') {
      state.cache[d.key] = data.text;
      const keys = Object.keys(state.cache);
      if (keys.length > 100) delete state.cache[keys[0]];
      showResult(STATUS.DONE, data.text);
      await addAudit(state, { route: data.tier || d.tier, status: STATUS.DONE, model: data.model || d.model });
    } else {
      showResult(STATUS.BLOCKED, tr('refused'));
      await addAudit(state, { route: d.tier, status: STATUS.BLOCKED, reason: data.reason || 'unknown' });
    }
  } catch {
    showResult(STATUS.BLOCKED, tr('serverError', { code: 'network' }));
    await addAudit(state, { route: d.tier, status: STATUS.BLOCKED, reason: 'network' });
  } finally {
    clearTimeout(timer);
    persist();
  }
}

function cancel() {
  pending = null;
  showResult(STATUS.LOCAL, tr('cancelled'));
}

// ---------- quick actions and sheets ----------
function onQuick(q) {
  if (q.sheet) return openSheet(q.sheet);
  const cmd = $('cmd');
  cmd.value = q.prefill[lang()];
  cmd.focus();
  cmd.setSelectionRange(cmd.value.length, cmd.value.length);
}

function openSheet(kind) {
  const body = $('sheet-body');
  if (kind === 'files') {
    $('sheet-title').textContent = tr('filesTitle');
    body.replaceChildren(el('p', {}, tr('filesBody')));
  } else {
    $('sheet-title').textContent = tr('settingsTitle');
    const api = el('input', { id: 'api-base', class: 'field', type: 'url', inputmode: 'url', autocomplete: 'off', placeholder: 'https://cortex-api.example.workers.dev' });
    api.value = state.settings.apiBase;
    const note = el('p', { class: 'hint', 'aria-live': 'polite' }, tr('apiBaseHint'));
    const saveBtn = el('button', {
      class: 'btn primary', type: 'button', onclick: () => {
        const v = api.value.trim();
        if (v && !/^https:\/\//i.test(v) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(v)) {
          note.textContent = 'https:// only';
          return;
        }
        state.settings.apiBase = v;
        persist();
        note.textContent = tr('saved');
      },
    }, tr('save'));
    const notifyNote = el('p', { class: 'hint', 'aria-live': 'polite' }, tr('notifyHint'));
    const notifyBtn = el('button', { class: 'btn', type: 'button', onclick: () => enableNotifications(notifyNote) }, tr('notify'));
    const clearBtn = el('button', {
      class: 'btn', type: 'button', onclick: () => {
        state = reset();
        persist();
        renderAll();
        notifyNote.textContent = tr('cleared');
      },
    }, tr('clearData'));
    const audit = state.audit.length
      ? el('ul', { class: 'list audit' }, ...state.audit.slice(0, 30).map((a) => el('li', {}, `${a.at.slice(0, 19).replace('T', ' ')} · ${a.status} · ${a.route}${a.kind ? ` · ${a.kind}` : ''}${a.reason ? ` · ${a.reason}` : ''}`)))
      : el('p', { class: 'hint' }, tr('auditEmpty'));
    const sealOut = el('p', { id: 'seal-result', class: 'hint', 'aria-live': 'polite' });
    const verifyBtn = el('button', {
      id: 'verify-seal', class: 'btn', type: 'button', onclick: async () => {
        const r = await verifyChain(state.audit);
        sealOut.textContent = r.ok
          ? tr('sealOk', { n: r.count, head: r.head ? r.head.slice(0, 12) : '—' })
          : tr('sealBroken', { i: r.index + 1 });
      },
    }, tr('verify'));
    const copyBtn = el('button', {
      class: 'btn', type: 'button', onclick: async () => {
        const text = JSON.stringify(state.audit, null, 2);
        try {
          await navigator.clipboard.writeText(text);
          sealOut.textContent = tr('copied');
        } catch {
          const ta = el('textarea', { class: 'field', rows: '6', readonly: 'readonly' });
          ta.value = text;
          sealOut.replaceChildren(tr('copyFail'), ta);
          ta.select();
        }
      },
    }, tr('copyLog'));
    body.replaceChildren(
      el('label', { for: 'api-base', class: 'label' }, tr('apiBase')), api, note, el('div', { class: 'row' }, saveBtn),
      el('div', { class: 'row' }, notifyBtn, clearBtn), notifyNote,
      el('h3', { class: 'label' }, tr('auditTitle')), audit,
      el('h3', { class: 'label' }, tr('sealTitle')), el('p', { class: 'hint' }, tr('sealNote')),
      el('div', { class: 'row' }, verifyBtn, copyBtn), sealOut,
    );
  }
  $('sheet').showModal();
}

async function enableNotifications(note) {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) {
    note.textContent = tr('notifyDenied');
    return;
  }
  try {
    const perm = await Notification.requestPermission(); // must follow a tap on iOS
    if (perm !== 'granted') {
      note.textContent = tr('notifyDenied');
      return;
    }
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification('SS.707 CORTEX', { body: tr('notifyOk'), lang: lang(), dir: lang() === 'ar' ? 'rtl' : 'ltr' });
    note.textContent = tr('notifyOk');
  } catch {
    note.textContent = tr('notifyDenied');
  }
}

// ---------- wiring ----------
$('doit').addEventListener('click', doIt);
$('approve').addEventListener('click', approve);
$('cancel').addEventListener('click', cancel);
$('project').addEventListener('change', (e) => {
  state.currentProject = e.target.value;
  persist();
  renderTasks();
});
$('lang').addEventListener('click', () => {
  state.settings.lang = lang() === 'ar' ? 'en' : 'ar';
  persist();
  renderAll();
});

renderAll();
setStatus(STATUS.LOCAL);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
