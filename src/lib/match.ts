import { COURSES, type Course } from "@/data/courses";
import { DONE, FIELDS, GOALS, HINTS, LEVELS, NEEDS, PREPARE, TOPICS, WISHES, type FieldId, type Skill, type WishId } from "@/data/match";
import { knowCourse } from "./similar";

export interface Profile {
  courses: string[];
  field: FieldId;
  year: number;
  season: "both" | "여름" | "겨울";
  level: number;
  done: string[];
  /** WISHES의 id나 TOPICS의 label */
  wishes: string[];
  /** 직접 적은 관심 */
  text: string;
  goals: string[];
}

/** 직접 적은 글이 어떤 관심에 가까운지 찾는다 */
export function understand(text: string) {
  const found = WISHES.filter((w) => HINTS[w.id].test(text));
  // "로컬 LLM"은 자료를 찾는 AI보다 기기 안에서 도는 AI에 가깝다
  return found.some((w) => w.id === "local") ? found.filter((w) => w.id !== "answer") : found;
}
/** 전공을 바꾸면 사라지는 선택지는 뺀다 */
export const topicsOf = (field: FieldId, wishes: string[]) => TOPICS[field].filter((t) => wishes.includes(t.label));

export const skillsOf = (course: string) => knowCourse(course).skills;
export const fieldOf = (major: string) => FIELDS.find((f) => f.words.test(major))?.id;

/** 장학금 대상인지. 공고의 학과·학년 조건이다. */
export const canGetMoney = (me: Profile, id: string) => me.year >= 3 && (id !== "sprint" || me.field === "cs" || me.field === "industrial");

export interface Match {
  course: Course;
  /** open: 지금 지원 대상, later: 학년이 되면 가능, season: 방학이 안 맞음, closed: 학과가 다름 */
  status: "open" | "later" | "season" | "closed";
  /** 줄을 세우는 데만 쓴다. 정확한 확률이 아니라서 화면에는 숫자로 보여주지 않는다. */
  score: number;
  grade: "good" | "try" | "prepare";
  reasons: string[];
  prepare: string[];
  /** 지금 추천하지 않는 이유 */
  blocked?: string;
}

const quote = (list: string[]) => list.slice(0, 3).map((c) => `‘${c}’`).join(", ");

export function match(me: Profile): Match[] {
  const from = new Map<Skill, string[]>();
  for (const c of me.courses) for (const s of skillsOf(c)) from.set(s, [...(from.get(s) ?? []), c]);
  const did = DONE.filter((d) => me.done.includes(d.id));
  const has = (s: Skill) => from.has(s) || did.some((d) => d.skills.includes(s)) || (s === "code" && me.level >= 2);
  const fitOf = (id: WishId) => WISHES.find((w) => w.id === id)!.fit;
  const wishes = [
    ...topicsOf(me.field, me.wishes).map((t) => ({ label: t.label, fit: fitOf(t.kind) })),
    ...WISHES.filter((w) => me.wishes.includes(w.id)),
    ...understand(me.text),
  ];
  const goals = GOALS.filter((g) => me.goals.includes(g.id));

  const all = COURSES.map((course): Match => {
    const need = NEEDS[course.id];
    const fit = wishes.length ? wishes.reduce((n, w) => n + w.fit[course.id], 0) / wishes.length / 3 : 0.5;
    const helped = need.helps.filter(has);
    const missing = need.must.filter((s) => !has(s));
    const ready = (missing.length ? 0 : 0.6) + 0.4 * Math.min(1, helped.length / 2);
    const comfort = Math.max(0, 1 - Math.max(0, need.level - me.level) / 2);
    const gains = goals.flatMap((g) => (g.why[course.id] && (g.id !== "money" || canGetMoney(me, course.id)) ? [g.why[course.id]!] : []));
    const gain = goals.length ? gains.length / goals.length : 0.5;
    const score = 0.35 * fit + 0.3 * ready + 0.2 * comfort + 0.15 * gain;

    const status = need.fields !== "all" && !need.fields.includes(me.field) ? "closed"
      : me.year < need.years[0] ? "later"
      : me.season !== "both" && course.season !== me.season ? "season" : "open";
    const blocked = {
      open: undefined,
      later: `${need.years[0]}학년부터 지원할 수 있어요.`,
      season: `${course.season}방학에 열리는 과정이에요.`,
      closed: `지원 대상이 ${need.who}이에요.`,
    }[status];

    const reasons: string[] = [];
    const liked = wishes.filter((w) => w.fit[course.id] >= 2);
    if (liked.length) reasons.push(`${quote([...new Set(liked.map((w) => w.label))])}에 가까운 것을 직접 만들어요.`);
    reasons.push(...gains.slice(0, 2));
    const used = [...new Set([...need.must, ...need.helps].flatMap((s) => from.get(s)?.slice(0, 2) ?? []))];
    if (used.length) reasons.push(`${quote(used)} 수업에서 배운 것을 쓸 수 있어요.`);
    const helpful = did.filter((d) => d.skills.some((s) => need.must.includes(s) || need.helps.includes(s)));
    if (helpful.length) reasons.push(`${quote(helpful.map((d) => d.label))} 경험이 도움이 돼요.`);
    if (me.level >= need.level) reasons.push(`${LEVELS[me.level].me}.`);

    const prepare = missing.map((s) => PREPARE[s]!);
    if (me.level < need.level && !missing.includes("code")) prepare.push("작은 프로그램을 하나 스스로 끝까지 만들어 봐요.");
    if (course.id !== "sprint") {
      const next = need.helps.find((s) => !has(s) && PREPARE[s]);
      if (next && helped.length < 2) prepare.push(PREPARE[next]!);
    }
    if (need.notice) prepare.push(need.notice);

    return { course, status, score, blocked, reasons, prepare, grade: missing.length || comfort < 0.75 ? (score >= 0.6 ? "try" : "prepare") : score >= 0.7 ? "good" : score >= 0.45 ? "try" : "prepare" };
  });
  const order = { open: 0, later: 1, season: 2, closed: 3 };
  return all.sort((a, b) => order[a.status] - order[b.status] || b.score - a.score);
}
