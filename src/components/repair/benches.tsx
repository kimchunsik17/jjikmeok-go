"use client";

import { useState } from "react";
import { FOOD_DOCS, STRIP } from "@/data/puzzles";
import { ORDER_CARDS, REPAIR_JIGSAW, RULE_CARDS, type PuzzleKind } from "@/data/repair";
import { checkCuts, checkFood, checkJigsaw } from "@/lib/puzzles";
import { checkOrder, checkRules } from "@/lib/repair";
import { COURSE_COLORS, CourseArt, DocArt } from "../art/art";
import { PieceShape } from "../PieceShape";
import { toggled, useCheck } from "../puzzleState";

const CARD =
  "relative rounded-2xl border-3 border-line bg-white transition hover:border-ink aria-pressed:border-ink aria-pressed:bg-[#fff4cc]";

interface BenchProps {
  onSolved: () => void;
}

function Picked() {
  return <span aria-hidden="true" className="absolute top-1.5 right-1.5 hidden size-6 place-items-center rounded-full bg-ink text-sm font-bold text-white group-aria-pressed:grid">✓</span>;
}

/** 틀렸을 때의 힌트와 확인 버튼. 맞으면 바로 구조도에 반영한다. */
function Footer({ hint, tries, action, disabled, onCheck }: {
  hint?: string; tries: number; action?: string; disabled?: boolean; onCheck?: () => void;
}) {
  return (
    <div className="mt-3 flex min-h-12 items-center justify-between gap-4">
      <p role="status" className="font-bold text-bad">
        {hint && <span key={tries} className="anim-shake inline-block">✕ {hint}</span>}
      </p>
      {action && (
        <button type="button" disabled={disabled} onClick={onCheck} className="min-h-12 shrink-0 rounded-xl bg-sun px-6 font-bold shadow-[0_4px_0_var(--color-sun-deep)] active:translate-y-1 active:shadow-none disabled:bg-line disabled:text-soft disabled:shadow-none">
          {action}
        </button>
      )}
    </div>
  );
}

function OrderBench({ onSolved }: BenchProps) {
  const [order, setOrder] = useState<string[]>([]);
  const { check, tries, report, clear } = useCheck();
  const cardOf = (id: string) => ORDER_CARDS.find((c) => c.id === id)!;

  function place(id: string) {
    const next = order.includes(id) ? order.filter((o) => o !== id) : [...order, id];
    setOrder(next);
    if (next.length < ORDER_CARDS.length) return clear();
    const result = checkOrder(next);
    if (result.ok) onSolved();
    else report(result);
  }

  return (
    <>
      <ol className="flex items-center gap-2 font-bold">
        <li className="rounded-xl bg-ink px-4 py-3 text-white">질문</li>
        {ORDER_CARDS.map((_, i) => (
          <li key={i} className="flex flex-1 items-center gap-2">
            <span aria-hidden="true">→</span>
            <span className={`flex h-14 flex-1 items-center justify-center rounded-xl border-3 ${order[i] ? "border-ink bg-sun" : "border-dashed border-soft bg-paper text-soft"}`}>
              {order[i] ? cardOf(order[i]).label : `${i + 1}번`}
            </span>
          </li>
        ))}
        <li className="flex items-center gap-2"><span aria-hidden="true">→</span><span className="rounded-xl bg-ink px-4 py-3 text-white">답변</span></li>
      </ol>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {ORDER_CARDS.map((c) => (
          <button key={c.id} type="button" aria-pressed={order.includes(c.id)} onClick={() => place(c.id)} className={`${CARD} group p-3`}>
            <Picked />
            <strong className="block text-lg">{c.label}</strong>
            <span className="text-sm text-soft">{c.detail}</span>
          </button>
        ))}
      </div>
      <Footer hint={check?.message} tries={tries} />
    </>
  );
}

function FoodBench({ onSolved }: BenchProps) {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const { check, tries, report, clear } = useCheck();
  return (
    <>
      <div className="grid grid-cols-3 gap-2 xl:grid-cols-6">
        {FOOD_DOCS.map((d) => (
          <button key={d.id} type="button" aria-pressed={picked.has(d.id)} onClick={() => { clear(); setPicked((p) => toggled(p, d.id)); }} className={`${CARD} group flex flex-col items-center px-1 py-2`}>
            <Picked />
            <DocArt kind={d.kind} course={d.course} className="h-20" />
            <span className="mt-1 text-sm leading-tight font-bold">{d.label}</span>
            <span className="text-xs text-soft">{d.tag}{!d.good && "(가상)"}</span>
          </button>
        ))}
      </div>
      <Footer hint={check?.message} tries={tries} action="이것만 남기기" disabled={picked.size === 0} onCheck={() => {
        const result = checkFood(FOOD_DOCS, picked);
        if (result.ok) onSolved(); else report(result);
      }} />
    </>
  );
}

function CutBench({ onSolved }: BenchProps) {
  const [cuts, setCuts] = useState<ReadonlySet<number>>(new Set());
  const { check, tries, report, clear } = useCheck();
  return (
    <>
      <ol className="flex h-32 items-stretch">
        {STRIP.map((row, i) => (
          <li key={row.text} className="flex flex-1 items-stretch">
            <span
              className={`flex flex-1 flex-col items-center justify-center gap-1 border-y-3 border-ink px-1 text-center text-sm leading-tight ${row.title ? "font-extrabold" : ""}`}
              style={{
                background: row.title ? COURSE_COLORS[row.course] : "#fff",
                borderLeftWidth: i === 0 || cuts.has(i - 1) ? 3 : 0,
                borderRightWidth: i === STRIP.length - 1 || cuts.has(i) ? 3 : 0,
              }}
            >
              {row.title && <CourseArt id={row.course} className="w-10" />}
              {row.text.replace(" PBL", "")}
            </span>
            {i < STRIP.length - 1 && (
              <button
                type="button"
                aria-pressed={cuts.has(i)}
                aria-label={`‘${row.text}’ 뒤 자르기`}
                onClick={() => { clear(); setCuts((p) => toggled(p, i)); }}
                className={`flex flex-col items-center py-1 text-xl hover:bg-[#fff4cc] ${cuts.has(i) ? "w-10" : "w-7 border-y-3 border-ink bg-white"}`}
              >
                <span aria-hidden="true" className="rotate-90 leading-none">✂</span>
                <span aria-hidden="true" className={`mt-1 flex-1 border-l-2 border-dashed ${cuts.has(i) ? "border-bad" : "border-soft/50"}`} />
              </button>
            )}
          </li>
        ))}
      </ol>
      <Footer hint={check?.message} tries={tries} action="다 잘랐어요" disabled={cuts.size === 0} onCheck={() => {
        const result = checkCuts(STRIP, cuts);
        if (result.ok) onSolved(); else report(result);
      }} />
    </>
  );
}

function JigsawBench({ onSolved }: BenchProps) {
  const [slots, setSlots] = useState<{ left: number | null; right: number | null }>({ left: null, right: null });
  const { check, tries, report, clear } = useCheck();
  const round = REPAIR_JIGSAW;

  function place(side: "left" | "right", i: number) {
    const next = { ...slots, [side]: slots[side] === i ? null : i };
    setSlots(next);
    if (next.left === null || next.right === null) return clear();
    const result = checkJigsaw(round, next.left, next.right);
    if (result.ok) onSolved(); else report(result);
  }

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] items-center gap-6">
        <div className="rounded-2xl bg-ink p-4">
          <p className="mb-3 font-bold text-white">{round.question}</p>
          <div className="mx-auto grid max-w-72 grid-cols-2">
            {(["left", "right"] as const).map((side) => (
              <div key={side} className={side === "left" ? "z-10" : ""}>
                <PieceShape side={side} piece={slots[side] === null ? null : round[side][slots[side]]} color="#ffcf33" />
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 pr-1">
          {[0, 1].flatMap((i) =>
            (["left", "right"] as const).map((side) => (
              <button
                key={`${side}${i}`}
                type="button"
                aria-pressed={slots[side] === i}
                aria-label={`${side === "left" ? "왼쪽" : "오른쪽"} 조각: ${round[side][i].text}, ${round[side][i].from}`}
                onClick={() => place(side, i)}
                className="max-w-36 rounded-2xl transition hover:-translate-y-0.5 aria-pressed:opacity-35"
              >
                <PieceShape side={side} piece={round[side][i]} color="#fff" />
              </button>
            )),
          )}
        </div>
      </div>
      <Footer hint={check?.message} tries={tries} />
    </>
  );
}

function RulesBench({ onSolved }: BenchProps) {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const { check, tries, report, clear } = useCheck();
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {RULE_CARDS.map((r) => (
          <button key={r.id} type="button" aria-pressed={picked.has(r.id)} onClick={() => { clear(); setPicked((p) => toggled(p, r.id)); }} className={`${CARD} group min-h-16 px-4 pr-10 text-left font-bold`}>
            <Picked />
            {r.text}
          </button>
        ))}
      </div>
      <Footer hint={check?.message} tries={tries} action="프롬프트에 넣기" disabled={picked.size === 0} onCheck={() => {
        const result = checkRules(picked);
        if (result.ok) onSolved(); else report(result);
      }} />
    </>
  );
}

export const BENCHES: Record<PuzzleKind, React.ComponentType<BenchProps>> = {
  order: OrderBench,
  food: FoodBench,
  cut: CutBench,
  jigsaw: JigsawBench,
  rules: RulesBench,
};
