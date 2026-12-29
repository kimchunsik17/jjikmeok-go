/**
 * 온디바이스 AI 게임 "잃어버린 사과 찾기"의 집과 설계 항목.
 * 설계 항목은 공개된 Jetson 예제에서 가져와 단순하게 바꿨다.
 * - 충돌 회피(free/blocked 사진, TensorRT 최적화): https://tokk-nv.github.io/jetbot/master/examples/collision_avoidance.html
 * - 물체 따라가기(물체 인식 + 충돌 회피): https://tokk-nv.github.io/jetbot/master/examples/object_following.html
 * - 카메라로 위치 알기(Isaac ROS Visual SLAM, Orin Nano): https://nvidia-ai-iot.github.io/jetson_isaac_ros_visual_slam_tutorial
 * 확신 기준, 바구니, 배터리, 벽 따라가기, 서버 방식은 게임을 위해 더한 규칙이다.
 */
import type { Step, Words } from "@/lib/play";

export type DesignId = "data" | "detect" | "brain" | "explore";
export type Design = Record<DesignId, string>;

/** 누르면 풀이가 나오는 말. 문장 안에서는 {이름}으로 적는다 */
export const WORDS: Words = {
  rate: ["인식률", "AI가 “이건 사과야” 하고 확신하는 정도예요. 100%에 가까울수록 확신해요."],
  limit: ["임계값", "이 숫자를 넘어야 사과로 인정해요. 영어로는 threshold예요."],
  device: ["온디바이스 AI", "인터넷 서버에 묻지 않고, 로봇이나 휴대폰 같은 기기 안에서 바로 돌아가는 AI예요."],
  path: ["길 찾기 알고리즘", "어디로, 어떤 순서로 갈지 정해 둔 규칙이에요."],
};

/** 로봇을 꾸미는 네 단계. why가 없는 카드가 알맞은 설계다 */
export const STEPS: Step<DesignId>[] = [
  {
    id: "data",
    q: "어떤 경우에 길을 저장할까요?",
    hint: "필요 없어 보이는 정보도 때론 필요할 수도 있어요.",
    cards: [
      { v: "free", name: "빈 길만", why: "막힌 곳을 본 적이 없어서 가구도 길인 줄 알고 부딪혔어요." },
      { v: "blocked", name: "막힌 곳만", why: "막힌 곳만 배워서 어디를 봐도 막혔다고 생각하고 제자리에서 돌았어요." },
      { v: "both", name: "둘 다" },
    ],
  },
  {
    id: "detect",
    q: "{limit}을 얼마로 잡아야 할까요?",
    hint: "너무 낮으면 사과가 아닌 것도 사과라고 생각하고, 너무 높으면 진짜도 가짜로 생각해요. 침실의 사과는 어두워서 판단하기 어려울 수 있어요.",
    cards: [
      { v: "low", name: "30%만 넘으면", why: "조금만 닮아도 통과시켜서 빨간 공과 토마토도 사과라고 생각했어요." },
      { v: "mid", name: "60%가 넘으면" },
      { v: "high", name: "90%가 넘어야", why: "어두운 침실에서는 90%를 넘지 못해서 진짜 사과도 사과가 아니라고 생각했어요." },
    ],
  },
  {
    id: "brain",
    q: "AI를 어디에 둘까요?",
    sub: "먼저 알아 두기: {device}",
    hint: "원본 모델은 너무 무겁고, 인터넷 연결은 딜레이가 커요.",
    cards: [
      { v: "optimized", name: "가벼운 모델을 로봇 안에 넣기" },
      {
        v: "raw",
        name: "원래 모델 그대로 로봇 안에 넣기",
        why: "큰 AI를 그대로 돌려서 한 번 움직일 때마다 너무 오랫동안 생각했고 배터리가 먼저 떨어졌어요.",
      },
      { v: "server", name: "인터넷 서버에 있는 모델 쓰기", why: "침실에서 인터넷이 끊기자 로봇이 멈췄어요." },
    ],
  },
  {
    id: "explore",
    q: "집 안을 탐색할 땐 어떤 방식이 좋을까요?",
    hint: "어디를 가 봤는지 기록하면 빠뜨리는 곳이 없어요.",
    cards: [
      { v: "wall", name: "왼쪽 벽을 짚으면서", why: "벽만 따라다니느라 먼 길로 돌았고 벽에서 먼 사과는 지나쳐버렸어요." },
      { v: "wander", name: "만나는 벽마다 짚어가며", why: "가 본 곳을 기억하지 못해서 같은 길만 돌았어요." },
      { v: "map", name: "가는 길마다 지도를 그리면서" },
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
export const KEEP_CLEAR = [
  [0, 0],
  [1, 0],
  [0, 1],
  [7, 2],
  [8, 2],
  [9, 2],
  [7, 7],
  [8, 7],
  [9, 7],
];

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

/* ---------- 결과와 로봇의 말 ---------- */

/** 멈춘 까닭 */
export const FAIL_TEXT = {
  battery: "배터리가 다 됐어요",
  bump: "쿵! 부딪혀서 멈췄어요",
  spin: "빙글빙글 돌기만 했어요",
  offline: "침실에서 멈췄어요",
  basket: "바구니가 꽉 찼어요",
  loop: "같은 길만 돌았어요",
  missed: "사과를 지나쳤어요",
};
/** 달리는 동안 로봇이 하는 말. 앞은 규칙 코드가 내는 말의 앞부분이다 */
export const ROBOT_SAYS: [string, string][] = [
  ["출발", "시스템 정상. 출발!"],
  ["지도에 없는", "맵 데이터에 없는 지역 추가 중.."],
  ["왼쪽 벽", "왼쪽 벽 감지. 벽 따라 이동 중.."],
  ["앞으로", "전방 이상 없음. 직진 중.."],
  ["앞이 막", "전방 장애물 감지. 방향 전환 중.."],
  ["사과를 찾", "사과 신호 포착! 접근 중.."],
  ["사과를 담", "사과 확보. 바구니에 저장 완료!"],
  ["쿵", "쿵! 충돌 감지. 삐빅.."],
  ["여기도", "여기도 막힘.. 저기도 막힘.. 계산 불가.."],
  ["어?", "어? 방금 지나온 곳과 같은 장소.."],
  ["인터넷", "인터넷 오류… 서버의 응답 대기 중.."],
  ["지도를 다", "지도 완성. 그런데 사과가 부족함.."],
  ["배터리", "배터리 0%.. 절전 모드.."],
];
