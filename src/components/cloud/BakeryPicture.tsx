"use client";

import { useCallback } from "react";
import type { OddId } from "@/data/cloud";
import { PixelCanvas, type Px } from "../story/PixelCanvas";

const INK = "#1c1b3a";
const DIGITS: Record<string, string> = {
  1: "010110010010111", 2: "111001111100111", 3: "111001111001111", 4: "101101111001001",
  7: "111001001010010", 9: "111101111001111",
};
function digits(px: Px, text: string, x: number, y: number, size: number, color: string) {
  [...text].forEach((d, n) => [...DIGITS[d]].forEach((on, i) => on === "1" && px(x + (n * 4 + (i % 3)) * size, y + Math.floor(i / 3) * size, size, size, color)));
}

/** 16x10 칸에 들어가는 빵. 벽돌이면 모두 벽돌로 바뀐다. */
function bread(px: Px, x: number, y: number, kind: number, brick: boolean) {
  if (brick) {
    px(x, y + 1, 16, 9, INK);
    px(x + 1, y + 2, 14, 7, "#c4503a");
    px(x + 1, y + 5, 14, 1, "#f0c9b8");
    px(x + 7, y + 2, 1, 3, "#f0c9b8");
    px(x + 4, y + 6, 1, 3, "#f0c9b8");
    px(x + 11, y + 6, 1, 3, "#f0c9b8");
    return;
  }
  if (kind % 3 === 0) {
    // 식빵
    px(x + 1, y + 1, 14, 9, "#a8682e");
    px(x + 2, y + 2, 12, 7, "#e9b06a");
    px(x + 4, y + 3, 8, 5, "#ffe9c4");
  } else if (kind % 3 === 1) {
    // 크루아상
    px(x + 4, y + 2, 8, 3, "#a8682e");
    px(x + 1, y + 4, 14, 4, "#d98d3c");
    px(x + 1, y + 8, 4, 2, "#a8682e");
    px(x + 11, y + 8, 4, 2, "#a8682e");
    px(x + 5, y + 4, 1, 4, "#a8682e");
    px(x + 10, y + 4, 1, 4, "#a8682e");
  } else {
    // 딸기 케이크
    px(x + 2, y + 4, 12, 6, "#fff6ea");
    px(x + 2, y + 7, 12, 1, "#f28aa0");
    px(x + 6, y + 1, 4, 3, "#d8324a");
    px(x + 7, y, 2, 1, "#2f9468");
  }
}

/** 하늘색 소용돌이가 든 이 가게의 특별 소다식빵 */
function sodaBread(px: Px, x: number, y: number, brick: boolean) {
  px(x, y + 2, 30, 18, INK);
  px(x + 2, y, 26, 2, INK);
  px(x + 1, y + 3, 28, 16, brick ? "#c4503a" : "#c98a45");
  if (brick) {
    for (const r of [7, 13]) px(x + 1, y + r, 28, 1, "#f0c9b8");
    for (const [bx, by] of [[10, 3], [20, 3], [5, 8], [15, 8], [25, 8], [10, 14], [20, 14]]) px(x + bx, y + by, 1, 5, "#f0c9b8");
    return;
  }
  px(x + 2, y + 1, 26, 3, "#e9b06a");
  px(x + 4, y + 5, 22, 12, "#fff3da");
  px(x + 7, y + 6, 16, 10, "#7cc7ee");
  px(x + 9, y + 8, 12, 6, "#fff3da");
  px(x + 12, y + 9, 7, 4, "#7cc7ee");
}

function sign(px: Px, flipped: boolean) {
  const y = 17;
  px(flipped ? 196 : 122, 12, 2, 14, INK);
  if (!flipped) px(196, 12, 2, 14, INK);
  px(112, y, 96, 24, INK);
  px(114, y + 2, 92, 20, "#8a5a34");
  // 식빵 그림과 글자 줄. 뒤집히면 위아래가 바뀐다.
  const bar = (bx: number, by: number, w: number, h: number, c: string) => px(bx, flipped ? y + 24 - by - h : y + by, w, h, c);
  bar(120, 5, 18, 5, "#e9b06a");
  bar(122, 9, 14, 10, "#ffe9c4");
  bar(145, 6, 52, 4, "#ffcf33");
  bar(145, 13, 34, 3, "#fff3da");
}

function door(px: Px, y: number) {
  px(256, y, 40, 64, INK);
  px(258, y + 2, 36, 60, "#a06a43");
  px(262, y + 7, 28, 24, "#9ccbff");
  px(275, y + 7, 2, 24, INK);
  px(287, y + 40, 4, 4, "#ffcf33");
}

function clerk(px: Px, f: number, knight: boolean) {
  const y = 50 + (Math.floor(f / 4) % 2);
  if (knight) {
    px(158, y - 6, 4, 8, "#d8324a");
    px(148, y, 24, 24, INK);
    px(150, y + 2, 20, 20, "#c3cad9");
    px(150, y + 9, 20, 4, INK);
    px(153, y + 10, 4, 2, "#fff");
    px(163, y + 10, 4, 2, "#fff");
    for (const x of [153, 157, 161, 165]) px(x, y + 16, 1, 4, "#6d7690");
    px(142, y + 24, 36, 32, INK);
    px(144, y + 26, 32, 30, "#9aa4bb");
    px(158, y + 26, 4, 30, "#d8324a");
    px(150, y + 36, 20, 4, "#d8324a");
    // 칼과 방패
    px(181, y - 8, 5, 42, INK);
    px(182, y - 7, 3, 36, "#eef2fa");
    px(177, y + 28, 13, 3, "#ffcf33");
    px(128, y + 26, 18, 24, INK);
    px(130, y + 28, 14, 18, "#3454d1");
    px(136, y + 28, 2, 18, "#ffcf33");
    px(130, y + 35, 14, 2, "#ffcf33");
    return;
  }
  px(149, y - 8, 22, 12, INK);
  px(151, y - 6, 18, 10, "#fff");
  px(150, y + 4, 20, 20, INK);
  px(152, y + 5, 16, 17, "#ffd9b0");
  px(155, y + 11, 2, 3, INK);
  px(163, y + 11, 2, 3, INK);
  px(157, y + 17, 6, 1, "#b3263f");
  px(152, y + 15, 3, 2, "#ffb199");
  px(165, y + 15, 3, 2, "#ffb199");
  px(144, y + 24, 32, 32, INK);
  px(146, y + 26, 28, 30, "#fff");
  px(151, y + 30, 18, 26, "#ff8f6b");
}

function drawBakery(px: Px, f: number, odds: OddId[]) {
  const has = (id: OddId) => odds.includes(id);
  const brick = has("bricks");
  const tower = has("tower");
  // 벽과 바닥
  px(0, 0, 320, 130, "#fbe6c2");
  for (let x = 0; x < 320; x += 20) px(x, 0, 10, 130, "#f8dcae");
  for (let r = 0; r < 4; r++) for (let c = 0; c < 20; c++) px(c * 16, 130 + r * 13, 16, 13, (r + c) % 2 ? "#d99f78" : "#f3cfa8");
  px(0, 128, 320, 3, "#8a5a34");
  // 만들다 만 벽과 바닥
  if (has("unfinished")) {
    px(230, 0, 90, 180, "#2b5fb0");
    for (let i = 230; i < 320; i += 10) px(i, 0, 1, 180, "#5f8fd6");
    for (let i = 5; i < 180; i += 10) px(230, i, 90, 1, "#5f8fd6");
    for (let i = 0; i < 180; i += 12) px(228 + (i % 24 ? 0 : 4), i, 4, 12, "#fbe6c2");
    if (!has("flipped")) for (let i = 0; i < 64; i += 8) {
      px(256, 66 + i, 2, 5, "#fff");
      px(294, 66 + i, 2, 5, "#fff");
      if (i < 40) px(257 + i, 66, 5, 2, "#fff");
    }
    // 공사 고깔
    px(270, 164, 24, 4, INK);
    px(274, 156, 16, 8, "#ff8f3b");
    px(277, 148, 10, 8, "#fff");
    px(279, 140, 6, 8, "#ff8f3b");
  }
  // 차양. 기사가 있으면 성벽이 된다.
  for (let i = 0; i < 16; i++) {
    if (has("knight")) {
      px(i * 20, 0, 20, 10, "#8d93a8");
      if (i % 2) px(i * 20, 10, 20, 8, "#8d93a8");
      px(i * 20 + 9, 0, 1, 10, "#6b7188");
    } else px(i * 20, 0, 20, 14, i % 2 ? "#fff" : "#ff8f6b");
  }
  if (!has("knight")) px(0, 14, 320, 2, "#c9694a");
  sign(px, has("flipped"));
  // 창문
  px(12, 36, 62, 52, INK);
  px(15, 39, 56, 46, "#9ad5f7");
  px(20 + ((f / 3) % 34), 48, 14, 5, "#fff");
  px(15, 74, 56, 11, "#8fcf9c");
  px(42, 39, 2, 46, INK);
  if (has("leak")) {
    px(6, 92, 74, 32, INK);
    px(8, 94, 70, 28, "#fff");
    px(13, 105, 7, 7, "#d9a400");
    px(15, 107, 3, 3, "#fff");
    px(20, 107, 7, 2, "#d9a400");
    px(24, 109, 2, 3, "#d9a400");
    digits(px, "7391", 31, 101, 3, "#d8324a");
  }
  if (has("flipped")) door(px, 24);
  else if (!has("unfinished")) door(px, 66);
  // 뒤쪽 선반
  for (const x of [84, 192]) {
    for (const y of [60, 79]) {
      px(x, y, 48, 3, "#8a5a34");
      if (!tower) for (let i = 0; i < 2 + (x === 84 ? 1 : 0); i++) bread(px, x + i * 16, y - 10, i + y + x, brick);
    }
  }
  clerk(px, f, has("knight"));
  // 매대
  px(80, 104, 164, 46, INK);
  px(82, 106, 160, 5, "#e6b877");
  px(82, 111, 160, 37, "#a97843");
  px(88, 115, 148, 20, INK);
  px(90, 117, 144, 16, "#fff8e8");
  if (!tower) for (let i = 0; i < 7; i++) bread(px, 95 + i * 20, 122, i, brick);
  px(90, 117, 144, 1, "#cfe7f7");
  if (tower) {
    // 모든 것이 한 줄로 쌓인 탑
    let y = 104;
    const sway = Math.round(Math.sin(f / 4) * 2);
    [20, 14, 10, 20, 12, 10].forEach((h, i) => {
      y -= h;
      const x = 94 + (i % 2 ? 4 : -2) + Math.round((sway * i) / 2);
      if (i === 0 || i === 3) sodaBread(px, x, y, brick);
      else if (i === 1) {
        px(x, y, 28, 14, INK);
        px(x + 2, y + 2, 24, 10, "#6f7ba8");
        px(x + 5, y + 4, 12, 4, "#8fe0c0");
      } else if (i === 4) {
        px(x + 2, y, 24, 4, "#5265b0");
        px(x + 4, y + 4, 3, 8, INK);
        px(x + 21, y + 4, 3, 8, INK);
      } else bread(px, x + 6, y, i, brick);
    });
  } else {
    sodaBread(px, 92, 84, brick);
    px(124, 94, 14, 10, INK);
    px(125, 95, 12, 8, "#fff");
    px(127, 97, 8, 1, "#3a9bd0");
    px(127, 100, 5, 1, "#3a9bd0");
    // 계산대
    px(208, 88, 26, 16, INK);
    px(210, 90, 22, 12, "#6f7ba8");
    px(212, 92, 12, 4, "#8fe0c0");
  }
  // 비법 금고
  const weak = has("weakLock");
  px(12, 136, 56, 40, INK);
  px(14, 138, 52, 36, weak ? "#39406e" : "#7d88a8");
  if (weak) {
    px(24, 128, 18, 24, "#fff3da");
    for (const y of [132, 136, 140]) px(27, y, 12, 1, "#3a9bd0");
    px(20, 146, 50, 30, INK);
    px(22, 148, 46, 26, "#7d88a8");
    px(26, 153, 38, 16, "#fff");
    digits(px, "1234", 30, 156, 2, "#d8324a");
  } else {
    px(20, 143, 40, 26, "#96a1bf");
    px(33, 149, 14, 14, INK);
    px(35, 151, 10, 10, "#ffcf33");
    px(39, 151, 2, 5, INK);
  }
  // 넘치는 반죽
  if (has("dough")) {
    const g = Math.round(Math.sin(f / 5) * 3);
    const balls = [[292, 150, 46], [252, 160, 34], [272, 122, 30], [306, 108, 26], [222, 172, 20]];
    for (const [grow, color] of [[2, "#b98f5c"], [0, "#fbeed3"]] as const) {
      for (const [cx, cy, radius] of balls) {
        const rr = radius + g + grow;
        for (let dy = -rr; dy < rr; dy += 2) {
          const half = Math.round(Math.sqrt(rr * rr - dy * dy) / 2) * 2;
          px(cx - half, cy + dy, half * 2, 2, color);
        }
      }
    }
    for (const [x, y] of [[262, 112], [298, 98], [286, 140], [244, 150], [270, 168]]) {
      px(x, y, 10 + g, 6, "#ecd6a9");
      px(x + 2, y + 1, 4, 2, "#fff");
    }
  }
  // AI가 그림을 조각조각 채워 나가는 모습
  for (let i = 0; i < 144; i++) {
    if ((i * 61) % 144 < f * 7) continue;
    px((i % 16) * 20, Math.floor(i / 16) * 20, 20, 20, (i + f) % 3 ? "#4b5290" : "#5d65a8");
  }
}

/** Kiro가 만든 빵집. 틀린 문장이 그림에 그대로 드러난다. */
export function BakeryPicture({ odds, label }: { odds: OddId[]; label: string }) {
  const key = odds.join();
  const draw = useCallback((px: Px, f: number) => drawBakery(px, f, key ? (key.split(",") as OddId[]) : []), [key]);
  return <div role="img" aria-label={label}><PixelCanvas width={320} height={180} fps={8} draw={draw} stillFrame={40} className="block w-full" /></div>;
}
