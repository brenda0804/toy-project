// odcloud 오픈 API 설정 및 튜닝 상수

/** 데이터 시작월(오픈 API 최소). 상한은 두지 않고 실제 데이터 범위를 따른다. */
export const COVERAGE_START = "2022-01";

/** 이상 판정 임계 변화율 (±25% 전월 대비). 튜닝 상수 — 실데이터 보고 조정 */
export const ANOMALY_THRESHOLD = 0.25;

/** 국가별 상세 표시 개수 (상위 N + 기타) */
export const COUNTRY_TOP_N = 10;

/**
 * 사용 데이터셋 (id + 폴백 uddi).
 * 실제 uddi는 services에서 OAS로 매번 최신을 해석한다.
 * 여기 uddi는 OAS 조회 실패 시 폴백일 뿐 — 최신값으로 유지(2026-06 기준).
 */
export const DATASETS = {
  timeseries: {
    id: "15099985",
    uddi: "uddi:b48544c9-6bde-4dbe-b5cb-f876b9944da8",
  },
  country: {
    id: "15099989",
    uddi: "uddi:f9786986-6f93-4f1d-bcda-d45b9171d251",
  },
  airport: {
    id: "15099993",
    uddi: "uddi:ce3e1c97-378d-4e99-a011-8925596f5982",
  },
} as const;

export type DatasetKey = keyof typeof DATASETS;
