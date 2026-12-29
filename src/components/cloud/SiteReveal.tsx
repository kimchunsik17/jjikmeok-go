"use client";

import { KIRO_STEPS, POINTS } from "@/data/cloud";
import { siteOdds, type CloudState } from "@/lib/cloud";
import { BUTTON, Heading } from "../story/parts";
import { BakeryPicture } from "./BakeryPicture";
import { PANEL } from "./Help";

/** 프롬프트로 만든 빵집을 보여준다. 이상한 이유는 평가 때 부장이 말한다. */
export function SiteReveal({ state, onNext }: { state: CloudState; onNext: () => void }) {
  const odds = siteOdds(state);
  const full = KIRO_STEPS.length * POINTS;
  return (
    <section aria-label="만들어진 빵집" className={PANEL}>
      <p className="flex items-center justify-between bg-ink px-5 py-2 font-extrabold text-white">
        Kiro가 만든 빵집<span className="text-sm text-sun tabular-nums">프롬프트 {full - odds.length * POINTS} / {full}점</span>
      </p>
      <div className="flex min-h-0 flex-1 items-center gap-5 overflow-y-auto p-5 max-md:flex-col max-md:p-3">
        <div className="w-[66%] shrink-0 border-4 border-ink max-md:w-full">
          <BakeryPicture odds={odds.map((o) => o.id)} label={odds.length ? `이상한 빵집 그림. ${odds.map((o) => o.text).join(". ")}` : "빵이 가득한 멀쩡한 빵집 그림"} />
        </div>
        {/* 그림이 다 채워진 뒤에 결과를 알린다 */}
        <div className="anim-enter flex-1" style={{ animationDelay: "2.4s" }}>
          <Heading className={`text-2xl ${odds.length ? "text-bad" : "text-good"}`}>{odds.length ? "어딘가 이상해요!" : "✓ 근사한 빵집이에요!"}</Heading>
          {odds.length ? (
            <ul className="mt-3 space-y-2 font-semibold">
              {odds.map((o) => <li key={o.id} className="flex gap-2"><span aria-hidden="true" className="text-bad">?</span>{o.text}</li>)}
            </ul>
          ) : <p className="mt-3 text-lg">부탁한 대로 소다식빵이 매대 맨 앞에 있어요.</p>}
          <button type="button" onClick={onNext} className={`${BUTTON} mt-5 bg-sun`}>{odds.length ? "일단 보여 드리기" : "부장님께 보여 드리기"}</button>
        </div>
      </div>
    </section>
  );
}
