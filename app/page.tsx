"use client";

import { useState } from "react";
import { useDashboard } from "@/hooks/use-dashboard";
import { TimeseriesChart } from "@/components/dashboard/timeseries-chart";
import { DetailPanel } from "@/components/dashboard/detail-panel";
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
import { COVERAGE } from "@/config/odcloud";

// "2022-01" → "2022.01"
const fmt = (ym: string) => ym.replace("-", ".");
const COVERAGE_LABEL = `${fmt(COVERAGE.start)} – ${fmt(COVERAGE.end)}`;

export default function Page() {
  const { data, loading, error, retry } = useDashboard();
  const [selectedYm, setSelectedYm] = useState<string | null>(null);

  return (
    <main className="mx-auto max-w-6xl p-6">
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-lg font-bold">입출국 현황 대시보드</h1>
        <span className="text-xs text-muted-foreground">
          기준 기간: {COVERAGE_LABEL} · 월별 · 국민+외국인 합산
        </span>
      </header>

      {loading && <DashboardSkeleton />}

      {error && !loading && <DashboardError onRetry={retry} />}

      {data && !loading && !error && (
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>월별 입·출국</CardTitle>
              <CardDescription>
                전월 대비 급변(급증/급감)이 감지된 달이 강조됩니다. 달을 클릭하면
                상세가 열립니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TimeseriesChart
                points={data.timeseries}
                selectedYm={selectedYm}
                onMonthClick={setSelectedYm}
              />
            </CardContent>
          </Card>

          {/* key={selectedYm}: 달 전환 시 상세 리마운트 → 더보기 등 내부 상태 리셋 */}
          <DetailPanel
            key={selectedYm ?? "none"}
            data={data}
            selectedYm={selectedYm}
            onClose={() => setSelectedYm(null)}
          />
        </div>
      )}
    </main>
  );
}
