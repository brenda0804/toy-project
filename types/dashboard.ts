// 입출국 현황 대시보드 도메인 타입

/** 이상 판정 태그: 급증 / 급감 / 정상(null) */
export type AnomalyTag = "up" | "down" | null;

/** 월별 시계열 한 점 (입국·출국 총계 = 국민+외국인, 승객+승무원 합산) */
export interface MonthPoint {
  /** "2022-01" 형식 */
  ym: string;
  /** 축 표기 "22.01" */
  label: string;
  inbound: number;
  outbound: number;
  inboundAnomaly: AnomalyTag;
  outboundAnomaly: AnomalyTag;
  /** 전월 대비 변화율 (0.54 = +54%). 첫 달은 null */
  inboundMoM: number | null;
  outboundMoM: number | null;
}

/** 국가별 상세 — 외국인 입국 전용(15099989는 외국인 국적별만 제공, 국민 미포함) */
export interface CountryEntry {
  country: string;
  inbound: number;
}

/** 공항만별 상세 — 입·출국(국민+외국인) */
export interface AirportEntry {
  airport: string;
  inbound: number;
  outbound: number;
}

/** 대시보드 단일 payload */
export interface DashboardData {
  coverage: { start: string; end: string };
  timeseries: MonthPoint[];
  countriesByMonth: Record<string, CountryEntry[]>;
  airportsByMonth: Record<string, AirportEntry[]>;
}
