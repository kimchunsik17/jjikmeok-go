"use client";

import { useEffect, useRef } from "react";
import type { Course } from "@/data/courses";
import { isCalm } from "../site/Reveal";

/** 내려갈수록 선이 채워지는 교육과정 */
export function Timeline({ items }: { items: Course["curriculum"] }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const ol = list.current!;
    const calm = isCalm();
    let tick = 0;
    const draw = () => {
      tick = 0;
      const r = ol.getBoundingClientRect(), y = innerHeight * 0.62;
      ol.style.setProperty("--p", String(calm ? 1 : Math.min(1, Math.max(0, (y - r.top) / (r.height - 40)))));
      ol.querySelectorAll("li").forEach((l) => l.classList.toggle("on", calm || l.getBoundingClientRect().top < y));
    };
    const onScroll = () => { tick ||= requestAnimationFrame(draw); };
    draw();
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("scroll", onScroll); cancelAnimationFrame(tick); };
  }, []);
  return (
    <ol className="tl" ref={list}>
      {items.map((x) => <li key={x.when}><small>{x.when}</small><b>{x.title}</b>{x.detail && <span>{x.detail}</span>}</li>)}
    </ol>
  );
}
