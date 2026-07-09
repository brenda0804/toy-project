import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  DashboardError,
  DashboardSkeleton,
} from "@/components/dashboard/dashboard-states";

describe("DashboardSkeleton", () => {
  it("로딩 자리에 스켈레톤 placeholder가 나타난다", () => {
    render(<DashboardSkeleton />);
    const skeletons = document.querySelectorAll('[data-slot="skeleton"]');
    expect(skeletons.length).toBeGreaterThan(0);
  });
});

describe("DashboardError", () => {
  it("실패 안내와 다시 시도 수단이 표시된다", () => {
    render(<DashboardError onRetry={() => {}} />);
    expect(screen.getByText("데이터를 불러오지 못했습니다.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /다시 시도/ })).toBeInTheDocument();
  });

  it("다시 시도를 누르면 재요청 콜백이 호출된다", async () => {
    const onRetry = vi.fn();
    render(<DashboardError onRetry={onRetry} />);
    await userEvent.click(screen.getByRole("button", { name: /다시 시도/ }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
