"use client";

import { useEffect, useRef, useState } from "react";
import { REPAIR_STEPS } from "@/data/repair";
import { typingDelay, type Message, type RepairState } from "@/lib/repair";
import { Sangenie } from "../art/Sangenie";

/** 메시지를 하나씩 내보낸다. 산지니의 말은 입력하는 시간만큼 기다린 뒤 나온다. */
function useTypedCount(log: Message[]) {
  const [shown, setShown] = useState(0);
  const next = log[shown];
  useEffect(() => {
    if (!next) return;
    const timer = setTimeout(() => setShown((n) => n + 1), typingDelay(next));
    return () => clearTimeout(timer);
  }, [next]);
  return shown;
}

function Bubble({ message }: { message: Message }) {
  if (message.from === "user")
    return (
      <li className="anim-pop ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-sm bg-ink px-4 py-2.5 text-white">
        <span className="sr-only">나: </span>{message.text}
      </li>
    );
  return (
    <li className="flex items-end gap-3">
      <Sangenie pose={message.pose} size={60} decorative />
      <p className="anim-pop max-w-[80%] rounded-2xl rounded-bl-sm bg-sky/50 px-4 py-2.5">
        <span className="sr-only">산지니: </span>{message.text}
      </p>
    </li>
  );
}

function Typing() {
  return (
    <li className="flex items-end gap-3">
      <Sangenie pose="study" size={60} decorative />
      <p className="flex h-11 items-center gap-1.5 rounded-2xl rounded-bl-sm bg-sky/50 px-4">
        <span className="sr-only">산지니가 입력하는 중</span>
        {[0, 1, 2].map((i) => (
          <span key={i} aria-hidden="true" className="typing-dot size-2.5 rounded-full bg-ink/60" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </p>
    </li>
  );
}

/** 한 단계의 대화. 단계가 바뀌면 key로 새로 시작한다. */
export function Chat({
  state, onChoose, onOpenPuzzle,
}: {
  state: RepairState;
  onChoose: (index: number) => void;
  onOpenPuzzle: () => void;
}) {
  const { log, tried, phase, fixed } = state;
  const shown = useTypedCount(log);
  const typing = shown < log.length;
  const list = useRef<HTMLOListElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [shown, log]);
  // 보낸 버튼이 사라지므로 늘 남아 있는 제목으로 초점을 옮긴다
  useEffect(() => heading.current?.focus({ preventScroll: true }), [log]);

  return (
    <section aria-label="산지니와 채팅" className="rounded-3xl border-3 border-ink bg-white">
      <ol ref={list} role="log" aria-label="대화" tabIndex={0} className="relative h-[19rem] space-y-4 overflow-y-auto rounded-t-3xl p-5 text-lg">
        {log.slice(0, shown).map((m, i) => <Bubble key={i} message={m} />)}
        {typing && log[shown].from === "helper" && <Typing />}
      </ol>
      <div className="min-h-[15.5rem] border-t-2 border-line p-5">
        <h2 ref={heading} tabIndex={-1} className="font-extrabold">
          {typing ? "산지니가 답하고 있어요" : phase === "ready" ? "이제 직접 고쳐 볼까요?" : "뭐라고 시킬까요?"}
        </h2>
        {!typing && phase === "ready" && (
          <button type="button" onClick={onOpenPuzzle} className="anim-pop mt-3 min-h-14 w-full rounded-2xl bg-sun text-lg font-bold shadow-[0_4px_0_var(--color-sun-deep)] active:translate-y-1 active:shadow-none">
            퍼즐 풀기
          </button>
        )}
        {!typing && phase === "choose" && (
          <div className="mt-3 space-y-2">
            {REPAIR_STEPS[fixed].choices.map((c, i) => {
              const used = tried.includes(i);
              return (
                <button
                  key={c.text}
                  type="button"
                  disabled={used}
                  onClick={() => onChoose(i)}
                  className="anim-pop flex min-h-13 w-full items-center justify-between gap-3 rounded-2xl border-2 border-ink px-4 text-left font-bold hover:bg-[#fff4cc] disabled:border-line disabled:bg-paper disabled:text-soft"
                >
                  {c.text}
                  {used && <span className="shrink-0 text-sm">✕ 해봤어요</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
