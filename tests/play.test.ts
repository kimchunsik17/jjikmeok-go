import { describe, expect, it } from "vitest";
import * as cloud from "@/data/cloud";
import * as repair from "@/data/repair";
import * as robot from "@/data/robot";
import * as sprint from "@/data/sprint";
import { firstWrong, judgeCuts, judgeDocs, type Picks, type Step } from "@/lib/play";

const GAMES: [string, Step[], object][] = [
  ["신입 개발자", sprint.STEPS, sprint.WORDS],
  ["웹 개발자", cloud.STEPS, cloud.WORDS],
  ["RAG 수리소", repair.STEPS, repair.WORDS],
  ["로봇", robot.STEPS, robot.WORDS],
];
const right = (steps: Step[]): Picks => Object.fromEntries(steps.map((s) => [s.id, s.cards.find((c) => !c.why)!.v]));

describe.each(GAMES)("%s 게임의 문제", (_, steps, words) => {
  it("단계마다 알맞은 카드는 하나이고 카드 이름이 겹치지 않는다", () => {
    for (const s of steps) {
      expect(s.cards.filter((c) => !c.why), s.id).toHaveLength(1);
      expect(new Set(s.cards.map((c) => c.v)).size).toBe(3);
    }
  });
  it("모두 알맞게 고르면 통과한다", () => {
    expect(firstWrong(steps, right(steps))).toBeUndefined();
  });
  it("하나만 틀리면 그 단계를 짚는다", () => {
    for (const s of steps) for (const c of s.cards.filter((c) => c.why)) expect(firstWrong(steps, { ...right(steps), [s.id]: c.v })?.id).toBe(s.id);
  });
  it("여러 개 틀리면 앞의 것부터 짚는다", () => {
    const picks = Object.fromEntries(steps.map((s) => [s.id, s.cards.find((c) => c.why)!.v]));
    expect(firstWrong(steps, picks)?.id).toBe(steps[0].id);
  });
  it("문장 속 {이름}은 모두 풀이가 있다", () => {
    const names = steps.flatMap((s) => [...`${s.q} ${s.sub ?? ""}`.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
    for (const n of names) expect(words).toHaveProperty(n);
  });
});

it("틀린 카드마다 해 보는 장면의 말이 있다", () => {
  for (const c of sprint.STEPS.flatMap((s) => s.cards).filter((c) => c.why)) expect(sprint.BOSS_SAYS[c.v], c.v).toBeTruthy();
  for (const s of cloud.STEPS) {
    expect(s.good, s.id).toBeTruthy();
    for (const c of s.cards.filter((c) => c.why)) expect(c.say, c.v).toBeTruthy();
  }
  for (const c of repair.STEPS.flatMap((s) => s.cards).filter((c) => c.why)) expect(repair.ANSWERS[c.v], c.v).toBeTruthy();
});

describe("RAG 수리소의 퍼즐", () => {
  it("이번 공고만 남겨야 통과한다", () => {
    expect(judgeDocs(new Set(["now"]))).toBe("now");
    expect(judgeDocs(new Set(["now", "old"]))).toBe("old");
    expect(judgeDocs(new Set(["old"]))).toBe("old");
    expect(judgeDocs(new Set(["now", "menu"]))).toBe("junk");
    expect(judgeDocs(new Set(["now", "old", "club"]))).toBe("junk");
  });
  it("과정 사이만 잘라야 통과한다", () => {
    expect(judgeCuts(repair.ROWS, new Set([1, 3]))).toBe("fit");
    expect(judgeCuts(repair.ROWS, new Set([1]))).toBe("mixed");
    expect(judgeCuts(repair.ROWS, new Set())).toBe("mixed");
    expect(judgeCuts(repair.ROWS, new Set([0, 1, 2, 3, 4]))).toBe("tiny");
  });
});
