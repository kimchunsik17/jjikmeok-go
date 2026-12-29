"use client";

import { useCallback } from "react";
import { PixelCanvas, type Px } from "../story/PixelCanvas";

const INK = "#1c1b3a";

function rack(px: Px, x: number, f: number, seed: number, alarm: boolean) {
  px(x, 30, 44, 98, INK);
  px(x + 2, 32, 40, 94, "#39406e");
  for (let r = 0; r < 8; r++) {
    const y = 35 + r * 11;
    px(x + 5, y, 34, 8, "#232949");
    for (let i = 0; i < 4; i++) px(x + 8 + i * 4, y + 3, 2, 2, "#5a659c");
    const on = (Math.floor(f / 2) + r * 3 + seed) % 5 !== 0;
    px(x + 29, y + 3, 2, 2, on ? (alarm ? "#ff5a5a" : "#6df0b0") : "#39406e");
    px(x + 33, y + 3, 2, 2, (f + r + seed) % 4 < 2 ? "#ffcf33" : "#39406e");
  }
}

function drawRoom(px: Px, f: number, alarm: boolean) {
  const flash = alarm && Math.floor(f / 4) % 2 === 0;
  px(0, 0, 320, 130, alarm ? "#5d4a78" : "#8fa3cf");
  px(0, 0, 320, 7, alarm ? "#45365e" : "#7286b6");
  // 천장 케이블
  px(0, 13, 320, 3, INK);
  for (const x of [32, 82, 256, 300]) px(x, 13, 3, 18, INK);
  // 바닥 타일
  px(0, 126, 320, 54, "#c3cbe0");
  for (let r = 0; r < 4; r++) px(0, 126 + r * 14, 320, 1, "#9ba6c6");
  for (let c = 0; c < 9; c++) px(c * 40, 126, 1, 54, "#9ba6c6");
  for (const [i, x] of [12, 60, 234, 278].entries()) rack(px, x, f, i * 2, alarm);
  // 가운데 큰 화면: 빵집 사이트
  px(116, 24, 106, 66, INK);
  px(119, 27, 100, 60, "#fffaf0");
  px(119, 27, 100, 9, "#ff8f6b");
  px(123, 30, 24, 3, "#fff");
  for (let i = 0; i < 3; i++) {
    const x = 125 + i * 31;
    px(x, 42, 26, 24, "#fbe3bd");
    px(x + 5, 50, 16, 9, "#c98a45");
    px(x + 7, 47, 12, 4, "#e0a860");
    px(x + 9, 49, 2, 5, "#fbe3bd");
    px(x + 15, 49, 2, 5, "#fbe3bd");
    px(x + 4, 70, 18, 5, "#ffcf33");
  }
  px(125, 80, 88, 3, "#e6dccb");
  px(166, 90, 6, 6, INK);
  // 경광등
  px(162, 15, 14, 4, INK);
  px(164, 9, 10, 6, alarm ? (flash ? "#ff5a5a" : "#a02a3c") : "#6df0b0");
  if (flash) for (const x of [150, 156, 180, 186]) px(x, 11, 3, 2, "#ff9a9a");
  // 관리 책상
  px(106, 112, 126, 4, "#e6b877");
  px(106, 116, 126, 3, "#c28f52");
  px(110, 119, 118, 24, "#a97843");
  for (const x of [118, 178]) {
    px(x, 93, 40, 17, INK);
    px(x + 2, 95, 36, 13, "#22305c");
    for (let i = 0; i < 3; i++) px(x + 5, 97 + i * 4, 6 + ((f + i * 9 + x) % 22), 1, ["#8fe0c0", "#ffcf33", "#ff8f6b"][i]);
    px(x + 17, 110, 6, 2, INK);
  }
  px(158, 142, 24, 18, "#3d4a86");
  px(160, 144, 20, 13, "#5265b0");
  px(168, 160, 4, 8, INK);
  px(161, 167, 18, 2, INK);
}

/** 큰 화면에 빵집 사이트가 보이는 도트 서버실. 공격이 오면 경광등이 켜진다. */
export function ServerRoom({ alarm }: { alarm: boolean }) {
  const draw = useCallback((px: Px, f: number) => drawRoom(px, f, alarm), [alarm]);
  return <PixelCanvas width={320} height={180} fps={6} draw={draw} className="absolute inset-0 size-full object-cover" />;
}
