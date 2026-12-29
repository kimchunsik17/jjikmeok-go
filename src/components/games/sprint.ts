import { BOSS_SAYS, STEPS, WORDS } from "@/data/sprint";
import { BOSS, CODE, FLOW, HELPER, I, preload, RAYS, S, sangenie, shadow, STAND, standing, svg, T, TELL } from "./art";
import { $, Game, Play, story, WINC, withTerms, type GameStep, type RunOptions } from "./engine";
import { runner } from "./runner";
import { share } from "./share";

/* ---------- 카드 그림(120×90) ---------- */
const HERO = (x: number, y: number, k = 1, c = "#ffcf33") =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-8 0v8M8 0v8" ${S(5)}/><rect x="-19" y="-34" width="38" height="36" rx="12" fill="${c}" ${S(5)}/><path d="M1-22v7M11-22v7" ${S(4.5)}/></g>`;
const BX = (x: number, y: number, w = 30) =>
  `<rect x="${x}" y="${y - w}" width="${w}" height="${w}" rx="6" fill="#ff8f6b" ${S(5)}/><path d="M${x} ${y - w / 2}h${w}" ${S(4)}/>`;
const MAN = (x: number, y: number, c: string, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-17 26q0-26 17-26t17 26z" fill="${c}" ${S(5)}/><circle cy="-10" r="12" fill="#ffe3cf" ${S(5)}/></g>`;
const LINE = (x: number, y: number, w: number) => `<path d="M${x} ${y}h${w}" ${S(5)}/>`;
/** 카드 그림. 이름은 자료의 카드(v)와 같다 */
const A: Record<string, string> = {
  all: MAN(26, 48, "#bcdcff") + MAN(94, 48, "#b4ecd6") + MAN(60, 54, "#ffcf33", 1.1),
  student:
    MAN(38, 50, "#bcdcff", 1.15) +
    `<circle cx="86" cy="42" r="22" fill="#fff" ${S(5)}/><path d="M86 42V20A22 22 0 0 1 107 36z" fill="#ff8f6b"/><path d="M86 28v14l10 6" ${S(5)}/>`,
  ai: `<rect x="24" y="14" width="72" height="56" rx="18" fill="#fff" ${S(5)}/><rect x="34" y="24" width="52" height="36" rx="10" fill="${I}"/>${T(60, 51, "?", 27, "#ffcf33")}<path d="M48 70v10h24V70" ${S(5)}/>`,
  easy: `<circle cx="60" cy="45" r="33" fill="#ffcf33" ${S(5)}/><path d="M48 38v5M72 38v5M44 54q16 15 32 0" ${S(5)}/>`,
  copy: `<rect x="16" y="22" width="56" height="42" rx="10" fill="#d9cffa" ${S(5)}/><rect x="48" y="30" width="56" height="42" rx="10" fill="#d9cffa" ${S(5)}/>${HERO(76, 62, 0.55, "#fff")}`,
  space: `<rect x="14" y="52" width="92" height="28" rx="9" fill="#fff" ${S(5)}/><path d="M42 64v5h36v-5" ${S(4.5)}/><path d="M60 40V12M49 23l11-12 11 12" ${S(6)}/>`,
  fast: `<path d="M66 8L34 48h22l-6 34 36-44H62z" fill="#ffcf33" ${S(5)}/><path d="M12 30h16M8 48h14M14 66h18" ${S(5)}/>`,
  later: `<path d="M34 62a20 20 0 0 1 0-40 28 28 0 0 1 52-2 21 21 0 0 1 2 42z" fill="#fff" ${S(5)}/><circle cx="28" cy="76" r="5" fill="#fff" ${S(4)}/>${T(60, 54, "···", 30)}`,
  daily: `<rect x="16" y="14" width="88" height="66" rx="12" fill="#fff" ${S(5)}/><path d="M16 34h88" ${S(5)}/><path d="M36 8v12M84 8v12" ${S(6)}/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${25 + i * 15}" y="44" width="10" height="${26}" rx="4" fill="${["#ff8f6b", "#ffcf33", "#43c593", "#bcdcff", "#b7a5f5"][i]}"/>`).join("")}`,
  once: `${BX(16, 80, 34)}${BX(54, 80, 34)}${BX(34, 46, 34)}<path d="M88 40l12-10M94 54h14M80 26l6-14" ${S(5)}/>`,
  core: `<path d="M8 80h104" ${S(5)}/>${BX(48, 78, 26)}<path class="draw" pathLength="1" d="M22 58Q60-10 98 58" ${S(5)}/>${HERO(60, 32, 0.72)}`,
  deco: `<g fill="#ff9fb2" ${S(4.5)}><circle cx="42" cy="22" r="11"/><circle cx="26" cy="36" r="11"/><circle cx="58" cy="36" r="11"/><circle cx="33" cy="54" r="11"/><circle cx="51" cy="54" r="11"/></g><circle cx="42" cy="40" r="9" fill="#ffcf33" ${S(4.5)}/><path d="M90 42l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2z" fill="#ffcf33" ${S(4.5)}/>`,
  vague: `<path d="M60 10l44 70H16z" fill="#ffcf33" ${S(5)}/><path d="M60 34v20M60 67v1" ${S(7)}/>`,
  redo: `<path d="M34 28h52l-5 52H39z" fill="#fff" ${S(5)}/><path d="M26 28h68M50 28v-9h20v9M52 42v24M68 42v24" ${S(5)}/>`,
  clear: `<rect x="10" y="12" width="100" height="66" rx="14" fill="#fff" ${S(5)}/><path d="M28 60V34M20 42l8-9 8 9" ${S(5)}/><path d="M56 60V34M48 42l8-9 8 9" stroke="#ff5a4d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M80 46l7 9 14-19" stroke="#2f9e72" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
};

/** 신입 개발자 산지니: AI에게 시키는 말을 골라 10일 동안 점프 게임을 만든다 */
export function start(root: HTMLElement, signal: AbortSignal) {
  const words = withTerms(WORDS);
  preload("sangenie", "boss");

  const C = "#ffdccf",
    G = Game({ root, signal, color: C });
  const steps: GameStep[] = STEPS.map((s) => ({
    ...s,
    q: words(s.q),
    sub: words(s.sub),
    cards: s.cards.map((c) => ({ ...c, art: A[c.v] })),
  }));
  steps[4].intro = bugScene;

  const P = Play({ G, color: C, steps, me: standing, run, win, go: "게임 켜 보기" });

  /* ---------- 이야기 ---------- */
  const DESK = (x: number, y: number, inner: string) =>
    `<path d="M${x - 26} ${y + 112}h52l8 30h-68z" fill="#fff" ${S()}/><rect x="${x - 110}" y="${y - 32}" width="220" height="146" rx="18" fill="${I}" ${S()}/><rect x="${x - 96}" y="${y - 18}" width="192" height="118" rx="8" fill="#bcdcff"/>${inner}`;
  const MINI = (x: number, y: number) =>
    `<path d="M${x - 96} ${y + 76}h192v16q0 8-8 8h-176q-8 0-8-8z" fill="#43c593"/>${BX(x + 22, y + 76, 28)}<g class="hop">${HERO(x - 34, y + 66, 1)}</g>`;
  function title() {
    P.reset();
    G.color(C);
    G.pips(0);
    const m = story(
      G,
      {
        q: "신입 개발자 산지니",
        big: true,
        art: svg(
          560,
          400,
          `${shadow(280, 370, 230)}<g transform="translate(20 138)" class="n"><g class="nod">${sangenie("cheer")}</g></g>${DESK(400, 224, MINI(400, 224))}`,
        ),
        act: `<button class="b k">시작하기</button>`,
      },
      first,
    );
  }
  function first() {
    story(
      G,
      {
        q: "10일 안에 게임을 만들어 오게!",
        sub: "게임 회사 첫 출근 날, 부장님이 일을 줬어요.",
        art: svg(
          560,
          400,
          `${shadow(150, 368, 96)}${shadow(410, 368, 96)}<g transform="translate(290 138)">${BOSS()}</g><g transform="translate(28 138)">${sangenie("oops")}</g><g class="pop"><rect x="218" y="16" width="124" height="108" rx="16" fill="#fff" ${S()}/><path d="M218 46h124" ${S()}/><path d="M250 8v18M310 8v18" ${S(7)}/>${T(280, 104, "D-10", 36)}</g>`,
        ),
      },
      about,
    );
  }
  /* 프롬프트: 말하면, AI가 만든다 */
  function about() {
    story(
      G,
      {
        q: "게임은 AI와 함께 만들어요",
        sub: words(`AI에게 시키는 말을 {prompt}라고 해요.`),
        art: FLOW([
          [TELL("누르면 점프하는|게임을 만들어 줘") + STAND(sangenie(), 0.54), "내가 말하면"],
          [HELPER("on", CODE), "AI가 만들고"],
          [`${RAYS}<g transform="translate(15 78) scale(.68)">${DESK(110, 32, MINI(110, 32))}</g>`, "게임이 돼요"],
        ]),
      },
      () => P.enter(0),
    );
  }
  function bugScene(next: () => void) {
    story(
      G,
      {
        q: "앗, 캐릭터가 안 내려와요!",
        sub: words(`점프를 두 번 누르면 생기는 {bug}예요.`),
        art: svg(
          560,
          400,
          `<clipPath id="scr"><rect x="86" y="26" width="388" height="290" rx="14"/></clipPath><path d="M236 330h88l12 50H224z" fill="#fff" ${S()}/><rect x="66" y="8" width="428" height="326" rx="28" fill="${I}"/><g clip-path="url(#scr)"><rect x="86" y="26" width="388" height="290" fill="#bcdcff"/><rect x="86" y="262" width="388" height="60" fill="#43c593"/><path d="M80 262h400" ${S()}/>${BX(360, 260, 46)}<g class="fly">${HERO(210, 246, 1.6)}</g></g>`,
        ),
      },
      next,
    );
  }

  function run({ wrong, done }: RunOptions) {
    const m = G.show({
        q: "<span class='sr'>부장님이 게임을 해 보고 있어요</span>",
        art: `<canvas role="img" aria-label="고른 대로 만들어진 점프 게임"></canvas>`,
        act: `<span class="say" role="status">부장님: 어디 한번 해 볼까?</span>`,
      }),
      say = (t: string) => {
        if (m.isConnected) $(".say", m).textContent = "부장님: " + t;
      };
    setTimeout(() => say(wrong ? BOSS_SAYS[wrong.v] : "오, 잘 뛰는군! 재미있어!"), 2100);
    runner($<HTMLCanvasElement>("canvas", m), { bug: wrong?.v, over: done });
  }
  function win() {
    const m = G.show({
      q: "출시 성공!",
      big: true,
      art: svg(
        560,
        400,
        `${shadow(280, 370, 230)}<g transform="translate(296 138)">${BOSS("cheer")}</g><g transform="translate(24 138)"><g class="hop">${sangenie("cheer")}</g></g>`,
      ),
      act: `<button class="b" id="re">다시 하기</button><button class="b" id="pl">완성한 게임 해 보기</button><button class="b" id="sh">결과 공유하기</button><a class="b k" href="/pbl/sprint">AI 스프린트 알아보기</a>`,
    });
    $("#re", m).onclick = title;
    $("#sh", m).onclick = () =>
      share({
        root,
        game: "신입 개발자 산지니",
        title: "출시 성공!",
        tries: P.tries,
        color: WINC,
        art: `${shadow(280, 370, 230)}<g transform="translate(296 138)">${BOSS("cheer")}</g><g transform="translate(24 138)">${sangenie("cheer")}</g>`,
      });
    $("#pl", m).onclick = () => arcade();
  }
  /** 다 만든 게임을 직접 해 본다 */
  function arcade() {
    G.color(C);
    const m = G.show({
        q: "누르면 점프!",
        sub: "스페이스바를 누르거나 화면을 눌러 보세요.",
        art: `<canvas class="on" tabindex="0" role="img" aria-label="점프 게임. 스페이스바로 점프해요."></canvas>`,
        act: `<button class="b k">그만하기</button>`,
      }),
      cv = $<HTMLCanvasElement>("canvas", m);
    const g = runner(cv, {
      play: true,
      over(s) {
        if (!m.isConnected) return;
        $("h1", m).textContent = s ? `${s}개를 넘었어요!` : "앗, 부딪혔어요!";
        $(".sub", m).textContent = "";
        $(".act", m).innerHTML = `<button class="b">그만하기</button><button class="b k">한 번 더</button>`;
        $(".act .b", m).onclick = quit;
        $(".act .k", m).onclick = arcade;
        $(".act .k", m).focus();
      },
    });
    const quit = () => {
      G.color(WINC);
      win();
    };
    cv.onpointerdown = g.jump;
    cv.onkeydown = (e) => {
      if (e.key == " " || e.key == "ArrowUp") {
        e.preventDefault();
        g.jump();
      }
    };
    cv.focus();
    $(".act .k", m).onclick = quit;
  }
  title();
}
