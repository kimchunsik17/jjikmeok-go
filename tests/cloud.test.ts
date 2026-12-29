import { describe, expect, it } from "vitest";
import { KIRO_STEPS, SERVICES, THREATS } from "@/data/cloud";
import { cloudPassed, cloudReducer, cloudReview, cloudScore, currentStep, currentThreat, INITIAL_CLOUD, siteOdds, type CloudState } from "@/lib/cloud";

/** misses에 든 것만 틀리면서 결과 화면까지 간다 */
function play(from: CloudState, misses: string[] = [], flawed = false) {
  let s = from;
  for (let guard = 0; s.phase !== "end"; guard++) {
    if (guard > 100) throw new Error("끝나지 않음");
    const step = s.phase === "kiro" && currentStep(s);
    const threat = s.phase === "defense" && !s.clash && currentThreat(s);
    if (step) s = cloudReducer(s, { type: "pick", step: step.id, option: step.options.findIndex((o) => !!o.why === misses.includes(step.id)) });
    else if (threat) {
      const kind = !misses.includes(threat.id) ? "right" : flawed ? "flawed" : "open";
      s = cloudReducer(s, { type: "defend", change: { setting: threat.id, option: threat.options.findIndex((o) => o.kind === kind) } });
    } else s = cloudReducer(s, { type: "next" });
  }
  return s;
}
const ALL = [...KIRO_STEPS.map((k) => k.id), ...THREATS.map((t) => t.id)];
const defense = (() => {
  let s = cloudReducer(cloudReducer(INITIAL_CLOUD, { type: "next" }), { type: "next" });
  for (const k of KIRO_STEPS) s = cloudReducer(s, { type: "pick", step: k.id, option: k.options.findIndex((o) => !o.why) });
  while (s.phase !== "defense") s = cloudReducer(s, { type: "next" });
  return s;
})();
const right = (i: number) => ({ setting: THREATS[i].id, option: THREATS[i].options.findIndex((o) => o.kind === "right") });

describe("AWS 게임 문제", () => {
  it("문제는 10개이고 정답은 하나씩이다", () => {
    expect(new Set(ALL).size).toBe(10);
    for (const k of KIRO_STEPS) expect(k.options.filter((o) => !o.why)).toHaveLength(1);
    for (const t of THREATS) expect(t.options.map((o) => o.kind).sort()).toEqual(["flawed", "open", "right"]);
  });
  it("모든 서비스가 공격 하나 이상과 이어지고, 과한 설정에는 이유가 있다", () => {
    for (const s of SERVICES) expect(THREATS.some((t) => t.service === s.id)).toBe(true);
    for (const t of THREATS) expect(t.options.find((o) => o.kind === "flawed")!.why).toBeTruthy();
  });
});

describe("생성된 빵집", () => {
  it("틀린 문장마다 서로 다른 이상한 모습이 하나씩 있다", () => {
    const wrong = KIRO_STEPS.flatMap((k) => k.options.filter((o) => o.why));
    expect(new Set(wrong.map((o) => o.odd?.id)).size).toBe(8);
    for (const k of KIRO_STEPS) expect(k.options.find((o) => !o.why)!.odd).toBeUndefined();
  });
  it("틀린 만큼만 이상해지고, 다 맞으면 멀쩡하다", () => {
    expect(siteOdds(play(INITIAL_CLOUD))).toEqual([]);
    expect(siteOdds(play(INITIAL_CLOUD, ["requirements", "secret", "door"]))).toHaveLength(2);
  });
});

describe("방어", () => {
  it("맞는 설정만 공격을 막는다. 열어 두거나 지나치게 막으면 실패한다", () => {
    THREATS[0].options.forEach((o, option) => {
      const s = cloudReducer(defense, { type: "defend", change: { setting: "door", option } });
      expect(s.outcomes.door).toBe(o.kind === "right" ? "safe" : "hit");
    });
  });
  it("다른 설정을 바꾸면 지금 공격은 못 막지만, 나중 공격은 그대로 버틸 수 있다", () => {
    let s = cloudReducer(defense, { type: "defend", change: right(1) });
    expect(s.outcomes).toEqual({ door: "hit" });
    s = cloudReducer(cloudReducer(s, { type: "next" }), { type: "defend" });
    expect(s.outcomes).toEqual({ door: "hit", photo: "safe" });
  });
  it("장면을 보기 전에는 설정을 또 바꿀 수 없다", () => {
    const s = cloudReducer(defense, { type: "defend" });
    expect(cloudReducer(s, { type: "defend", change: right(0) })).toBe(s);
  });
});

describe("점수와 재도전", () => {
  it("하나 틀릴 때마다 10점씩 줄고 80점부터 합격이다", () => {
    for (let n = 0; n <= ALL.length; n++) {
      const s = play(INITIAL_CLOUD, ALL.slice(0, n));
      expect(cloudScore(s)).toBe(100 - n * 10);
      expect(cloudPassed(s)).toBe(n <= 2);
    }
  });
  it.each([["Kiro만", ["design", "tasks", "secret"], "kiro"], ["공격만", ["door", "flood", "erase"], "defense"]])("%s 틀리면 그것만 다시 하고 100점이 될 수 있다", (_, misses, phase) => {
    const failed = play(INITIAL_CLOUD, misses);
    const again = cloudReducer(failed, { type: "retry" });
    expect(again).toMatchObject({ phase, attempt: 2 });
    expect(Object.keys(again.past).sort()).toEqual([...misses].sort());
    expect(cloudScore(again)).toBe(70);
    expect(cloudScore(play(again))).toBe(100);
  });
  it("부장이 틀린 이유를 모두 말한다", () => {
    const s = play(INITIAL_CLOUD, ["secret", "inject", "account"], true);
    const said = cloudReview(s).map((l) => l.text).join("\n");
    for (const why of Object.values(s.misses)) expect(said).toContain(why);
    expect(cloudReview(play(INITIAL_CLOUD))).toHaveLength(4);
  });
});
