import { ANSWERS, DOCS, QUESTION, ROWS, STEPS, WORDS } from "@/data/repair";
import { judgeCuts, judgeDocs } from "@/lib/play";
import { chatbot, FLOW, HELPER, I, NO, preload, S, sangenie, SAYBOX, shadow, STAND, svg, T, TELL, type Face, type Pose } from "./art";
import { $, Game, Play, story, WINC, withTerms, type GameStep, type RunOptions } from "./engine";
import { share } from "./share";

/* ---------- 카드 그림(120×90) ---------- */
const DOC = (x: number, y: number, c = "#fff", k = 1, in_ = "") =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-24-32h34l16 16v48h-50z" fill="${c}" ${S(5)}/><path d="M10-32v16h16" ${S(4.5)}/>${in_ || `<path d="M-13-6h26M-13 6h26M-13 18h16" ${S(4.5)}/>`}</g>`;
const LENS = (x: number, y: number, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><circle r="17" fill="#cfe8ff" ${S(5.5)}/><path d="M13 13l15 15" ${S(8)}/></g>`;
const PIECE = (x: number, y: number, c: string) =>
  `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" rx="7" fill="${c}" ${S(4.5)}/>`;
const TALK = (x: string, c = "#fff") =>
  `<path d="M14 14h92q8 0 8 8v36q0 8-8 8H50L32 80V66H14q-8 0-8-8V22q0-8 8-8z" fill="${c}" ${S(5)}/>${x}`;
/** 카드 그림. 이름은 자료의 카드(v)와 같다 */
const A: Record<string, string> = {
  bold: TALK(T(60, 53, "!!!", 36), "#ffcf33"),
  search: DOC(50, 46) + LENS(76, 56),
  smart: `<path d="M60 12c30 0 44 16 44 34S88 78 60 78 16 64 16 46s14-34 44-34z" fill="#ff9fb2" ${S(5)}/><path d="M60 12v66M38 30q10 4 8 16M82 30q-10 4-8 16M34 58q10-6 18 2M86 58q-10-6-18 2" ${S(4.5)}/>`,
  one: PIECE(60, 45, "#43c593"),
  three: PIECE(26, 45, "#43c593") + PIECE(60, 45, "#ffcf33") + PIECE(94, 45, "#bcdcff"),
  every: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
    .map((i) =>
      PIECE(18 + (i % 5) * 21, 30 + ((i / 5) | 0) * 28 + (i % 2) * 5, ["#43c593", "#ffcf33", "#bcdcff", "#ff9fb2", "#d9cffa"][i % 5]),
    )
    .join(""),
  guess: TALK(
    `<path d="M60 26l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffcf33" ${S(4)}/><path d="M26 32v14M19 39h14M94 32v14M87 39h14" ${S(4)}/>`,
    "#ffd9e0",
  ),
  unknown: TALK(T(60, 49, "몰라요", 25)),
  long: TALK(`<path d="M22 28h76M22 40h76M22 52h52" ${S(5)}/>`),
};
const DOCART: Record<string, string> = {
  now: DOC(
    60,
    46,
    "#fff",
    1.05,
    `<path d="M-13-4h26M-13 8h26M-13 20h16" ${S(4.5)}/><rect x="-2" y="20" width="50" height="23" rx="8" fill="#bcdcff" ${S(4.5)}/>${T(23, 37, "2026", 15)}`,
  ),
  old: DOC(
    60,
    46,
    "#ead9b5",
    1.05,
    `<path d="M-13-4h26M-13 8h26M-13 20h10" stroke="#9c8a62" stroke-width="4.5" stroke-linecap="round"/><circle cx="24" cy="30" r="14" fill="#fff" ${S(4.5)}/><path d="M24 22v8l6 4" ${S(4.5)}/>`,
  ),
  club: DOC(
    60,
    46,
    "#ffd9e0",
    1.05,
    `<circle cx="-8" cy="16" r="6" fill="${I}"/><circle cx="10" cy="11" r="6" fill="${I}"/><path d="M-3 16V-6l18-5v22" ${S(5)}/>`,
  ),
  menu: DOC(60, 46, "#ffeaa8", 1.05, `<path d="M-12-14v11q0 6 5 6t5-6v-11M-7-14v38M12-14v38M12-14q-9 4-9 16h9" ${S(4.5)}/>`),
};

/** RAG 수리소: 엉뚱하게 답하는 챗봇이 자료를 찾아보고 답하게 고친다 */
export function start(root: HTMLElement, signal: AbortSignal) {
  const words = withTerms(WORDS);
  preload("sangenie");

  const C = "#b4ecd6",
    G = Game({ root, signal, color: C });
  const said = (f: Face, v: string) => () =>
    `${shadow(140, 366, 92)}<g transform="translate(140 364)">${chatbot(f)}</g>${SAYBOX(268, 96, 280, 176, ANSWERS[v], "l", 24)}`;
  const steps: GameStep[] = STEPS.map((s) => ({
    ...s,
    q: words(s.q),
    sub: words(s.sub),
    cards: s.cards.map((c) => ({ ...c, art: A[c.v] ?? "", scene: said(c.face ?? "sad", c.v) })),
  }));
  const step = (id: string) => steps.find((s) => s.id == id)!;
  step("docs").hands = docs;
  step("cut").hands = cut;
  step("rule").intro = lie;

  const me = (p: Pose) => chatbot(p == "oops" ? "sad" : p == "think" ? "think" : "on");
  const P = Play({ G, color: C, steps, me, run, win, go: "다시 물어보기" });

  /* ---------- 이야기 ---------- */
  const WRENCH = (x: number, y: number, k = 1) =>
    `<g transform="translate(${x} ${y}) scale(${k}) rotate(35)"><path d="M-9 60V8q-17-7-17-25 0-14 11-21v22h30v-22q11 7 11 21 0 18-17 25v52q0 9-9 9t-9-9z" fill="#ffcf33" ${S(5)}/></g>`;
  function title() {
    P.reset();
    G.color(C);
    G.pips(0);
    story(
      G,
      {
        q: "RAG 수리소",
        big: true,
        art: svg(
          560,
          400,
          `${shadow(280, 370, 230)}<g transform="translate(22 138)"><g class="nod">${sangenie("cheer")}</g></g>${WRENCH(262, 226, 0.95)}<g transform="translate(424 366) scale(1.12)">${chatbot("dizzy")}</g><path d="M524 92l22-18M536 128h26M500 66l8-24" ${S(7)}/>`,
        ),
        act: `<button class="b k">시작하기</button>`,
      },
      broken,
    );
  }
  function broken() {
    story(
      G,
      {
        q: "챗봇이 엉뚱하게 답해요!",
        sub: "NVIDIA 딥러닝 PBL을 물어봤는데 짐작으로 답했어요.",
        art: svg(
          560,
          400,
          `${shadow(120, 370, 84)}${shadow(436, 370, 84)}<g transform="translate(18 162) scale(.88)">${sangenie("oops")}</g><g transform="translate(436 366) scale(.9)">${chatbot("on")}</g>${SAYBOX(16, 20, 252, 104, QUESTION, "l", 22)}<g class="res">${SAYBOX(292, 20, 252, 104, ANSWERS.first, "r", 22)}</g>`,
        ),
      },
      about,
    );
  }
  function about() {
    story(
      G,
      {
        q: "자료를 찾아보고 답하게 고쳐 봐요",
        sub: words(`이 방법을 {rag}라고 해요.`),
        art: FLOW([
          [TELL("2학년도 돼?", 20) + STAND(sangenie(), 0.54), "질문을 받고"],
          [`${DOC(82, 112, "#fff", 2.1)}${LENS(122, 148, 1.5)}`, "자료를 찾아서"],
          [HELPER("joy", T(90, 41, "네, 돼요!", 20)), "읽고 답해요"],
        ]),
      },
      () => P.enter(0),
    );
  }
  function lie(next: () => void) {
    story(
      G,
      {
        q: "AI는 없는 말도 지어내요",
        sub: words(`이런 일을 {lie}이라고 해요.`),
        art: svg(
          560,
          400,
          `${shadow(150, 370, 92)}<g transform="translate(150 366)"><g class="nod">${chatbot("joy")}</g></g>${SAYBOX(272, 44, 270, 104, "간식도 줄걸요?", "l", 26)}<g class="res">${DOC(400, 264, "#fff", 1.7)}${NO(446, 316, 26)}</g>`,
        ),
      },
      next,
    );
  }

  /* ---------- 직접 만지는 퍼즐 둘 ---------- */
  function docs({ set }: { set: (v: string) => void }) {
    const s = step("docs"),
      on = new Set<string>();
    const m = G.show({
        q: s.q,
        hint: s.hint,
        art: `<div class="docs" role="group" aria-label="${s.q}">${DOCS.map(({ v, name, tag }) => `<button type="button" aria-pressed="false" data-v="${v}">${svg(120, 90, DOCART[v])}<span>${name}</span><small>${tag}</small></button>`).join("")}</div>`,
        act: `<button class="b k" disabled>이것만 남기기</button>`,
      }),
      go = $<HTMLButtonElement>(".act .k", m);
    m.querySelectorAll<HTMLElement>(".docs button").forEach(
      (b) =>
        (b.onclick = () => {
          const v = b.dataset.v!;
          if (!on.delete(v)) on.add(v);
          b.setAttribute("aria-pressed", String(on.has(v)));
          go.disabled = !on.size;
        }),
    );
    go.onclick = () => set(judgeDocs(on));
  }
  function cut({ set }: { set: (v: string) => void }) {
    const s = step("cut"),
      on = new Set<number>(),
      SC = svg(
        32,
        32,
        `<path d="M12 10l17 10M12 22l17-10" ${S(3.5)}/><circle cx="8" cy="8" r="5" fill="#fff" ${S(3.5)}/><circle cx="8" cy="24" r="5" fill="#fff" ${S(3.5)}/>`,
      );
    const m = G.show({
      q: s.q,
      sub: s.sub,
      hint: s.hint,
      art: `<ol class="strip">${ROWS.map(({ text, color, title }, i) => `<li><div class="r${title ? " h" : ""}" style="--k:${color}"><i></i>${text}</div>${i < ROWS.length - 1 ? `<button type="button" class="cut" aria-pressed="false" data-i="${i}" aria-label="‘${text}’ 아래 자르기">${SC}</button>` : ""}</li>`).join("")}</ol>`,
      act: `<button class="b k">다 잘랐어요</button>`,
    });
    const R = [...m.querySelectorAll(".r")],
      paint = () =>
        R.forEach((r, i) => {
          r.classList.toggle("t", i == 0 || on.has(i - 1));
          r.classList.toggle("e", i == ROWS.length - 1 || on.has(i));
        });
    paint();
    m.querySelectorAll<HTMLElement>(".cut").forEach(
      (b) =>
        (b.onclick = () => {
          const i = Number(b.dataset.i);
          if (!on.delete(i)) on.add(i);
          b.setAttribute("aria-pressed", String(on.has(i)));
          paint();
        }),
    );
    $(".act .k", m).onclick = () => set(judgeCuts(ROWS, on));
  }

  /* ---------- 다시 물어보기 ---------- */
  function run({ design, done }: RunOptions) {
    const look = design.look == "search",
      n = ({ one: 1, three: 3, every: 10 } as Record<string, number>)[design.topk];
    const m = G.show({
      q: "다시 물어봤어요",
      art: svg(
        560,
        400,
        `${shadow(280, 370, 96)}<g transform="translate(280 366)" id="bot">${chatbot("think")}</g><g id="l">${SAYBOX(2, 22, 226, 100, QUESTION, "l", 20)}</g><g id="r"></g>`,
      ),
      act: `<span class="say" role="status">질문 접수. 확인 중..</span>`,
    });
    const at = (ms: number, f: () => void) => setTimeout(() => m.isConnected && f(), ms),
      say = (t: string) => {
        $(".say", m).textContent = t;
      },
      r = (x: string) => {
        $("#r", m).innerHTML = x;
      };
    if (look) {
      at(1500, () => {
        say("자료 검색 중..");
        r(`<g class="fl">${DOC(466, 130, "#fff", 1.5)}${LENS(498, 160, 1.2)}</g>`);
      });
      at(3200, () => {
        say(`조각 ${n}개 발견. 읽는 중..`);
        r(`<g class="pop"><g transform="translate(376 62) scale(1.5)">${A[design.topk]}</g></g>`);
      });
    } else at(1500, () => say("찾아볼 자료 없음. 짐작하는 중.."));
    const t = look ? 5000 : 3300;
    at(t, () => {
      say("답변 완료!");
      $("#bot", m).innerHTML = chatbot("on");
      r(SAYBOX(388, 60, 168, 112, `<span class="dot3"><i></i><i></i><i></i></span>`, "r"));
    });
    at(t + 1300, done);
  }
  function win() {
    const m = G.show({
      q: "수리 완료!",
      big: true,
      art: svg(
        560,
        400,
        `${shadow(140, 370, 92)}<g transform="translate(140 366)"><g class="hop">${chatbot("joy")}</g></g>${SAYBOX(268, 56, 284, 190, `<span>${ANSWERS.good}</span>`, "l", 23)}<g transform="translate(372 254) scale(.5)">${sangenie("cheer")}</g>`,
      ),
      act: `<button class="b">다시 하기</button><button class="b" id="sh">결과 공유하기</button><a class="b k" href="/pbl/nvidia">NVIDIA 딥러닝 알아보기</a>`,
    });
    $("button.b", m).onclick = title;
    $("#sh", m).onclick = () =>
      share({
        root,
        game: "RAG 수리소",
        title: "수리 완료!",
        tries: P.tries,
        color: WINC,
        art: `${shadow(280, 370, 230)}<g transform="translate(26 138)">${sangenie("cheer")}</g><g transform="translate(410 366)">${chatbot("joy")}</g>`,
      });
  }
  title();
}
