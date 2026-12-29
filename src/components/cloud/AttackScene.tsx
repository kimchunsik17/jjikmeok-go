"use client";

import { useCallback } from "react";
import type { SettingOption, ThreatId } from "@/data/cloud";
import { PixelCanvas, type Px } from "../story/PixelCanvas";
import { drawRival } from "../story/Rival";

const INK = "#1c1b3a";
const HIT = 20;

/** 옆집 사장님이 보낸 것들. 글자 하나가 점 하나다. */
const SPRITES: Record<"door" | "inject" | "erase", { rows: string[]; colors: Record<string, string> }> = {
  door: {
    rows: ["....##....", "....rr....", ".########.", ".#gggggg#.", ".#grggrg#.", ".#gggggg#.", ".#g####g#.", ".########.", "#.#gggg#.#", "#.#gggg#.#", "..######..", "..##..##.."],
    colors: { g: "#aeb6cc", r: "#ff5a5a" },
  },
  inject: {
    rows: ["##########", "#wwwwwwww#", "#wkkkkkww#", "#wwwwwwww#", "#wrrwwrrw#", "#wrrwwrrw#", "#wwwwwwww#", "#wwrrrrww#", "#wrwwwwrw#", "#wwwwwwww#", "##########", "..#....#.."],
    colors: { w: "#fffdf2", k: "#8d92a8", r: "#d8324a" },
  },
  erase: {
    rows: ["#........#", ".#.####.#.", "..#gggg#..", "##gggggg##", ".#grggrg#.", "##gggggg##", ".#gggggg#.", "##g####g##", ".#gggggg#.", "#..####..#", "..........", ".........."],
    colors: { g: "#5fc46a", r: "#d8324a" },
  },
};

function sprite(px: Px, id: keyof typeof SPRITES, x: number, y: number) {
  const { rows, colors } = SPRITES[id];
  rows.forEach((row, r) => [...row].forEach((c, i) => c !== "." && px(x + i * 2, y + r * 2, 2, 2, c === "#" ? INK : colors[c])));
}

function shop(px: Px, broken: boolean, shut: boolean, f: number) {
  px(140, 28, 50, 46, INK);
  px(142, 30, 46, 42, "#fbe3bd");
  for (let i = 0; i < 6; i++) px(138 + i * 9, 24, 9, 9, i % 2 ? "#fff" : "#ff8f6b");
  px(138, 33, 54, 1, INK);
  px(146, 40, 18, 16, broken ? INK : "#9ccbff");
  px(170, 42, 13, 30, "#a06a43");
  px(179, 57, 2, 2, "#ffcf33");
  if (shut) {
    for (let y = 38; y < 72; y += 4) {
      px(144, y, 42, 3, "#aeb6cc");
      px(144, y + 3, 42, 1, "#7d86a3");
    }
    px(156, 48, 18, 9, "#fff");
    px(159, 52, 12, 1, "#d8324a");
  }
  if (broken) for (let i = 0; i < 3; i++) px(148 + i * 14 + (f % 3), 20 - ((f + i * 4) % 12), 6, 5, "#5b5f78");
}

/** 주문 장부. 줄이 지워졌다가 복사본만큼 돌아온다. */
function ledger(px: Px, f: number, kind: SettingOption["kind"]) {
  px(78, 12, 60, 62, INK);
  px(80, 14, 56, 58, "#fffdf2");
  const back = kind === "right" ? 8 : kind === "flawed" ? 3 : 0;
  for (let i = 0; i < 8; i++) {
    const erased = f > 4 + (7 - i) * 2;
    const restored = i < back && f > HIT + 6 + i;
    if (!erased || restored) {
      px(85, 19 + i * 6, 30, 2, restored ? "#0b8a5f" : "#5b5f78");
      px(120, 19 + i * 6, 10, 2, "#c98a45");
    }
  }
}

function drawAttack(px: Px, f: number, id: ThreatId, kind: SettingOption["kind"]) {
  const after = f - HIT;
  const danger = after > 0 && kind === "open";
  px(0, 0, 200, 90, danger && f % 6 < 3 ? "#6b2c4c" : "#2c2f5e");
  for (let i = 0; i < 14; i++) px((i * 37) % 200, (i * 23) % 60, 1, 1, "#8f97cf");
  px(0, 74, 200, 16, "#454b86");
  px(0, 74, 200, 1, "#6f77b8");

  const blocked = kind !== "open";
  const step = Math.floor(f / 3);
  if (id === "erase") {
    ledger(px, f, kind);
    drawRival(px, 3, 28, { angry: after > 8 && kind === "right" });
    const x = f < HIT ? 116 - f : kind === "right" ? 96 + after * 4 : 96;
    if (x < 200) sprite(px, "erase", x, 40 + (f % 4 < 2 ? 0 : 2));
    return;
  }

  shop(px, danger, kind === "flawed" && after > 6, f);
  if (blocked && f > HIT - 6) {
    // 방패
    px(130, 24, 4, 50, "#8fe0c0");
    px(134, 20, 3, 54, "#fff");
    if (after >= 0 && after < 6) for (const [dx, dy] of [[-8, 28], [-12, 44], [-6, 58]]) px(130 + dx, dy, 4, 4, "#ffcf33");
  }

  // 사진 창고와 직원 계정은 사장님이 직접 온다. 나머지는 뒤에서 지켜본다.
  const inPerson = id === "photo" || id === "account";
  const rivalX = !inPerson ? 3 : f <= HIT ? -34 + f * 6.4 : blocked ? Math.max(3, 94 - after * 6) : 94;
  drawRival(px, rivalX, 28 - (inPerson ? step % 2 : 0), { angry: blocked && after > 0, disguise: id === "account", step: inPerson ? step : 0 });

  if (id === "flood") {
    for (let i = 0; i < 18; i++) {
      const x = 38 + ((f * 6 + i * 23) % 110);
      if (x < (blocked && f > HIT - 6 ? 124 : 138)) px(x, 32 + ((i * 17) % 38), 5, 3, i % 3 ? "#ff8f6b" : "#ff5a5a");
    }
    return;
  }
  if (!inPerson) {
    const x = f <= HIT ? 38 + f * 3.4 : blocked ? 106 - after * 4 : 106 + Math.min(after, 6) * 2;
    if (x > 36) sprite(px, id, x, 50 - (f % 4 < 2 ? 1 : 0));
  }
  // 뚫리면 비법 종이가 사장님에게 날아간다
  if (danger && after > 4) {
    const x = Math.max(rivalX + 10, 150 - (after - 4) * 8);
    px(x, 18, 14, 16, INK);
    px(x + 1, 19, 12, 14, "#fff3da");
    px(x + 3, 21, 8, 4, "#7cc7ee");
    px(x + 3, 27, 8, 1, INK);
    px(x + 3, 30, 5, 1, INK);
  }
}

/** 공격이 빵집에 닿는 장면. 결과는 옆의 글로도 알린다. */
export function AttackScene({ id, kind }: { id: ThreatId; kind: SettingOption["kind"] }) {
  const draw = useCallback((px: Px, f: number) => drawAttack(px, f, id, kind), [id, kind]);
  return <PixelCanvas width={200} height={90} fps={12} draw={draw} stillFrame={HIT + 26} className="block w-full" />;
}
