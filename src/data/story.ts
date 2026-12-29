import type { SangeniePose } from "@/components/art/Sangenie";

/** 스토리 게임의 대사 한 줄 */
export type Line =
  | { who: "me" | "boss"; pose: SangeniePose; text: string }
  /** AWS 게임의 악당, 옆집 빵집 사장님 */
  | { who: "rival"; text: string };
export const boss = (text: string): Line => ({ who: "boss", pose: "judge", text });
export const rival = (text: string): Line => ({ who: "rival", text });
export const me = (pose: SangeniePose, text: string): Line => ({ who: "me", pose, text });
