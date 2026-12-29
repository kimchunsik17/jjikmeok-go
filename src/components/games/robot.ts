import {
  APPLES,
  BATTERY,
  DEFAULT_LAYOUT,
  FAIL_TEXT,
  ITEMS,
  ROBOT_SAYS,
  STEPS,
  W,
  WORDS,
  type Design,
  type DesignId,
  type ItemId,
  type Layout,
} from "@/data/robot";
import { canPlace, causes, makeHouse, simulate, type EndReason, type House, type Run } from "@/lib/robot";
import { APPLE, bubble, HOW, I, preload, PUT, S, sangenie, shadow, svg } from "./art";
import { $, Game, NEXT, withTerms } from "./engine";
import { CH, CW, OX, OY, paint, TH, TW, type Scene } from "./house";
import { share } from "./share";

/* ---------- 로봇(정면). 얼굴은 15×7 LED, 두뇌에 따라 모습이 달라진다 ---------- */
type Look = "on" | "blink" | "joy" | "sad" | "wow" | "off";
const LED: Record<Look, string[]> = {
  on: ["...............", "..###.....###..", "..###.....###..", "..###.....###..", "...............", ".....#...#.....", "......###......"],
  blink: [
    "...............",
    "...............",
    "...............",
    "..###.....###..",
    "...............",
    ".....#...#.....",
    "......###......",
  ],
  joy: [
    "...............",
    "...#.......#...",
    "..#.#.....#.#..",
    ".#...#...#...#.",
    "...............",
    "....#.....#....",
    ".....#####.....",
  ],
  sad: [
    "..#.#.....#.#..",
    "...#.......#...",
    "..#.#.....#.#..",
    "...............",
    "......###......",
    ".....#...#.....",
    "...............",
  ],
  wow: [
    "..###.....###..",
    ".#...#...#...#.",
    ".#...#...#...#.",
    "..###.....###..",
    "......###......",
    "......#.#......",
    "......###......",
  ],
  off: [
    "...............",
    "...............",
    "...............",
    "..###.....###..",
    "...............",
    "...............",
    "...............",
  ],
};
const COLOR: Partial<Record<Look, string>> = { sad: "#ff8f6b", off: "#6f6c9c", wow: "#7fe3ff" };
const led = (rows: string[], c: string, cls = "") => {
  let on = "",
    no = "";
  rows.forEach((r, y) =>
    [...r].forEach((k, x) => {
      const d = `M${x * 7.2 - 53.4} ${y * 7.4 - 192.2}h5.4v5.4h-5.4z`;
      k == "#" ? (on += d) : (no += d);
    }),
  );
  return `<g class="${cls}"><path d="${no}" fill="#2f2e56"/><path d="${on}" fill="${c}"/></g>`;
};
const face = (f: Look) =>
  `<rect x="-80" y="-216" width="160" height="98" rx="36" fill="#fff" ${S()}/><rect x="-62" y="-200" width="124" height="66" rx="20" fill="${I}"/>` +
  (f == "on"
    ? led(LED.on, "#ffcf33", "ey") + led(LED.blink, "#ffcf33", "bk")
    : led(LED[f], COLOR[f] ?? "#ffcf33", f == "off" ? "dim" : ""));
function bot(f: Look = "on", brain?: string, load = 0) {
  const top =
    brain == "raw"
      ? `<g class="pop"><rect x="-64" y="-298" width="128" height="80" rx="14" fill="${I}" ${S()}/><path d="M-40-278h80M-40-258h80M-40-238h50" stroke="#8b8ab0" stroke-width="7" stroke-linecap="round"/></g>`
      : `<path d="M0-216v-24" ${S()}/><circle cx="0" cy="-248" r="10" fill="${f == "off" ? "#8b87ad" : "#ff8f6b"}" ${S()}/>${brain == "server" ? `<g class="wave" ${S(5)}><path d="M20-262q8 14 0 28M36-272q15 24 0 48M-20-262q-8 14 0 28M-36-272q-15 24 0 48"/></g>` : ""}`;
  return `<rect x="-94" y="-64" width="34" height="64" rx="15" fill="${I}"/><rect x="60" y="-64" width="34" height="64" rx="15" fill="${I}"/><rect x="-13" y="-120" width="26" height="24" fill="#fff" ${S()}/>${Array.from({ length: load }, (_, i) => APPLE(-48 + i * 24, -112 - (i % 2) * 8, 0.72)).join("")}<rect x="-68" y="-100" width="136" height="86" rx="26" fill="#ffcf33" ${S()}/>
<rect x="-26" y="-78" width="52" height="42" rx="11" fill="${brain == "optimized" ? "#43c593" : "#fff"}" ${S(5)}/>${brain == "optimized" ? `<path class="pop" d="M4-72l-14 18h10l-4 12 14-18H0z" fill="#fff"/>` : ""}${load ? `<g transform="translate(0 -24)">${face(f)}</g>` : face(f) + top}`;
}

/* ---------- 카드와 생각 풍선에 넣는 그림(120×90) ---------- */
const photo = (x: string, c: string) => `<rect x="14" y="8" width="92" height="74" rx="12" fill="${c}" ${S(5)}/>${x}`;
const free = photo(`<path d="M42 79L54 40h12l12 39z" fill="#fff"/><path d="M60 72V52M53 58l7-8 7 8" ${S(4.5)}/>`, "#b4ecd6"),
  block = photo(
    `<path d="M42 79L54 40h12l12 39z" fill="#fff"/><rect x="34" y="42" width="52" height="30" rx="7" fill="#ff8f6b" ${S(5)}/><path d="M34 56h52M60 42v14" ${S(4)}/>`,
    "#ffe07a",
  );
const gauge = (n: number, c: string) =>
  `<path d="M18 74a42 42 0 0 1 84 0" stroke="#e4e2f3" stroke-width="15" stroke-linecap="round"/><path d="M18 74a42 42 0 0 1 84 0" pathLength="100" stroke="${c}" stroke-width="15" stroke-linecap="round" stroke-dasharray="${n} 200"/>${APPLE(60, 64, 0.85)}`;
const chip = `<path d="M46 14v10M60 14v10M74 14v10M46 66v10M60 66v10M74 66v10M29 31h10M29 45h10M29 59h10M81 31h10M81 45h10M81 59h10" ${S(5)}/><rect x="38" y="23" width="44" height="44" rx="10" fill="#43c593" ${S(5)}/><path d="M64 30L50 48h9l-3 12 14-17h-9z" fill="#fff"/>`;
const block2 = `<rect x="16" y="8" width="88" height="74" rx="13" fill="${I}"/><path d="M34 28h52M34 45h52M34 62h32" stroke="#a9a6cc" stroke-width="7" stroke-linecap="round"/>`;
const cloud = `<path d="M34 56a19 19 0 0 1-1-38 28 28 0 0 1 53-3 21 21 0 0 1 4 41z" fill="#bcdcff" ${S(5)}/><path d="M50 66v16M44 76l6 7 6-7M72 83V67M66 73l6-7 6 7" ${S(4.5)}/>`;
const room = (x: string) =>
    `<rect x="14" y="8" width="92" height="74" rx="12" fill="#fff" ${S(5)}/>${x}<circle cx="30" cy="66" r="6.5" fill="#ffcf33" ${S(4)}/>`,
  line = (d: string, c = "#7b5fe0") =>
    `<path class="draw" pathLength="1" d="${d}" stroke="${c}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`;
const wander = room(line("M36 62L58 26 74 62 88 32 52 40")),
  wall = room(line("M30 58V24H90V67H42")),
  map = room(
    `<path d="M44 11v68M75 11v68M17 45h86" stroke="#d9cffa" stroke-width="4"/>${line("M36 62L58 60 60 30 90 26")}<path d="M84 20l12 12M96 20L84 32" stroke="#ff5a4d" stroke-width="5" stroke-linecap="round"/>`,
  );
const both = `<g transform="translate(-4 -2) scale(.72) rotate(-5 60 45)">${free}</g><g transform="translate(40 22) scale(.72) rotate(5 60 45)">${block}</g>`;
/** 카드 그림. 이름은 src/data/robot.ts의 카드와 같다 */
const CARD: Record<string, string> = {
  free,
  blocked: block,
  both,
  low: gauge(30, "#ffcf33"),
  mid: gauge(60, "#ffcf33"),
  high: gauge(90, "#ffcf33"),
  optimized: chip,
  raw: block2,
  server: cloud,
  wall,
  wander,
  map,
};
/* 고른 것이 로봇 옆에 바로 나타난다 */
const BALL = (x: number, y: number) =>
    `<g transform="translate(${x} ${y})"><circle r="22" fill="#ff5a4d" ${S(5)}/><path d="M-13-17q14 17 0 34M13-17q-14 17 0 34" stroke="#fff" stroke-width="4.5"/></g>`,
  TOM = (x: number, y: number) =>
    `<g transform="translate(${x} ${y})"><ellipse rx="25" ry="21" fill="#ff7a45" ${S(5)}/><path d="M0-17l-12-5M0-17l12-5M0-17v-10" stroke="#2f9e72" stroke-width="6" stroke-linecap="round"/></g>`;
const see = (v: string) => {
  const lim = ({ low: 30, mid: 60, high: 90 } as Record<string, number>)[v];
  return (
    [
      [284, 99, APPLE(284, 302, 1.12)],
      [395, 52, BALL(395, 302)],
      [506, 56, TOM(506, 303)],
    ] as [number, number, string][]
  )
    .map(
      ([x, p, g], i) =>
        `<g class="pop" style="animation-delay:${i * 0.14}s">${g}${p >= lim ? `<rect x="${x - 39}" y="258" width="78" height="82" rx="14" ${S(5)}/><rect x="${x - 53}" y="218" width="106" height="33" rx="11" fill="${I}"/><text x="${x}" y="241" text-anchor="middle" fill="#fff" font-size="17" font-weight="700">앗 사과예요!</text>` : ""}<text x="${x}" y="368" text-anchor="middle" fill="${I}" font-size="19" font-weight="700">${p}%</text></g>`,
    )
    .join("");
};
const PROP: Record<DesignId, (v: string) => string> = {
  data: (v) => bubble(CARD[v]),
  detect: see,
  explore: (v) => bubble(CARD[v]),
  brain: (v) =>
    v == "server"
      ? `<g class="pop"><g transform="translate(330 20) scale(1.6)"><path d="M34 56a19 19 0 0 1-1-38 28 28 0 0 1 53-3 21 21 0 0 1 4 41z" fill="#fff" ${S(4)}/></g><path class="wave" d="M330 118l-90 26" ${S(5)} stroke-dasharray="1 15"/></g>`
      : "",
};

/** 잃어버린 사과 찾기: 로봇을 꾸며서 집 안의 사과를 찾는다 */
export function start(root: HTMLElement, signal: AbortSignal) {
  const words = withTerms(WORDS);
  preload("sangenie");

  const LILAC = "#d9cffa",
    STORE = "#9d97c4",
    G = Game({ root, signal, color: LILAC });
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let design: Partial<Design> = {},
    layout: Layout = structuredClone(DEFAULT_LAYOUT),
    fix: DesignId | null = null,
    before: Partial<Design> = {},
    tries = 0;

  const say = (t: string) => ROBOT_SAYS.find(([k]) => t.startsWith(k))?.[1] ?? t;

  function choose(i: number) {
    const st = STEPS[i],
      id = st.id;
    let v: string | undefined;
    G.color(LILAC);
    G.pips(STEPS.length, i);
    const m = G.show({
      q: words(st.q),
      sub: words(st.sub),
      hint: st.hint,
      cards: st.cards.map(({ v, name }) => ({ v, name, art: svg(120, 90, CARD[v]), note: before[id] == v ? "아까 골랐어요" : "" })),
      art: svg(
        560,
        400,
        `<g id="b" class="mv" style="transform:translate(280px,364px)">${shadow(0, 2, 104)}<g id="look" class="nod">${bot("on", design.brain)}</g></g><g id="p"></g>`,
      ),
    });
    m.querySelectorAll<HTMLElement>(".cards button").forEach(
      (b) =>
        (b.onclick = () => {
          if (v == b.dataset.v) return;
          const first = !v;
          v = b.dataset.v!;
          design[id] = v;
          m.querySelectorAll(".cards button").forEach((o) => o.setAttribute("aria-pressed", String(o == b)));
          $("#b", m).style.transform = `translate(${id == "brain" && v != "server" ? 280 : id == "detect" ? 112 : 150}px,364px)`;
          $("#look", m).innerHTML = bot("on", design.brain);
          $("#p", m).innerHTML = PROP[id](v);
          if (first) {
            $(".act", m).innerHTML = `<button class="b k go">${fix ? "다시 출발하기" : i < 3 ? "다음" : "완성!"}</button>`;
            $(".act button", m).onclick = () => {
              if (fix) {
                fix = null;
                return house();
              }
              if (i == 0) aboutRate();
              else if (i == 2) aboutPath();
              else if (i < 3) choose(i + 1);
              else house();
            };
          }
        }),
    );
  }

  /* ---------- 이야기: 글은 한 줄, 그림이 말한다 ---------- */
  function title() {
    G.color(LILAC);
    G.pips(0);
    const m = G.show({
      q: "잃어버린 사과 찾기",
      big: true,
      art: svg(
        560,
        400,
        `${shadow(280, 366, 180)}${PUT(280, 364, 1.12, bot("joy"), "nod")}${APPLE(120, 340, 1.3)}${APPLE(440, 340, 1.3)}${APPLE(76, 350, 1)}`,
      ),
      act: `<button class="b k">시작하기</button>`,
    });
    $(".act button", m).onclick = spill;
  }
  function spill() {
    G.color("#ffe07a");
    const m = G.show({
      q: "앗, 사과가 굴러갔어요!",
      art: svg(
        560,
        400,
        `${shadow(120, 366, 86)}<g transform="translate(-2 134)">${sangenie("oops")}</g><g transform="translate(214 264) rotate(82 40 50)"><path d="M4 8L-4 104h88L76 8z" fill="#ff8f6b" ${S()}/><ellipse cx="40" cy="8" rx="37" ry="13" fill="${I}" ${S()}/><path d="M18 66h44M18 82h28" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>${[
          [330, 340, 1.2],
          [388, 346, 1],
          [440, 336, 1.3],
          [498, 346, 1.05],
          [540, 338, 1.1],
        ]
          .map(([x, y, k], i) => `<g class="roll" style="--f:${250 - x}px;animation-delay:${i * 0.13}s">${APPLE(x, y, k)}</g>`)
          .join("")}`,
      ),
      act: NEXT,
    });
    $(".act button", m).onclick = sleep;
  }
  /* 먼지 쌓인 창고에서 화들짝 깨어난다 */
  const DUST = `<g fill="#d6d3e6" ${S(4)}><path d="M-74-196q4-26 34-24 12-12 30-3 18-9 32 3 26-3 40 8 14 6 12 18-12 9-22 1-14 9-26 0-16 10-30 0-14 10-28 0-14 9-24 1-10 5-18-4z"/><path d="M-66-88q0-16 20-15 12-6 24 0 12-6 22 0 16-5 28 1 24-3 36 12-8 9-20 3-12 7-24 0-14 8-26 0-12 7-24 0-16 8-36-1z"/></g>`;
  const BOX = (x: number, y: number, w: number, h: number, c = "#d9a874") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" ${S()}/><path d="M${x + w / 2 - 9} ${y}v${h * 0.42}h18V${y}" fill="#f3dfb8" ${S(4)}/>`;
  const WEB = (x: number, y: number, m: number) =>
    `<g transform="translate(${x} ${y}) scale(${m} 1)" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"><path d="M0 0l112 14M0 0l84 62M0 0l18 104M44 6q-4 16-12 24-10 8-24 12M78 10q-6 30-22 42-18 14-42 18"/></g>`;
  const MOTE = [
    [70, 130],
    [196, 70],
    [420, 90],
    [500, 190],
    [92, 226],
    [360, 46],
  ]
    .map(([x, y], i) => `<circle class="mote d${i % 4}" cx="${x}" cy="${y}" r="${3 + (i % 3)}" fill="#fff"/>`)
    .join("");
  function sleep() {
    G.color(STORE);
    const m = G.show({
      q: "로봇을 깨워 볼까요?",
      sub: "창고에서 아주 오랫동안 잠들어 있었어요.",
      art: svg(
        560,
        400,
        `<g id="store" class="fade">${WEB(6, 6, 1)}${WEB(554, 6, -1)}${BOX(14, 268, 112, 96)}${BOX(34, 192, 76, 76, "#c99663")}${BOX(436, 250, 112, 114, "#c99663")}${MOTE}</g>${shadow(280, 366, 110)}<g class="wake">${PUT(280, 364, 1.1, `<g id="look">${bot("off")}<g id="dust">${DUST}</g></g>`)}</g><g id="fx"></g>`,
      ),
      act: `<button class="b k">톡톡 깨우기</button>`,
    });
    const btn = $<HTMLButtonElement>(".act button", m),
      look = $("#look", m),
      go = () => {
        if (btn.disabled) return;
        btn.disabled = true;
        look.setAttribute("class", "knock");
        setTimeout(() => {
          G.color(LILAC);
          $("#store", m).classList.add("gone");
          look.innerHTML = bot("wow");
          look.setAttribute("class", "startle");
          $("#fx", m).innerHTML =
            [
              [190, 150, -70, -50],
              [372, 150, 70, -54],
              [160, 250, -86, 10],
              [400, 250, 84, 8],
              [230, 96, -34, -74],
              [330, 96, 36, -76],
            ]
              .map(([x, y, a, b]) => `<circle class="puff" style="--a:${a}px;--b:${b}px" cx="${x}" cy="${y}" r="17" fill="#fff"/>`)
              .join("") + `<path class="pop" d="M424 60l-10 44M468 82l-34 34M482 128l-42 10" ${S(8)}/>`;
        }, 620);
        setTimeout(() => {
          look.innerHTML = bot("joy");
          look.setAttribute("class", "nod");
          $("#fx", m).innerHTML = "";
          $("h1", m).textContent = "안녕하세요 세상이여!";
          $(".sub", m).textContent = "";
          $("h1", m).focus({ preventScroll: true });
          $(".act", m).innerHTML = NEXT;
          $(".act button", m).onclick = about;
        }, 2300);
      };
    btn.onclick = go;
    $(".wake", m).onclick = go;
  }

  /* ---------- 움직이는 설명 ---------- */
  /* 자율주행: 보고, 생각하고, 움직인다 */
  function about() {
    G.pips(0);
    const m = G.show({
      q: "자율주행 로봇은 이렇게 움직여요",
      art: svg(
        560,
        400,
        `${shadow(300, 366, 230)}<g class="a-bot"><g transform="scale(.82)">${bot("on")}</g></g><path class="a-see" d="M150 214L262 268V356L150 226z" fill="#fff" opacity=".65"/>${BOX(262, 268, 88, 88, "#ff8f6b")}<g class="a-think"><circle cx="164" cy="130" r="7" fill="#fff"/><circle cx="182" cy="112" r="11" fill="#fff"/><rect x="190" y="6" width="196" height="102" rx="34" fill="#fff"/><g transform="translate(226 30) scale(.62)">${BOX(0, 14, 66, 66, "#ff8f6b")}</g><path d="M288 80q4-44 40-44M314 22l16 14-16 16" ${S(7)}/></g>`,
      ),
      below: HOW(["카메라로 보고", "AI가 생각하고", "바퀴로 움직여요"]),
      act: NEXT,
    });
    $(".act button", m).onclick = () => choose(0);
  }
  /* 인식률과 임계값 */
  function aboutRate() {
    G.pips(4, 1);
    const row = (y: number, g: string, p: number, ok: boolean, c: string, d: number) =>
      `${g}<rect x="118" y="${y - 19}" width="310" height="38" rx="19" fill="#fff"/><rect class="fill" style="animation-delay:${d}s" x="118" y="${y - 19}" width="${(310 * p) / 100}" height="38" rx="19" fill="${c}"/><text class="late" style="animation-delay:${d + 0.9}s" x="${p > 50 ? 136 : 172}" y="${y + 7}" fill="${I}" font-size="20" font-weight="750">${p}%</text><g class="late" style="animation-delay:${d + 1.2}s"><circle cx="478" cy="${y}" r="27" fill="${ok ? "#43c593" : "#ff8f6b"}" ${S(5)}/><path d="${ok ? `M465 ${y + 1}l9 10 17-20` : `M468 ${y - 10}l20 20M488 ${y - 10}l-20 20`}" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const banana = `<path d="M34 262c4 38 40 50 62 30-20 0-38-14-44-36z" fill="#ffcf33" ${S(5)}/><path d="M52 256l-4-10-14 4v12" fill="#ffcf33" ${S(5)}/>`;
    const m = G.show({
      q: "사과와 얼마나 닮았을까요?",
      sub: words(`닮은 정도가 {rate}, 사과로 인정하는 기준이 {limit}이에요.`),
      art: svg(
        560,
        400,
        `${row(150, APPLE(62, 146, 1.5), 95, true, "#ffcf33", 0.3)}${row(276, banana, 12, false, "#ffcf33", 1.5)}<path d="M320 86v240" ${S(5)} stroke-dasharray="2 12"/><rect x="274" y="44" width="92" height="38" rx="12" fill="${I}"/><text x="320" y="70" text-anchor="middle" fill="#fff" font-size="19" font-weight="700">임계값</text>`,
      ),
      act: NEXT,
    });
    $(".act button", m).onclick = () => choose(1);
  }
  /* 처음 보는 집: 지나간 곳만 밝아진다 */
  function aboutPath() {
    G.pips(4, 3);
    const plan = `<rect x="70" y="50" width="420" height="300" rx="20" fill="#fff8e2" ${S()}/><path d="M280 50v110M280 236v114M280 200h0M370 200h120" ${S()}/><rect x="110" y="86" width="96" height="46" rx="12" fill="#ff8f6b" ${S(5)}/><rect x="120" y="246" width="70" height="70" rx="12" fill="#ffcf33" ${S(5)}/><rect x="404" y="248" width="62" height="78" rx="12" fill="#b7a5f5" ${S(5)}/>${APPLE(446, 104, 0.9)}${APPLE(328, 316, 0.9)}`;
    const m = G.show({
      q: "로봇은 집 안을 처음 봐요",
      sub: words(`어디로 갈지 정하는 규칙이 {path}이에요.`),
      art: svg(
        560,
        400,
        `<defs><mask id="k"><rect width="560" height="400" fill="#fff"/><circle class="walk" r="62" fill="#000"/></mask></defs>${plan}<rect x="67" y="47" width="426" height="306" rx="22" fill="${I}" opacity=".88" mask="url(#k)"/><g fill="#8f8bbd" font-size="40" font-weight="800"><text class="bl" x="140" y="180">?</text><text class="bl d2" x="420" y="180">?</text><text class="bl d3" x="330" y="286">?</text></g><g class="walk"><g transform="translate(0 26) scale(.26)">${bot("on")}</g></g>`,
      ),
      act: NEXT,
    });
    $(".act button", m).onclick = () => choose(3);
  }

  let stop = () => {};
  function canvas(m: HTMLElement, get: (t: number) => Scene) {
    const v = $<HTMLCanvasElement>("canvas", m),
      k = Math.min(2, devicePixelRatio || 1) * 1.5;
    v.width = CW * k;
    v.height = CH * k;
    const c = v.getContext("2d")!;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.lineJoin = "round";
    let on = true;
    const f = (t: number) => {
      if (!on || !v.isConnected) return;
      paint(c, get(t), layout, t);
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
    stop = () => {
      on = false;
    };
  }
  const CAN = (t: string) => `<canvas role="img" aria-label="${t}"></canvas>`,
    still = (): Scene => ({
      calm,
      x: 0.5,
      y: 0.5,
      angle: 0,
      load: 0,
      brain: design.brain,
      things: makeHouse(layout).things,
      taken: new Set(),
    });

  function house() {
    stop();
    G.color(LILAC);
    G.pips(0);
    const m = G.show({
      q: "사과 다섯 개를 찾아보기",
      art: CAN("비스듬히 내려다본 집. 거실, 주방, 어두운 침실에 사과가 흩어져 있어요."),
      act: `<button class="b" id="mix">가구 움직이기</button><button class="b k">출발!</button>`,
    });
    const s = still();
    canvas(m, () => s);
    $("#mix", m).onclick = move;
    $(".k", m).onclick = drive;
  }
  /** 가구를 끌거나, 방향키로 옮긴다 */
  function move() {
    stop();
    const m = G.show({
      q: "가구를 끌어서 옮겨 보세요",
      art: CAN("가구를 옮기는 집. 스페이스로 가구를 고르고 방향키로 옮겨요."),
      act: `<span class="sr" role="status"></span><button class="b k">다 옮겼어요</button>`,
    });
    const v = $("canvas", m);
    v.className = "move";
    v.tabIndex = 0;
    let sel: ItemId = "sofa",
      grab: [number, number, number] | null = null,
      s: Scene = { ...still(), sel };
    canvas(m, () => s);
    const name = () => ITEMS.find((f) => f.id == sel)!.name + (sel == "sofa" ? "를" : "을"),
      tell = (t: string) => {
        $(".act .sr", m).textContent = t;
      },
      pick = (id: ItemId) => {
        sel = id;
        s = { ...s, sel };
      };
    const put = (x: number, y: number) => {
      if ((x != layout[sel].x || y != layout[sel].y) && canPlace(layout, sel, x, y)) {
        layout = { ...layout, [sel]: { x, y } };
        s = { ...still(), sel };
        return true;
      }
      return false;
    };
    const at = (e: PointerEvent, z = 0) => {
      const r = v.getBoundingClientRect(),
        k = Math.min(r.width / CW, r.height / CH),
        a = ((e.clientX - r.left - (r.width - CW * k) / 2) / k - OX) / TW,
        b = ((e.clientY - r.top - (r.height - CH * k) / 2) / k + z - OY) / TH;
      return [(a + b) / 2, (b - a) / 2];
    };
    // 키가 큰 가구는 윗부분을 눌러도 잡힌다
    v.onpointerdown = (e) => {
      for (const z of [0, 14, 28, 42]) {
        const [x, y] = at(e, z),
          f = ITEMS.find((f) => {
            const p = layout[f.id];
            return x >= p.x - 0.15 && y >= p.y - 0.15 && x <= p.x + f.w + 0.15 && y <= p.y + f.h + 0.15;
          });
        if (f) {
          pick(f.id);
          grab = [x - layout[f.id].x, y - layout[f.id].y, z];
          v.setPointerCapture(e.pointerId);
          break;
        }
      }
    };
    v.onpointermove = (e) => {
      if (!grab) return;
      const [x, y] = at(e, grab[2]);
      put(Math.round(x - grab[0]), Math.round(y - grab[1]));
    };
    v.onpointerup = v.onpointercancel = () => {
      grab = null;
    };
    v.onkeydown = (e) => {
      const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
      if (e.key == " ") {
        e.preventDefault();
        pick(ITEMS[(ITEMS.findIndex((f) => f.id == sel) + 1) % ITEMS.length].id);
        tell(name() + " 골랐어요");
      } else if (d) {
        e.preventDefault();
        for (let n = 1; n < W; n++) if (put(layout[sel].x + d[0] * n, layout[sel].y + d[1] * n)) return tell(name() + " 옮겼어요");
        tell("그쪽으로는 옮길 수 없어요");
      }
    };
    $(".k", m).onclick = house;
  }
  function drive() {
    tries++;
    stop();
    const h = makeHouse(layout),
      run = simulate(h, design as Design),
      F = run.frames,
      last = F.length - 1;
    let at = 0,
      i = -1,
      prev = 0,
      sp = 1,
      over = false,
      s = still();
    const seen = new Set<number>(),
      trail: [number, number][] = [];
    const m = G.show({
      q: "<span class='sr'>로봇이 사과를 찾는 중이에요</span>",
      art: CAN("로봇이 집 안을 돌아다니며 사과를 찾고 있어요."),
      act: `<span class="say" role="status"></span><button class="b" aria-pressed="false">3배 빠르게</button>`,
    });
    $(".act .b", m).onclick = (e) => {
      const b = e.currentTarget as HTMLElement;
      sp = sp > 1 ? 1 : 3;
      b.setAttribute("aria-pressed", String(sp > 1));
      b.textContent = sp > 1 ? "원래 빠르기로" : "3배 빠르게";
    };
    const step = () => {
      const f = F[i];
      trail.push([f.x, f.y]);
      if (design.explore == "map") f.view.forEach((v) => seen.add(v));
      const n = f.taken.filter((t) => h.things[t].kind == "apple").length,
        b = Math.max(0, Math.round((f.battery / BATTERY) * 100));
      G.top(
        Array.from(
          { length: APPLES },
          (_, k) => `<svg class="${k < n ? "" : "off"}" viewBox="-30 -34 60 60" fill="none" aria-hidden="true">${APPLE(0, 0)}</svg>`,
        ).join("") + `<span class="sr">사과 ${APPLES}개 중 ${n}개</span>`,
      );
      G.right(
        `<span class="bat"><i><u class="${b > 30 ? "" : "low"}" style="width:${b}%"></u></i><span class="sr">배터리 ${b}%</span></span>`,
      );
      const t = say(f.say);
      if ($(".say", m).textContent != t) $(".say", m).textContent = t;
    };
    canvas(m, (t) => {
      const dt = prev ? Math.min(100, t - prev) : 0;
      prev = t;
      at = Math.min(last, at + (dt / (design.brain == "raw" ? 560 : 230)) * sp);
      const j = Math.floor(at);
      while (i < j) {
        i++;
        step();
      }
      const a = F[i],
        b = F[Math.min(last, i + 1)],
        k = calm ? 0 : at - i,
        mix = (p: number, q: number) => p + (q - p) * k,
        ang = (mix(a.turn, b.turn) * Math.PI) / 2,
        push = b.bump && i < last ? Math.sin(k * Math.PI) * 0.22 : 0;
      if (i == last && !over) {
        over = true;
        setTimeout(() => m.isConnected && end(run, h), 1300);
      }
      return {
        calm,
        x: mix(a.x, b.x) + 0.5 + Math.cos(ang) * push,
        y: mix(a.y, b.y) + 0.5 + Math.sin(ang) * push,
        angle: ang,
        load: a.taken.length,
        brain: design.brain,
        things: h.things,
        taken: new Set(a.taken),
        view: a.view,
        map: seen,
        trail,
      };
    });
  }
  /** 멈춘 까닭과 바로 이어지는 부품. 배터리는 두뇌나 길 찾기 때문이다 */
  const MAIN: Partial<Record<EndReason, DesignId>> = {
    bump: "data",
    spin: "data",
    basket: "detect",
    missed: "detect",
    offline: "brain",
    loop: "explore",
  };
  function end(run: Run, h: House) {
    stop();
    G.pips(0);
    G.right("");
    if (run.end == "win") {
      G.color("#ffe07a");
      const m = G.show({
        q: "미션 성공!",
        big: true,
        art: svg(
          560,
          400,
          `${shadow(280, 368, 220)}${PUT(190, 364, 1.05, bot("joy", design.brain, 5), "nod")}<g transform="translate(300 134)"><g class="hop">${sangenie("cheer")}</g></g>`,
        ),
        act: `<button class="b">다시 하기</button><button class="b" id="sh">결과 공유하기</button><a class="b k" href="/pbl/ondevice">온디바이스 AI 알아보기</a>`,
      });
      $("button.b", m).onclick = () => {
        design = {};
        before = {};
        tries = 0;
        title();
      };
      $("#sh", m).onclick = () =>
        share({
          root,
          game: "잃어버린 사과 찾기",
          title: "미션 성공!",
          tries,
          color: "#ffe07a",
          art: `${shadow(280, 368, 220)}<g transform="translate(180 364) scale(1.05)">${bot("joy", design.brain, 5)}</g><g transform="translate(300 134)">${sangenie("cheer")}</g>`,
        });
      return;
    }
    const all = causes(run, design as Design, h.things),
      main = MAIN[run.end] ?? (design.brain == "raw" ? "brain" : "explore"),
      why = all.find((c) => c.id == main) ?? all[0],
      i = STEPS.findIndex((s) => s.id == why.id),
      mine = design[why.id]!;
    G.color("#ffc2ab");
    const m = G.show({
      q: FAIL_TEXT[run.end],
      sub: why.why,
      art: svg(
        560,
        400,
        `${shadow(170, 366, 104)}${PUT(170, 364, 1, bot("sad", design.brain))}<g class="pop"><rect x="318" y="96" width="222" height="164" rx="40" fill="#fff"/><g transform="translate(339 109) scale(1.5)">${CARD[mine]}</g></g>`,
      ),
      act: `<button class="b k">다시 고르기</button>`,
    });
    $(".act button", m).onclick = () => {
      before[why.id] = design[why.id];
      fix = why.id;
      choose(i);
    };
  }
  title();
}
