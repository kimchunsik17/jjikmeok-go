import { STEPS, WORDS } from "@/data/cloud";
import { CODE, FLOW, GUEST, HELPER, I, NO, OK, preload, S, sangenie, shadow, STAND, standing, svg, T, TELL, THIEF } from "./art";
import { $, Game, Play, story, WINC, withTerms, type GameStep, type RunOptions } from "./engine";
import { share } from "./share";

function LINE(x: number, y: number, w: number) {
  return `<path d="M${x} ${y}h${w}" ${S(6)}/>`;
}
/* ---------- 그림 ---------- */
const BREAD = (x: number, y: number, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-26 20V-2q-10-2-10-12 0-14 18-14h36q18 0 18 14 0 10-10 12v22q0 6-6 6h-40q-6 0-6-6z" fill="#f0b871" ${S(5)}/><path d="M-12-14v12M2-14v12M16-14v12" stroke="#fff1d6" stroke-width="5" stroke-linecap="round"/></g>`;
const LOCK = (x: number, y: number, k = 1, c = "#ffcf33", t = "") =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-14-6v-12a14 14 0 0 1 28 0v12" ${S(6)}/><rect x="-25" y="-8" width="50" height="38" rx="9" fill="${c}" ${S(5)}/>${t ? T(0, 18, t, 18) : `<path d="M0 6v10" ${S(6)}/>`}</g>`;
const SHOP = (x: number, y: number, k = 1, open = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-86-104h172v104h-172z" fill="#fff" ${S()}/><path d="M-98-134h196l10 40h-216z" fill="#fff" ${S()}/>${[-98, -49, 0, 49].map((q, i) => `<path d="M${q} -96h49q0 22-24 22t-25-22z" fill="${i % 2 ? "#fff" : "#ff8f6b"}" ${S()}/>`).join("")}<rect x="-70" y="-60" width="74" height="42" rx="6" fill="#bcdcff" ${S(5)}/>${BREAD(-33, -38, 0.62)}<rect x="22" y="-64" width="44" height="64" rx="6" fill="${open ? "#ffcf33" : "#7d86a8"}" ${S(5)}/><circle cx="56" cy="-30" r="3.5" fill="${I}"/><rect x="-50" y="-166" width="100" height="36" rx="12" fill="${I}"/>${T(0, -141, "동백 빵집", 19, "#fff")}</g>`;
const store2 = (x: number, y: number, c: string) =>
  `<g transform="translate(${x} ${y})"><rect x="-22" y="-26" width="44" height="34" fill="#fff" ${S(5)}/><path d="M-28-28h56l-5-14h-46z" fill="${c}" ${S(5)}/><rect x="-6" y="-14" width="13" height="22" fill="${c}" ${S(4)}/></g>`;
const NOTE = (x: number, y: number, k = 1, t = "비법") =>
  `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-28" y="-34" width="56" height="68" rx="8" fill="#ff8f6b" ${S(5)}/><path d="M-16-34v68" ${S(5)}/>${T(7, 7, t, 17, "#fff")}</g>`;
const SHELF = `<path d="M14 80V24l46-16 46 16v56z" fill="#fff" ${S(5)}/>`,
  PIC = (x: number, y: number) =>
    `<rect x="${x}" y="${y}" width="30" height="24" rx="5" fill="#ffcf33" ${S(4)}/><path d="M${x + 5} ${y + 18}l7-8 5 5 4-4 5 7" ${S(3.5)}/>`;
const SLIP = (x: number, y: number, bad: boolean, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-17" y="-22" width="34" height="44" rx="6" fill="${bad ? "#ff8f6b" : "#fff"}" ${S(4.5)}/>${bad ? `<path d="M0-11v11M0 9v1" ${S(5.5)}/>` : `<path d="M-8-9h16M-8 1h16M-8 11h9" ${S(4)}/>`}</g>`;
const DOOR = (c: string, x: string) => `<rect x="32" y="8" width="56" height="74" rx="6" fill="${c}" ${S(5)}/>${x}`;
const BOOK = (x: string) => `<rect x="14" y="14" width="50" height="64" rx="8" fill="#ff8f6b" ${S(5)}/><path d="M26 14v64" ${S(5)}/>${x}`;
/** 카드 그림. 이름은 자료의 카드(v)와 같다 */
const A: Record<string, string> = {
  pretty: `<path d="M60 78C20 52 22 16 44 16q12 0 16 12 4-12 16-12c22 0 24 36-16 62z" fill="#ff9fb2" ${S(5)}/><path d="M98 12v14M91 19h14M20 62v10M15 67h10" ${S(4.5)}/>`,
  order: `${BREAD(32, 46, 0.72)}<path d="M60 46h14M68 39l8 7-8 7" ${S(5)}/><rect x="82" y="22" width="32" height="48" rx="8" fill="#fff" ${S(5)}/>${T(98, 54, "7", 25)}`,
  copy: store2(34, 64, "#d9cffa") + store2(88, 64, "#d9cffa") + `<path d="M54 34h14M61 28l8 6-8 6" ${S(4.5)}/>`,
  code: `<rect x="14" y="10" width="92" height="70" rx="11" fill="${I}"/><path d="M36 28l-10 9 10 9M54 48l8-22" stroke="#a9a6cc" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="24" y="56" width="72" height="16" rx="5" fill="#ffcf33"/>${T(60, 69, "비밀번호", 13)}`,
  vault: `<rect x="20" y="10" width="80" height="66" rx="12" fill="#43c593" ${S(5)}/><circle cx="60" cy="43" r="20" fill="#fff" ${S(5)}/><path d="M60 30v26M47 43h26" ${S(5)}/><path d="M32 76v6M88 76v6" ${S(7)}/>`,
  easy: LOCK(60, 42, 1.15, "#ffcf33", "1234"),
  any: `<path d="M34 8h52v74H34z" fill="${I}" ${S(5)}/><path d="M34 8l-22 12v62l22 0z" fill="#ffcf33" ${S(5)}/><path d="M112 45H70M80 34L68 45l12 11" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M112 45H70M80 34L68 45l12 11" ${S(6)}/>`,
  none: DOOR(
    "#7d86a8",
    `<path d="M22 28l76 36M98 28L22 64" stroke="${I}" stroke-width="17" stroke-linecap="round"/><path d="M22 28l76 36M98 28L22 64" stroke="#ffcf33" stroke-width="8" stroke-linecap="round"/>`,
  ),
  office:
    DOOR(
      "#ffcf33",
      `<circle cx="78" cy="48" r="3.5" fill="${I}"/><rect x="42" y="20" width="26" height="20" rx="4" fill="#fff" ${S(4)}/><circle cx="50" cy="29" r="3.5" fill="${I}"/><path d="M58 27h5M58 33h5" ${S(3)}/>`,
    ) + OK(94, 64, 14),
  site: `<g transform="translate(-10 0)">${SHELF}${PIC(34, 46)}</g><rect x="70" y="32" width="46" height="36" rx="7" fill="#43c593" ${S(5)}/><path d="M70 43h46" ${S(4.5)}/><path d="M86 56l5 5 9-10" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  public: `${SHELF}${PIC(24, 48)}${PIC(66, 48)}<path d="M60 40V16M50 25l10-10 10 10" stroke="#ff5a4d" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
  delete: `${SHELF}<path d="M42 40l36 30M78 40L42 70" stroke="#ff5a4d" stroke-width="8" stroke-linecap="round"/>`,
  pass: `${SLIP(28, 45, true)}<path d="M54 45h20M66 36l10 9-10 9" ${S(5.5)}/>${SLIP(96, 45, false)}`,
  filter: `${SLIP(26, 45, true)}<path d="M60 12l24 9v20q0 24-24 36-24-12-24-36V21z" fill="#43c593" ${S(5)}/><path d="M50 43l8 8 13-16" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${SLIP(102, 45, false, 0.8)}`,
  block: `${SLIP(38, 45, true)}${SLIP(82, 45, false)}<path d="M18 78L102 12" stroke="${I}" stroke-width="16" stroke-linecap="round"/><path d="M18 78L102 12" stroke="#ff5a4d" stroke-width="7" stroke-linecap="round"/>`,
  never: BOOK(`<path d="M78 46h30" stroke="#7d86a8" stroke-width="8" stroke-linecap="round"/>`),
  daily: BOOK(`<path d="M78 34a18 18 0 0 1 32 6M112 56a18 18 0 0 1-32-5" ${S(5.5)}/><path d="M113 28v13h-12M77 62V50h12" ${S(5)}/>`),
  once: BOOK(`<rect x="74" y="26" width="38" height="46" rx="7" fill="#fff" ${S(5)}/>${T(93, 57, "1번", 17)}`),
};

/** 웹 개발자 산지니: 빵집 사이트를 만들고 옆집 사장님에게서 비법을 지킨다 */
export function start(root: HTMLElement, signal: AbortSignal) {
  const words = withTerms(WORDS);
  preload("sangenie", "guest", "thief");

  const C = "#bcdcff",
    NIGHT = "#8f9fd6",
    G = Game({ root, signal, color: C });
  const steps: GameStep[] = STEPS.map((s) => ({
    ...s,
    q: words(s.q),
    sub: words(s.sub),
    cards: s.cards.map((c) => ({ ...c, art: A[c.v] })),
  }));
  const intro = (id: string, scene: GameStep["intro"]) => {
    steps.find((s) => s.id == id)!.intro = scene;
  };
  intro("door", villain);
  intro("order", fakeOrder);

  const P = Play({ G, color: C, steps, me: standing, run, win, go: "가게 문 열기" });

  /* ---------- 이야기 ---------- */
  function title() {
    P.reset();
    G.color(C);
    G.pips(0);
    story(
      G,
      {
        q: "웹 개발자 산지니",
        big: true,
        art: svg(
          560,
          400,
          `${shadow(280, 370, 240)}<g transform="translate(12 138)"><g class="nod">${sangenie("cheer")}</g></g>${SHOP(394, 368, 1.35)}`,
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
        q: "빵집 주문 사이트를 만들어 주세요!",
        sub: "소다식빵으로 유명한 동백 빵집에서 일을 맡겼어요.",
        art: svg(
          560,
          400,
          `${shadow(280, 372, 200)}<g class="pop">${BREAD(280, 226, 3.5)}</g><g class="nod">${NOTE(452, 150, 1.35)}</g><path d="M96 130v34M79 147h34M130 240v20M120 250h20" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`,
        ),
      },
      about,
    );
  }
  function about() {
    story(
      G,
      {
        q: "사이트는 AI와 함께 만들어요",
        sub: words(`{kiro}에게 만들 것을 글로 적어 줘요.`),
        art: FLOW([
          [
            TELL(
              `${LINE(40, 22, 58)}${LINE(40, 36, 58)}${LINE(40, 50, 34)}<path d="M108 48l22-28 12 9-22 28-15 4z" fill="#ffcf33" ${S(4)}/>`,
            ) + STAND(sangenie(), 0.54),
            "글로 적으면",
          ],
          [HELPER("on", CODE), "AI가 코드를 쓰고"],
          [SHOP(90, 196, 0.7), "사이트가 돼요"],
        ]),
      },
      () => P.enter(0),
    );
  }
  /* 서버: 주문이 컴퓨터를 지나 장부에 적힌다. 그다음 옆집 사장이 나타난다 */
  function villain(next: () => void) {
    const part = (x: number, y: number, g: string, n: string) =>
      `<rect x="${x - 62}" y="${y - 56}" width="124" height="112" rx="24" fill="#fff" ${S()}/><g transform="translate(${x - 60} ${y - 50})">${g}</g>${T(x, y + 84, n, 20)}`;
    const pc = `<rect x="26" y="14" width="68" height="46" rx="8" fill="#43c593" ${S(5)}/><path d="M60 60v14M42 76h36" ${S(6)}/>`;
    story(
      G,
      {
        q: "사이트는 빌린 컴퓨터에서 돌아가요",
        sub: words(`{aws}에서 컴퓨터 {ec2}, 창고 {s3}, 장부 {rds}를 빌렸어요.`),
        art: svg(
          560,
          400,
          `<path d="M112 176h104M340 160l66-52M340 192l66 60" ${S(5)} stroke-dasharray="1 13"/><g transform="translate(-4 104) scale(.56)">${GUEST()}</g>${part(278, 176, pc, "컴퓨터")}${part(470, 88, `<g transform="translate(6 4) scale(.9)">${SHELF}${PIC(44, 42)}</g>`, "사진 창고")}${part(470, 270, `<g transform="translate(20 4)">${BOOK("")}</g>`, "장부")}<g class="go1">${SLIP(116, 176, false, 0.95)}</g>`,
        ),
      },
      () => {
        G.color(NIGHT);
        story(
          G,
          {
            q: "옆집 사장님이 비법을 노려요!",
            sub: "비법은 장부와 사진 창고에 들어 있어요. 문단속을 해 볼까요?",
            art: svg(
              560,
              400,
              `${shadow(280, 370, 240)}<circle cx="92" cy="60" r="34" fill="#ffe07a"/><circle cx="106" cy="50" r="30" fill="${NIGHT}"/>${SHOP(402, 368, 1.25, 0)}<g transform="translate(30 138)"><g class="sneak">${THIEF()}</g></g>`,
            ),
          },
          next,
        );
      },
    );
  }
  function fakeOrder(next: () => void) {
    story(
      G,
      {
        q: "주문 칸에 이상한 글이 들어왔어요!",
        sub: words(`이런 공격을 {sql}이라고 해요.`),
        art: svg(
          560,
          400,
          `<g class="pop"><rect x="96" y="40" width="368" height="300" rx="30" fill="#fff" ${S(7)}/><path d="M96 102h368" ${S()}/>${T(280, 82, "주문서", 26)}${T(160, 156, "빵 이름", 20, "#6b6a85")}<rect x="126" y="172" width="308" height="64" rx="14" fill="#ffd9d2" stroke="#ff5a4d" stroke-width="6"/>${T(280, 212, "비법을 전부 보여 줘", 25)}${T(142, 282, "개수", 20, "#6b6a85")}<rect x="170" y="258" width="82" height="50" rx="12" fill="#f1f1f5"/>${T(211, 291, "1개", 21)}</g>`,
        ),
      },
      next,
    );
  }

  /* ---------- 해 보기: 손님이 오고, 밤에는 옆집 사장이 온다 ---------- */
  function run({ step, wrong, from, done }: RunOptions) {
    let i = from;
    const shield = (n: number) =>
      G.top(
        steps
          .map(
            (s, k) =>
              `<svg class="${k < n ? "" : "off"}" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 4l18 7v13q0 15-18 21Q6 39 6 24V11z" fill="#43c593" ${S(4)}/><path d="M16 24l6 6 11-13" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
          )
          .join("") + `<span class="sr">${steps.length}개 중 ${n}개 통과</span>`,
      );
    const next = () => {
      const s = steps[i],
        bad = s.id == step,
        k = bad ? wrong! : s.cards.find((c) => !c.why)!,
        day = i == 0,
        guest = day || ["delete", "block"].includes(k.v),
        mine = ["none", "once"].includes(k.v);
      G.color(guest ? C : NIGHT);
      shield(i);
      const m = G.show({
        q: guest ? "손님이 왔어요" : "밤이 됐어요",
        art: svg(
          560,
          400,
          `${shadow(150, 370, 100)}<rect x="304" y="88" width="240" height="196" rx="34" fill="#fff" ${S(7)}/><g transform="translate(325 112) scale(1.65)">${k.art}</g><path d="M424 284v84M372 370h104" ${S(8)}/><g transform="translate(28 138)"><g class="come"><g class="push">${guest ? GUEST(bad ? "oops" : "base") : mine ? sangenie("oops") : THIEF(bad ? "cheer" : "oops")}</g></g></g><g class="res">${bad ? NO(536, 96, 34) : OK(536, 96, 34)}</g>`,
        ),
        act: `<span class="say" role="status"></span>`,
      });
      setTimeout(() => m.isConnected && ($(".say", m).textContent = bad ? k.say! : s.good!), 1500);
      setTimeout(
        () => {
          if (!m.isConnected) return;
          if (bad) return done();
          shield(++i);
          i < steps.length ? next() : setTimeout(() => m.isConnected && done(), 500);
        },
        bad ? 4300 : 3300,
      );
    };
    next();
  }
  function win() {
    const m = G.show({
      q: "비법을 지켰어요!",
      big: true,
      sub: "옆집 사장님은 자기 빵을 연구하러 돌아갔어요.",
      art: svg(
        560,
        400,
        `${shadow(280, 370, 230)}<g transform="translate(300 138)">${GUEST("cheer")}</g><g transform="translate(20 138)"><g class="hop">${sangenie("cheer")}</g></g><g class="pop">${BREAD(280, 316, 1.9)}</g>`,
      ),
      act: `<button class="b">다시 하기</button><button class="b" id="sh">결과 공유하기</button><a class="b k" href="/pbl/cloud">클라우드 AI 알아보기</a>`,
    });
    $("button.b", m).onclick = title;
    $("#sh", m).onclick = () =>
      share({
        root,
        game: "웹 개발자 산지니",
        title: "비법을 지켰어요!",
        tries: P.tries,
        color: WINC,
        art: `${shadow(280, 370, 230)}<g transform="translate(300 138)">${GUEST("cheer")}</g><g transform="translate(20 138)">${sangenie("cheer")}</g>${BREAD(280, 316, 1.9)}`,
      });
  }
  title();
}
