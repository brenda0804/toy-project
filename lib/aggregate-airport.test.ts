import { describe, it, expect } from "vitest";
import { aggregateAirportsByMonth } from "@/lib/aggregate-airport";
import { aggregateTimeseries } from "@/lib/timeseries";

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
  // 커버리지(시작월 2022-01) 밖
  row(2021, 12, "인천공항", "입국", 999),
];

describe("aggregateAirportsByMonth", () => {
  it("국민+외국인 합산·방향 분리하고 입출국 합 내림차순 정렬한다", () => {
    const oct = aggregateAirportsByMonth(rows)["2022-10"];
    expect(oct.map((a) => a.airport)).toEqual(["인천공항", "김해공항"]);
    expect(oct[0]).toEqual({ airport: "인천공항", inbound: 100, outbound: 90 });
    expect(oct[1]).toEqual({ airport: "김해공항", inbound: 20, outbound: 15 });
  });

  it("커버리지 밖 월은 제외한다", () => {
    expect(aggregateAirportsByMonth(rows)["2021-12"]).toBeUndefined();
  });
});

// 불변규칙 3: 공항 입국 합 = 시계열 입국 총계 (동일 기준 국민+외국인).
// 두 집계는 서로 다른 원천이라 방향·집계 기준이 어긋나지 않는지 회귀 방어.
describe("불변규칙3 — 공항 입국 합 vs 시계열 입국 총계 정합", () => {
  // 15099985(시계열): 2022-10 입국 = 국민60+외국인40 = 100
  const tsRows = [
    { 년: 2022, 월: 10, "국민 외국인 구분": "국민", "승객 승무원 구분": "승객", "출입국 구분": "입국", "출입국자 수": 60 },
    { 년: 2022, 월: 10, "국민 외국인 구분": "외국인", "승객 승무원 구분": "승객", "출입국 구분": "입국", "출입국자 수": 40 },
    { 년: 2022, 월: 10, "국민 외국인 구분": "국민", "승객 승무원 구분": "승객", "출입국 구분": "출국", "출입국자 수": 90 },
  ];
  // 15099993(공항): 2022-10 입국 = 인천70 + 김해30 = 100 (동일 총계)
  const apRows = [
    { 년: 2022, 월: 10, 공항만: "인천공항", 국민외국인: "국민", 입국출국: "입국", 출입국자수: 45 },
    { 년: 2022, 월: 10, 공항만: "인천공항", 국민외국인: "외국인", 입국출국: "입국", 출입국자수: 25 },
    { 년: 2022, 월: 10, 공항만: "김해공항", 국민외국인: "국민", 입국출국: "입국", 출입국자수: 30 },
    { 년: 2022, 월: 10, 공항만: "인천공항", 국민외국인: "국민", 입국출국: "출국", 출입국자수: 90 },
  ];

  it("같은 달의 공항 입국 합과 시계열 입국 총계가 일치한다", () => {
    const tsInbound = aggregateTimeseries(tsRows).find((p) => p.ym === "2022-10")!.inbound;
    const apInbound = aggregateAirportsByMonth(apRows)["2022-10"].reduce(
      (s, a) => s + a.inbound,
      0,
    );
    expect(apInbound).toBe(tsInbound);
    expect(apInbound).toBe(100);
  });
});
