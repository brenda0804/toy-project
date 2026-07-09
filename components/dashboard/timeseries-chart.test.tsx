import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TimeseriesChart, anomalyColor } from "@/components/dashboard/timeseries-chart";
import type { MonthPoint } from "@/types/dashboard";

// recharts는 jsdom(폭 0)에서 내부 SVG를 신뢰성 있게 렌더하지 못한다.
// → 차트 내부(축 라벨·마커·툴팁)는 Browser MCP로 검증(plan Task 2).
// 여기서는 결정적 DOM(범례)과 순수 스타일 규칙(급증≠급감 색)만 단언한다.

const points: MonthPoint[] = [
  { ym: "2022-01", label: "22.01", inbound: 100, outbound: 90, inboundAnomaly: null, outboundAnomaly: null, inboundMoM: null, outboundMoM: null },
  { ym: "2022-02", label: "22.02", inbound: 140, outbound: 95, inboundAnomaly: "up", outboundAnomaly: null, inboundMoM: 0.4, outboundMoM: 0.056 },
];

describe("TimeseriesChart", () => {
  it("입국·출국 두 계열이 범례로 구분되어 표시된다", () => {
    render(<TimeseriesChart points={points} />);
    expect(screen.getByText("입국")).toBeInTheDocument();
    expect(screen.getByText("출국")).toBeInTheDocument();
  });

  it("급증·급감 표기가 범례에 노출된다", () => {
    render(<TimeseriesChart points={points} />);
    expect(screen.getByText("▲ 급증")).toBeInTheDocument();
    expect(screen.getByText("▼ 급감")).toBeInTheDocument();
  });
});

describe("anomalyColor", () => {
  it("급증(up)과 급감(down)은 서로 다른 색이고 정상(null)은 강조 없음", () => {
    const up = anomalyColor("up");
    const down = anomalyColor("down");
    expect(up).toBeTruthy();
    expect(down).toBeTruthy();
    expect(up).not.toBe(down);
    expect(anomalyColor(null)).toBeUndefined();
  });
});
