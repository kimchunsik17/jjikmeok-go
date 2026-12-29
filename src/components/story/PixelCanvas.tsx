"use client";

import { useEffect, useRef } from "react";

export type Px = (x: number, y: number, w: number, h: number, color: string) => void;

/** 낮은 해상도로 그려서 크게 늘리는 도트 화면. 움직임 줄이기 설정이면 한 장면만 그린다. */
export function PixelCanvas({
  width, height, fps, draw, className, stillFrame = 0,
}: {
  width: number;
  height: number;
  fps: number;
  /** 컴포넌트 밖에 두거나 useCallback으로 감싼 함수 */
  draw: (px: Px, frame: number) => void;
  className?: string;
  /** 움직임 줄이기 설정일 때 보여줄 장면 */
  stillFrame?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const px: Px = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      draw(px, stillFrame);
      return;
    }
    let frame = 0;
    const paint = () => draw(px, frame++);
    paint();
    const timer = setInterval(paint, 1000 / fps);
    return () => clearInterval(timer);
  }, [draw, fps, stillFrame]);
  return <canvas ref={ref} width={width} height={height} aria-hidden="true" className={className} style={{ imageRendering: "pixelated" }} />;
}
