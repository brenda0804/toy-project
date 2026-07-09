import type { AnomalyTag, MonthPoint } from "@/types/dashboard";
import { ANOMALY_THRESHOLD } from "@/config/odcloud";
import { type RawRow, inCoverage, pick, toNum, toYm } from "@/lib/odcloud-rows";

export type { RawRow };

/**
 * 15099985 원천 → 월별 입국·출국 총계.
 * 국민/외국인·승객/승무원 축은 모두 합산, "출입국 구분"으로 방향을 나눈다.
 * anomaly/MoM은 여기서 채우지 않는다(detectAnomalies 담당).
 */
export function aggregateTimeseries(rows: RawRow[]): MonthPoint[] {
  const acc = new Map<string, { inbound: number; outbound: number }>();

  for (const r of rows) {
    const ym = toYm(r["년"], r["월"]);
    if (!inCoverage(ym)) continue;

    const dir = String(pick(r, "출입국 구분") ?? "").trim();
    const val = toNum(pick(r, "출입국자 수"));
    const cur = acc.get(ym) ?? { inbound: 0, outbound: 0 };
    if (dir.includes("입국")) cur.inbound += val;
    else if (dir.includes("출국")) cur.outbound += val;
    acc.set(ym, cur);
  }

  return [...acc.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([ym, v]) => ({
      ym,
      label: ym.slice(2).replace("-", "."),
      inbound: v.inbound,
      outbound: v.outbound,
      inboundAnomaly: null,
      outboundAnomaly: null,
      inboundMoM: null,
      outboundMoM: null,
    }));
}

/** 변화율 → 태그. 첫 달(prev 없음)이나 prev 0이면 판정 불가 */
function classify(
  cur: number,
  prev: number | undefined,
): { mom: number | null; tag: AnomalyTag } {
  if (prev === undefined || prev === 0) {
    return { mom: null, tag: null };
  }
  const mom = (cur - prev) / prev;
  const tag: AnomalyTag =
    mom >= ANOMALY_THRESHOLD ? "up" : mom <= -ANOMALY_THRESHOLD ? "down" : null;
  return { mom, tag };
}

/**
 * 시계열 점들에 전월 대비 변화율·이상 태그를 채운다.
 * 입국·출국을 각각 독립적으로 판정한다.
 */
export function detectAnomalies(points: MonthPoint[]): MonthPoint[] {
  return points.map((p, i) => {
    const prev = points[i - 1];
    const inb = classify(p.inbound, prev?.inbound);
    const out = classify(p.outbound, prev?.outbound);
    return {
      ...p,
      inboundMoM: inb.mom,
      outboundMoM: out.mom,
      inboundAnomaly: inb.tag,
      outboundAnomaly: out.tag,
    };
  });
}
