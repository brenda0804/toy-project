"use client";

import { useDashboard } from "@/hooks/use-dashboard";
import { TimeseriesChart } from "@/components/dashboard/timeseries-chart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";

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

      {loading && (
        <p className="text-sm text-muted-foreground">데이터 불러오는 중…</p>
      )}

      {error && !loading && (
        <div className="flex items-center gap-3 text-sm">
          <span>데이터를 불러오지 못했습니다.</span>
          <Button size="sm" variant="outline" onClick={retry}>
            다시 시도
          </Button>
        </div>
      )}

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
