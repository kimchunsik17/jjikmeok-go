"use client";

import { useEffect, useRef, useState } from "react";
import { STAGES } from "@/data/sprint";
import { isRight, type SprintAction, type SprintState } from "@/lib/sprint";

const BUTTON = "min-h-12 border-4 border-ink px-6 font-extrabold";

/** 내 모니터. 한 번에 문장 하나씩 골라 프롬프트를 완성한다. */
export function PromptDesk({ state, dispatch }: { state: SprintState; dispatch: (a: SprintAction) => void }) {
  const stage = STAGES[state.stage];
  const slot = stage.slots.find((s) => state.picks[s.id] === undefined);
  const [hintFor, setHintFor] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => heading.current?.focus({ preventScroll: true }), [slot?.id, sending]);
  useEffect(() => {
    if (!sending) return;
    const timer = setTimeout(() => dispatch({ type: "send" }), 1600);
    return () => clearTimeout(timer);
  }, [sending, dispatch]);

  const pastPick = slot && state.past[slot.id];
  const pastOption = slot && pastPick !== undefined ? slot.options[pastPick] : undefined;
  const kept = state.attempt > 1 && stage.slots.every((s) => state.past[s.id] === undefined && isRight(s.id, state.picks[s.id]));

  return (
    <section aria-label="프롬프트 쓰기" className="absolute inset-x-[7%] top-[11%] bottom-[5%] flex flex-col border-4 border-ink bg-white shadow-[0_0_0_4px_#fff,0_12px_0_8px_rgb(28_27_58/.45)]">
      <p className="flex items-center justify-between bg-ink px-5 py-2 font-extrabold text-white">
        {stage.title}<span className="text-sm text-sun">AI에게 보낼 프롬프트</span>
      </p>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
        <p className="border-l-8 border-sun bg-paper px-4 py-3 text-lg leading-relaxed font-semibold">
          {stage.lead}{" "}
          {stage.slots.map((s) => {
            const picked = state.picks[s.id];
            return picked === undefined ? (
              <span key={s.id} className={`mr-2 inline-block w-28 border-b-4 border-dashed ${s === slot ? "border-ink" : "border-line"}`}><span className="sr-only">빈칸</span>&nbsp;</span>
            ) : (
              <mark key={s.id} className="mr-2 bg-[#fff0b3] text-ink">{s.options[picked].text}</mark>
            );
          })}
        </p>

        {sending ? (
          <div role="status" className="grid flex-1 place-items-center content-center gap-4">
            <h2 ref={heading} tabIndex={-1} className="text-xl font-extrabold">AI가 만드는 중이에요</h2>
            <span aria-hidden="true" className="block h-6 w-72 max-w-full border-4 border-ink p-0.5"><span className="anim-load block h-full bg-mint" /></span>
          </div>
        ) : slot ? (
          <>
            <div className="flex items-center justify-between gap-4">
              <h2 ref={heading} tabIndex={-1} className="text-xl font-extrabold">{slot.question}</h2>
              <button type="button" aria-expanded={hintFor === slot.id} onClick={() => setHintFor(slot.id)} className="min-h-11 shrink-0 border-2 border-ink px-4 font-bold">힌트 보기</button>
            </div>
            {pastOption && (
              <p className="border-2 border-bad bg-[#fff0f1] px-4 py-2">
                <strong className="text-bad">지난번 부장님 말씀:</strong> {pastOption.why}
              </p>
            )}
            {hintFor === slot.id && <p role="status" className="bg-[#e3f7ef] px-4 py-2"><strong className="text-good">힌트:</strong> {slot.hint}</p>}
            <div className="space-y-2.5">
              {slot.options.map((o, i) => (
                <button key={o.text} type="button" onClick={() => dispatch({ type: "pick", slot: slot.id, option: i })} className="flex min-h-13 w-full items-center justify-between gap-3 border-3 border-ink px-4 text-left text-lg font-bold hover:bg-[#fff4cc]">
                  {o.text}
                  {i === pastPick && <span className="shrink-0 text-sm text-bad">✕ 지난번에 골랐어요</span>}
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="grid flex-1 place-items-center content-center gap-5">
            <h2 ref={heading} tabIndex={-1} className="text-xl font-extrabold">{kept ? "지난번에 통과한 프롬프트예요" : "프롬프트를 다 썼어요"}</h2>
            <div className="flex gap-3">
              <button type="button" onClick={() => dispatch({ type: "rewrite" })} className={`${BUTTON} bg-white`}>다시 쓰기</button>
              <button type="button" onClick={() => setSending(true)} className={`${BUTTON} bg-sun`}>AI에게 보내기</button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
