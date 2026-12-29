"use client";

import Link from "next/link";
import { useState } from "react";
import { COURSES, type Course } from "@/data/courses";
import { COURSE_ART } from "../site/art";
import { CourseSvg } from "../site/Svg";

const forAll = (c: Course) => c.facts[0].value.startsWith("전 학과");
const FILTERS: { name: string; test: (c: Course) => boolean }[] = [
  { name: "전체", test: () => true },
  { name: "여름방학", test: (c) => c.season === "여름" },
  { name: "겨울방학", test: (c) => c.season === "겨울" },
  { name: "모든 학과", test: forAll },
];

export function CourseCards() {
  const [filter, setFilter] = useState(0);
  const list = COURSES.filter(FILTERS[filter].test);
  const big = (i: number) => (list.length === 5 ? i > 2 : list.length === 2);
  return (
    <>
      <div className="hd">
        <h1>어떤 PBL이 있을까?</h1>
        <div className="fs" role="group" aria-label="골라 보기">
          {FILTERS.map((f, i) => <button key={f.name} type="button" aria-pressed={i === filter} onClick={() => setFilter(i)}>{f.name}</button>)}
        </div>
      </div>
      <p className="sr" role="status">{filter ? `${FILTERS[filter].name} 과정 ${list.length}개` : ""}</p>
      <div className="cards" key={filter}>
        {list.map((c, i) => (
          <Link key={c.id} href={`/pbl/${c.id}`} className={big(i) ? "big" : undefined} style={{ "--c": COURSE_ART[c.id].color, "--n": i } as React.CSSProperties}>
            <b>{c.name}</b>
            <span>{COURSE_ART[c.id].line}</span>
            <CourseSvg id={c.id} />
            <em>{c.season}방학 · {forAll(c) ? "전 학과" : "관련 전공"}</em>
          </Link>
        ))}
      </div>
    </>
  );
}
