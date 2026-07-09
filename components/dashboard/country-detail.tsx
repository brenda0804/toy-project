"use client";

import { useState } from "react";
import type { CountryEntry } from "@/types/dashboard";
import { COUNTRY_TOP_N } from "@/config/odcloud";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function Row({
  rank,
  entry,
  max,
}: {
  rank: number;
  entry: CountryEntry;
  max: number;
}) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-4 text-muted-foreground tabular-nums">{rank}</span>
      <span className="w-14 truncate">{entry.country}</span>
      <div className="h-2 flex-1 rounded-sm bg-muted">
        <div
          className="h-2 rounded-sm bg-chart-1"
          style={{ width: `${max > 0 ? (entry.inbound / max) * 100 : 0}%` }}
        />
      </div>
      <span className="w-16 text-right tabular-nums">
        {entry.inbound.toLocaleString()}
      </span>
    </div>
  );
}

export function CountryDetail({ entries }: { entries: CountryEntry[] }) {
  const [expanded, setExpanded] = useState(false);

  const max = entries[0]?.inbound ?? 0;
  const visible = expanded ? entries : entries.slice(0, COUNTRY_TOP_N);
  const restCount = entries.length - COUNTRY_TOP_N;

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
        <CardTitle className="text-sm">국가별 입국자</CardTitle>
        <Badge variant="secondary">외국인 입국 기준</Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        {entries.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">
            데이터 없음
          </p>
        ) : (
          <>
            {visible.map((e, i) => (
              <Row key={e.country} rank={i + 1} entry={e} max={max} />
            ))}
            {restCount > 0 && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="mt-1 self-start text-xs text-muted-foreground underline"
              >
                {expanded ? "접기 ▴" : `기타 ${restCount}개국 더보기 ▾`}
              </button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
