"use client";

import { useEffect, useRef, useState } from "react";
import { DEMO_STUDENTS, DEMO_TRANSCRIPT, SKILLS } from "@/data/match";
import { fileToText } from "@/lib/readFile";
import { knowCourse } from "@/lib/similar";
import { readTranscript } from "@/lib/transcript";

/** 가져온 과목과, 함께 알아낸 학과·학년 */
export interface Imported { courses: string[]; major?: string; year?: number; note: string }

const ERRORS: Record<string, string> = {
  excel: "엑셀 파일은 아직 바로 읽지 못해요. 엑셀에서 표를 복사해 붙여넣어 주세요.",
  locked: "비밀번호가 걸린 PDF예요. 화면의 성적표를 복사해 붙여넣어 주세요.",
  broken: "파일을 읽지 못했어요. 성적표를 복사해 붙여넣어 주세요.",
  empty: "과목을 찾지 못했어요. 사진으로 된 성적표는 읽을 수 없어요. 과목명과 학점이 함께 있는 표를 붙여넣어 주세요.",
};

const LINKING = ["로그인하는 중", "들은 과목을 가져오는 중", "이름과 성적은 빼는 중"];

/**
 * 학교 계정 연동을 흉내 낸 로그인 폼. 적은 아이디와 비밀번호는 비었는지만 보고 지운다.
 * 보내거나 저장하지 않고, 무엇을 적든 가상 학생의 과목을 가져온다.
 */
export function LinkDemo({ onDone }: { onDone: (r: Imported) => void }) {
  const [who, setWho] = useState(DEMO_STUDENTS[0].id);
  const [error, setError] = useState<string | null>(null);
  const [at, setAt] = useState(-1);
  const id = useRef<HTMLInputElement>(null);
  const pw = useRef<HTMLInputElement>(null);
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; });

  useEffect(() => {
    if (at < 0) return;
    const t = setTimeout(() => {
      if (at < LINKING.length) return setAt(at + 1);
      const s = DEMO_STUDENTS.find((x) => x.id === who) ?? DEMO_STUDENTS[0];
      done.current({ courses: s.courses, major: s.major, year: s.year, note: `가상 학생의 과목 ${s.courses.length}개를 가져왔어요.` });
    }, at < LINKING.length ? 900 : 500);
    return () => clearTimeout(t);
  }, [at, who]);

  if (at >= 0)
    return (
      <div className="fm now">
        <ul className="stp" aria-hidden="true">
          {LINKING.map((t, i) => <li key={t} className={i < at ? "ok" : i === at ? "on" : undefined}><i>{i < at && "✓"}</i>{t}</li>)}
        </ul>
        <p className="sr" role="status">{LINKING[at] ?? "연동했어요"}</p>
      </div>
    );

  return (
    <form
      className="fm"
      noValidate
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault();
        const empty = [id.current, pw.current].find((x) => !x?.value.trim());
        if (empty) {
          setError(empty === id.current ? "아이디를 적어 주세요." : "비밀번호를 적어 주세요.");
          return empty.focus();
        }
        id.current!.value = pw.current!.value = "";
        setAt(0);
      }}
    >
      <p className="nt" id="login-note"><b>테스트 사이트예요. 실제 로그인 정보는 남지 않아요.</b>진짜 비밀번호 대신 아무 글자나 적어 주세요.</p>
      <div className="id">
        <label>아이디<input ref={id} type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} aria-describedby="login-note" onChange={() => setError(null)} /></label>
        <label>비밀번호<input ref={pw} type="password" autoComplete="new-password" aria-describedby="login-note" onChange={() => setError(null)} /></label>
      </div>
      <fieldset>
        <legend>연동할 가상 학생</legend>
        {DEMO_STUDENTS.map((s) => (
          <label key={s.id}><input type="radio" name="student" checked={who === s.id} onChange={() => setWho(s.id)} />{s.major} {s.year}학년</label>
        ))}
      </fieldset>
      <p className="msg er" role="alert">{error && `✕ ${error}`}</p>
      <button type="submit" className="b k">로그인</button>
      <p className="tail">과목 이름, 학과, 학년만 가져와요.</p>
    </form>
  );
}

const sizeOf = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))}KB` : `${(n / 1024 / 1024).toFixed(1)}MB`);

/** 성적표 파일이나 붙여넣은 글에서 과목만 뽑는 폼. 모두 브라우저 안에서 읽는다. */
export function TranscriptInput({ onDone }: { onDone: (r: Imported) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [paste, setPaste] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLButtonElement>(null);
  const send = useRef<HTMLButtonElement>(null);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const pick = (f?: File | null) => {
    if (!f) return;
    setFile(f);
    setText("");
    setPaste(false);
    setError(null);
    requestAnimationFrame(() => send.current?.focus());
  };
  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const t = readTranscript(file ? await fileToText(file) : text);
      if (!alive.current) return;
      if (!t.courses.length) throw new Error("empty");
      return onDone({ ...t, note: `과목 ${t.courses.length}개만 남기고 이름, 학번, 성적은 버렸어요.${t.failed ? ` 통과하지 못한 과목 ${t.failed}개는 뺐어요.` : ""}` });
    } catch (e) {
      if (!alive.current) return;
      setError(ERRORS[e instanceof Error ? e.message : ""] ?? ERRORS.broken);
    }
    setBusy(false);
  };

  return (
    <form className="fm" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <input ref={input} type="file" accept=".pdf,.csv,.txt,.tsv,.html,.htm,.xls,.xlsx" className="sr" tabIndex={-1} aria-label="성적표 파일" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      <div
        className={over ? "drop over" : "drop"}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy) pick(e.dataTransfer.files[0]); }}
      >
        <svg viewBox="0 0 48 56" width="48" height="56" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
          <path d="M6 4h24l12 12v36H6z" fill={file ? "#ffe07a" : "#fff"} /><path d="M30 4v12h12" />{file ? <path d="M15 34l7 7 12-14" /> : <path d="M24 44V26M16 33l8-8 8 8" />}
        </svg>
        {file ? (
          <div className="fi"><b>{file.name}</b><span>{sizeOf(file.size)}</span><button type="button" className="lk" disabled={busy} onClick={() => { setFile(null); setError(null); requestAnimationFrame(() => choose.current?.focus()); }}>파일 빼기</button></div>
        ) : (
          <><button ref={choose} type="button" className="b" onClick={() => input.current?.click()}>파일 고르기</button><p>PDF나 글 파일을 여기로 끌어다 놓아도 돼요</p></>
        )}
      </div>
      {!file && (paste
        ? <label>성적표 붙여넣기<textarea className="tx" autoFocus placeholder="복사한 성적표를 여기에 붙여넣어 주세요" value={text} onChange={(e) => { setText(e.target.value); setError(null); }} /></label>
        : <div className="alt"><button type="button" className="lk" onClick={() => setPaste(true)}>글로 붙여넣기</button><button type="button" className="lk" onClick={() => pick(new File([DEMO_TRANSCRIPT], "가상 성적표.txt", { type: "text/plain" }))}>가상 성적표로 해 보기</button></div>)}
      <p className="msg er" role="alert">{error && `✕ ${error}`}</p>
      <button ref={send} type="submit" className="b k" disabled={busy || (!file && !text.trim())}>{busy ? "읽는 중이에요" : "과목만 뽑기"}</button>
      <p className="tail">과목 이름, 학과, 학년만 남기고 나머지는 버려요.</p>
    </form>
  );
}

/** 뽑은 과목을 확인하고 고친다 */
export function CourseList({ courses, onChange }: { courses: string[]; onChange: (c: string[]) => void }) {
  const [name, setName] = useState("");
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <ul className="cs" aria-label="들은 과목">
        {courses.map((c) => {
          const { skills, like } = knowCourse(c);
          return (
            <li key={c}>
              {c}
              {like && <small className="n">‘{like.name}’ 과목과 {Math.round(like.score * 100)}% 비슷</small>}
              {skills.slice(0, 1).map((s) => <small key={s}>{SKILLS[s].name}</small>)}
              <button type="button" aria-label={`${c} 빼기`} onClick={() => { onChange(courses.filter((x) => x !== c)); input.current?.focus({ preventScroll: true }); }}>✕</button>
            </li>
          );
        })}
      </ul>
      <form
        className="ad"
        onSubmit={(e) => {
          e.preventDefault();
          const next = name.trim().slice(0, 40);
          if (next && !courses.includes(next)) onChange([...courses, next]);
          setName("");
        }}
      >
        <input ref={input} className="tx" aria-label="빠진 과목 이름" placeholder="빠진 과목 이름" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className="b">추가</button>
      </form>
    </>
  );
}
