import { describe, expect, it } from "vitest";
import { PASS_SCORE, STAGES } from "@/data/sprint";
import { INITIAL_SPRINT, passed, reviewLines, sprintReducer, sprintScore, wrongSlots, type Picks, type SprintAction, type SprintState } from "@/lib/sprint";

const SLOTS = STAGES.flatMap((s) => s.slots);
const right = (i: number) => SLOTS[i].options.findIndex((o) => !o.why);
const wrong = (i: number) => SLOTS[i].options.findIndex((o) => o.why);
const picksWith = (misses: number): Picks => Object.fromEntries(SLOTS.map((s, i) => [s.id, i < misses ? wrong(i) : right(i)]));
const play = (from: SprintState, picks: Picks) => {
  let s = from;
  while (s.phase !== "end") {
    const actions: SprintAction[] =
      s.phase === "work" ? [...STAGES[s.stage].slots.map((x): SprintAction => ({ type: "pick", slot: x.id, option: picks[x.id]! })), { type: "send" }] : [{ type: "next" }];
    s = actions.reduce(sprintReducer, s);
  }
  return s;
};

describe("스프린트 문제", () => {
  it("문장 자리는 10개이고, 자리마다 맞는 문장은 하나다", () => {
    expect(new Set(SLOTS.map((s) => s.id)).size).toBe(10);
    for (const s of SLOTS) expect(s.options.filter((o) => !o.why)).toHaveLength(1);
  });
  it("정답 위치가 한쪽에 몰리지 않는다", () => {
    for (const pos of [0, 1, 2]) expect(SLOTS.filter((_, i) => right(i) === pos).length).toBeLessThanOrEqual(4);
  });
});

describe("점수", () => {
  it("하나 틀릴 때마다 10점씩 줄고 80점부터 합격이다", () => {
    for (let n = 0; n <= 10; n++) {
      expect(sprintScore(picksWith(n))).toBe(100 - n * 10);
      expect(passed(picksWith(n))).toBe(100 - n * 10 >= PASS_SCORE);
    }
  });
  it("고르지 않은 자리는 점수가 없다", () => expect(sprintScore({})).toBe(0));
});

describe("진행", () => {
  it("두 문장을 모두 고르기 전에는 보낼 수 없다", () => {
    const work = [{ type: "next" }, { type: "next" }].reduce((s, a) => sprintReducer(s, a as SprintAction), INITIAL_SPRINT);
    expect(work.phase).toBe("work");
    const one = sprintReducer(work, { type: "pick", slot: "target", option: 0 });
    expect(sprintReducer(one, { type: "send" })).toBe(one);
    expect(sprintReducer(work, { type: "pick", slot: "check", option: 0 })).toBe(work);
  });
  it("다시 도전하면 맞은 문장은 남고 틀린 문장은 기록으로 옮겨진다", () => {
    const failed = play(INITIAL_SPRINT, picksWith(3));
    const again = sprintReducer(failed, { type: "retry" });
    expect(again).toMatchObject({ phase: "work", stage: 0, attempt: 2 });
    expect(Object.keys(again.past)).toEqual(SLOTS.slice(0, 3).map((s) => s.id));
    expect(Object.keys(again.picks)).toHaveLength(7);
    expect(passed(play(again, picksWith(0)).picks)).toBe(true);
  });
});

describe("부장의 평가", () => {
  it("틀린 문장의 이유를 모두 말하고, 만점이면 이유가 없다", () => {
    const picks = picksWith(4);
    const said = reviewLines(picks).map((l) => l.text).join("\n");
    for (const id of wrongSlots(picks)) expect(said).toContain(SLOTS.find((s) => s.id === id)!.options[picks[id]!].why);
    expect(reviewLines(picksWith(0))).toHaveLength(3);
  });
});
