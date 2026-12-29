import type { CourseId } from "@/lib/types";

/** 퍼즐 1: 챗봇에게 먹일 자료 고르기. 공고가 아닌 자료는 모두 가상 자료다. */
export interface FoodDoc {
  id: string;
  label: string;
  tag: string;
  course?: CourseId;
  kind: "notice" | "old" | "club" | "menu";
  good: boolean;
}

export const FOOD_DOCS: FoodDoc[] = [
  { id: "nvidia", label: "NVIDIA 딥러닝", tag: "2026 여름", course: "nvidia", kind: "notice", good: true },
  { id: "old", label: "NVIDIA 딥러닝", tag: "지난 공고", course: "nvidia", kind: "old", good: false },
  { id: "sprint", label: "AI 스프린트", tag: "2026 여름", course: "sprint", kind: "notice", good: true },
  { id: "club", label: "동아리 축제", tag: "동아리 글", kind: "club", good: false },
  { id: "menu", label: "오늘의 학식", tag: "식단표", kind: "menu", good: false },
  { id: "cloud", label: "클라우드 AI", tag: "2026 여름", course: "cloud", kind: "notice", good: true },
];

/** 퍼즐 2: 과정별로 글 자르기 */
export const STRIP: { course: CourseId; text: string; title?: boolean }[] = [
  { course: "nvidia", text: "NVIDIA 딥러닝 PBL", title: true },
  { course: "nvidia", text: "135시간 이상" },
  { course: "nvidia", text: "일반선택 3학점(S/U)" },
  { course: "sprint", text: "AI 스프린트 PBL", title: true },
  { course: "sprint", text: "마지막 날 최종 데모 발표" },
  { course: "sprint", text: "마지막 날 기술 면접" },
  { course: "cloud", text: "클라우드 AI PBL", title: true },
  { course: "cloud", text: "3~4학년 지원" },
];

/** 퍼즐 3: 질문에 맞는 근거 조각 두 개 끼우기 */
export interface JigsawPiece {
  text: string;
  from: string;
  good: boolean;
  /** 잘못 끼웠을 때 보여줄 힌트 */
  hint?: string;
}

export interface JigsawRound {
  course: CourseId;
  question: string;
  left: JigsawPiece[];
  right: JigsawPiece[];
}
