import type { FoodDoc, JigsawRound } from "@/data/puzzles";
import type { CourseId } from "./types";

export interface Check {
  ok: boolean;
  message: string;
}

export function checkFood(docs: FoodDoc[], picked: ReadonlySet<string>): Check {
  const bad = docs.find((d) => picked.has(d.id) && !d.good);
  if (bad) return { ok: false, message: `으악, ‘${bad.tag}’ 때문에 배탈 났어요!` };
  const missing = docs.filter((d) => d.good && !picked.has(d.id)).length;
  if (missing > 0) return { ok: false, message: `아직 배고파요. 필요한 자료가 ${missing}장 더 있어요.` };
  return { ok: true, message: "냠냠! 딱 필요한 자료만 먹었어요." };
}

/** cuts의 숫자 i는 i번째 줄과 i+1번째 줄 사이를 잘랐다는 뜻이다. */
export function checkCuts(strip: { course: CourseId }[], cuts: ReadonlySet<number>): Check {
  const gaps = strip.slice(1).map((line, i) => ({ i, boundary: line.course !== strip[i].course }));
  if (gaps.some((g) => cuts.has(g.i) && !g.boundary))
    return { ok: false, message: "한 과정이 두 동강 났어요. 이름과 내용은 붙여 주세요." };
  if (gaps.some((g) => !cuts.has(g.i) && g.boundary))
    return { ok: false, message: "한 조각에 두 과정이 섞였어요. 더 잘라 주세요." };
  return { ok: true, message: "싹둑! 과정마다 한 조각씩 나뉘었어요." };
}

export function checkJigsaw(round: JigsawRound, left: number, right: number): Check {
  const wrong = [round.left[left], round.right[right]].find((p) => !p.good);
  return wrong
    ? { ok: false, message: wrong.hint ?? "다른 조각을 끼워 보세요." }
    : { ok: true, message: "딱 맞아요!" };
}
