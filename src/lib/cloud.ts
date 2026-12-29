import { KIRO_STEPS, PASS_SCORE, POINTS, RESULT_LINES, THREATS, type KiroId, type ThreatId } from "@/data/cloud";
import { boss, type Line } from "@/data/story";

export type CloudPhase = "title" | "intro" | "kiro" | "site" | "buildBrief" | "build" | "defenseBrief" | "defense" | "review" | "end";
export type Outcome = "safe" | "hit";
type Config = Record<ThreatId, number>;

export interface CloudState {
  phase: CloudPhase;
  attempt: number;
  picks: Partial<Record<KiroId, number>>;
  /** 패널의 현재 설정. 공격마다 설정이 하나씩 있다. */
  config: Config;
  /** 이미 끝난 공격의 결과 */
  outcomes: Partial<Record<ThreatId, Outcome>>;
  /** 막 끝난 공격. 장면을 보여준 뒤 next로 넘어간다. */
  clash: ThreatId | null;
  /** 이번 회차에 틀린 이유. 부장이 평가 때 말한다. */
  misses: Partial<Record<KiroId | ThreatId, string>>;
  /** 지난 회차의 misses */
  past: CloudState["misses"];
}
export type CloudAction =
  | { type: "next" }
  | { type: "pick"; step: KiroId; option: number }
  /** 설정 하나를 바꾸고 공격을 맞는다. change가 없으면 지금 설정으로 버틴다. */
  | { type: "defend"; change?: { setting: ThreatId; option: number } }
  | { type: "retry" }
  | { type: "restart" };

const openConfig = () => Object.fromEntries(THREATS.map((t) => [t.id, t.options.findIndex((o) => o.kind === "open")])) as Config;

export const INITIAL_CLOUD: CloudState = {
  phase: "title", attempt: 1, picks: {}, config: openConfig(), outcomes: {}, clash: null, misses: {}, past: {},
};

export const currentThreat = (s: CloudState) => THREATS.find((t) => t.id === s.clash) ?? THREATS.find((t) => !s.outcomes[t.id]);
export const currentStep = (s: CloudState) => KIRO_STEPS.find((k) => s.picks[k.id] === undefined);

/** 틀린 문장 때문에 생성된 빵집에서 이상해 보이는 모습 */
export const siteOdds = (s: CloudState) => KIRO_STEPS.flatMap((k) => k.options[s.picks[k.id] ?? -1]?.odd ?? []);

export const cloudScore = (s: CloudState) => {
  const kiro = KIRO_STEPS.filter((k) => s.picks[k.id] !== undefined && !s.misses[k.id]).length;
  return (kiro + Object.values(s.outcomes).filter((o) => o === "safe").length) * POINTS;
};
export const cloudPassed = (s: CloudState) => cloudScore(s) >= PASS_SCORE;

/** 다음 막. 다시 도전할 때는 남은 일이 있는 막만 거친다. */
function following(s: CloudState): CloudPhase {
  const again = s.attempt > 1;
  switch (s.phase) {
    case "title": return "intro";
    case "intro": return "kiro";
    case "kiro": return "site";
    case "site": return !again ? "buildBrief" : currentThreat(s) ? "defense" : "review";
    case "buildBrief": return "build";
    case "build": return "defenseBrief";
    case "defenseBrief": return "defense";
    case "defense": return "review";
    case "review": return "end";
    case "end": return "end";
  }
}

export function cloudReducer(state: CloudState, action: CloudAction): CloudState {
  switch (action.type) {
    case "restart":
      return INITIAL_CLOUD;

    case "next": {
      if (state.phase === "kiro" && currentStep(state)) return state;
      if (state.phase === "defense") {
        if (!state.clash) return state;
        const rest = { ...state, clash: null };
        return currentThreat(rest) ? rest : { ...rest, phase: "review" };
      }
      return { ...state, phase: following(state) };
    }

    case "pick": {
      const step = currentStep(state);
      const option = step?.options[action.option];
      if (state.phase !== "kiro" || step?.id !== action.step || !option) return state;
      return {
        ...state,
        picks: { ...state.picks, [step.id]: action.option },
        misses: option.why ? { ...state.misses, [step.id]: option.why } : state.misses,
      };
    }

    case "defend": {
      const threat = currentThreat(state);
      if (state.phase !== "defense" || state.clash || !threat) return state;
      const { change } = action;
      if (change && !THREATS.find((t) => t.id === change.setting)?.options[change.option]) return state;
      const config = change ? { ...state.config, [change.setting]: change.option } : state.config;
      const option = threat.options[config[threat.id]];
      const safe = option.kind === "right";
      return {
        ...state,
        config,
        clash: threat.id,
        outcomes: { ...state.outcomes, [threat.id]: safe ? "safe" : "hit" },
        misses: safe ? state.misses : { ...state.misses, [threat.id]: option.why ?? threat.why },
      };
    }

    case "retry": {
      if (state.phase !== "end") return state;
      // 해낸 것은 남기고, 틀린 문장과 뚫린 공격만 다시 한다
      const kept = <T extends object>(all: T) => Object.fromEntries(Object.entries(all).filter(([id]) => !(id in state.misses))) as T;
      const open = openConfig();
      const config = Object.fromEntries(THREATS.map((t) => [t.id, state.misses[t.id] ? open[t.id] : t.options.findIndex((o) => o.kind === "right")])) as Config;
      const next: CloudState = { ...state, attempt: state.attempt + 1, picks: kept(state.picks), outcomes: kept(state.outcomes), config, clash: null, misses: {}, past: state.misses };
      return { ...next, phase: currentStep(next) ? "kiro" : "defense" };
    }
  }
}

export function cloudReview(s: CloudState): Line[] {
  const verdict = boss(`자네 점수는… ${cloudScore(s)}점!`);
  const reasons = [...KIRO_STEPS.map((k) => ({ id: k.id, name: k.title })), ...THREATS.map((t) => ({ id: t.id, name: t.name }))]
    .filter(({ id }) => s.misses[id])
    .map(({ id, name }) => boss(`[${name}] ${s.misses[id]}`));
  if (!reasons.length) return [verdict, ...RESULT_LINES.perfect];
  return cloudPassed(s)
    ? [verdict, ...RESULT_LINES.pass, ...reasons, ...RESULT_LINES.passOutro]
    : [verdict, ...RESULT_LINES.fail, ...reasons, ...RESULT_LINES.failOutro];
}
