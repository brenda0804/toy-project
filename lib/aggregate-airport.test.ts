import { describe, it, expect } from "vitest";
import { aggregateAirportsByMonth } from "@/lib/aggregate-airport";

function row(
  년: number,
  월: number,
  공항만: string,
  입국출국: "입국" | "출국",
  출입국자수: number,
  국민외국인 = "국민",
) {
  return { 년, 월, 공항만, 국민외국인, 입국출국, 출입국자수 };
}

const rows = [
  // 인천공항: 입국 100(국민60+외국인40), 출국 90
  row(2022, 10, "인천공항", "입국", 60, "국민"),
  row(2022, 10, "인천공항", "입국", 40, "외국인"),
  row(2022, 10, "인천공항", "출국", 90),
  // 김해공항: 입국 20, 출국 15 (합계가 인천보다 작음 → 뒤로 정렬)
  row(2022, 10, "김해공항", "입국", 20),
  row(2022, 10, "김해공항", "출국", 15),
  // 커버리지 밖
  row(2023, 5, "인천공항", "입국", 999),
];

describe("aggregateAirportsByMonth", () => {
  it("국민+외국인 합산·방향 분리하고 입출국 합 내림차순 정렬한다", () => {
    const oct = aggregateAirportsByMonth(rows)["2022-10"];
    expect(oct.map((a) => a.airport)).toEqual(["인천공항", "김해공항"]);
    expect(oct[0]).toEqual({ airport: "인천공항", inbound: 100, outbound: 90 });
    expect(oct[1]).toEqual({ airport: "김해공항", inbound: 20, outbound: 15 });
  });

  it("커버리지 밖 월은 제외한다", () => {
    expect(aggregateAirportsByMonth(rows)["2023-05"]).toBeUndefined();
  });
});
