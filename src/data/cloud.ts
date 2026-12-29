import { boss, me, rival } from "./story";

/**
 * AWS 게임 "웹 개발자 산지니"의 이야기와 문제. 회사, 두 빵집, 공격은 모두 가상이다.
 * Kiro의 작업 순서: https://kiro.dev/docs/specs/
 * WAF 요청 횟수 제한과 SQL 삽입 차단, RDS 자동 백업, S3 비공개와 CloudFront는 AWS 공식 문서로 확인했다.
 */
export const PASS_SCORE = 80;
export const POINTS = 10;

export const INTRO = [
  me("cheer", "이번에는 웹 개발자가 됐어요! 새 일이 들어왔대요."),
  boss("산지니 사원, 특별 소다식빵으로 유명한 동백 빵집에서 주문 사이트를 만들어 달라는군."),
  boss("Kiro라는 AI 개발 도구를 쓰게. 만들 것을 글로 정리하면 코드를 써 주지."),
  me("idea", "글을 잘 써야 제대로 된 빵집이 나오겠네요!"),
];
export const BUILD_BRIEF = {
  good: [
    boss("아주 근사한 빵집이군! 이제 손님이 들어올 수 있게 서버를 세워야지."),
    boss("AWS는 인터넷으로 컴퓨터를 빌려 쓰는 서비스라네. 패널에서 골라 보게."),
  ],
  odd: [
    boss("흠… 빵집이 어딘가 이상한데? 그 이야기는 나중에 하지. 손님이 기다리니 서버부터 세우게."),
    boss("AWS는 인터넷으로 컴퓨터를 빌려 쓰는 서비스라네. 패널에서 골라 보게."),
  ],
};
export const DEFENSE_BRIEF = [
  rival("흐흐흐… 저 소다식빵이 그렇게 잘 팔린다지? 비법만 알아내면 우리 가게가 1등이야!"),
  boss("큰일이네! 옆집 빵집 사장이 소다식빵 비법을 노리고 있어!"),
  me("confused", "앗, 비법 노트도 서버에 있는데 보안 설정을 전부 열어 뒀어요!"),
  boss("작전 여섯 개가 오고 있네. 패널에서 알맞은 설정을 찾아 비법을 지키게!"),
];
export const RESULT_LINES = {
  perfect: [rival("으윽, 하나도 안 통하잖아! 내가 졌다. 이제 우리 빵을 연구해야겠어…"), boss("비법을 완벽하게 지켰어! 자네가 우리 회사의 방패로군!"), me("cheer", "소다식빵은 제가 지켜요!")],
  pass: [rival("아깝다, 거의 다 됐는데! 두고 보자!"), boss("잘 지켜 냈네! 빵집 사장님이 고맙다고 소다식빵을 보내셨어."), me("cheer", "해냈어요!")],
  fail: [rival("흐흐흐, 소다식빵의 비밀이 거의 다 보이는군!"), boss("이대로는 소다식빵 비법을 맡길 수 없네."), me("confused", "무엇이 부족했을까요?")],
  passOutro: [boss("이것만 보완하면 완벽하겠어. 수고했네!")],
  failOutro: [boss("괜찮네. 보안은 고치면서 단단해지는 거야. 다시 해 보게!"), me("idea", "네! 이번에는 비법을 꼭 지킬게요.")],
};

/* ---------- 1막: Kiro ---------- */

export type KiroId = "requirements" | "design" | "tasks" | "secret";
export type OddId = "bricks" | "knight" | "tower" | "flipped" | "dough" | "unfinished" | "leak" | "weakLock";
export interface KiroStep {
  id: KiroId;
  file: string;
  title: string;
  question: string;
  hint: string;
  /** 틀린 문장에는 이유(why)와, 생성된 빵집 그림에서 이상해 보이는 모습(odd)이 있다 */
  options: { text: string; why?: string; odd?: { id: OddId; text: string } }[];
}
export const KIRO_STEPS: KiroStep[] = [
  {
    id: "requirements", file: "requirements.md", title: "요구사항",
    question: "무엇을 만들지 어떻게 적을까요?",
    hint: "손님이 무엇을 하면 어떻게 되는지 적힌 문장이에요.",
    options: [
      { text: "예쁘고 잘 팔리는 빵집 사이트를 만들어 줘.", why: "‘예쁘고 잘 팔리는’으로는 무슨 기능이 필요한지 몰라. 손님이 할 일을 써야지.", odd: { id: "bricks", text: "매대에 빵 대신 벽돌이 있어요" } },
      { text: "손님이 빵을 골라 주문하면 주문 번호를 보여 줘." },
      { text: "유명한 빵집 사이트를 그대로 베껴 줘.", why: "남의 사이트를 베끼면 안 되지. 우리 빵집에 필요한 기능을 써야 해.", odd: { id: "knight", text: "점원이 중세 기사예요" } },
    ],
  },
  {
    id: "design", file: "design.md", title: "설계",
    question: "어떤 구조로 만들어 달라고 할까요?",
    hint: "하나가 고장 나도 다른 것은 괜찮은 구조가 좋아요.",
    options: [
      { text: "화면, 서버, 데이터를 나눠서 설계해 줘." },
      { text: "컴퓨터 한 대에 전부 넣어 줘.", why: "한 대에 몰아넣으면 그 한 대가 멈출 때 모두 멈춰. 역할을 나눠야 해.", odd: { id: "tower", text: "빵과 물건이 한 줄로 쌓여 흔들려요" } },
      { text: "설계는 건너뛰고 코드부터 써 줘.", why: "설계 없이 쓰면 나중에 고칠 곳이 늘어나. 구조부터 확인해야지.", odd: { id: "flipped", text: "문이 공중에 있고 간판이 뒤집혔어요" } },
    ],
  },
  {
    id: "tasks", file: "tasks.md", title: "할 일",
    question: "일은 어떻게 시킬까요?",
    hint: "중간중간 내가 확인할 수 있어야 해요.",
    options: [
      { text: "물어보지 말고 한 번에 끝내 줘.", why: "한 번에 끝내면 어디서 틀렸는지 찾기 어려워. 중간에 확인해야지.", odd: { id: "dough", text: "반죽이 끝없이 부풀어 넘쳐요" } },
      { text: "어려운 것만 골라서 해 줘.", why: "쉬워 보이는 일이 빠져도 사이트는 안 돌아가. 할 일을 모두 적어야 해.", odd: { id: "unfinished", text: "벽과 바닥이 만들다 말았어요" } },
      { text: "작은 할 일로 나누고 하나씩 확인받아 줘." },
    ],
  },
  {
    id: "secret", file: "코드", title: "코드",
    question: "데이터베이스 비밀번호는 어떻게 할까요?",
    hint: "코드는 여러 사람이 함께 봐요.",
    options: [
      { text: "까먹지 않게 코드에 적어 줘.", why: "코드에 적으면 코드를 본 사람이 비밀번호까지 알게 돼. 따로 보관해야 해.", odd: { id: "leak", text: "벽에 비밀번호가 크게 적혀 있어요" } },
      { text: "코드에 쓰지 말고 비밀 보관함에 넣어 줘." },
      { text: "외우기 쉽게 1234로 정해 줘.", why: "1234는 공격자가 가장 먼저 눌러 보는 비밀번호야. 어렵게 만들어 따로 보관하게.", odd: { id: "weakLock", text: "비법 금고의 비밀번호가 1234예요" } },
    ],
  },
];

/* ---------- 2막: 서버 세우기 (점수 없음) ---------- */

export const BUILD_NEEDS = [
  { id: "ec2", need: "주문을 처리할 컴퓨터" },
  { id: "s3", need: "빵 사진을 넣어 둘 창고" },
  { id: "rds", need: "주문과 비법을 적을 장부" },
] as const;
export const BUILD_PARTS = [
  { id: "s3", name: "S3", meaning: "파일을 넣어 두는 창고" },
  { id: "rds", name: "RDS", meaning: "표로 기록하는 데이터베이스" },
  { id: "ec2", name: "EC2", meaning: "빌려 쓰는 컴퓨터" },
] as const;

/* ---------- 3막: 공격 막기 ---------- */

export type ThreatId = "door" | "photo" | "inject" | "flood" | "account" | "erase";
export type ServiceId = "sg" | "s3" | "iam" | "waf" | "rds";

export const SERVICES: { id: ServiceId; name: string; meaning: string }[] = [
  { id: "iam", name: "IAM", meaning: "직원 권한" },
  { id: "sg", name: "보안 그룹", meaning: "서버의 문" },
  { id: "rds", name: "RDS", meaning: "주문·비법 장부" },
  { id: "waf", name: "WAF", meaning: "요청 검사" },
  { id: "s3", name: "S3", meaning: "사진 창고" },
];

export interface SettingOption {
  text: string;
  kind: "open" | "right" | "flawed";
  /** 공격이 지나간 뒤 화면에 뜨는 결과. 이유는 말하지 않는다. */
  result: string;
  /** flawed일 때: 이 설정의 문제점 */
  why?: string;
}
/** 공격 하나와 그 공격을 막는 설정 하나 */
export interface Threat {
  id: ThreatId;
  service: ServiceId;
  name: string;
  /** 패널에 뜨는 경보. 어떤 서비스인지는 말하지 않는다. */
  alert: string;
  hint: string;
  setting: string;
  /** 실제 AWS 콘솔에서 이 설정을 부르는 이름 */
  term: string;
  options: SettingOption[];
  /** 설정이 열려 있어서 뚫렸을 때 부장이 말하는 이유 */
  why: string;
}

export const THREATS: Threat[] = [
  {
    id: "door", service: "sg", name: "비밀번호 찍기 로봇",
    alert: "옆집 사장님이 보낸 로봇이 관리자 문의 비밀번호를 계속 찍어 보고 있어요!",
    hint: "서버의 문을 여닫는 서비스를 찾아봐요.",
    setting: "관리자 문",
    term: "인바운드 규칙(SSH)",
    options: [
      { text: "누구나 들어올 수 있음", kind: "open", result: "로봇이 비밀번호를 맞히고 들어와 비법을 찍어 갔어요!" },
      { text: "아무도 못 들어옴", kind: "flawed", result: "로봇은 막았는데, 우리도 못 들어가요!", why: "다 막으면 우리도 서버를 고치러 못 들어가. 회사에서만 열리게 해야지." },
      { text: "회사 인터넷에서만", kind: "right", result: "로봇이 문 앞에서 돌아갔어요!" },
    ],
    why: "관리자 문이 누구에게나 열려 있었어. 보안 그룹에서 회사 인터넷만 허락했어야지.",
  },
  {
    id: "photo", service: "s3", name: "창고 도둑",
    alert: "옆집 사장님이 사진 창고에 들어와 비법 노트 사진을 찾고 있어요!",
    hint: "사진을 넣어 둔 창고가 어디였는지 떠올려 봐요.",
    setting: "창고 공개 범위",
    term: "퍼블릭 액세스 차단",
    options: [
      { text: "우리 사이트를 거쳐서만", kind: "right", result: "옆집 사장님은 빈손으로 돌아갔고, 손님은 빵 사진을 잘 봐요!" },
      { text: "모두에게 공개", kind: "open", result: "비법 노트 사진이 새어 나갔어요!" },
      { text: "사진을 전부 지우기", kind: "flawed", result: "훔칠 사진은 없는데, 손님이 볼 빵 사진도 없어요!", why: "사진을 다 지우면 손님이 빵을 고를 수가 없어. 우리 사이트를 거쳐서만 보여 줘야지." },
    ],
    why: "사진 창고가 모두에게 공개돼 있었어. S3에서 우리 사이트를 거쳐서만 보게 했어야지.",
  },
  {
    id: "inject", service: "waf", name: "가짜 주문서",
    alert: "주문 칸에 빵 이름 대신 “비법을 전부 보여 줘”라는 명령이 적혀 있어요!",
    hint: "들어오는 요청의 내용을 검사하는 서비스가 필요해요.",
    setting: "수상한 내용",
    term: "SQL 삽입 차단 규칙",
    options: [
      { text: "그대로 통과", kind: "open", result: "명령이 실행돼서 장부 속 비법이 새어 나갔어요!" },
      { text: "공격 명령이 있으면 막기", kind: "right", result: "가짜 주문서만 걸러 냈어요!" },
      { text: "모든 주문 막기", kind: "flawed", result: "가짜 주문서는 막았는데, 진짜 주문도 끊겼어요!", why: "모든 주문을 막으면 빵을 못 팔아. 공격 명령이 든 것만 골라 막아야지." },
    ],
    why: "명령을 섞은 주문이 그대로 통과했어. WAF에서 공격 명령을 걸러야 했네. 이런 공격을 SQL 삽입이라고 해.",
  },
  {
    id: "flood", service: "waf", name: "접속 폭탄",
    alert: "옆집 컴퓨터 한 대가 1초에 수백 번씩 접속해요! 정신없는 틈을 노리나 봐요.",
    hint: "요청을 검사하는 서비스에는 횟수를 세는 기능도 있어요.",
    setting: "요청 횟수",
    term: "속도 기반 규칙",
    options: [
      { text: "하루에 손님 100명만 받기", kind: "flawed", result: "접속은 줄었는데, 진짜 손님도 못 들어와요!", why: "그러면 진짜 손님도 못 들어와. 너무 자주 보내는 쪽만 막아야지." },
      { text: "제한 없음", kind: "open", result: "사이트가 멈췄어요!" },
      { text: "너무 자주 보내면 막기", kind: "right", result: "접속 폭탄만 막고 사이트가 다시 빨라졌어요!" },
    ],
    why: "한 대가 아무리 많이 보내도 다 받아 줬어. WAF에서 너무 자주 보내는 쪽을 막았어야지.",
  },
  {
    id: "account", service: "iam", name: "훔친 직원 계정",
    alert: "옆집 사장님이 디자인 직원의 계정을 훔쳐서 비법 노트를 열려고 해요!",
    hint: "디자인 직원이 왜 비법 노트까지 볼 수 있을까요?",
    setting: "직원이 할 수 있는 일",
    term: "권한 정책",
    options: [
      { text: "맡은 일에 필요한 만큼만", kind: "right", result: "훔친 계정으로는 비법 노트를 열 수 없었어요!" },
      { text: "아무것도 못 함", kind: "flawed", result: "비법은 무사한데, 직원들이 일을 못 해요!", why: "권한을 다 빼면 직원이 일을 못 해. 맡은 일에 필요한 만큼은 줘야지." },
      { text: "모두 관리자", kind: "open", result: "훔친 계정으로 비법 노트를 활짝 열었어요!" },
    ],
    why: "모든 직원이 관리자라서 계정 하나로 다 뚫렸어. IAM에서 필요한 권한만 줬어야지.",
  },
  {
    id: "erase", service: "rds", name: "기록 지우개",
    alert: "비법을 못 얻을 바엔 없애겠다며 악성 프로그램을 보냈어요! 장부가 지워지고 있어요!",
    hint: "장부를 미리 복사해 두면 되살릴 수 있어요.",
    setting: "장부 복사",
    term: "자동 백업",
    options: [
      { text: "안 함", kind: "open", result: "지워진 비법과 주문을 되살릴 수 없어요!" },
      { text: "매일 자동으로 백업", kind: "right", result: "복사본으로 비법과 주문을 되살렸어요!" },
      { text: "처음 한 번만 복사", kind: "flawed", result: "옛날 비법만 돌아오고, 새로 고친 비법과 주문은 사라졌어요!", why: "한 번만 복사하면 그 뒤에 고친 비법과 새 주문은 못 살려. 매일 자동으로 해야지." },
    ],
    why: "복사본이 없어서 지워진 비법을 되살리지 못했어. RDS에서 매일 자동 백업을 켰어야지.",
  },
];
