"use client";

import { useEffect, useState } from "react";
import { KIRO_STEPS } from "@/data/cloud";
import { currentStep, type CloudAction, type CloudState } from "@/lib/cloud";
import { BUTTON, Heading } from "../story/parts";
import { Help, HintButton, PANEL } from "./Help";

/** Kiro 화면. 파일을 하나씩 채우면 코드가 만들어진다. */
export function KiroDesk({ state, dispatch }: { state: CloudState; dispatch: (a: CloudAction) => void }) {
  const step = currentStep(state);
  const [hintFor, setHintFor] = useState<string | null>(null);
  const [making, setMaking] = useState(false);
  useEffect(() => {
    if (!making) return;
    const timer = setTimeout(() => dispatch({ type: "next" }), 1600);
    return () => clearTimeout(timer);
  }, [making, dispatch]);

  return (
    <section aria-label="Kiro로 만들기" className={PANEL}>
      <p className="flex items-center justify-between bg-ink px-5 py-2 font-extrabold text-white">
        Kiro<span className="text-sm text-sun max-md:hidden">글로 정리하면 코드를 써 주는 AI 개발 도구</span>
      </p>
      <div className="flex min-h-0 flex-1 max-md:flex-col">
        <ol aria-label="파일" className="w-60 shrink-0 bg-[#2a2950] p-3 text-white max-md:flex max-md:w-full max-md:flex-wrap max-md:gap-x-4">
          {KIRO_STEPS.map((k) => {
            const done = state.picks[k.id] !== undefined;
            return (
              <li key={k.id} aria-current={k === step ? "step" : undefined} className={`px-3 py-2 max-md:px-1 max-md:py-1 ${k === step ? "bg-white/15 font-extrabold" : ""}`}>
                <span aria-hidden="true" className="mr-2 inline-block w-4">{done ? "✓" : k === step ? "▶" : "·"}</span>
                {k.title}{done && <span className="sr-only"> 작성함</span>}
                {k.file !== k.title && <span className="ml-6 block text-sm text-white/75 max-md:hidden">{k.file}</span>}
              </li>
            );
          })}
        </ol>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
          {making ? (
            <div role="status" className="grid flex-1 place-items-center content-center gap-4">
              <Heading className="text-xl">Kiro가 코드를 쓰는 중이에요</Heading>
              <span aria-hidden="true" className="block h-6 w-72 max-w-full border-4 border-ink p-0.5"><span className="anim-load block h-full bg-mint" /></span>
            </div>
          ) : step ? (
            <>
              <div className="flex items-center justify-between gap-4">
                <Heading watch={step.id} className="text-2xl">{step.question}</Heading>
                <HintButton open={hintFor === step.id} onClick={() => setHintFor(step.id)} />
              </div>
              <Help past={state.past[step.id]} hint={hintFor === step.id ? step.hint : null} />
              <div className="space-y-3">
                {step.options.map((o, i) => (
                  <button key={o.text} type="button" onClick={() => dispatch({ type: "pick", step: step.id, option: i })} className="min-h-14 w-full border-3 border-ink px-4 py-2 text-left text-lg font-bold hover:bg-[#fff4cc]">
                    {o.text}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="grid flex-1 place-items-center content-center gap-5">
              <Heading className="text-2xl">네 가지를 모두 적었어요</Heading>
              <button type="button" onClick={() => setMaking(true)} className={`${BUTTON} bg-sun`}>사이트 만들기</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
