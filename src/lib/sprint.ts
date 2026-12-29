import { PASS_SCORE, POINTS_PER_SLOT, RESULT_LINES, STAGES, type SlotId } from "@/data/sprint";
import type { Line } from "@/data/story";

/** 자리마다 고른 문장의 번호 */
export type Picks = Partial<Record<SlotId, number>>;

export type SprintPhase = "title" | "intro" | "brief" | "work" | "demo" | "review" | "end";
export interface SprintState {
  phase: SprintPhase;
  stage: number;
  picks: Picks;
  /** 몇 번째 도전인지. 1부터 센다. */
  attempt: number;
  /** 지난 도전에서 틀린 문장 */
  past: Picks;
}
export type SprintAction =
  | { type: "next" }
  | { type: "pick"; slot: SlotId; option: number }
  | { type: "rewrite" }
  | { type: "send" }
  | { type: "retry" }
  | { type: "restart" };

export const INITIAL_SPRINT: SprintState = { phase: "title", stage: 0, picks: {}, attempt: 1, past: {} };

const SLOTS = STAGES.flatMap((s) => s.slots);
export const isRight = (slot: SlotId, option: number | undefined) => {
  const picked = option === undefined ? undefined : SLOTS.find((s) => s.id === slot)?.options[option];
  return picked !== undefined && picked.why === undefined;
};
export const wrongSlots = (picks: Picks) => SLOTS.filter((s) => !isRight(s.id, picks[s.id])).map((s) => s.id);
export const sprintScore = (picks: Picks) => (SLOTS.length - wrongSlots(picks).length) * POINTS_PER_SLOT;
export const passed = (picks: Picks) => sprintScore(picks) >= PASS_SCORE;

export function sprintReducer(state: SprintState, action: SprintAction): SprintState {
  const { phase, stage, picks } = state;
  switch (action.type) {
    case "restart":
      return INITIAL_SPRINT;
    case "next": {
      const to: Partial<Record<SprintPhase, SprintPhase>> = { title: "intro", intro: "work", brief: "work", demo: "review", review: "end" };
      return to[phase] ? { ...state, phase: to[phase] } : state;
    }
    case "pick": {
      const slot = STAGES[stage].slots.find((s) => s.id === action.slot);
      if (phase !== "work" || !slot?.options[action.option]) return state;
      return { ...state, picks: { ...picks, [action.slot]: action.option } };
    }
    case "rewrite": {
      if (phase !== "work") return state;
      const rest = { ...picks };
      for (const s of STAGES[stage].slots) delete rest[s.id];
      return { ...state, picks: rest };
    }
    case "send":
      if (phase !== "work" || STAGES[stage].slots.some((s) => picks[s.id] === undefined)) return state;
      if (stage === STAGES.length - 1) return { ...state, phase: "demo" };
      return { ...state, stage: stage + 1, phase: state.attempt === 1 ? "brief" : "work" };
    case "retry": {
      if (phase !== "end") return state;
      // 맞은 문장은 남기고 틀린 자리만 비운다
      const wrong = wrongSlots(picks);
      const split = (keep: boolean) => Object.fromEntries(Object.entries(picks).filter(([id]) => wrong.includes(id as SlotId) !== keep));
      return { phase: "work", stage: 0, picks: split(true), past: split(false), attempt: state.attempt + 1 };
    }
  }
}

/** 데모가 끝난 뒤의 대화. 틀린 문장마다 이유를 부장이 말한다. */
export function reviewLines(picks: Picks): Line[] {
  const score = sprintScore(picks);
  const wrong = wrongSlots(picks);
  const verdict: Line = { who: "boss", pose: "judge", text: `자네 점수는… ${score}점!` };
  if (wrong.length === 0) return [verdict, ...RESULT_LINES.perfect];
  const reasons = SLOTS.filter((s) => wrong.includes(s.id)).map((s): Line => {
    const option = s.options[picks[s.id] ?? -1];
    return { who: "boss", pose: "judge", text: `“${option?.text}” ${option?.why}` };
  });
  return passed(picks)
    ? [verdict, ...RESULT_LINES.pass, ...reasons, ...RESULT_LINES.passOutro]
    : [verdict, ...RESULT_LINES.fail, ...reasons, ...RESULT_LINES.failOutro];
}
