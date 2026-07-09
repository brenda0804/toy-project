import type { CountryEntry } from "@/types/dashboard";
import { type RawRow, inCoverage, pick, toNum, toYm } from "@/lib/odcloud-rows";

/**
 * 15099989(월별 국적별 외국인 입국자) 원천 → 월별 국가 목록.
 * 필드: 년, 월, 국적지역, 입국자수. 국민 미포함(외국인 입국 전용).
 * 각 월 배열은 입국자 수 내림차순. Top-N 절단은 표시 계층(컴포넌트) 소관.
 */
export function aggregateCountriesByMonth(
  rows: RawRow[],
): Record<string, CountryEntry[]> {
  const byMonth = new Map<string, Map<string, number>>();

  for (const r of rows) {
    const ym = toYm(r["년"], r["월"]);
    if (!inCoverage(ym)) continue;
    const country = String(pick(r, "국적지역") ?? "").trim();
    if (!country) continue;

    const m = byMonth.get(ym) ?? new Map<string, number>();
    m.set(country, (m.get(country) ?? 0) + toNum(pick(r, "입국자수")));
    byMonth.set(ym, m);
  }

  const out: Record<string, CountryEntry[]> = {};
  for (const [ym, m] of byMonth) {
    out[ym] = [...m.entries()]
      .map(([country, inbound]) => ({ country, inbound }))
      .sort((a, b) => b.inbound - a.inbound);
  }
  return out;
}
