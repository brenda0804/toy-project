"use client";

import type { AirportEntry } from "@/types/dashboard";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function Row({ entry, max }: { entry: AirportEntry; max: number }) {
  const pct = (v: number) => (max > 0 ? (v / max) * 100 : 0);
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-xs">
        <span>{entry.airport}</span>
        <span className="text-muted-foreground tabular-nums">
          입 {entry.inbound.toLocaleString()} · 출{" "}
          {entry.outbound.toLocaleString()}
        </span>
      </div>
      <div className="flex items-center gap-[3px]">
        {/* 입국 = 채움, 출국 = 테두리 */}
        <div
          className="h-2 rounded-sm bg-chart-1"
          style={{ width: `${pct(entry.inbound)}%` }}
        />
        <div
          className="h-2 rounded-sm border border-chart-1"
          style={{ width: `${pct(entry.outbound)}%` }}
        />
      </div>
    </div>
  );
}

export function AirportDetail({ entries }: { entries: AirportEntry[] }) {
  const max = Math.max(1, ...entries.map((e) => Math.max(e.inbound, e.outbound)));

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="text-sm">공항만별 입·출국</CardTitle>
        <span className="text-[10px] text-muted-foreground">
          ■ 입국 · □ 출국
        </span>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {entries.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">
            데이터 없음
          </p>
        ) : (
          entries.map((e) => <Row key={e.airport} entry={e} max={max} />)
        )}
      </CardContent>
    </Card>
  );
}
