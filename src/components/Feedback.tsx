"use client";

import { useState } from "react";
import { Button, ChoiceGroup } from "./ui";

const SCALE = [1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }));

/** 재미와 난이도를 묻는다. 이 시안에서는 저장하지 않는다. */
export function Feedback() {
  const [fun, setFun] = useState<number | null>(null);
  const [difficulty, setDifficulty] = useState<number | null>(null);
  const [sent, setSent] = useState(false);
  const ready = fun !== null && difficulty !== null;

  return sent ? (
    <p role="status" className="rounded-2xl border-2 border-ink bg-white p-4">
      <strong className="block text-lg">의견 고마워요!</strong>
      재미 {fun}점, 난이도 {difficulty}점을 골랐어요. 이 시안에서는 응답이 저장되지 않아요.
    </p>
  ) : (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) setSent(true);
      }}
    >
      <ChoiceGroup name="fun" legend="얼마나 재미있었나요?" hint="1은 별로, 5는 최고예요." options={SCALE} value={fun} onChange={setFun} inline />
      <ChoiceGroup name="difficulty" legend="얼마나 어려웠나요?" hint="1은 쉬움, 5는 어려움이에요." options={SCALE} value={difficulty} onChange={setDifficulty} inline />
      <div className="space-y-2">
        <Button type="submit" disabled={!ready}>의견 남기기</Button>
        <p className="text-center text-sm text-soft">
          {ready ? "이 시안에서는 응답이 저장되지 않아요." : "두 질문에 모두 답하면 누를 수 있어요."}
        </p>
      </div>
    </form>
  );
}
