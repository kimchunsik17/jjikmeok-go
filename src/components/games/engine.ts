/** 네 게임이 함께 쓰는 틀. 화면을 통째로 바꿔 끼우고, 그림은 SVG 글자로 넣는다. 모든 글은 src/data에서 온다 */
import { firstWrong, picked, type Card, type Picks, type Step, type Words } from "@/lib/play";
import { bubble, HMM, I, S, shadow, svg, type Pose } from "./art";

export const $ = <T extends HTMLElement = HTMLElement>(q: string, root: ParentNode) => root.querySelector(q) as T;
export const NEXT = `<button class="b k">다음</button>`;
export const FAILC = "#ffc2ab";
export const WINC = "#ffe07a";

/** 화면 하나: q 질문, art 그림, cards 고를 것, act 단추, hint 도움말 */
export interface Screen {
  q: string;
  big?: boolean;
  sub?: string;
  art?: string;
  below?: string;
  cards?: { v: string; name: string; art: string; note?: string }[];
  act?: string;
  hint?: string;
}
export type Stage = ReturnType<typeof Game>;
export type GameCard = Card & { art: string; scene?: () => string };
/** intro는 고르기 전에 보는 장면, hands는 카드 대신 직접 만지는 퍼즐 */
export type GameStep = Omit<Step, "cards"> & {
  cards: GameCard[];
  intro?: (next: () => void) => void;
  hands?: (o: { label: string; set: (v: string) => void }) => void;
};
export interface RunOptions {
  wrong?: GameCard;
  step?: string;
  from: number;
  design: Picks;
  done: () => void;
}
interface PlayOptions {
  G: Stage;
  color: string;
  steps: GameStep[];
  me: (pose: Pose) => string;
  run: (o: RunOptions) => void;
  win: () => void;
  go?: string;
}

/** 용어: 마우스를 올리거나, 누르거나, 키보드로 옮겨 가면 풀이가 나온다 */
const term = ([word, text]: [string, string]) =>
  `<button type="button" class="tm">${word}<span class="tt" role="tooltip">${text}</span></button>`;
/** 문장 속 {이름}을 풀이가 달린 말로 바꾼다 */
export const withTerms =
  (words: Words) =>
  (text = "") =>
    text.replace(/\{(\w+)\}/g, (all, key) => (words[key] ? term(words[key]) : all));
const plain = (h: string) => h.replace(/<span class="tt".*?<\/span>/g, "").replace(/<[^>]+>/g, "");

export function Game({ root: host, signal, color }: { root: HTMLElement; signal: AbortSignal; color: string }) {
  host.innerHTML = `<div class="g" style="--c:${color}"><div class="top"><a class="ic" href="/play" aria-label="체험 목록으로">${svg(20, 20, `<path d="M12 3L5 10l7 7" ${S(3.2)}/>`)}</a><div class="pips"></div><div class="rt"></div></div><main class="sc"></main></div>`;
  const root = $(".g", host),
    pips = $(".pips", host),
    rt = $(".rt", host),
    tip = () => {
      host.querySelector(".tip")?.remove();
      host.querySelector("[aria-expanded]")?.setAttribute("aria-expanded", "false");
    };
  addEventListener(
    "keydown",
    (e) => {
      if (e.key == "Escape") tip();
    },
    { signal },
  );
  root.addEventListener("click", (e) => {
    if (!(e.target as Element).closest(".tip,.rt")) tip();
  });
  return {
    root: host,
    color(c: string) {
      root.style.setProperty("--c", c);
    },
    pips(n: number, at = 0) {
      pips.innerHTML = n
        ? Array.from({ length: n }, (_, i) => `<i class="${i < at ? "on" : i == at ? "now" : ""}"></i>`).join("") +
          `<span class="sr">${n}단계 중 ${at + 1}단계</span>`
        : "";
    },
    top(h: string) {
      pips.innerHTML = h;
    },
    right(h: string) {
      rt.innerHTML = h;
    },
    show({ q, big, sub = "", art = "", below = "", cards, act = "", hint }: Screen) {
      tip();
      const old = $("main", host),
        m = document.createElement("main");
      m.className = "sc";
      m.innerHTML = `<h1 tabindex="-1"${big ? ' class="big"' : ""}>${q}</h1>${sub ? `<p class="sub">${sub}</p>` : ""}<div class="art">${art}</div>${cards ? `<div class="cards" role="group" aria-label="${plain(q)}">${cards.map((c) => `<button type="button" aria-pressed="false" data-v="${c.v}">${c.art}<span>${c.name}</span>${c.note ? `<small>${c.note}</small>` : ""}</button>`).join("")}</div>` : ""}${below}<div class="act">${act}</div>`;
      old.replaceWith(m);
      $("h1", m).focus({ preventScroll: true });
      rt.innerHTML = hint ? `<button class="ic" type="button" aria-label="도움말" aria-expanded="false">?</button>` : "";
      if (hint)
        $("button", rt).onclick = (e) => {
          const button = e.currentTarget as HTMLElement,
            open = host.querySelector(".tip");
          tip();
          if (open) return;
          button.setAttribute("aria-expanded", "true");
          rt.insertAdjacentHTML("beforeend", `<div class="tip" role="status">${hint}</div>`);
        };
      return m;
    },
  };
}

/** 고르기 → 해 보기 → 이유 하나 → 다시 고르기 */
export function Play({ G, color, steps, me, run, win, go = "완성!" }: PlayOptions) {
  let design: Picks = {},
    fix: string | null = null,
    before: Record<string, string | null> = {},
    tries = 0;
  const pick = (s: GameStep) => picked(s, design)!;
  const reset = () => {
    tries = 0;
    design = {};
    before = {};
    fix = null;
  };
  const start = (from = 0) => {
    tries++;
    G.pips(0);
    const w = firstWrong(steps, design);
    run({
      wrong: w && pick(w),
      step: w?.id,
      from,
      design,
      done() {
        if (w) return fail(w);
        G.color(WINC);
        win();
      },
    });
  };
  const after = (i: number) => {
    if (fix) {
      fix = null;
      return start(i);
    }
    if (i < steps.length - 1) enter(i + 1);
    else start(0);
  };
  const enter = (i: number) => {
    const s = steps[i];
    G.color(color);
    if (s.intro && !fix) {
      G.pips(steps.length, i);
      s.intro(() => choose(i));
    } else choose(i);
  };
  function choose(i: number) {
    const s = steps[i];
    let v: string | undefined;
    G.color(color);
    G.pips(steps.length, i);
    G.right("");
    const label = fix ? "다시 해 보기" : i < steps.length - 1 ? "다음" : go;
    if (s.hands)
      return s.hands({
        label,
        set(v: string) {
          before[s.id] = null;
          design[s.id] = v;
          after(i);
        },
      });
    const m = G.show({
      q: s.q,
      sub: s.sub,
      hint: s.hint,
      cards: s.cards.map((c) => ({ v: c.v, name: c.name, art: svg(120, 90, c.art), note: before[s.id] == c.v ? "아까 골랐어요" : "" })),
      art: svg(
        560,
        400,
        `<g id="b" class="mv" style="transform:translate(280px,364px)">${shadow(0, 2, 96)}<g id="look" class="nod">${me("think")}${HMM}</g></g><g id="p"></g>`,
      ),
    });
    m.querySelectorAll<HTMLElement>(".cards button").forEach(
      (b) =>
        (b.onclick = () => {
          if (v == b.dataset.v) return;
          const first = !v;
          v = b.dataset.v!;
          design[s.id] = v;
          m.querySelectorAll(".cards button").forEach((o) => o.setAttribute("aria-pressed", String(o == b)));
          if (first) $("#look", m).innerHTML = me("base");
          $("#b", m).style.transform = "translate(150px,364px)";
          $("#p", m).innerHTML = bubble(pick(s).art);
          if (first) {
            $(".act", m).innerHTML = `<button class="b k go">${label}</button>`;
            $(".act button", m).onclick = () => after(i);
          }
        }),
    );
  }
  function fail(s: GameStep) {
    const c = pick(s),
      i = steps.indexOf(s);
    G.color(FAILC);
    G.pips(0);
    G.right("");
    const m = G.show({
      q: c.fail!,
      sub: c.why,
      art: svg(
        560,
        400,
        c.scene?.() ??
          `${shadow(150, 366, 96)}<g transform="translate(150 364)">${me("oops")}</g><g class="pop"><rect x="318" y="96" width="222" height="164" rx="40" fill="#fff"/><g transform="translate(339 109) scale(1.5)">${c.art}</g></g>`,
      ),
      act: `<button class="b k">다시 고르기</button>`,
    });
    $(".act button", m).onclick = () => {
      before[s.id] = design[s.id];
      fix = s.id;
      choose(i);
    };
  }
  return {
    enter,
    reset,
    get tries() {
      return tries;
    },
  };
}
/** 말 한 줄과 그림 하나로 된 이야기 장면 */
export const story = (G: Stage, o: Screen, next: () => void) => {
  const m = G.show({ act: NEXT, ...o });
  $(".act .k", m).onclick = next;
  return m;
};
