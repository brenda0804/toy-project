import { DATASETS, type DatasetKey } from "@/config/odcloud";
import type { RawRow } from "@/lib/odcloud-rows";

// 서버 전용: API_KEY(serviceKey)는 브라우저에 노출되면 안 된다.
// 이 모듈은 라우트 핸들러/서버에서만 import 한다.

const BASE = `https://${process.env.BASE_URL ?? "api.odcloud.kr/api"}`;

/**
 * odcloud 데이터셋 전량을 한 번에 받아 raw 행 배열로 반환한다.
 * 오픈 API가 2022-01~2023-04로 동결·소규모라 perPage 한 번으로 충분(최대 3,053행).
 */
export async function fetchDataset(key: DatasetKey): Promise<RawRow[]> {
  const { id, uddi } = DATASETS[key];
  const serviceKey = process.env.API_KEY;
  if (!serviceKey) throw new Error("API_KEY 환경변수가 설정되지 않았습니다");

  const url =
    `${BASE}/${id}/v1/${uddi}` +
    `?serviceKey=${encodeURIComponent(serviceKey)}&page=1&perPage=10000`;

  // 동결 데이터라 하루 캐시
  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) {
    throw new Error(`odcloud ${id} 응답 실패: ${res.status}`);
  }
  const json = (await res.json()) as { data?: RawRow[] };
  return json.data ?? [];
}
