"use client";

import Link from "next/link";
import { useEffect, useReducer, useRef } from "react";
import { REPAIR_STEPS, SNAPSHOTS } from "@/data/repair";
import { INITIAL_REPAIR, judgeTotal, repairReducer } from "@/lib/repair";
import { Sangenie } from "../art/Sangenie";
import { Feedback } from "../Feedback";
import { BENCHES } from "./benches";
import { Chat } from "./Chat";
import { Diagram, MiniDiagram } from "./Diagram";
import { ResultPanel } from "./ResultPanel";

const ACTION =
  "min-h-12 rounded-xl bg-sun px-6 py-3 text-center font-bold shadow-[0_4px_0_var(--color-sun-deep)] active:translate-y-1 active:shadow-none";
const PLAIN = "grid min-h-12 place-items-center rounded-xl border-2 border-ink bg-white px-4 text-center font-bold";

/** 화면이 바뀔 때 초점을 받는 제목 */
function ViewTitle({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
  }, []);
  return <h2 ref={ref} tabIndex={-1} className="text-2xl font-extrabold">{children}</h2>;
}

/** 큰 구조도와 그 구조로 얻은 답변. 시작할 때와 하나씩 고친 뒤에 보여준다. */
function StructureView({ fixed, onNext }: { fixed: number; onNext: () => void }) {
  const repaired = fixed > 0 ? REPAIR_STEPS[fixed - 1] : null;
  return (
    <div>
      <div className="flex min-h-16 items-center justify-between gap-6">
        <div>
          <ViewTitle>{repaired ? `${repaired.title}, 고쳤어요!` : "챗봇이 고장 났어요!"}</ViewTitle>
          <p className="mt-1">
            {repaired ? (
              <><s className="text-soft"><span className="sr-only">고치기 전: </span>{repaired.diff.before}</s> <span aria-hidden="true">→</span> <strong className="text-good"><span className="sr-only">고친 후: </span>{repaired.diff.after}</strong></>
            ) : (
              <><strong>RAG</strong>는 AI가 답하기 전에 자료를 찾아 읽게 하는 구조예요. 지금은 연결이 끊겼어요.</>
            )}
          </p>
        </div>
        <button type="button" onClick={onNext} className={`${ACTION} shrink-0 text-lg`}>
          {!repaired ? "산지니에게 부탁하기" : fixed === REPAIR_STEPS.length ? "수리 마치기" : "산지니와 계속하기"}
        </button>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section aria-label="RAG 구조도" className="flex items-center overflow-x-auto rounded-3xl bg-white p-4">
          <Diagram fixed={fixed} active={false} />
        </section>
        <ResultPanel fixed={fixed} />
      </div>
    </div>
  );
}

function Finish({ firstTry, onRestart }: { firstTry: number; onRestart: () => void }) {
  const last = SNAPSHOTS.length - 1;
  return (
    <section className="grid gap-8 rounded-3xl bg-white p-8 lg:grid-cols-[1.25fr_1fr]">
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Sangenie pose="cheer" size={176} />
          <div>
            <ViewTitle>챗봇 수리 완료!</ViewTitle>
            <p className="mt-1 text-lg">다섯 번 중 <strong>{firstTry}번</strong>을 한 번에 맞게 시켰어요.</p>
            <p className="mt-1 text-3xl font-extrabold tabular-nums">
              {judgeTotal(SNAPSHOTS[0])}점 <span aria-hidden="true">→</span><span className="sr-only">에서</span> <span className="text-good">{judgeTotal(SNAPSHOTS[last])}점</span>
            </p>
          </div>
        </div>
        <p className="rounded-2xl bg-paper p-4">
          방금 한 일은 NVIDIA 딥러닝 PBL의 <strong>8~10일차 RAG 파이프라인 구축</strong>에 해당해요.
          파이프라인은 여러 작업을 순서대로 이어 놓은 흐름이에요.
        </p>
        <div className="grid grid-cols-3 gap-3">
          <Link href="/pbl/nvidia" className={ACTION}>이 과정 알아보기</Link>
          <Link href="/play" className={PLAIN}>다른 게임 하기</Link>
          <button type="button" onClick={onRestart} className={PLAIN}>다시 고치기</button>
        </div>
      </div>
      <Feedback />
    </section>
  );
}

export function RepairGame() {
  const [state, dispatch] = useReducer(repairReducer, INITIAL_REPAIR);
  const { fixed, phase } = state;
  const step = REPAIR_STEPS[Math.min(fixed, REPAIR_STEPS.length - 1)];
  const Bench = BENCHES[step.id];
  const working = phase === "choose" || phase === "ready" || phase === "puzzle";

  return (
    <div className="mx-auto max-w-[1240px] px-6 pb-8">
      <header className="flex items-center gap-6 py-4">
        <Link href="/play" className="font-bold underline underline-offset-4">체험 목록</Link>
        <h1 className="text-xl font-extrabold">RAG 수리소</h1>
        <p className="ml-auto flex items-center gap-3 font-bold tabular-nums">
          <span aria-hidden="true" className="flex gap-1.5">
            {REPAIR_STEPS.map((s, i) => <span key={s.id} className={`h-2.5 w-9 rounded-full ${i < fixed ? "bg-good" : "bg-line"}`} />)}
          </span>
          {fixed}/{REPAIR_STEPS.length} 고침
        </p>
      </header>

      <main>
        {(phase === "intro" || phase === "result") && (
          <StructureView key={fixed} fixed={fixed} onNext={() => dispatch({ type: "next" })} />
        )}
        {working && (
          <div className="mx-auto max-w-[860px] space-y-3">
            <MiniDiagram fixed={fixed} />
            {phase === "puzzle" ? (
              <section aria-label="퍼즐" className="space-y-4 rounded-3xl border-3 border-ink bg-white p-6">
                <ViewTitle>{step.puzzleTitle}</ViewTitle>
                <Bench onSolved={() => dispatch({ type: "solve" })} />
              </section>
            ) : (
              <Chat key={fixed} state={state} onChoose={(index) => dispatch({ type: "choose", index })} onOpenPuzzle={() => dispatch({ type: "openPuzzle" })} />
            )}
          </div>
        )}
        {phase === "done" && <Finish firstTry={state.firstTry} onRestart={() => dispatch({ type: "restart" })} />}
      </main>

      <footer className="mt-6 text-center text-sm text-soft">
        체험용 시안이에요. 산지니의 대답, 챗봇의 답, 점수는 예시이고 지난 공고, 동아리 글, 식단표는 가상 자료예요.
      </footer>
    </div>
  );
}
