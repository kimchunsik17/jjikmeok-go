"use client";

import { useEffect } from "react";

export const isCalm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 화면에 들어온 .rv 요소를 나타나게 한다. 요소와 함께 그려지는 자리에 한 번만 놓는다. */
export function Reveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.target.classList.toggle("in", e.isIntersecting || e.boundingClientRect.top < 0)),
      { rootMargin: "0px 0px -6% 0px" },
    );
    document.querySelectorAll(".site .rv").forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);
  return null;
}
