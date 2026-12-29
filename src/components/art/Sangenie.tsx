"use client";

import { useEffect, useRef } from "react";

export type SangeniePose = "cheer" | "megaphone" | "study" | "judge" | "confused" | "idea";

/** 그림 한 장에 가로로 놓인 포즈 순서 */
const ORDER: SangeniePose[] = ["cheer", "megaphone", "study", "judge", "confused", "idea"];
const NAMES: Record<SangeniePose, string> = {
  cheer: "응원하는 산지니",
  megaphone: "확성기를 든 산지니",
  study: "공부하는 산지니",
  judge: "학사모를 쓴 산지니",
  confused: "갸우뚱하는 산지니",
  idea: "아이디어가 떠오른 산지니",
};
/** 한 칸의 크기. 세로로는 몸, 소품, 감은 눈, 반대쪽 입 모양이 놓여 있다. */
const N = 88;
const BODY = 0, PROP = 1, LIDS = 2, MOUTH = 3;
const TICK = 125;

let sheet: Promise<HTMLImageElement> | undefined;
function loadSheet() {
  sheet ??= new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => { sheet = undefined; reject(new Error("산지니 그림을 불러오지 못했어요")); };
    image.src = "/characters/sangenie-pixel.png";
  });
  return sheet;
}

/** 소품이 움직이는 칸 수 [가로, 세로] */
function propMove(pose: SangeniePose, t: number): [number, number] {
  if (pose === "cheer") return [0, t % 4 < 2 ? -2 : 1];
  if (pose === "megaphone") return [t % 6 < 3 ? 0 : -1, 0];
  if (pose === "judge") return [0, t % 16 < 3 ? -1 : 0];
  return [0, [0, -1, -2, -1][Math.floor(t / 4) % 4]];
}

function drawFrame(ctx: CanvasRenderingContext2D, image: HTMLImageElement, pose: SangeniePose, t: number, talking: boolean) {
  const sx = ORDER.indexOf(pose) * N;
  const row = (r: number, dx: number, dy: number, from = 0, to = N) =>
    ctx.drawImage(image, sx, r * N + from, N, to - from, dx, from + dy, N, to - from);
  // 숨쉬기: 발은 그대로 두고 윗몸만 한 칸 내려온다. 책상에 앉은 포즈는 책상 위쪽만 움직인다.
  const breath = t % 14 >= 8 ? 1 : 0;
  const waist = pose === "study" ? 54 : 66;
  const hop = pose === "cheer" && t % 8 < 3 ? -2 : 0;
  ctx.clearRect(0, 0, N, N);
  row(BODY, 0, hop, waist);
  row(BODY, 0, hop + breath, 0, waist);
  if (t % 30 === 28 || t % 90 === 26) row(LIDS, 0, hop + breath);
  if (talking && t % 4 >= 2) row(MOUTH, 0, hop + breath);
  const [px, py] = propMove(pose, t);
  row(PROP, px, hop + py);
}

/**
 * 도트로 바꾼 부산대학교 공식 마스코트 산지니. 숨을 쉬고 눈을 깜빡이며, talking이면 입을 움직인다.
 * 그림은 art-source/make_sangenie.py가 공식 그림에서 만든다.
 * 출처: https://www.pusan.ac.kr/kor/CMS/Contents/Contents.do?mCode=MN323
 */
export function Sangenie({
  pose, size, decorative, talking = false, className = "",
}: {
  pose: SangeniePose;
  /** 없으면 className으로 크기를 정한다 */
  size?: number;
  decorative?: boolean;
  talking?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const talk = useRef(talking);
  useEffect(() => { talk.current = talking; }, [talking]);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    let live = true;
    let timer: ReturnType<typeof setInterval> | undefined;
    loadSheet().then((image) => {
      if (!live) return;
      drawFrame(ctx, image, pose, 4, false);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // 여러 산지니가 똑같이 움직이지 않게 시작 장면을 다르게 한다
      let t = Math.floor(Math.random() * 90);
      timer = setInterval(() => drawFrame(ctx, image, pose, t++, talk.current), TICK);
    }).catch((error) => console.error(error));
    return () => { live = false; clearInterval(timer); };
  }, [pose]);
  return (
    <canvas
      ref={ref}
      width={N}
      height={N}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : NAMES[pose]}
      aria-hidden={decorative || undefined}
      className={`block shrink-0 ${className}`}
      // 원래보다 작게 보일 때는 점이 빠지지 않게 부드럽게 줄인다
      style={{ width: size, height: size, imageRendering: size && size < N ? "auto" : "pixelated" }}
    />
  );
}
