import { JUDGE_CRITERIA, ORDER_ANSWER, REPAIR_STEPS, RULE_CARDS, type Snapshot } from "@/data/repair";
import type { Check } from "./puzzles";

export const judgeTotal = (s: Snapshot) => JUDGE_CRITERIA.reduce((sum, c) => sum + s.scores[c.id], 0);

export type Message =
  | { from: "user"; text: string }
  | { from: "helper"; text: string; pose: "idea" | "confused" };

/** 한 단계는 choose(채팅) → ready(대답 확인) → puzzle → result(바뀐 구조) 순서로 간다. */
export type RepairPhase = "intro" | "choose" | "ready" | "puzzle" | "result" | "done";

export interface RepairState {
  /** 지금까지 고친 단계 수. SNAPSHOTS와 구조도가 이 값을 따른다. */
  fixed: number;
  phase: RepairPhase;
  /** 이번 단계에서 나눈 대화 */
  log: Message[];
  /** 이번 단계에서 이미 골라 본 오답 */
  tried: number[];
  /** 한 번에 맞는 지시를 고른 단계 수 */
  firstTry: number;
}

export type RepairAction =
  | { type: "next" }
  | { type: "choose"; index: number }
  | { type: "openPuzzle" }
  | { type: "solve" }
  | { type: "restart" };

export const INITIAL_REPAIR: RepairState = { fixed: 0, phase: "intro", log: [], tried: [], firstTry: 0 };

export function repairReducer(state: RepairState, action: RepairAction): RepairState {
  const { phase, fixed } = state;
  if (action.type === "restart") return INITIAL_REPAIR;

  if (action.type === "next" && (phase === "intro" || phase === "result")) {
    if (fixed === REPAIR_STEPS.length) return { ...state, phase: "done" };
    return { ...state, phase: "choose", tried: [], log: [{ from: "helper", pose: "confused", text: REPAIR_STEPS[fixed].symptom }] };
  }

  if (action.type === "choose" && phase === "choose") {
    const choice = REPAIR_STEPS[fixed].choices[action.index];
    if (!choice || state.tried.includes(action.index)) return state;
    const log: Message[] = [
      ...state.log,
      { from: "user", text: choice.text },
      { from: "helper", pose: choice.correct ? "idea" : "confused", text: choice.reply },
    ];
    return choice.correct
      ? { ...state, log, phase: "ready", firstTry: state.firstTry + (state.tried.length === 0 ? 1 : 0) }
      : { ...state, log, tried: [...state.tried, action.index] };
  }

  if (action.type === "openPuzzle" && phase === "ready") return { ...state, phase: "puzzle" };
  if (action.type === "solve" && phase === "puzzle") return { ...state, phase: "result", fixed: fixed + 1 };
  return state;
}

/** 산지니가 입력하는 시간(ms). 긴 말일수록 오래 걸리지만 2.2초를 넘지 않는다. */
export const typingDelay = (m: Message) => (m.from === "user" ? 0 : Math.min(700 + m.text.length * 28, 2200));

export function checkOrder(order: string[]): Check {
  if (order[0] === "llm") return { ok: false, message: "답부터 쓰면 또 짐작하게 돼요." };
  if (order[0] === "prompt") return { ok: false, message: "붙일 근거를 아직 못 찾았어요." };
  return order.join() === ORDER_ANSWER.join()
    ? { ok: true, message: "연결 완료!" }
    : { ok: false, message: "찾은 근거를 질문에 붙인 다음 답해야 해요." };
}

export function checkRules(picked: ReadonlySet<string>): Check {
  if (RULE_CARDS.some((r) => !r.good && picked.has(r.id)))
    return { ok: false, message: "그 규칙이면 또 엉뚱한 말을 할 수 있어요." };
  if (RULE_CARDS.some((r) => r.good && !picked.has(r.id)))
    return { ok: false, message: "규칙이 하나 더 필요해요." };
  return { ok: true, message: "규칙 추가 완료!" };
}
