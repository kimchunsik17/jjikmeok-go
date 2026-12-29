import { JUDGE_CRITERIA, REPAIR_ANSWER_KEY, REPAIR_QUESTION, SNAPSHOTS } from "@/data/repair";
import { judgeTotal } from "@/lib/repair";
import { Sangenie } from "../art/Sangenie";
import { ExampleBadge } from "../ui";

/** 지금 구조에 질문을 넣었을 때의 입력, 답변, 심판 점수 */
export function ResultPanel({ fixed }: { fixed: number }) {
  const snap = SNAPSHOTS[fixed];
  const total = judgeTotal(snap);
  const gain = fixed > 0 ? total - judgeTotal(SNAPSHOTS[fixed - 1]) : 0;
  return (
    <section aria-label="입력과 결과" className="flex flex-col gap-3">
      <div className="flex-1 rounded-3xl bg-white p-4">
        <p className="ml-auto w-fit max-w-[92%] rounded-2xl rounded-br-sm bg-ink px-4 py-2 text-white">{REPAIR_QUESTION}</p>
        <p className="anim-pop mt-3 w-fit max-w-[95%] rounded-2xl rounded-bl-sm border-2 border-ink px-4 py-2 font-semibold">
          <span className="block text-xs font-normal text-soft">챗봇의 답(예시)</span>
          {snap.answer}
        </p>
      </div>

      <div className="rounded-3xl bg-ink p-4 text-white">
        <div className="flex items-center gap-4">
          <Sangenie pose="judge" size={88} />
          <div>
            <p className="flex items-center gap-2 text-sm font-bold">심판 LLM 점수 <ExampleBadge /></p>
            <p className="font-extrabold text-sun tabular-nums">
              <span className="anim-pop inline-block text-4xl leading-tight">{total}</span>점
              {gain > 0 && <span className="ml-2 text-lg text-mint">+{gain}</span>}
            </p>
          </div>
        </div>
        <p className="mt-2">“{snap.comment}”</p>
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer font-semibold underline underline-offset-4">어떻게 채점했나요?</summary>
          <p className="mt-2">
            다른 LLM이 정답과 기준표를 보고 채점해요. 이 방법을 <strong>LLM as a Judge</strong>라고 해요. 심판도 틀릴 수 있어서 사람이 함께 확인해야 해요.
          </p>
          <ul className="mt-2 space-y-1 tabular-nums">
            {JUDGE_CRITERIA.map((c) => (
              <li key={c.id} className="flex justify-between gap-3"><span><strong>{c.label}</strong> {c.question}</span><span>{snap.scores[c.id]}/{c.max}</span></li>
            ))}
          </ul>
          <p className="mt-2">정답: {REPAIR_ANSWER_KEY}</p>
          <p className="mt-1">챗봇이 읽은 자료: {snap.evidence.length ? snap.evidence.join(" / ") : "없음"}</p>
        </details>
      </div>
    </section>
  );
}
