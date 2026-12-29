import type { JigsawRound } from "./puzzles";

/**
 * "RAG 수리소" 예시 데이터. 실제 LLM을 부르지 않고 정해진 답변과 점수를 보여준다.
 * 지난 공고와 동아리 글에서 나온 내용은 체험용 가상 자료다.
 */
export const REPAIR_QUESTION = "2학년도 NVIDIA 딥러닝 PBL 들을 수 있어? 장학금도 받아?";
export const REPAIR_ANSWER_KEY = "전 학과 2~4학년이 들을 수 있고, 장학금은 3~4학년만 받는다.";

/** 심판 LLM의 채점 기준표. 합계 100점 */
export const JUDGE_CRITERIA = [
  { id: "accuracy", label: "정확성", max: 40, question: "정답과 맞는 말인가?" },
  { id: "grounding", label: "근거", max: 30, question: "찾은 자료에 적힌 말인가?" },
  { id: "coverage", label: "빠짐없음", max: 30, question: "물어본 것에 다 답했나?" },
] as const;
export type CriterionId = (typeof JUDGE_CRITERIA)[number]["id"];

export interface Snapshot {
  answer: string;
  /** LLM이 답하기 전에 읽은 근거 */
  evidence: string[];
  scores: Record<CriterionId, number>;
  comment: string;
}

/** SNAPSHOTS[n]은 n단계까지 고쳤을 때의 결과다. */
export const SNAPSHOTS: Snapshot[] = [
  {
    answer: "글쎄요, 보통 누구나 되지 않을까요? 장학금도 다 줄 거예요!",
    evidence: [],
    scores: { accuracy: 5, grounding: 0, coverage: 5 },
    comment: "자료를 하나도 안 보고 짐작으로 답했어요.",
  },
  {
    answer: "아니요, 3~4학년만 들을 수 있어요. 그리고 동아리 공연도 열려요!",
    evidence: ["지난 공고(가상): 3~4학년 수강", "동아리 글(가상): 축제 공연"],
    scores: { accuracy: 10, grounding: 10, coverage: 10 },
    comment: "자료는 봤지만 지난 공고와 동아리 글을 읽었어요.",
  },
  {
    answer: "정보컴퓨터공학부 3~4학년만 들을 수 있어요.",
    evidence: ["2026 여름 공고 전체: 세 과정이 한 덩어리"],
    scores: { accuracy: 15, grounding: 20, coverage: 15 },
    comment: "최신 공고지만 클라우드 AI PBL의 조건과 섞였어요.",
  },
  {
    answer: "네, 전 학과 2~4학년이 들을 수 있어요.",
    evidence: ["NVIDIA 딥러닝: 전 학과 2~4학년"],
    scores: { accuracy: 30, grounding: 25, coverage: 15 },
    comment: "맞는 말이에요. 그런데 장학금 질문에는 답이 없어요.",
  },
  {
    answer: "네, 2학년도 돼요. 장학금은 3~4학년만 받아요. 아마 간식도 줄걸요?",
    evidence: ["NVIDIA 딥러닝: 전 학과 2~4학년", "NVIDIA 딥러닝: 장학금 3~4학년"],
    scores: { accuracy: 35, grounding: 20, coverage: 30 },
    comment: "다 답했지만 ‘간식’은 자료에 없는 말이에요.",
  },
  {
    answer: "네, 전 학과 2~4학년이 들을 수 있어요. 단, 장학금은 3~4학년만 받아요. (근거: 2026 여름 공고)",
    evidence: ["NVIDIA 딥러닝: 전 학과 2~4학년", "NVIDIA 딥러닝: 장학금 3~4학년"],
    scores: { accuracy: 40, grounding: 30, coverage: 30 },
    comment: "정확하고, 근거가 있고, 빠진 것도 없어요!",
  },
];

export type PuzzleKind = "order" | "food" | "cut" | "jigsaw" | "rules";

interface Choice {
  text: string;
  correct?: boolean;
  /** 골랐을 때 산지니의 대답 */
  reply: string;
}

export interface RepairStep {
  id: PuzzleKind;
  title: string;
  /** 산지니가 알려주는 증상 */
  symptom: string;
  choices: Choice[];
  puzzleTitle: string;
  /** 고친 뒤 구조에서 달라진 점 */
  diff: { before: string; after: string };
}

export const REPAIR_STEPS: RepairStep[] = [
  {
    id: "order",
    title: "검색 연결",
    symptom: "질문이 LLM으로 바로 가네요. 자료를 안 보니 짐작으로 답해요. 뭐라고 시킬까요?",
    choices: [
      { text: "더 똑똑한 LLM으로 바꿔 줘", reply: "똑똑해도 우리 공고를 못 읽으면 또 짐작해요. 자료를 보여줄 방법이 필요해요." },
      { text: "답하기 전에 자료를 먼저 찾아보게 해 줘", correct: true, reply: "좋아요! 빠진 부품을 순서대로 끼워 볼까요?" },
      { text: "더 자신 있게 말하게 해 줘", reply: "자신 있게 틀리면 더 곤란해요! 말투 말고 구조를 봐요." },
    ],
    puzzleTitle: "질문이 들어온 뒤의 순서를 맞춰요",
    diff: { before: "질문 → LLM", after: "질문 → 검색 → 프롬프트 → LLM" },
  },
  {
    id: "food",
    title: "자료 정리",
    symptom: "이제 자료를 읽어요. 그런데 옛날 조건에 동아리 공연까지 나왔어요. 뭐라고 시킬까요?",
    choices: [
      { text: "2026 여름 공고만 남기고 나머지는 빼 줘", correct: true, reply: "맞아요! 어떤 자료를 남길지 골라 주세요." },
      { text: "자료를 더 많이 넣어 줘", reply: "엉뚱한 자료가 늘면 엉뚱한 답도 늘어요. 지금 있는 자료부터 살펴봐요." },
      { text: "답을 짧게 줄여 줘", reply: "짧아져도 옛날 조건이면 여전히 틀려요. 자료 쪽을 봐요." },
    ],
    puzzleTitle: "남길 자료만 골라요",
    diff: { before: "최신 + 지난 공고 + 동아리 글", after: "2026 여름 공고만" },
  },
  {
    id: "cut",
    title: "글 자르기",
    symptom: "최신 공고만 읽는데 다른 과정의 조건을 말했어요. 공고가 통째로 한 덩어리예요. 뭐라고 시킬까요?",
    choices: [
      { text: "한 글자씩 아주 잘게 잘라 줘", reply: "너무 잘게 자르면 과정 이름과 내용이 떨어져서 뜻을 알 수 없어요." },
      { text: "공고를 통째로 두 번 읽게 해 줘", reply: "두 번 읽어도 섞여 있는 건 똑같아요. 나눌 방법을 찾아봐요." },
      { text: "과정이 섞이지 않게 나눠 줘", correct: true, reply: "좋은 생각이에요! 가위로 어디를 자를까요?" },
    ],
    puzzleTitle: "과정이 바뀌는 곳을 잘라요",
    diff: { before: "공고 1덩어리", after: "과정별 조각" },
  },
  {
    id: "jigsaw",
    title: "찾을 개수",
    symptom: "드디어 맞는 답! 그런데 장학금 얘기가 없어요. 조각을 1개만 찾아서 그래요. 뭐라고 시킬까요?",
    choices: [
      { text: "근거 조각을 3개까지 찾아 줘", correct: true, reply: "딱 좋아요! 이 질문에 필요한 조각을 끼워 봐요." },
      { text: "조각을 있는 대로 전부 가져와 줘", reply: "전부 읽으면 필요 없는 말에 묻혀요. 필요한 만큼만 찾아봐요." },
      { text: "1개를 더 빨리 찾아 줘", reply: "빨라져도 1개로는 장학금 내용이 빠져요. 개수를 봐요." },
    ],
    puzzleTitle: "답에 필요한 조각 두 개를 끼워요",
    diff: { before: "검색 결과 1개", after: "검색 결과 3개" },
  },
  {
    id: "rules",
    title: "답변 규칙",
    symptom: "거의 다 됐어요! 그런데 ‘간식’은 어디서 나온 말일까요? LLM이 지어냈어요. 뭐라고 시킬까요?",
    choices: [
      { text: "더 친절하고 길게 답하게 해 줘", reply: "길어질수록 지어낼 틈도 늘어나요. 지어내지 않게 막아야 해요." },
      { text: "자료에 없는 말은 못 하게 규칙을 넣어 줘", correct: true, reply: "바로 그거예요! 프롬프트에 넣을 규칙을 골라 주세요." },
      { text: "조각을 8개로 늘려 줘", reply: "필요한 근거는 이미 다 찾았어요. 이번에는 답하는 방법이 문제예요." },
    ],
    puzzleTitle: "프롬프트에 넣을 규칙 두 개를 골라요",
    diff: { before: "규칙 없음", after: "자료로만 답하기 + 모르면 모른다고 하기" },
  },
];

export const ORDER_CARDS = [
  { id: "prompt", label: "프롬프트", detail: "질문에 근거를 붙여요" },
  { id: "llm", label: "LLM", detail: "읽고 답을 써요" },
  { id: "search", label: "검색", detail: "자료를 찾아요" },
] as const;
export const ORDER_ANSWER = ["search", "prompt", "llm"];

export const RULE_CARDS = [
  { id: "guess", text: "모르면 그럴듯하게 지어내기", good: false },
  { id: "only", text: "찾은 자료에 있는 말만 하기", good: true },
  { id: "long", text: "무조건 길게 쓰기", good: false },
  { id: "unknown", text: "자료에 없으면 모른다고 하기", good: true },
];

export const REPAIR_JIGSAW: JigsawRound = {
  course: "nvidia",
  question: "2학년도 돼? 장학금도 받아?",
  left: [
    { text: "정보컴퓨터공학부", from: "클라우드 AI", good: false, hint: "왼쪽 조각은 다른 과정 이야기예요." },
    { text: "전 학과 2~4학년", from: "NVIDIA 딥러닝", good: true },
  ],
  right: [
    { text: "장학금 3~4학년", from: "NVIDIA 딥러닝", good: true },
    { text: "기술 면접", from: "AI 스프린트", good: false, hint: "오른쪽 조각은 장학금 이야기가 아니에요." },
  ],
};
