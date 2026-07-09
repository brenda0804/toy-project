import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DetailPanel } from "@/components/dashboard/detail-panel";
import type { DashboardData } from "@/types/dashboard";

const data: DashboardData = {
  coverage: { start: "2022-01", end: "2023-04" },
  timeseries: [
    {
      ym: "2022-10",
      label: "22.10",
      inbound: 100,
      outbound: 90,
      inboundAnomaly: "up",
      outboundAnomaly: null,
      inboundMoM: 0.4,
      outboundMoM: 0.1,
    },
  ],
  countriesByMonth: { "2022-10": [{ country: "미국", inbound: 50 }] },
  airportsByMonth: {
    "2022-10": [{ airport: "인천공항", inbound: 80, outbound: 70 }],
  },
};

describe("DetailPanel", () => {
  it("미선택 시 안내 placeholder를 보여준다", () => {
    render(<DetailPanel data={data} selectedYm={null} onClose={() => {}} />);
    expect(
      screen.getByText(/달을 클릭하면 그 달의 국가별·공항별 상세가/),
    ).toBeInTheDocument();
  });

  it("선택 달의 국가별·공항별 상세를 병렬로 열고 연월·이상 배지를 표기한다", () => {
    render(<DetailPanel data={data} selectedYm="2022-10" onClose={() => {}} />);
    expect(screen.getByText("2022년 10월 상세")).toBeInTheDocument();
    expect(screen.getByText("입국 급증")).toBeInTheDocument(); // inboundAnomaly=up
    expect(screen.getByText("국가별 입국자")).toBeInTheDocument();
    expect(screen.getByText("공항만별 입·출국")).toBeInTheDocument();
    expect(screen.getByText("미국")).toBeInTheDocument();
    expect(screen.getByText("인천공항")).toBeInTheDocument();
  });

  it("상세 데이터가 없는 달은 각 영역에 '데이터 없음'을 표시한다", () => {
    render(<DetailPanel data={data} selectedYm="2022-01" onClose={() => {}} />);
    expect(screen.getAllByText("데이터 없음")).toHaveLength(2);
  });

  it("상세 닫기를 누르면 onClose가 호출된다", async () => {
    const onClose = vi.fn();
    render(<DetailPanel data={data} selectedYm="2022-10" onClose={onClose} />);
    await userEvent.click(screen.getByRole("button", { name: /상세 닫기/ }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
