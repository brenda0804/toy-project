import { describe, it, expect } from "vitest";
import { aggregateTimeseries, detectAnomalies } from "@/lib/timeseries";

// 15099985 실응답 필드명 기반 fixture (api-research.md)
function row(
  년: number,
  월: number,
  출입국: "입국" | "출국",
  수: number,
  국민외국인 = "국민",
  승객승무원 = "승객",
) {
  return {
    년,
    월,
    "국민 외국인 구분": 국민외국인,
    "승객 승무원 구분": 승객승무원,
    "출입국 구분": 출입국,
    "출입국자 수": 수,
  };
}

const rows = [
  // 2022-01: 입국 100(국민 승객 60 + 외국인 승무원 40), 출국 90
  row(2022, 1, "입국", 60, "국민", "승객"),
  row(2022, 1, "입국", 40, "외국인", "승무원"),
  row(2022, 1, "출국", 90),
  // 2022-02: 입국 130(+30% → up), 출국 95(+5.5% → 정상)
  row(2022, 2, "입국", 130),
  row(2022, 2, "출국", 95),
  // 2022-03: 입국 90(-30.7% → down), 출국 100(+5.3% → 정상)
  row(2022, 3, "입국", 90),
  row(2022, 3, "출국", 100),
  // 커버리지(시작월 2022-01) 밖 — 제외되어야 함
  row(2021, 12, "입국", 999),
  row(2021, 12, "출국", 999),
];

describe("aggregateTimeseries", () => {
  it("커버리지 밖 월은 제외하고 월별로 집계한다", () => {
    const pts = aggregateTimeseries(rows);
    expect(pts.map((p) => p.ym)).toEqual(["2022-01", "2022-02", "2022-03"]);
    expect(pts.some((p) => p.ym === "2021-12")).toBe(false);
  });

  it("국민+외국인, 승객+승무원을 방향별로 합산한다", () => {
    const [jan] = aggregateTimeseries(rows);
    expect(jan.inbound).toBe(100); // 60 + 40
    expect(jan.outbound).toBe(90);
    expect(jan.label).toBe("22.01");
  });

  it("공백 없는 필드명(신 uddi)도 동일하게 집계한다", () => {
    // 최신 uddi는 "출입국구분"/"출입국자수"처럼 공백이 없다
    const despaced = [
      { 년: 2022, 월: 1, 출입국구분: "입국", 출입국자수: 70 },
      { 년: 2022, 월: 1, 출입국구분: "출국", 출입국자수: 55 },
    ];
    const [jan] = aggregateTimeseries(despaced);
    expect(jan.inbound).toBe(70);
    expect(jan.outbound).toBe(55);
  });
});

describe("detectAnomalies", () => {
  it("전월 대비 임계(±25%) 초과를 방향별 독립으로 판정한다", () => {
    const pts = detectAnomalies(aggregateTimeseries(rows));
    const [jan, feb, mar] = pts;

    // 첫 달은 전월이 없어 항상 정상
    expect(jan.inboundAnomaly).toBeNull();
    expect(jan.outboundAnomaly).toBeNull();
    expect(jan.inboundMoM).toBeNull();

    // 2월: 입국 +30% → up, 출국 +5.5% → 정상
    expect(feb.inboundAnomaly).toBe("up");
    expect(feb.outboundAnomaly).toBeNull();
    expect(feb.inboundMoM).toBeCloseTo(0.3, 5);

    // 3월: 입국 -30.7% → down, 출국 +5.3% → 정상 (한 방향만 이상)
    expect(mar.inboundAnomaly).toBe("down");
    expect(mar.outboundAnomaly).toBeNull();
  });
});
