// Жануарлардың суреттері — шынайырақ стиль: табиғи пропорция, көлемді жүн (градиент), бадам көз, жолақтар.
// sit — алдынан қарап отырған кейпі (көз, ауыз, жалау күйлерімен), walk — бүйірінен жүріп бара жатқан кейпі.
// Класс атаулары (.eyes-open, .pupils, .leg.l1/.l2, .walk-body ...) cat.js пен style.css-те қолданылады.

const EYE = '#1b120c';

export const PETS = {
  cat: {
    name: 'Мысық', word: 'Мяу', sound: 'cat', size: 92, walkW: 128,
    gait: { speed: 75, leg: 0.42, swing: 22, bob: -2 },
    fur: '#e2964f', light: '#f7c995', shade: '#ad5f28', stripe: '#9c4f1d', white: '#fbf2e6',
    inner: '#e7a49b', nose: '#d4837b', paw: '#f6e4cf', iris: ['#e6dc6a', '#86901f'], slit: true,
    lines: ['Мырр... Мен осындамын', 'Мені сипап қойдың ба? Мырр', 'Мяу! Балық бар ма?'],
  },
  tiger: {
    name: 'Жолбарыс', word: 'Ррр', sound: 'tiger', size: 102, walkW: 152,
    gait: { speed: 58, leg: 0.62, swing: 17, bob: -1.5 },
    fur: '#e8892e', light: '#f9b862', shade: '#a2501a', stripe: '#22160f', white: '#fbf6ee',
    inner: '#f1e8dc', nose: '#c87a6e', paw: '#fbf3e7', iris: ['#f3cc55', '#ad7712'],
    lines: ['Ррр! Мен жолақты батырмын', 'Жолбарыс ешқашан берілмейді!', 'Ррр... тапсырмаларды жеп қоямын!'],
  },
  lion: {
    name: 'Арыстан', word: 'Ррр', sound: 'lion', size: 106, walkW: 154,
    gait: { speed: 52, leg: 0.68, swing: 16, bob: -1.5 },
    fur: '#d6a55f', light: '#efcf96', shade: '#9e6d34', white: '#f6e8cc', inner: '#e9c48e',
    nose: '#7a4a3a', paw: '#e8c487', iris: ['#eabd4f', '#986712'],
    mane: ['#7d4719', '#a9682a', '#c98c43'],
    lines: ['Ррр! Мен — әдістеме патшасымын', 'Патша ешқашан кешікпейді!', 'Айбатты жұмыс, айбатты нәтиже!'],
  },
  wolf: {
    name: 'Қасқыр', word: 'Ауу', sound: 'wolf', size: 98, walkW: 146,
    gait: { speed: 90, leg: 0.36, swing: 24, bob: -2.5 },
    fur: '#8e8d89', light: '#c9c7c1', shade: '#54524e', dark: '#3b3936', white: '#f0ece4',
    inner: '#e6e0d6', nose: '#1a1a1a', paw: '#d9d5cd', iris: ['#f2c94f', '#b2811a'],
    lines: ['Ауууу! Айға қарап жұмыс істейміз', 'Қасқыр жалғыз жүрмейді — мен сенімен!', 'Ауу! Командамыз мықты'],
  },
  fox: {
    name: 'Түлкі', word: 'Тяф', sound: 'fox', size: 90, walkW: 132,
    gait: { speed: 100, leg: 0.28, swing: 24, bob: -2 },
    fur: '#d8692b', light: '#f3a05a', shade: '#963f14', dark: '#2a1a12', white: '#fbf6ef',
    inner: '#f4e6d8', nose: '#1c1410', paw: '#2a1a12', iris: ['#f2b947', '#a6620f'], slit: true,
    lines: ['Тяф! Мен айлакермін', 'Түлкі бәрін біледі!', 'Тяф-тяф! Бір тапсырма қалды ма?'],
  },
  panda: {
    name: 'Панда', word: 'Хрум', sound: 'panda', size: 102, walkW: 140,
    gait: { speed: 38, leg: 0.52, swing: 12, bob: -1, waddle: true },
    fur: '#f1eee6', light: '#ffffff', shade: '#c9c3b6', dark: '#1f1f1f', dark2: '#454545',
    nose: '#141414', paw: '#1f1f1f', iris: ['#6b4a35', '#2a1a10'],
    lines: ['Хрум-хрум... бамбук бар ма?', 'Панда асықпайды, бірақ бітіреді!', 'Ммм... жұмыс па? Жарайды'],
  },
};

// ---------------------------------------------------------------- Көмекшілер

const f = (n) => +n.toFixed(2);
const mirror = (inner) => `<g transform="matrix(-1 0 0 1 120 0)">${inner}</g>`;

function rng(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// Көлем беретін радиал градиент: жарық жоғарыдан-солдан түседі
const shadeGrad = (id, p, { light = p.light, base = p.fur, dark = p.shade, cx = 0.4, cy = 0.28, r = 0.85, user = false } = {}) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}"${user ? ' gradientUnits="userSpaceOnUse"' : ''}><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${base}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`;

// Жиектегі жүн талшықтары: эллипс бойымен сыртқа қарай қысқа сызықтар
function fur(cx, cy, rx, ry, a0, a1, n, len, color, w = 1.3, seed = 7) {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * (i + r() * 0.6)) / n;
    const x = cx + rx * Math.cos(a);
    const y = cy + ry * Math.sin(a);
    const l = len * (0.6 + r() * 0.7);
    const b = a + (r() - 0.5) * 0.5;
    d += `M${f(x)} ${f(y)}l${f(Math.cos(b) * l)} ${f(Math.sin(b) * l)}`;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
}

// Арыстан жалы: үшкір шоқтар шеңбері
function tufts(cx, cy, rx, ry, len, n, color, seed, rot = 0) {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * Math.PI * 2 + (r() - 0.5) * 0.2;
    const h = (Math.PI / n) * 1.25;
    const p = (t, k = 1) => [f(cx + rx * k * Math.cos(t)), f(cy + ry * k * Math.sin(t))];
    const [x1, y1] = p(a - h);
    const [x2, y2] = p(a + h);
    const L = 1 + (len * (0.7 + r() * 0.6)) / rx;
    const [tx, ty] = p(a + (r() - 0.5) * 0.25, L);
    d += `M${x1} ${y1}Q${p(a - h * 0.3, (1 + L) / 2).join(' ')} ${tx} ${ty}Q${p(a + h * 0.3, (1 + L) / 2).join(' ')} ${x2} ${y2}Z`;
  }
  return `<path d="${d}" fill="${color}" stroke="${color}" stroke-width="1.5" stroke-linejoin="round"/>`;
}

// Бадам пішінді көз; t > 0 — сыртқы (сол) бұрышы жоғары
function almond(cx, cy, w, h, t) {
  const lx = cx - w / 2;
  const rx = cx + w / 2;
  return `M${f(lx)} ${f(cy - t)}C${f(lx + w * 0.22)} ${f(cy - h * 0.62)} ${f(rx - w * 0.28)} ${f(cy - h * 0.58)} ${f(rx)} ${f(cy + t)}`
    + `C${f(rx - w * 0.22)} ${f(cy + h * 0.6)} ${f(lx + w * 0.28)} ${f(cy + h * 0.62)} ${f(lx)} ${f(cy - t)}Z`;
}

// Алдынан қараған екі көз (қарашықтар бір .pupils тобында — cat.js оларды жылжытады)
function eyes(u, p, { y = 44, dx = 12, w = 13, h = 9, t = 1.4, lid = EYE } = {}) {
  const L = 60 - dx;
  const R = 60 + dx;
  const al = almond(L, y, w, h, t);
  const ar = almond(R, y, w, h, -t);
  const pupil = (cx) => (p.slit
    ? `<ellipse cx="${f(cx)}" cy="${f(y)}" rx="${f(w * 0.09)}" ry="${f(h * 0.43)}" fill="${EYE}"/>`
    : `<circle cx="${f(cx)}" cy="${f(y)}" r="${f(h * 0.3)}" fill="${EYE}"/>`);
  const shine = (cx) => `<circle cx="${f(cx + w * 0.14)}" cy="${f(y - h * 0.2)}" r="${f(h * 0.12)}" fill="#fff" opacity=".9"/>`;
  const closed = (k) => [L, R].map((cx) => `M${f(cx - w / 2)} ${f(y)}Q${f(cx)} ${f(y + h * k)} ${f(cx + w / 2)} ${f(y)}`).join('');
  return `
    <defs>
      <radialGradient id="${u}-iris" cx=".5" cy=".45" r=".62"><stop offset="0" stop-color="${p.iris[0]}"/><stop offset=".78" stop-color="${p.iris[1]}"/><stop offset="1" stop-color="#2f220f"/></radialGradient>
      <clipPath id="${u}-eye"><path d="${al}"/><path d="${ar}"/></clipPath>
    </defs>
    <g class="eyes-open">
      <path d="${al}" fill="url(#${u}-iris)"/><path d="${ar}" fill="url(#${u}-iris)"/>
      <g clip-path="url(#${u}-eye)">
        <g class="pupils">${pupil(L)}${pupil(R)}${shine(L)}${shine(R)}</g>
        <path d="${al}${ar}" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="2.6"/>
      </g>
      <path d="${al}" fill="none" stroke="${EYE}" stroke-width="1.3"/><path d="${ar}" fill="none" stroke="${EYE}" stroke-width="1.3"/>
    </g>
    <g class="eyes-happy"><path d="${closed(-0.55)}" stroke="${lid}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>
    <g class="eyes-sleep"><path d="${closed(0.3)}" stroke="${lid}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`;
}

// Мысық тұқымдас тұмсық: мұрт жастықшалары, қызғылт мұрын, «у» ауыз
function felineMuzzle(p, { y = 54, pad = p.white, whisker = '#fffaf2', wide = 1 } = {}) {
  const px = 4.7 * wide;
  const dots = [-1, 1].map((s) => [0, 1, 2].map((i) =>
    `<circle cx="${f(60 + s * (px + 0.6 + i * 1.6))}" cy="${f(y + 5.4 + (i % 2) * 1.5)}" r=".45" fill="${EYE}" opacity=".35"/>`).join('')).join('');
  const wh = [[-1.5, -2.5], [0, 2], [1.5, 7]].map(([dy, ey]) =>
    `M${f(60 - px - 4)} ${f(y + 6 + dy)}C${f(60 - px - 14)} ${f(y + 4 + dy)} ${f(60 - px - 24)} ${f(y + 4 + ey * 0.6)} ${f(60 - px - 36)} ${f(y + 5 + ey)}`).join('');
  return `
    <ellipse cx="${f(60 - px)}" cy="${f(y + 6.2)}" rx="${f(5.6 * wide)}" ry="4.3" fill="${pad}"/>
    <ellipse cx="${f(60 + px)}" cy="${f(y + 6.2)}" rx="${f(5.6 * wide)}" ry="4.3" fill="${pad}"/>
    <ellipse cx="60" cy="${f(y + 11.4)}" rx="4.3" ry="2.5" fill="${pad}"/>${dots}
    <path d="M55.8 ${y}C57.5 ${f(y - 0.9)} 62.5 ${f(y - 0.9)} 64.2 ${y}C63.6 ${f(y + 1.8)} 61.6 ${f(y + 3.6)} 60 ${f(y + 4)}C58.4 ${f(y + 3.6)} 56.4 ${f(y + 1.8)} 55.8 ${y}Z" fill="${p.nose}"/>
    <ellipse cx="58.8" cy="${f(y + 0.8)}" rx="1.6" ry=".7" fill="#fff" opacity=".35"/>
    <path class="mouth" d="M60 ${f(y + 4)}V${f(y + 6.3)}M60 ${f(y + 6.3)}C58.6 ${f(y + 8.4)} 56.2 ${f(y + 8.6)} 54.6 ${f(y + 7.4)}M60 ${f(y + 6.3)}C61.4 ${f(y + 8.4)} 63.8 ${f(y + 8.6)} 65.4 ${f(y + 7.4)}" stroke="${EYE}" stroke-width="1.15" fill="none" stroke-linecap="round"/>
    <ellipse class="mouth-open" cx="60" cy="${f(y + 9.3)}" rx="3.3" ry="3.8" fill="#4a171c"/>
    <ellipse class="tongue" cx="60" cy="${f(y + 10.9)}" rx="2.3" ry="1.7" fill="#d86a7a"/>
    <g opacity=".95"><path d="${wh}" stroke="#5a4636" stroke-opacity=".35" stroke-width="1.1" fill="none" transform="translate(0 .5)"/><path d="${wh}" stroke="${whisker}" stroke-width=".75" fill="none"/></g>
    ${mirror(`<g opacity=".95"><path d="${wh}" stroke="#5a4636" stroke-opacity=".35" stroke-width="1.1" fill="none" transform="translate(0 .5)"/><path d="${wh}" stroke="${whisker}" stroke-width=".75" fill="none"/></g>`)}`;
}

// Ит тұқымдас тұмсық: қара сопақ мұрын, ұзын ауыз сызығы
function canineMuzzle(p, { y = 57, w = 12 } = {}) {
  const h = w / 2;
  return `
    <path d="M${f(60 - h)} ${y}C${f(60 - h + 1.5)} ${f(y - 2)} ${f(60 + h - 1.5)} ${f(y - 2)} ${f(60 + h)} ${y}C${f(60 + h)} ${f(y + 3)} ${f(60 + h * 0.4)} ${f(y + 5.5)} 60 ${f(y + 5.5)}C${f(60 - h * 0.4)} ${f(y + 5.5)} ${f(60 - h)} ${f(y + 3)} ${f(60 - h)} ${y}Z" fill="${p.nose}"/>
    <ellipse cx="${f(60 - h * 0.42)}" cy="${f(y + 1.6)}" rx="1.1" ry=".7" fill="#000" opacity=".7"/><ellipse cx="${f(60 + h * 0.42)}" cy="${f(y + 1.6)}" rx="1.1" ry=".7" fill="#000" opacity=".7"/>
    <ellipse cx="${f(60 - 1.5)}" cy="${f(y - 0.6)}" rx="2.2" ry=".8" fill="#fff" opacity=".35"/>
    <path class="mouth" d="M60 ${f(y + 5.5)}V${f(y + 8.3)}M60 ${f(y + 8.3)}C57.5 ${f(y + 10.3)} 54 ${f(y + 9.8)} 51.5 ${f(y + 8)}M60 ${f(y + 8.3)}C62.5 ${f(y + 10.3)} 66 ${f(y + 9.8)} 68.5 ${f(y + 8)}" stroke="${EYE}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <ellipse class="mouth-open" cx="60" cy="${f(y + 11)}" rx="3.8" ry="4" fill="#4a171c"/>
    <ellipse class="tongue" cx="60" cy="${f(y + 12.8)}" rx="2.6" ry="1.9" fill="#d86a7a"/>`;
}

const lickPaw = (fill, line) => `<g class="lick-paw"><ellipse cx="67" cy="68" rx="8" ry="6.4" fill="${fill}"/>
  <path d="M63.5 65 v2.6 M67 64.3 v3 M70.5 65 v2.6" stroke="${line}" stroke-width="1" stroke-linecap="round" opacity=".6"/></g>`;
const paw = (cx, fill, line, cls = '') => `<g${cls ? ` class="${cls}"` : ''}><ellipse cx="${cx}" cy="116.5" rx="7.2" ry="4.4" fill="${fill}"/>
  <path d="M${cx - 2.6} 115 v2.6 M${cx} 114.5 v3 M${cx + 2.6} 115 v2.6" stroke="${line}" stroke-width=".9" stroke-linecap="round" opacity=".55"/></g>`;
const sitWrap = (inner) => `<svg class="cat-svg" viewBox="0 0 120 120" aria-hidden="true">${inner}</svg>`;

// ---------------------------------------------------------------- Отырған кейпі (алдынан)

const SIT = {
  cat: (p) => {
    const u = 'cat-s';
    const ear = `<path d="M34 38C32 25 33 14 36 7C43 10 50 16 55 25Z" fill="url(#${u}-h)"/>
      <path d="M38.5 32C37.5 24 38 18 40 13C44 15.5 48 19.5 51 25C46 26.5 42 29 38.5 32Z" fill="${p.inner}"/>
      <path d="M40 29l5-7M42 30l6-6M39.5 25l3-8" stroke="#fff" stroke-width=".8" opacity=".75" stroke-linecap="round"/>`;
    const cheek = `<path d="M34 47C38 47 41 48 44 50.5M35 52.5C39 52.5 42 53.5 44.5 55.5M37 58C40 58 42 59 44 60.5" stroke="${p.stripe}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".7"/>`;
    const leg = `<path d="M44 94C43 104 43 111 44 116L54 116C55 110 55 102 54 94Z" fill="url(#${u}-b)"/>
      <path d="M44.6 101h5.4M44.2 107h5.6" stroke="${p.stripe}" stroke-width="1.7" stroke-linecap="round" opacity=".45"/>`;
    return sitWrap(`
    <defs>${shadeGrad(`${u}-b`, p)}${shadeGrad(`${u}-h`, p, { cx: 0.45, cy: 0.3, r: 0.75 })}</defs>
    <g class="cat-tail">
      <path d="M86 113C102 116 112 106 110 93C109 86 103 82 98 85" stroke="${p.fur}" stroke-width="8.5" fill="none" stroke-linecap="round"/>
      <path d="M86 113C102 116 112 106 110 93C109 86 103 82 98 85" stroke="${p.stripe}" stroke-width="8.5" fill="none" stroke-dasharray="2.4 5.6" opacity=".55"/>
    </g>
    <g class="cat-body">
      <path d="M24 120C21 104 28 90 40 86C47 84 51 89 52 96L68 96C69 89 73 84 80 86C92 90 99 104 96 120Z" fill="url(#${u}-b)"/>
      <path d="M29 100C33 98 37 99 40 102M27 108C32 106 36 107 39 110M91 100C87 98 83 99 80 102M93 108C88 106 84 107 81 110" stroke="${p.stripe}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".5"/>
      <path d="M41 120C38 102 41 84 47 74C51 67 69 67 73 74C79 84 82 102 79 120Z" fill="url(#${u}-b)"/>
      <path d="M50 74C53 82 55 92 54 104C57 106 63 106 66 104C65 92 67 82 70 74C66 77 54 77 50 74Z" fill="${p.white}"/>
      ${fur(60, 88, 7, 14, -0.3, Math.PI + 0.3, 12, 2.2, p.white, 1.1, 3)}
      ${leg}${mirror(leg)}
      ${paw(49, p.paw, p.shade)}${paw(71, p.paw, p.shade, 'paw-r')}
    </g>
    <g class="cat-head">
      ${ear}${mirror(ear)}
      <path d="M60 21C76 21 88 31 88 46C88 52 86 57 83 61C86 62 88 64 89 66C84 66 81 66 78 66C73 71 66 73 60 73C54 73 47 71 42 66C39 66 36 66 31 66C32 64 34 62 37 61C34 57 32 52 32 46C32 31 44 21 60 21Z" fill="url(#${u}-h)"/>
      ${fur(60, 47, 27, 24, 0.15 * Math.PI, 0.85 * Math.PI, 16, 2.6, p.fur, 1.3, 11)}
      <path d="M52 30C53 33 53 35 52 37.5M57 27C58 31 58 34 57 37M63 27C62 31 62 34 63 37M68 30C67 33 67 35 68 37.5" stroke="${p.stripe}" stroke-width="1.9" fill="none" stroke-linecap="round" opacity=".7"/>
      ${cheek}${mirror(cheek)}
      <path d="M49 56C49 51.5 54 49.5 60 50C66 49.5 71 51.5 71 56C71 63 66 68.5 60 69.5C54 68.5 49 63 49 56Z" fill="${p.white}" opacity=".92"/>
      ${eyes(u, p, { y: 44, dx: 12, w: 13.5, h: 9.5, t: 1.4 })}
      ${felineMuzzle(p, { y: 54 })}
    </g>
    ${lickPaw(p.paw, p.shade)}`);
  },

  tiger: (p) => {
    const u = 'tiger-s';
    const ear = `<path d="M29 32C25 22 29 12 38 12C44 12 48 17 48.5 23Z" fill="url(#${u}-h)" stroke="${p.stripe}" stroke-width="1.6"/>
      <path d="M32.5 28C31 21 33.5 16 38 16C42 16 44.5 19 45 23Z" fill="${p.white}"/>`;
    const cheek = `<path d="M27 47C32 47 36 49 39.5 52M27.5 55C32.5 54 36.5 55 40 58M30 63C34 62 37.5 63 40 65" stroke="${p.stripe}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    const brow = `<path d="M46 35.5C47 33.5 51 33 54 35" stroke="${p.stripe}" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="48" cy="38" rx="6" ry="2.4" fill="${p.white}"/>`;
    const leg = `<path d="M42 92C41 104 41 111 42 116L55 116C56 110 56 101 55 92Z" fill="url(#${u}-b)"/>
      <path d="M42.4 99h6M42.2 106h6.5" stroke="${p.stripe}" stroke-width="2.2" stroke-linecap="round"/>`;
    const side = `<path d="M21 99C26 95 31 95 35 98M19 109C25 105 30 105 35 108M41 84C44 84 46 86 47 89" stroke="${p.stripe}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    return sitWrap(`
    <defs>${shadeGrad(`${u}-b`, p)}${shadeGrad(`${u}-h`, p, { cx: 0.45, cy: 0.3, r: 0.75 })}</defs>
    <g class="cat-tail">
      <path d="M90 115C110 118 117 102 108 90" stroke="${p.fur}" stroke-width="8.5" fill="none" stroke-linecap="round"/>
      <path d="M90 115C110 118 117 102 108 90" stroke="${p.stripe}" stroke-width="8.5" fill="none" stroke-dasharray="3 6.5"/>
    </g>
    <g class="cat-body">
      <path d="M16 120C13 102 22 88 36 84C44 82 49 88 50 96L70 96C71 88 76 82 84 84C98 88 107 102 104 120Z" fill="url(#${u}-b)"/>
      ${side}${mirror(side)}
      <path d="M38 120C35 102 38 82 46 72C51 66 69 66 74 72C82 82 85 102 82 120Z" fill="url(#${u}-b)"/>
      <path d="M48 74C52 84 54 94 53 106C57 108 63 108 67 106C66 94 68 84 72 74C67 77 53 77 48 74Z" fill="${p.white}"/>
      ${fur(60, 90, 8, 16, -0.3, Math.PI + 0.3, 12, 2.4, p.white, 1.2, 5)}
      ${leg}${mirror(leg)}
      ${paw(48.5, p.paw, '#b9a58c')}${paw(71.5, p.paw, '#b9a58c', 'paw-r')}
    </g>
    <g class="cat-head">
      ${ear}${mirror(ear)}
      <path d="M60 20C80 20 93 31 93 47C93 55 90 60 86 64C91 66 94 69 95 72C88 71 84 70 80 70C74 75 67 77 60 77C53 77 46 75 40 70C36 70 32 71 25 72C26 69 29 66 34 64C30 60 27 55 27 47C27 31 40 20 60 20Z" fill="url(#${u}-h)"/>
      ${fur(60, 48, 32, 27, 0.12 * Math.PI, 0.88 * Math.PI, 18, 3, p.fur, 1.4, 13)}
      <path d="M52 23C54 27 55 30 54 34M60 21V30M68 23C66 27 65 30 66 34M45 27C47 29 48 31 48 33M75 27C73 29 72 31 72 33" stroke="${p.stripe}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      ${cheek}${mirror(cheek)}${brow}${mirror(brow)}
      <path d="M43 53C44 48 52 47.5 60 50.5C68 47.5 76 48 77 53C79 63 70 73 60 74C50 73 41 63 43 53Z" fill="${p.white}"/>
      ${eyes(u, p, { y: 44, dx: 12.5, w: 12, h: 8.6, t: 0.8 })}
      ${felineMuzzle(p, { y: 56, wide: 1.15 })}
    </g>
    ${lickPaw(p.paw, '#b9a58c')}`);
  },

  lion: (p) => {
    const u = 'lion-s';
    const leg = `<path d="M42 92C41 104 41 111 42 116L55 116C56 110 56 101 55 92Z" fill="url(#${u}-b)"/>`;
    return sitWrap(`
    <defs>${shadeGrad(`${u}-b`, p)}${shadeGrad(`${u}-h`, p, { cx: 0.45, cy: 0.32, r: 0.72 })}
      <radialGradient id="${u}-m" cx=".5" cy=".45" r=".6"><stop offset=".5" stop-color="${p.mane[2]}"/><stop offset="1" stop-color="${p.mane[0]}"/></radialGradient></defs>
    <g class="cat-tail">
      <path d="M90 116C110 118 117 104 110 92" stroke="${p.fur}" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${tufts(110, 89, 3, 3.5, 4, 7, p.mane[0], 21)}<ellipse cx="110" cy="89" rx="4.5" ry="5" fill="${p.mane[0]}"/>
    </g>
    <g class="cat-body">
      <path d="M16 120C13 102 22 88 36 84C44 82 49 88 50 96L70 96C71 88 76 82 84 84C98 88 107 102 104 120Z" fill="url(#${u}-b)"/>
      <path d="M38 120C35 102 38 82 46 72C51 66 69 66 74 72C82 82 85 102 82 120Z" fill="url(#${u}-b)"/>
      <path d="M50 76C53 86 55 96 54 106C57 108 63 108 66 106C65 96 67 86 70 76C66 79 54 79 50 76Z" fill="${p.white}" opacity=".7"/>
      ${leg}${mirror(leg)}
      ${paw(48.5, p.paw, p.shade)}${paw(71.5, p.paw, p.shade, 'paw-r')}
    </g>
    <g class="cat-head">
      ${tufts(60, 50, 34, 33, 13, 20, p.mane[0], 3)}
      <ellipse cx="60" cy="50" rx="36" ry="35" fill="url(#${u}-m)"/>
      ${tufts(60, 51, 28, 27, 9, 18, p.mane[1], 9, 0.17)}
      ${fur(60, 50, 31, 30, 0, Math.PI * 2, 22, 3, p.mane[2], 1.1, 17)}
      <circle cx="40" cy="30" r="6.5" fill="url(#${u}-h)"/><circle cx="80" cy="30" r="6.5" fill="url(#${u}-h)"/>
      <circle cx="40" cy="30.5" r="3.4" fill="${p.inner}"/><circle cx="80" cy="30.5" r="3.4" fill="${p.inner}"/>
      <path d="M60 26C75 26 84 35 84 48C84 58 78 66 72 70C68 74 64 75 60 75C56 75 52 74 48 70C42 66 36 58 36 48C36 35 45 26 60 26Z" fill="url(#${u}-h)"/>
      <path d="M48 55C48 50 54 48.5 60 50.5C66 48.5 72 50 72 55C73 63 67 70 60 71C53 70 47 63 48 55Z" fill="${p.white}"/>
      <path d="M57 44C58 49 58.5 53 58.5 55M63 44C62 49 61.5 53 61.5 55" stroke="${p.shade}" stroke-width="1" opacity=".35" fill="none"/>
      ${eyes(u, p, { y: 45, dx: 11, w: 11.5, h: 8, t: 0.9 })}
      ${felineMuzzle(p, { y: 56.5, whisker: '#fff6e6' })}
    </g>
    ${lickPaw(p.paw, p.shade)}`);
  },

  wolf: (p) => {
    const u = 'wolf-s';
    const ear = `<path d="M33 40C31 26 32 12 36 3C44 9 51 18 55 28Z" fill="url(#${u}-h)"/>
      <path d="M37.5 33C36.5 24 37 15 39.5 9C44 14 48 20 51 27C46 28.5 41 30.5 37.5 33Z" fill="${p.inner}"/>
      ${fur(43, 22, 5, 9, -2.4, 1, 8, 3, '#b8b2a8', 0.9, 31)}`;
    const leg = `<path d="M44 92C43 104 43 111 44 116L54 116C55 110 55 102 54 92Z" fill="url(#${u}-b)"/>`;
    return sitWrap(`
    <defs>${shadeGrad(`${u}-b`, p)}${shadeGrad(`${u}-h`, p, { cx: 0.45, cy: 0.3, r: 0.75 })}</defs>
    <g class="cat-tail">
      <path d="M84 110C108 112 116 92 110 78" stroke="${p.fur}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M111 82C110 78 110 76 111 74" stroke="${p.dark}" stroke-width="12" fill="none" stroke-linecap="round"/>
    </g>
    <g class="cat-body">
      <path d="M24 120C21 104 28 90 40 86C47 84 51 89 52 96L68 96C69 89 73 84 80 86C92 90 99 104 96 120Z" fill="url(#${u}-b)"/>
      <path d="M40 120C37 100 40 80 47 70C52 63 68 63 73 70C80 80 83 100 80 120Z" fill="url(#${u}-b)"/>
      <path d="M46 70C50 82 52 96 51 108C56 110 64 110 69 108C68 96 70 82 74 70C68 74 52 74 46 70Z" fill="${p.white}"/>
      ${fur(60, 84, 12, 16, -0.2, Math.PI + 0.2, 16, 3, p.white, 1.3, 23)}
      ${leg}${mirror(leg)}
      ${paw(49, p.paw, p.shade)}${paw(71, p.paw, p.shade, 'paw-r')}
    </g>
    <g class="cat-head">
      ${ear}${mirror(ear)}
      <path d="M60 20C78 20 90 30 91 44C92 52 88 58 84 62C88 65 90 68 90 71C84 69 80 68 76 69C72 73 66 76 60 76C54 76 48 73 44 69C40 68 36 69 30 71C30 68 32 65 36 62C32 58 28 52 29 44C30 30 42 20 60 20Z" fill="url(#${u}-h)"/>
      ${fur(60, 48, 30, 25, 0.1 * Math.PI, 0.9 * Math.PI, 18, 3.2, p.fur, 1.3, 19)}
      <path d="M37 35C43 25 53 21 60 21C67 21 77 25 83 35C75 31 66 33 60 39C54 33 45 31 37 35Z" fill="${p.dark}" opacity=".55"/>
      <path d="M35 51C40 49 46 51 50 55.5C52 49.5 55 45.5 60 45C65 45.5 68 49.5 70 55.5C74 51 80 49 85 51C85 64 73 75 60 76C47 75 35 64 35 51Z" fill="${p.white}"/>
      <path d="M56.5 44C57.5 40 62.5 40 63.5 44L64.5 56C62.5 55 57.5 55 55.5 56Z" fill="${p.light}" opacity=".7"/>
      ${eyes(u, p, { y: 43, dx: 11, w: 11, h: 7.5, t: 1.6 })}
      ${canineMuzzle(p, { y: 57, w: 12 })}
    </g>
    ${lickPaw(p.paw, p.shade)}`);
  },

  fox: (p) => {
    const u = 'fox-s';
    const ear = `<path d="M32 42C29 28 30 14 34 4C42 10 50 19 55 29Z" fill="url(#${u}-h)"/>
      <path d="M36.5 35C35.5 26 36 17 38.5 10.5C43 15 47.5 21 51 28C46 29.5 40.5 32 36.5 35Z" fill="${p.inner}"/>
      <path d="M34 4C33 9 32.5 13 33 17C35.5 14 38.5 12 41 11C38.5 8.5 36 6 34 4Z" fill="${p.dark}"/>`;
    const cheek = `<path d="M30 47C34 56 44 61 52 61C55 67 58 72 60 76C51 74 42 70 36 66C31 66 27 67 23 68C26 64 29 61 31 59C29.5 55 29.5 51 30 47Z" fill="${p.white}"/>
      <path d="M50 48C52 54 55 60 57.5 64" stroke="${p.shade}" stroke-width="1.2" fill="none" opacity=".45"/>`;
    const leg = `<path d="M47 94C46 104 46 111 47 116L55 116C56 110 56 102 55 94Z" fill="url(#${u}-b)"/><path d="M46.4 105C46.2 109 46.3 113 47 116L55 116C55.6 113 55.8 109 55.6 105Z" fill="${p.dark}"/>`;
    return sitWrap(`
    <defs>${shadeGrad(`${u}-b`, p)}${shadeGrad(`${u}-h`, p, { cx: 0.45, cy: 0.3, r: 0.75 })}</defs>
    <g class="cat-body">
      <path d="M30 120C27 104 33 92 43 88C49 86 52 91 53 97L67 97C68 91 71 86 77 88C87 92 93 104 90 120Z" fill="url(#${u}-b)"/>
      <path d="M43 120C40 102 43 84 48 75C52 69 68 69 72 75C77 84 80 102 77 120Z" fill="url(#${u}-b)"/>
      <path d="M49 76C52 86 54 96 53 108C56 110 64 110 67 108C66 96 68 86 71 76C67 79 53 79 49 76Z" fill="${p.white}"/>
      ${fur(60, 88, 9, 14, -0.2, Math.PI + 0.2, 12, 2.4, p.white, 1.1, 29)}
      ${leg}${mirror(leg)}
      ${paw(51, p.paw, '#000')}${paw(69, p.paw, '#000', 'paw-r')}
    </g>
    <g class="cat-tail">
      <path d="M88 98C106 106 102 121 80 121C62 122 44 121 30 116" stroke="${p.fur}" stroke-width="15" fill="none" stroke-linecap="round"/>
      ${fur(70, 117, 34, 6, -Math.PI, 0, 20, 3, p.fur, 1.6, 37)}
      <path d="M33 117C30 116 27 115 24 113" stroke="${p.white}" stroke-width="14" fill="none" stroke-linecap="round"/>
    </g>
    <g class="cat-head">
      ${ear}${mirror(ear)}
      <path d="M60 22C77 22 90 31 91 44C91 53 86 59 80 64C74 69 67 74 60 76C53 74 46 69 40 64C34 59 29 53 29 44C30 31 43 22 60 22Z" fill="url(#${u}-h)"/>
      ${cheek}${mirror(cheek)}
      ${eyes(u, p, { y: 44, dx: 12, w: 12, h: 7.4, t: 2.4 })}
      ${canineMuzzle(p, { y: 64, w: 8 })}
      ${fur(60, 50, 30, 20, 0.1 * Math.PI, 0.35 * Math.PI, 6, 3, p.white, 1.2, 43)}${fur(60, 50, 30, 20, 0.65 * Math.PI, 0.9 * Math.PI, 6, 3, p.white, 1.2, 47)}
    </g>
    ${lickPaw(p.dark, '#777')}`);
  },

  panda: (p) => {
    const u = 'panda-s';
    const patch = `<path d="M35.5 50C33.5 42 39.5 35 46.5 36C52.5 37 55 43 53 49C51 55 44 59.5 39 57.5C37 56.5 36 53 35.5 50Z" fill="url(#${u}-d)"/>`;
    const arm = `<path d="M24 84C17 96 20 110 32 115L44 113C40 103 40 94 44 82Z" fill="url(#${u}-d)"/>`;
    return sitWrap(`
    <defs>${shadeGrad(`${u}-b`, p)}${shadeGrad(`${u}-h`, p, { cx: 0.45, cy: 0.3, r: 0.75 })}
      ${shadeGrad(`${u}-d`, p, { light: p.dark2, base: p.dark, dark: '#0d0d0d', cx: 0.35, cy: 0.25 })}</defs>
    <g class="cat-tail"></g>
    <g class="cat-body">
      <path d="M18 120C12 84 32 62 60 62C88 62 108 84 102 120Z" fill="url(#${u}-b)"/>
      <path d="M28 76Q60 60 92 76L98 90Q60 77 22 90Z" fill="url(#${u}-d)"/>
      ${arm}${mirror(arm)}
      <ellipse cx="41" cy="115" rx="13" ry="7.5" fill="url(#${u}-d)"/>
      <g class="paw-r"><ellipse cx="79" cy="115" rx="13" ry="7.5" fill="url(#${u}-d)"/></g>
    </g>
    <g class="cat-head">
      <circle cx="32" cy="22" r="11.5" fill="url(#${u}-d)"/><circle cx="88" cy="22" r="11.5" fill="url(#${u}-d)"/>
      ${fur(32, 22, 11, 11, -Math.PI, 0, 10, 2, p.dark, 1.3, 51)}${fur(88, 22, 11, 11, -Math.PI, 0, 10, 2, p.dark, 1.3, 53)}
      <path d="M60 18C80 18 95 30 95 48C95 64 80 76 60 76C40 76 25 64 25 48C25 30 40 18 60 18Z" fill="url(#${u}-h)"/>
      ${fur(60, 48, 34, 28, 0.1 * Math.PI, 0.9 * Math.PI, 18, 2.6, p.fur, 1.4, 57)}
      ${patch}${mirror(patch)}
      ${eyes(u, p, { y: 46, dx: 13, w: 8.5, h: 6.6, t: 0.6, lid: '#d8d8d8' })}
      <ellipse cx="60" cy="61" rx="12" ry="9" fill="${p.light}" opacity=".9"/>
      ${canineMuzzle(p, { y: 57, w: 10 })}
    </g>
    ${lickPaw(p.dark, '#777')}`);
  },
};

// ---------------------------------------------------------------- Жүріп бара жатқан кейпі (бүйірінен, оңға қарап)
// Аяқтар: l1 = артқы-жақын + алдыңғы-алыс, l2 = артқы-алыс + алдыңғы-жақын (диагональ жүріс)

const walkWrap = (inner) => `<svg class="cat-walk" viewBox="0 0 160 110" aria-hidden="true">${inner}</svg>`;
// Жоғарыда жуан, төменде жіңішке аяқ + табан
function leg(cls, x, y, w, h, fill, pawFill) {
  const d = `M${x} ${y}H${f(x + w)}C${f(x + w)} ${f(y + h * 0.45)} ${f(x + w * 0.84)} ${f(y + h * 0.6)} ${f(x + w * 0.82)} ${f(y + h - 2)}H${f(x + w * 0.2)}C${f(x + w * 0.18)} ${f(y + h * 0.6)} ${x} ${f(y + h * 0.45)} ${x} ${y}Z`;
  const pw = pawFill ? `<ellipse cx="${f(x + w * 0.55 + 1.5)}" cy="${f(y + h - 1.5)}" rx="${f(w * 0.48 + 1.5)}" ry="2.8" fill="${pawFill}"/>` : '';
  return `<g class="leg ${cls}"><path d="${d}" fill="${fill}"/>${pw}</g>`;
}
// Бүйірден көрінетін бір көз
function sideEye(p, cx, cy, w = 6.5, h = 4.6) {
  const a = almond(cx, cy, w, h, 0.5);
  const pupil = p.slit
    ? `<ellipse cx="${f(cx + 0.6)}" cy="${cy}" rx=".7" ry="${f(h * 0.42)}" fill="${EYE}"/>`
    : `<circle cx="${f(cx + 0.6)}" cy="${cy}" r="${f(h * 0.3)}" fill="${EYE}"/>`;
  return `<path d="${a}" fill="${p.iris[1]}"/>${pupil}<circle cx="${f(cx + 1.6)}" cy="${f(cy - 1)}" r=".7" fill="#fff"/><path d="${a}" fill="none" stroke="${EYE}" stroke-width="1"/>`;
}
// Жүрістегі дене, аяқ, сан бір жарық өрісінде боялады — бөлшектер бір-біріне жалғасып көрінеді
const wdefs = (u, p) => `<defs>${shadeGrad(`${u}-b`, p, { cx: 78, cy: 34, r: 62, user: true })}${shadeGrad(`${u}-h`, p, { cx: 0.4, cy: 0.25, r: 0.8 })}</defs>`;
// Жақын аяқтардың үстіне сан мен иық — аяқ денеден шығып тұрғандай
const joints = (fill, [tx, ty, trx, try_], [sx, sy, srx, sry]) => `<g class="walk-body"><ellipse cx="${tx}" cy="${ty}" rx="${trx}" ry="${try_}" fill="${fill}"/><ellipse cx="${sx}" cy="${sy}" rx="${srx}" ry="${sry}" fill="${fill}"/></g>`;

const WALK = {
  cat: (p) => {
    const u = 'cat-w';
    return walkWrap(`${wdefs(u, p)}
    <g class="walk-tail">
      <path d="M44 54C28 50 20 30 30 14" stroke="${p.fur}" stroke-width="6.5" fill="none" stroke-linecap="round"/>
      <path d="M44 54C28 50 20 30 30 14" stroke="${p.stripe}" stroke-width="6.5" fill="none" stroke-dasharray="2.2 5" opacity=".55"/>
    </g>
    ${leg('l2', 48, 58, 8, 38, p.shade, p.shade)}${leg('l1', 93, 58, 8, 38, p.shade, p.shade)}
    <g class="walk-body">
      <path d="M40 56C40 46 52 42 70 43C88 42 100 44 106 52C109 60 104 68 95 69L52 69C44 69 40 64 40 56Z" fill="url(#${u}-b)"/>
      <path d="M56 66C68 70 84 70 96 66" stroke="${p.white}" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>
      <path d="M56 44q3 6 0 11M66 43q3 7 0 12M76 43q3 7 0 12M86 44q3 6 0 10" stroke="${p.stripe}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".6"/>
      <path d="M90 47C96 40 104 37 111 38L116 54C108 60 98 62 90 60Z" fill="url(#${u}-b)"/>
      <g class="walk-head">
        <g transform="translate(0 5)"><path d="M105 31L107 13L117 27Z" fill="${p.shade}"/>
        <path d="M113 28L123 12L127 31Z" fill="url(#${u}-h)"/><path d="M116.5 27L122 17L124 29Z" fill="${p.inner}"/></g>
        <path d="M100 52C98 42 104 31 116 30C125 30 130 35 133 40C135 43 134 46 131 47C127 49 123 51 118 53C110 56 102 57 100 52Z" fill="url(#${u}-h)"/>
        <path d="M110 36q2 -3 5 -3M108 40q3 -2 6 -1" stroke="${p.stripe}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".6"/>
        <path d="M122 44C126 43 130 43 132 45C130 49 125 51 121 50Z" fill="${p.white}"/>
        ${sideEye(p, 121, 38)}
        <path d="M131.5 41.5C133 40.8 134.4 41 134.6 42C134.2 43.2 133 43.8 132 43.6Z" fill="${p.nose}"/>
        <path d="M133 44q-1.5 2 -4 1.6" stroke="${EYE}" stroke-width="1" fill="none" stroke-linecap="round"/>
        <path d="M128 45c6 -1 11 -1 16 -2M128 46.5c6 0 11 1 15 3" stroke="#fffaf2" stroke-width=".7" fill="none"/>
      </g>
    </g>
    ${leg('l1', 54, 58, 9, 40, 'url(#' + u + '-b)', p.paw)}${leg('l2', 98, 58, 9, 40, 'url(#' + u + '-b)', p.paw)}
    ${joints(`url(#${u}-b)`, [59, 61, 10.5, 9.5], [101.5, 60, 7, 8.5])}`);
  },

  tiger: (p) => {
    const u = 'tiger-w';
    return walkWrap(`${wdefs(u, p)}
    <g class="walk-tail">
      <path d="M26 58C10 64 8 88 22 94" stroke="${p.fur}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M26 58C10 64 8 88 22 94" stroke="${p.stripe}" stroke-width="7" fill="none" stroke-dasharray="3.5 6.5"/>
      <circle cx="23" cy="94.5" r="4" fill="${p.stripe}"/>
    </g>
    ${leg('l2', 36, 64, 13, 40, p.shade, p.paw)}${leg('l1', 100, 64, 13, 40, p.shade, p.paw)}
    <g class="walk-body">
      <path d="M24 62C24 46 42 40 66 42C90 40 112 38 120 54C124 68 112 80 94 80L46 80C32 80 24 74 24 62Z" fill="url(#${u}-b)"/>
      <path d="M40 76C60 82 88 82 108 76" stroke="${p.white}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M42 45q4 8 -1 16M54 42q5 9 -1 19M66 42q5 9 -1 19M78 41q5 9 -1 19M90 41q5 9 -1 19M102 42q4 8 -1 16M34 55q4 5 1 12" stroke="${p.stripe}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <g class="walk-head">
        <circle cx="118" cy="30" r="6" fill="url(#${u}-h)" stroke="${p.stripe}" stroke-width="1.4"/>
        <circle cx="118" cy="31" r="3" fill="${p.white}"/>
        <path d="M110 54C106 42 112 30 126 29C137 29 144 36 148 44C150 48 148 52 144 54C138 58 130 61 122 60C116 60 112 58 110 54Z" fill="url(#${u}-h)"/>
        <path d="M123 31l1 6M130 30l-1 6M114 41l6 1M113 47l6 0M116 53l5 -2" stroke="${p.stripe}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M134 49C140 48 146 48 148 50C145 56 138 59 132 57Z" fill="${p.white}"/>
        <ellipse cx="129" cy="37" rx="4.5" ry="1.8" fill="${p.white}"/>
        ${sideEye(p, 131, 40, 7, 5)}
        <path d="M146 44.5C148 44 149.6 44.5 149.6 45.6C149 47 147.6 47.6 146.4 47.3Z" fill="${p.nose}"/>
        <path d="M148 49q-2 2.6 -5 1.8" stroke="${EYE}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
        <path d="M144 51c6 -1 10 -1 14 -2M144 53c5 1 9 2 13 4" stroke="#fffaf2" stroke-width=".7" fill="none"/>
      </g>
    </g>
    ${leg('l1', 44, 64, 14, 42, 'url(#' + u + '-b)', p.paw)}${leg('l2', 108, 64, 14, 42, 'url(#' + u + '-b)', p.paw)}
    ${joints(`url(#${u}-b)`, [51, 66, 14, 12], [114.5, 65, 9.5, 11])}`);
  },

  lion: (p) => {
    const u = 'lion-w';
    return walkWrap(`${wdefs(u, p)}
    <g class="walk-tail">
      <path d="M26 58C8 66 8 88 18 94" stroke="${p.fur}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      ${tufts(17, 96, 3, 3.5, 4, 7, p.mane[0], 61)}<ellipse cx="17" cy="96" rx="4.5" ry="5" fill="${p.mane[0]}"/>
    </g>
    ${leg('l2', 36, 64, 13, 40, p.shade, p.shade)}${leg('l1', 98, 64, 13, 40, p.shade, p.shade)}
    <g class="walk-body">
      <path d="M24 62C24 46 42 42 66 44C90 42 108 42 116 54C120 68 110 80 92 80L46 80C32 80 24 74 24 62Z" fill="url(#${u}-b)"/>
      <path d="M40 76C58 81 84 81 104 76" stroke="${p.white}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
      <g class="walk-head">
        ${tufts(122, 48, 20, 22, 9, 16, p.mane[0], 67)}
        <ellipse cx="122" cy="48" rx="22" ry="24" fill="${p.mane[1]}"/>
        ${fur(122, 48, 20, 22, 0, Math.PI * 2, 30, 4, p.mane[2], 1.3, 71)}
        <circle cx="124" cy="32" r="4.5" fill="url(#${u}-h)"/>
        <path d="M118 56C114 46 120 35 132 34C141 34 147 40 150 47C151 51 149 54 146 56C141 60 134 62 127 61C122 61 120 59 118 56Z" fill="url(#${u}-h)"/>
        <path d="M136 52C141 51 146 51 149 53C146 58 140 60 134 59Z" fill="${p.white}"/>
        ${sideEye(p, 135, 43, 6.5, 4.5)}
        <path d="M147.4 47C149.4 46.5 151 47 151 48.2C150.4 49.6 149 50.2 147.8 49.9Z" fill="${p.nose}"/>
        <path d="M149 51q-2 2.6 -5 1.8" stroke="${EYE}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      </g>
    </g>
    ${leg('l1', 44, 64, 14, 42, 'url(#' + u + '-b)', p.paw)}${leg('l2', 106, 64, 14, 42, 'url(#' + u + '-b)', p.paw)}
    ${joints(`url(#${u}-b)`, [51, 66, 14, 12], [112.5, 65, 9.5, 11])}`);
  },

  wolf: (p) => {
    const u = 'wolf-w';
    return walkWrap(`${wdefs(u, p)}
    <g class="walk-tail">
      <path d="M34 50C22 56 17 68 18 82" stroke="${p.fur}" stroke-width="11" fill="none" stroke-linecap="round"/>
      <path d="M18.4 76C18 79 18 81 18.2 83" stroke="${p.dark}" stroke-width="9" fill="none" stroke-linecap="round"/>
    </g>
    ${leg('l2', 42, 56, 8, 46, p.shade, p.shade)}${leg('l1', 94, 56, 8, 46, p.shade, p.shade)}
    <g class="walk-body">
      <path d="M30 54C30 42 50 38 72 40C92 40 106 42 110 52C112 62 106 72 98 74C88 76 78 66 66 66C54 68 40 66 34 62Z" fill="url(#${u}-b)"/>
      <path d="M36 48C52 38 84 38 102 46C84 44 56 44 36 52Z" fill="${p.dark}" opacity=".3"/>
      <path d="M98 44C104 40 110 38 114 40L118 50C112 56 104 58 98 56Z" fill="url(#${u}-b)"/>
      <g class="walk-head">
        <path d="M106 32L108 8L118 26Z" fill="${p.shade}"/>
        <path d="M115 26L123 6L127 30Z" fill="url(#${u}-h)"/><path d="M118 25L122 14L124 28Z" fill="${p.inner}"/>
        <path d="M106 40C106 31 113 25 121 26C126 27 129 30 131 32C137 33 143 36 148 40C150 42 149 45 146 46C140 48 132 50 126 50C118 51 108 48 106 40Z" fill="url(#${u}-h)"/>
        <path d="M122 46C130 47 139 46 146 45C141 50 130 52 122 49Z" fill="${p.white}"/>
        <path d="M110 44C112 48 118 50 122 48L120 44Z" fill="${p.white}"/>
        ${sideEye(p, 121, 34, 6, 4)}
        <ellipse cx="147.2" cy="40.8" rx="3" ry="2.4" fill="${p.nose}"/>
        <path d="M130 47.2L144 45.6" stroke="${EYE}" stroke-width="1.1" stroke-linecap="round"/>
      </g>
    </g>
    ${leg('l1', 48, 56, 9, 48, 'url(#' + u + '-b)', p.paw)}${leg('l2', 100, 56, 9, 48, 'url(#' + u + '-b)', p.paw)}
    ${joints(`url(#${u}-b)`, [53, 59, 10, 10], [104, 58, 7, 9])}<g class="walk-body"><path d="M106 52C110 54 112 58 111 64C108 66 105 65 104 62Z" fill="${p.white}"/></g>`);
  },

  fox: (p) => {
    const u = 'fox-w';
    const sock = (cls, x, y, w, h, top) => `<g class="leg ${cls}"><path d="M${x} ${y}H${x + w}V${y + h - 2}Q${x + w} ${y + h} ${x + w / 2} ${y + h}Q${x} ${y + h} ${x} ${y + h - 2}Z" fill="${p.dark}"/><path d="M${x} ${y}H${x + w}V${f(y + h * 0.4)}H${x}Z" fill="${top}"/></g>`;
    return walkWrap(`${wdefs(u, p)}
    <g class="walk-tail">
      <path d="M46 58C32 52 20 56 15 66" stroke="${p.fur}" stroke-width="17" fill="none" stroke-linecap="round"/>
      ${fur(28, 59, 15, 9, Math.PI * 0.9, Math.PI * 2, 14, 3, p.fur, 1.6, 83)}
      <path d="M17.5 63C15 66 14 68 13.5 70" stroke="${p.white}" stroke-width="15" fill="none" stroke-linecap="round"/>
    </g>
    ${sock('l2', 50, 62, 6, 36, p.shade)}${sock('l1', 86, 62, 6, 36, p.shade)}
    <g class="walk-body">
      <ellipse cx="68" cy="60" rx="29" ry="12" fill="url(#${u}-b)"/>
      <path d="M58 68C66 71 78 71 86 68" stroke="${p.white}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g class="walk-head">
        <path d="M94 40L95 14L106 33Z" fill="${p.shade}"/>
        <path d="M103 33L113 12L116 39Z" fill="url(#${u}-h)"/><path d="M106 33L111.5 21L113 36Z" fill="${p.inner}"/>
        <path d="M113 12L114 19L109.5 17Z" fill="${p.dark}"/>
        <path d="M92 48C92 40 98 35 106 35C112 36 116 39 120 42C124 44 129 46 132 48C133 50 131 52 128 52C121 54 112 55 104 55C97 55 92 52 92 48Z" fill="url(#${u}-h)"/>
        <path d="M98 50C106 55 120 55 131 50C124 57 106 59 97 53Z" fill="${p.white}"/>
        ${sideEye(p, 108, 43, 6, 3.8)}
        <ellipse cx="131.5" cy="48.6" rx="2.4" ry="2" fill="${p.nose}"/>
      </g>
    </g>
    ${sock('l1', 54, 62, 7, 38, `url(#${u}-b)`)}${sock('l2', 90, 62, 7, 38, `url(#${u}-b)`)}
    ${joints(`url(#${u}-b)`, [58.5, 63, 8.5, 7.5], [93.5, 62.5, 6, 6.5])}`);
  },

  panda: (p) => {
    const u = 'panda-w';
    const d = `url(#${u}-d)`;
    return walkWrap(`<defs>${shadeGrad(`${u}-b`, p, { cx: 78, cy: 34, r: 62, user: true })}${shadeGrad(`${u}-h`, p, { cx: 0.4, cy: 0.25, r: 0.8 })}
      ${shadeGrad(`${u}-d`, p, { light: p.dark2, base: p.dark, dark: '#0d0d0d', cx: 78, cy: 40, r: 60, user: true })}</defs>
    <g class="walk-tail"><circle cx="35" cy="56" r="5.5" fill="${p.fur}"/></g>
    ${leg('l2', 42, 74, 14, 28, p.dark, p.dark)}${leg('l1', 94, 74, 14, 28, p.dark, p.dark)}
    <g class="walk-body">
      <ellipse cx="70" cy="60" rx="37" ry="23" fill="url(#${u}-b)"/>
      ${fur(70, 60, 36, 22, Math.PI * 1.1, Math.PI * 1.9, 14, 2.4, p.fur, 1.3, 89)}
      <path d="M84 40C98 36 110 46 110 58L108 80L88 80C90 66 88 52 80 44Z" fill="${d}"/>
      <ellipse cx="44" cy="72" rx="13" ry="11" fill="${d}"/>
      <g class="walk-head">
        <circle cx="108" cy="28" r="6.5" fill="${d}"/><circle cx="127" cy="27" r="6.5" fill="${d}"/>
        <circle cx="119" cy="44" r="18" fill="url(#${u}-h)"/>
        <path d="M119 38C121 34 128 34 129 39C130 44 126 49 122 48C119 47 118 42 119 38Z" fill="${d}"/>
        <circle cx="124.5" cy="41" r="1.8" fill="${p.iris[0]}"/><circle cx="125" cy="41" r="1" fill="${EYE}"/><circle cx="125.4" cy="40.4" r=".45" fill="#fff"/>
        <ellipse cx="132" cy="50" rx="7" ry="5.5" fill="${p.light}"/>
        <ellipse cx="137" cy="48" rx="3" ry="2.2" fill="${p.nose}"/>
        <path d="M137 50.5q-1.5 2.5 -4 1.5" stroke="${EYE}" stroke-width="1.1" fill="none" stroke-linecap="round"/>
      </g>
    </g>
    ${leg('l1', 50, 74, 15, 30, d, p.dark)}${leg('l2', 100, 74, 15, 30, d, p.dark)}
    ${joints(d, [57, 75, 12, 9], [107, 74, 10, 9])}`);
  },
};

export function sitSvg(id) {
  return SIT[id](PETS[id]);
}

export function walkSvg(id) {
  return WALK[id](PETS[id]);
}

// Таңдау терезесіне арналған кішкентай сурет (id-лер қайталанбасын деп ауыстырылады)
export function petPreview(id) {
  return sitSvg(id).replace('class="cat-svg"', 'class="pet-preview"').replace(/(id="|url\(#)([a-z]+-s)/g, '$1$2p');
}
