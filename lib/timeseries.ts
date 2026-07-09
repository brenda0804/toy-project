import type { AnomalyTag, MonthPoint } from "@/types/dashboard";
import { ANOMALY_THRESHOLD, COVERAGE } from "@/config/odcloud";

/** odcloud 원천 행 (필드명이 데이터셋마다 조금씩 달라 느슨하게 받는다) */
export type RawRow = Record<string, unknown>;

/** 문자열/숫자 혼재 값을 숫자로 (콤마 제거) */
function toNum(v: unknown): number {
  if (typeof v === "number") return v;
  const n = Number(String(v ?? "").replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}

/** "2022-01" ~ 형식. 커버리지 판정은 문자열 비교로 충분(동일 포맷) */
function toYm(년: unknown, 월: unknown): string {
  const y = String(toNum(년));
  const m = String(toNum(월)).padStart(2, "0");
  return `${y}-${m}`;
}

function inCoverage(ym: string): boolean {
  return ym >= COVERAGE.start && ym <= COVERAGE.end;
}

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

    const dir = String(r["출입국 구분"] ?? "").trim();
    const val = toNum(r["출입국자 수"]);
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
