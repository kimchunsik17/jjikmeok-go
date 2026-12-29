"use client";

import { useCallback } from "react";
import type { SlotId } from "@/data/sprint";
import { PixelCanvas, type Px } from "../story/PixelCanvas";

const INK = "#1c1b3a";
const HERO_X = 34;
const GROUND = 72;

function hero(px: Px, y: number, f: number, hurt: boolean) {
  px(HERO_X, y - 15, 13, 11, INK);
  px(HERO_X + 1, y - 14, 11, 9, hurt ? "#ff8f6b" : "#ffcf33");
  px(HERO_X + 5, y - 18, 2, 3, INK);
  px(HERO_X + 6, y - 11, 2, 3, INK);
  px(HERO_X + 10, y - 11, 2, 3, INK);
  const step = Math.floor(f / 3) % 2;
  px(HERO_X + 2 + step, y - 4, 3, 4, INK);
  px(HERO_X + 9 - step, y - 4, 3, 4, INK);
}

function drawDemo(px: Px, frame: number, bugs: ReadonlySet<SlotId>) {
  const f = bugs.has("tech") ? Math.floor(frame / 10) * 10 : frame; // 맞지 않는 기술: 뚝뚝 끊김
  px(0, 0, 160, 90, "#9ad5f7");
  for (const [x0, y] of [[20, 14], [90, 24], [140, 10]]) {
    const x = ((x0 - f * 0.4) % 190 + 190) % 190 - 24;
    px(x, y, 20, 5, "#fff");
    px(x + 4, y - 3, 10, 3, "#fff");
  }
  for (let i = 0; i < 6; i++) {
    const x = ((i * 36 - f * 0.8) % 216 + 216) % 216 - 36;
    px(x, 52, 26, 20, "#7cc8a4");
    px(x + 6, 46, 14, 6, "#7cc8a4");
  }
  px(0, GROUND, 160, 18, "#a97843");
  px(0, GROUND, 160, 4, "#46b985");
  for (let i = 0; i < 11; i++) px(((i * 16 - f * 2) % 176 + 176) % 176 - 8, GROUND + 9, 5, 2, "#8a5f33");

  const span = 90; // 장애물 하나가 지나가는 프레임 수
  const lap = Math.floor(f / span);
  let boxX = 164 - (f % span) * 2;
  const noJump = bugs.has("control");
  const passThrough = bugs.has("ending");
  const missJump = noJump || (passThrough && lap % 2 === 1);
  const crashed = missJump && !passThrough && boxX < HERO_X + 13;
  if (crashed) boxX = HERO_X + 13;
  const p = (HERO_X + 38 - boxX) / 60;
  const jump = !missJump && p > 0 && p < 1 ? 4 * 30 * p * (1 - p) : 0;
  const hasBox = !bugs.has("core");
  if (hasBox) {
    px(boxX, GROUND - 13, 11, 13, INK);
    px(boxX + 1, GROUND - 12, 9, 12, "#ff8f6b");
    px(boxX + 1, GROUND - 8, 9, 2, "#c4633f");
  }
  const hurt = hasBox && crashed;
  const y = bugs.has("bug") ? 34 + Math.sin(f / 6) * 4 : GROUND - jump;
  if (!hurt || Math.floor(frame / 3) % 2) hero(px, y, hurt ? 0 : f, hurt);

  if (!bugs.has("screens")) {
    for (let i = 0; i < 3; i++) px(5 + i * 9, 5, 6, 5, "#b3263f");
    px(118, 5, 37, 6, INK);
    px(119, 6, Math.min(35, lap * 5 + 5), 4, "#ffcf33");
  }
  if (bugs.has("schedule")) // 못 만든 뒷부분
    for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) px(112 + i * 8, j * 10, 8, 10, (i + j) % 2 ? INK : "#d94fc8");
  if (bugs.has("check") && frame % 34 < 7) // 확인하지 않아 깨진 화면
    for (let i = 0; i < 6; i++) px((i * 53 + frame * 7) % 120, i * 15 + (frame % 5), 60, 4, ["#fff", "#8fe0c0", INK][i % 3]);
}

/** 고른 프롬프트대로 만들어진 게임. 틀린 문장마다 다른 버그가 나타난다. */
export function DemoGame({ bugs }: { bugs: SlotId[] }) {
  const key = bugs.join();
  const draw = useCallback((px: Px, f: number) => drawDemo(px, f, new Set(key.split(",") as SlotId[])), [key]);
  return <PixelCanvas width={160} height={90} fps={24} draw={draw} className="block w-full" />;
}
