/** 게임 그림. 모두 글자로 된 SVG 조각이고, 화면 크기에 맞춰 늘어난다 */
export const I = "#1c1b3a";
export type Pose = "base" | "cheer" | "oops" | "think";
export type Face = "on" | "joy" | "sad" | "dizzy" | "think";

/** 모든 선의 굵기와 색 */
export const S = (w = 6) => `stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const svg = (w: number, h: number, x: string) => `<svg viewBox="0 0 ${w} ${h}" fill="none" aria-hidden="true">${x}</svg>`;
export const APPLE = (x: number, y: number, k = 1, c = "") =>
  `<g transform="translate(${x} ${y}) scale(${k})"><g class="${c}"><path d="M0-14c-9-7-24-3-24 12 0 14 11 24 17 24 3 0 4-2 7-2s4 2 7 2c6 0 17-10 17-24 0-15-15-19-24-12z" fill="#ff5a4d" ${S(5)}/><path d="M0-15q0-8 5-13" ${S(5)}/><path d="M5-21q11-9 18-1-10 8-18 1z" fill="#43c593" ${S(4)}/></g></g>`;
export const PUT = (x: number, y: number, k: number, g: string, c = "") =>
  `<g class="mv" style="transform:translate(${x}px,${y}px) scale(${k})"><g class="${c}">${g}</g></g>`;
export const shadow = (x: number, y: number, r: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.13}" fill="${I}" opacity=".12"/>`;
export const T = (x: number, y: number, t: string, n = 20, c = I) =>
  `<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${n}" font-weight="750">${t}</text>`;
export const OK = (x: number, y: number, r = 27) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#43c593" ${S(5)}/><path d="M${x - r * 0.46} ${y + 1}l${r * 0.33} ${r * 0.36} ${r * 0.62}-${r * 0.74}" stroke="#fff" stroke-width="${r * 0.25}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const NO = (x: number, y: number, r = 27) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ff5a4d" ${S(5)}/><path d="M${x - r * 0.36} ${y - r * 0.36}l${r * 0.72} ${r * 0.72}M${x + r * 0.36} ${y - r * 0.36}l${-r * 0.72} ${r * 0.72}" stroke="#fff" stroke-width="${r * 0.25}" stroke-linecap="round"/>`;
/** 글이 들어가는 말풍선. 꼬리는 왼쪽(l)이나 오른쪽(r) */
export const SAYBOX = (x: number, y: number, w: number, h: number, t: string, side = "l", n = 21) =>
  `<g class="pop"><path d="${side == "l" ? `M${x + 4} ${y + h - 34}l-20 26 46-10` : `M${x + w - 4} ${y + h - 34}l20 26-46-10`}" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="#fff"/><foreignObject x="${x}" y="${y}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" class="bx" style="font-size:${n}px">${t}</div></foreignObject></g>`;
/** 산지니 옆에 뜨는 생각 풍선 */
export const bubble = (x: string) =>
  `<g class="pop"><circle cx="292" cy="196" r="8" fill="#fff"/><circle cx="314" cy="174" r="13" fill="#fff"/><rect x="318" y="28" width="222" height="164" rx="40" fill="#fff"/><g transform="translate(339 41) scale(1.5)">${x}</g></g>`;
/* ---------- 등장인물: public/characters의 그림. 240×230 자리에서 몸은 가운데, 발끝은 바닥에 맞춘다 ---------- */
/** 그림마다 [너비, 키, 몸 가운데] */
const CHARS = {
  "sangenie-base": [133.5, 218.0, 66.6],
  "sangenie-cheer": [173.7, 218.0, 86.7],
  "sangenie-oops": [133.1, 217.8, 66.6],
  "boss-base": [133.5, 218.0, 66.6],
  "boss-cheer": [173.9, 218.0, 87.0],
  "thief-base": [133.1, 222.3, 66.6],
  "thief-cheer": [173.7, 222.8, 86.7],
  "thief-oops": [133.1, 223.0, 66.6],
  "guest-base": [133.5, 218.0, 66.6],
  "guest-cheer": [173.7, 217.8, 86.9],
  "guest-oops": [133.1, 218.0, 66.6],
  "sangenie-think": [133.1, 217.8, 66.6],
} as const;
type Pic = keyof typeof CHARS;
const pic = (name: Pic) => {
  const [w, h, mid] = CHARS[name];
  return `<image href="/characters/${name}.webp" x="${120 - mid}" y="${230 - h}" width="${w}" height="${h}"/>`;
};
/** 장면이 바뀔 때 깜빡이지 않게 미리 불러 둔다 */
export const preload = (...who: string[]) => {
  for (const n in CHARS) if (who.includes(n.split("-")[0])) new Image().src = `/characters/${n}.webp`;
};
/** 생각하는 자세(think)는 눈동자가 위쪽을 둘러본다 */
export const sangenie = (p: Pose = "base") => {
  if (p != "think") return pic(`sangenie-${p}`);
  const [, h, mid] = CHARS["sangenie-think"];
  return (
    pic("sangenie-think") +
    `<g transform="translate(${120 - mid} ${230 - h})"><g class="gaze">${[43, 93].map((x) => `<circle cx="${x}" cy="75" r="11" fill="${I}"/><circle cx="${x - 4}" cy="71" r="2.8" fill="#fff"/>`).join("")}</g></g>`
  );
};
/** 발끝이 (0,0)인 산지니 */
export const standing = (p?: Pose) => `<g transform="translate(-120 -230)">${sangenie(p)}</g>`;
export const BOSS = (p: "base" | "cheer" = "base") => pic(`boss-${p}`);
export const THIEF = (p: "base" | "cheer" | "oops" = "base") => pic(`thief-${p}`);
export const GUEST = (p: "base" | "cheer" | "oops" = "base") => pic(`guest-${p}`);
/** 고르기를 기다리는 동안 머리 옆에 뜨는 생각 풍선. 발끝이 (0,0) */
export const HMM = `<g fill="#fff"><circle cx="84" cy="-184" r="6"/><circle cx="100" cy="-202" r="9"/><rect x="104" y="-262" width="104" height="56" rx="28"/></g><g class="hmm" fill="${I}"><circle cx="134" cy="-234" r="6"/><circle cx="156" cy="-234" r="6"/><circle cx="178" cy="-234" r="6"/></g>`;
/** AI 챗봇: 헤드폰을 낀 둥근 말풍선 친구. 발끝이 (0,0) */
export function chatbot(f: Face = "on") {
  const up = f == "joy",
    E = (x: number, dx = 0, dy = 0) =>
      `<ellipse cx="${x + dx}" cy="${-116 + dy}" rx="10" ry="13" fill="${I}"/><circle cx="${x + dx + 3.5}" cy="${-121 + dy}" r="4" fill="#fff"/>`;
  const face = {
    on: E(-33) + E(33) + `<path d="M-13-94q13 13 26 0" ${S(5.5)}/>`,
    joy: `<path d="M-46-112q13-17 26 0M20-112q13-17 26 0" ${S(6.5)}/><path d="M-15-97h30q-2 19-15 19t-15-19z" fill="#ff7d8a" ${S(5)}/>`,
    sad:
      E(-33, 0, 3) +
      E(33, 0, 3) +
      `<path d="M-48-138l17-6M48-138l-17-6M-10-86q10-9 20 0" ${S(5.5)}/><path d="M50-98q9 12 0 17-9-5 0-17z" fill="#8fd0ff" ${S(3.5)}/>`,
    dizzy: `<path d="M-43-125l17 10-17 10M43-125l-17 10 17 10" ${S(6)}/><path d="M-15-89q5-7 10 0t10 0 10 0" ${S(5.5)}/><path d="M60-152q10 13 0 19-10-6 0-19z" fill="#8fd0ff" ${S(3.5)}/>`,
    think: E(-33, 5, -5) + E(33, 5, -5) + `<path d="M20-142q12-8 24-1" ${S(5)}/><path d="M-7-90h14" ${S(5.5)}/>`,
  }[f];
  const hand = (m: number) =>
    `<path d="${up ? `M${m * 80}-78q${m * 28}-12 ${m * 30}-42` : `M${m * 82}-74q${m * 22} 6 ${m * 22} 26`}" stroke="${I}" stroke-width="25" stroke-linecap="round"/><path d="${up ? `M${m * 80}-78q${m * 28}-12 ${m * 30}-42` : `M${m * 82}-74q${m * 22} 6 ${m * 22} 26`}" stroke="#fff" stroke-width="13" stroke-linecap="round"/>`;
  return `<path d="M-46-12a14 11 0 0 1 28 0v8h-28zM18-12a14 11 0 0 1 28 0v8h-28z" fill="#ffcf33" ${S(5.5)}/>${hand(-1)}${hand(1)}
<path d="M0-200c56 0 94 36 94 92 0 58-38 94-94 94s-94-36-94-94c0-56 38-92 94-92z" fill="#fff" ${S()}/><path d="M-92-124C-90-178-50-205 0-205S90-178 92-124" ${S(18)}/><path d="M-92-124C-90-178-50-205 0-205S90-178 92-124" stroke="#ffcf33" stroke-width="7" stroke-linecap="round"/><rect x="-108" y="-144" width="28" height="52" rx="14" fill="#ffcf33" ${S(5.5)}/><rect x="80" y="-144" width="28" height="52" rx="14" fill="#ffcf33" ${S(5.5)}/>
<ellipse cx="-58" cy="-92" rx="12" ry="8" fill="#ffb3bd"/><ellipse cx="58" cy="-92" rx="12" ry="8" fill="#ffb3bd"/>${face}<rect x="-25" y="-62" width="50" height="30" rx="13" fill="#43c593"/><circle cx="-11" cy="-47" r="3.6" fill="#fff"/><circle cx="0" cy="-47" r="3.6" fill="#fff"/><circle cx="11" cy="-47" r="3.6" fill="#fff"/>`;
}

/* ---------- 흐름 설명: 카드 하나에 세 칸. 모든 그림이 같은 바닥선(y=196)에 선다 ---------- */
/** cols: [그림(180×214), 글] 셋. 왼쪽 칸부터 차례로 켜지고 아래 진행 바가 따라간다 */
export const FLOW = (cols: [art: string, text: string][]) =>
  `<div class="flow"><ol>${cols.map(([a, t]) => `<li><div>${svg(180, 214, `<ellipse cx="90" cy="197" rx="62" ry="7" fill="${I}" opacity=".12"/>${a}`)}</div><span>${t}</span></li>`).join("")}</ol><i class="pg" aria-hidden="true"></i></div>`;
/** 칸 안의 말풍선. 꼬리가 아래 캐릭터를 가리킨다 */
export const TELL = (x: string, n = 17) =>
  `<path d="M78 58h24L90 74z" fill="#fff"/><rect x="8" y="6" width="164" height="56" rx="20" fill="#fff"/>${
    x[0] == "<"
      ? x
      : x
          .split("|")
          .map((t, i, l) => T(90, 34 + n * 0.36 + (i - (l.length - 1) / 2) * (n + 5), t, n))
          .join("")
  }`;
export const STAND = (g: string, k: number) => `<g transform="translate(${90 - 120 * k} ${196 - 230 * k}) scale(${k})">${g}</g>`;
export const CODE = `<path d="M68 23L56 34l12 11M112 23l12 11-12 11M97 20L83 48" ${S(5.5)}/>`;
export const RAYS = `<path d="M90 50V30M56 58L44 42M124 58l12-16" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
export const HELPER = (f: Face, say: string) => `${TELL(say)}<g transform="translate(90 196) scale(.57)">${chatbot(f)}</g>`;

/** 세 단계로 된 움직이는 설명의 아래쪽: 카드 하나에 단계와 진행 바 */
export const HOW = (a: string[]) =>
  `<ol class="how">${a.map((x) => `<li><span>${x}</span></li>`).join("")}<li class="pg" aria-hidden="true"></li></ol>`;
