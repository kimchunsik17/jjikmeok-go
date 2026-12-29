/**
 * 온디바이스 AI 게임 "사과 찾는 로봇"의 집과 설계 항목.
 * 설계 항목은 공개된 Jetson 예제에서 가져와 단순하게 바꿨다.
 * - 충돌 회피(free/blocked 사진, TensorRT 최적화): https://tokk-nv.github.io/jetbot/master/examples/collision_avoidance.html
 * - 물체 따라가기(물체 인식 + 충돌 회피): https://tokk-nv.github.io/jetbot/master/examples/object_following.html
 * - 카메라로 위치 알기(Isaac ROS Visual SLAM, Orin Nano): https://nvidia-ai-iot.github.io/jetson_isaac_ros_visual_slam_tutorial
 * 확신 기준, 바구니, 배터리, 벽 따라가기, 서버 방식은 게임을 위해 더한 규칙이다.
 */
import { boss, me } from "./story";

export type DesignId = "data" | "detect" | "brain" | "explore";
export type Design = Record<DesignId, string>;

export interface DesignStep {
  id: DesignId;
  part: string;
  title: string;
  question: string;
  hint: string;
  options: { value: string; label: string; meaning: string; /** 이 설계로 실패했을 때의 이유. 없으면 알맞은 설계 */ why?: string }[];
}

export const DESIGN_STEPS: DesignStep[] = [
  {
    id: "data", part: "충돌 회피", title: "부딪히지 않기",
    question: "어떤 사진으로 길을 가르칠까요?",
    hint: "갈 수 있는 곳과 없는 곳을 비교해야 구별할 수 있어요.",
    options: [
      { value: "free", label: "뻥 뚫린 길 사진만", meaning: "지나갈 수 있는 곳만 보여 줘요", why: "막힌 곳을 본 적이 없어서 가구도 길인 줄 알고 부딪혔어요." },
      { value: "both", label: "뚫린 길과 막힌 곳 둘 다", meaning: "두 가지를 골고루 보여 줘요" },
      { value: "blocked", label: "막힌 곳 사진만", meaning: "부딪히는 곳만 보여 줘요", why: "막힌 곳만 배워서 어디를 봐도 막혔다고 생각하고 제자리에서 돌았어요." },
    ],
  },
  {
    id: "detect", part: "물체 인식", title: "사과 알아보기",
    question: "얼마나 확신할 때 사과라고 할까요?",
    hint: "너무 낮으면 비슷한 것도 담고, 너무 높으면 진짜도 지나쳐요. 침실은 어두워요.",
    options: [
      { value: "low", label: "30%만 넘으면", meaning: "조금만 비슷해도 담아요", why: "확신이 30%만 넘어도 담아서 빨간 공과 토마토까지 바구니에 넣었어요." },
      { value: "high", label: "90%가 넘어야", meaning: "아주 확실할 때만 담아요", why: "어두운 침실에서는 확신이 90%까지 오르지 않아서 사과를 보고도 지나쳤어요." },
      { value: "mid", label: "60%가 넘으면", meaning: "꽤 비슷하면 담아요" },
    ],
  },
  {
    id: "brain", part: "두뇌", title: "빠르게 생각하기",
    question: "AI 계산은 어디서 어떻게 할까요?",
    hint: "로봇 안에서, 가볍게 다듬어서 돌리면 빨라요.",
    options: [
      { value: "optimized", label: "로봇 안에서, TensorRT로 가볍게", meaning: "Jetson에 맞게 다듬은 AI를 써요" },
      { value: "raw", label: "로봇 안에서, 원래 크기 그대로", meaning: "다듬지 않은 큰 AI를 써요", why: "큰 AI를 그대로 돌려서 한 걸음마다 오래 생각했고, 배터리가 먼저 떨어졌어요." },
      { value: "server", label: "인터넷 서버로 보내서", meaning: "영상을 보내고 답을 기다려요", why: "침실에서 인터넷이 끊기자 로봇이 멈췄어요. 기기 안에서 계산하면 인터넷이 없어도 돼요." },
    ],
  },
  {
    id: "explore", part: "길 찾기", title: "집 안 돌아다니기",
    question: "어떻게 돌아다니게 할까요?",
    hint: "어디를 가 봤는지 기억하면 빠뜨리는 곳이 없어요.",
    options: [
      { value: "wander", label: "가다가 막히면 왼쪽으로", meaning: "기억하지 않고 계속 움직여요", why: "가 본 곳을 기억하지 못해서 같은 길만 돌았어요." },
      { value: "wall", label: "왼쪽 벽을 따라서", meaning: "벽에 붙어 한 바퀴 돌아요", why: "벽만 따라다니느라 먼 길로 돌았고, 벽에서 먼 사과는 지나쳤어요." },
      { value: "map", label: "지도를 그리며 안 가 본 곳부터", meaning: "카메라로 내 위치를 알아내요" },
    ],
  },
];

/* ---------- 집 ---------- */

export const W = 14;
export const H = 10;
export type Kind = "wall" | "fridge" | "counter" | "bed" | "sofa" | "table" | "shelf" | "plant";
export type Room = "living" | "kitchen" | "bedroom";
export const roomAt = (x: number, y: number): Room => (x < 8 ? "living" : y < 5 ? "kitchen" : "bedroom");

/** 옮길 수 없는 벽과 가구. 문은 (8,2)와 (8,7)이다. */
export const FIXED: { kind: Kind; x: number; y: number; w: number; h: number }[] = [
  { kind: "wall", x: 8, y: 0, w: 1, h: 2 },
  { kind: "wall", x: 8, y: 3, w: 1, h: 4 },
  { kind: "wall", x: 8, y: 8, w: 1, h: 2 },
  { kind: "wall", x: 9, y: 5, w: 5, h: 1 },
  { kind: "fridge", x: 9, y: 0, w: 1, h: 1 },
  { kind: "counter", x: 10, y: 0, w: 3, h: 1 },
  { kind: "bed", x: 12, y: 6, w: 2, h: 2 },
];
/** 충전기 앞 출발 자리와 문 앞은 비워 둔다 */
export const KEEP_CLEAR = [[0, 0], [1, 0], [0, 1], [7, 2], [8, 2], [9, 2], [7, 7], [8, 7], [9, 7]];

export type ItemId = "sofa" | "table" | "shelf" | "plant";
export type Layout = Record<ItemId, { x: number; y: number }>;
export const ITEMS: { id: ItemId; name: string; w: number; h: number }[] = [
  { id: "sofa", name: "소파", w: 2, h: 1 },
  { id: "table", name: "식탁", w: 2, h: 2 },
  { id: "shelf", name: "책장", w: 1, h: 2 },
  { id: "plant", name: "화분", w: 1, h: 1 },
];
export const DEFAULT_LAYOUT: Layout = { sofa: { x: 2, y: 3 }, table: { x: 3, y: 6 }, shelf: { x: 6, y: 0 }, plant: { x: 11, y: 3 } };

/** 사과와 헷갈리는 물건이 놓일 자리. 가구가 있으면 가장 가까운 빈자리로 옮긴다. */
export const SPOTS: { kind: "apple" | "ball" | "tomato"; x: number; y: number }[] = [
  { kind: "apple", x: 4, y: 4 },
  { kind: "apple", x: 0, y: 9 },
  { kind: "apple", x: 13, y: 1 },
  { kind: "apple", x: 13, y: 9 },
  { kind: "apple", x: 6, y: 9 },
  { kind: "ball", x: 6, y: 4 },
  { kind: "tomato", x: 10, y: 1 },
];
export const APPLES = SPOTS.filter((s) => s.kind === "apple").length;
export const BATTERY = 150;

/* ---------- 이야기와 결과 문구 ---------- */

export const INTRO = [
  me("cheer", "이번에는 로봇 개발자가 됐어요!"),
  boss("큰일이네. 사과 다섯 개가 집 안 곳곳으로 굴러가 버렸어. 로봇을 만들어 찾아 주게."),
  boss("두뇌는 Jetson Orin Nano를 쓰게. 작은 컴퓨터지만 AI를 로봇 안에서 바로 돌릴 수 있지."),
  me("idea", "스스로 길을 찾고 사과를 알아보는 로봇! 제가 설계할게요."),
];
export const END_TEXT = {
  win: "로봇이 집 안의 사과를 모두 찾아왔어요!",
  battery: "사과를 다 찾기 전에 배터리가 떨어졌어요.",
  bump: "가구에 세 번 부딪혀서 멈췄어요.",
  spin: "로봇이 제자리에서 빙글빙글 돌기만 했어요.",
  offline: "침실에서 인터넷이 끊겨 로봇이 멈췄어요.",
  basket: "사과가 아닌 것까지 담아서 바구니가 꽉 찼어요.",
  loop: "로봇이 같은 길만 계속 돌았어요.",
  missed: "집을 다 돌았는데 사과를 지나쳤어요.",
};
