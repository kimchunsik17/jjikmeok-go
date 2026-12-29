import { describe, expect, it } from "vitest";
import { JUDGE_CRITERIA, ORDER_CARDS, REPAIR_JIGSAW, REPAIR_STEPS, RULE_CARDS, SNAPSHOTS } from "@/data/repair";
import { checkJigsaw } from "@/lib/puzzles";
import { checkOrder, checkRules, INITIAL_REPAIR, judgeTotal, repairReducer, typingDelay, type RepairAction } from "@/lib/repair";

const run = (...actions: RepairAction[]) => actions.reduce(repairReducer, INITIAL_REPAIR);
const right = (step: number) => REPAIR_STEPS[step].choices.findIndex((c) => c.correct);

describe("심판 점수", () => {
  it("고칠수록 점수가 오르고 10점에서 100점까지 간다", () => {
    expect(SNAPSHOTS.map(judgeTotal)).toEqual([10, 30, 50, 70, 85, 100]);
    expect(SNAPSHOTS).toHaveLength(REPAIR_STEPS.length + 1);
  });
  it("항목 점수가 만점을 넘지 않고 만점 합계는 100이다", () => {
    expect(JUDGE_CRITERIA.reduce((n, c) => n + c.max, 0)).toBe(100);
    for (const s of SNAPSHOTS) for (const c of JUDGE_CRITERIA) expect(s.scores[c.id]).toBeLessThanOrEqual(c.max);
  });
});

describe("수리 진행", () => {
  const start: RepairAction = { type: "next" };
  const solveStep = (i: number): RepairAction[] => [{ type: "choose", index: right(i) }, { type: "openPuzzle" }, { type: "solve" }, { type: "next" }];

  it("단계마다 맞는 지시는 하나다", () => {
    for (const s of REPAIR_STEPS) expect(s.choices.filter((c) => c.correct)).toHaveLength(1);
  });
  it("틀린 지시는 구조를 바꾸지 않고, 같은 오답은 다시 고를 수 없다", () => {
    const wrong = right(0) === 0 ? 1 : 0;
    const s = run(start, { type: "choose", index: wrong });
    expect(s).toMatchObject({ fixed: 0, phase: "choose", tried: [wrong] });
    expect(repairReducer(s, { type: "choose", index: wrong })).toBe(s);
  });
  it("맞는 지시 뒤에 퍼즐을 풀어야 구조가 바뀐 결과가 나온다", () => {
    const s = run(start, { type: "choose", index: right(0) });
    expect(s).toMatchObject({ fixed: 0, phase: "ready" });
    expect(repairReducer(s, { type: "solve" })).toBe(s);
    expect(run(start, ...solveStep(0).slice(0, 3))).toMatchObject({ fixed: 1, phase: "result" });
  });
  it("다음 단계의 채팅은 새 증상 하나로 시작한다", () => {
    const s = run(start, ...solveStep(0));
    expect(s).toMatchObject({ fixed: 1, phase: "choose", tried: [] });
    expect(s.log.map((m) => m.text)).toEqual([REPAIR_STEPS[1].symptom]);
  });
  it("지시를 고르지 않고 퍼즐을 풀 수 없다", () => {
    expect(run({ type: "solve" }).fixed).toBe(0);
    expect(run(start, { type: "openPuzzle" }).phase).toBe("choose");
  });
  it("다섯 단계를 끝내면 완료되고, 처음부터 다시 할 수 있다", () => {
    const s = run(start, ...REPAIR_STEPS.flatMap((_, i) => solveStep(i)));
    expect(s).toMatchObject({ fixed: 5, phase: "done", firstTry: 5 });
    expect(repairReducer(s, { type: "restart" })).toBe(INITIAL_REPAIR);
  });
  it("산지니의 대답은 0.7~2.2초 뒤에, 내 말은 바로 나온다", () => {
    expect(typingDelay({ from: "user", text: "안녕" })).toBe(0);
    for (const step of REPAIR_STEPS)
      for (const text of [step.symptom, ...step.choices.map((c) => c.reply)]) {
        const ms = typingDelay({ from: "helper", pose: "idea", text });
        expect(ms).toBeGreaterThanOrEqual(700);
        expect(ms).toBeLessThanOrEqual(2200);
      }
  });
});

describe("수리 퍼즐", () => {
  it("순서 6가지 중 검색 → 프롬프트 → LLM만 정답이다", () => {
    const ids = ORDER_CARDS.map((c) => c.id as string);
    const all = ids.flatMap((a) => ids.flatMap((b) => ids.map((c) => [a, b, c]))).filter((o) => new Set(o).size === 3);
    expect(all).toHaveLength(6);
    expect(all.filter((o) => checkOrder(o).ok)).toEqual([["search", "prompt", "llm"]]);
  });
  it("규칙은 좋은 규칙 두 개만 골라야 정답이다", () => {
    const ids = RULE_CARDS.map((r) => r.id);
    const ok = Array.from({ length: 16 }, (_, m) => ids.filter((_, i) => m & (1 << i))).filter((s) => checkRules(new Set(s)).ok);
    expect(ok).toEqual([["only", "unknown"]]);
  });
  it("조각 끼우기 정답은 하나다", () => {
    const ok = [0, 1].flatMap((l) => [0, 1].map((r) => checkJigsaw(REPAIR_JIGSAW, l, r).ok));
    expect(ok.filter(Boolean)).toHaveLength(1);
  });
});
