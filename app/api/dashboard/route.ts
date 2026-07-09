import { NextResponse } from "next/server";
import { fetchDataset } from "@/services/odcloud";
import { aggregateTimeseries, detectAnomalies } from "@/lib/timeseries";
import { aggregateCountriesByMonth } from "@/lib/aggregate-country";
import { aggregateAirportsByMonth } from "@/lib/aggregate-airport";
import { COVERAGE_START } from "@/config/odcloud";
import type { DashboardData } from "@/types/dashboard";

/** 대시보드 단일 payload (3종 데이터셋을 병렬 조회해 조립) */
export async function GET() {
  try {
    const [tsRows, countryRows, airportRows] = await Promise.all([
      fetchDataset("timeseries"),
      fetchDataset("country"),
      fetchDataset("airport"),
    ]);

    const timeseries = detectAnomalies(aggregateTimeseries(tsRows));
    // 커버리지는 실제 데이터 범위를 따른다(상한 고정 없음)
    const coverage = timeseries.length
      ? { start: timeseries[0].ym, end: timeseries[timeseries.length - 1].ym }
      : { start: COVERAGE_START, end: COVERAGE_START };

    const payload: DashboardData = {
      coverage,
      timeseries,
      countriesByMonth: aggregateCountriesByMonth(countryRows),
      airportsByMonth: aggregateAirportsByMonth(airportRows),
    };
    return NextResponse.json(payload);
  } catch (e) {
    // 상세는 클라이언트에 흘리지 않되, 운영 디버깅을 위해 서버 로그는 남긴다
    console.error("[dashboard] odcloud 조회 실패:", e);
    return NextResponse.json({ error: "데이터 조회 실패" }, { status: 502 });
  }
}
