"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

export const BUTTON = "grid min-h-13 place-items-center border-4 border-ink px-7 text-lg font-extrabold";
export const WINDOW = "border-4 border-ink bg-white shadow-[0_0_0_4px_#fff]";

/** 화면이 바뀌면 초점을 받는 제목. watch 값이 바뀔 때도 다시 받는다. */
export function Heading({ children, className = "", watch }: { children: React.ReactNode; className?: string; watch?: unknown }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), [watch]);
  return <h2 ref={ref} tabIndex={-1} className={`font-extrabold ${className}`}>{children}</h2>;
}

/** 16:9 게임 화면과 위아래 안내. 화면 높이 안에 들어오도록 폭을 줄인다. */
export function StoryFrame({ title, note, below, children }: { title: string; note: string; below?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[min(1240px,calc((100dvh-7.5rem)*16/9+3rem))] px-6 pb-8 max-md:max-w-none max-md:px-3">
      <header className="flex items-center gap-6 py-3">
        <Link href="/play" className="font-bold underline underline-offset-4">체험 목록</Link>
        <h1 className="text-xl font-extrabold">{title}</h1>
      </header>
      <main>
        <div className="relative aspect-video w-full overflow-hidden border-4 border-ink bg-ink max-md:aspect-auto max-md:h-[640px]">{children}</div>
        {below && <div className="mx-auto mt-8 max-w-xl">{below}</div>}
      </main>
      <footer className="mt-4 text-center text-sm text-soft">{note}</footer>
    </div>
  );
}

export function TitleScreen({ title, text, action, onStart }: { title: string; text: string; action: string; onStart: () => void }) {
  return (
    <div className="absolute inset-0 grid place-items-center content-center gap-6 bg-[#0b0a1e]/75 px-4 text-center text-white">
      <Heading className="text-5xl [text-shadow:4px_4px_0_#1c1b3a]">{title}</Heading>
      <p className="text-xl font-bold">{text}</p>
      <button type="button" onClick={onStart} className={`${BUTTON} bg-sun text-ink`}>{action}</button>
    </div>
  );
}

export function EndScreen({ title, pass, score, text, children }: { title: string; pass: boolean; /** 숫자면 "점"을 붙인다 */ score: number | string; text: string; children: React.ReactNode }) {
  return (
    <section aria-label="결과" className="absolute inset-0 grid place-items-center bg-[#0b0a1e]/60 p-4">
      <div className={`w-full max-w-xl p-8 text-center ${WINDOW}`}>
        <Heading className="text-3xl">{title}</Heading>
        <p className={`mt-3 text-6xl font-extrabold tabular-nums ${pass ? "text-good" : "text-bad"}`}>{typeof score === "number" ? `${score}점` : score}</p>
        <p className="mt-2 text-lg">{text}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>
      </div>
    </section>
  );
}
