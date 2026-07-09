import { NextResponse } from "next/server";
import { fetchDataset } from "@/services/odcloud";
import { aggregateTimeseries, detectAnomalies } from "@/lib/timeseries";
import { COVERAGE } from "@/config/odcloud";
import type { DashboardData } from "@/types/dashboard";

/**
 * 대시보드 단일 payload.
 * Task 2: 시계열만. countriesByMonth/airportsByMonth는 Task 4/5에서 채운다.
 */
export async function GET() {
  try {
    const rows = await fetchDataset("timeseries");
    const timeseries = detectAnomalies(aggregateTimeseries(rows));

    const payload: DashboardData = {
      coverage: COVERAGE,
      timeseries,
      countriesByMonth: {},
      airportsByMonth: {},
    };
    return NextResponse.json(payload);
  } catch {
    return NextResponse.json({ error: "데이터 조회 실패" }, { status: 502 });
  }
}
