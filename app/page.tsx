"use client";

import { useDashboard } from "@/hooks/use-dashboard";
import { TimeseriesChart } from "@/components/dashboard/timeseries-chart";
import {
  DashboardError,
  DashboardSkeleton,
} from "@/components/dashboard/dashboard-states";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Page() {
  const { data, loading, error, retry } = useDashboard();

  return (
    <main className="mx-auto max-w-6xl p-6">
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-lg font-bold">입출국 현황 대시보드</h1>
        <span className="text-xs text-muted-foreground">
          기준 기간: 2022.01 – 2023.04 · 월별 · 국민+외국인 합산
        </span>
      </header>

      {loading && <DashboardSkeleton />}

      {error && !loading && <DashboardError onRetry={retry} />}

      {data && !loading && !error && (
        <Card>
          <CardHeader>
            <CardTitle>월별 입·출국</CardTitle>
            <CardDescription>
              전월 대비 급변(급증/급감)이 감지된 달이 강조됩니다.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TimeseriesChart points={data.timeseries} />
          </CardContent>
        </Card>
      )}
    </main>
  );
}
