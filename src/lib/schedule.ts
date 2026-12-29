import type { Course } from "@/data/courses";
import { HOLIDAYS, PLANS, TERMS, type Span } from "@/data/schedule";

const DAY = 864e5;
const WEEK = "일월화수목금토";
/** 1970-01-01부터 센 날짜 번호. 시간대에 흔들리지 않게 UTC로만 계산한다. */
export const dayOf = (iso: string) => Date.parse(`${iso}T00:00Z`) / DAY;
const isoOf = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
const weekday = (n: number) => (n + 4) % 7;

/** 3~8월에는 여름, 9~2월에는 겨울 방학을 앞에 내세운다 */
export const seasonOf = (month: number) => (month >= 3 && month <= 8 ? "여름" : "겨울");
export const todayIso = (d = new Date()) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");

export const monthName = (m: string) => `${Number(m.slice(5))}월`;
export function spanText({ from, to }: Span) {
  const one = (s: string) => `${Number(s.slice(5, 7))}.${Number(s.slice(8))} ${WEEK[weekday(dayOf(s))]}`;
  return from === to ? one(from) : `${one(from)} ~ ${one(to)}`;
}

export interface CalendarEvent extends Span { id: number; pbl: boolean }
/** 한 주 안에서 그리는 막대. col은 1(일)~7(토), row는 겹치지 않게 나눈 줄 */
export interface Bar { event: CalendarEvent; col: number; end: number; row: number; fromBefore: boolean; toAfter: boolean }
export interface Day { iso: string; day: number; inMonth: boolean; red: boolean; holiday?: string }

export function monthOf(course: Course, month: string) {
  const first = dayOf(`${month}-01`);
  const d = new Date(first * DAY);
  const last = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0) / DAY;
  const events: CalendarEvent[] = [
    ...PLANS[course.id].list.map((e) => ({ ...e, pbl: true })),
    ...TERMS[course.season].list.map((e) => ({ ...e, pbl: false })),
  ].map((e, id) => ({ ...e, id })).filter((e) => dayOf(e.from) <= last && dayOf(e.to) >= first);

  const weeks: { days: Day[]; bars: Bar[] }[] = [];
  for (let sun = first - weekday(first); sun <= last; sun += 7) {
    const days = Array.from({ length: 7 }, (_, i): Day => {
      const n = sun + i;
      const iso = isoOf(n);
      const inMonth = n >= first && n <= last;
      return { iso, day: Number(iso.slice(8)), inMonth, red: i === 0 || iso in HOLIDAYS, holiday: inMonth ? HOLIDAYS[iso] : undefined };
    });
    const rows: [number, number][][] = [];
    const bars = events
      .map((event) => {
        const from = dayOf(event.from);
        const to = dayOf(event.to);
        let a = Math.max(from, sun, first);
        let z = Math.min(to, sun + 6, last);
        if (event.weekdays) { a = Math.max(a, sun + 1); z = Math.min(z, sun + 5); }
        return { event, from, to, a, z };
      })
      .filter((b) => b.a <= b.z)
      .sort((p, q) => Number(q.event.pbl) - Number(p.event.pbl) || p.a - q.a || q.z - p.z)
      .map(({ event, from, to, a, z }): Bar => {
        let row = 0;
        while (rows[row]?.some(([x, y]) => a <= y && z >= x)) row++;
        (rows[row] ??= []).push([a, z]);
        return { event, col: a - sun + 1, end: z - sun + 2, row: row + 2, fromBefore: a > from, toAfter: z < to };
      });
    weeks.push({ days, bars });
  }
  return { weeks, events: [...events].sort((a, b) => dayOf(a.from) - dayOf(b.from)) };
}
