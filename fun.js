// Қызықты нәрселер: сәлемдесу, көңіл-күй, деңгей, бейдждер, комбо, дыбыс, конфетти.
// Бейдждер мен дыбыс баптауы осы құрылғыда (localStorage) сақталады.

const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem('metodika-' + key)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('metodika-' + key, JSON.stringify(value)); } catch { /* міндетті емес */ }
  },
};

export const PRAISE = [
  'Молодец! 🎉', 'Жарайсың! 💪', 'Керемет! ⭐', 'Тамаша! 👏', 'Супер! 🔥', 'Мықтысың! 🚀',
  'Әдіскер-ниндзя! 🥷', 'Бір тапсырма — бір жеңіс! 🏅', 'Осылай жалғастыр! ✨', 'Жарайсың, батыр! 🦸',
  'Класс! 😎', 'Қарқын керемет! ⚡',
];

const PROVERBS = [
  'Білім — таусылмас қазына.',
  'Еңбек етсең ерінбей, тояды қарның тіленбей.',
  'Бүгінгі жұмысты ертеңге қалдырма.',
  'Оқу — инемен құдық қазғандай.',
  'Ұстазы жақсының ұстамы жақсы.',
  'Талап бар жерде табыс бар.',
  'Көп жасаған білмейді, көпті көрген біледі.',
  'Бірлік бар жерде тірлік бар.',
  'Шебердің қолы ортақ.',
  'Ерінбеген етікші болады.',
  'Білімдіге дүние жарық.',
  'Өнер алды — қызыл тіл.',
  'Жалқаулық жаныңа жау.',
  'Ынталы жетер мұратқа.',
];

const LEVELS = [
  { xp: 0, name: 'Жаңа бастаушы', icon: '🌱' },
  { xp: 60, name: 'Ізденуші', icon: '🔍' },
  { xp: 150, name: 'Әдіскер', icon: '📘' },
  { xp: 300, name: 'Шебер', icon: '🛠️' },
  { xp: 480, name: 'Сарапшы', icon: '🎓' },
  { xp: 650, name: 'Легенда', icon: '🏆' },
];

const MOODS = [
  { upTo: 0, icon: '😴', text: 'Әлі ұйқыда... Бастайық па?' },
  { upTo: 24, icon: '☕', text: 'Кофе ішіп, бастадық!' },
  { upTo: 49, icon: '🙂', text: 'Жақсы қарқын, жалғастыр!' },
  { upTo: 74, icon: '😎', text: 'Жартысынан астық, жарайсың!' },
  { upTo: 99, icon: '🔥', text: 'Финишке аз қалды!' },
  { upTo: 100, icon: '🏆', text: 'Бәрі дайын! Демалуға болады 🌴' },
];

// ---------------------------------------------------------------- Сәлемдесу карточкасы

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h < 5) return 'Қайырлы түн 🌙';
  if (h < 12) return 'Қайырлы таң ☀️';
  if (h < 18) return 'Қайырлы күн 🌤️';
  return 'Қайырлы кеш 🌆';
}

export function moodOf(pct) {
  return MOODS.find((m) => pct <= m.upTo) || MOODS[MOODS.length - 1];
}

const MONTHS_TO = ['Қаңтарға', 'Ақпанға', 'Наурызға', 'Сәуірге', 'Мамырға', 'Маусымға', 'Шілдеге', 'Тамызға', 'Қыркүйекке', 'Қазанға', 'Қарашаға', 'Желтоқсанға'];
const MONTHS_OF = ['Қаңтардың', 'Ақпанның', 'Наурыздың', 'Сәуірдің', 'Мамырдың', 'Маусымның', 'Шілденің', 'Тамыздың', 'Қыркүйектің', 'Қазанның', 'Қарашаның', 'Желтоқсанның'];

// Материалдар алдын ала жасалады: қазанның материалы — қыркүйекте.
// Ай басталмаса — "Қазанға дейін N күн", басталса — "Қазанның бітуіне N күн".
export function deadlineText(year, month, now = new Date()) {
  const DAY = 86400000;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start = new Date(year, month, 1);
  if (today < start) {
    const left = Math.round((start - today) / DAY);
    if (left === 1) return { text: `Ертең — ${MONTHS_TO[month].replace(/(ға|ге|қа|ке)$/, '')}! ⏰`, urgent: true };
    return { text: `${MONTHS_TO[month]} дейін ${left} күн қалды ⏳`, urgent: left <= 3 };
  }
  const left = Math.round((new Date(year, month + 1, 0) - today) / DAY);
  if (left < 0) return null;
  if (left === 0) return { text: `Бүгін ${MONTHS_OF[month].toLowerCase()} соңғы күні! ⏰`, urgent: true };
  return { text: `${MONTHS_OF[month]} бітуіне ${left} күн қалды ⏳`, urgent: left <= 3 };
}

export function proverbOfDay(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  const day = Math.floor((date - start) / 86400000);
  return PROVERBS[day % PROVERBS.length];
}

// ---------------------------------------------------------------- Деңгей

export function xpOf(stats) {
  return stats.ready * 10 + stats.kzh * 5 + stats.pf * 5;
}

export function levelOf(xp) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  return {
    index: i + 1,
    ...cur,
    next,
    pct: next ? Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100) : 100,
  };
}

// ---------------------------------------------------------------- Бейдждер

export const BADGES = [
  { id: 'first', icon: '👣', name: 'Алғашқы қадам', desc: 'Алғашқы белгіні қойдың' },
  { id: 'half', icon: '🌓', name: 'Жарты жол', desc: 'Айдың жартысы дайын' },
  { id: 'full', icon: '🏆', name: 'Ай чемпионы', desc: 'Айдың бәрі толық бітті' },
  { id: 'combo5', icon: '⚡', name: 'Жылдам қол', desc: 'Бір минутта 5 белгі' },
  { id: 'night', icon: '🦉', name: 'Түнгі үкі', desc: 'Түнгі 23:00-ден кейін жұмыс' },
  { id: 'early', icon: '🐤', name: 'Ерте тұрған құс', desc: 'Таңғы 8:00-ге дейін жұмыс' },
  { id: 'weekend', icon: '🦸', name: 'Демалыссыз батыр', desc: 'Демалыс күні жұмыс' },
  { id: 'kzh10', icon: '✍️', name: 'Қатесіз әлем', desc: 'Бір айда 10 қатемен жұмыс' },
  { id: 'pf10', icon: '📤', name: 'Платформа патшасы', desc: 'Бір айда 10 тапсырма платформада' },
  { id: 'line:SMART', icon: '🎯', name: 'SMART шебері', desc: 'SMART бөлімі толық бітті' },
  { id: 'line:SMART PRO', icon: '💎', name: 'PRO деңгей', desc: 'SMART PRO бөлімі толық бітті' },
  { id: 'line:JUNIOR', icon: '🧸', name: 'Кішкентайлардың досы', desc: 'JUNIOR бөлімі толық бітті' },
];

export function badgesFor(userId) {
  return store.get('badges-' + userId, {});
}

// ctx: { userId, all (stats), lines: [{line, done}], combo }
// Жаңадан ашылған бейдждерді қайтарады.
export function checkBadges(ctx) {
  const got = badgesFor(ctx.userId);
  const now = new Date();
  const h = now.getHours();
  const earned = [];
  const give = (id) => {
    if (got[id] || !BADGES.some((b) => b.id === id)) return;
    got[id] = now.toISOString();
    earned.push(BADGES.find((b) => b.id === id));
  };
  give('first');
  if (ctx.all.bn && ctx.all.ready / ctx.all.bn >= 0.5) give('half');
  if (ctx.all.n && ctx.all.complete === ctx.all.n) give('full');
  if (ctx.combo >= 5) give('combo5');
  if (h >= 23 || h < 4) give('night');
  if (h >= 5 && h < 8) give('early');
  if (now.getDay() === 0 || now.getDay() === 6) give('weekend');
  if (ctx.all.kzh >= 10) give('kzh10');
  if (ctx.all.pf >= 10) give('pf10');
  for (const l of ctx.lines) if (l.done) give('line:' + l.line);
  if (earned.length) store.set('badges-' + ctx.userId, got);
  return earned;
}

// ---------------------------------------------------------------- Комбо

let recent = [];
export function comboTick() {
  const now = Date.now();
  recent = recent.filter((t) => now - t < 60000);
  recent.push(now);
  // "Қатарынан" = әр белгі алдыңғысынан 8 секундтан кейін емес
  let streak = 1;
  for (let i = recent.length - 1; i > 0 && recent[i] - recent[i - 1] < 8000; i--) streak++;
  return { streak, perMinute: recent.length };
}

// ---------------------------------------------------------------- Дыбыс пен діріл

export function soundOn() {
  return store.get('sound', true);
}
export function setSound(on) {
  store.set('sound', on);
}

let ctx;
function tone(freq, start, dur, gain = 0.08, type = 'sine') {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.02);
}

export function play(kind) {
  if (!soundOn()) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    if (kind === 'tick') {
      tone(880, 0, 0.09);
      tone(1320, 0.06, 0.12, 0.06);
    } else if (kind === 'complete') {
      [523, 659, 784].forEach((f, i) => tone(f, i * 0.08, 0.18));
    } else if (kind === 'fanfare') {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 0.09, 'triangle'));
      tone(1047, 0.5, 0.6, 0.07, 'triangle');
    } else if (kind === 'untick') {
      tone(440, 0, 0.08, 0.04);
    }
  } catch { /* дыбыс міндетті емес */ }
}

export function buzz(ms = 12) {
  // Браузер тек адам шын басқаннан кейін дірілдетуге рұқсат береді
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try { navigator.vibrate?.(ms); } catch { /* жоқ болса — жоқ */ }
}

// Жануарлардың нақты жазылған дауыстары (Wikimedia Commons, авторлары — sounds/CREDITS.txt).
// Жасанды (синтез) жануар дауысы жоқ: жазба ойнамаса — үнсіз қалады.
const PET_FILES = ['cat', 'tiger', 'lion', 'wolf', 'fox', 'panda'];
const VOLUME = { lion: 0.45, wolf: 0.6, tiger: 0.65, cat: 0.7, fox: 0.85, panda: 0.85 };
const clips = {};
let lastVoice = 0;

// short — 1,1 секундтан кейін баяу сөнеді; throttle — осы мс ішінде қайталанбайды.
// Дауыс шықса true қайтарады.
export function petSound(kind = 'cat', { short = false, throttle = 0 } = {}) {
  if (!soundOn() || !PET_FILES.includes(kind)) return false;
  const now = Date.now();
  if (throttle && now - lastVoice < throttle) return false;
  lastVoice = now;
  try {
    const a = clips[kind] ||= Object.assign(new Audio(`sounds/${kind}.m4a?v=2`), { preload: 'auto' });
    clearTimeout(a.stopTimer);
    clearInterval(a.fadeTimer);
    a.volume = VOLUME[kind];
    a.currentTime = 0;
    a.play().catch(() => {});
    if (short) {
      a.stopTimer = setTimeout(() => {
        a.fadeTimer = setInterval(() => {
          a.volume = Math.max(0, a.volume - 0.08);
          if (a.volume <= 0) { clearInterval(a.fadeTimer); a.pause(); }
        }, 30);
      }, 1100);
    }
    return true;
  } catch {
    return false;
  }
}

// Дыбыс жүктелуі кешікпес үшін таңдалған жануардың дауысын алдын ала жүктейміз
export function preloadPetSound(kind) {
  if (!PET_FILES.includes(kind) || clips[kind]) return;
  clips[kind] = Object.assign(new Audio(`sounds/${kind}.m4a?v=2`), { preload: 'auto' });
}

// ---------------------------------------------------------------- Конфетти

const base = { disableForReducedMotion: true, zIndex: 1000 };

export function confettiSmall() {
  window.confetti?.({ ...base, particleCount: 60, spread: 65, startVelocity: 35, origin: { y: 0.75 } });
}

export function confettiEmoji(emojis = ['📚', '✏️', '⭐']) {
  const c = window.confetti;
  if (!c) return;
  if (!c.shapeFromText) return c({ ...base, particleCount: 120, spread: 100, origin: { y: 0.6 } });
  const shapes = emojis.map((text) => c.shapeFromText({ text, scalar: 2 }));
  c({ ...base, shapes, scalar: 2, particleCount: 40, spread: 90, startVelocity: 38, origin: { y: 0.7 } });
  c({ ...base, particleCount: 80, spread: 100, origin: { y: 0.65 } });
}

export function confettiRain(ms = 2500) {
  const c = window.confetti;
  if (!c) return;
  const end = Date.now() + ms;
  (function frame() {
    c({ ...base, particleCount: 4, angle: 60, spread: 55, origin: { x: 0, y: 0.7 } });
    c({ ...base, particleCount: 4, angle: 120, spread: 55, origin: { x: 1, y: 0.7 } });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}
