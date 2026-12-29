"use client";

import { useState } from "react";
import { SERVICES, THREATS, type ServiceId, type ThreatId } from "@/data/cloud";
import { currentThreat, type CloudAction, type CloudState } from "@/lib/cloud";
import { BUTTON, Heading } from "../story/parts";
import { AttackScene } from "./AttackScene";
import { Alert, ConsoleFrame, Container, NORMAL, PRIMARY, RADIO, ServiceIcon, TILE } from "./Console";

const RESULT = {
  right: { mark: "✓ 방어 성공", color: "text-good" },
  flawed: { mark: "△ 새 문제 발생", color: "text-bad" },
  open: { mark: "✕ 뚫렸어요", color: "text-bad" },
};

/** 공격이 지나가는 장면과 결과. 이유는 평가 때 부장이 말한다. */
function Clash({ state, id, onNext }: { state: CloudState; id: ThreatId; onNext: () => void }) {
  const threat = THREATS.find((t) => t.id === id)!;
  const option = threat.options[state.config[id]];
  const result = RESULT[option.kind];
  const more = THREATS.some((t) => !state.outcomes[t.id]);
  return (
    <section aria-label="공격 결과" className="absolute inset-0 grid place-items-center content-center gap-4 bg-[#0b0a1e]/70 p-4">
      <div className="w-[70%] border-4 border-ink bg-ink shadow-[0_0_0_4px_#fff] max-md:w-full"><AttackScene id={id} kind={option.kind} /></div>
      <div className="flex w-[70%] items-center justify-between gap-6 border-4 border-ink bg-white px-6 py-3 max-md:w-full max-md:flex-col">
        <div>
          <Heading className={`text-xl ${result.color}`}>{result.mark}</Heading>
          <p className="text-lg font-semibold">{option.result}</p>
        </div>
        <button type="button" onClick={onNext} className={`${BUTTON} shrink-0 bg-sun`}>{more ? "다음 작전" : "평가 듣기"}</button>
      </div>
    </section>
  );
}

function SettingsConsole({ state, dispatch }: { state: CloudState; dispatch: (a: CloudAction) => void }) {
  const threat = currentThreat(state)!;
  const [service, setService] = useState<ServiceId | null>(null);
  const [change, setChange] = useState<{ setting: ThreatId; option: number } | null>(null);
  const [hint, setHint] = useState(false);
  const settings = THREATS.filter((t) => t.service === service);
  const chosen = SERVICES.find((s) => s.id === service);
  const changing = change && THREATS.find((t) => t.id === change.setting)!;
  const past = state.past[threat.id];

  return (
    <ConsoleFrame label="AWS 패널" path={["콘솔 홈", "빵집 사이트", chosen ? `${chosen.name} 설정` : "서비스 고르기"]} status={`작전 ${THREATS.indexOf(threat) + 1} / ${THREATS.length}`}>
      <div className="flex min-h-0 flex-1 flex-col max-md:overflow-y-auto">
      <div className="shrink-0 space-y-2 px-4 py-3 max-md:px-2 max-md:py-2">
        <Alert tone="error" action={<button type="button" aria-expanded={hint} onClick={() => setHint(true)} className={`${NORMAL} shrink-0 max-md:px-3`}>힌트 보기</button>}>
          <Heading className="text-lg text-[#db0000]">{threat.name}</Heading>
          <p className="font-semibold">{threat.alert}</p>
        </Alert>
        {past && <Alert tone="warning"><strong>지난번 부장님 말씀:</strong> {past}</Alert>}
        <div role="status">{hint && <Alert tone="info"><strong>힌트:</strong> {threat.hint}</Alert>}</div>
      </div>
      <div className="flex min-h-0 flex-1 border-t border-[#c6c6cd] max-md:flex-none max-md:flex-col">
        <nav aria-label="서비스" className="w-52 shrink-0 overflow-y-auto border-r border-[#c6c6cd] py-2 max-md:grid max-md:w-full max-md:grid-cols-3 max-md:border-r-0 max-md:border-b max-md:py-1">
          {SERVICES.map((s) => (
            <button key={s.id} type="button" aria-pressed={s.id === service} onClick={() => setService(s.id)} className={`flex w-full items-center gap-3 border-l-4 px-3 py-1.5 text-left -outline-offset-4 max-md:gap-2 max-md:px-1.5 max-md:py-1 ${s.id === service ? "border-[#006ce0] bg-[#f0fbff] text-[#006ce0]" : "border-transparent hover:bg-[#f6f6f9]"}`}>
              <ServiceIcon id={s.id} size={28} />
              <span className="leading-tight"><strong className="block">{s.name}</strong><span className="text-sm text-[#424650] max-md:text-xs">{s.meaning}</span></span>
            </button>
          ))}
        </nav>
        <div className="flex-1 p-4 max-md:flex-none max-md:p-2 md:overflow-y-auto">
          {!service && <p className="grid h-full place-items-center text-center text-lg font-bold text-[#424650] max-md:py-6">어느 서비스의 설정을 바꿔야 막을 수 있을까요?</p>}
          <div className={settings.length > 1 ? "grid gap-3 lg:grid-cols-2" : ""}>
            {settings.map((t) => (
              <Container key={t.id} title={t.setting} description={<>실제 이름: {t.term}</>}>
                <div role="radiogroup" aria-label={t.setting} className="space-y-2">
                  {t.options.map((o, i) => {
                    const now = state.config[t.id] === i;
                    const checked = change?.setting === t.id ? change.option === i : now;
                    return (
                      <label key={o.text} className={TILE}>
                        <input type="radio" name={t.id} className={RADIO} checked={checked} onChange={() => setChange(now ? null : { setting: t.id, option: i })} />
                        <span className="font-semibold">{o.text}</span>
                        {now && <span className="ml-auto shrink-0 rounded bg-[#424650] px-1.5 text-xs font-bold text-white">지금 설정</span>}
                      </label>
                    );
                  })}
                </div>
              </Container>
            ))}
          </div>
        </div>
      </div>
      </div>
      <div className="flex shrink-0 items-center justify-end gap-3 border-t border-[#c6c6cd] bg-white px-4 py-2 max-md:flex-wrap max-md:justify-center max-md:gap-2 max-md:px-2">
        <p role="status" className="mr-auto max-md:mr-0 max-md:w-full max-md:text-center">
          {change && changing ? <>{changing.setting}: <s className="text-[#656871]">{changing.options[state.config[changing.id]].text}</s> → <strong>{changing.options[change.option].text}</strong></> : <span className="text-[#656871]">바뀐 설정이 없어요</span>}
        </p>
        <button type="button" onClick={() => dispatch({ type: "defend" })} className={`${NORMAL} max-md:px-3`}>그대로 버티기</button>
        <button type="button" disabled={!change} onClick={() => change && dispatch({ type: "defend", change })} className={`${PRIMARY} max-md:px-3`}>변경 사항 저장</button>
      </div>
    </ConsoleFrame>
  );
}

export function DefensePanel({ state, dispatch }: { state: CloudState; dispatch: (a: CloudAction) => void }) {
  return state.clash
    ? <Clash key={state.clash} state={state} id={state.clash} onNext={() => dispatch({ type: "next" })} />
    : <SettingsConsole key={currentThreat(state)?.id} state={state} dispatch={dispatch} />;
}
