"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import "@/styles/home.css";
import { COURSES, courseOf } from "@/data/courses";
import { GAMES, HOME_WORKS } from "@/data/extras";
import { seasonOf } from "@/lib/schedule";
import type { PblId } from "@/lib/types";
import { DOTS, drawLines, startStage } from "./home/stage";
import { COURSE_ART } from "./site/art";
import { isCalm } from "./site/Reveal";
import { CourseSvg, WorkArt } from "./site/Svg";
import { SiteFooter, SiteHeader } from "./SiteHeader";

/** 잘 맞는 과정만 보여준다. strong은 추천 자료(WISHES)에서 가장 높은 점수를 받은 과정이다. */
const QUESTIONS: { text: string; picks: { id: PblId; strong: boolean }[] }[] = [
  { text: "시험 범위만 쏙 알려주는 AI", picks: [{ id: "nvidia", strong: true }, { id: "genai", strong: true }] },
  { text: "조별과제 시간 맞춰주는 앱", picks: [{ id: "sprint", strong: true }, { id: "genai", strong: false }] },
  { text: "알아서 분리수거하는 로봇", picks: [{ id: "ondevice", strong: true }] },
];
const IDS = COURSES.map((c) => c.id);
const never = () => () => {};
const vars = (v: Record<string, string>) => v as React.CSSProperties;

export function Home() {
  const root = useRef<HTMLDivElement>(null);
  // 미리 만들어 둔 화면과 어긋나지 않게 계절은 브라우저에서 정한다
  const season = useSyncExternalStore(never, () => seasonOf(new Date().getMonth() + 1), () => "겨울");
  const [pick, setPick] = useState({ cur: 0, turn: 0 });
  const [game, setGame] = useState(0);
  const [asked, setAsked] = useState(false);
  const auto = useRef(true), shown = useRef(false), over = useRef(false), cur = useRef(0);
  const lines = (animate: boolean) => root.current && drawLines(root.current, cur.current, QUESTIONS[cur.current].picks.map((p) => p.strong), animate);

  useLayoutEffect(() => {
    cur.current = pick.cur;
    lines(!isCalm());
  }, [pick]);

  useEffect(() => {
    if (isCalm()) auto.current = false;
    const stop = startStage(root.current!, IDS, {
      showPick: (v) => { shown.current = v; if (v) setPick((p) => ({ ...p, turn: p.turn + 1 })); },
      redraw: () => lines(false),
    });
    const timer = setInterval(() => {
      if (auto.current && shown.current && !over.current && !document.hidden) setPick((p) => ({ cur: (p.cur + 1) % QUESTIONS.length, turn: p.turn + 1 }));
    }, 4000);
    return () => { clearInterval(timer); stop(); };
  }, []);

  return (
    <div className="site home" ref={root}>
      <SiteHeader staged />
      <main>
        <div className="intro">
          {[0, 130].map((v) => <span key={v} className="stop" style={{ top: `${v}dvh` }} />)}
          <div className="pin">
            <div className="hero">
              <h1><span>{season} 방학 PBL</span><br /><span style={{ animationDelay: "130ms" }}>찍먹해보기</span></h1>
              <div className="do">
                <Link className="b y" href="/match">내 과목으로 추천받기</Link>
                <Link className="b" href="/play">게임 체험하기</Link>
              </div>
            </div>
            <div className="pool" onFocus={() => { auto.current = false; }}>
              <div className="w">
                <h2 id="q">이런 거 하나 있으면 좋겠다</h2>
                <div className="pick" onPointerEnter={() => { over.current = true; }} onPointerLeave={() => { over.current = false; }}>
                  <svg aria-hidden="true" />
                  <div className="q" role="group" aria-labelledby="q">
                    {QUESTIONS.map((q, i) => (
                      <button key={q.text} type="button" aria-pressed={i === pick.cur} onClick={() => { auto.current = false; setAsked(true); setPick((p) => ({ cur: i, turn: p.turn + 1 })); }}>{q.text}</button>
                    ))}
                  </div>
                  <div className="c" aria-label="맞는 PBL" role="group" aria-live={asked ? "polite" : undefined}>
                    {QUESTIONS[pick.cur].picks.map(({ id }) => (
                      <Link key={`${id}-${pick.turn}`} href={`/pbl/${id}`}>
                        <span>{COURSE_ART[id].name} PBL<small>{courseOf(id)!.facts[0].value.startsWith("전 학과") ? "전 학과" : "관련 전공"}</small></span>
                        <i aria-hidden="true">→</i>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <section className="page">
          <div className="w hd rv"><h2>게임으로 먼저 찍먹</h2></div>
          <div className="w rv">
            <div className="games">
              {GAMES.map((g, i) => (
                <Link key={g.href} href={g.href} className={i === game ? "on" : ""} style={vars({ "--k": g.color })} onPointerEnter={() => setGame(i)} onFocus={() => setGame(i)}>
                  <b>{g.name}</b>
                  {g.image ? <img src={g.image} alt="" /> : <CourseSvg id={g.art} />}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="tour">
          {IDS.map((id, i) => <span key={id} className="stop" style={{ top: `${i * 100}dvh` }} />)}
          <div className="pin">
            <div className="w tg">
              <div>
                <h2>여름·겨울 방학 알차게 보내기</h2>
                <div className="steps">{IDS.map((id) => <Link key={id} href={`/pbl/${id}`}>{COURSE_ART[id].name}<small>{COURSE_ART[id].line}</small></Link>)}</div>
              </div>
              <div className="see" aria-hidden="true">{IDS.map((id) => <CourseSvg key={id} id={id} />)}</div>
            </div>
          </div>
        </section>

        <section className="page">
          <div className="w hd rv"><h2>지난 수강생의 작품</h2></div>
          <div className="row rv">
            <div className="track">
              {[false, true].map((copy) => (
                <ul key={String(copy)} aria-hidden={copy || undefined}>
                  {HOME_WORKS.map((w) => <li key={w.name} style={vars({ "--k": w.color })}><WorkArt id={w.art} /><b>{w.name}</b></li>)}
                </ul>
              ))}
            </div>
          </div>
        </section>

        <section className="page end">
          <div className="rv"><h2>나에게 맞는 PBL은?</h2><Link className="b y" href="/match">지금 바로 추천 받기</Link></div>
        </section>
      </main>
      <SiteFooter>과정은 2026학년도 공고 기준이며 모집이 끝났어요. 수강생 작품은 모두 지어낸 예시예요.</SiteFooter>
      <div className="dots" role="group" aria-label="섹션 이동">{DOTS.map(([name]) => <button key={name} type="button" aria-label={name} />)}</div>
    </div>
  );
}
