import { DATASETS, type DatasetKey } from "@/config/odcloud";
import type { RawRow } from "@/lib/odcloud-rows";

// 서버 전용: API_KEY(serviceKey)는 브라우저에 노출되면 안 된다.
// 이 모듈은 라우트 핸들러/서버에서만 import 한다.

const BASE = `https://${process.env.BASE_URL ?? "api.odcloud.kr/api"}`;
const OAS = "https://infuser.odcloud.kr/oas/docs";

/**
 * 데이터셋의 "최신" uddi를 OAS에서 동적으로 해석한다.
 * odcloud는 파일이 갱신될 때마다 새 uddi를 만들고 옛 endpoint는 동결시키므로,
 * OAS paths의 마지막 항목이 가장 최신 스냅샷이다. (하드코딩하면 매달 낡음)
 * 실패 시 config의 고정 uddi로 폴백.
 */
async function resolveLatestUddi(key: DatasetKey): Promise<string> {
  const { id, uddi: fallback } = DATASETS[key];
  try {
    const res = await fetch(`${OAS}?namespace=${id}/v1`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return fallback;
    const json = (await res.json()) as { paths?: Record<string, unknown> };
    const paths = Object.keys(json.paths ?? {});
    const last = paths.at(-1); // 최신 스냅샷
    const seg = last?.split("/").pop(); // "uddi:...."
    return seg ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * odcloud 데이터셋 전량을 한 번에 받아 raw 행 배열로 반환한다.
 * 최신 uddi를 자동 선택하므로 시점이 지나도 최신 데이터를 받는다.
 */
export async function fetchDataset(key: DatasetKey): Promise<RawRow[]> {
  const { id } = DATASETS[key];
  const serviceKey = process.env.API_KEY;
  if (!serviceKey) throw new Error("API_KEY 환경변수가 설정되지 않았습니다");

  const uddi = await resolveLatestUddi(key);
  const url =
    `${BASE}/${id}/v1/${uddi}` +
    `?serviceKey=${encodeURIComponent(serviceKey)}&page=1&perPage=20000`;

  const res = await fetch(url, { next: { revalidate: 86400 } });
  if (!res.ok) {
    throw new Error(`odcloud ${id} 응답 실패: ${res.status}`);
  }
  const json = (await res.json()) as { data?: RawRow[] };
  return json.data ?? [];
}
