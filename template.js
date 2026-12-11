// Үлгі тізім — Қазан 2026 материалдары (4.x, 2.x). Жаңа аккаунт осыдан бастай алады.
// Басқа айды таңдаса, ай нөмірлері сол айға қарай өзі жылжиды.
export const TEMPLATE_LABEL = 'Қазан 2026';

// пән, атауы, апталар (null = айлық), ай нөмірі, нұсқа, 1 нұсқадағы сұрақ, k: false = ҚЖ жасалмайды
const SERIES = [
  { s: 'MAT', n: 'SMART СТ', w: [1, 2, 3], m: 4, v: 8, q: 15 },
  { s: 'MAT', n: 'SMART АТ', w: [null], m: 4, v: 3, q: 40 },
  { s: 'MAT', n: 'SMART СТ', w: [1, 2, 3], m: 2, v: 8, q: 15 },
  { s: 'MAT', n: 'SMART АТ', w: [null], m: 2, v: 3, q: 40 },
  { s: 'MAT', n: 'SMART PRO СТ', w: [1, 2, 3], m: 4, v: 2, q: 20 },
  { s: 'MAT', n: 'SMART PRO АТ', w: [null], m: 4, v: 3, q: 40 },
  { s: 'MAT', n: 'SMART PRO СТ ҚТ', w: [1, 2, 3], m: 4, v: 1, q: 20 },
  { s: 'MAT', n: 'JUNIOR УЖ', w: [1, 2, 3, 4], m: 4, v: 3, q: 30 },
  { s: 'MAT', n: 'TURBO ҚҰЖ', w: [1, 2, 3, 4], m: 4, v: 1, q: 30 },
  { s: 'MAT', n: 'SMART QUIZ', w: [1, 2, 3, 4], m: 4, v: 1, q: 30, k: false },
  { s: 'MAT', n: 'SMART QUIZ', w: [1, 2, 3, 4], m: 2, v: 1, q: 30, k: false },
  { s: 'GEOM', n: 'SMART СТ', w: [1, 2, 3], m: 2, v: 3, q: 15 },
  { s: 'GEOM', n: 'SMART АТ', w: [null], m: 2, v: 2, q: 40 },
  { s: 'GEOM', n: 'TURBO ҚҰЖ', w: [1, 2, 3, 4], m: 1, v: 1, q: 30 },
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
