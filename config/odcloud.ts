// odcloud 오픈 API 설정 및 튜닝 상수

/** 오픈 API 데이터 커버리지 (2022-01~2023-04 스냅샷에 동결 — api-research.md) */
export const COVERAGE = { start: "2022-01", end: "2023-04" } as const;

/** 이상 판정 임계 변화율 (±25% 전월 대비). 튜닝 상수 — 실데이터 보고 조정 */
export const ANOMALY_THRESHOLD = 0.25;

/** 국가별 상세 표시 개수 (상위 N + 기타) */
export const COUNTRY_TOP_N = 10;

/** 사용 데이터셋 (id + uddi 경로 — api-research.md 확정) */
export const DATASETS = {
  timeseries: {
    id: "15099985",
    uddi: "uddi:f4ad1bd4-bd38-46f4-a94e-9589a9771990",
  },
  country: {
    id: "15099989",
    uddi: "uddi:77f84c3a-b756-4210-bd89-e308ed7b5cb7",
  },
  airport: {
    id: "15099993",
    uddi: "uddi:5c9a7ac8-2942-44df-ba1b-9c880bf00056",
  },
} as const;

export type DatasetKey = keyof typeof DATASETS;
