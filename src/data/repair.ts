/*
 * "RAG 수리소"의 글. 과정 조건은 2026 여름 공고에서 가져왔다.
 * "지난 공고", "동아리 축제", "오늘의 학식"은 가상 자료다.
 */
import type { Step, Words } from "@/lib/play";

/** 누르면 풀이가 나오는 말. 문장 안에서는 {이름}으로 적는다 */
export const WORDS: Words = {
  rag: ["RAG", "질문을 받으면 자료를 먼저 찾아 읽고 답하는 방법이에요. 영어 Retrieval-Augmented Generation을 줄인 말이에요."],
  chunk: ["청킹", "긴 글을 뜻이 통하는 조각으로 나누는 일이에요."],
  topk: ["Top-k", "질문과 가장 비슷한 조각을 몇 개 가져올지 정하는 숫자예요."],
  lie: ["할루시네이션", "AI가 사실이 아닌 말을 그럴듯하게 지어내는 일이에요. 우리말로는 환각이라고 해요."],
};

/** 고를 것들. why가 없는 카드가 알맞은 답이다 */
export const STEPS: Step[] = [
  {
    id: "look",
    q: "답하기 전에 무엇을 시킬까요?",
    hint: "챗봇은 우리 학교 공고를 본 적이 없어요.",
    cards: [
      { v: "bold", name: "자신 있게 말하기", fail: "짐작으로 답했어요", why: "자료를 안 보면 자신 있게 말해도 틀려요." },
      { v: "search", name: "자료 먼저 찾아보기" },
      {
        v: "smart",
        name: "더 똑똑한 AI로 바꾸기",
        fail: "짐작으로 답했어요",
        why: "똑똑한 AI도 우리 공고를 읽지 않으면 짐작할 수밖에 없어요.",
      },
    ],
  },
  {
    id: "docs",
    q: "어떤 자료만 읽게 할까요?",
    hint: "질문은 2026 여름 과정 이야기예요. 필요한 자료만 남겨 봐요.",
    cards: [
      { v: "now", name: "" },
      { v: "old", name: "", fail: "옛날 조건을 말했어요", why: "지난 공고까지 읽어서 예전 조건으로 답했어요." },
      { v: "junk", name: "", fail: "엉뚱한 이야기를 해요", why: "과정과 상관없는 자료까지 읽었어요.", face: "dizzy" },
    ],
  },
  {
    id: "cut",
    q: "공고를 어디서 자를까요?",
    sub: "긴 글을 나누는 일을 {chunk}이라고 해요.",
    hint: "과정 하나가 조각 하나가 되게 잘라 봐요.",
    cards: [
      { v: "fit", name: "" },
      { v: "mixed", name: "", fail: "다른 과정과 헷갈렸어요", why: "두 과정이 한 조각에 섞여서 다른 과정의 조건을 말했어요." },
      { v: "tiny", name: "", fail: "어떤 과정인지 몰라요", why: "너무 잘게 잘라서 과정 이름과 조건이 떨어졌어요.", face: "dizzy" },
    ],
  },
  {
    id: "topk",
    q: "조각을 몇 개 찾아올까요?",
    sub: "이 숫자를 {topk}라고 해요.",
    hint: "학년과 장학금, 두 가지를 물어봤어요.",
    cards: [
      { v: "one", name: "1개만", fail: "장학금 이야기가 빠졌어요", why: "조각을 하나만 찾아서 두 번째 질문에는 답하지 못했어요." },
      { v: "three", name: "가까운 것 3개" },
      {
        v: "every",
        name: "있는 대로 전부",
        fail: "중요한 말이 묻혔어요",
        why: "필요 없는 조각까지 전부 읽느라 물어본 것에 답하지 못했어요.",
        face: "dizzy",
      },
    ],
  },
  {
    id: "rule",
    q: "자료에 없는 건 어떻게 답할까요?",
    hint: "틀린 말보다 나은 대답이 있어요.",
    cards: [
      {
        v: "guess",
        name: "그럴듯하게 답하기",
        fail: "없는 말을 지어냈어요",
        why: "간식 이야기는 자료에 없어요. 그럴듯하게 답하라고 해서 지어냈어요.",
      },
      { v: "unknown", name: "모른다고 말하기" },
      {
        v: "long",
        name: "길고 친절하게 답하기",
        fail: "없는 말을 지어냈어요",
        why: "길게 답하려다 자료에 없는 기숙사 이야기까지 지어냈어요.",
      },
    ],
  },
];

export const QUESTION = "2학년도 들을 수 있어?<br>장학금도 받아?";
/** 고른 것마다 챗봇이 하는 답. 미리 적어 둔 글이고 실제 AI를 부르지 않는다 */
export const ANSWERS: Record<string, string> = {
  first: "아마 다 될걸요? 장학금도 다 줄 거예요!",
  bold: "당연히 됩니다! 장학금도 무조건 드립니다!",
  smart: "제 생각에는 아마 모두 가능할 거예요.",
  old: "아니요, 3~4학년만 들을 수 있어요.",
  junk: "축제 공연도 하고, 오늘 점심은 돈가스예요!",
  mixed: "클라우드 AI처럼 3~4학년만 지원할 수 있어요.",
  tiny: "2~4학년이요. 그런데 어떤 과정인지는 몰라요.",
  one: "네, 2학년도 들을 수 있어요!",
  every: "발표도 하고, 면접도 있고, 학점도 있고...",
  guess: "네! 장학금은 3~4학년만 받아요. 아마 간식도 줄걸요?",
  long: "네! 장학금은 3~4학년만 받고, 아마 기숙사도 줄걸요?",
  good: "네, 2학년도 들을 수 있어요. 장학금은 3~4학년만 받아요.<small>출처: 2026 여름 공고</small>",
};

/** 챗봇에게 읽힐 자료. 이번 공고 말고는 모두 가상 자료다 */
export const DOCS = [
  { v: "old", name: "지난 공고", tag: "가상 자료" },
  { v: "now", name: "2026 여름 공고", tag: "이번 공고" },
  { v: "club", name: "동아리 축제", tag: "가상 자료" },
  { v: "menu", name: "오늘의 학식", tag: "가상 자료" },
];

/** 잘라서 나눌 공고. title은 과정 이름이 적힌 줄 */
export const ROWS: { text: string; color: string; title?: boolean }[] = [
  { text: "NVIDIA 딥러닝", color: "#43c593", title: true },
  { text: "전 학과 2~4학년", color: "#43c593" },
  { text: "AI 스프린트", color: "#ff8f6b", title: true },
  { text: "마지막 날 최종 데모 발표", color: "#ff8f6b" },
  { text: "클라우드 AI", color: "#bcdcff", title: true },
  { text: "3~4학년 지원", color: "#bcdcff" },
];
