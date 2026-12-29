import { describe, expect, it } from "vitest";
import { COURSES, courseOf } from "@/data/courses";
import { EXTRAS } from "@/data/extras";
import { PLANS, TERMS } from "@/data/schedule";
import { dayOf, monthOf, seasonOf, spanText } from "@/lib/schedule";

describe("계절", () => {
  it("3~8월은 여름, 나머지는 겨울 방학을 앞세운다", () => {
    expect([2, 3, 8, 9, 12].map(seasonOf)).toEqual(["겨울", "여름", "여름", "겨울", "겨울"]);
  });
});

describe("달력", () => {
  it("모든 일정의 시작이 끝보다 늦지 않다", () => {
    for (const s of [...Object.values(PLANS).flatMap((p) => p.list), ...Object.values(TERMS).flatMap((t) => t.list)]) expect(dayOf(s.from), s.name).toBeLessThanOrEqual(dayOf(s.to));
  });
  it("처음 펼치는 달은 고를 수 있는 달이다", () => {
    for (const c of COURSES) expect(TERMS[c.season].months).toContain(PLANS[c.id].open);
  });
  it("같은 주의 막대는 한 줄에서 겹치지 않고 그 달 안에만 있다", () => {
    for (const c of COURSES) for (const m of TERMS[c.season].months) for (const w of monthOf(c, m).weeks) {
      const used = new Set<string>();
      for (const b of w.bars) for (let d = b.col; d < b.end; d++) {
        expect(used.has(`${b.row}:${d}`)).toBe(false);
        used.add(`${b.row}:${d}`);
        expect(w.days[d - 1].inMonth).toBe(true);
      }
    }
  });
  it("평일 수업은 주말에 그리지 않는다", () => {
    const { weeks } = monthOf(courseOf("cloud")!, "2026-07");
    for (const b of weeks.flatMap((w) => w.bars).filter((x) => x.event.weekdays)) { expect(b.col).toBeGreaterThan(1); expect(b.end).toBeLessThan(8); }
  });
  it("요일을 맞게 적는다", () => {
    expect(spanText({ from: "2026-12-29", to: "2027-01-04", name: "" })).toBe("12.29 화 ~ 1.4 월");
  });
});

describe("알아보기 자료", () => {
  it("과정마다 작품과 영상이 셋씩 있고, 링크는 https다", () => {
    for (const c of COURSES) {
      const x = EXTRAS[c.id];
      expect([x.works.length, x.videos.length]).toEqual([3, 3]);
      for (const cert of x.certs) expect(cert.url).toMatch(/^https:/);
      expect(c.game).toBeDefined();
    }
  });
});
