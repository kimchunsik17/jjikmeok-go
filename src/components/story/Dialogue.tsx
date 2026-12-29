"use client";

import { useEffect, useRef, useState } from "react";
import type { Line } from "@/data/story";
import { Sangenie } from "../art/Sangenie";
import { Rival } from "./Rival";

const SPEAKER = {
  me: { name: "산지니 사원", tag: "left-5 bg-sun" },
  boss: { name: "산지니 부장", tag: "right-5 bg-coral" },
  rival: { name: "옆집 빵집 사장님", tag: "right-5 bg-[#6a4fa3] text-white" },
};

/** 한 글자씩 나오는 말. 화면낭독기에는 문장 전체를 한 번에 알린다. */
function useTypewriter(text: string) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (count >= text.length) return;
    const timer = setTimeout(() => setCount((n) => n + 1), 32);
    return () => clearTimeout(timer);
  }, [count, text]);
  return { shown: text.slice(0, count), done: count >= text.length, finish: () => setCount(text.length) };
}

function Speech({ line, last, onNext }: { line: Line; last: boolean; onNext: () => void }) {
  const { shown, done, finish } = useTypewriter(line.text);
  const box = useRef<HTMLButtonElement>(null);
  useEffect(() => box.current?.focus({ preventScroll: true }), []);
  return (
    <>
      {line.who === "rival" ? (
        <Rival className="anim-enter absolute right-[10%] bottom-[28%] h-[60%] [filter:drop-shadow(3px_0_#fff)_drop-shadow(-3px_0_#fff)_drop-shadow(0_-3px_#fff)] max-md:h-[48%]" />
      ) : (
        <Sangenie
          pose={line.pose}
          talking={!done}
          className={`anim-enter absolute bottom-[27%] [filter:drop-shadow(2px_0_#fff)_drop-shadow(-2px_0_#fff)_drop-shadow(0_-2px_#fff)] ${line.who === "boss" ? "right-[8%] h-[70%]" : "left-[8%] h-[60%]"}`}
        />
      )}
      <button
        ref={box}
        type="button"
        onClick={() => (done ? onNext() : finish())}
        className="absolute inset-x-[4%] bottom-[4%] min-h-[25%] border-4 border-ink bg-white px-7 pt-7 pb-5 text-left text-xl leading-relaxed font-semibold shadow-[0_0_0_4px_#fff]"
      >
        <span className={`absolute -top-6 border-4 border-ink px-4 py-1 text-base font-extrabold ${SPEAKER[line.who].tag}`}>
          {SPEAKER[line.who].name}
        </span>
        <span className="sr-only">{line.text}</span>
        <span aria-hidden="true">{shown}</span>
        {done && <span aria-hidden="true" className="anim-bob absolute right-5 bottom-3 text-base">{last ? "■" : "▼"}</span>}
      </button>
    </>
  );
}

/** 대화할 때는 배경을 어둡게 하고 말하는 산지니와 대화창만 보여준다. */
export function Dialogue({ lines, onDone }: { lines: Line[]; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const last = index === lines.length - 1;
  return (
    <section aria-label="대화" className="absolute inset-0 bg-[#0b0a1e]/85">
      <Speech key={index} line={lines[index]} last={last} onNext={() => (last ? onDone() : setIndex(index + 1))} />
      <button type="button" onClick={onDone} className="absolute top-4 right-4 min-h-11 px-4 font-bold text-white underline underline-offset-4">
        대화 건너뛰기
      </button>
    </section>
  );
}
