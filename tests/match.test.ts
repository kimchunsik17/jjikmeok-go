import { describe, expect, it } from "vitest";
import { COURSES } from "@/data/courses";
import { DEMO_STUDENTS, DEMO_TRANSCRIPT, FIELDS, LEVELS, TOPICS, WISHES } from "@/data/match";
import { fieldOf, match, skillsOf, understand, type Profile } from "@/lib/match";
import { readTranscript } from "@/lib/transcript";

const NAMES = ["글쓰기", "자료구조", "미적분학(I)"];

describe("성적표에서 과목만 꺼내기", () => {
  it("표를 붙여넣으면 과목만 남고 이름·학번·성적은 남지 않는다", () => {
    const t = readTranscript(DEMO_TRANSCRIPT);
    expect(t.courses).toEqual(["글쓰기", "경영학원론", "컴퓨팅사고", "경영통계학", "마케팅원론", "소비자행동론", "파이썬 데이터 분석"]);
    expect(t).toMatchObject({ failed: 1, major: "경영학과", year: 3 });
    expect(JSON.stringify(t)).not.toMatch(/김가상|000000000|A\+|B\+|4\.00/);
  });
  it.each([
    ["제목 줄이 없는 표", "2024\t1\t교양필수\tZE10001\t글쓰기\t3.0\tA0\n2024\t1\t전공필수\tCB10002\t자료구조\t3\tB+\n2024\t2\t전공기초\tCB10003\t미적분학(I)\t3\tA+"],
    ["띄어쓰기로 나눈 글", "2024 1학기 교양필수 ZE10001 글쓰기 3.0 A0\n전공필수 CB10002 자료구조 3 B+\n전공기초 CB10003 미적분학(I) 3 A+"],
    ["한 줄에 과목 두 개", "글쓰기 3 A0 자료구조 3 B+\n미적분학(I) 3 A+"],
    ["이름 뒤에 교수 이름", "교양필수\tZE10001\t글쓰기\t홍길동\t3.0\tA0\n전공필수\tCB10002\t자료구조\t김철수\t3.0\tB+\n전공필수\tCB10003\t미적분학(I)\t3.0\tA+\t박영희"],
    ["쉼표로 나눈 파일", "교과목명,학점,등급\n글쓰기,3.0,A0\n자료구조,3.0,B+\n미적분학(I),3.0,A+"],
    ["과목 이름이 맨 뒤", "ZE10001\t교양필수\t3.0\tA0\t글쓰기".split("\t").slice(0, 2).join("\t") + "\t글쓰기\t3.0\nCB10002\t전공필수\t자료구조\t3.0\nCB10003\t전공기초\t미적분학(I)\t3.0"],
  ])("%s", (_, text) => expect(readTranscript(text).courses).toEqual(NAMES));
  it("이름에 띄어쓰기가 있어도 한 과목이다", () => {
    expect(readTranscript("전공필수 CB10002 인공지능 개론 및 실습 3 A+").courses).toEqual(["인공지능 개론 및 실습"]);
  });
  it("졸업과제처럼 헷갈리는 이름도 과목으로 읽는다", () => {
    expect(readTranscript("전공필수\tCB10002\t졸업과제\t3.0\tA+").courses).toEqual(["졸업과제"]);
  });
  it("과목이 없는 글에서는 아무것도 꺼내지 않는다", () => {
    expect(readTranscript("성명 홍길동 학번 202012345\n생년월일 2001.01.01\n안녕하세요 반갑습니다\n취득학점 130 평점평균 3.9\n부산대학교 총장").courses).toEqual([]);
  });
});

const me = (p: Partial<Profile>): Profile => ({ courses: [], field: "humanities", year: 3, season: "both", level: 0, done: [], wishes: [], text: "", goals: [], ...p });

describe("과정 추천", () => {
  it("과목 이름을 알맞게 알아본다", () => {
    expect(skillsOf("프로그래밍언어론")).toEqual(["code"]);
    expect(skillsOf("데이터구조")).not.toContain("data");
    expect(skillsOf("영상디자인")).toEqual(["design"]);
    expect(skillsOf("한국어문법론")).toEqual(["words"]);
    expect(skillsOf("보건통계학")).toContain("data");
  });
  it("학과 이름으로 계열을 찾는다", () => {
    expect(["정보컴퓨터공학부", "산업공학과", "국어국문학과", "간호학과", "국어교육과", "기계공학부", "경영학과"].map(fieldOf)).toEqual(["cs", "industrial", "humanities", "health", "education", "engineering", "business"]);
  });
  it("모든 경우에 지원 대상을 지키고 이유를 알려준다", () => {
    for (const f of FIELDS) for (const year of [1, 2, 3, 4]) for (const l of LEVELS) for (const w of WISHES) {
      const list = match(me({ field: f.id, year, level: l.value, wishes: [w.id] }));
      expect(list).toHaveLength(COURSES.length);
      const open = list.filter((m) => m.status === "open").map((m) => m.course.id);
      if (year === 1) expect(open).toEqual([]);
      else expect(open).toEqual(expect.arrayContaining(["nvidia", "sprint"]));
      if (f.id !== "cs") expect(open).not.toContain("cloud");
      if (year < 3 || !["cs", "ai"].includes(f.id)) expect(open.filter((i) => i === "genai" || i === "ondevice")).toEqual([]);
      for (const m of list) if (m.status !== "open") expect(m.blocked).toBeTruthy();
    }
  });
  it("코딩이 처음인 비전공자에게는 AI 스프린트가 먼저 나온다", () => {
    const [first] = match(me({ wishes: ["service"] }));
    expect(first.course.id).toBe("sprint");
  });
  it("같은 비전공자도 과목과 관심이 다르면 결과가 달라진다", () => {
    const s = DEMO_STUDENTS[0];
    expect(match(me({ courses: s.courses, level: 1, wishes: ["answer"] }))[0].course.id).toBe("nvidia");
  });
  it("컴퓨터 전공자는 만들고 싶은 것에 따라 고급 과정이 나온다", () => {
    const { courses } = DEMO_STUDENTS[2];
    const top = (w: string) => match(me({ field: "cs", courses, level: 3, wishes: [w] }))[0];
    expect(top("robot")).toMatchObject({ grade: "good", course: { id: "ondevice" } });
    expect(top("server").course.id).toBe("cloud");
  });
  it("원본에서 추천이 안 나온 답에도 과정을 추천한다", () => {
    const text = "중소 병원에서 사용할 수 있는 로컬 llm 환경을 구축해봄";
    expect(understand(text).map((w) => w.id)).toEqual(["local"]);
    const [first] = match(me({ field: "cs", courses: DEMO_STUDENTS[2].courses, level: 3, text }));
    expect(first).toMatchObject({ status: "open", course: { id: "ondevice" } });
    expect(first.reasons.length).toBeGreaterThan(1);
  });
  it("전공별 선택지는 모두 추천에 반영되고 근거가 나온다", () => {
    for (const f of FIELDS) for (const t of TOPICS[f.id]) {
      const list = match(me({ field: f.id, wishes: [t.label] }));
      expect(list[0].status).toBe("open");
      expect(list.some((m) => m.reasons.some((r) => r.includes(t.label)))).toBe(true);
    }
  });
  it("장학금은 받을 수 있는 학과와 학년에게만 말한다", () => {
    const says = (p: Partial<Profile>) => match(me({ goals: ["money"], ...p })).filter((m) => m.reasons.join().includes("장학금")).map((m) => m.course.id);
    expect(says({ year: 2 })).toEqual([]);
    expect(says({})).not.toContain("sprint");
    expect(says({ field: "industrial" })).toContain("sprint");
  });
  it("코딩 바탕이 없으면 고급 과정을 잘 맞는다고 하지 않는다", () => {
    for (const m of match(me({ field: "cs", wishes: ["server"] }))) if (m.course.level === "고급") expect(m.grade).not.toBe("good");
  });
});
