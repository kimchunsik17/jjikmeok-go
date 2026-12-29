"use client";

import Link from "next/link";
import { useMemo, useReducer } from "react";
import { INTRO, PASS_SCORE, STAGES, type SlotId } from "@/data/sprint";
import { INITIAL_SPRINT, passed, reviewLines, sprintReducer, sprintScore, wrongSlots } from "@/lib/sprint";
import { Feedback } from "../Feedback";
import { Dialogue } from "../story/Dialogue";
import { BUTTON, EndScreen, Heading, StoryFrame, TitleScreen, WINDOW } from "../story/parts";
import { DemoGame } from "./DemoGame";
import { Office } from "./Office";
import { PromptDesk } from "./PromptDesk";

function demoComment(bugs: SlotId[]) {
  if (bugs.length === 0) return "게임이 아주 잘 돌아가요!";
  // 아이디어 단계의 실수는 화면에 버그로 보이지 않는다
  if (bugs.every((b) => b === "target" || b === "format")) return "잘 돌아가긴 하는데, 누구를 위한 게임인지 아리송해요.";
  return "부장님이 게임을 해 보고 있어요. 어라, 조금 이상한데요?";
}

export function SprintGame() {
  const [state, dispatch] = useReducer(sprintReducer, INITIAL_SPRINT);
  const { phase, stage, picks, attempt } = state;
  const next = () => dispatch({ type: "next" });
  const bugs = useMemo(() => wrongSlots(picks), [picks]);
  const review = useMemo(() => reviewLines(picks), [picks]);
  const score = sprintScore(picks);
  const pass = passed(picks);
  const demoDay = phase === "demo" || phase === "review" || phase === "end";

  return (
    <StoryFrame
      title="신입 개발자 산지니"
      note="회사와 이야기는 가상이에요. 10일 일정은 2026 여름 AI 스프린트 PBL 공고를 따랐고, 실제 AI 대신 정해진 규칙으로 채점해요."
      below={phase === "end" && pass && <Feedback />}
    >
      <Office stage={demoDay ? STAGES.length : stage} />

      {phase === "work" && (
        <p className="absolute top-3 left-3 border-4 border-ink bg-white px-3 py-0.5 font-extrabold tabular-nums">
          {STAGES[stage].days}{attempt > 1 && <span className="ml-3 text-bad">{attempt}회차</span>}
        </p>
      )}
      {phase === "title" && <TitleScreen title="신입 개발자 산지니" text="AI에게 일을 잘 시켜서 10일 안에 게임을 완성해요!" action="출근하기" onStart={next} />}
      {phase === "intro" && <Dialogue key="intro" lines={INTRO} onDone={next} />}
      {phase === "brief" && <Dialogue key={`brief${stage}`} lines={STAGES[stage].brief} onDone={next} />}
      {phase === "work" && <PromptDesk key={`${attempt}-${stage}`} state={state} dispatch={dispatch} />}
      {phase === "review" && <Dialogue key={`review${attempt}`} lines={review} onDone={next} />}

      {phase === "demo" && (
        <section aria-label="데모 발표" className="absolute inset-0 grid place-items-center content-center gap-4 p-4">
          <div className="w-[62%] border-4 border-ink bg-ink shadow-[0_0_0_4px_#fff] max-md:w-full"><DemoGame bugs={bugs} /></div>
          <div className={`flex items-center gap-6 px-6 py-3 max-md:flex-col ${WINDOW}`}>
            <div>
              <Heading className="text-xl">10일차, 데모 발표!</Heading>
              <p>{demoComment(bugs)}</p>
            </div>
            <button type="button" onClick={next} className={`${BUTTON} bg-sun`}>평가 듣기</button>
          </div>
        </section>
      )}

      {phase === "end" && (
        <EndScreen
          title={pass ? "출시 성공!" : "아직 출시할 수 없어요"}
          pass={pass}
          score={score}
          text={pass ? `${attempt}번 도전해서 부장님께 칭찬받았어요.` : `${PASS_SCORE}점까지 ${PASS_SCORE - score}점 남았어요. 틀린 ${bugs.length}문장만 다시 고르면 돼요.`}
        >
          {pass ? (
            <>
              <Link href="/pbl/sprint" className={`${BUTTON} bg-sun`}>AI 스프린트 알아보기</Link>
              {bugs.length > 0 && <button type="button" onClick={() => dispatch({ type: "retry" })} className={`${BUTTON} bg-white`}>만점 도전</button>}
              <button type="button" onClick={() => dispatch({ type: "restart" })} className={`${BUTTON} bg-white`}>처음부터</button>
            </>
          ) : (
            <button type="button" onClick={() => dispatch({ type: "retry" })} className={`${BUTTON} bg-sun`}>다시 만들기</button>
          )}
        </EndScreen>
      )}
    </StoryFrame>
  );
}
