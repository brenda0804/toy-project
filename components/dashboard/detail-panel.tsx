"use client";

import { MousePointerClick, X } from "lucide-react";
import type { DashboardData } from "@/types/dashboard";
import { CountryDetail } from "@/components/dashboard/country-detail";
import { AirportDetail } from "@/components/dashboard/airport-detail";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

/** "2022-10" → "2022년 10월" */
function monthLabel(ym: string): string {
  const [y, m] = ym.split("-");
  return `${y}년 ${Number(m)}월`;
}

interface Props {
  data: DashboardData;
  selectedYm: string | null;
  onClose: () => void;
}

export function DetailPanel({ data, selectedYm, onClose }: Props) {
  if (!selectedYm) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground">
          <MousePointerClick className="size-5" />
          <p className="text-sm">
            차트에서 달을 클릭하면 그 달의 국가별·공항별 상세가 여기에 열립니다.
          </p>
        </CardContent>
      </Card>
    );
  }

  const point = data.timeseries.find((p) => p.ym === selectedYm);
  const countries = data.countriesByMonth[selectedYm] ?? [];
  const airports = data.airportsByMonth[selectedYm] ?? [];

  const badges: string[] = [];
  if (point?.inboundAnomaly)
    badges.push(`입국 ${point.inboundAnomaly === "up" ? "급증" : "급감"}`);
  if (point?.outboundAnomaly)
    badges.push(`출국 ${point.outboundAnomaly === "up" ? "급증" : "급감"}`);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold">{monthLabel(selectedYm)} 상세</h2>
          {badges.map((b) => (
            <Badge key={b} variant="secondary">
              {b}
            </Badge>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={onClose}>
          <X />
          상세 닫기
        </Button>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <CountryDetail entries={countries} />
        <AirportDetail entries={airports} />
      </div>
    </div>
  );
}
