import { useState } from "react";
import type { Check } from "@/lib/puzzles";

export function toggled<T>(set: ReadonlySet<T>, item: T): Set<T> {
  const next = new Set(set);
  if (!next.delete(item)) next.add(item);
  return next;
}

/** 틀릴 때마다 캐릭터가 다시 흔들리도록 시도 횟수를 함께 센다. */
export function useCheck() {
  const [state, setState] = useState<{ check: Check | null; tries: number }>({ check: null, tries: 0 });
  return {
    ...state,
    report: (check: Check) => setState((s) => ({ check, tries: s.tries + 1 })),
    clear: () => setState((s) => ({ ...s, check: null })),
  };
}
