// Жануарлардың суреттері: әрқайсысының өз денесі, құйрығы, жүрісі бар.
// sit — алдынан қарап отырған кейпі (көз, ауыз, жалау күйлерімен), walk — бүйірінен жүріп бара жатқан кейпі.
// Класс атаулары (.eyes-open, .pupils, .leg.l1/.l2, .walk-body ...) cat.js пен style.css-те қолданылады.

const EYE = '#2b2118';

export const PETS = {
  cat: {
    name: 'Мысық', word: 'Мяу', sound: 'cat', size: 88, walkW: 124,
    gait: { speed: 75, leg: 0.42, swing: 24, bob: -2.5 },
    fur: '#f4a259', dark: '#e07b39', belly: '#fde8c8', paw: '#f8b985', inner: '#f9c7a0', nose: '#e86a7a',
    lines: ['Мырр... Мен осындамын', 'Мені сипап қойдың ба? Мырр', 'Мяу! Балық бар ма?'],
  },
  tiger: {
    name: 'Жолбарыс', word: 'Ррр', sound: 'tiger', size: 98, walkW: 150,
    gait: { speed: 58, leg: 0.62, swing: 18, bob: -1.5 },
    fur: '#f39a3a', dark: '#2b2118', belly: '#fff6ea', paw: '#fff1de', inner: '#fff1de', nose: '#e86a7a',
    lines: ['Ррр! Мен жолақты батырмын', 'Жолбарыс ешқашан берілмейді!', 'Ррр... тапсырмаларды жеп қоямын!'],
  },
  lion: {
    name: 'Арыстан', word: 'Ррр', sound: 'lion', size: 102, walkW: 152,
    gait: { speed: 52, leg: 0.68, swing: 17, bob: -1.5 },
    fur: '#e9b44c', dark: '#c98a2e', belly: '#f8e2b0', paw: '#f3cf85', inner: '#f3cf85', nose: '#6b3b1f',
    mane: '#b5601f', mane2: '#d27a2c',
    lines: ['Ррр! Мен — әдістеме патшасымын', 'Патша ешқашан кешікпейді!', 'Айбатты жұмыс, айбатты нәтиже!'],
  },
  wolf: {
    name: 'Қасқыр', word: 'Ауу', sound: 'wolf', size: 94, walkW: 142,
    gait: { speed: 90, leg: 0.36, swing: 26, bob: -2.5 },
    fur: '#8d97a5', dark: '#5f6875', belly: '#e6eaef', paw: '#c9d0d9', inner: '#d9c4c4', nose: '#2b2b2b', iris: '#e0a526',
    lines: ['Ауууу! Айға қарап жұмыс істейміз', 'Қасқыр жалғыз жүрмейді — мен сенімен!', 'Ауу! Командамыз мықты'],
  },
  fox: {
    name: 'Түлкі', word: 'Тяф', sound: 'fox', size: 86, walkW: 128,
    gait: { speed: 100, leg: 0.28, swing: 26, bob: -2 },
    fur: '#e8743b', dark: '#b9541f', belly: '#fff6ee', paw: '#3a2418', inner: '#fff0e4', nose: '#2b2118',
    lines: ['Тяф! Мен айлакермін', 'Түлкі бәрін біледі!', 'Тяф-тяф! Бір тапсырма қалды ма?'],
  },
  panda: {
    name: 'Панда', word: 'Хрум', sound: 'panda', size: 98, walkW: 138,
    gait: { speed: 38, leg: 0.52, swing: 13, bob: -1, waddle: true },
    fur: '#f7f6f2', dark: '#2b2b2b', belly: '#ffffff', paw: '#2b2b2b', inner: '#555', nose: '#2b2b2b',
    lines: ['Хрум-хрум... бамбук бар ма?', 'Панда асықпайды, бірақ бітіреді!', 'Ммм... жұмыс па? Жарайды'],
  },
};

// ---------------------------------------------------------------- Отырған кейпі (алдынан)

function face(p, { lid = EYE, iris = null } = {}) {
  const pupils = iris
    ? `<ellipse cx="47" cy="46" rx="4.8" ry="5.6" fill="${iris}"/><ellipse cx="73" cy="46" rx="4.8" ry="5.6" fill="${iris}"/>
       <ellipse cx="47" cy="46" rx="2.3" ry="3.8" fill="${EYE}"/><ellipse cx="73" cy="46" rx="2.3" ry="3.8" fill="${EYE}"/>`
    : `<ellipse cx="47" cy="46" rx="4.2" ry="5" fill="${EYE}"/><ellipse cx="73" cy="46" rx="4.2" ry="5" fill="${EYE}"/>`;
  return `
    <g class="eyes-open">
      <ellipse cx="47" cy="45" rx="7" ry="8" fill="#fff"/><ellipse cx="73" cy="45" rx="7" ry="8" fill="#fff"/>
      <g class="pupils">${pupils}<circle cx="48.6" cy="43.8" r="1.5" fill="#fff"/><circle cx="74.6" cy="43.8" r="1.5" fill="#fff"/></g>
    </g>
    <g class="eyes-happy"><path d="M40 47 q7 -8 14 0 M66 47 q7 -8 14 0" stroke="${lid}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    <g class="eyes-sleep"><path d="M40 46 q7 5 14 0 M66 46 q7 5 14 0" stroke="${lid}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
}

function mouthParts(p, { y = 0, oval = false } = {}) {
  const nose = oval
    ? `<ellipse cx="60" cy="${55.5 + y}" rx="5" ry="3.4" fill="${p.nose}"/>`
    : `<path d="M56.5 ${55 + y} h7 l-3.5 4 z" fill="${p.nose}"/>`;
  return `${nose}
    <path class="mouth" d="M60 ${59 + y} q-3 4 -6.5 1.5 M60 ${59 + y} q3 4 6.5 1.5" stroke="${EYE}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <ellipse class="mouth-open" cx="60" cy="${63 + y}" rx="4.5" ry="5" fill="#8c2f3a"/>
    <ellipse class="tongue" cx="60" cy="${63.5 + y}" rx="3" ry="2.8" fill="#ef6f86"/>`;
}

const blush = '<ellipse cx="40" cy="58" rx="5.5" ry="3.2" fill="#f28c8c" opacity=".45"/><ellipse cx="80" cy="58" rx="5.5" ry="3.2" fill="#f28c8c" opacity=".45"/>';
const whiskers = (c) => `<path d="M33 56 l-16 -2 M33 60 l-15 4 M87 56 l16 -2 M87 60 l15 4" stroke="${c}" stroke-width="1.3" stroke-linecap="round"/>`;
const lickPaw = (fill, line) => `<g class="lick-paw"><ellipse cx="67" cy="68" rx="8.5" ry="7" fill="${fill}"/>
  <path d="M63 64.5 v3 M67 63.5 v3 M71 64.5 v3" stroke="${line}" stroke-width="1.3" stroke-linecap="round"/></g>`;
const sitWrap = (inner) => `<svg class="cat-svg" viewBox="0 0 120 120" aria-hidden="true">${inner}</svg>`;

const SIT = {
  cat: (p) => sitWrap(`
    <g class="cat-tail"><path d="M84 104 C108 106 114 80 100 70" stroke="#e8894a" stroke-width="9" fill="none" stroke-linecap="round"/></g>
    <g class="cat-body">
      <path d="M32 120 C28 88 40 68 60 68 C80 68 92 88 88 120 Z" fill="${p.fur}"/>
      <path d="M40 86 q5 3 3 9 M80 86 q-5 3 -3 9" stroke="${p.dark}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="100" rx="15" ry="18" fill="${p.belly}"/>
      <ellipse cx="47" cy="117" rx="9" ry="6" fill="${p.paw}"/><ellipse class="paw-r" cx="73" cy="117" rx="9" ry="6" fill="${p.paw}"/>
    </g>
    <g class="cat-head">
      <path d="M29 38 L35 10 L54 27 Z M91 38 L85 10 L66 27 Z" fill="${p.fur}"/>
      <path d="M35 31 L37.5 17 L47 26 Z M85 31 L82.5 17 L73 26 Z" fill="${p.inner}"/>
      <ellipse cx="60" cy="47" rx="33" ry="28" fill="${p.fur}"/>
      <path d="M54 22 l2 7 M60 21 v8 M66 22 l-2 7 M27 44 h6 M27 50 h5 M93 44 h-6 M93 50 h-5" stroke="${p.dark}" stroke-width="2.5" stroke-linecap="round"/>
      ${face(p)}${blush}${mouthParts(p)}${whiskers('#8a5a3b')}
    </g>
    ${lickPaw(p.paw, p.dark)}`),

  // Жолбарыс: кең иық, жуан табан, жолақты құйрық жерде жатыр
  tiger: (p) => sitWrap(`
    <g class="cat-tail">
      <path d="M88 116 C112 118 118 100 108 90" stroke="${p.fur}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <path d="M88 116 C112 118 118 100 108 90" stroke="${p.dark}" stroke-width="9" fill="none" stroke-dasharray="3 7"/>
    </g>
    <g class="cat-body">
      <path d="M22 120 C18 86 36 64 60 64 C84 64 102 86 98 120 Z" fill="${p.fur}"/>
      <path d="M28 86 q8 2 9 10 M25 100 q8 1 10 8 M92 86 q-8 2 -9 10 M95 100 q-8 1 -10 8 M60 70 v6" stroke="${p.dark}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="100" rx="17" ry="19" fill="${p.belly}"/>
      <ellipse cx="44" cy="116" rx="12" ry="7" fill="${p.paw}"/><ellipse class="paw-r" cx="76" cy="116" rx="12" ry="7" fill="${p.paw}"/>
      <path d="M38 116 v3 M44 115 v4 M50 116 v3 M70 116 v3 M76 115 v4 M82 116 v3" stroke="#c9a88a" stroke-width="1.4" stroke-linecap="round"/>
    </g>
    <g class="cat-head">
      <circle cx="33" cy="22" r="11" fill="${p.fur}"/><circle cx="87" cy="22" r="11" fill="${p.fur}"/>
      <circle cx="33" cy="23" r="6" fill="${p.inner}"/><circle cx="87" cy="23" r="6" fill="${p.inner}"/>
      <ellipse cx="60" cy="46" rx="36" ry="30" fill="${p.fur}"/>
      <path d="M50 19 l3 9 M60 17 v11 M70 19 l-3 9" stroke="${p.dark}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M24 40 l9 3 M24 48 l8 1 M25 56 l7 -1 M96 40 l-9 3 M96 48 l-8 1 M95 56 l-7 -1" stroke="${p.dark}" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="47" cy="61" rx="14" ry="10" fill="${p.belly}"/><ellipse cx="73" cy="61" rx="14" ry="10" fill="${p.belly}"/>
      ${face(p)}${mouthParts(p)}${whiskers('#6b4a33')}
    </g>
    ${lickPaw(p.paw, '#c9a88a')}`),

  // Арыстан: үлкен жал, кең дене, ұшы шашақты құйрық
  lion: (p) => {
    const dots = Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * Math.PI * 2;
      return `<circle cx="${(60 + 42 * Math.cos(a)).toFixed(1)}" cy="${(50 + 39 * Math.sin(a)).toFixed(1)}" r="11" fill="${p.mane}"/>`;
    }).join('');
    return sitWrap(`
    <g class="cat-tail">
      <path d="M90 116 C112 118 118 102 110 92" stroke="${p.fur}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="110" cy="89" rx="7" ry="8" fill="${p.mane}"/>
    </g>
    <g class="cat-body">
      <path d="M22 120 C18 86 36 66 60 66 C84 66 102 86 98 120 Z" fill="${p.fur}"/>
      <ellipse cx="60" cy="102" rx="17" ry="18" fill="${p.belly}"/>
      <ellipse cx="44" cy="116" rx="12" ry="7" fill="${p.paw}"/><ellipse class="paw-r" cx="76" cy="116" rx="12" ry="7" fill="${p.paw}"/>
    </g>
    <g class="cat-head">
      <ellipse cx="60" cy="50" rx="43" ry="40" fill="${p.mane}"/>${dots}<ellipse cx="60" cy="50" rx="37" ry="34" fill="${p.mane2}"/>
      <circle cx="36" cy="26" r="8" fill="${p.fur}"/><circle cx="84" cy="26" r="8" fill="${p.fur}"/>
      <circle cx="36" cy="27" r="4" fill="${p.inner}"/><circle cx="84" cy="27" r="4" fill="${p.inner}"/>
      <ellipse cx="60" cy="48" rx="29" ry="27" fill="${p.fur}"/>
      <ellipse cx="60" cy="62" rx="15" ry="10" fill="${p.belly}"/>
      ${face(p)}${blush}${mouthParts(p)}${whiskers('#7a5230')}
    </g>
    ${lickPaw(p.paw, p.dark)}`);
  },

  // Қасқыр: ұзын тұмсық, биік құлақ, түкті кеуде, үлпілдек құйрық
  wolf: (p) => sitWrap(`
    <g class="cat-tail">
      <path d="M84 110 C108 112 116 92 110 78" stroke="#7e8896" stroke-width="15" fill="none" stroke-linecap="round"/>
      <path d="M111 80 C110 75 112 72 114 73" stroke="${p.belly}" stroke-width="13" fill="none" stroke-linecap="round"/>
    </g>
    <g class="cat-body">
      <path d="M30 120 C28 86 40 62 60 62 C80 62 92 86 90 120 Z" fill="${p.fur}"/>
      <path d="M44 72 C50 82 52 96 50 110 L70 110 C68 96 70 82 76 72 C68 76 52 76 44 72 Z" fill="${p.belly}"/>
      <path d="M50 108 l4 6 l4 -6 l4 6 l4 -6 l4 6" stroke="${p.belly}" stroke-width="3" fill="none"/>
      <ellipse cx="46" cy="117" rx="9" ry="6" fill="${p.paw}"/><ellipse class="paw-r" cx="74" cy="117" rx="9" ry="6" fill="${p.paw}"/>
    </g>
    <g class="cat-head">
      <path d="M28 40 L31 2 L55 26 Z M92 40 L89 2 L65 26 Z" fill="${p.fur}"/>
      <path d="M34 32 L35.5 12 L47 25 Z M86 32 L84.5 12 L73 25 Z" fill="${p.inner}"/>
      <path d="M26 42 C26 22 42 16 60 16 C78 16 94 22 94 42 C94 58 80 72 60 74 C40 72 26 58 26 42 Z" fill="${p.fur}"/>
      <path d="M30 38 Q60 12 90 38 Q60 28 30 38 Z" fill="${p.dark}" opacity=".45"/>
      <path d="M26 46 C30 60 40 66 46 64 L44 56 Z M94 46 C90 60 80 66 74 64 L76 56 Z" fill="${p.belly}"/>
      <path d="M50 42 Q60 38 70 42 L69 66 Q60 74 51 66 Z" fill="${p.belly}"/>
      ${face(p, { iris: p.iris })}${mouthParts(p, { y: 3, oval: true })}
    </g>
    ${lickPaw(p.paw, p.dark)}`),

  // Түлкі: жіңішке дене, қара «шұлық», алдына оралған үлкен құйрық
  fox: (p) => sitWrap(`
    <g class="cat-body">
      <path d="M36 120 C32 90 42 70 60 70 C78 70 88 90 84 120 Z" fill="${p.fur}"/>
      <path d="M48 76 C52 88 54 100 52 112 L68 112 C66 100 68 88 72 76 C66 80 54 80 48 76 Z" fill="${p.belly}"/>
      <ellipse cx="50" cy="117" rx="7.5" ry="6" fill="${p.paw}"/><ellipse class="paw-r" cx="70" cy="117" rx="7.5" ry="6" fill="${p.paw}"/>
    </g>
    <g class="cat-tail">
      <path d="M88 96 C104 106 100 120 78 121 C60 122 42 121 30 116" stroke="${p.fur}" stroke-width="15" fill="none" stroke-linecap="round"/>
      <circle cx="28" cy="115" r="8.5" fill="${p.belly}"/>
    </g>
    <g class="cat-head">
      <path d="M28 40 L33 4 L55 26 Z M92 40 L87 4 L65 26 Z" fill="${p.fur}"/>
      <path d="M34 32 L36.5 12 L47 25 Z M86 32 L83.5 12 L73 25 Z" fill="${p.inner}"/>
      <path d="M33 4 L31.5 14 L39 11 Z M87 4 L88.5 14 L81 11 Z" fill="#3a2418"/>
      <path d="M26 42 C26 22 42 18 60 18 C78 18 94 22 94 42 C94 56 78 70 60 74 C42 70 26 56 26 42 Z" fill="${p.fur}"/>
      <path d="M26 46 C30 62 46 72 60 74 C74 72 90 62 94 46 C86 56 74 60 60 60 C46 60 34 56 26 46 Z" fill="${p.belly}"/>
      ${face(p)}${mouthParts(p, { y: 3, oval: true })}${whiskers('#8a4a2a')}
    </g>
    ${lickPaw(p.paw, '#777')}`),

  // Панда: домалақ дене, қара иық пен аяқ, көз айналасы қара
  panda: (p) => sitWrap(`
    <g class="cat-tail"></g>
    <g class="cat-body">
      <path d="M20 120 C14 84 34 62 60 62 C86 62 106 84 100 120 Z" fill="${p.fur}"/>
      <path d="M30 74 Q60 60 90 74 L96 88 Q60 76 24 88 Z" fill="${p.dark}"/>
      <path d="M24 86 C18 98 22 110 32 114 L42 112 C38 102 38 94 42 84 Z M96 86 C102 98 98 110 88 114 L78 112 C82 102 82 94 78 84 Z" fill="${p.dark}"/>
      <ellipse cx="42" cy="115" rx="13" ry="8" fill="${p.dark}"/><ellipse class="paw-r" cx="78" cy="115" rx="13" ry="8" fill="${p.dark}"/>
    </g>
    <g class="cat-head">
      <circle cx="31" cy="21" r="12" fill="${p.dark}"/><circle cx="89" cy="21" r="12" fill="${p.dark}"/>
      <ellipse cx="60" cy="46" rx="35" ry="31" fill="${p.fur}"/>
      <ellipse cx="46" cy="46" rx="11" ry="13" fill="${p.dark}" transform="rotate(25 46 46)"/>
      <ellipse cx="74" cy="46" rx="11" ry="13" fill="${p.dark}" transform="rotate(-25 74 46)"/>
      ${face(p, { lid: '#ffffff' })}${blush}${mouthParts(p, { oval: true })}
    </g>
    ${lickPaw(p.dark, '#777')}`),
};

// ---------------------------------------------------------------- Жүріп бара жатқан кейпі (бүйірінен, оңға қарап)
// Аяқтар: l1 = артқы-жақын + алдыңғы-алыс, l2 = артқы-алыс + алдыңғы-жақын (диагональ жүріс)

const walkWrap = (inner) => `<svg class="cat-walk" viewBox="0 0 160 110" aria-hidden="true">${inner}</svg>`;
const leg = (cls, x, y, w, h, fill, paw) => `<g class="leg ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${fill}"/>${paw ? `<ellipse cx="${x + w / 2 + 1.5}" cy="${y + h - 1}" rx="${w / 2 + 2}" ry="${Math.max(3, w / 3)}" fill="${paw}"/>` : ''}</g>`;
const sockLeg = (cls, x, y, w, h, top, sock) => `<g class="leg ${cls}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="${sock}"/><rect x="${x}" y="${y}" width="${w}" height="${h * 0.45}" rx="${w / 2}" fill="${top}"/></g>`;

const WALK = {
  cat: (p) => walkWrap(`
    <g class="walk-tail"><path d="M44 54 C28 50 20 30 30 14" stroke="#e8894a" stroke-width="7" fill="none" stroke-linecap="round"/></g>
    ${leg('l2', 48, 60, 7, 36, p.dark)}${leg('l1', 92, 60, 7, 36, p.dark)}
    <g class="walk-body">
      <ellipse cx="72" cy="58" rx="33" ry="14" fill="${p.fur}"/>
      <ellipse cx="74" cy="65" rx="22" ry="6" fill="${p.belly}"/>
      <path d="M58 45 q3 5 0 9 M68 44 q3 6 0 10 M78 44 q3 6 0 10" stroke="${p.dark}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M92 48 C98 40 108 36 114 42 L112 60 C104 64 96 64 90 60 Z" fill="${p.fur}"/>
      <g class="walk-head">
        <path d="M104 33 L106 14 L116 27 Z M117 26 L127 12 L129 33 Z" fill="${p.fur}"/>
        <path d="M107 28 L108 19 L113 25 Z M120 25 L125.5 17 L126 28 Z" fill="${p.inner}"/>
        <ellipse cx="116" cy="41" rx="16" ry="14" fill="${p.fur}"/>
        <ellipse cx="122" cy="47" rx="8" ry="5.5" fill="${p.belly}"/>
        <ellipse cx="110.5" cy="39" rx="3.4" ry="4.2" fill="${EYE}"/><ellipse cx="122" cy="39" rx="3.4" ry="4.2" fill="${EYE}"/>
        <circle cx="111.5" cy="37.5" r="1.1" fill="#fff"/><circle cx="123" cy="37.5" r="1.1" fill="#fff"/>
        <path d="M125 44 h4 l-2 2.4 z" fill="${p.nose}"/>
        <path d="M127 46.4 q-2 2.4 -4 1 M127 46.4 q2 2.4 4 1" stroke="${EYE}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
        <path d="M130 45 l12 -2 M130 48 l11 3" stroke="#8a5a3b" stroke-width="1.1" stroke-linecap="round"/>
      </g>
    </g>
    ${leg('l1', 54, 60, 8, 38, p.fur, p.paw)}${leg('l2', 97, 60, 8, 38, p.fur, p.paw)}`),

  tiger: (p) => walkWrap(`
    <g class="walk-tail">
      <path d="M26 58 C10 64 8 88 22 94" stroke="${p.fur}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M26 58 C10 64 8 88 22 94" stroke="${p.dark}" stroke-width="7" fill="none" stroke-dasharray="3.5 7"/>
      <circle cx="23" cy="94.5" r="4" fill="${p.dark}"/>
    </g>
    ${leg('l2', 36, 66, 12, 38, '#d9822c', p.paw)}${leg('l1', 100, 66, 12, 38, '#d9822c', p.paw)}
    <g class="walk-body">
      <path d="M24 62 C24 46 42 40 66 42 C90 40 112 38 120 54 C124 68 112 80 94 80 L46 80 C32 80 24 74 24 62 Z" fill="${p.fur}"/>
      <ellipse cx="72" cy="76" rx="32" ry="6" fill="${p.belly}"/>
      <path d="M42 45 q4 8 0 16 M54 42 q5 9 0 19 M66 42 q5 9 0 19 M78 41 q5 9 0 19 M90 41 q5 9 0 19 M102 42 q4 8 0 16 M34 56 q4 5 2 12" stroke="${p.dark}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <g class="walk-head">
        <circle cx="120" cy="30" r="6.5" fill="${p.fur}"/><circle cx="138" cy="30" r="6.5" fill="${p.fur}"/>
        <circle cx="120" cy="31" r="3.4" fill="${p.inner}"/><circle cx="138" cy="31" r="3.4" fill="${p.inner}"/>
        <ellipse cx="131" cy="46" rx="20" ry="17" fill="${p.fur}"/>
        <path d="M127 31 l1 6 M133 30 v7 M114 42 l6 1 M114 48 l6 0" stroke="${p.dark}" stroke-width="2.8" stroke-linecap="round"/>
        <ellipse cx="138" cy="53" rx="12" ry="8" fill="${p.belly}"/>
        <ellipse cx="126" cy="42" rx="3.4" ry="4" fill="${EYE}"/><ellipse cx="139" cy="42" rx="3.4" ry="4" fill="${EYE}"/>
        <circle cx="127" cy="40.5" r="1.1" fill="#fff"/><circle cx="140" cy="40.5" r="1.1" fill="#fff"/>
        <path d="M145 48 h5 l-2.5 3 z" fill="${p.nose}"/>
        <path d="M147.5 51 q-2 3 -4.5 1.2 M147.5 51 q2 3 4.5 1.2" stroke="${EYE}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <path d="M150 51 l9 -2 M150 54 l8 3" stroke="#6b4a33" stroke-width="1.1" stroke-linecap="round"/>
      </g>
    </g>
    ${leg('l1', 44, 66, 13, 40, p.fur, p.paw)}${leg('l2', 108, 66, 13, 40, p.fur, p.paw)}`),

  lion: (p) => {
    const dots = Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      return `<circle cx="${(126 + 26 * Math.cos(a)).toFixed(1)}" cy="${(46 + 25 * Math.sin(a)).toFixed(1)}" r="8" fill="${p.mane}"/>`;
    }).join('');
    return walkWrap(`
    <g class="walk-tail">
      <path d="M26 58 C8 66 8 88 18 94" stroke="${p.fur}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <ellipse cx="17" cy="96" rx="6" ry="7" fill="${p.mane}"/>
    </g>
    ${leg('l2', 36, 66, 12, 38, p.dark, p.dark)}${leg('l1', 98, 66, 12, 38, p.dark, p.dark)}
    <g class="walk-body">
      <path d="M24 62 C24 46 42 42 66 44 C90 42 108 42 116 54 C120 68 110 80 92 80 L46 80 C32 80 24 74 24 62 Z" fill="${p.fur}"/>
      <ellipse cx="70" cy="76" rx="30" ry="5.5" fill="${p.belly}"/>
      <g class="walk-head">
        <ellipse cx="126" cy="46" rx="27" ry="26" fill="${p.mane}"/>${dots}<ellipse cx="127" cy="46" rx="22" ry="21" fill="${p.mane2}"/>
        <circle cx="121" cy="31" r="5" fill="${p.fur}"/><circle cx="137" cy="31" r="5" fill="${p.fur}"/>
        <ellipse cx="132" cy="47" rx="16" ry="15" fill="${p.fur}"/>
        <ellipse cx="139" cy="54" rx="10" ry="7" fill="${p.belly}"/>
        <ellipse cx="128" cy="43" rx="3.2" ry="3.8" fill="${EYE}"/><ellipse cx="139" cy="43" rx="3.2" ry="3.8" fill="${EYE}"/>
        <circle cx="129" cy="41.6" r="1" fill="#fff"/><circle cx="140" cy="41.6" r="1" fill="#fff"/>
        <path d="M144 49 h5 l-2.5 3 z" fill="${p.nose}"/>
        <path d="M146.5 52 q-2 3 -4.5 1.2 M146.5 52 q2 3 4.5 1.2" stroke="${EYE}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      </g>
    </g>
    ${leg('l1', 44, 66, 13, 40, p.fur, p.paw)}${leg('l2', 106, 66, 13, 40, p.fur, p.paw)}`);
  },

  wolf: (p) => walkWrap(`
    <g class="walk-tail">
      <path d="M34 52 C20 58 16 76 22 88" stroke="#7e8896" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M22 86 C22 90 22 92 23 93" stroke="${p.belly}" stroke-width="11" fill="none" stroke-linecap="round"/>
    </g>
    ${leg('l2', 42, 58, 7, 44, p.dark)}${leg('l1', 94, 58, 7, 44, p.dark)}
    <g class="walk-body">
      <path d="M30 54 C30 42 50 38 72 40 C92 40 106 42 110 52 C112 62 106 72 98 74 C88 76 78 66 66 66 C54 68 40 66 34 62 Z" fill="${p.fur}"/>
      <path d="M36 48 C52 38 84 38 102 46 C84 44 56 44 36 52 Z" fill="${p.dark}" opacity=".55"/>
      <ellipse cx="102" cy="62" rx="8" ry="11" fill="${p.belly}"/>
      <g class="walk-head">
        <path d="M106 32 L108 8 L118 26 Z M115 26 L123 6 L127 30 Z" fill="${p.fur}"/>
        <path d="M109 28 L109.5 15 L115 25 Z M118 25 L122 14 L124 28 Z" fill="${p.inner}"/>
        <ellipse cx="118" cy="37" rx="14" ry="12" fill="${p.fur}"/>
        <path d="M122 30 C132 32 142 36 148 41 C142 46 132 48 122 46 Z" fill="${p.fur}"/>
        <path d="M122 44 C132 46 141 45 147 43 C141 49 130 51 122 48 Z" fill="${p.belly}"/>
        <path d="M112 42 C114 48 120 50 124 48 L122 44 Z" fill="${p.belly}"/>
        <ellipse cx="121" cy="33" rx="3" ry="2.4" fill="${p.iris}"/><circle cx="121.4" cy="33" r="1.4" fill="${EYE}"/>
        <ellipse cx="147" cy="40.5" rx="3.2" ry="2.5" fill="${p.nose}"/>
        <path d="M130 46.5 L143 45" stroke="${EYE}" stroke-width="1.2" stroke-linecap="round"/>
      </g>
    </g>
    ${leg('l1', 48, 58, 8, 46, p.fur, p.paw)}${leg('l2', 100, 58, 8, 46, p.fur, p.paw)}`),

  fox: (p) => walkWrap(`
    <g class="walk-tail">
      <path d="M46 58 C32 52 20 56 15 66" stroke="${p.fur}" stroke-width="17" fill="none" stroke-linecap="round"/>
      <path d="M17.5 63 C15 66 14 68 13.5 70" stroke="${p.belly}" stroke-width="15" fill="none" stroke-linecap="round"/>
    </g>
    ${sockLeg('l2', 50, 62, 5.5, 36, p.dark, p.paw)}${sockLeg('l1', 86, 62, 5.5, 36, p.dark, p.paw)}
    <g class="walk-body">
      <ellipse cx="68" cy="60" rx="29" ry="12" fill="${p.fur}"/>
      <ellipse cx="72" cy="67" rx="18" ry="4.5" fill="${p.belly}"/>
      <g class="walk-head">
        <path d="M94 40 L95 14 L106 33 Z M103 33 L113 12 L116 39 Z" fill="${p.fur}"/>
        <path d="M97 35 L97.5 22 L102.5 32 Z M106 33 L111.5 21 L113 36 Z" fill="${p.inner}"/>
        <path d="M95 14 L94.5 21 L99 19 Z M113 12 L114 19 L109.5 17 Z" fill="#3a2418"/>
        <ellipse cx="104" cy="45" rx="12.5" ry="10.5" fill="${p.fur}"/>
        <path d="M110 40 C118 42 126 46 131 49 C125 52 116 53 110 51 Z" fill="${p.fur}"/>
        <path d="M98 49 C106 55 120 55 130 50 C122 57 106 59 97 53 Z" fill="${p.belly}"/>
        <path d="M104.5 41 q2.5 -2 5 0" stroke="${EYE}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <ellipse cx="131" cy="49" rx="2.6" ry="2.2" fill="${p.nose}"/>
      </g>
    </g>
    ${sockLeg('l1', 54, 62, 6.5, 38, p.fur, p.paw)}${sockLeg('l2', 90, 62, 6.5, 38, p.fur, p.paw)}`),

  panda: (p) => walkWrap(`
    <g class="walk-tail"><circle cx="35" cy="56" r="5.5" fill="${p.fur}"/></g>
    ${leg('l2', 42, 76, 13, 26, p.dark, p.dark)}${leg('l1', 94, 76, 13, 26, p.dark, p.dark)}
    <g class="walk-body">
      <ellipse cx="70" cy="60" rx="37" ry="23" fill="${p.fur}"/>
      <path d="M84 40 C98 36 110 46 110 58 L108 80 L88 80 C90 66 88 52 80 44 Z" fill="${p.dark}"/>
      <ellipse cx="44" cy="72" rx="13" ry="11" fill="${p.dark}"/>
      <g class="walk-head">
        <circle cx="108" cy="28" r="6.5" fill="${p.dark}"/><circle cx="127" cy="27" r="6.5" fill="${p.dark}"/>
        <circle cx="119" cy="44" r="18" fill="${p.fur}"/>
        <ellipse cx="124" cy="42" rx="5.5" ry="7" fill="${p.dark}" transform="rotate(-20 124 42)"/>
        <circle cx="125" cy="41" r="2" fill="#fff"/><circle cx="125.5" cy="41" r="1.1" fill="${EYE}"/>
        <ellipse cx="133" cy="49" rx="6.5" ry="5.5" fill="${p.fur}"/>
        <ellipse cx="137" cy="47" rx="3" ry="2.2" fill="${p.nose}"/>
        <path d="M137 49.5 q-1.5 2.5 -4 1.5" stroke="${EYE}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
        <ellipse cx="120" cy="51" rx="3.2" ry="1.8" fill="#f28c8c" opacity=".45"/>
      </g>
    </g>
    ${leg('l1', 50, 76, 14, 28, p.dark, p.dark)}${leg('l2', 100, 76, 14, 28, p.dark, p.dark)}`),
};

export function sitSvg(id) {
  return SIT[id](PETS[id]);
}

export function walkSvg(id) {
  return WALK[id](PETS[id]);
}

// Таңдау терезесіне арналған кішкентай сурет
export function petPreview(id) {
  return sitSvg(id).replace('class="cat-svg"', 'class="pet-preview"');
}
