"use client";

import { PixelCanvas, type Px } from "./PixelCanvas";

const INK = "#1c1b3a";

/** 옆집 빵집 사장님(34x46). 검은 요리사 모자, 말린 콧수염, 한 손에는 바게트. */
export function drawRival(px: Px, x: number, y: number, { angry = false, disguise = false, step = 0 } = {}) {
  // 모자. 변장하면 직원 머리와 이름표가 된다.
  if (disguise) {
    px(x + 7, y + 6, 20, 8, "#d98d3c");
    px(x + 6, y + 10, 3, 12, "#d98d3c");
    px(x + 25, y + 10, 3, 12, "#d98d3c");
  } else {
    px(x + 7, y, 20, 7, INK);
    px(x + 9, y + 1, 16, 5, "#4b3a6e");
    px(x + 9, y + 7, 16, 5, INK);
    px(x + 10, y + 8, 14, 2, "#d8324a");
  }
  // 얼굴
  px(x + 8, y + 12, 18, 14, INK);
  px(x + 9, y + 12, 16, 13, "#f4c49a");
  px(x + 11, y + (angry ? 15 : 14), 5, 1, INK);
  px(x + 18, y + (angry ? 15 : 14), 5, 1, INK);
  px(x + 12, y + 16, 3, 2, "#fff");
  px(x + 19, y + 16, 3, 2, "#fff");
  px(x + 13, y + 16, 1, 2, INK);
  px(x + 20, y + 16, 1, 2, INK);
  px(x + 16, y + 17, 2, 3, "#e09a72");
  // 콧수염과 입
  px(x + 10, y + 20, 14, 2, INK);
  px(x + 8, y + 18, 2, 3, INK);
  px(x + 24, y + 18, 2, 3, INK);
  px(x + 14, y + 23, 6, 1, angry ? INK : "#fff");
  // 옷
  px(x + 5, y + 26, 24, 15, INK);
  px(x + 7, y + 27, 20, 13, "#6a4fa3");
  px(x + 14, y + 26, 6, 3, "#d8324a");
  for (const by of [31, 35]) px(x + 16, y + by, 2, 2, "#ffcf33");
  if (disguise) {
    px(x + 20, y + 30, 6, 6, "#fff");
    px(x + 21, y + 32, 4, 1, INK);
  }
  // 바게트
  const lift = angry ? -4 : 0;
  px(x + 27, y + 30 + lift, 5, 4, "#f4c49a");
  px(x + 28, y + 14 + lift, 5, 18, "#a8682e");
  px(x + 29, y + 15 + lift, 3, 16, "#e9b06a");
  for (const by of [18, 22, 26]) px(x + 29, y + by + lift, 3, 1, "#a8682e");
  px(x + 2, y + 29, 4, 8, INK);
  // 다리
  px(x + 9, y + 41, 6, 5 - (step % 2), INK);
  px(x + 19, y + 41, 6, 4 + (step % 2), INK);
}

const draw = (px: Px) => drawRival(px, 1, 1);

export function Rival({ className }: { className?: string }) {
  return <PixelCanvas width={36} height={48} fps={1} draw={draw} className={className} />;
}
