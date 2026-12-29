"use client";

import Link from "next/link";
import { useMemo, useReducer } from "react";
import { BUILD_BRIEF, DEFENSE_BRIEF, INTRO, PASS_SCORE } from "@/data/cloud";
import { cloudPassed, cloudReducer, cloudReview, cloudScore, INITIAL_CLOUD, siteOdds } from "@/lib/cloud";
import { Feedback } from "../Feedback";
import { Dialogue } from "../story/Dialogue";
import { BUTTON, EndScreen, StoryFrame, TitleScreen } from "../story/parts";
import { BuildPanel } from "./BuildPanel";
import { DefensePanel } from "./DefensePanel";
import { KiroDesk } from "./KiroDesk";
import { ServerRoom } from "./ServerRoom";
import { SiteReveal } from "./SiteReveal";

export function CloudGame() {
  const [state, dispatch] = useReducer(cloudReducer, INITIAL_CLOUD);
  const { phase, attempt } = state;
  const next = () => dispatch({ type: "next" });
  const review = useMemo(() => cloudReview(state), [state]);
  const score = cloudScore(state);
  const pass = cloudPassed(state);
  const missed = Object.keys(state.misses).length;

  return (
    <StoryFrame
      title="웹 개발자 산지니"
      note="두 빵집과 공격은 가상이고, 패널은 실제 AWS 화면을 단순하게 바꾼 연습용이에요. 진짜 서버나 AI는 쓰지 않아요."
      below={phase === "end" && pass && <Feedback />}
    >
      <ServerRoom alarm={phase === "defenseBrief" || phase === "defense"} />
      {attempt > 1 && (phase === "kiro" || phase === "site" || phase === "defense") && (
        <p className="absolute top-2 left-3 border-4 border-ink bg-white px-3 font-extrabold text-bad">{attempt}회차</p>
      )}

      {phase === "title" && <TitleScreen title="웹 개발자 산지니" text="빵집 사이트를 만들고, 소다식빵 비법을 지켜요!" action="출근하기" onStart={next} />}
      {phase === "intro" && <Dialogue key="intro" lines={INTRO} onDone={next} />}
      {phase === "kiro" && <KiroDesk key={attempt} state={state} dispatch={dispatch} />}
      {phase === "site" && <SiteReveal state={state} onNext={next} />}
      {phase === "buildBrief" && <Dialogue key="build" lines={siteOdds(state).length ? BUILD_BRIEF.odd : BUILD_BRIEF.good} onDone={next} />}
      {phase === "build" && <BuildPanel onDone={next} />}
      {phase === "defenseBrief" && <Dialogue key="defense" lines={DEFENSE_BRIEF} onDone={next} />}
      {phase === "defense" && <DefensePanel state={state} dispatch={dispatch} />}
      {phase === "review" && <Dialogue key={`review${attempt}`} lines={review} onDone={next} />}

      {phase === "end" && (
        <EndScreen
          title={pass ? "소다식빵 비법을 지켰어요!" : "비법이 위험해요"}
          pass={pass}
          score={score}
          text={pass ? `${attempt}번 도전해서 부장님께 칭찬받았어요.` : `${PASS_SCORE}점까지 ${PASS_SCORE - score}점 남았어요. 틀린 ${missed}개만 다시 하면 돼요.`}
        >
          {pass ? (
            <>
              <Link href="/pbl" className={`${BUTTON} bg-sun`}>PBL 알아보기</Link>
              {missed > 0 && <button type="button" onClick={() => dispatch({ type: "retry" })} className={`${BUTTON} bg-white`}>만점 도전</button>}
              <button type="button" onClick={() => dispatch({ type: "restart" })} className={`${BUTTON} bg-white`}>처음부터</button>
            </>
          ) : (
            <button type="button" onClick={() => dispatch({ type: "retry" })} className={`${BUTTON} bg-sun`}>다시 도전</button>
          )}
        </EndScreen>
      )}
    </StoryFrame>
  );
}
