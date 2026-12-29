import type { PblId } from "@/lib/types";

/* 추천에 쓰는 자료. 지원 대상은 2026 모집 공고에서 옮겼고, 나머지 기준은 찍먹go가 정한 예시다. */

export type Skill = "code" | "ai" | "data" | "web" | "server" | "device" | "words" | "design" | "business" | "science" | "people";

/** 과목 이름에 이 낱말이 있으면 그 힘을 길렀다고 본다. 위에서부터 보고 여러 개가 맞을 수 있다. */
export const SKILLS: Record<Skill, { name: string; words: RegExp; not?: RegExp }> = {
  code: { name: "코딩", words: /프로그래밍|파이썬|python|자바|java|코딩|알고리즘|자료구조|소프트웨어|컴퓨팅\s*사고|컴퓨터\s*(개론|입문|언어)|객체지향|컴파일러|c언어|c\+\+/i },
  ai: { name: "AI", words: /인공지능|기계\s*학습|머신\s*러닝|딥\s*러닝|심층\s*학습|컴퓨터\s*비전|자연어\s*처리|생성형|패턴\s*인식|강화\s*학습|영상\s*처리|신경망|(^|[^a-z])ai([^a-z]|$)/i },
  data: { name: "데이터", words: /통계|데이터|확률|빅데이터|계량|조사\s*방법|조사\s*분석|수치\s*해석|선형대수|회귀|데이터\s*마이닝/, not: /데이터\s*(구조|통신)|데이터베이스/ },
  web: { name: "웹·앱", words: /웹|모바일|인터넷|앱\s*(개발|프로)|데이터베이스|소프트웨어\s*공학|인간\s*컴퓨터|ux|ui/i },
  server: { name: "서버", words: /운영\s*체제|네트워크|클라우드|분산|컴퓨터\s*구조|보안|시스템\s*프로그래밍|데이터\s*통신|데이터베이스/, not: /사회\s*네트워크|사회\s*보안/ },
  device: { name: "기계·회로", words: /회로|임베디드|로봇|제어|센서|마이크로|사물\s*인터넷|디지털\s*논리|논리\s*설계|메카트로닉스|신호|동역학|기계\s*설계|자동차|전자기/, not: /통제/ },
  words: { name: "글·언어", words: /글쓰기|작문|문학|국어|국문|언어|영어|번역|문법|한문|비평|미디어|저널|커뮤니케이션|철학|역사|사학|고전|독해|스토리/, not: /프로그래밍\s*언어|컴퓨터\s*언어|c언어|자연어/i },
  design: { name: "디자인", words: /디자인|드로잉|조형|색채|시각|일러스트|회화|공예|사진|영상\s*(제작|디자인)|애니메이션|건축\s*설계/ },
  business: { name: "기획·경영", words: /경영|마케팅|회계|재무|경제|창업|기획|조직|무역|유통|소비자|생산\s*관리|품질|경영\s*과학|금융/ },
  science: { name: "과학", words: /물리|화학|생물|생명|해부|생리|약리|역학|미생물|지구|대기|유전|미적분|공학\s*수학|재료|열전달/ },
  people: { name: "사람 이해", words: /심리|상담|간호|교육|사회|복지|건강|보건|아동|행정|정책|정치|인류|법|윤리|환자|의료/, not: /사회\s*네트워크\s*분석|문법|방법|기법/ },
};

/* ---------- 나에 대한 질문 ---------- */

export type FieldId = "cs" | "ai" | "industrial" | "engineering" | "science" | "humanities" | "business" | "arts" | "health" | "education";

export interface Field {
  id: FieldId;
  name: string;
  /** 성적표에서 읽은 학과 이름을 알아보는 낱말. 위에서부터 먼저 맞는 것을 쓴다. */
  words: RegExp;
  /** 팀에서 맡기 좋은 역할 */
  role: string;
  /** 전공을 살린 프로젝트 예시 */
  ideas: { nvidia: string; sprint: string };
}

export const FIELDS: Field[] = [
  { id: "cs", name: "정보컴퓨터공학부", words: /정보컴퓨터|컴퓨터공학|디자인테크놀로지/, role: "핵심 기능을 만드는 개발 담당", ideas: { nvidia: "학교 규정을 찾아 답하는 AI", sprint: "팀 과제 일정을 나눠 주는 웹 서비스" } },
  { id: "ai", name: "인공지능 관련 전공", words: /인공지능|AI|데이터사이언스/, role: "AI를 고르고 다듬는 담당", ideas: { nvidia: "논문을 찾아 비교해 주는 AI", sprint: "수업 녹음을 정리해 주는 서비스" } },
  { id: "industrial", name: "산업공학과", words: /산업공학/, role: "일의 흐름을 정리하는 기획 담당", ideas: { nvidia: "공장 작업 설명서를 찾아 답하는 AI", sprint: "학생 식당 줄을 줄이는 예약 서비스" } },
  { id: "engineering", name: "그 밖의 공학", words: /공학|기계|전기|전자|건축|조선|토목|재료|화공|항공/, role: "현장의 문제를 알려 주는 기술 담당", ideas: { nvidia: "장비 설명서를 찾아 고장 원인을 알려 주는 AI", sprint: "실험실 장비 예약과 안전 점검 서비스" } },
  { id: "science", name: "자연과학", words: /수학|통계|물리|화학|생명|생물|지질|대기|해양|분자/, role: "숫자가 맞는지 따지는 데이터 담당", ideas: { nvidia: "실험 논문을 찾아 정리해 주는 AI", sprint: "실험 기록을 그래프로 바꿔 주는 서비스" } },
  { id: "education", name: "사범·교육", words: /교육|유아/, role: "쉽게 설명하고 이끄는 발표 담당", ideas: { nvidia: "교과서를 근거로 답하는 공부 도우미", sprint: "학생 수준에 맞춰 문제를 내는 서비스" } },
  { id: "health", name: "의료·생활·체육", words: /간호|의학|의예|치의|약학|한의|식품|영양|의류|체육|스포츠|아동|보건|실내/, role: "쓰는 사람의 안전을 챙기는 담당", ideas: { nvidia: "건강 안내문을 찾아 쉽게 풀어 주는 AI", sprint: "약 먹을 시간을 알려 주는 서비스" } },
  { id: "business", name: "경영·경제", words: /경영|경제|무역|회계|관광|컨벤션|금융/, role: "쓸 사람과 가치를 정하는 기획 담당", ideas: { nvidia: "기업 보고서를 찾아 비교해 주는 AI", sprint: "동네 가게의 손님 후기를 정리하는 서비스" } },
  { id: "arts", name: "예술·디자인", words: /디자인|미술|조형|음악|무용|예술|영상|한국화|공예|국악/, role: "보기 쉽고 쓰기 편하게 만드는 화면 담당", ideas: { nvidia: "작품 자료를 찾아 해설해 주는 AI", sprint: "공연과 전시를 추천하는 서비스" } },
  { id: "humanities", name: "인문·사회", words: /국어|국문|영어|영문|문학|어학|사학|철학|한문|언어|사회|심리|행정|정치|외교|미디어|커뮤니케이션|문헌정보|고고|법학|공공정책/, role: "질문과 글을 다듬는 내용 담당", ideas: { nvidia: "옛 문헌이나 법 자료를 찾아 답하는 AI", sprint: "어려운 공지를 쉽게 바꿔 주는 서비스" } },
];

export const YEARS = [1, 2, 3, 4] as const;
export const SEASONS = [
  { value: "both", label: "둘 다 좋아요" },
  { value: "여름", label: "여름방학" },
  { value: "겨울", label: "겨울방학" },
] as const;

export const LEVELS = [
  { value: 0, label: "해 본 적 없어요", description: "코딩이 처음이에요", me: "코딩이 처음이어도 시작할 수 있어요" },
  { value: 1, label: "따라 해 봤어요", description: "수업이나 영상을 보며 코드를 쳐 봤어요", me: "코드를 따라 쳐 본 경험이면 수업을 따라갈 수 있어요" },
  { value: 2, label: "혼자 만들어 봤어요", description: "작은 프로그램이나 과제를 스스로 끝냈어요", me: "혼자 만들어 본 경험이 있어서 빨리 시작할 수 있어요" },
  { value: 3, label: "팀으로 만들어 봤어요", description: "프로젝트나 공모전에서 결과물을 냈어요", me: "팀 프로젝트 경험이 큰 도움이 돼요" },
] as const;

export const DONE: { id: string; label: string; skills: Skill[] }[] = [
  { id: "python", label: "Python 기초", skills: ["code"] },
  { id: "chatgpt", label: "AI로 글이나 코드 만들기", skills: [] },
  { id: "excel", label: "엑셀로 자료 정리", skills: ["data"] },
  { id: "website", label: "웹사이트나 앱 만들기", skills: ["code", "web"] },
  { id: "model", label: "AI 모델 학습시키기", skills: ["ai", "code"] },
  { id: "server", label: "서버나 클라우드 쓰기", skills: ["server"] },
  { id: "maker", label: "아두이노나 로봇", skills: ["device"] },
  { id: "design", label: "포스터나 화면 디자인", skills: ["design"] },
  { id: "plan", label: "행사나 서비스 기획", skills: ["business"] },
];

export type WishId = "answer" | "service" | "robot" | "server" | "data" | "local";

export const WISHES: { id: WishId; label: string; description: string; fit: Record<PblId, number> }[] = [
  { id: "answer", label: "자료를 찾아 답하는 AI", description: "챗봇, 공부 도우미", fit: { nvidia: 3, genai: 3, sprint: 1, cloud: 1, ondevice: 1 } },
  { id: "service", label: "사람들이 쓰는 앱이나 웹", description: "아이디어를 서비스로", fit: { sprint: 3, genai: 2, cloud: 1, nvidia: 1, ondevice: 0 } },
  { id: "robot", label: "보고 움직이는 기계", description: "로봇, 카메라, 작은 기기", fit: { ondevice: 3, nvidia: 1, sprint: 0, cloud: 0, genai: 0 } },
  { id: "server", label: "멈추지 않는 큰 서비스", description: "서버, 클라우드, 보안", fit: { cloud: 3, genai: 2, sprint: 1, nvidia: 0, ondevice: 0 } },
  { id: "data", label: "내 전공 자료를 읽는 AI", description: "논문, 통계, 기록", fit: { nvidia: 3, cloud: 2, genai: 2, sprint: 1, ondevice: 1 } },
  { id: "local", label: "인터넷 없이 내 기기에서 도는 AI", description: "로컬 LLM, 개인정보 보호", fit: { ondevice: 3, nvidia: 1, genai: 1, cloud: 0, sprint: 0 } },
];

/** 전공마다 다른 선택지. kind는 WISHES 가운데 가장 가까운 것이다. */
export const TOPICS: Record<FieldId, { label: string; kind: WishId }[]> = {
  cs: [
    { label: "내 노트북에서 도는 로컬 AI", kind: "local" },
    { label: "코드를 검토해 주는 AI", kind: "answer" },
    { label: "접속이 몰려도 버티는 서비스", kind: "server" },
    { label: "학교생활을 돕는 앱", kind: "service" },
  ],
  ai: [
    { label: "작은 기기에 넣는 이미지 인식", kind: "robot" },
    { label: "여러 도구를 쓰는 AI 에이전트", kind: "answer" },
    { label: "모델을 계속 다시 학습시키는 시스템", kind: "server" },
    { label: "데이터로 앞일 예측하기", kind: "data" },
  ],
  industrial: [
    { label: "불량품을 찾아내는 카메라", kind: "robot" },
    { label: "공장 데이터로 고장 예측하기", kind: "data" },
    { label: "작업 설명서를 찾아 주는 AI", kind: "answer" },
    { label: "줄과 대기 시간을 줄이는 서비스", kind: "service" },
  ],
  engineering: [
    { label: "스스로 움직이는 기계", kind: "robot" },
    { label: "센서 기록에서 이상 찾기", kind: "data" },
    { label: "설계 기준을 찾아 답하는 AI", kind: "answer" },
    { label: "현장 안전을 점검하는 앱", kind: "service" },
  ],
  science: [
    { label: "실험 논문을 읽고 비교하는 AI", kind: "answer" },
    { label: "실험 결과 분석과 예측", kind: "data" },
    { label: "현미경 사진을 알아보는 기기", kind: "robot" },
    { label: "과학을 쉽게 보여 주는 웹", kind: "service" },
  ],
  education: [
    { label: "교과서로 답하는 공부 도우미", kind: "answer" },
    { label: "수준에 맞는 문제를 내는 앱", kind: "service" },
    { label: "학습 기록에서 어려운 부분 찾기", kind: "data" },
    { label: "아이와 대화하는 작은 로봇", kind: "robot" },
  ],
  health: [
    { label: "건강 안내문을 쉽게 풀어 주는 AI", kind: "answer" },
    { label: "약과 운동을 챙겨 주는 앱", kind: "service" },
    { label: "건강 기록에서 위험 신호 찾기", kind: "data" },
    { label: "병원 안에서만 도는 AI", kind: "local" },
  ],
  business: [
    { label: "손님 후기와 매출 분석", kind: "data" },
    { label: "창업 아이디어를 서비스로", kind: "service" },
    { label: "기업 보고서를 비교하는 AI", kind: "answer" },
    { label: "무인 매장에서 쓰는 카메라", kind: "robot" },
  ],
  arts: [
    { label: "작품을 보여 주는 웹", kind: "service" },
    { label: "작품을 해설하는 AI", kind: "answer" },
    { label: "관람객에게 반응하는 전시물", kind: "robot" },
    { label: "취향을 읽고 추천하기", kind: "data" },
  ],
  humanities: [
    { label: "옛 문헌이나 법 자료를 찾아 답하는 AI", kind: "answer" },
    { label: "여론과 댓글 분석", kind: "data" },
    { label: "어려운 글을 쉽게 바꿔 주는 웹", kind: "service" },
    { label: "번역을 돕는 작은 기기", kind: "robot" },
  ],
};

/** 직접 적은 글에서 찾는 낱말 */
export const HINTS: Record<WishId, RegExp> = {
  local: /로컬|온디바이스|오프라인|인터넷\s*없이|폐쇄망/i,
  robot: /로봇|드론|카메라|센서|자율\s*주행|아두이노|기기/i,
  answer: /챗봇|질문|답변|검색|llm|rag|상담|문서|번역|에이전트/i,
  service: /앱|웹|서비스|사이트|게임|창업|플랫폼/i,
  server: /서버|클라우드|aws|보안|해킹|네트워크/i,
  data: /데이터|통계|분석|논문|예측|추천/i,
};

/** 얻고 싶은 것. 과정마다 적은 이유는 모두 모집 공고에서 옮겼다. */
export const GOALS: { id: string; label: string; why: Partial<Record<PblId, string>> }[] = [
  { id: "major", label: "내 전공에 AI 더하기", why: { nvidia: "전공과 상관없이 들을 수 있어요.", sprint: "전 학과가 함께 아이디어를 내요." } },
  { id: "try", label: "나와 맞는지 알아보기", why: { sprint: "아이디어부터 배포까지 한 번씩 다 해 봐요." } },
  { id: "job", label: "AI 분야 취업", why: { nvidia: "AI 분야 취업을 바라는 사람에게 추천하는 과정이에요.", cloud: "AI·클라우드 취업 준비에 맞춘 과정이에요." } },
  { id: "portfolio", label: "보여 줄 결과물", why: { nvidia: "마지막 40시간 동안 프로젝트와 포트폴리오를 만들어요.", sprint: "직접 만든 서비스를 배포하고 발표해요.", cloud: "포트폴리오가 필요한 사람에게 추천하는 과정이에요.", genai: "기업의 실제 과제로 만든 결과물이 남아요.", ondevice: "작은 컴퓨터에서 도는 AI를 완성해요." } },
  { id: "cert", label: "수료증이나 자격증", why: { nvidia: "NVIDIA DLI 공식 수료증을 받을 수 있어요.", cloud: "AWS 자격증으로 이력을 채우고 싶은 사람에게 추천하는 과정이에요." } },
  { id: "mentor", label: "현직자에게 배우기", why: { nvidia: "한컴 소속 IT 전문가가 팀별로 코칭해요.", sprint: "네이버 현직 개발자가 강의하고 멘토링해요.", cloud: "AWS 현직 전문가가 멘토링해요.", genai: "AWS 현직 전문가와 기업이 멘토링해요." } },
  { id: "short", label: "짧게 끝내기", why: { sprint: "2주 만에 끝나요." } },
  { id: "money", label: "장학금", why: { nvidia: "3~4학년은 장학금을 최대 100만원 받을 수 있어요.", sprint: "정보컴퓨터공학부·산업공학과 3~4학년은 장학금을 최대 100만원 받을 수 있어요.", cloud: "장학금을 최대 100만원 받을 수 있어요." } },
];

/* ---------- 과정마다 필요한 것 ---------- */

export interface Need {
  fields: "all" | FieldId[];
  years: [number, number];
  who: string;
  /** 이 정도 코딩 경험이면 편하게 시작한다 */
  level: number;
  must: Skill[];
  helps: Skill[];
  /** 꼭 챙길 것. 공고에 있는 내용만 적는다. */
  notice?: string;
}

export const NEEDS: Record<PblId, Need> = {
  nvidia: { fields: "all", years: [2, 4], who: "전 학과 2~4학년", level: 1, must: ["code"], helps: ["ai", "data", "words"] },
  sprint: { fields: "all", years: [2, 4], who: "전 학과 2~4학년", level: 0, must: [], helps: ["web", "design", "business", "people", "code"], notice: "평일 9시~18시 수업에 모두 참여할 수 있어야 해요." },
  cloud: { fields: ["cs"], years: [3, 4], who: "정보컴퓨터공학부 3~4학년", level: 2, must: ["code"], helps: ["server", "ai", "data"], notice: "온라인 사전교육과 최종 선발시험이 있어요." },
  genai: { fields: ["cs", "ai"], years: [3, 4], who: "정보컴퓨터공학부 3~4학년과 인공지능 관련 전공", level: 2, must: ["code"], helps: ["ai", "web", "server"], notice: "코딩 시험인 PCC 성적을 꼭 내야 해요." },
  ondevice: { fields: ["cs", "ai"], years: [3, 4], who: "정보컴퓨터공학부 3~4학년과 인공지능 관련 전공", level: 2, must: ["code"], helps: ["ai", "device"], notice: "코딩 시험인 PCC 성적을 꼭 내야 해요." },
};

/** 부족한 힘을 채우는 방법 */
export const PREPARE: Partial<Record<Skill, string>> = {
  code: "Python 기초 문법(변수, 반복문, 함수)을 먼저 익혀요.",
  ai: "신경망과 학습이 무엇인지 쉬운 강의로 먼저 들어 봐요.",
  web: "웹 화면과 데이터가 어떻게 이어지는지 살펴봐요.",
  server: "서버와 클라우드가 하는 일을 알아 둬요.",
  device: "아두이노 같은 작은 기기로 불을 켜 봐요.",
  data: "엑셀이나 Python으로 표를 정리해 봐요.",
};

/* ---------- 시연용 가상 학생과 가상 성적표 ---------- */

export const DEMO_STUDENTS: { id: string; major: string; field: FieldId; year: number; courses: string[] }[] = [
  { id: "korean", major: "국어국문학과", field: "humanities", year: 3, courses: ["국어학개론", "현대소설론", "고전시가론", "한국어문법론", "문학비평론", "글쓰기", "대학영어", "컴퓨팅사고와 인공지능", "통계의 이해", "심리학개론"] },
  { id: "nursing", major: "간호학과", field: "health", year: 2, courses: ["인체해부학", "인체생리학", "기본간호학", "미생물학", "건강사정", "심리학개론", "글쓰기", "대학영어", "보건통계학"] },
  { id: "computer", major: "정보컴퓨터공학부", field: "cs", year: 3, courses: ["C++프로그래밍", "자료구조", "알고리즘", "컴퓨터구조", "운영체제", "데이터베이스", "컴퓨터네트워크", "인공지능", "기계학습", "임베디드시스템", "선형대수", "확률통계", "글쓰기"] },
];

export const DEMO_TRANSCRIPT = `성명\t김가상\t학번\t000000000
소속\t경영학과\t학년\t3학년
년도\t학기\t교과구분\t교과목번호\t교과목명\t학점\t등급
2024\t1학기\t교양필수\tZZ00001\t글쓰기\t3.0\tA0
2024\t1학기\t전공기초\tZZ00002\t경영학원론\t3.0\tB+
2024\t2학기\t교양필수\tZZ00003\t컴퓨팅사고\t3.0\tA+
2024\t2학기\t전공기초\tZZ00004\t경영통계학\t3.0\tA0
2025\t1학기\t전공필수\tZZ00005\t마케팅원론\t3.0\tA+
2025\t1학기\t전공필수\tZZ00006\t회계원리\t3.0\tF
2025\t2학기\t전공선택\tZZ00007\t소비자행동론\t3.0\tA0
2025\t2학기\t일반선택\tZZ00008\t파이썬 데이터 분석\t3.0\tB+
취득학점\t21.0\t평점평균\t4.00`;
