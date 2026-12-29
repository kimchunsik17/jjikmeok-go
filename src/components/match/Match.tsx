"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import "@/styles/match.css";
import { DONE, FIELDS, GOALS, LEVELS, SEASONS, TOPICS, WISHES, YEARS, type FieldId } from "@/data/match";
import { fieldOf, match, understand, type Profile } from "@/lib/match";
import { COURSE_ART } from "../site/art";
import { isCalm } from "../site/Reveal";
import { CourseList, LinkDemo, TranscriptInput, type Imported } from "./CourseStep";
import { Choices, NextButton } from "./parts";
import { Result } from "./Result";

const FLOW = ["source", "courses", "field", "year", "level", "done", "wish", "goal"] as const;
type Step = (typeof FLOW)[number] | "link" | "file" | "result";
type Draft = Omit<Profile, "field" | "year" | "level"> & { field: FieldId | null; year: number | null; level: number | null };
const EMPTY: Draft = { courses: [], field: null, year: null, season: "both", level: null, done: [], wishes: [], text: "", goals: [] };

const TITLE: Record<Exclude<Step, "result">, [string, string?]> = {
  source: ["어떤 과목을 들었어요?", "하나하나 적지 않아도 돼요"],
  link: ["학교 계정으로 로그인", "로그인을 흉내 내서 가상으로 연동돼요"],
  file: ["성적표를 넣어 주세요", "파일은 내 컴퓨터 밖으로 나가지 않아요"],
  courses: ["이 과목이 맞나요?"],
  field: ["지금 어느 학과인가요?", "컴퓨터 전공이 아니어도 괜찮아요"],
  year: ["몇 학년이에요?"],
  level: ["코딩 해본 적 있나요?", "처음이라고 답해도 괜찮아요"],
  done: ["해 본 게 있으면 골라 줘요", "없으면 그냥 넘어가요"],
  wish: ["뭘 만들어 보고 싶어요?", "두 개까지 고를 수 있어요"],
  goal: ["무엇을 얻고 싶어요?", "두 개까지 고를 수 있어요"],
};
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const isCommon = (wish: string) => WISHES.some((w) => w.id === wish);

/** ai: AI 키가 있어서 추천 이유를 물어볼 수 있는지 */
export function Match({ ai }: { ai: boolean }) {
  const [step, setStep] = useState<Step>("source");
  const [me, setMe] = useState<Draft>(EMPTY);
  const [note, setNote] = useState("");
  const [more, setMore] = useState(false);
  const set = (p: Partial<Draft>) => setMe((m) => ({ ...m, ...p }));
  const main = useRef<HTMLElement>(null);
  const wipe = useRef<HTMLDivElement>(null);
  const own = useRef<HTMLInputElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo({ top: 0, behavior: "instant" });
    main.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [step]);
  const list = useMemo(() => (step === "result" ? match(me as Profile) : []), [step, me]);

  const imported = (r: Imported) => {
    setMe({ ...EMPTY, courses: r.courses, field: (r.major && fieldOf(r.major)) || null, year: r.year ?? null });
    setNote(r.note + (r.major ? ` 학과는 ${r.major}로 읽었어요.` : ""));
    setStep("courses");
  };
  const at = FLOW.indexOf(step === "link" || step === "file" || step === "result" ? "source" : step);
  const back = () => setStep(step === "result" ? "goal" : step === "link" || step === "file" || (step === "field" && !me.courses.length) ? "source" : FLOW[Math.max(0, at - 1)]);
  const next = () => {
    if (at < FLOW.length - 1) return setStep(FLOW[at + 1]);
    const el = wipe.current;
    if (!el || isCalm()) return setStep("result");
    // 추천한 과정의 색이 아래에서 차올랐다가 걷히며 결과가 나온다
    if (el.getAnimations().length) return;
    el.style.background = COURSE_ART[match(me as Profile)[0].course.id].color;
    const rise = el.animate([{ clipPath: "circle(0% at 50% 110%)" }, { clipPath: "circle(150% at 50% 110%)" }], { duration: 1300, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" });
    rise.onfinish = () => {
      setStep("result");
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800, fill: "forwards" }).onfinish = () => el.getAnimations().forEach((a) => a.cancel());
    };
  };
  const known = understand(me.text);

  return (
    <>
      <main ref={main}>
        {step === "result" ? (
          <Result me={me as Profile} list={list} ai={ai} onBack={back} onNew={() => { setMe(EMPTY); setMore(false); setStep("source"); }} />
        ) : (
          <>
            <div className="w top">
              <button type="button" onClick={back} style={step === "source" ? { visibility: "hidden" } : undefined}>← 이전</button>
              <div className="pg" role="progressbar" aria-label="진행" aria-valuemin={1} aria-valuemax={FLOW.length} aria-valuenow={at + 1}><i style={{ width: `${((at + 1) / FLOW.length) * 100}%` }} /></div>
              <span>{at + 1} / {FLOW.length}</span>
            </div>
            <div className="w q" key={step}>
              <h1 tabIndex={-1}>{TITLE[step][0]}</h1>
              {(step === "courses" ? note : TITLE[step][1]) && <p className="sub">{step === "courses" ? note : TITLE[step][1]}</p>}

              {step === "source" && (
                <>
                  <div className="op big">
                    <button type="button" className="sun" onClick={() => setStep("link")}>학교 계정 연동<small>로그인하면 과목이 들어와요 (가상 연동)</small></button>
                    <button type="button" className="sun" onClick={() => setStep("file")}>성적표 넣기<small>과목 이름만 쏙 뽑아요</small></button>
                  </div>
                  <div className="nx"><button type="button" className="lk" onClick={() => { setMe(EMPTY); setStep("field"); }}>성적표 없이 하기</button></div>
                </>
              )}
              {step === "link" && <LinkDemo onDone={imported} />}
              {step === "file" && <TranscriptInput onDone={imported} />}
              {step === "courses" && (
                <>
                  <CourseList courses={me.courses} onChange={(courses) => set({ courses })} />
                  <NextButton label="다음" onClick={next} />
                </>
              )}
              {step === "field" && (
                <>
                  <Choices label="학과" options={FIELDS.map((f) => ({ value: f.id, label: f.name }))} value={me.field} onPick={(field) => set({ field, wishes: field === me.field ? me.wishes : me.wishes.filter(isCommon) })} />
                  <NextButton label="다음" ready={!!me.field} onClick={next} />
                </>
              )}
              {step === "year" && (
                <>
                  <Choices label="학년" options={YEARS.map((y) => ({ value: y as number, label: `${y}학년` }))} value={me.year} onPick={(year) => set({ year })} />
                  <h2 className="g">언제 참여할 수 있어요?</h2>
                  <Choices look="s" label="참여할 수 있는 때" options={SEASONS} value={me.season} onPick={(season) => set({ season })} />
                  <NextButton label="다음" ready={!!me.year} onClick={next} />
                </>
              )}
              {step === "level" && (
                <>
                  <Choices look="big" label="코딩 경험" options={LEVELS.map((l) => ({ ...l, value: l.value as number }))} value={me.level} onPick={(level) => set({ level })} />
                  <NextButton label="다음" ready={me.level !== null} onClick={next} />
                </>
              )}
              {step === "done" && (
                <>
                  <Choices label="해 본 것" options={DONE.map((d) => ({ value: d.id, label: d.label }))} value={me.done} onPick={(v) => set({ done: toggle(me.done, v) })} />
                  <NextButton label={me.done.length ? "다음" : "없어요"} onClick={next} />
                </>
              )}
              {step === "wish" && (
                <>
                  <Choices label="만들고 싶은 것" max={2} options={TOPICS[me.field!].map((t) => ({ value: t.label, label: t.label }))} value={me.wishes} onPick={(v) => set({ wishes: toggle(me.wishes, v) })} />
                  {more ? (
                    <>
                      <h2 className="g">전공과 상관없이</h2>
                      <Choices look="s" label="전공과 상관없이" max={2} options={WISHES.map((w) => ({ value: w.id as string, label: w.label }))} value={me.wishes} onPick={(v) => set({ wishes: toggle(me.wishes, v) })} />
                      <div className="own">
                        <input ref={own} className="tx" maxLength={80} value={me.text} onChange={(e) => set({ text: e.target.value })} aria-label="직접 적기" placeholder="직접 적기 (예: 병원에서 쓰는 로컬 LLM)" />
                        <p className="msg" role="status">
                          {me.text.trim() && (known.length ? `이렇게 이해했어요: ${known.map((w) => w.label).join(", ")}` : "아직 잘 모르는 말이에요. 위에서 비슷한 것을 골라 주세요.")}
                        </p>
                      </div>
                    </>
                  ) : (
                    <div><button type="button" className="lk mr" onClick={() => { setMore(true); requestAnimationFrame(() => own.current?.focus()); }}>여기에 없어요</button></div>
                  )}
                  <NextButton label={me.wishes.length || me.text.trim() ? "다음" : "아직 모르겠어요"} onClick={next} />
                </>
              )}
              {step === "goal" && (
                <>
                  <Choices label="얻고 싶은 것" max={2} options={GOALS.map((g) => ({ value: g.id, label: g.label }))} value={me.goals} onPick={(v) => set({ goals: toggle(me.goals, v) })} />
                  <NextButton label="추천 보기" onClick={next} />
                </>
              )}
            </div>
          </>
        )}
      </main>
      <div className="wipe" aria-hidden="true" ref={wipe} />
    </>
  );
}
