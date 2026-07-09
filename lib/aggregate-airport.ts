import type { AirportEntry } from "@/types/dashboard";
import { type RawRow, inCoverage, pick, toNum, toYm } from "@/lib/odcloud-rows";

/**
 * 15099993(월별 공항만별 출입국자) 원천 → 월별 공항 목록.
 * 필드: 년, 월, 공항만, 국민외국인, 입국출국, 출입국자수.
 * 국민+외국인은 합산(시계열과 동일 기준), 방향은 입국/출국으로 분리.
 * 각 월 배열은 입출국 합 내림차순.
 */
export function aggregateAirportsByMonth(
  rows: RawRow[],
): Record<string, AirportEntry[]> {
  const byMonth = new Map<
    string,
    Map<string, { inbound: number; outbound: number }>
  >();

  for (const r of rows) {
    const ym = toYm(r["년"], r["월"]);
    if (!inCoverage(ym)) continue;
    const airport = String(pick(r, "공항만") ?? "").trim();
    if (!airport) continue;

    const dir = String(pick(r, "입국출국") ?? "").trim();
    const val = toNum(pick(r, "출입국자수"));
    const m = byMonth.get(ym) ?? new Map<string, { inbound: number; outbound: number }>();
    const cur = m.get(airport) ?? { inbound: 0, outbound: 0 };
    if (dir.includes("입국")) cur.inbound += val;
    else if (dir.includes("출국")) cur.outbound += val;
    m.set(airport, cur);
    byMonth.set(ym, m);
  }

  const out: Record<string, AirportEntry[]> = {};
  for (const [ym, m] of byMonth) {
    out[ym] = [...m.entries()]
      .map(([airport, v]) => ({ airport, inbound: v.inbound, outbound: v.outbound }))
      .sort((a, b) => b.inbound + b.outbound - (a.inbound + a.outbound));
  }
  return out;
}
