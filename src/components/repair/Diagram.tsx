import { ChunkArt, DocArt } from "../art/art";
import { Sangenie } from "../art/Sangenie";

const INK = "#1c1b3a";
const line = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round", strokeLinecap: "round" } as const;

type NodeId = "docs" | "cut" | "db" | "question" | "search" | "prompt" | "llm" | "answer" | "judge";

/** 900x340 좌표계에서 부품의 가운데 위치 */
const POSITION: Record<NodeId, [number, number]> = {
  docs: [88, 92], cut: [262, 92], db: [436, 92],
  judge: [640, 92], answer: [814, 92],
  question: [88, 268], search: [436, 268], prompt: [640, 268], llm: [814, 268],
};
const LABEL: Record<NodeId, string> = {
  docs: "자료", cut: "자르기", db: "보관함", question: "질문", search: "검색",
  prompt: "프롬프트", llm: "LLM", answer: "답변", judge: "심판 LLM",
};
/** 부품을 고치는 단계. 검색과 프롬프트는 두 번 손본다. */
const REPAIRED_AT: Partial<Record<NodeId, number[]>> = {
  search: [0, 3], prompt: [0, 4], docs: [1], cut: [2],
};

function nodeArt(id: NodeId, fixed: number) {
  const icon = "h-full w-auto";
  switch (id) {
    case "docs":
      return (
        <span className="flex h-full justify-center">
          <DocArt kind="notice" course="nvidia" className={icon} />
          {fixed < 2 && <DocArt kind="old" course="nvidia" className={`${icon} -ml-3`} />}
          {fixed < 2 && <DocArt kind="club" className={`${icon} -ml-3`} />}
        </span>
      );
    case "cut":
      return <ChunkArt pieces={fixed >= 3 ? 3 : 1} className={icon} />;
    case "db":
      return (
        <svg viewBox="0 0 80 72" className={icon}>
          <g {...line}>
            <path d="M12 16v40c0 7 12 12 28 12s28-5 28-12V16" fill="#9ccbff" />
            <ellipse cx="40" cy="16" rx="28" ry="11" fill="#fff" />
            <path d="M12 36c0 7 12 12 28 12s28-5 28-12" fill="none" />
          </g>
        </svg>
      );
    case "question":
      return (
        <svg viewBox="0 0 80 72" className={icon}>
          <path {...line} d="M8 8h64v44H36L22 66V52H8z" fill="#fff" />
          <text x="40" y="42" fontSize="32" fontWeight="800" textAnchor="middle" fill={INK}>?</text>
        </svg>
      );
    case "search": {
      const count = fixed >= 4 ? 3 : 1;
      return (
        <svg viewBox="0 0 110 72" className={icon}>
          <g {...line}>
            <circle cx="30" cy="30" r="21" fill="#fff" />
            <path d="M45 46l16 18" strokeWidth="7" />
            {Array.from({ length: count }, (_, i) => (
              <rect key={i} x={count === 1 ? 76 : 70 + i * 6} y={count === 1 ? 22 : 8 + i * 14} width="24" height="20" rx="3" fill="#ffcf33" />
            ))}
          </g>
        </svg>
      );
    }
    case "prompt":
      return (
        <svg viewBox="0 0 80 72" className={icon}>
          <path {...line} d="M12 5h56v62H12z" fill="#fff" />
          {fixed >= 5 ? (
            <path {...line} d="M21 24l5 5 9-10M44 25h14M21 48l5 5 9-10M44 49h14" fill="none" />
          ) : (
            <path {...line} d="M24 22h32M24 36h32M24 50h18" fill="none" opacity=".3" />
          )}
        </svg>
      );
    case "llm":
      return (
        <svg viewBox="0 0 80 72" className={icon}>
          <g {...line}>
            <path d="M26 4v8M40 4v8M54 4v8M26 60v8M40 60v8M54 60v8M8 24h8M8 36h8M8 48h8M64 24h8M64 36h8M64 48h8" />
            <rect x="16" y="12" width="48" height="48" rx="9" fill="#ffcf33" />
            <path d="M29 30h.1M51 30h.1" strokeWidth="8" />
            <path d="M30 44q10 7 20 0" fill="none" />
          </g>
        </svg>
      );
    case "answer":
      return (
        <svg viewBox="0 0 80 72" className={icon}>
          <path {...line} d="M8 8h64v44H58v14L44 52H8z" fill={fixed >= 5 ? "#8fe0c0" : "#fff"} />
          <path {...line} d="M21 23h38M21 37h24" fill="none" />
        </svg>
      );
    case "judge":
      return <Sangenie pose="judge" size={48} decorative />;
  }
}

type WireKind = "on" | "missing" | "wrong";
function Wire({ d, kind }: { d: string; kind: WireKind }) {
  const color = kind === "wrong" ? "#b3263f" : kind === "missing" ? "#aeb4c6" : INK;
  return (
    <g fill="none">
      <path d={d} stroke={color} strokeWidth={kind === "missing" ? 3 : 5} strokeDasharray={kind === "missing" ? "4 10" : undefined} strokeLinecap="round" markerEnd={`url(#arrow-${kind})`} />
      {kind !== "missing" && <path d={d} className="wire-flow" stroke={kind === "wrong" ? "#fff" : "#ffcf33"} strokeWidth="2.5" />}
    </g>
  );
}

function partState(id: NodeId, fixed: number, active: boolean) {
  const steps = REPAIRED_AT[id] ?? [];
  if (fixed === 0 && (id === "search" || id === "prompt")) return "빠짐";
  if (active && steps.includes(fixed)) return "고장";
  return steps.some((s) => s < fixed) ? "고침" : null;
}

const MINI: NodeId[] = ["docs", "cut", "search", "prompt", "llm"];

/** 채팅 중에 보여주는 작은 구조도. 지금 볼 곳만 표시한다. */
export function MiniDiagram({ fixed }: { fixed: number }) {
  return (
    <ol aria-label="작은 구조도" className="flex items-center justify-center gap-2">
      {MINI.map((id, i) => {
        const state = partState(id, fixed, true);
        const attention = state === "빠짐" || state === "고장";
        return (
          <li key={id} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden="true" className="text-soft">→</span>}
            <span className={`rounded-full border-2 px-3 py-0.5 text-sm font-bold ${attention ? "border-bad bg-[#fff0f1] text-bad" : state ? "border-good bg-[#e3f7ef] text-good" : "border-line bg-white text-soft"}`}>
              {attention ? "! " : state ? "✓ " : ""}{LABEL[id]}<span className="sr-only">{state ? ` ${state}` : ""}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Part({ id, fixed, active }: { id: NodeId; fixed: number; active: boolean }) {
  const state = partState(id, fixed, active);
  const missing = state === "빠짐";
  const broken = state === "고장";
  const repaired = state === "고침";
  const [x, y] = POSITION[id];

  return (
    <li
      className={`absolute flex h-[28%] w-[14.5%] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-2xl border-3 px-1 pt-1.5 pb-0.5 ${
        missing
          ? "border-dashed border-[#aeb4c6] bg-paper"
          : broken
            ? "border-bad bg-[#fff0f1]"
            : repaired
              ? "border-ink bg-[#e3f7ef]"
              : "border-ink bg-white"
      }`}
      style={{ left: `${(x / 900) * 100}%`, top: `${(y / 340) * 100}%` }}
    >
      <span aria-hidden="true" className={`flex min-h-0 flex-1 items-center justify-center ${missing ? "opacity-25" : ""}`}>
        {nodeArt(id, fixed)}
      </span>
      <span className="text-[0.8125rem] leading-tight font-bold">{LABEL[id]}</span>
      {state && (
        <span
          className={`absolute -top-3.5 -right-2 rounded-full border-2 border-white px-2 py-0.5 text-xs font-bold text-white ${
            state === "고침" ? "bg-good" : "bg-bad"
          }`}
        >
          {state === "고침" ? "✓ " : "! "}{state}
        </span>
      )}
    </li>
  );
}

/** fixed가 늘어날수록 올바른 RAG 구조로 바뀌는 그림 */
export function Diagram({ fixed, active }: { fixed: number; active: boolean }) {
  const connected = fixed > 0;
  const on: WireKind = connected ? "on" : "missing";
  return (
    <div className="relative mx-auto aspect-[900/340] w-full min-w-[640px]">
      <svg viewBox="0 0 900 340" aria-hidden="true" className="absolute inset-0 size-full">
        <defs>
          {(["on", "missing", "wrong"] as const).map((k) => (
            <marker key={k} id={`arrow-${k}`} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.6" markerHeight="3.6" orient="auto">
              <path d="M0 0L10 5L0 10z" fill={k === "wrong" ? "#b3263f" : k === "missing" ? "#aeb4c6" : INK} />
            </marker>
          ))}
        </defs>
        <rect x="8" y="6" width="508" height="148" rx="22" fill="#e8f0fd" />
        <rect x="560" y="6" width="334" height="148" rx="22" fill="#fff4cc" />
        <text x="24" y="28" fontSize="14" fontWeight="700" fill="#55546f">미리 준비</text>
        <text x="576" y="28" fontSize="14" fontWeight="700" fill="#55546f">채점</text>
        <text x="24" y="190" fontSize="14" fontWeight="700" fill="#55546f">질문이 들어오면</text>
        <Wire d="M158 92H186" kind="on" />
        <Wire d="M332 92H360" kind="on" />
        <Wire d="M436 142V212" kind={on} />
        <Wire d="M158 268H360" kind={on} />
        <Wire d="M506 268H564" kind={on} />
        <Wire d="M710 268H738" kind={on} />
        <Wire d="M814 220V148" kind="on" />
        <Wire d="M744 92H716" kind="on" />
        {!connected && <Wire d="M110 316C120 342 780 342 800 322" kind="wrong" />}
      </svg>
      <ul aria-label={connected ? "RAG 구조: 질문, 검색, 프롬프트, LLM, 답변 순서로 연결됨" : "RAG 구조: 질문이 검색 없이 LLM으로 바로 연결됨"}>
        {/* 고칠 때마다 key가 바뀌어 새 그림으로 교체된다 */}
        {(Object.keys(POSITION) as NodeId[]).map((id) => (
          <Part key={`${id}${(REPAIRED_AT[id] ?? []).filter((s) => s < fixed).length}`} id={id} fixed={fixed} active={active} />
        ))}
      </ul>
    </div>
  );
}
