import { NextResponse } from "next/server";
import { fetchDataset } from "@/services/odcloud";
import { aggregateTimeseries, detectAnomalies } from "@/lib/timeseries";
import { aggregateCountriesByMonth } from "@/lib/aggregate-country";
import { COVERAGE } from "@/config/odcloud";
import type { DashboardData } from "@/types/dashboard";

/**
 * 대시보드 단일 payload (3종 데이터셋을 병렬 조회해 조립).
 * airportsByMonth는 Task 5에서 채운다.
 */
export async function GET() {
  try {
    const [tsRows, countryRows] = await Promise.all([
      fetchDataset("timeseries"),
      fetchDataset("country"),
    ]);

    const payload: DashboardData = {
      coverage: COVERAGE,
      timeseries: detectAnomalies(aggregateTimeseries(tsRows)),
      countriesByMonth: aggregateCountriesByMonth(countryRows),
      airportsByMonth: {},
    };
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json({ error: "데이터 조회 실패" }, { status: 502 });
  }
}
