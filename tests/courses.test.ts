import { describe, expect, it } from "vitest";
import { COURSES, courseOf } from "@/data/courses";

describe("PBL 소개", () => {
  it("과정 5개가 서로 다른 주소를 갖는다", () => {
    expect(new Set(COURSES.map((c) => c.id)).size).toBe(5);
    expect(courseOf("없는과정")).toBeUndefined();
  });
  it.each(COURSES)("$name: 목적, 추천 대상, 교육과정, 기본 개념이 모두 있다", (c) => {
    expect(c.purpose).not.toBe("");
    for (const list of [c.goals, c.recommend, c.curriculum, c.concepts, c.facts]) expect(list.length).toBeGreaterThan(0);
  });
});
