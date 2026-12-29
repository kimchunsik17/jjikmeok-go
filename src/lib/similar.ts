import { COURSE_DB } from "@/data/courseDb";
import { SKILLS, type Skill } from "@/data/match";

/*
 * 코사인 유사도로 가장 비슷한 과목 이름을 찾는다.
 * 이름을 한 글자와 두 글자 조각으로 나눠 숫자 목록(벡터)으로 바꾸고, 두 목록이 가리키는 방향이 얼마나 같은지 잰다.
 * 글자만 비교하므로 글자가 다르고 뜻만 같은 이름은 잇지 못한다.
 */
type Vector = Map<string, number>;

/** 띄어쓰기, 괄호 속 말, 뒤에 붙은 번호는 비교하지 않는다 */
const normal = (name: string) =>
  name.normalize("NFKC").toLowerCase().replace(/\([^)]*\)/g, "").replace(/[\s·\-_:,]/g, "").replace(/(?<=[가-힣])(i{1,3}|iv|\d)$/, "");

/** 어느 과목에나 붙는 꼬리말. 이것만 같으면 비슷하다고 볼 수 없다. */
const TAIL = /(?<=.{2})(학개론|개론|원론|입문|의이해|및실습|실습|특론|개설)$/;

function pieces(name: string) {
  const text = normal(name).replace(TAIL, "");
  const list = [...text];
  for (let i = 0; i < text.length - 1; i++) list.push(text.slice(i, i + 2));
  return list;
}

const seen = new Map<string, number>();
for (const c of COURSE_DB) for (const p of new Set(pieces(c.name))) seen.set(p, (seen.get(p) ?? 0) + 1);
/** "학", "개론"처럼 여러 과목에 나오는 조각은 가볍게, 드문 조각은 무겁게 본다. 한 글자는 우연히 겹치기 쉬워 반만 센다. */
const weight = (p: string) => Math.log((COURSE_DB.length + 1) / ((seen.get(p) ?? 0) + 1)) * (p.length === 1 ? 0.5 : 1);

function vectorOf(name: string): Vector {
  const v: Vector = new Map();
  for (const p of pieces(name)) v.set(p, (v.get(p) ?? 0) + weight(p));
  return v;
}
const size = (v: Vector) => Math.sqrt([...v.values()].reduce((n, x) => n + x * x, 0));

export function cosine(a: Vector, b: Vector) {
  let dot = 0;
  for (const [p, x] of a) dot += x * (b.get(p) ?? 0);
  return dot / (size(a) * size(b) || 1);
}

const DB = COURSE_DB.map((c) => ({ ...c, key: normal(c.name), vector: vectorOf(c.name) }));
/** 이보다 덜 비슷하면 억지로 잇지 않는다 */
export const ENOUGH = 0.5;

export function nearest(name: string) {
  const v = vectorOf(name);
  return DB.map((c) => ({ name: c.name, skills: c.skills, score: cosine(v, c.vector) })).reduce((a, b) => (b.score > a.score ? b : a));
}

export interface Known {
  skills: Skill[];
  /** 목록에 없어서 대신 참고한 과목과 비슷한 정도(0~1) */
  like?: { name: string; score: number };
}

const memory = new Map<string, Known>();

/** 같은 이름, 비슷한 이름, 이름에 든 낱말 순서로 알아본다 */
export function knowCourse(name: string): Known {
  const old = memory.get(name);
  if (old) return old;
  const same = DB.find((c) => c.key === normal(name));
  const near = same ? null : nearest(name);
  const known: Known = same ? { skills: same.skills }
    : near!.score >= ENOUGH ? { skills: near!.skills, like: { name: near!.name, score: near!.score } }
    : { skills: (Object.keys(SKILLS) as Skill[]).filter((s) => SKILLS[s].words.test(name) && !SKILLS[s].not?.test(name)) };
  memory.set(name, known);
  return known;
}
