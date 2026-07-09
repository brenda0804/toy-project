import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CountryDetail } from "@/components/dashboard/country-detail";
import type { CountryEntry } from "@/types/dashboard";

// 12개국(내림차순) — Top 10 표시 + 나머지 2개 더보기
const entries: CountryEntry[] = Array.from({ length: 12 }, (_, i) => ({
  country: `국가${String(i + 1).padStart(2, "0")}`,
  inbound: (12 - i) * 1000,
}));

describe("CountryDetail", () => {
  it("외국인 입국 기준임이 드러나고 상위 10개국이 내림차순으로 보인다", () => {
    render(<CountryDetail entries={entries} />);
    expect(screen.getByText("외국인 입국 기준")).toBeInTheDocument();
    expect(screen.getByText("국가01")).toBeInTheDocument(); // 1위(12000)
    expect(screen.getByText("국가10")).toBeInTheDocument(); // 10위
    // 11,12위는 접힌 상태에서 미노출
    expect(screen.queryByText("국가11")).not.toBeInTheDocument();
    // 1위 값 표기
    expect(screen.getByText("12,000")).toBeInTheDocument();
  });

  it("더보기를 누르면 나머지 국가가 확장된다", async () => {
    render(<CountryDetail entries={entries} />);
    await userEvent.click(screen.getByText(/기타 2개국 더보기/));
    expect(screen.getByText("국가11")).toBeInTheDocument();
    expect(screen.getByText("국가12")).toBeInTheDocument();
  });

  it("데이터가 비면 '데이터 없음'을 표시한다", () => {
    render(<CountryDetail entries={[]} />);
    expect(screen.getByText("데이터 없음")).toBeInTheDocument();
  });
});
