import { describe, expect, it } from "vitest";
import { APPLES, DEFAULT_LAYOUT, DESIGN_STEPS, H, ITEMS, W, type Design, type Layout } from "@/data/robot";
import { canPlace, causes, flaws, makeHouse, simulate } from "@/lib/robot";

const GOOD = Object.fromEntries(DESIGN_STEPS.map((s) => [s.id, s.options.find((o) => !o.why)!.value])) as Design;
const house = makeHouse(DEFAULT_LAYOUT);

/** 정해진 순서의 난수로 만든 집 */
function randomLayout(seed: number): Layout {
  let n = seed * 7919 + 1;
  const next = (max: number) => (n = (n * 48271) % 2147483647) % max;
  let layout = DEFAULT_LAYOUT;
  for (let i = 0; i < 40; i++) {
    const { id } = ITEMS[next(ITEMS.length)];
    const [x, y] = [next(W), next(H)];
    if (canPlace(layout, id, x, y)) layout = { ...layout, [id]: { x, y } };
  }
  return layout;
}

describe("사과 찾는 로봇", () => {
  it("알맞은 설계는 기본 집에서 사과를 모두 찾는다", () => {
    expect(flaws(GOOD)).toEqual([]);
    expect(simulate(house, GOOD)).toMatchObject({ end: "win", found: APPLES });
  });
  it("알맞은 설계는 가구를 어떻게 놓아도 사과를 모두 찾는다", () => {
    for (let seed = 1; seed <= 200; seed++) expect(simulate(makeHouse(randomLayout(seed)), GOOD).end, `집 ${seed}`).toBe("win");
  });
  const wrong = DESIGN_STEPS.flatMap((s) => s.options.filter((o) => o.why).map((o) => [s.id, o.value] as const));
  it.each(wrong)("%s를 %s로 하면 기본 집에서 실패하고 이유가 나온다", (id, value) => {
    const design = { ...GOOD, [id]: value };
    const run = simulate(house, design);
    expect(run.end).not.toBe("win");
    expect(causes(run, design, house.things).map((c) => c.id)).toEqual([id]);
  });
  it("부딪혀 멈췄으면 아직 겪지 않은 문제는 말하지 않는다", () => {
    const design = { ...GOOD, data: "free", brain: "server" };
    expect(causes(simulate(house, design), design, house.things).map((c) => c.id)).toEqual(["data"]);
  });
  it("모든 설계 조합이 끝나고, 실패하면 고칠 것이 하나 이상 나온다", () => {
    const combos = DESIGN_STEPS.reduce<Partial<Design>[]>((list, s) => list.flatMap((d) => s.options.map((o) => ({ ...d, [s.id]: o.value }))), [{}]) as Design[];
    expect(combos).toHaveLength(81);
    for (const design of combos) {
      const run = simulate(house, design);
      if (run.end !== "win") expect(causes(run, design, house.things).length).toBeGreaterThan(0);
    }
  });
});
