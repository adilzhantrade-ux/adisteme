import { createStore, errorText, validEmail } from './store.js?v=8';
import { TEMPLATE_LABEL, SECTIONS, templateRows } from './template.js?v=8';
import {
  PRAISE, BADGES, greeting, moodOf, deadlineText, proverbOfDay, xpOf, levelOf, badgesFor, checkBadges,
  comboTick, play, buzz, soundOn, setSound, confettiSmall, confettiEmoji, confettiRain,
} from './fun.js?v=8';
import { petSound } from './fun.js?v=8';
import { mountCat, catReact, setPet, petWord, currentPet, PETS, petPreview } from './cat.js?v=8';

const SUBJECTS = { MAT: 'Математика', GEOM: 'Геометрия' };
const MONTHS = ['Қаңтар', 'Ақпан', 'Наурыз', 'Сәуір', 'Мамыр', 'Маусым', 'Шілде', 'Тамыз', 'Қыркүйек', 'Қазан', 'Қараша', 'Желтоқсан'];
const FILTERS = { all: 'Барлығы', todo: 'Қалғаны', done: 'Біткені' };
// Бағыттар: атаудың басы бойынша бөлінеді (ұзынырақ префикс алдымен)
const LINES = ['SMART PRO', 'JUN PRO', 'VIP', 'PREM', 'STAN', 'SMART', 'JUNIOR', 'TURBO'];
// Құрастыруы ортақ бөлімдер мен тапсырмалар: біреуіне белгі қойса, екіншісіне де қойылады (ҚЖ, ПФ бөлек)
const LINKED_LINES = ['VIP', 'PREM'];
const LINKED_KINDS = ['СТ', 'КУИЗ', 'ҮЖ 1-БЛОК', 'ҮЖ 2-БЛОК'];
// TURBO (қосымша үй жұмысы) — SMART PRO-ның бөлігі
const LINE_ALIASES = { TURBO: 'SMART PRO' };
const CHECK_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7"/></svg>';

const S = {
  store: null,
  user: null,
  periods: [],
  current: null,
  tasks: [],
  progress: new Map(),
  view: null,
  subject: pref('subject', 'MAT'),
  filter: pref('filter', 'all'),
  queues: new Map(),
  pending: 0,
};

const $ = (sel, root = document) => root.querySelector(sel);

// Түнгі режим: 'light' | 'dark' | жоқ (телефонның баптауына қарай)
function isDark() {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
}
function toggleTheme() {
  const next = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  setPref('theme', next);
  return next;
}
const app = $('#app');

function pref(key, fallback) {
  try { return localStorage.getItem('metodika-' + key) || fallback; } catch { return fallback; }
}
function setPref(key, value) {
  try { localStorage.setItem('metodika-' + key, value); } catch { /* міндетті емес */ }
}
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const fmtTime = (ts) => new Date(ts).toLocaleString('ru', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

// ------------------------------------------------------------ Тапсырма логикасы

const monthOf = (t, p = S.view) => t.base_month + (p - t.start_period);
const isVisible = (t, p = S.view) => t.start_period <= p && (t.end_period == null || p < t.end_period);
const labelOf = (t, p = S.view) => (t.week ? `${monthOf(t, p)}.${t.week}` : `${monthOf(t, p)}-АЙ`);
const fullName = (t, p = S.view) => `${t.name} ${labelOf(t, p)}`;
const hasKzh = (t) => t.has_kzh !== false;
const progOf = (t) => S.progress.get(t.id) || { done: 0, kzh: false, pf: false };
// ТС (теориялық сабақ): құрастыру мен ҚЖ жоқ, тек ПФ. Атауынан танылады (база нұсқа санын ≥ 1 талап етеді).
const noBuild = (t) => !(t.variants > 0) || /(^|\s)ТС$/i.test(t.name.trim());
const isReady = (t, p = progOf(t)) => noBuild(t) || p.done >= t.variants;
const isComplete = (t, p = progOf(t)) => isReady(t, p) && (p.kzh || !hasKzh(t)) && p.pf;
const periodLabel = (id) => S.periods.find((p) => p.id === id)?.label || `${id}-кезең`;

function lineOf(name) {
  const up = name.toUpperCase();
  const line = LINES.find((l) => up === l || up.startsWith(l + ' ')) || up.split(' ')[0];
  return LINE_ALIASES[line] || line;
}
function shortName(name) {
  const line = lineOf(name);
  return name.toUpperCase().startsWith(line) ? name.slice(line.length).trim() || name : name;
}

function linkedOf(t) {
  const line = lineOf(t.name);
  const kind = shortName(t.name).toUpperCase();
  if (!LINKED_LINES.includes(line) || !LINKED_KINDS.includes(kind)) return [];
  return S.tasks.filter((o) => o.id !== t.id && isVisible(o) && o.subject === t.subject && o.week === t.week
    && monthOf(o) === monthOf(t) && LINKED_LINES.includes(lineOf(o.name)) && shortName(o.name).toUpperCase() === kind);
}

function visibleTasks(subject) {
  return S.tasks.filter((t) => isVisible(t) && (!subject || t.subject === subject));
}

function groupsOf(subject) {
  const groups = new Map();
  for (const t of visibleTasks(subject)) {
    const key = `${t.name}|${monthOf(t)}|${t.week ? 'w' : 'm'}`;
    if (!groups.has(key)) groups.set(key, { key, name: t.name, month: monthOf(t), monthly: !t.week, tasks: [] });
    groups.get(key).tasks.push(t);
  }
  for (const g of groups.values()) g.tasks.sort((a, b) => (a.week || 99) - (b.week || 99));
  return [...groups.values()];
}

function sectionsOf(subject) {
  const sections = new Map();
  for (const g of groupsOf(subject)) {
    const line = lineOf(g.name);
    if (!sections.has(line)) sections.set(line, { line, groups: [] });
    sections.get(line).groups.push(g);
  }
  const fixed = SECTIONS.map((line) => sections.get(line) || { line, groups: [] });
  return [...fixed, ...[...sections.values()].filter((s) => !SECTIONS.includes(s.line))];
}

function stats(tasks) {
  const s = { n: tasks.length, bn: 0, ready: 0, kzh: 0, kzhN: 0, pf: 0, complete: 0, q: 0, qDone: 0 };
  for (const t of tasks) {
    const p = progOf(t);
    if (!noBuild(t)) { s.bn++; if (isReady(t, p)) s.ready++; }
    if (hasKzh(t)) {
      s.kzhN++;
      if (p.kzh) s.kzh++;
    }
    if (p.pf) s.pf++;
    if (isComplete(t, p)) s.complete++;
    if (noBuild(t)) continue;
    s.q += t.variants * t.questions;
    s.qDone += Math.min(p.done, t.variants) * t.questions;
  }
  return s;
}

function monthIndex(label) {
  const m = /^(\S+)\s+(\d{4})$/.exec((label || '').trim());
  const i = m ? MONTHS.indexOf(m[1]) : -1;
  return i < 0 ? null : +m[2] * 12 + i;
}

function currentMonthLabel() {
  const d = new Date();
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function nextMonthLabel(label) {
  const m = /^(\S+)\s+(\d{4})$/.exec(label.trim());
  const i = m ? MONTHS.indexOf(m[1]) : -1;
  if (i < 0) return '';
  return i === 11 ? `${MONTHS[0]} ${+m[2] + 1}` : `${MONTHS[i + 1]} ${m[2]}`;
}

// ------------------------------------------------------------ Деректер

async function loadAll(keepView = true) {
  const meta = await S.store.loadMeta();
  S.periods = meta.periods;
  S.current = meta.current;
  S.tasks = meta.tasks;
  if (!keepView || !S.periods.some((p) => p.id === S.view)) S.view = S.current;
  await loadProgress();
}

async function loadProgress() {
  const rows = await S.store.loadProgress(S.view);
  S.progress = new Map(rows.map((r) => [r.task_id, r]));
}

let reloadTimer;
function scheduleReload() {
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(async () => {
    if (S.pending > 0 || $('#dialog').open) return scheduleReload();
    try {
      await loadAll();
      renderMain();
    } catch { /* келесі жолы */ }
  }, 400);
}

function updateProgress(task, patch, linked = true) {
  const before = { ...progOf(task) };
  const after = { ...before, ...patch, updated_at: new Date().toISOString() };
  const period = S.view;
  S.progress.set(task.id, { ...after, task_id: task.id, period_id: period });
  // Құрастыру ортақ: VIP СТ ↔ PREM СТ т.с.с. (тек done, ҚЖ мен ПФ бөлек)
  if (linked && 'done' in patch) {
    for (const o of linkedOf(task)) {
      const done = Math.min(patch.done, o.variants);
      if (progOf(o).done !== done) updateProgress(o, { done }, false);
    }
  }
  renderMain();
  if (linked) praise(task, before, after);

  S.pending++;
  const run = (S.queues.get(task.id) || Promise.resolve())
    .then(() => S.store.setProgress(task.id, period, patch))
    .catch((err) => {
      if (S.view === period) {
        S.progress.set(task.id, before);
        renderMain();
      }
      toast(errorText(err), 'error');
    })
    .finally(() => S.pending--);
  S.queues.set(task.id, run);
}

// ------------------------------------------------------------ Мақтау 🎉

function linesDone() {
  const byLine = new Map();
  for (const t of visibleTasks()) {
    const line = lineOf(t.name);
    if (!byLine.has(line)) byLine.set(line, []);
    byLine.get(line).push(t);
  }
  return [...byLine].map(([line, tasks]) => ({ line, done: tasks.every((t) => isComplete(t)) }));
}

function praise(task, before, after) {
  const turnedOn = (!isReady(task, before) && isReady(task, after)) || (!before.kzh && after.kzh) || (!before.pf && after.pf);
  if (!turnedOn) {
    if (after.done < before.done || (before.kzh && !after.kzh) || (before.pf && !after.pf)) {
      play('untick');
      catReact('sad');
    } else if (after.done > before.done) {
      play('tick');
      catReact('jump');
    }
    return;
  }
  buzz();

  const nowComplete = !isComplete(task, before) && isComplete(task, after);
  const all = stats(visibleTasks());
  const subj = stats(visibleTasks(task.subject));
  const group = groupsOf(task.subject).find((g) => g.tasks.includes(task));
  const groupDone = group && group.tasks.every((t) => isComplete(t));

  // Деңгей: өзгеріске дейінгі XP-ны есептейміз
  const xpAfter = xpOf(all);
  const delta = (isReady(task, after) - isReady(task, before)) * 10
    + (hasKzh(task) ? (after.kzh - before.kzh) * 5 : 0) + (after.pf - before.pf) * 5;
  const lvBefore = levelOf(xpAfter - delta);
  const lvAfter = levelOf(xpAfter);
  const combo = comboTick();

  // Кішкентай мақтауды мысық өзі айтады, үлкен жеңістерге — хабарлама да шығады
  if (nowComplete && all.complete === all.n) {
    play('fanfare');
    confettiRain();
    catReact('spin', `${petWord()}! Чемпион!`);
    setTimeout(openChampion, 500);
  } else if (nowComplete && subj.complete === subj.n) {
    play('fanfare');
    confettiEmoji(['🏆', '⭐', '📚']);
    catReact('spin', `${petWord()}! Бәрі дайын!`);
    toast(`${SUBJECTS[task.subject]} толық дайын! 🏆`, 'praise');
  } else if (nowComplete && groupDone && group.tasks.length > 1) {
    play('complete');
    confettiEmoji(['📚', '✏️', '⭐']);
    catReact('spin', `${petWord()}! Түгел бітті!`);
    toast(`${group.name} ${group.month} — түгел бітті! 🎊`, 'praise');
  } else if (nowComplete) {
    if (!petSound(currentPet(), { short: true, throttle: 2500 })) play('complete');
    confettiSmall();
    catReact('jump', `${labelOf(task)} — ${pick(PRAISE)}`);
  } else {
    if (!petSound(currentPet(), { short: true, throttle: 3500 })) play('tick');
    catReact('jump', combo.streak >= 3 ? `Комбо x${combo.streak}! ${combo.streak >= 5 ? '🔥' : '⚡'}` : `${petWord()}! ${pick(PRAISE)}`);
  }

  if (lvAfter.index > lvBefore.index) {
    setTimeout(() => {
      play('fanfare');
      confettiEmoji([lvAfter.icon, '✨']);
      toast(`Жаңа деңгей: ${lvAfter.icon} ${lvAfter.name}!`, 'level');
    }, 700);
  }

  const earned = checkBadges({ userId: S.user.id, all, lines: linesDone(), combo: combo.perMinute });
  earned.forEach((b, i) => setTimeout(() => toast(`🏅 Жаңа бейдж: ${b.icon} ${b.name}`, 'badge'), 1100 + i * 900));
}

function toast(text, kind = 'info') {
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = `toast toast-${kind}`;
  el.textContent = text;
  box.append(el);
  while (box.children.length > 3) box.firstChild.remove();
  const life = kind === 'error' ? 4000 : kind === 'badge' || kind === 'level' ? 3200 : 2200;
  setTimeout(() => el.classList.add('out'), life);
  setTimeout(() => el.remove(), life + 400);
}

// ------------------------------------------------------------ Кіру беті

const LOGO_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true"><defs><linearGradient id="lg-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6f7cff"/><stop offset="1" stop-color="#9b6bff"/></linearGradient></defs><rect width="40" height="40" rx="12" fill="url(#lg-g)"/><rect x="1" y="1" width="38" height="38" rx="11" fill="none" stroke="#fff" stroke-opacity=".18"/><text x="18.5" y="28.5" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="800" fill="#fff">Ә</text><circle cx="31" cy="30" r="6.2" fill="#22b36b" stroke="#fff" stroke-width="2"/><path d="M28.3 30.1l1.9 1.9 3.4-3.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const markHtml = `<div class="logo">${LOGO_SVG}</div>`;

function renderAuth(mode = 'in') {
  const demo = S.store.demo;
  app.innerHTML = `
    <main class="auth">
      <div class="auth-card">
        ${markHtml}
        <h1>Әдістеме</h1>
        <p class="muted">Қай материал дайын, қайсысы қалды — бәрі бір жерде. Әркімнің өз кестесі.</p>
        ${demo ? '<p class="demo-note">Демо режим: кез келген логин мен құпиясөзбен кіре беріңіз</p>' : ''}
        <div class="seg" role="tablist">
          <button class="${mode === 'in' ? 'on' : ''}" data-mode="in">Кіру</button>
          <button class="${mode === 'up' ? 'on' : ''}" data-mode="up">Тіркелу</button>
        </div>
        <form id="auth-form" class="form">
          <label>Email<input name="login" type="${demo ? 'text' : 'email'}" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" required placeholder="name@gmail.com"></label>
          ${mode === 'up' ? '<label>Атыңыз<input name="name" required placeholder="Әйгерім"></label>' : ''}
          <label>Құпиясөз<input name="password" type="password" autocomplete="${mode === 'up' ? 'new-password' : 'current-password'}" required minlength="${demo ? 1 : 6}"></label>
          <p class="form-error" hidden></p>
          <button class="btn primary big" type="submit">${mode === 'up' ? 'Тіркелу' : 'Кіру'}</button>
          ${mode === 'up' ? '<p class="hint">Құпиясөз кемінде 6 таңба. Email-ге хат келмейді, бірден кіресіз.</p>' : ''}
        </form>
      </div>
    </main>`;

  app.querySelectorAll('[data-mode]').forEach((b) => (b.onclick = () => renderAuth(b.dataset.mode)));
  const form = $('#auth-form');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const errEl = $('.form-error', form);
    const btn = $('button[type=submit]', form);
    errEl.hidden = true;
    if (!demo && !validEmail(f.login)) {
      errEl.textContent = 'Email дұрыс емес';
      errEl.hidden = false;
      return;
    }
    btn.disabled = true;
    try {
      S.user = mode === 'up'
        ? await S.store.signUp(f.login.trim(), f.name.trim(), f.password)
        : await S.store.signIn(f.login.trim(), f.password);
      await start();
    } catch (err) {
      errEl.textContent = errorText(err);
      errEl.hidden = false;
    } finally {
      btn.disabled = false;
    }
  };
}

function renderSetup() {
  const label = nextMonthLabel(currentMonthLabel());
  const count = templateRows().length;
  app.innerHTML = `
    <main class="auth">
      <div class="auth-card">
        ${markHtml}
        <h1>Қош келдіңіз${S.user.name ? `, ${esc(S.user.name)}` : ''}!</h1>
        <p class="muted">Кестеңізді қалай бастайсыз?</p>
        <form id="setup-form" class="form">
          ${S.user.name ? '' : '<label>Атыңыз<input name="name" required></label>'}
          <label>Қай айдың материалдарын жасап жатырсыз?<input name="label" required value="${esc(label)}"></label>
          <div class="choices">
            <label class="choice"><input type="radio" name="start" value="template" checked>
              <span><b>Үлгі тізіммен</b><small>VIP, PREM, STAN — ${count} тапсырма (${esc(TEMPLATE_LABEL)}). Кейін өзгертуге болады.</small></span></label>
            <label class="choice"><input type="radio" name="start" value="empty">
              <span><b>Бос тізім</b><small>Тапсырмаларды өзім қосамын</small></span></label>
          </div>
          <p class="form-error" hidden></p>
          <button class="btn primary big" type="submit">Бастау</button>
          <button class="btn ghost" type="button" id="logout">Шығу</button>
        </form>
      </div>
    </main>`;
  $('#logout').onclick = async () => { await S.store.signOut(); S.user = null; renderAuth(); };
  $('#setup-form').onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const btn = $('button[type=submit]', e.target);
    const name = (f.name || S.user.name || S.user.login).trim();
    // Үлгі қазанға арналған (4.x) — басқа ай таңдаса, нөмірлерді жылжытамыз
    const from = monthIndex(TEMPLATE_LABEL);
    const to = monthIndex(f.label);
    const offset = to != null && from != null ? to - from : 0;
    btn.disabled = true;
    try {
      S.user = await S.store.initAccount(S.user.login, name, f.label.trim(), f.start === 'template', offset);
      await start();
    } catch (err) {
      const el = $('.form-error', e.target);
      el.textContent = errorText(err);
      el.hidden = false;
      btn.disabled = false;
    }
  };
}

// ------------------------------------------------------------ Негізгі бет

function renderMain() {
  const archive = S.view !== S.current;
  const all = stats(visibleTasks());
  const initial = (S.user.name || S.user.login || '?').trim().charAt(0).toUpperCase();
  const scrollY = window.scrollY;

  app.innerHTML = `
    <header class="top">
      <div class="top-row wrap">
        <div class="brand"><span class="brand-mark">${LOGO_SVG}</span><span class="brand-text">Әдістеме</span></div>
        <label class="period">
          <span class="sr">Ай</span>
          <select id="period">${[...S.periods].reverse().map((p) => `<option value="${p.id}" ${p.id === S.view ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}</select>
        </label>
        <button class="theme-btn" data-act="theme" aria-label="Түнгі режим">${isDark() ? '☀️' : '🌙'}</button>
        <button class="avatar" data-act="menu" aria-label="Мәзір">${esc(initial)}</button>
      </div>
      <nav class="wrap tabs">
        ${Object.entries(SUBJECTS).map(([k, name]) => {
          const st = stats(visibleTasks(k));
          return `<button class="tab ${S.subject === k ? 'on' : ''}" data-subject="${k}">${name}<span class="count">${st.complete}/${st.n}</span></button>`;
        }).join('')}
      </nav>
    </header>
    ${S.store.demo ? '<div class="wrap"><p class="demo-note">Демо режим: деректер тек осы браузерде сақталады</p></div>' : ''}
    ${archive ? `<div class="wrap"><div class="archive">Архив: <b>${esc(periodLabel(S.view))}</b><button class="btn small" data-act="to-current">Қазіргі айға оралу</button></div></div>` : ''}
    ${renderBoard(all, archive)}
    <div class="wrap toolbar">
      <div class="chips">${Object.entries(FILTERS).map(([k, v]) => `<button class="chip ${S.filter === k ? 'on' : ''}" data-filter="${k}">${v}</button>`).join('')}</div>
      <div class="legend"><span><i class="dot ready"></i>Дайын</span><span><i class="dot kzh"></i>ҚЖ — қатемен жұмыс</span><span><i class="dot pf"></i>ПФ — платформаға салынды</span></div>
    </div>
    <main class="wrap">${renderSections(archive)}</main>
    ${archive ? '' : '<button class="fab" data-act="add"><span aria-hidden="true">+</span> Тапсырма қосу</button>'}`;

  window.scrollTo(0, scrollY);
}

// Айдың тақтасы: үлкен пайыз, үш көрсеткіш, бөлімдер бойынша жолақтар
function renderBoard(all, archive) {
  const steps = all.bn + all.kzhN + all.n;
  const pct = steps ? Math.round(((all.ready + all.kzh + all.pf) / steps) * 100) : 0;
  const mood = moodOf(all.bn ? Math.round((all.ready / all.bn) * 100) : 0);
  const xp = xpOf(all);
  const lv = levelOf(xp);
  const idx = monthIndex(periodLabel(S.current));
  const days = idx != null ? deadlineText(Math.floor(idx / 12), idx % 12) : null;
  const nBadges = Object.keys(badgesFor(S.user.id)).length;
  const name = (S.user.name || '').split(' ')[0];
  // Үш шеңбер: сырты — Дайын, ортасы — ҚЖ, іші — ПФ
  const ring = (cls, r, v, n) => {
    const c = 2 * Math.PI * r;
    const k = n ? v / n : 0;
    return `<circle class="trk" cx="60" cy="60" r="${r}"/><circle class="${cls}" cx="60" cy="60" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - k)).toFixed(1)}"/>`;
  };
  const stat = (cls, label, v, n) => `<div class="stat ${cls}"><span><i class="dot ${cls}"></i>${label}</span><b>${v}<small> / ${n}</small></b></div>`;
  const lines = sectionsOf().filter((sec) => sec.groups.length).map((sec) => {
    const st = stats(sec.groups.flatMap((g) => g.tasks));
    const w = st.n ? Math.round((st.complete / st.n) * 100) : 0;
    return `<li class="${st.complete === st.n ? 'ok' : ''}"><span>${esc(sec.line)}</span><span class="strip"><i style="width:${w}%"></i></span><b>${st.complete}/${st.n}</b></li>`;
  }).join('');
  return `
    <section class="board wrap">
      <div class="board-grid">
        <div class="ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">${ring('r-ready', 52, all.ready, all.bn)}${ring('r-kzh', 38, all.kzh, all.kzhN)}${ring('r-pf', 24, all.pf, all.n)}</svg>
        </div>
        <div class="board-main">
          <p class="board-hello">${greeting()}${name ? `, ${esc(name)}` : ''}!<span>${mood.text} · ${pct}% орындалды · ${all.qDone.toLocaleString('ru')} / ${all.q.toLocaleString('ru')} сұрақ</span></p>
          <div class="stats">${stat('ready', 'Дайын', all.ready, all.bn)}${stat('kzh', 'ҚЖ', all.kzh, all.kzhN)}${stat('pf', 'ПФ', all.pf, all.n)}</div>
          ${lines ? `<ul class="lines">${lines}</ul>` : ''}
        </div>
      </div>
      <div class="board-foot">
        ${archive || !days ? '' : `<button class="info-chip ${days.urgent ? 'urgent' : ''}" data-act="rename" title="Ай атауын өзгерту">${days.text}</button>`}
        <button class="info-chip" data-act="badges">🏅 ${nBadges}/${BADGES.length} бейдж</button>
        <button class="info-chip level-chip" data-act="level">${lv.icon} ${lv.index}-деңгей · ${esc(lv.name)}<span class="level-bar"><span style="width:${lv.pct}%"></span></span><small>${xp}${lv.next ? ` / ${lv.next.xp}` : ''} XP</small></button>
        <p class="proverb">«${proverbOfDay()}»</p>
      </div>
    </section>`;
}

function renderSections(archive) {
  // VIP, PREM, STAN бос болса — үлгі тізімді бір батырмамен қосу
  const vpsEmpty = !archive && !visibleTasks().some((t) => ['VIP', 'PREM', 'STAN'].includes(lineOf(t.name)));
  const banner = vpsEmpty ? `
    <div class="tpl-banner">
      <div><b>VPS тапсырмалары әлі қосылмаған</b><p>VIP, PREM, STAN — ${templateRows().length} тапсырма: ТС, СТ, ҮЖ, КУИЗ. Алгебра 1, 3-апта, геометрия 2, 4-апта.</p></div>
      <button class="btn primary" data-act="template">Тапсырмаларды қосу</button>
    </div>` : '';
  return banner + renderSectionList(archive);
}

function renderSectionList(archive) {
  const matches = (t) => S.filter === 'all' || (S.filter === 'done' ? isComplete(t) : !isComplete(t));
  const html = sectionsOf(S.subject).map((sec) => {
    const cards = sec.groups.map((g) => renderGroup(g, g.tasks.filter(matches), archive)).join('');
    if (!cards && sec.groups.length) return '';
    if (!cards) {
      if (S.filter !== 'all') return '';
      return `
      <section class="section empty-sec">
        <div class="sec-head"><h2>${esc(sec.line)}</h2><span class="pill">жоқ</span></div>
        <p class="sec-empty">Әзірге тапсырма жоқ — «+ Тапсырма қосу» арқылы атауын «${esc(sec.line)} …» деп бастап қосыңыз.</p>
      </section>`;
    }
    const st = stats(sec.groups.flatMap((g) => g.tasks));
    return `
      <section class="section">
        <div class="sec-head"><h2>${esc(sec.line)}</h2><span class="pill ${st.complete === st.n ? 'ok' : ''}">${st.ready}/${st.bn} дайын</span></div>
        <div class="groups">${cards}</div>
      </section>`;
  }).join('');

  if (html.replace(/<section class="section empty-sec">[\s\S]*?<\/section>/g, '').trim()) return html;
  if (S.filter === 'todo' && visibleTasks(S.subject).length) return '<div class="empty">🎉<p>Бәрі дайын! Қалған тапсырма жоқ.</p></div>';
  if (S.filter === 'done') return '<div class="empty">⏳<p>Әзірге толық біткен тапсырма жоқ.</p></div>';
  return '<div class="empty">📭<p>Бұл пәнде тапсырма жоқ. «+ Тапсырма қосу» басыңыз.</p></div>';
}

function renderGroup(g, rows, archive) {
  if (!rows.length) return '';
  const s = stats(g.tasks);
  const t0 = g.tasks[0];
  const same = g.tasks.every((t) => t.variants === t0.variants && t.questions === t0.questions);
  const linked = linkedOf(t0).length ? ' · 🔗 құрастыру ортақ' : '';
  const meta = (same ? (noBuild(t0) ? 'Тек платформаға салу' : `${t0.variants} нұсқа × ${t0.questions} сұрақ = ${t0.variants * t0.questions}`) : 'әр түрлі нұсқа саны') + linked;
  const kzh = g.tasks.some(hasKzh);
  return `
    <section class="card ${s.complete === s.n ? 'complete' : ''}" data-group="${esc(g.key)}">
      <header class="card-head">
        <div class="card-title">
          <h3>${esc(shortName(g.name))} <span class="m">${g.month}-${g.monthly ? 'АЙ' : 'ай'}</span></h3>
          <p>${meta}</p>
        </div>
        <span class="pill ${s.complete === s.n ? 'ok' : ''}">${s.complete}/${s.n}</span>
        ${archive ? '' : '<button class="icon-btn" data-act="edit-group" aria-label="Топты өңдеу">⋯</button>'}
      </header>
      <div class="grid-head" aria-hidden="true"><span></span><span>${g.tasks.every(noBuild) ? '' : 'Орындалды'}</span><span>${g.tasks.every(noBuild) ? '' : 'Дайын'}</span><span>${kzh ? 'ҚЖ' : ''}</span><span>ПФ</span></div>
      ${rows.map((t) => renderRow(t, archive)).join('')}
    </section>`;
}

function renderRow(t, archive) {
  const p = progOf(t);
  const ready = isReady(t, p);
  const check = (field, on, label) =>
    `<button class="chk ${field} ${on ? 'on' : ''}" data-act="${field}" aria-pressed="${on}" aria-label="${label}">${on ? CHECK_SVG : ''}</button>`;
  return `
    <div class="row ${ready && !noBuild(t) ? 'ready' : ''} ${isComplete(t, p) ? 'complete' : ''}" data-task="${t.id}">
      <button class="wk" data-act="edit-task" ${archive ? 'disabled' : ''}>${labelOf(t)}</button>
      ${noBuild(t) ? '<span class="stepper na">құрастыру жоқ</span>' : `<div class="stepper">
        <button data-act="dec" aria-label="Азайту" ${p.done <= 0 ? 'disabled' : ''}>−</button>
        <span><b>${p.done}</b>/${t.variants}</span>
        <button data-act="inc" aria-label="Көбейту" ${p.done >= t.variants ? 'disabled' : ''}>+</button>
      </div>`}
      ${noBuild(t) ? '<span class="chk-na">—</span>' : check('ready', ready, 'Дайын')}
      ${hasKzh(t) ? check('kzh', p.kzh, 'Қатемен жұмыс') : '<span class="chk-na" title="Қатемен жұмыс жоқ">—</span>'}
      ${check('pf', p.pf, 'Платформаға салынды')}
    </div>`;
}

// ------------------------------------------------------------ Оқиғалар

app.addEventListener('change', async (e) => {
  if (e.target.id === 'period') {
    S.view = +e.target.value;
    await loadProgress();
    renderMain();
    window.scrollTo(0, 0);
  }
});

app.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act], [data-subject], [data-filter]');
  if (!el || el.disabled) return;
  if (el.dataset.subject) {
    S.subject = el.dataset.subject;
    setPref('subject', S.subject);
    renderMain();
    return window.scrollTo(0, 0);
  }
  if (el.dataset.filter) {
    S.filter = el.dataset.filter;
    setPref('filter', S.filter);
    return renderMain();
  }
  const act = el.dataset.act;
  const task = S.tasks.find((t) => t.id === +el.closest('[data-task]')?.dataset.task);
  const p = task && progOf(task);

  if (act === 'inc') updateProgress(task, { done: Math.min(p.done + 1, task.variants) });
  else if (act === 'dec') updateProgress(task, { done: Math.max(p.done - 1, 0) });
  else if (act === 'ready') updateProgress(task, { done: isReady(task) ? 0 : task.variants });
  else if (act === 'kzh') updateProgress(task, { kzh: !p.kzh });
  else if (act === 'pf') updateProgress(task, { pf: !p.pf });
  else if (act === 'edit-task') openEditTask(task);
  else if (act === 'edit-group') openEditGroup(el.closest('[data-group]').dataset.group);
  else if (act === 'add') openAdd();
  else if (act === 'template') openTemplate();
  else if (act === 'menu') openMenu();
  else if (act === 'badges') openBadges();
  else if (act === 'rename') openRename();
  else if (act === 'theme') {
    toggleTheme();
    renderMain();
  }
  else if (act === 'level') openLevel();
  else if (act === 'to-current') {
    S.view = S.current;
    await loadProgress();
    renderMain();
  }
});

// ------------------------------------------------------------ Диалогтар

function openDialog(html, handlers = {}) {
  const d = $('#dialog');
  d.innerHTML = `<div class="dlg">${html}</div>`;
  d.showModal();
  d.onclick = async (e) => {
    if (e.target === d) return d.close();
    const btn = e.target.closest('[data-dlg]');
    if (!btn) return;
    e.preventDefault();
    if (btn.dataset.dlg === 'close') return d.close();
    const form = $('form', d);
    if (btn.type === 'submit' && form && !form.reportValidity()) return;
    btn.disabled = true;
    try {
      const keepOpen = await handlers[btn.dataset.dlg]?.(form ? Object.fromEntries(new FormData(form)) : {}, form);
      if (!keepOpen) d.close();
    } catch (err) {
      toast(errorText(err), 'error');
    } finally {
      btn.disabled = false;
    }
  };
  return d;
}

function confirmDialog(title, body, okText, danger = false) {
  return new Promise((resolve) => {
    const d = openDialog(`
      <h2>${title}</h2>
      <div class="dlg-body">${body}</div>
      <div class="dlg-actions">
        <button class="btn ghost" data-dlg="close">Жоқ</button>
        <button class="btn ${danger ? 'danger' : 'primary'}" data-dlg="ok">${okText}</button>
      </div>`, { ok: () => resolve(true) });
    // Алдыңғы диалогтың кешіккен close оқиғасын елемейміз
    d.addEventListener('close', function onClose() {
      if (d.open) return;
      d.removeEventListener('close', onClose);
      resolve(false);
    });
  });
}

function openMenu() {
  const canUndo = S.current > 1;
  const nBadges = Object.keys(badgesFor(S.user.id)).length;
  openDialog(`
    <div class="menu-user"><span class="avatar">${esc((S.user.name || '?').charAt(0).toUpperCase())}</span>
      <div><b>${esc(S.user.name || S.user.login)}</b><small>${esc(S.user.login || '')}</small></div></div>
    <div class="menu-list">
      <button data-dlg="advance"><span>📅</span>Келесі айға өту<small>${esc(periodLabel(S.current))} → ${esc(nextMonthLabel(periodLabel(S.current)) || 'жаңа ай')}</small></button>
      ${canUndo ? '<button data-dlg="undo"><span>↩️</span>Ай ауысуын қайтару<small>Қате басылып кетсе</small></button>' : ''}
      <button data-dlg="template"><span>📋</span>VPS үлгі тізімін қосу<small>VIP, PREM, STAN — ${templateRows().length} тапсырма</small></button>
      <button data-dlg="rename"><span>✏️</span>Ай атауын өзгерту<small>${esc(periodLabel(S.view))}</small></button>
      <button data-dlg="badges"><span>🏅</span>Жетістіктер<small>${nBadges} / ${BADGES.length} бейдж ашылды</small></button>
      <button data-dlg="pets"><span>🐾</span>Жануар таңдау<small>${currentPet() === 'none' ? 'Жасырулы' : esc(PETS[currentPet()]?.name || '')}</small></button>
      <button data-dlg="theme"><span>${isDark() ? '☀️' : '🌙'}</span>${isDark() ? 'Жарық режим' : 'Түнгі режим'}<small>Қазір: ${isDark() ? 'түнгі' : 'жарық'}</small></button>
      <button data-dlg="sound"><span>${soundOn() ? '🔊' : '🔇'}</span>Дыбыс<small>${soundOn() ? 'Қосулы — өшіру үшін басыңыз' : 'Өшірулі — қосу үшін басыңыз'}</small></button>
      <button data-dlg="logout"><span>🚪</span>Шығу</button>
    </div>
    <div class="dlg-actions"><button class="btn ghost" data-dlg="close">Жабу</button></div>`, {
    advance: () => { setTimeout(openAdvance); },
    undo: () => { setTimeout(doUndo); },
    rename: () => { setTimeout(openRename); },
    template: () => { setTimeout(openTemplate); },
    badges: () => { setTimeout(openBadges); },
    pets: () => { setTimeout(openPets); },
    theme: () => {
      toggleTheme();
      renderMain();
    },
    sound: () => {
      setSound(!soundOn());
      if (soundOn()) play('tick');
      toast(soundOn() ? 'Дыбыс қосылды 🔊' : 'Дыбыс өшірілді 🔇');
    },
    logout: async () => {
      await S.store.signOut();
      location.reload();
    },
  });
}

// Үлгі тізімді қазіргі айға қосу (ескі аккаунттар үшін). Ескілерін осы айдан өшіруге болады.
function openTemplate() {
  const from = monthIndex(TEMPLATE_LABEL);
  const to = monthIndex(periodLabel(S.current));
  const offset = from != null && to != null ? to - from : 0;
  const VPS = ['VIP', 'PREM', 'STAN'];
  const visible = S.tasks.filter((t) => isVisible(t, S.current));
  const old = visible.filter((t) => !VPS.includes(lineOf(t.name)));
  const has = (r) => visible.some((t) => t.subject === r.subject && t.name.toLowerCase() === r.name.toLowerCase()
    && t.week === r.week && monthOf(t, S.current) === Math.max(1, r.base_month + offset));
  const missing = templateRows().filter((r) => !has(r));
  openDialog(`
    <h2>VPS тапсырмаларын қосу</h2>
    <p class="hint">${missing.length ? `${missing.length} тапсырма қосылады` : 'Барлық тапсырма қосылып қойған'} · <b>${esc(periodLabel(S.current))}</b> айынан бастап</p>
    <ul class="tpl-list">
      <li><b>VIP</b><span>ТС · СТ · ҮЖ 1, 2-блок · Геом ҮЖ · КУИЗ</span></li>
      <li><b>PREM</b><span>ТС · СТ · ҮЖ 1, 2-блок · КУИЗ</span></li>
      <li><b>STAN</b><span>ТС · СТ · ҮЖ 1, 2-блок · КУИЗ</span></li>
    </ul>
    <p class="hint">Алгебра — 1, 3-апта · Геометрия — 2, 4-апта</p>
    <form class="form">
      ${old.length ? `<label class="choice"><input type="checkbox" name="clear" checked><span><b>Ескі ${old.length} тапсырманы алып тастау</b><small>Осы айдан бастап. Өткен айлардағы тарихы сақталады.</small></span></label>` : ''}
    </form>
    <div class="dlg-actions">
      <button class="btn ghost" data-dlg="close">Болдырмау</button>
      <button class="btn primary" data-dlg="save">Қосу</button>
    </div>`, {
    save: async (f) => {
      let order = Math.max(0, ...S.tasks.map((t) => t.sort_order));
      if (!missing.length) return;
      const rows = missing.map((r) => ({
        ...r, base_month: Math.max(1, r.base_month + offset), start_period: S.current, sort_order: ++order,
      }));
      await S.store.addTasks(rows);
      if (f.clear) for (const t of old) await S.store.removeTask(t.id, S.current);
      await loadAll();
      renderMain();
      toast(`${rows.length} тапсырма қосылды`, 'info');
    },
  });
}

function openRename() {
  const id = S.view;
  openDialog(`
    <h2>Ай атауын өзгерту</h2>
    <p class="hint">Мысалы, қазанның материалдарын жасап жатсаңыз — «Қазан 2026». Тапсырмалар мен белгілер өзгермейді.</p>
    <form class="form">
      <label>Атауы<input name="label" required value="${esc(periodLabel(id))}" list="month-names"></label>
      <datalist id="month-names">${[-1, 0, 1, 2].map((d) => {
        const now = new Date();
        const dt = new Date(now.getFullYear(), now.getMonth() + d, 1);
        return `<option value="${MONTHS[dt.getMonth()]} ${dt.getFullYear()}">`;
      }).join('')}</datalist>
    </form>
    <div class="dlg-actions">
      <button class="btn ghost" data-dlg="close">Болдырмау</button>
      <button class="btn primary" type="submit" data-dlg="save">Сақтау</button>
    </div>`, {
    save: async (f) => {
      await S.store.renamePeriod(id, f.label.trim());
      await loadAll();
      renderMain();
      toast(`Атауы өзгерді: ${f.label.trim()}`, 'praise');
    },
  });
}

function openPets() {
  const cur = currentPet();
  const d = openDialog(`
    <h2>🐾 Жануар таңдау</h2>
    <p class="hint">Кім сенімен бірге жұмыс істейді? Кез келген уақытта ауыстыруға болады.</p>
    <div class="pet-grid">
      ${Object.entries(PETS).map(([id, p]) => `
        <button class="pet-opt ${id === cur ? 'on' : ''}" data-pet="${id}">
          ${petPreview(id)}
          <b>${esc(p.name)}</b>
        </button>`).join('')}
      <button class="pet-opt none ${cur === 'none' ? 'on' : ''}" data-pet="none"><span class="pet-none">🙈</span><b>Жасыру</b></button>
    </div>
    <p class="credits">Дыбыстар: Wikimedia Commons — мысық: Dan Crosby (CC BY-SA 3.0), жолбарыс: schots (CC0), арыстан: த*உழவன் (қоғамдық игілік), қасқыр мен панда (қоғамдық игілік), түлкі: Jugrü (CC BY-SA 3.0). Қысқартылған.</p>
    <div class="dlg-actions"><button class="btn ghost" data-dlg="close">Жабу</button></div>`);
  d.querySelectorAll('[data-pet]').forEach((b) => {
    b.onclick = () => {
      d.close();
      setPet(b.dataset.pet);
      if (b.dataset.pet === 'none') toast('Жануар жасырылды. Мәзірден қайта шығаруға болады', 'info');
    };
  });
}

function openBadges() {
  const got = badgesFor(S.user.id);
  openDialog(`
    <h2>🏅 Жетістіктер</h2>
    <p class="hint">${Object.keys(got).length} / ${BADGES.length} ашылды. Белгі қойған сайын жаңалары ашылады!</p>
    <div class="badges">
      ${BADGES.map((b) => `
        <div class="badge ${got[b.id] ? 'on' : ''}">
          <span class="badge-icon">${got[b.id] ? b.icon : '🔒'}</span>
          <b>${esc(b.name)}</b>
          <small>${esc(b.desc)}</small>
        </div>`).join('')}
    </div>
    <div class="dlg-actions"><button class="btn primary" data-dlg="close">Жарайды</button></div>`);
}

function openLevel() {
  const all = stats(visibleTasks());
  const xp = xpOf(all);
  const lv = levelOf(xp);
  openDialog(`
    <h2>${lv.icon} ${lv.index}-деңгей: ${esc(lv.name)}</h2>
    <p class="hint">Бұл айдағы ұпайың: <b>${xp} XP</b>${lv.next ? ` · келесі деңгейге (${lv.next.icon} ${esc(lv.next.name)}) тағы ${lv.next.xp - xp} XP` : ' · ең жоғарғы деңгей!'}</p>
    <div class="level big"><div class="level-bar"><span style="width:${lv.pct}%"></span></div></div>
    <ul class="bullets">
      <li><b>+10 XP</b> — тапсырма дайын</li>
      <li><b>+5 XP</b> — қатемен жұмыс (ҚЖ)</li>
      <li><b>+5 XP</b> — платформаға салынды (ПФ)</li>
    </ul>
    <p class="hint">Деңгей әр ай сайын басынан басталады — жаңа айда жаңа жарыс! 🏁</p>
    <div class="dlg-actions"><button class="btn primary" data-dlg="close">Түсінікті</button></div>`);
}

function openChampion() {
  openDialog(`
    <div class="champion">
      <div class="champion-cup">🏆</div>
      <h2>Ай чемпионы!</h2>
      <p>${esc(periodLabel(S.view))} айының барлық тапсырмасы толық дайын. Керемет жұмыс${S.user.name ? `, ${esc(S.user.name.split(' ')[0])}` : ''}!</p>
    </div>
    <div class="dlg-actions"><button class="btn primary big" data-dlg="close">Рахмет! 😊</button></div>`);
}

function openAdvance() {
  const from = S.current;
  const fromLabel = periodLabel(from);
  const saved = S.view;
  S.view = from;
  const all = stats(visibleTasks());
  const sample = visibleTasks().find((t) => t.week);
  S.view = saved;
  const unfinished = all.n - all.complete;
  openDialog(`
    <h2>Келесі айға өту</h2>
    <form class="form">
      <label>Жаңа айдың атауы<input name="label" required value="${esc(nextMonthLabel(fromLabel))}" placeholder="Қазан 2026"></label>
    </form>
    <div class="dlg-body">
      <ul class="bullets">
        <li>Барлық нөмірлер +1 болады${sample ? `: <b>${esc(fullName(sample, from))}</b> → <b>${esc(fullName(sample, from + 1))}</b>` : ''}</li>
        <li>Белгілер тазарады, жаңа ай 0-ден басталады</li>
        <li><b>${esc(fromLabel)}</b> архивте қалады, кез келген уақытта ашып көруге болады</li>
        ${unfinished ? `<li class="warn">Бұл айда толық бітпеген <b>${unfinished}</b> тапсырма бар — олар ${esc(fromLabel)} архивінде қалады</li>` : '<li>Бұл айдың бәрі дайын</li>'}
      </ul>
    </div>
    <div class="dlg-actions">
      <button class="btn ghost" data-dlg="close">Болдырмау</button>
      <button class="btn primary" type="submit" data-dlg="go">Иә, өтеміз</button>
    </div>`, {
    go: async (f) => {
      try {
        await S.store.advance(from, f.label.trim());
        await loadAll(false);
        renderMain();
        toast(`${f.label.trim()} басталды. Сәттілік!`, 'praise');
      } catch (err) {
        await loadAll(false);
        renderMain();
        throw err;
      }
    },
  });
}

async function doUndo() {
  const ok = await confirmDialog('Ай ауысуын қайтару',
    `<p><b>${esc(periodLabel(S.current))}</b> өшіріліп, <b>${esc(periodLabel(S.current - 1))}</b> қайтадан қазіргі ай болады.</p><p class="hint">Жаңа айда белгі қойылмаған болса ғана жұмыс істейді.</p>`,
    'Қайтару', true);
  if (!ok) return;
  try {
    await S.store.undoAdvance(S.current);
    await loadAll(false);
    renderMain();
    toast('Қайтарылды', 'info');
  } catch (err) {
    toast(errorText(err), 'error');
  }
}

function numberField(name, label, value, min = 1) {
  return `<label>${label}<input name="${name}" type="number" inputmode="numeric" min="${min}" max="999" required value="${value ?? ''}"></label>`;
}

function kzhField(checked) {
  return `<label class="check-line"><input type="checkbox" name="has_kzh" ${checked ? 'checked' : ''}><span>Қатемен жұмыс (ҚЖ) жасалады</span></label>`;
}

function openAdd() {
  const names = [...new Set(S.tasks.map((t) => t.name))].sort();
  const d = openDialog(`
    <h2>Жаңа тапсырма</h2>
    <form class="form" autocomplete="off">
      <div class="seg" role="radiogroup">
        ${Object.entries(SUBJECTS).map(([k, v]) => `<label class="seg-opt"><input type="radio" name="subject" value="${k}" ${k === S.subject ? 'checked' : ''}><span>${v}</span></label>`).join('')}
      </div>
      <label>Атауы<input name="name" list="task-names" required placeholder="SMART СТ"></label>
      <datalist id="task-names">${names.map((n) => `<option value="${esc(n)}">`).join('')}</datalist>
      <div class="two">
        ${numberField('month', 'Ай нөмірі (қазір)', '')}
        <label>Түрі<select name="kind"><option value="week">Апталық</option><option value="month">Айлық</option></select></label>
      </div>
      <fieldset class="weeks"><legend>Апталар</legend>
        ${[1, 2, 3, 4, 5].map((w) => `<label class="wk-opt"><input type="checkbox" name="w${w}" ${w <= 4 ? 'checked' : ''}><span>${w}</span></label>`).join('')}
      </fieldset>
      <div class="two">
        ${numberField('variants', 'Нұсқа саны', 1)}
        ${numberField('questions', '1 нұсқадағы сұрақ', 30, 0)}
      </div>
      ${kzhField(true)}
      <p class="preview"></p>
    </form>
    <div class="dlg-actions">
      <button class="btn ghost" data-dlg="close">Болдырмау</button>
      <button class="btn primary" type="submit" data-dlg="save">Қосу</button>
    </div>`, {
    save: async (f, form) => {
      const plan = planAdd(form);
      if (!plan.rows.length) {
        toast(plan.error || 'Қосатын ештеңе жоқ', 'error');
        return true;
      }
      await S.store.addTasks(plan.rows);
      S.subject = plan.subject;
      await loadAll();
      renderMain();
      toast(`Қосылды: ${plan.names.join(', ')}`, 'praise');
    },
  });

  const form = $('form', d);
  const refresh = () => {
    $('.weeks', form).hidden = form.kind.value === 'month';
    const plan = planAdd(form);
    const el = $('.preview', form);
    el.className = 'preview' + (plan.rows.length ? '' : ' warn');
    el.innerHTML = plan.rows.length
      ? `Қосылады: <b>${plan.names.map(esc).join(', ')}</b>${plan.skipped.length ? `<br><small>Бұрыннан бар: ${plan.skipped.map(esc).join(', ')}</small>` : ''}<br><small>Келесі айларда өзі жалғасады, өшіргенше.</small>`
      : esc(plan.error || '');
  };
  // Бар атауды таңдаса — сол топтың мәндерін толтырамыз
  form.name.addEventListener('change', () => {
    const name = form.name.value.trim().toLowerCase();
    const g = groupsOf(form.subject.value).find((g) => g.name.toLowerCase() === name);
    if (g) {
      form.month.value = g.month;
      form.kind.value = g.monthly ? 'month' : 'week';
      form.variants.value = g.tasks[0].variants;
      form.questions.value = g.tasks[0].questions;
      form.has_kzh.checked = hasKzh(g.tasks[0]);
    } else {
      form.has_kzh.checked = !/quiz/i.test(name);
    }
    refresh();
  });
  form.addEventListener('input', refresh);
  refresh();
}

function planAdd(form) {
  const subject = form.subject.value;
  const name = form.name.value.trim().replace(/\s+/g, ' ');
  const month = parseInt(form.month.value, 10);
  const variants = parseInt(form.variants.value, 10);
  const questions = parseInt(form.questions.value, 10);
  const monthly = form.kind.value === 'month';
  const weeks = monthly ? [null] : [1, 2, 3, 4, 5].filter((w) => form[`w${w}`].checked);
  const plan = { subject, rows: [], names: [], skipped: [], error: '' };
  if (!name) return { ...plan, error: 'Атауын жазыңыз' };
  if (!(month > 0)) return { ...plan, error: 'Ай нөмірін жазыңыз (мысалы 4)' };
  if (!weeks.length) return { ...plan, error: 'Кемінде бір апта таңдаңыз' };
  if (!(variants > 0) || !(questions >= 0)) return { ...plan, error: 'Нұсқа мен сұрақ санын жазыңыз' };

  let order = Math.max(0, ...S.tasks.map((t) => t.sort_order));
  for (const week of weeks) {
    const label = week ? `${name} ${month}.${week}` : `${name} ${month}-АЙ`;
    const exists = S.tasks.some((t) => isVisible(t, S.current) && t.subject === subject
      && t.name.toLowerCase() === name.toLowerCase() && monthOf(t, S.current) === month && t.week === week);
    if (exists) { plan.skipped.push(label); continue; }
    plan.names.push(label);
    plan.rows.push({
      subject, name, week, base_month: month, start_period: S.current,
      variants, questions, has_kzh: form.has_kzh.checked, sort_order: ++order,
    });
  }
  if (!plan.rows.length) plan.error = 'Бұл тапсырмалар бұрыннан бар';
  return plan;
}

function openEditTask(task) {
  const p = progOf(task);
  openDialog(`
    <h2>${esc(fullName(task))}</h2>
    <p class="hint">${SUBJECTS[task.subject]}${p.updated_at ? ` · Соңғы өзгеріс: ${fmtTime(p.updated_at)}` : ''}</p>
    <form class="form">
      <div class="two">
        ${numberField('variants', 'Нұсқа саны', task.variants)}
        ${numberField('questions', '1 нұсқадағы сұрақ', task.questions, 0)}
      </div>
    </form>
    <div class="dlg-actions spread">
      <button class="btn danger-ghost" data-dlg="remove">Өшіру</button>
      <span>
        <button class="btn ghost" data-dlg="close">Жабу</button>
        <button class="btn primary" type="submit" data-dlg="save">Сақтау</button>
      </span>
    </div>`, {
    save: async (f) => {
      await S.store.updateTasks([task.id], { variants: +f.variants, questions: +f.questions });
      await loadAll();
      renderMain();
    },
    remove: () => { setTimeout(() => removeTasks([task], fullName(task))); },
  });
}

function openEditGroup(key) {
  const g = groupsOf(S.subject).find((g) => g.key === key);
  if (!g) return;
  const t0 = g.tasks[0];
  const title = g.monthly ? `${g.name} ${g.month}-АЙ` : `${g.name} ${g.month}.x`;
  openDialog(`
    <h2>${esc(title)}</h2>
    <p class="hint">${g.tasks.length} тапсырма · өзгеріс топтағы барлығына қолданылады</p>
    <form class="form">
      <label>Атауы<input name="name" required value="${esc(g.name)}"></label>
      <div class="two">
        ${numberField('variants', 'Нұсқа саны', t0.variants)}
        ${numberField('questions', '1 нұсқадағы сұрақ', t0.questions, 0)}
      </div>
      ${kzhField(hasKzh(t0))}
    </form>
    <div class="dlg-actions spread">
      <button class="btn danger-ghost" data-dlg="remove">Топты өшіру</button>
      <span>
        <button class="btn ghost" data-dlg="close">Жабу</button>
        <button class="btn primary" type="submit" data-dlg="save">Сақтау</button>
      </span>
    </div>`, {
    save: async (f) => {
      const name = f.name.trim().replace(/\s+/g, ' ');
      await S.store.updateTasks(g.tasks.map((t) => t.id), {
        name, variants: +f.variants, questions: +f.questions, has_kzh: f.has_kzh === 'on',
      });
      await loadAll();
      renderMain();
    },
    remove: () => { setTimeout(() => removeTasks(g.tasks, title)); },
  });
}

async function removeTasks(tasks, title) {
  const ok = await confirmDialog('Өшіру керек пе?',
    `<p><b>${esc(title)}</b>${tasks.length > 1 ? ` (${tasks.length} тапсырма)` : ''} осы айдан бастап шықпайды, келесі айларда да жалғаспайды.</p>
     <p class="hint">Өткен айлардағы тарихы архивте сақталады.</p>`, 'Өшіру', true);
  if (!ok) return;
  try {
    for (const t of tasks) await S.store.removeTask(t.id, S.current);
    await loadAll();
    renderMain();
    toast(`${title} өшірілді`, 'info');
  } catch (err) {
    toast(errorText(err), 'error');
  }
}

// ------------------------------------------------------------ Іске қосу

let subscribed = false;
async function start() {
  if (!S.user) return renderAuth();
  if (!S.user.ready) return renderSetup();
  await loadAll(false);
  renderMain();
  if (!subscribed) {
    subscribed = true;
    S.store.subscribe(S.user.id, scheduleReload);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) scheduleReload(); });
  }
}

(async () => {
  try {
    mountCat();
    S.store = await createStore();
    S.user = await S.store.getUser();
    await start();
  } catch (err) {
    app.innerHTML = `<div class="loading error">Қате: ${esc(errorText(err))}<br><button class="btn primary" onclick="location.reload()">Қайта жүктеу</button></div>`;
  }
})();
