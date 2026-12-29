import { describe, expect, it } from "vitest";
import { FOOD_DOCS, STRIP } from "@/data/puzzles";
import { checkCuts, checkFood } from "@/lib/puzzles";

/** 모든 부분집합 중 정답인 것만 모은다 */
function solutions<T>(items: T[], check: (set: Set<T>) => boolean): T[][] {
  const found: T[][] = [];
  for (let mask = 0; mask < 1 << items.length; mask++) {
    const set = new Set(items.filter((_, i) => mask & (1 << i)));
    if (check(set)) found.push([...set]);
  }
  return found;
}

describe("퍼즐", () => {
  it("자료 고르기의 정답은 2026 여름 공고 3장뿐이다", () => {
    const ids = FOOD_DOCS.map((d) => d.id);
    expect(solutions(ids, (s) => checkFood(FOOD_DOCS, s).ok)).toEqual([["nvidia", "sprint", "cloud"]]);
  });
  it("자르기의 정답은 과정이 바뀌는 두 곳뿐이다", () => {
    const gaps = STRIP.slice(1).map((_, i) => i);
    expect(solutions(gaps, (s) => checkCuts(STRIP, s).ok)).toEqual([[2, 5]]);
  });
});
