"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { APPLES, BATTERY, type Design, type Layout } from "@/data/robot";
import { makeHouse, type Run } from "@/lib/robot";
import { BUTTON, Heading } from "../story/parts";
import { drawHouse, VIEW_H, VIEW_W } from "./draw";
import { drawEye, EYE_H, EYE_W } from "./eye";
import { FULL, Stage } from "./Stage";

/** 설계한 로봇이 집 안을 달리는 화면. 이미 계산한 움직임을 한 장씩 이어서 보여준다. */
export function Drive({ layout, design, run, live, onDone }: { layout: Layout; design: Design; run: Run; /** 끝난 뒤에는 마지막 장면만 보여준다 */ live: boolean; onDone: () => void }) {
  const house = useMemo(() => makeHouse(layout), [layout]);
  const last = run.frames.length - 1;
  const [index, setIndex] = useState(live ? 0 : last);
  const [speed, setSpeed] = useState(1);
  const clock = useRef({ at: live ? 0 : last, before: 0 });
  const frame = run.frames[index];
  const taken = useMemo(() => new Set(frame.taken), [frame]);
  const view = useMemo(() => new Set(frame.view), [frame]);
  const map = useMemo(() => new Set(design.explore === "map" ? run.frames.slice(0, index + 1).flatMap((f) => f.view) : []), [design.explore, run, index]);
  const trail = useMemo(() => run.frames.slice(0, index + 1).map((f): [number, number] => [f.x, f.y]), [run, index]);

  useEffect(() => {
    if (!live || index < last) return;
    const timer = setTimeout(onDone, 1600);
    return () => clearTimeout(timer);
  }, [live, index, last, onDone]);

  const bot = useRef({ x: 0.5, y: 0.5, angle: 0 });
  const advance = (now: number) => {
    const c = clock.current;
    const passed = c.before ? Math.min(100, now - c.before) : 0;
    c.before = now;
    // 큰 AI를 그대로 쓰면 한 걸음마다 오래 걸린다
    c.at = Math.min(last, c.at + (passed / (design.brain === "raw" ? 620 : 260)) * speed);
    const i = Math.floor(c.at);
    if (i !== index) setIndex(i);
    const [a, b] = [run.frames[i], run.frames[Math.min(last, i + 1)]];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const k = still ? 0 : c.at - i;
    const mix = (p: number, q: number) => p + (q - p) * k;
    // 부딪힐 때는 앞으로 나갔다가 튕겨 돌아온다
    const push = b.bump && i < last ? Math.sin(k * Math.PI) * 0.22 : 0;
    const angle = (mix(a.turn, b.turn) * Math.PI) / 2;
    bot.current = { x: mix(a.x, b.x) + 0.5 + Math.cos(angle) * push, y: mix(a.y, b.y) + 0.5 + Math.sin(angle) * push, angle };
  };

  const charge = Math.max(0, Math.round((frame.battery / BATTERY) * 100));
  return (
    <section aria-label="자율주행" className="absolute inset-0">
      <Stage
        width={VIEW_W}
        height={VIEW_H}
        className={FULL}
        paint={(c, now) => {
          if (live) advance(now);
          else bot.current = { x: frame.x + 0.5, y: frame.y + 0.5, angle: (frame.turn * Math.PI) / 2 + (run.end === "win" ? now / 300 : 0) };
          drawHouse(c, { layout, things: house.things, taken, view: live ? view : undefined, map, trail, time: now, bot: { ...bot.current, look: { design, basket: taken.size } } });
        }}
      />
      {live && (
        <>
          <div className="absolute top-3 left-3 w-60 border-4 border-ink bg-white px-4 py-2 max-md:top-[13.5rem] max-md:w-[calc(50%-1rem)] max-md:px-2">
            <Heading className="text-lg">사과 <span className="tabular-nums">{frame.taken.filter((i) => house.things[i].kind === "apple").length} / {APPLES}</span></Heading>
            <p className="flex items-center gap-2 text-sm font-bold">
              배터리
              <span aria-hidden="true" className="h-4 flex-1 border-2 border-ink"><span className={`block h-full ${charge > 30 ? "bg-mint" : "bg-coral"}`} style={{ width: `${charge}%` }} /></span>
              <span className="tabular-nums">{charge}%</span>
            </p>
          </div>
          <figure className="absolute top-3 right-3 w-[27%] border-4 border-ink bg-ink max-md:top-[13.5rem] max-md:w-[calc(50%-0.5rem)]">
            <figcaption className="px-2 py-0.5 text-sm font-bold text-white"><span aria-hidden="true" className="text-[#ff5a5a]">● </span>로봇의 눈</figcaption>
            <Stage width={EYE_W} height={EYE_H} className="block w-full" paint={(c) => drawEye(c, house, design, bot.current, taken)} />
          </figure>
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 max-md:flex-col">
            <p role="status" className="min-h-13 flex-1 border-4 border-ink bg-white px-5 py-2.5 text-lg font-extrabold max-md:w-full max-md:flex-none">{frame.say}</p>
            <div className="flex gap-2">
              <button type="button" aria-pressed={speed > 1} onClick={() => setSpeed(speed > 1 ? 1 : 3)} className={`${BUTTON} ${speed > 1 ? "bg-sun" : "bg-white"}`}>3배 빠르게</button>
              <button type="button" onClick={onDone} className={`${BUTTON} bg-white`}>결과 보기</button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
