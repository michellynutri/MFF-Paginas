// Calendário de dias úteis da equipe da MIA — cópia enxuta de
// packages/shared/src/business-days.ts do app (mmf-acompanhamento), regra do
// Vinícius de 07/11/2026. O prazo de "48 h" do plano conta 2 dias úteis: não
// contam sábado, domingo, feriados nacionais (+ Carnaval, Sexta-feira Santa,
// Corpus Christi), 9 de julho (SP), emendas (feriado na terça emenda a segunda;
// na quinta, a sexta) e o recesso de 20/12 até a volta em 05/01.
// Mudou a regra lá → mudar aqui. Tudo no fuso de São Paulo (UTC-3, sem horário
// de verão).

const DAY = 86_400_000;
const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (y: number, m: number, d: number) => {
  const t = new Date(Date.UTC(y, m - 1, d));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
};
const shiftKey = (k: string, days: number) =>
  new Date(Date.parse(`${k}T12:00:00Z`) + days * DAY).toISOString().slice(0, 10);
const weekday = (k: string) => new Date(`${k}T12:00:00Z`).getUTCDay();
const isWeekend = (k: string) => weekday(k) === 0 || weekday(k) === 6;

// Domingo de Páscoa (Meeus/Jones/Butcher).
function easterSunday(y: number): string {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return keyOf(y, month, day);
}

const FIXED: Array<[number, number]> = [
  [1, 1],
  [4, 21],
  [5, 1],
  [7, 9],
  [9, 7],
  [10, 12],
  [11, 2],
  [11, 15],
  [11, 20],
  [12, 25],
];

const cache = new Map<number, Set<string>>();
function holidaysOf(y: number): Set<string> {
  const hit = cache.get(y);
  if (hit) return hit;
  const out = new Set<string>();
  for (const [m, d] of FIXED) out.add(keyOf(y, m, d));
  const easter = easterSunday(y);
  for (const delta of [-48, -47, -2, 60]) out.add(shiftKey(easter, delta));
  for (const k of [...out]) {
    const wd = weekday(k);
    const bridge = wd === 2 ? shiftKey(k, -1) : wd === 4 ? shiftKey(k, 1) : null;
    if (bridge) out.add(bridge);
  }
  cache.set(y, out);
  return out;
}

const plainBusiness = (k: string) => !isWeekend(k) && !holidaysOf(+k.slice(0, 4)).has(k);

function recessOf(y: number): { start: string; back: string } {
  let start = keyOf(y, 12, 20);
  while (!plainBusiness(start)) start = shiftKey(start, -1);
  let back = keyOf(y + 1, 1, 5);
  while (!plainBusiness(back)) back = shiftKey(back, 1);
  return { start, back };
}

export function isBusinessDay(k: string): boolean {
  if (!plainBusiness(k)) return false;
  const y = +k.slice(0, 4);
  for (const r of [recessOf(y - 1), recessOf(y)]) if (k >= r.start && k < r.back) return false;
  return true;
}

/** O dia (AAAA-MM-DD) de São Paulo daquele instante. */
export const brtDateKey = (at: Date) => new Date(at.getTime() - 3 * 3_600_000).toISOString().slice(0, 10);

/** Dia (AAAA-MM-DD) em que vence o prazo de `days` dias úteis contado de `from`. */
export function slaDueKey(from: Date, days = 2): string {
  let k = brtDateKey(from);
  while (!isBusinessDay(k)) k = shiftKey(k, 1);
  for (let i = 0; i < days; i++) {
    k = shiftKey(k, 1);
    while (!isBusinessDay(k)) k = shiftKey(k, 1);
  }
  return k;
}

const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
/** "sexta, 04/12" */
export function rotuloDia(k: string): string {
  return `${DIAS[weekday(k)]}, ${k.slice(8, 10)}/${k.slice(5, 7)}`;
}
