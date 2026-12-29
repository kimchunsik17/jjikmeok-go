/* 단순한 선 그림. 문자열은 모두 이 파일에 적은 것이고 사용자 입력은 섞지 않는다. */
import type { PblId } from "@/lib/types";

const I = "#1c1b3a";
type P = readonly [number, number];
const node = ([x, y]: P, d: string) => `<circle cx="${x}" cy="${y}" r="24" fill="#fff" stroke="${I}" stroke-width="7"/><circle class="bl ${d}" cx="${x}" cy="${y}" r="11" fill="#ff8f6b"/>`;
const L: P[] = [[90, 110], [90, 200], [90, 290]];
const M: P[] = [[200, 80], [200, 160], [200, 240], [200, 320]];
const R: P[] = [[310, 150], [310, 250]];
const link = (A: P[], B: P[]) => A.map((a) => B.map((b) => `M${a}L${b}`).join("")).join("");

/** 과정마다의 짧은 이름, 한 줄, 색, 그림(400×400) */
export const COURSE_ART: Record<PblId, { name: string; line: string; color: string; svg: string }> = {
  nvidia: {
    name: "NVIDIA 딥러닝", line: "AI 에이전트 만들기", color: "#b4ecd6",
    svg: `<path d="${link(L,M)+link(M,R)}" stroke="${I}" stroke-width="3" opacity=".35"/>${L.map(p=>node(p, "")).join("")}${M.map(p=>node(p, "d1")).join("")}${R.map(p=>node(p, "d2")).join("")}`,
  },
  sprint: {
    name: "AI 스프린트", line: "2주 만에 서비스 만들기", color: "#ffc2ab",
    svg: `<rect x="60" y="90" width="280" height="220" rx="22" fill="#fff" stroke="${I}" stroke-width="7"/><path d="M60 138h280" stroke="${I}" stroke-width="7"/><circle cx="90" cy="114" r="7" fill="#ff8f6b"/><circle cx="114" cy="114" r="7" fill="#ffcf33"/><rect class="bl" x="86" y="162" width="110" height="122" rx="12" fill="#ffcf33"/><rect class="bl d1" x="214" y="162" width="100" height="52" rx="12" fill="#ff8f6b"/><rect class="bl d2" x="214" y="232" width="100" height="52" rx="12" fill="#9ccbff"/><path class="fl" d="M290 268l64 26-28 10-12 28z" fill="${I}" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>`,
  },
  cloud: {
    name: "클라우드 AI", line: "AWS로 AI 운영하기", color: "#bcdcff",
    svg: `<path d="M110 190v80M200 190v80M290 190v80" stroke="${I}" stroke-width="7" stroke-dasharray="2 16" stroke-linecap="round"/><path class="fl" d="M118 206a48 48 0 0 1-4-96 76 76 0 0 1 144-16 58 58 0 0 1 30 112z" fill="#fff" stroke="${I}" stroke-width="7" stroke-linejoin="round"/>${[110,200,290].map((x,i)=>`<rect x="${x-34}" y="276" width="68" height="62" rx="12" fill="${I}"/><circle class="bl d${i+1}" cx="${x-12}" cy="307" r="7" fill="#8fe0c0"/><circle class="bl d${3-i}" cx="${x+12}" cy="307" r="7" fill="#ffcf33"/>`).join("")}`,
  },
  genai: {
    name: "생성형 AI", line: "기업 과제 풀기", color: "#ffe07a",
    svg: `<path d="M170 80h146a24 24 0 0 1 24 24v54a24 24 0 0 1-24 24h-10v30l-34-30H170a24 24 0 0 1-24-24v-54a24 24 0 0 1 24-24z" fill="${I}"/><path d="M178 118h118M178 146h70" stroke="#fff" stroke-width="9" stroke-linecap="round"/><g class="fl"><path d="M84 200h170a24 24 0 0 1 24 24v66a24 24 0 0 1-24 24H128l-36 32v-32h-8a24 24 0 0 1-24-24v-66a24 24 0 0 1 24-24z" fill="#fff" stroke="${I}" stroke-width="7" stroke-linejoin="round"/>${[122,169,216].map((x,i)=>`<circle class="bl d${i+1}" cx="${x}" cy="257" r="12" fill="#ff8f6b"/>`).join("")}</g><path class="bl" d="M320 244l9 25 25 9-25 9-9 25-9-25-25-9 25-9z" fill="#fff"/>`,
  },
  ondevice: {
    name: "온디바이스 AI", line: "기기 속 AI 만들기", color: "#d9cffa",
    svg: `<path d="M140 70v40M200 70v40M260 70v40M140 290v40M200 290v40M260 290v40M70 140h40M70 200h40M70 260h40M290 140h40M290 200h40M290 260h40" stroke="${I}" stroke-width="9" stroke-linecap="round"/><rect x="106" y="106" width="188" height="188" rx="30" fill="#fff" stroke="${I}" stroke-width="7"/><rect x="138" y="138" width="124" height="124" rx="22" fill="${I}"/><g class="fl"><circle class="bl" cx="176" cy="196" r="12" fill="#ffcf33"/><circle class="bl" cx="224" cy="196" r="12" fill="#ffcf33"/><path d="M182 226q18 14 36 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/></g>`,
  },
};

const phone = (x: string) => `<rect x="140" y="34" width="120" height="250" rx="20" fill="#fff" stroke="${I}" stroke-width="6"/>${x}`;
const S = `stroke="${I}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
const g = (p: string, c = "#cfcfdb", w = 9) => `<path d="${p}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
const win = (x: string) => `<rect x="80" y="54" width="240" height="192" rx="18" fill="#fff" ${S}/><path d="M80 90h240" ${S}/><circle cx="102" cy="72" r="6" fill="#ff8f6b"/><circle cx="122" cy="72" r="6" fill="#ffcf33"/>${x}`;

/** 지어낸 작품의 그림(400×300) */
export const WORK_ART = {
  notice: phone(`<rect x="158" y="66" width="62" height="28" rx="10" fill="#e4e5ed"/><rect x="182" y="106" width="60" height="28" rx="10" fill="${I}"/><rect x="158" y="146" width="78" height="54" rx="10" fill="#8fe0c0"/>`),
  queue: phone(`<circle cx="200" cy="116" r="36" fill="none" stroke="#e4e5ed" stroke-width="11"/><path d="M200 80a36 36 0 1 1-34 48" fill="none" stroke="#ff8f6b" stroke-width="11" stroke-linecap="round"/><rect x="160" y="176" width="80" height="14" rx="7" fill="#e4e5ed"/><rect x="160" y="202" width="80" height="34" rx="10" fill="${I}"/>`),
  recycle: `<path d="M168 104h64l-10 122h-44z" fill="#9ccbff" stroke="${I}" stroke-width="6" stroke-linejoin="round"/><rect x="180" y="74" width="40" height="30" rx="6" fill="#fff" stroke="${I}" stroke-width="6"/><path d="M112 96V56h40M288 96V56h-40M112 204v40h40M288 204v40h-40" fill="none" stroke="${I}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  room: `<rect x="86" y="62" width="228" height="180" rx="18" fill="#fff" stroke="${I}" stroke-width="6"/><path d="M86 104h228" stroke="${I}" stroke-width="6"/>${[0,1,2].map(r=>[0,1,2,3,4].map(c=>`<rect x="${106+c*39}" y="${120+r*38}" width="30" height="28" rx="7" fill="${(r*3+c*2)%5==1?"#ffcf33":(r+c)%4==2?"#ff8f6b":"#e4e5ed"}"/>`).join("")).join("")}`,
  minutes: `<rect x="118" y="46" width="164" height="210" rx="16" fill="#fff" stroke="${I}" stroke-width="6"/><path d="M146 86h70M146 180h108M146 206h108M146 230h60" stroke="#cfcfdb" stroke-width="9" stroke-linecap="round"/><path d="M150 134v0M168 120v28M186 110v48M204 124v20M222 112v44M240 126v16" stroke="#ff8f6b" stroke-width="9" stroke-linecap="round"/>`,
  papers: `<rect x="84" y="66" width="104" height="150" rx="12" fill="#fff" stroke="${I}" stroke-width="6"/><rect x="212" y="66" width="104" height="150" rx="12" fill="#fff" stroke="${I}" stroke-width="6"/><path d="M104 96h64M104 162h64M104 186h40M232 96h64M232 128h64M232 186h40" stroke="#cfcfdb" stroke-width="9" stroke-linecap="round"/><path d="M104 128h64M232 162h64" stroke="#ffcf33" stroke-width="15" stroke-linecap="round"/><path d="M168 128L232 162" stroke="${I}" stroke-width="5" stroke-dasharray="1 11" stroke-linecap="round"/>`,
  review: win(g("M106 122h86M106 146h86M106 170h60")+`<path d="M206 146h26m-10-10 10 10-10 10" ${S} fill="none"/><rect x="248" y="112" width="50" height="104" rx="10" fill="#8fe0c0"/>`+g("M260 134h26M260 156h26M260 178h14",I,6)),
  fridge: phone(`<circle cx="200" cy="112" r="34" fill="#ffcf33" ${S}/><circle cx="200" cy="112" r="14" fill="#fff"/>`+g("M162 172h76M162 194h50")+`<rect x="160" y="216" width="80" height="34" rx="10" fill="#ff8f6b"/>`),
  bus: `<rect x="92" y="92" width="216" height="118" rx="22" fill="#ffcf33" ${S}/><path d="M112 114h52v40h-52zM176 114h52v40h-52zM240 114h48v40h-48z" fill="#fff" ${S}/><circle cx="142" cy="212" r="21" fill="#fff" ${S}/><circle cx="258" cy="212" r="21" fill="#fff" ${S}/><path d="M44 126h28M34 154h34" ${S}/>`,
  seat: win([64,96,46,112,78].map((h,i)=>`<rect x="${108+i*40}" y="${226-h}" width="26" height="${h}" rx="7" fill="${i==3?"#ff8f6b":"#9ccbff"}"/>`).join("")),
  sort: `<rect x="60" y="112" width="92" height="76" rx="12" fill="#fff" ${S}/><circle cx="86" cy="138" r="8" fill="#ffcf33"/><path d="M74 174l24-22 16 14 12-10 14 18z" fill="#8fe0c0"/><path d="M168 150h36M204 150l40-66M204 150h40M204 150l40 66" ${S} fill="none"/>${([[84,"#ffcf33"],[150,"#ff8f6b"],[216,"#8fe0c0"]] as [number, string][]).map(([y,c])=>`<rect x="256" y="${y-24}" width="80" height="48" rx="12" fill="${c}" ${S}/>`).join("")}`,
  reply: `<rect x="78" y="70" width="180" height="120" rx="16" fill="#fff" ${S}/><path d="M82 78l86 66 86-66" ${S} fill="none"/><path d="M206 160h110a14 14 0 0 1 14 14v46a14 14 0 0 1-14 14h-16l-20 22v-22h-74a14 14 0 0 1-14-14v-46a14 14 0 0 1 14-14z" fill="${I}"/>`+g("M216 186h88M216 208h54","#fff",7),
  copy: `<path d="M84 110l58-30 58 30v84l-58 30-58-30z" fill="#ff8f6b" ${S}/><path d="M84 110l58 30 58-30M142 140v84" ${S} fill="none"/><rect x="226" y="70" width="106" height="160" rx="14" fill="#fff" ${S}/>`+g("M246 104h64M246 130h64M246 156h64M246 182h36")+g("M246 104h40","#ffcf33",13),
  talk: `<rect x="146" y="60" width="108" height="180" rx="24" fill="${I}"/><rect x="162" y="80" width="76" height="66" rx="12" fill="#8fe0c0"/><circle cx="200" cy="192" r="22" fill="#ffcf33"/>`+g("M112 122q-20 28 0 56M84 104q-34 46 0 92M288 122q20 28 0 56M316 104q34 46 0 92",I,7),
  fall: `<path d="M112 96V56h40M288 96V56h-40M112 204v40h40M288 204v40h-40" ${S} fill="none"/><circle cx="158" cy="176" r="17" fill="#ffcf33" ${S}/><path d="M182 186h70l22 14M200 186l18-26" ${S} fill="none"/><path d="M236 84l24 42h-48z" fill="#ff8f6b" ${S}/><path d="M236 100v10" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
} satisfies Record<string, string>;
export type WorkArtId = keyof typeof WORK_ART;
