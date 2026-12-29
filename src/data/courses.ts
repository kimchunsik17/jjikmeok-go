import type { PblId } from "@/lib/types";

export interface Course {
  id: PblId;
  name: string;
  season: "여름" | "겨울";
  level: "중급" | "고급";
  style: "몰입형" | "교과형";
  /** 목록에서 보여주는 한 줄 소개 */
  summary: string;
  purpose: string;
  goals: string[];
  /** 추천하는 사람. 공고의 지원자격과 선발 기준에서 옮겼다. */
  recommend: string[];
  recommendNote?: string;
  facts: { label: string; value: string }[];
  curriculum: { when: string; title: string; detail?: string }[];
  curriculumNote?: string;
  /** 수업에 나오는 낱말 풀이. 공고 문구가 아니라 찍먹go가 쓴 설명이다. */
  concepts: { name: string; meaning: string }[];
  /** 이 과정을 체험하는 게임 */
  game?: { href: string; name: string };
  source: string;
}

/**
 * 2026학년도 부산대학교 AI역량지원시스템의 모집 공고에서 확인한 내용만 넣는다.
 * 공고에 없는 항목은 비워 두고 note에 없다고 적는다.
 */
export const COURSES: Course[] = [
  {
    id: "nvidia",
    name: "NVIDIA 딥러닝 PBL",
    season: "여름", level: "중급", style: "몰입형",
    summary: "딥러닝부터 RAG까지 배우고 AI 에이전트를 만들어요.",
    purpose: "RAG 기반 AI 에이전트 프로젝트로 실무형 AI 인재를 키워요.",
    goals: ["실전 코드로 딥러닝 시스템을 만들어 봐요", "한컴 소속 IT 전문가가 팀별로 코칭해요", "NVIDIA 공식 DLI 과정의 전문 강사가 가르쳐요"],
    recommend: ["전공과 상관없이 AI 분야에 취업하고 싶은 사람", "프로젝트를 해 봤거나 관심이 있는 사람", "Python 기초 문법을 알거나 코딩·AI·데이터 과목을 들어 본 사람"],
    facts: [
      { label: "대상", value: "전 학과 2~4학년" },
      { label: "기간", value: "2026.6.25~7.20" },
      { label: "시간", value: "135시간 이상" },
      { label: "학점", value: "일반선택 3학점(S/U)" },
      { label: "장학금", value: "최대 100만원, 3~4학년만" },
    ],
    curriculum: [
      { when: "1~4일", title: "딥러닝 이론과 신경망 실습", detail: "온라인 32시간" },
      { when: "5~7일", title: "LangChain·LangGraph 실습", detail: "온라인 24시간" },
      { when: "8~10일", title: "RAG 파이프라인 구축", detail: "오프라인 24시간" },
      { when: "11~12일", title: "NVIDIA DLI 워크숍", detail: "오프라인 15시간, 공식 수료증" },
      { when: "13~17일", title: "AI 에이전트 프로젝트와 포트폴리오", detail: "오프라인 40시간" },
    ],
    curriculumNote: "온라인 수업도 교육 장소에 모여서 들어요.",
    concepts: [
      { name: "딥러닝", meaning: "컴퓨터가 많은 예시를 보고 규칙을 스스로 익히는 기술" },
      { name: "신경망", meaning: "작은 계산을 여러 층으로 이어 답을 찾는 딥러닝의 뼈대" },
      { name: "RAG", meaning: "AI가 답하기 전에 자료를 찾아 읽게 하는 방법" },
      { name: "AI 에이전트", meaning: "목표를 주면 필요한 도구를 골라 일을 이어 가는 AI" },
      { name: "LangChain", meaning: "LLM에 자료와 도구를 연결할 때 쓰는 개발 도구" },
    ],
    game: { href: "/repair", name: "RAG 수리소" },
    source: "https://swcss.pusan.ac.kr/bootcamp/8",
  },
  {
    id: "sprint",
    name: "AI 스프린트 PBL",
    season: "여름", level: "중급", style: "교과형",
    summary: "2주 동안 아이디어를 실제 서비스로 만들어요.",
    purpose: "바이브코딩으로 AI 프로젝트를 해내는 힘을 길러요.",
    goals: ["아이디어부터 서비스 배포까지 모두 경험해요", "네이버 현직 개발자가 직접 강의해요", "개발자가 팀별로 1:1 멘토링을 해요"],
    recommend: ["평일 9시~18시 수업에 모두 참여할 수 있는 사람", "한번 시작하면 끝을 보는 ‘덕질’ 성향인 사람", "스스로 공부하는 AI 엔지니어로 크고 싶은 사람"],
    recommendNote: "부트캠프 전공트랙 중급형 교과를 2과목 이상 들을 예정이면 먼저 뽑아요.",
    facts: [
      { label: "대상", value: "전 학과 2~4학년" },
      { label: "기간", value: "2026.6.29~7.10" },
      { label: "시간", value: "80시간 이상" },
      { label: "학점", value: "일반선택 3학점" },
      { label: "장학금", value: "최대 100만원, 정보컴퓨터공학부·산업공학과 3~4학년만" },
    ],
    curriculum: [
      { when: "1~2일", title: "팀 만들기, 아이디어, 문제 정의" },
      { when: "3~4일", title: "서비스 구조와 화면 설계" },
      { when: "5일", title: "기술 고르기, DB 설계, 일정 짜기" },
      { when: "6~7일", title: "AI API 연결과 핵심 기능 만들기" },
      { when: "8~9일", title: "서비스 다듬기와 클라우드 배포" },
      { when: "10일", title: "최종 데모 발표와 기술 면접", detail: "오프라인 행사" },
    ],
    curriculumNote: "1~9일은 실시간 온라인 수업이지만 교육 장소에 모여서 들어요.",
    concepts: [
      { name: "스프린트", meaning: "짧은 기간에 집중해서 만들어 내는 방식" },
      { name: "바이브코딩", meaning: "만들고 싶은 것을 말로 설명하고 AI와 함께 코딩하는 방식" },
      { name: "API", meaning: "프로그램끼리 기능을 주고받는 약속된 창구" },
      { name: "프로토타입", meaning: "핵심 기능만 먼저 넣어 빨리 만들어 본 시험판" },
      { name: "배포", meaning: "만든 서비스를 다른 사람도 쓸 수 있게 올리는 일" },
    ],
    game: { href: "/sprint", name: "신입 개발자 산지니" },
    source: "https://swcss.pusan.ac.kr/bootcamp/7",
  },
  {
    id: "cloud",
    name: "클라우드 AI PBL",
    season: "여름", level: "고급", style: "몰입형",
    summary: "AWS에서 AI 모델을 만들고, 올리고, 운영해요.",
    purpose: "기업 현장에서 실제로 쓰는 클라우드 AI 기술을 익혀요.",
    goals: ["AI 모델 개발·학습·배포를 AWS에서 해 봐요", "생성형 AI 서비스를 구현해요", "AWS 현직 전문가에게 멘토링을 받아요"],
    recommend: ["AI·클라우드 취업을 준비하며 포트폴리오가 필요한 사람", "AWS 자격증으로 이력서를 돋보이게 하고 싶은 사람", "현직 전문가에게 직접 배우고 싶은 사람"],
    recommendNote: "AWS를 써 본 적이 없어도 괜찮아요. 기본 Python이면 충분해요.",
    facts: [
      { label: "대상", value: "정보컴퓨터공학부 컴퓨터공학·인공지능·디자인테크놀로지전공 3~4학년" },
      { label: "기간", value: "2026.6.29~7.21" },
      { label: "시간", value: "135시간 이상" },
      { label: "학점", value: "전공선택 3학점(S/U)" },
      { label: "장학금", value: "최대 100만원, 이수모델에 따라 차등" },
    ],
    curriculum: [
      { when: "시작 전", title: "온라인 사전교육과 최종 선발시험" },
      { when: "1주차", title: "AWS Skill Builder로 스스로 공부", detail: "온라인 55시간" },
      { when: "2~3주차", title: "오프라인 수업", detail: "80시간" },
    ],
    curriculumNote: "배우는 내용은 SageMaker, Bedrock, AWS Glue, MLOps, Python·TensorFlow·PyTorch예요. 날짜별 내용은 공고에 없어요.",
    concepts: [
      { name: "클라우드", meaning: "인터넷으로 빌려 쓰는 컴퓨터" },
      { name: "SageMaker", meaning: "AI 모델을 만들고 학습시키고 올리는 AWS 서비스" },
      { name: "Bedrock", meaning: "여러 생성형 AI 모델을 골라 서비스에 붙이는 AWS 서비스" },
      { name: "데이터 파이프라인", meaning: "데이터를 모으고 다듬어 쓸 곳까지 보내는 흐름" },
      { name: "MLOps", meaning: "AI 모델의 학습·배포·점검을 자동으로 돌리는 방법" },
    ],
    game: { href: "/cloud", name: "웹 개발자 산지니" },
    source: "https://swcss.pusan.ac.kr/bootcamp/9",
  },
  {
    id: "genai",
    name: "생성형 AI PBL",
    season: "겨울", level: "고급", style: "몰입형",
    summary: "기업의 실제 과제를 생성형 AI 서비스로 풀어요.",
    purpose: "기업의 실제 과제로 생성형 AI 서비스를 설계하고, 만들고, 배포해요.",
    goals: ["Amazon Bedrock, RAG, AI 에이전트를 활용해요", "AWS 현직 전문가와 기업이 멘토링해요", "팀 프로젝트로 만들고 최종 발표를 해요"],
    recommend: ["생성형 AI 트랙의 중급 교과목을 들은 사람", "PCC 성적이 있는 사람", "중·고급 몰입형 과정을 아직 수료하지 않은 사람"],
    recommendNote: "공고에 추천 대상이 따로 없어서 선발 기준에서 유리한 조건을 옮겼어요. PCC는 필수로 내는 코딩 시험 성적이에요.",
    facts: [
      { label: "대상", value: "정보컴퓨터공학부 3~4학년과 인공지능 관련 전공" },
      { label: "기간", value: "2026.12.28~2027.1.21" },
      { label: "인원", value: "30명" },
      { label: "학점", value: "전공선택 3학점" },
    ],
    curriculum: [
      { when: "12.22~23", title: "사전교육", detail: "13시~18시" },
      { when: "12.28~1.21", title: "본교육과 팀 프로젝트", detail: "Bedrock, RAG, AI 에이전트로 서비스 설계·구현·배포" },
      { when: "마지막", title: "최종 발표" },
    ],
    curriculumNote: "날짜별 내용은 공고에 없어요.",
    concepts: [
      { name: "생성형 AI", meaning: "글, 그림, 코드 같은 새로운 결과물을 만드는 AI" },
      { name: "LLM", meaning: "많은 글을 배워서 글을 읽고 쓰는 AI" },
      { name: "RAG", meaning: "AI가 답하기 전에 자료를 찾아 읽게 하는 방법" },
      { name: "AI 에이전트", meaning: "목표를 주면 필요한 도구를 골라 일을 이어 가는 AI" },
      { name: "Bedrock", meaning: "여러 생성형 AI 모델을 골라 서비스에 붙이는 AWS 서비스" },
    ],
    game: { href: "/cloud", name: "웹 개발자 산지니" },
    source: "https://swcss.pusan.ac.kr/bootcamp/13",
  },
  {
    id: "ondevice",
    name: "온디바이스 AI PBL",
    season: "겨울", level: "고급", style: "몰입형",
    summary: "작은 기기 안에서 바로 돌아가는 AI를 만들어요.",
    purpose: "작은 컴퓨터 Jetson Orin Nano에서 보고 말하는 AI를 직접 돌려 봐요.",
    goals: ["컴퓨터 비전과 로컬 언어 모델을 합쳐요", "모델을 작은 기기에 맞게 최적화해요", "사용자 데이터로 다시 학습시키고 배포해요"],
    recommend: ["생성형 AI 트랙의 중급 교과목을 들은 사람", "PCC 성적이 있는 사람", "중·고급 몰입형 과정을 아직 수료하지 않은 사람"],
    recommendNote: "공고에 추천 대상이 따로 없어서 선발 기준에서 유리한 조건을 옮겼어요. PCC는 필수로 내는 코딩 시험 성적이에요.",
    facts: [
      { label: "대상", value: "정보컴퓨터공학부 3~4학년과 인공지능 관련 전공" },
      { label: "기간", value: "2026.12.29~2027.1.21" },
      { label: "인원", value: "30명" },
      { label: "학점", value: "전공선택 3학점" },
    ],
    curriculum: [
      { when: "12.29~1.21", title: "교육과 팀 프로젝트", detail: "비전·언어 모델 결합, 최적화, 재학습, 배포" },
      { when: "1.7~8", title: "사전교육" },
      { when: "마지막", title: "최종 발표" },
    ],
    curriculumNote: "날짜별 내용은 공고에 없어요.",
    concepts: [
      { name: "온디바이스 AI", meaning: "인터넷 서버가 아니라 기기 안에서 바로 돌아가는 AI" },
      { name: "컴퓨터 비전", meaning: "컴퓨터가 사진과 영상을 보고 알아보는 기술" },
      { name: "로컬 언어 모델", meaning: "내 기기에 넣어 두고 쓰는 언어 AI" },
      { name: "모델 최적화", meaning: "AI를 더 작고 빠르게 다듬는 일" },
      { name: "Jetson Orin Nano", meaning: "AI 계산을 할 수 있는 NVIDIA의 작은 컴퓨터" },
    ],
    game: { href: "/robot", name: "잃어버린 사과 찾기" },
    source: "https://swcss.pusan.ac.kr/bootcamp/14",
  },
];

export const courseOf = (id: string) => COURSES.find((c) => c.id === id);
