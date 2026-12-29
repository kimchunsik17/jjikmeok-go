"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { APPLES, DEFAULT_LAYOUT, END_TEXT, INTRO, type Design, type DesignId } from "@/data/robot";
import { causes, makeHouse, simulate } from "@/lib/robot";
import { Feedback } from "../Feedback";
import { Dialogue } from "../story/Dialogue";
import { BUTTON, EndScreen, StoryFrame, TitleScreen } from "../story/parts";
import { DesignDesk } from "./DesignDesk";
import { drawHouse, VIEW_H, VIEW_W } from "./draw";
import { Drive } from "./Drive";
import { HouseSetup } from "./HouseSetup";
import { FULL, Stage } from "./Stage";

type Phase = "title" | "intro" | "house" | "design" | "drive" | "end";
const NOBODY: ReadonlySet<number> = new Set();

export function RobotGame() {
  const [phase, setPhase] = useState<Phase>("title");
  const [attempt, setAttempt] = useState(1);
  const [layout, setLayout] = useState(DEFAULT_LAYOUT);
  const [design, setDesign] = useState<Partial<Design>>({});
  const [past, setPast] = useState<Partial<Record<DesignId, string>>>({});
  const driving = phase === "drive" || phase === "end";
  const run = useMemo(() => (driving ? simulate(makeHouse(layout), design as Design) : null), [driving, layout, design]);
  const things = useMemo(() => makeHouse(layout).things, [layout]);
  const finish = useCallback(() => setPhase("end"), []);
  const win = run?.end === "win";
  const reasons = run && !win ? causes(run, design as Design, things) : [];

  /** 알맞은 부품은 남기고, 문제가 된 부품만 다시 고른다 */
  const retry = () => {
    setPast(Object.fromEntries(reasons.map((r) => [r.id, r.why])));
    setDesign(Object.fromEntries(Object.entries(design).filter(([id]) => !reasons.some((r) => r.id === id))));
    setAttempt(attempt + 1);
    setPhase("design");
  };
  const restart = () => {
    setPast({});
    setDesign({});
    setAttempt(1);
    setPhase("house");
  };

  return (
    <StoryFrame
      title="사과 찾는 로봇"
      note="NVIDIA JetBot과 Isaac ROS의 공개 예제를 단순하게 바꾼 모의실험이에요. 진짜 로봇이나 AI를 돌리지는 않아요."
      below={phase === "end" && win && <Feedback />}
    >
      {driving && run ? (
        <Drive key={phase} layout={layout} design={design as Design} run={run} live={phase === "drive"} onDone={finish} />
      ) : phase !== "house" && (
        <Stage
          width={VIEW_W}
          height={VIEW_H}
          className={FULL}
          paint={(c, now) => drawHouse(c, { layout, things, taken: NOBODY, time: now, bot: { x: 0.5, y: 0.5, angle: 0, look: { design, basket: 0 } } })}
        />
      )}
      {attempt > 1 && phase === "design" && <p className="absolute top-1 left-3 border-4 border-ink bg-white px-3 font-extrabold text-bad">{attempt}회차</p>}

      {phase === "title" && <TitleScreen title="사과 찾는 로봇" text="자율주행 로봇을 설계해서 집 안의 사과를 모두 찾아요!" action="출근하기" onStart={() => setPhase("intro")} />}
      {phase === "intro" && <Dialogue lines={INTRO} onDone={() => setPhase("house")} />}
      {phase === "house" && <HouseSetup layout={layout} onChange={setLayout} onDone={() => setPhase("design")} />}
      {phase === "design" && <DesignDesk key={attempt} design={design} past={past} onChange={setDesign} onDone={() => setPhase("drive")} />}
      {phase === "end" && run && (
        <EndScreen title={win ? "승리!" : "아직 사과가 남았어요"} pass={win} score={`사과 ${run.found} / ${APPLES}`} text={END_TEXT[run.end]}>
          {reasons.length > 0 && (
            <ul className="w-full space-y-2 text-left">
              {reasons.map((r) => <li key={r.id} className="border-2 border-bad bg-[#fff0f1] px-4 py-2"><strong className="text-bad">{r.title}:</strong> {r.why}</li>)}
            </ul>
          )}
          {win ? (
            <>
              <Link href="/pbl/ondevice" className={`${BUTTON} bg-sun`}>온디바이스 AI 알아보기</Link>
              <button type="button" onClick={restart} className={`${BUTTON} bg-white`}>새 집에서 하기</button>
            </>
          ) : (
            <button type="button" onClick={retry} className={`${BUTTON} bg-sun`}>고쳐서 다시 출발</button>
          )}
        </EndScreen>
      )}
    </StoryFrame>
  );
}
