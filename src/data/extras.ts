/*
 * 알아보기와 첫 화면에 더 보여 주는 자료.
 * 작품은 모두 지어낸 예시다. 관련 분야와 자격증은 찍먹go가 골랐고 공고가 정한 연계가 아니다.
 * 자격증은 공식 페이지에서, 영상의 제목·채널·길이는 유튜브에서 확인했다(2026-12-29).
 */
import type { WorkArtId } from "@/components/site/art";
import type { PblId } from "@/lib/types";

export interface Work { name: string; text: string; art: WorkArtId; color: string }
export const WORKS = {
  notice: { name: "학과 공지 챗봇", text: "공지를 찾아 알기 쉽게 답해요", art: "notice", color: "#b4ecd6" },
  queue: { name: "축제 줄서기 앱", text: "줄 서지 않고 차례를 기다려요", art: "queue", color: "#ffc2ab" },
  recycle: { name: "분리배출 카메라", text: "버릴 곳을 카메라로 알려 줘요", art: "recycle", color: "#d9cffa" },
  room: { name: "동아리방 예약", text: "빈 동아리방을 바로 예약해요", art: "room", color: "#bcdcff" },
  minutes: { name: "회의록 정리 AI", text: "녹음한 회의를 할 일로 정리해요", art: "minutes", color: "#ffe07a" },
  papers: { name: "논문 비교 도우미", text: "논문 두 편의 다른 점을 짚어 줘요", art: "papers", color: "#f1f1f5" },
  review: { name: "강의평 요약 비서", text: "긴 강의평을 세 줄로 줄여요", art: "review", color: "#b4ecd6" },
  fridge: { name: "냉장고 요리사", text: "남은 재료로 만들 요리를 골라요", art: "fridge", color: "#ffc2ab" },
  bus: { name: "순환버스 도착 예측", text: "버스가 언제 올지 미리 알려 줘요", art: "bus", color: "#bcdcff" },
  seat: { name: "도서관 자리 예보", text: "붐비는 시간을 미리 보여 줘요", art: "seat", color: "#bcdcff" },
  sort: { name: "사진 자동 분류", text: "올린 사진을 알아서 나눠 담아요", art: "sort", color: "#bcdcff" },
  reply: { name: "고객 문의 답장 AI", text: "문의에 맞는 답장 초안을 써요", art: "reply", color: "#ffe07a" },
  copy: { name: "상품 소개 작가", text: "사진과 특징으로 소개 글을 써요", art: "copy", color: "#ffe07a" },
  talk: { name: "오프라인 통역기", text: "인터넷 없이도 말을 옮겨요", art: "talk", color: "#d9cffa" },
  fall: { name: "넘어짐 알림 카메라", text: "영상을 밖으로 보내지 않고 알려요", art: "fall", color: "#d9cffa" },
} satisfies Record<string, Work>;
/** 첫 화면에 흐르는 작품 */
export const HOME_WORKS: Work[] = [WORKS.notice, WORKS.queue, WORKS.recycle, WORKS.room, WORKS.minutes, WORKS.papers];

export interface Cert { name: string; level: string; text: string; url: string }
const AWS = "https://aws.amazon.com/certification/certified-";
const NV = "https://www.nvidia.com/en-us/learn/certification/";
const CERTS = {
  llm: { name: "NVIDIA 생성형 AI LLM", level: "NCA-GENL · 입문", text: "언어 모델의 기본을 확인해요", url: `${NV}generative-ai-llm-associate/` },
  agent: { name: "NVIDIA 에이전틱 AI", level: "NCP-AAI · 전문", text: "AI 에이전트를 설계하는 힘을 확인해요", url: `${NV}agentic-ai-professional/` },
  multi: { name: "NVIDIA 생성형 AI 멀티모달", level: "NCA-GENM · 입문", text: "글과 이미지를 함께 다루는 AI를 확인해요", url: `${NV}generative-ai-multimodal-associate/` },
  aip: { name: "AWS AI Practitioner", level: "입문", text: "AI와 AWS의 AI 서비스 기초를 확인해요", url: `${AWS}ai-practitioner/` },
  cp: { name: "AWS Cloud Practitioner", level: "입문", text: "클라우드의 기본 개념을 확인해요", url: `${AWS}cloud-practitioner/` },
  mla: { name: "AWS Machine Learning Engineer", level: "어소시에이트", text: "모델을 만들고 올리고 관리하는 힘을 확인해요", url: `${AWS}machine-learning-engineer-associate/` },
  saa: { name: "AWS Solutions Architect", level: "어소시에이트", text: "클라우드 구조를 설계하는 힘을 확인해요", url: `${AWS}solutions-architect-associate/` },
  gen: { name: "AWS Generative AI Developer", level: "프로페셔널", text: "생성형 AI 서비스를 만들고 올리는 힘을 확인해요", url: `${AWS}generative-ai-developer-professional/` },
  info: { name: "정보처리기사", level: "국가기술자격", text: "프로그램을 설계하고 만드는 기본을 확인해요", url: "https://www.q-net.or.kr/crf005.do?id=crf00503&jmCd=1320" },
} satisfies Record<string, Cert>;

export interface Video { id: string; title: string; channel: string; length: string }
const VIDEOS = {
  neural: { id: "_blFagKJhks", title: "신경망이란? | 딥 러닝 개론 1", channel: "3Blue1Brown 한국어", length: "18:34" },
  rag: { id: "hwq_1rRSNPM", title: "검색 증강 생성 (RAG)이란 무엇인가?", channel: "윤석찬 (Channy Yun)", length: "5:00" },
  agent: { id: "4Dw9KFIF4UA", title: "AI 에이전트란 무엇인가? 개념과 사례", channel: "삼성SDS", length: "2:52" },
  agentYear: { id: "_dOg8FEEJlg", title: "올해는 AI 에이전트의 시대다", channel: "포레스트소프트", length: "8:44" },
  api: { id: "ckSdPNKM2pY", title: "코딩초보들이 헷갈리는 용어 : API가 뭐냐면", channel: "코딩애플", length: "7:40" },
  firstApp: { id: "AiODs9hYQN4", title: "코딩 몰라도 5분 만에 무료로 만드는 첫 앱", channel: "AI with Thomas", length: "5:38" },
  vibe: { id: "plj3emXJ84U", title: "바이브 코딩 500% 활용하는 방법", channel: "커리어해커 알렉스", length: "35:48" },
  cloud: { id: "exewHoMNjsQ", title: "클라우드 컴퓨팅 한 방 정리", channel: "안될과학 Unrealscience", length: "8:57" },
  bedrock: { id: "_FQaVmf4dyY", title: "Amazon Bedrock 기초 - 5분안에 알아보는 생성형 AI 서비스", channel: "윤석찬 (Channy Yun)", length: "6:29" },
  sagemaker: { id: "_ei-l0XZcC0", title: "Amazon SageMaker AI로 실현하는 GenAI/ML 워크플로우 혁신", channel: "Amazon Web Services Korea", length: "34:54" },
  onDevice: { id: "SBbgn3dHgKE", title: "온디바이스 AI (On-Device AI)", channel: "도리의 디지털라이프", length: "7:02" },
  cnn: { id: "ppi9zxQhpdo", title: "AI가 세상을 보는 방법, CNN 컴퓨터 비전 입문", channel: "IT 실무의 장벽을 부수는 시간, 단 10분", length: "6:40" },
  jetson: { id: "r2To2E0OzRk", title: "1강. 왜 Jetson Nano인가?", channel: "셈취정보유출", length: "26:03" },
} satisfies Record<string, Video>;

export interface Extra {
  works: Work[];
  fields: string[];
  /** 공고에 적힌 수료증. 공고에 없으면 비워 둔다. */
  own?: string;
  certs: Cert[];
  videos: Video[];
  /** 맨 아래 체험 버튼에 쓰는 이름 */
  bite: string;
}
export const EXTRAS: Record<PblId, Extra> = {
  nvidia: { works: [WORKS.notice, WORKS.papers, WORKS.review], fields: ["AI 엔지니어", "챗봇·검색 서비스", "데이터 분석", "자연어 처리"], own: "NVIDIA DLI ‘Fundamentals of Deep Learning’ 수료증", certs: [CERTS.llm, CERTS.agent], videos: [VIDEOS.neural, VIDEOS.rag, VIDEOS.agent], bite: "RAG" },
  sprint: { works: [WORKS.queue, WORKS.room, WORKS.fridge], fields: ["웹·앱 개발", "서비스 기획", "UX·UI 디자인", "창업"], own: "네이버커넥트 AI 스프린트 수료증", certs: [CERTS.cp, CERTS.info], videos: [VIDEOS.api, VIDEOS.firstApp, VIDEOS.vibe], bite: "AI 스프린트" },
  cloud: { works: [WORKS.bus, WORKS.seat, WORKS.sort], fields: ["클라우드 엔지니어", "머신러닝 엔지니어", "데이터 엔지니어", "MLOps"], own: "AWS 공식 수료증, AWS Skill Builder 디지털 배지", certs: [CERTS.aip, CERTS.mla, CERTS.saa], videos: [VIDEOS.cloud, VIDEOS.bedrock, VIDEOS.sagemaker], bite: "클라우드 AI" },
  genai: { works: [WORKS.minutes, WORKS.reply, WORKS.copy], fields: ["생성형 AI 서비스 개발", "AI 서비스 기획", "업무 자동화", "클라우드"], certs: [CERTS.aip, CERTS.gen, CERTS.llm], videos: [VIDEOS.bedrock, VIDEOS.rag, VIDEOS.agentYear], bite: "생성형 AI" },
  ondevice: { works: [WORKS.recycle, WORKS.talk, WORKS.fall], fields: ["로봇·자율주행", "임베디드 소프트웨어", "컴퓨터 비전", "스마트 기기"], certs: [CERTS.multi, CERTS.llm], videos: [VIDEOS.onDevice, VIDEOS.cnn, VIDEOS.jetson], bite: "온디바이스 AI" },
};

/** 체험 게임 카드. 그림 파일이 생기면 image에 주소를 넣는다. */
export const GAMES: { href: string; name: string; course: string; text: string; art: PblId; color: string; image?: string }[] = [
  { href: "/sprint", name: "신입 개발자 산지니", course: "AI 스프린트", text: "말로 시켜서 게임을 완성해요", art: "sprint", color: "#ffc2ab" },
  { href: "/cloud", name: "웹 개발자 산지니", course: "클라우드 AI · 생성형 AI", text: "빵집 사이트와 빵 비법을 지켜요", art: "cloud", color: "#bcdcff" },
  { href: "/repair", name: "RAG 수리소", course: "NVIDIA 딥러닝", text: "엉뚱한 답을 하는 챗봇을 고쳐요", art: "genai", color: "#b4ecd6" },
  { href: "/robot", name: "잃어버린 사과 찾기", course: "온디바이스 AI", text: "로봇을 꾸며서 사과를 찾아요", art: "ondevice", color: "#d9cffa" },
];
