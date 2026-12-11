// Жануар 🐾 — экранның төменгі бұрышында тұрады (мысық, жолбарыс, арыстан, қасқыр, түлкі, панда).
// Көзі саусақ/тінтуірдің соңынан ереді, белгі қойсаң секіреді, ұзақ тыныштықта ұйықтайды.
// Өз бетінше: тұрып жүреді, дыбыс шығарады, қолын жалайды, есінейді, жан-жағына қарайды.
import { petSound, preloadPetSound } from './fun.js?v=6';
import { PETS, sitSvg, walkSvg, petPreview } from './pets.js?v=6';

export { PETS, petPreview };

const SLEEP_AFTER = 60000;
const COMMON_LINES = [
  'Жұмыс істейік пе?',
  'Тағы бір тапсырма?',
  'Сен мықтысың!',
  'Қатемен жұмысты ұмытпа!',
  'Платформаға салдың ба?',
  'Кофе ішпейміз бе?',
];

// ---------------------------------------------------------------- Күй

let el;
let pupils;
let sleepTimer;
let bubbleTimer;
let stateTimer;
let idleTimer;
let busy = false;
let posX = 0;
let petId = readPet();
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];

function readPet() {
  try { return JSON.parse(localStorage.getItem('metodika-pet')) || 'cat'; } catch { return 'cat'; }
}

export function currentPet() {
  return petId;
}

// Мақтаудың алдындағы дыбыс сөзі: "Мяу!", "Ррр!", "Ауу!"...
export function petWord() {
  return (PETS[petId] || PETS.cat).word;
}

export function setPet(id) {
  petId = id;
  try { localStorage.setItem('metodika-pet', JSON.stringify(id)); } catch { /* міндетті емес */ }
  if (!el) return;
  el.hidden = id === 'none';
  if (id === 'none') return;
  drawPet();
  petSound(PETS[id].sound);
  catReact('spin', `Сәлем! Мен — ${PETS[id].name}. Бірге жұмыс істейік!`);
}

function drawPet() {
  const id = PETS[petId] ? petId : 'cat';
  const p = PETS[id];
  el.querySelector('.cat-inner').innerHTML = sitSvg(id) + walkSvg(id);
  el.setAttribute('aria-label', p.name);
  el.dataset.pet = id;
  preloadPetSound(id);
  // Әр жануардың өз өлшемі мен жүрісі
  el.style.setProperty('--size', `${p.size}px`);
  el.style.setProperty('--walk-w', `${p.walkW}px`);
  el.style.setProperty('--leg-dur', `${p.gait.leg}s`);
  el.style.setProperty('--swing', `${p.gait.swing}deg`);
  el.style.setProperty('--bob', `${p.gait.bob}px`);
  pupils = el.querySelector('.pupils');
}

export function mountCat() {
  if (el) return;
  el = document.createElement('div');
  el.className = 'cat';
  el.setAttribute('role', 'button');
  el.innerHTML = '<div class="cat-bubble" hidden></div><div class="cat-z" aria-hidden="true"><span>z</span><span>z</span><span>Z</span></div><div class="cat-inner"></div>';
  document.body.append(el);
  el.hidden = petId === 'none';
  drawPet();

  el.addEventListener('click', () => {
    if (busy) return;
    wake();
    const p = PETS[petId] || PETS.cat;
    petSound(p.sound);
    catReact('jump', `${p.word}! ${pickOne([...p.lines, ...COMMON_LINES])}`);
  });

  // Көзі саусақтың/тінтуірдің соңынан ереді
  window.addEventListener('pointermove', (e) => { look(e.clientX, e.clientY); wake(); }, { passive: true });
  window.addEventListener('pointerdown', (e) => { look(e.clientX, e.clientY); wake(); }, { passive: true });
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', () => { if (posX > maxX()) walkTo(0); });
  wake();
  scheduleIdle();
}

function look(x, y) {
  if (el.hidden || el.classList.contains('walking')) return;
  const r = el.querySelector('.cat-svg').getBoundingClientRect();
  if (!r.width) return;
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height * 0.38;
  const dx = x - cx;
  const dy = y - cy;
  const d = Math.hypot(dx, dy) || 1;
  const k = Math.min(1, d / 200);
  setPupils((dx / d) * 2.6 * k, (dy / d) * 2.6 * k);
}

function setPupils(x, y) {
  pupils?.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
}

function wake() {
  if (!el || el.hidden) return;
  if (el.classList.contains('sleep')) {
    el.classList.remove('sleep');
    catReact('jump', 'А? Мен ұйықтаған жоқпын!');
  }
  clearTimeout(sleepTimer);
  sleepTimer = setTimeout(() => { if (!busy) el.classList.add('sleep'); }, SLEEP_AFTER);
}

// kind: 'jump' (қуанып секіреді) | 'spin' (айналып секіреді) | 'sad' (сәл мұңаяды)
export function catReact(kind = 'jump', text = '') {
  if (!el || el.hidden) return;
  clearTimeout(sleepTimer);
  el.classList.remove('sleep');
  sleepTimer = setTimeout(() => { if (!busy) el.classList.add('sleep'); }, SLEEP_AFTER);

  el.classList.remove('jump', 'spin', 'happy', 'sad', 'lick', 'meow', 'yawn');
  void el.offsetWidth; // анимацияны қайта бастау үшін
  if (kind === 'sad') el.classList.add('sad');
  else el.classList.add(kind, 'happy');
  clearTimeout(stateTimer);
  stateTimer = setTimeout(() => el.classList.remove('jump', 'spin', 'happy', 'sad'), kind === 'spin' ? 1400 : 1100);

  if (text) say(text);
}

export function say(text, ms = 2200) {
  const b = el.querySelector('.cat-bubble');
  b.textContent = text;
  b.hidden = false;
  b.classList.remove('show');
  void b.offsetWidth;
  b.classList.add('show');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => { b.hidden = true; }, ms);
}

// ---------------------------------------------------------------- Өз бетінше әрекеттер

function scheduleIdle() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(doIdle, 9000 + Math.random() * 12000);
}

function canAct() {
  return !busy && !el.hidden && !document.hidden && !el.classList.contains('sleep')
    && !el.classList.contains('jump') && !el.classList.contains('spin')
    && !document.querySelector('dialog[open]');
}

async function doIdle() {
  if (canAct()) {
    const acts = [
      [walkAround, reduced ? 0 : 3],
      [lickPaw, 3],
      [lookAround, 2],
      [voiceIdle, 1.5],
      [yawn, 1],
    ];
    const total = acts.reduce((a, [, w]) => a + w, 0);
    let r = Math.random() * total;
    const act = acts.find(([, w]) => (r -= w) < 0)?.[0] || lookAround;
    busy = true;
    try { await act(); } finally { busy = false; }
  }
  scheduleIdle();
}

const maxX = () => Math.max(0, window.innerWidth - 220);

async function walkAround() {
  // Үйде тұрса — оңға қарай жүреді, алыста тұрса — үйге қайтады
  const target = posX > 40 ? 0 : Math.round(maxX() * (0.35 + Math.random() * 0.65));
  await walkTo(target);
  if (target > 0 && Math.random() < 0.5) say(pickOne(['Мұнда да жайлы екен', 'Не істеп жатырсың?', 'Қыдырып жүрмін...']), 1800);
}

async function walkTo(x) {
  const dist = Math.abs(x - posX);
  if (dist < 30) return;
  const secs = dist / (PETS[petId] || PETS.cat).gait.speed;
  el.classList.toggle('face-left', x < posX);
  el.classList.add('walking');
  el.style.transition = `transform ${secs}s linear`;
  el.style.transform = `translateX(${x}px)`;
  await wait(secs * 1000);
  el.classList.remove('walking', 'face-left');
  posX = x;
  el.classList.toggle('far', posX > window.innerWidth / 2 - 60);
}

async function lickPaw() {
  el.classList.add('lick');
  await wait(2600);
  el.classList.remove('lick');
}

async function lookAround() {
  for (const [x, y] of [[-2.6, 0], [-2.6, 0], [2.6, 0], [2.6, 0], [0, -2], [0, 0]]) {
    setPupils(x, y);
    await wait(380);
  }
}

async function voiceIdle() {
  const p = PETS[petId] || PETS.cat;
  el.classList.add('meow');
  petSound(p.sound);
  const long = { Мяу: 'Мяяу?', Ррр: 'Ррррр!', Ауу: 'Ауууууу!', Тяф: 'Тяф-тяф!', Хрум: 'Хрум-хрум...' }[p.word] || `${p.word}!`;
  say(pickOne([`${p.word}!`, long]), 1500);
  await wait(p.sound === 'howl' ? 1400 : 900);
  el.classList.remove('meow');
}

async function yawn() {
  el.classList.add('yawn');
  await wait(1800);
  el.classList.remove('yawn');
}
