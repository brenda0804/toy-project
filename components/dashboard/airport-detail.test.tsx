import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AirportDetail } from "@/components/dashboard/airport-detail";
import type { AirportEntry } from "@/types/dashboard";

const entries: AirportEntry[] = [
  { airport: "인천공항", inbound: 112621, outbound: 98400 },
  { airport: "김해공항", inbound: 18200, outbound: 16800 },
];

describe("AirportDetail", () => {
  it("공항별 입국·출국 수치를 함께 표시한다", () => {
    render(<AirportDetail entries={entries} />);
    expect(screen.getByText("인천공항")).toBeInTheDocument();
    expect(
      screen.getByText(/입 112,621 · 출 98,400/),
    ).toBeInTheDocument();
    expect(screen.getByText(/입 18,200 · 출 16,800/)).toBeInTheDocument();
  });

  it("데이터가 비면 '데이터 없음'을 표시한다", () => {
    render(<AirportDetail entries={[]} />);
    expect(screen.getByText("데이터 없음")).toBeInTheDocument();
  });
});
