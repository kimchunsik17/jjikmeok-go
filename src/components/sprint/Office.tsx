"use client";

import { useCallback } from "react";
import { PixelCanvas, type Px } from "../story/PixelCanvas";

const INK = "#1c1b3a";
/** 단계가 지날수록 창밖이 아침에서 저녁으로 바뀐다 */
const SKIES = [
  ["#8fd0f5", "#b9e4fa", "#e4f5fd"],
  ["#6fbdf0", "#9ad5f7", "#cdeefc"],
  ["#79b8ec", "#b5d6f0", "#f3e6c4"],
  ["#7f8fd6", "#e59a8f", "#ffd08a"],
  ["#23264f", "#3b3a75", "#6b5596"],
  ["#6fbdf0", "#9ad5f7", "#cdeefc"],
];

function window_(px: Px, f: number, sky: string[], night: boolean) {
  px(16, 12, 124, 72, INK);
  px(18, 14, 120, 68, "#f3f0e6");
  px(21, 17, 114, 62, sky[0]);
  px(21, 32, 114, 16, sky[1]);
  px(21, 46, 114, 14, sky[2]);
  if (night) {
    for (const [x, y] of [[30, 22], [52, 28], [74, 20], [98, 26], [124, 21]]) px(x, y, 1, 1, "#fff");
    px(112, 22, 7, 7, "#fff4cc");
    px(110, 21, 5, 5, sky[0]);
  } else {
    for (const [start, y] of [[0, 22], [62, 30]]) {
      const x = 21 + ((start + f * 0.25) % 100);
      px(x, y, 14, 4, "#fff");
      px(x + 3, y - 2, 7, 2, "#fff");
    }
  }
  // 바다와 다리
  px(21, 60, 114, 19, night ? "#2b3c78" : "#4a8fd0");
  for (let i = 0; i < 9; i++) px(24 + ((i * 13 + Math.floor(f / 6) * 2) % 106), 66 + (i % 4) * 3, 4, 1, night ? "#5870b8" : "#8cc3ee");
  const steel = night ? "#c9c4ee" : "#eef3fa";
  px(21, 57, 114, 2, steel);
  for (const x of [50, 102]) {
    px(x, 38, 3, 26, steel);
    for (let i = 1; i < 9; i++) {
      px(x - i * 3, 38 + i * 2, 3, 2, steel);
      px(x + i * 3, 38 + i * 2, 3, 2, steel);
      if (i % 2) for (const hx of [x - i * 3, x + i * 3 + 2]) px(hx, 39 + i * 2, 1, 18 - i * 2, steel);
      if (night && i % 3 === 0) px(x + i * 3, 56, 1, 1, "#ffcf33");
    }
  }
  px(77, 14, 2, 68, "#f3f0e6");
  px(14, 83, 128, 4, "#d9cfb8");
  px(14, 86, 128, 1, INK);
}

function board(px: Px, stage: number) {
  px(154, 16, 70, 48, INK);
  px(156, 18, 66, 44, "#fbfbf7");
  px(160, 22, 26, 2, "#8d92a8");
  // 할 일 쪽지: 끝난 단계는 오른쪽 칸으로 옮겨진다
  const colors = ["#8fe0c0", "#ff8f6b", "#9ccbff", "#ffcf33", "#cbbcf6"];
  px(188, 27, 1, 32, "#c9cddb");
  colors.forEach((c, i) => {
    const done = i < stage;
    const x = (done ? 192 : 160) + (i % 2) * 14;
    const y = 27 + Math.floor(i / 2) * 11;
    px(x, y, 11, 9, c);
    px(x + 2, y + 3, 7, 1, INK);
    if (done) px(x + 2, y + 5, 4, 1, INK);
  });
  px(170, 64, 38, 2, "#8d92a8");
}

function shelf(px: Px) {
  px(268, 26, 42, 90, INK);
  px(270, 28, 38, 86, "#a06a43");
  const books = ["#b3263f", "#4a8fe0", "#ffcf33", "#0b6b50", "#8fe0c0", "#ff8f6b"];
  for (let r = 0; r < 4; r++) {
    px(272, 30 + r * 21, 34, 18, "#5e3a24");
    if (r === 1) {
      px(276, 57, 8, 7, "#ffcf33");
      px(279, 64, 2, 3, "#d9a400");
      px(277, 67, 6, 2, "#d9a400");
      px(290, 57, 13, 12, "#fff");
      px(292, 59, 9, 8, "#9ccbff");
    } else {
      for (let i = 0; i < 8; i++) px(273 + i * 4, 33 + r * 21 + ((i * 7 + r) % 4), 3, 15 - ((i * 7 + r) % 4), books[(i + r * 2) % 6]);
    }
  }
}

function desk(px: Px, x: number, y: number, w: number, f: number, seed: number) {
  // 모니터
  px(x + 14, y - 27, 34, 24, INK);
  px(x + 16, y - 25, 30, 19, "#22305c");
  for (let i = 0; i < 5; i++) {
    const len = 6 + ((i * 11 + seed * 5) % 16);
    const typing = i === 4 ? (Math.floor(f / 2) + seed * 3) % 18 : len;
    px(x + 18 + (i % 3) * 2, y - 23 + i * 3, Math.min(typing, 22), 1, ["#8fe0c0", "#ffcf33", "#ff8f6b"][(i + seed) % 3]);
  }
  px(x + 28, y - 3, 6, 3, INK);
  // 상판과 다리
  px(x, y, w, 3, "#e6b877");
  px(x, y + 3, w, 3, "#c28f52");
  px(x + 3, y + 6, w - 6, 22, "#a97843");
  px(x + w - 26, y + 9, 18, 7, "#c28f52");
  px(x + w - 26, y + 18, 18, 7, "#c28f52");
  px(x + w - 19, y + 12, 4, 1, INK);
  px(x + w - 19, y + 21, 4, 1, INK);
  px(x + 18, y - 1, 24, 2, "#eef0f6");
  // 김이 나는 컵
  px(x + w - 16, y - 6, 6, 6, "#fff");
  px(x + w - 10, y - 5, 2, 3, "#fff");
  px(x + w - 14 + (Math.floor(f / 4) % 2), y - 10, 1, 3, "#ffffffaa");
}

function chair(px: Px, x: number, y: number) {
  px(x, y, 22, 20, "#3d4a86");
  px(x + 2, y + 2, 18, 15, "#5265b0");
  px(x + 9, y + 20, 4, 8, INK);
  px(x + 3, y + 27, 16, 2, INK);
}

function drawOffice(px: Px, f: number, stage: number) {
  px(0, 0, 320, 120, "#d6deee");
  px(0, 0, 320, 6, "#b9c4dc");
  px(0, 92, 320, 26, "#bccae4");
  px(0, 91, 320, 1, "#9fb0d2");
  px(0, 117, 320, 4, "#8193bd");
  // 바닥
  for (let r = 0; r < 6; r++) {
    px(0, 121 + r * 10, 320, 10, r % 2 ? "#c99a6a" : "#d2a576");
    px(0, 121 + r * 10, 320, 1, "#b58657");
    for (let c = 0; c < 6; c++) px(c * 60 + (r % 2) * 30, 121 + r * 10, 1, 10, "#b58657");
  }
  window_(px, f, SKIES[stage] ?? SKIES[0], stage === 4);
  board(px, stage);
  // 벽시계
  px(238, 22, 18, 18, INK);
  px(240, 24, 14, 14, "#fff");
  px(246, 26, 2, 6, INK);
  px(246, 31, 5, 2, "#b3263f");
  shelf(px);
  // 정수기
  px(238, 62, 18, 14, "#9ccbff");
  px(241, 58, 12, 4, "#9ccbff");
  px(243, 66 + (Math.floor(f / 5) % 3), 2, 2, "#fff");
  px(236, 76, 22, 44, "#eef0f6");
  px(241, 84, 4, 4, "#4a8fe0");
  px(249, 84, 4, 4, "#b3263f");
  px(240, 92, 14, 3, "#8d92a8");
  // 화분
  px(4, 104, 14, 18, "#c4633f");
  px(3, 102, 16, 4, "#dd7b54");
  for (const [x, y, h] of [[10, 78, 24], [4, 86, 16], [16, 84, 18], [7, 80, 12], [13, 76, 14]]) px(x, y, 3, h, "#2f9468");
  px(3, 84, 4, 4, "#46b985");
  px(15, 80, 5, 4, "#46b985");

  desk(px, 28, 130, 92, f, 1);
  desk(px, 138, 130, 92, f, 2);
  desk(px, 246, 138, 72, f, 3);
  px(292, 131, 22, 7, "#ffcf33");
  px(295, 134, 16, 1, INK);
  chair(px, 58, 148);
  chair(px, 168, 148);
}

/** 창밖에 바다와 다리가 보이는 도트 사무실 */
export function Office({ stage }: { stage: number }) {
  const draw = useCallback((px: Px, f: number) => drawOffice(px, f, stage), [stage]);
  return <PixelCanvas width={320} height={180} fps={8} draw={draw} className="absolute inset-0 size-full object-cover" />;
}
