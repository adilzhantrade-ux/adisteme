// Үлгі тізім — VPS 2027, Әдөннің тапсырмалары. Жаңа аккаунт осыдан бастай алады.
// Басқа айды таңдаса, ай нөмірлері сол айға қарай өзі жылжиды.
export const TEMPLATE_LABEL = 'Желтоқсан 2026';

// Апта ережесі: 1, 3-апта — алгебра (MAT), 2, 4-апта — геометрия (GEOM).
const ALG = [1, 3];
const GEO = [2, 4];

// Бөлімдер осы ретпен көрінеді (тапсырмасы жоқ болса да).
export const SECTIONS = ['VIP', 'PREM', 'STAN', 'JUN PRO', 'SMART PRO'];

// пән, атауы, апталар, ай нөмірі, нұсқа, 1 нұсқадағы сұрақ, k: false = ҚЖ жоқ
// ТС — құрастыру жоқ, тек ПФ (app.js атауынан таниды; база нұсқа ≥ 1 талап етеді)
// VIP ↔ PREM: СТ, ҮЖ 1/2-блок, КУИЗ — құрастыру ортақ, ҚЖ мен ПФ бөлек (app.js → LINKED).
const SERIES = [
  { s: 'MAT',  n: 'VIP ТС',          w: ALG, m: 1, v: 1, q: 1,  k: false },
  { s: 'GEOM', n: 'VIP ТС',          w: GEO, m: 1, v: 1, q: 1,  k: false },
  { s: 'MAT',  n: 'VIP СТ',          w: ALG, m: 1, v: 5, q: 20 },
  { s: 'MAT',  n: 'VIP ҮЖ 1-блок',   w: ALG, m: 1, v: 3, q: 30 },
  { s: 'MAT',  n: 'VIP ҮЖ 2-блок',   w: ALG, m: 1, v: 3, q: 30 },
  { s: 'GEOM', n: 'VIP ҮЖ',          w: GEO, m: 1, v: 2, q: 30 },
  { s: 'GEOM', n: 'VIP КУИЗ',        w: GEO, m: 1, v: 1, q: 50, k: false },

  { s: 'MAT',  n: 'PREM ТС',         w: ALG, m: 1, v: 1, q: 1,  k: false },
  { s: 'GEOM', n: 'PREM ТС',         w: GEO, m: 1, v: 1, q: 1,  k: false },
  { s: 'MAT',  n: 'PREM СТ',         w: ALG, m: 1, v: 5, q: 20 },
  { s: 'MAT',  n: 'PREM ҮЖ 1-блок',  w: ALG, m: 1, v: 3, q: 25 },
  { s: 'MAT',  n: 'PREM ҮЖ 2-блок',  w: ALG, m: 1, v: 3, q: 25 },
  { s: 'GEOM', n: 'PREM КУИЗ',       w: GEO, m: 1, v: 1, q: 50, k: false },

  { s: 'MAT',  n: 'STAN ТС',         w: ALG, m: 1, v: 1, q: 1,  k: false },
  { s: 'GEOM', n: 'STAN ТС',         w: GEO, m: 1, v: 1, q: 1,  k: false },
  { s: 'MAT',  n: 'STAN СТ',         w: ALG, m: 1, v: 5, q: 15 },
  { s: 'MAT',  n: 'STAN ҮЖ 1-блок',  w: ALG, m: 1, v: 3, q: 20 },
  { s: 'MAT',  n: 'STAN ҮЖ 2-блок',  w: ALG, m: 1, v: 3, q: 20 },
  { s: 'GEOM', n: 'STAN КУИЗ',       w: GEO, m: 1, v: 1, q: 50, k: false },
];

export function templateRows() {
  const rows = [];
  for (const sr of SERIES) {
    for (const week of sr.w) {
      rows.push({
        subject: sr.s,
        name: sr.n,
        week,
        base_month: sr.m,
        variants: sr.v,
        questions: sr.q,
        has_kzh: sr.k !== false,
        sort_order: rows.length + 1,
      });
    }
  }
  return rows;
}
