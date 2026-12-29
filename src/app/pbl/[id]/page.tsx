import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "@/styles/extras.css";
import "@/styles/pbl.css";
import { Schedule } from "@/components/pbl/Schedule";
import { Timeline } from "@/components/pbl/Timeline";
import { Videos } from "@/components/pbl/Videos";
import { COURSE_ART } from "@/components/site/art";
import { Reveal } from "@/components/site/Reveal";
import { CourseSvg, WorkArt } from "@/components/site/Svg";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { COURSES, courseOf } from "@/data/courses";
import { EXTRAS } from "@/data/extras";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => COURSES.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `찍먹go: ${courseOf((await params).id)?.name ?? "PBL"}` };
}

const vars = (v: Record<string, string | number>) => v as React.CSSProperties;

export default async function Page({ params }: Props) {
  const course = courseOf((await params).id);
  if (!course) notFound();
  const extra = EXTRAS[course.id];

  return (
    <div className="site pbl" key={course.id}>
      <SiteHeader current="pbl" />
      <main style={vars({ "--c": COURSE_ART[course.id].color })}>
        <section className="hero">
          <div className="w">
            <div>
              <Link className="bk" href="/pbl">← 모든 PBL</Link>
              <h1>{course.name}</h1>
              <p className="l">{course.summary}</p>
              <p className="t"><span>{course.season}방학</span><span>{course.level}</span><span>모집 마감</span></p>
            </div>
            <CourseSvg id={course.id} />
          </div>
        </section>
        <div className="w">
          <dl className="fa">
            {[...course.facts, { label: "수업료", value: "무료" }].map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
          </dl>

          <div className="sec two">
            <section className="rv">
              <h2>이런 걸 해요</h2>
              <ul>{course.goals.map((g) => <li key={g}>{g}</li>)}</ul>
            </section>
            <section className="rv" style={vars({ "--n": 1 })}>
              <h2>이런 사람에게 좋아요</h2>
              <ul>{course.recommend.map((r) => <li key={r}>{r}</li>)}</ul>
              {course.recommendNote && <p className="nt">{course.recommendNote}</p>}
            </section>
          </div>

          <section className="sec row">
            <h2>이렇게 흘러가요</h2>
            <div>
              <Timeline items={course.curriculum} />
              {course.curriculumNote && <p className="nt">{course.curriculumNote}</p>}
            </div>
          </section>

          <Schedule course={course} className="sec" />

          <section className="sec">
            <h2 className="rv">지난 수강생의 작품</h2>
            <ul className="wks">
              {extra.works.map((w, i) => <li key={w.name} className="rv" style={vars({ "--n": i })}><WorkArt id={w.art} /><b>{w.name}</b><span>{w.text}</span></li>)}
            </ul>
          </section>

          <section className="sec row">
            <h2>낯선 말, 미리 찍먹</h2>
            <div className="cc">
              {course.concepts.map((c, i) => <details key={c.name} open={i === 0}><summary>{c.name}</summary><p>{c.meaning}</p></details>)}
            </div>
          </section>

          <section className="sec row pth">
            <h2>어디로 이어질까요?</h2>
            <div>
              <h3>관련 분야</h3>
              <ul className="chips">{extra.fields.map((f) => <li key={f}>{f}</li>)}</ul>
              {extra.own && <><h3>과정을 마치면 받아요</h3><p className="own">{extra.own}</p></>}
              <h3>더 도전할 자격증</h3>
              <ul className="crt">
                {extra.certs.map((c) => (
                  <li key={c.name}>
                    <a href={c.url} target="_blank" rel="noopener"><b>{c.name}</b><small>{c.level}</small><span>{c.text}</span><i aria-hidden="true">↗</i><em className="sr">새 창</em></a>
                  </li>
                ))}
              </ul>
              <p className="nt">자격증은 과정과 별도로 신청하고 시험을 봐요. 내용이 가까운 것을 찍먹go가 골랐어요.</p>
            </div>
          </section>

          <section className="sec"><h2 className="rv">영상으로 미리 찍먹</h2><Videos list={extra.videos} /></section>

          {course.game && (
            <section className="cta rv"><h2>직접 체험해보기</h2><Link className="b k" href={course.game.href}>{extra.bite} 찍먹</Link></section>
          )}
        </div>
      </main>
      <SiteFooter>
        과정은 <a href={course.source}>2026학년도 모집 공고</a> 기준이며 모집이 끝났어요. 낱말 풀이는 찍먹go가 쉽게 풀어 쓴 설명이에요. 수강생 작품은 모두 지어낸 예시예요.
      </SiteFooter>
      <Reveal />
    </div>
  );
}
