"use client";

import { useState } from "react";
import { BUILD_NEEDS, BUILD_PARTS } from "@/data/cloud";
import { Heading } from "../story/parts";
import { Alert, ConsoleFrame, Container, PRIMARY, RADIO, ServiceIcon, TILE } from "./Console";

/** 필요한 것에 맞는 AWS 서비스를 골라 켠다. 점수는 없고 맞을 때까지 고른다. */
export function BuildPanel({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const need = BUILD_NEEDS[count];
  const tried = BUILD_PARTS.find((p) => p.id === wrong);
  const last = BUILD_PARTS.find((p) => p.id === BUILD_NEEDS[count - 1]?.id);

  const launch = () => {
    if (pick !== need.id) setWrong(pick);
    else {
      setWrong(null);
      setCount(count + 1);
    }
    setPick(null);
  };

  return (
    <ConsoleFrame label="서버 세우기" path={["콘솔 홈", "빵집 사이트", "서비스 시작"]} status={`${count} / ${BUILD_NEEDS.length} 실행 중`}>
      <div className="flex min-h-0 flex-1 gap-4 overflow-y-auto p-5 max-md:flex-col max-md:p-3">
        <div className="flex-1 space-y-4 max-md:flex-none max-md:space-y-3">
          <Heading watch={count} className="text-2xl max-md:text-xl">{need ? `${need.need}, 무엇을 켤까요?` : "서버가 켜졌어요!"}</Heading>
          <div role="status">
            {tried ? <Alert tone="error"><strong>{tried.name}:</strong> {tried.meaning}예요. 다른 것을 골라 봐요.</Alert>
              : last && <Alert tone="success"><strong>{last.name}</strong> 시작 성공</Alert>}
          </div>
          {need && (
            <Container title="서비스 고르기" description="필요한 것에 맞는 서비스 하나를 골라요.">
              <div role="radiogroup" aria-label="서비스" className="grid gap-3 max-md:gap-2">
                {BUILD_PARTS.map((p) => {
                  const used = BUILD_NEEDS.findIndex((n) => n.id === p.id) < count;
                  return (
                    <label key={p.id} className={TILE}>
                      <input type="radio" name="service" className={RADIO} disabled={used} checked={pick === p.id} onChange={() => { setPick(p.id); setWrong(null); }} />
                      <ServiceIcon id={p.id} size={40} />
                      <span><strong className="block text-lg">{p.name}</strong>{p.meaning}</span>
                      {used && <strong className="ml-auto text-sm text-[#00802f]">✓ 실행 중</strong>}
                    </label>
                  );
                })}
              </div>
            </Container>
          )}
        </div>
        <Container title="요약" className="w-72 shrink-0 self-start max-md:w-full">
          <ul className="space-y-3 max-md:space-y-1">
            {BUILD_NEEDS.map((n, i) => (
              <li key={n.id} className={i === count ? "font-bold" : ""}>
                <span className="block text-sm text-[#424650]">{n.need}</span>
                {i < count
                  ? <span className="font-bold text-[#00802f]">✓ {BUILD_PARTS.find((p) => p.id === n.id)!.name} 실행 중</span>
                  : <span className="text-[#656871]">⊖ 꺼짐</span>}
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-[#ebebf0] pt-3">
            {need
              ? <button type="button" disabled={!pick} onClick={launch} className={`${PRIMARY} w-full`}>서비스 시작</button>
              : <button type="button" onClick={onDone} className={`${PRIMARY} w-full`}>빵집 문 열기</button>}
          </div>
        </Container>
      </div>
    </ConsoleFrame>
  );
}
