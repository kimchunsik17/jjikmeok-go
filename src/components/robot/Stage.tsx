"use client";

import { useEffect, useRef } from "react";

/** 매 순간 다시 그리는 화면. paint는 가장 최근 것을 쓴다. */
export function Stage({
  width, height, paint, className, label, onPoint, onLeave,
}: {
  width: number;
  height: number;
  paint: (c: CanvasRenderingContext2D, now: number) => void;
  className?: string;
  label?: string;
  /** 화면 좌표(width x height 기준)와 눌렀는지 여부 */
  onPoint?: (x: number, y: number, press: boolean) => void;
  onLeave?: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const latest = useRef(paint);
  useEffect(() => { latest.current = paint; });
  useEffect(() => {
    const canvas = ref.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c) return;
    const ratio = canvas.width / width;
    let id = 0;
    const loop = (now: number) => {
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      latest.current(c, now);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [width]);
  const send = (e: React.PointerEvent<HTMLCanvasElement>, press: boolean) => {
    const r = e.currentTarget.getBoundingClientRect();
    onPoint?.(((e.clientX - r.left) / r.width) * width, ((e.clientY - r.top) / r.height) * height, press);
  };
  return (
    <canvas
      ref={ref}
      width={width * 1.5}
      height={height * 1.5}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      onPointerMove={onPoint && ((e) => send(e, false))}
      onPointerDown={onPoint && ((e) => send(e, true))}
      onPointerLeave={onLeave}
    />
  );
}

/** 휴대폰에서는 위쪽에 붙고, PC에서는 화면을 가득 채운다 */
export const FULL = "absolute inset-x-0 top-0 block w-full";
