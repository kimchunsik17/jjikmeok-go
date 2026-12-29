import { describe, expect, it } from "vitest";
import { COURSE_DB } from "@/data/courseDb";
import { ENOUGH, knowCourse, nearest } from "@/lib/similar";

describe("처음 보는 과목 잇기", () => {
  it("목록에 있는 과목은 자기 자신과 100% 같다", () => {
    for (const c of COURSE_DB) {
      expect(nearest(c.name).score).toBeCloseTo(1);
      expect(knowCourse(c.name)).toEqual({ skills: c.skills });
    }
  });
  it("띄어쓰기와 번호만 다르면 같은 과목이다", () => {
    expect(knowCourse("자료 구조").like).toBeUndefined();
    expect(knowCourse("일반물리학(I)").like).toBeUndefined();
    expect(knowCourse("공학수학 II").like).toBeUndefined();
  });
  it.each([
    ["기초파이썬프로그래밍", "파이썬프로그래밍"],
    ["인공지능개론", "인공지능"],
    ["자료구조및실습", "자료구조"],
    ["응용통계학", "통계학"],
    ["딥러닝응용", "딥러닝"],
    ["로봇공학개론", "로봇공학"],
    ["글로벌마케팅", "마케팅원론"],
    ["분자생물학", "미생물학"],
    ["시각디자인스튜디오", "시각디자인"],
  ])("%s → %s", (name, like) => {
    const known = knowCourse(name);
    expect([name, known.like?.name, known.like!.score >= ENOUGH]).toEqual([name, like, true]);
  });
  it.each(["현대무용실기", "채플", "수영", "해양레저스포츠", "와인의이해", "서양음악감상", "체육학개론", "법학개론", "관광학개론", "한국무용사", "대학물리"])("%s: 억지로 잇지 않는다", (name) => {
    expect([name, knowCourse(name).like]).toEqual([name, undefined]);
  });
});
