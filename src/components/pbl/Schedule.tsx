"use client";

import { useMemo, useState } from "react";
import "@/styles/schedule.css";
import type { Course } from "@/data/courses";
import { PLANS, TERMS } from "@/data/schedule";
import { monthName, monthOf, spanText, todayIso } from "@/lib/schedule";
import { COURSE_ART } from "../site/art";

/** 과정과 학사일정을 겹쳐 보는 달력. 처음에는 닫혀 있고 요약만 보인다. */
export function Schedule({ course, className }: { course: Course; className: string }) {
  const plan = PLANS[course.id];
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(plan.open);
  // 펼칠 때마다 막대가 다시 자라난다. 0이면 아직 한 번도 펼치지 않은 것
  const [times, setTimes] = useState(0);
  const [said, setSaid] = useState("");
  const box = `schedule-${course.id}`;

  return (
    <section className={`${className} sch`} style={{ "--c": COURSE_ART[course.id].color } as React.CSSProperties}>
      <h2 className="rv">학사일정과 같이 봐요</h2>
      <ul className="tip rv">{plan.tips.map((t) => <li key={t}>{t}</li>)}</ul>
      <div className="rv">
        <button type="button" className="b opn" aria-expanded={open} aria-controls={box} onClick={() => { if (!open) setTimes(times + 1); setOpen(!open); }}>
          {open ? "달력 접기" : "달력 펼치기"}
        </button>
      </div>
      <div className={open ? "box open" : "box"} id={box} inert={!open}>
        <div>
          <div className="mt" role="group" aria-label="달 고르기">
            {TERMS[course.season].months.map((m) => (
              <button key={m} type="button" aria-pressed={m === month} onClick={() => { setMonth(m); setSaid(`${monthName(m)} 일정`); }}>{monthName(m)}</button>
            ))}
            <p className="lg"><i className="mk p" />PBL<i className="mk u" />학사일정</p>
          </div>
          <p className="sr" role="status">{said}</p>
          {times > 0 && <Month key={`${month}-${times}`} course={course} month={month} />}
          <p className="nt">
            2026학년도 일정이에요. 다음 모집 날짜는 새 공고에서 확인해 주세요. {plan.byDay && "수업 내용은 공고의 날짜 순서를 평일에 맞춰 넣었어요. "}공휴일에 수업이 있는지는 공고에 없어요.
          </p>
          <dl className="kf">
            <div><dt>수업 시간</dt><dd>{plan.time}</dd></div>
            <div><dt>장소</dt><dd>{plan.place}</dd></div>
            <div><dt>뽑는 인원</dt><dd>{plan.seat}</dd></div>
            <div><dt>낼 서류</dt><dd>{plan.docs}</dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}

function Month({ course, month }: { course: Course; month: string }) {
  const { weeks, events } = useMemo(() => monthOf(course, month), [course, month]);
  const [hot, setHot] = useState<number | null>(null);
  const today = todayIso();
  const hi = (id: number) => (hot === id ? " hi" : "");
  let order = 0;

  return (
    <div
      className={hot === null ? "mb" : "mb dim"}
      onPointerOver={(e) => { const id = (e.target as Element).closest<HTMLElement>("[data-e]")?.dataset.e; setHot(id === undefined ? null : Number(id)); }}
      onPointerLeave={() => setHot(null)}
    >
      <div className="cal" aria-hidden="true">
        <div className="wd">{[..."일월화수목금토"].map((d) => <span key={d}>{d}</span>)}</div>
        {weeks.map((w) => (
          <div className="wk" key={w.days[0].iso}>
            <div className="bg">{w.days.map((d) => <i key={d.iso} />)}</div>
            {w.days.map((d, i) => (
              <span key={d.iso} className={`dt${d.inMonth ? "" : " out"}${d.red ? " red" : ""}${d.iso === today ? " now" : ""}`} style={{ gridColumn: i + 1 }}>
                <b>{d.day}</b>{d.holiday && <i>{d.holiday}</i>}{d.iso === today && <i>오늘</i>}
              </span>
            ))}
            {w.bars.map((b) => (
              <span
                key={b.event.id} data-e={b.event.id}
                className={`ev ${b.event.pbl ? "p" : "u"}${b.fromBefore ? " l" : ""}${b.toAfter ? " r" : ""}${hi(b.event.id)}`}
                style={{ gridColumn: `${b.col} / ${b.end}`, gridRow: b.row, "--k": order++ } as React.CSSProperties}
              >
                {b.event.name}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="ag2">
        {[true, false].map((pbl) => {
          const list = events.filter((e) => e.pbl === pbl);
          return (
            <div key={String(pbl)}>
              <h3><i className={pbl ? "mk p" : "mk u"} />{pbl ? "PBL" : "학사일정"}</h3>
              <ul>
                {list.map((e) => <li key={e.id} data-e={e.id} className={hi(e.id)}><b>{e.name}</b><span>{spanText(e)}</span></li>)}
                {!list.length && <li className="no">이 달에는 없어요</li>}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
