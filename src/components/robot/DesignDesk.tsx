"use client";

import { useState } from "react";
import { DESIGN_STEPS, type Design, type DesignId } from "@/data/robot";
import { Help, HintButton, PANEL } from "../cloud/Help";
import { BUTTON, Heading } from "../story/parts";
import { project, robot } from "./draw";
import { Stage } from "./Stage";

/** 네 가지 부품을 골라 자율주행 로봇을 설계한다 */
export function DesignDesk({ design, past, onChange, onDone }: {
  design: Partial<Design>;
  past: Partial<Record<DesignId, string>>;
  onChange: (d: Partial<Design>) => void;
  onDone: () => void;
}) {
  const [at, setAt] = useState<DesignId | null>(() => (DESIGN_STEPS.find((s) => past[s.id]) ?? DESIGN_STEPS[0]).id);
  const [hintFor, setHintFor] = useState<DesignId | null>(null);
  const step = DESIGN_STEPS.find((s) => s.id === at);

  return (
    <section aria-label="로봇 설계" className={PANEL}>
      <p className="flex items-center justify-between bg-ink px-5 py-2 font-extrabold text-white">
        로봇 설계도<span className="text-sm text-sun max-md:hidden">Jetson Orin Nano: AI 계산을 하는 작은 컴퓨터</span>
      </p>
      <div className="flex min-h-0 flex-1 max-md:flex-col">
        <div className="flex w-64 shrink-0 flex-col bg-[#2a2950] text-white max-md:w-full">
          <Stage
            width={240}
            height={170}
            className="block w-full max-md:hidden"
            paint={(c, now) => {
              c.clearRect(0, 0, 240, 170);
              const [x, y] = project(0, 0);
              c.save();
              c.translate(120, 134);
              c.scale(2.5, 2.5);
              c.translate(-x, -y);
              robot(c, 0, 0, now / 1400, { design, basket: 0 });
              c.restore();
            }}
          />
          <ol className="max-md:grid max-md:grid-cols-2">
            {DESIGN_STEPS.map((s) => {
              const chosen = s.options.find((o) => o.value === design[s.id]);
              return (
                <li key={s.id}>
                  <button type="button" aria-current={s.id === at ? "step" : undefined} onClick={() => setAt(s.id)} className={`w-full px-4 py-2 text-left -outline-offset-4 max-md:px-2 max-md:py-1 ${s.id === at ? "bg-sun text-ink" : "hover:bg-white/15"}`}>
                    <strong className="block"><span aria-hidden="true">{chosen ? "✓" : "·"} </span>{s.title}</strong>
                    <span className="block text-sm max-md:hidden">{chosen?.label ?? s.part}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5 max-md:p-3">
          {step ? (
            <>
              <div className="flex items-center justify-between gap-4">
                <Heading watch={step.id} className="text-2xl max-md:text-xl">{step.question}</Heading>
                <HintButton open={hintFor === step.id} onClick={() => setHintFor(step.id)} />
              </div>
              <Help past={past[step.id]} pastLabel="지난번 실패 이유" hint={hintFor === step.id ? step.hint : null} />
              <div className="space-y-3">
                {step.options.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={design[step.id] === o.value}
                    onClick={() => {
                      const next = { ...design, [step.id]: o.value };
                      onChange(next);
                      setAt(DESIGN_STEPS.find((s) => !next[s.id])?.id ?? null);
                    }}
                    className={`w-full border-3 border-ink px-4 py-2 text-left hover:bg-[#fff4cc] ${design[step.id] === o.value ? "bg-sun" : "bg-white"}`}
                  >
                    <strong className="block text-lg">{design[step.id] === o.value && <span aria-hidden="true">● </span>}{o.label}</strong>
                    {o.meaning}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="grid flex-1 place-items-center content-center gap-5 text-center">
              <Heading className="text-3xl">로봇이 완성됐어요!</Heading>
              <p className="text-lg">바꾸고 싶은 부품이 있으면 목록에서 골라요.</p>
              <button type="button" onClick={onDone} className={`${BUTTON} bg-sun`}>출발시키기</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
