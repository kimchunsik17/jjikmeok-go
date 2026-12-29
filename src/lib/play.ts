/** 네 게임이 함께 쓰는 규칙. 고르고, 해 보고, 틀린 것을 하나씩 고친다. */

export type Words = Record<string, [word: string, text: string]>;

export interface Card {
  v: string;
  name: string;
  /** 이 카드 때문에 생긴 일 */
  fail?: string;
  /** 실패한 이유. 없으면 알맞은 카드 */
  why?: string;
  /** 해 보는 장면에서 나오는 말 */
  say?: string;
  /** 실패한 장면의 챗봇 표정 */
  face?: "sad" | "dizzy";
}
export interface Step<Id extends string = string> {
  id: Id;
  q: string;
  sub?: string;
  hint: string;
  good?: string;
  cards: Card[];
}
export type Picks = Record<string, string>;

export const picked = <C extends Card>(step: { id: string; cards: C[] }, picks: Picks): C | undefined =>
  step.cards.find((c) => c.v === picks[step.id]);

/** 앞에서부터 처음 만나는 잘못 고른 단계. 다 알맞으면 undefined */
export const firstWrong = <S extends Step>(steps: S[], picks: Picks): S | undefined =>
  steps.find((s) => {
    const card = picked(s, picks);
    return !card || Boolean(card.why);
  });

/** RAG 수리소: 남긴 자료에 따른 결과. 과정과 상관없는 자료가 가장 큰 문제다 */
export function judgeDocs(kept: ReadonlySet<string>): "now" | "old" | "junk" {
  if (kept.has("club") || kept.has("menu")) return "junk";
  return kept.has("old") || !kept.has("now") ? "old" : "now";
}

/** RAG 수리소: 자른 자리에 따른 결과. i는 i번째 줄 아래를 잘랐다는 뜻이다 */
export function judgeCuts(rows: { title?: boolean }[], cuts: ReadonlySet<number>): "fit" | "mixed" | "tiny" {
  const borders = rows.flatMap((r, i) => (i > 0 && r.title ? [i - 1] : []));
  if (!borders.every((b) => cuts.has(b))) return "mixed";
  return cuts.size > borders.length ? "tiny" : "fit";
}
