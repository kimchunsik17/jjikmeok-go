import Link from "next/link";
import { FIELDS } from "@/data/match";
import { topicsOf, type Match, type Profile } from "@/lib/match";
import { Schedule } from "../pbl/Schedule";
import { COURSE_ART } from "../site/art";
import { Reveal } from "../site/Reveal";
import { CourseSvg } from "../site/Svg";

const GRADE = { good: "◎ 잘 맞아요", try: "○ 해볼 만해요", prepare: "△ 준비하고 도전해요" };

export function Result({ me, list, onBack, onNew }: { me: Profile; list: Match[]; onBack: () => void; onNew: () => void }) {
  const [top, ...rest] = list;
  const field = FIELDS.find((f) => f.id === me.field)!;
  const id = top.course.id;
  const idea = topicsOf(me.field, me.wishes)[0]?.label ?? (id === "nvidia" || id === "sprint" ? field.ideas[id] : null);
  return (
    <>
      <section className="res" style={{ "--c": COURSE_ART[id].color } as React.CSSProperties}>
        <div className="w">
          <div>
            <p className="k">{top.status === "open" ? "이 PBL을 추천해요" : "미리 준비하면 좋은 PBL이에요"}</p>
            <h1 tabIndex={-1}>{top.course.name}</h1>
            <p className="l">{top.course.summary}</p>
            <p className="k gr">{GRADE[top.grade]} · {top.course.season}방학 · {top.course.level}</p>
            {top.blocked && <p className="bk">{top.blocked}</p>}
            <div className="do">
              <Link className="b k" href={`/pbl/${id}`}>자세히 보기</Link>
              {top.course.game && <Link className="b" href={top.course.game.href}>체험해보기</Link>}
            </div>
          </div>
          <CourseSvg id={id} />
        </div>
      </section>
      <div className="w why">
        <section className="rv">
          <h2>추천한 이유 <small>(AI 생성 예시)</small></h2>
          <ul>{(top.reasons.length ? top.reasons : ["지금 지원할 수 있는 과정 중 고르신 내용과 가장 가까워요."]).map((r) => <li key={r}><b aria-hidden="true">✓</b>{r}</li>)}</ul>
        </section>
        <section className="rv" style={{ "--n": 1 } as React.CSSProperties}>
          <h2>미리 챙길 것</h2>
          <ul>{(top.prepare.length ? top.prepare : ["지금 바로 시작해도 괜찮아요."]).map((p) => <li key={p}><b aria-hidden="true">→</b>{p}</li>)}</ul>
        </section>
      </div>
      <Schedule course={top.course} className="w" />
      <div className="w">
        <section className="me rv">
          <h2>팀에서는 {field.role}</h2>
          {idea && <p>이런 걸 만들 수 있어요: <b>{idea}</b></p>}
        </section>
      </div>
      <section className="w ot">
        <h2 className="rv">다른 PBL은요?</h2>
        <ul>
          {rest.map((m, i) => (
            <li key={m.course.id} className="rv" style={{ "--n": i } as React.CSSProperties}>
              <Link href={`/pbl/${m.course.id}`}>{m.course.name}<span className={m.blocked && "x"}>{m.blocked ?? GRADE[m.grade]}</span></Link>
            </li>
          ))}
        </ul>
        <details>
          <summary>어떻게 골랐나요?</summary>
          <p>먼저 학과와 학년으로 지원할 수 있는 과정을 찾고, 만들고 싶은 것, 들은 과목, 경험, 얻고 싶은 것을 함께 보고 순서를 정해요. 목록에 없는 과목은 이름이 가장 비슷한 과목으로 바꿔서 봐요. 비교에는 코사인 유사도(두 이름이 얼마나 닮았는지 재는 계산)를 써요. 지금은 시안이라 정해 둔 규칙으로 고르고 이유도 미리 써 둔 문장이에요.</p>
        </details>
        <div className="ag">
          <button type="button" className="b" onClick={onBack}>답 고치기</button>
          <button type="button" className="b" onClick={onNew}>처음부터</button>
        </div>
      </section>
      <Reveal />
    </>
  );
}
