"use client";

import { useEffect, useRef, useState } from "react";
import type { Match, Profile } from "@/lib/match";
import type { AiReason } from "@/lib/reason";

const ERRORS: Record<string, string> = {
  busy: "지금은 AI를 쓰는 사람이 많아요. 잠시 뒤에 다시 눌러 주세요.",
  other: "AI의 답을 받지 못했어요. 아래 이유는 그대로 볼 수 있어요.",
};

/** 추천한 이유. 처음에는 규칙으로 고른 문장을 보여 주고, 누르면 AI가 공고를 근거로 다시 쓴다. */
export function Reasons({ me, top, ai }: { me: Profile; top: Match; ai: boolean }) {
  const [state, setState] = useState<"idle" | "wait" | "done">("idle");
  const [list, setList] = useState<AiReason[]>([]);
  const [error, setError] = useState<string | null>(null);
  const stop = useRef<AbortController | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => () => stop.current?.abort(), []);
  // 누른 버튼이 사라지므로 키보드 위치를 제목으로 옮긴다
  useEffect(() => { if (state === "done") title.current?.focus({ preventScroll: true }); }, [state]);

  const ask = async () => {
    if (state === "wait") return;
    const c = (stop.current = new AbortController());
    setState("wait");
    setError(null);
    try {
      const r = await fetch("/api/reason", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(me), signal: c.signal });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      setList(data.reasons);
      setState("done");
    } catch (e) {
      if (c.signal.aborted) return;
      setError(ERRORS[(e as Error).message] ?? ERRORS.other);
      setState("idle");
    }
  };

  const basic = top.reasons.length ? top.reasons : ["지금 지원할 수 있는 과정 중 고르신 내용과 가장 가까워요."];
  return (
    <section className="rv">
      <h2 ref={title} tabIndex={-1}>추천한 이유 {state === "done" && <small>AI가 썼어요</small>}</h2>
      {state === "done" ? (
        <ul className="air">
          {list.map((r) => (
            <li key={r.text}><b aria-hidden="true">✓</b><div>{r.text}<dl><div><dt>공고</dt><dd>{r.notice}</dd></div><div><dt>나</dt><dd>{r.mine}</dd></div></dl></div></li>
          ))}
        </ul>
      ) : (
        <ul className={state === "wait" ? "wait" : undefined}>{basic.map((r) => <li key={r}><b aria-hidden="true">✓</b>{r}</li>)}</ul>
      )}
      <p className="sr" role="status">{state === "wait" ? "AI가 공고를 읽고 있어요" : state === "done" ? "AI가 이유를 썼어요" : ""}</p>
      {ai && state !== "done" && (
        <div className="ask">
          <button type="button" className="b y" aria-disabled={state === "wait"} onClick={ask}>{state === "wait" ? "공고를 읽는 중…" : "AI에게 이유 물어보기"}</button>
          {error && <p className="er" role="alert">✕ {error}</p>}
          <p className="nt">누르면 과목 이름과 고르거나 적은 답을 구글 Gemini에 보내요. 구글이 서비스 개선에 쓸 수 있어요. 이름, 학번, 성적은 보내지 않아요.</p>
        </div>
      )}
      {state === "done" && <p className="nt">AI는 틀릴 수 있어요. 신청하기 전에 <a href={top.course.source} target="_blank" rel="noopener">공식 공고<span className="sr"> (새 창)</span></a>를 확인해 주세요.</p>}
    </section>
  );
}
