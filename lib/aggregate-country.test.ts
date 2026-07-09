import { describe, it, expect } from "vitest";
import { aggregateCountriesByMonth } from "@/lib/aggregate-country";

function row(년: number, 월: number, 국적지역: string, 입국자수: number) {
  return { 년, 월, 국적지역, 입국자수 };
}

const rows = [
  row(2022, 10, "미국", 20000),
  row(2022, 10, "일본", 8000),
  row(2022, 10, "미국", 123), // 같은 달·국가 → 합산
  row(2022, 10, "중국", 15000),
  row(2022, 11, "베트남", 5000),
  row(2021, 12, "미국", 99999), // 커버리지(시작월 2022-01) 밖 → 제외
];

describe("aggregateCountriesByMonth", () => {
  it("월별로 국가 입국자를 합산하고 내림차순 정렬한다", () => {
    const byMonth = aggregateCountriesByMonth(rows);
    const oct = byMonth["2022-10"];
    expect(oct.map((c) => c.country)).toEqual(["미국", "중국", "일본"]);
    expect(oct[0].inbound).toBe(20123); // 20000 + 123
  });

  it("커버리지 밖 월은 제외한다", () => {
    const byMonth = aggregateCountriesByMonth(rows);
    expect(byMonth["2021-12"]).toBeUndefined();
    expect(Object.keys(byMonth).sort()).toEqual(["2022-10", "2022-11"]);
  });
});
