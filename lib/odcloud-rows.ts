import { COVERAGE_START } from "@/config/odcloud";

/** odcloud 원천 행 (필드명이 데이터셋마다 조금씩 달라 느슨하게 받는다) */
export type RawRow = Record<string, unknown>;

/** 문자열/숫자 혼재 값을 숫자로 (콤마 제거) */
export function toNum(v: unknown): number {
  if (typeof v === "number") return v;
  const n = Number(String(v ?? "").replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}

/** (년, 월) → "2022-01". 커버리지 판정은 동일 포맷 문자열 비교로 충분 */
export function toYm(년: unknown, 월: unknown): string {
  const y = String(toNum(년));
  const m = String(toNum(월)).padStart(2, "0");
  return `${y}-${m}`;
}

/** 데이터 시작월 이후만 통과(상한 없음 — 최신 데이터를 모두 표시) */
/** 데이터 시작월 이후만 통과(상한 없음 — 최신 데이터를 모두 표시) */
export function inCoverage(ym: string): boolean {
  return ym >= COVERAGE_START;
}

/**
 * 필드값을 읽되 공백 유무를 모두 허용한다.
 * odcloud uddi 버전에 따라 "출입국 구분"(옛) / "출입국구분"(신)처럼 공백이 달라짐.
 */
export function pick(row: RawRow, name: string): unknown {
  if (name in row) return row[name];
  return row[name.replace(/\s/g, "")];
}
