# 입출국 현황 대시보드 구현 계획

> 근거: [spec.md](./spec.md), [wireframe.html](./wireframe.html), [api-research.md](./api-research.md) (2026-07-09 확정)
> 이 문서는 plan만 담는다 — 구현은 `/execute-plan 입출국-대시보드`에서.

## 아키텍처 결정

| 결정 | 선택 | 이유 |
|---|---|---|
| 차트 라이브러리 | **Recharts (shadcn Chart)** | 기존 shadcn/ui 시스템·테마·툴팁·onClick과 자연스럽게 통합. 달 클릭/이상 마커/hover 요구를 표준 API로 충족. (2026-07-09 사용자 확정) |
| API 키 보호 | **서버 라우트 핸들러 프록시** (`app/api/dashboard`) | odcloud `serviceKey`는 서버 전용 비밀(.env `API_KEY`). 브라우저에 노출 금지 → 클라이언트는 내부 라우트만 호출 |
| 데이터 적재 방식 | **3종 전량을 한 번에 받아 단일 payload로 반환** | 오픈 API가 2022-01~2023-04로 동결·소규모(총계 128행 / 국적 3,053행 / 공항 1,144행). 월별 재요청 불필요 → 상세는 클라이언트에서 월 기준 슬라이스 |
| 이상 판정 | **전월 대비 변화율 임계(방향별 독립)** | spec Scenario 2 확정 방식. 임계값은 튜닝 상수(config), 첫 달 제외 |
| 레이어 순서 | `types → config → lib → services → hooks → components → app` | CLAUDE.md Architecture 규약(역방향 의존 금지) |

## 인프라 리소스

| 리소스 | 유형 | 선언 위치 | 생성 Task |
|---|---|---|---|
| `API_KEY` (odcloud Decoding 키, 64자) | Env var | `.env` (이미 존재) | Task 2에서 소비 (신규 생성 아님) |

> 서버 라우트에서만 참조. `NEXT_PUBLIC_` 접두사 금지(클라이언트 노출 방지).

## 데이터 모델

### MonthPoint (시계열 한 점)
- `ym` (required) — `"2022-01"` 형식
- `label` — `"22.01"` 축 표기
- `inbound` / `outbound` — 그 달 입국·출국 총계(국민+외국인, 승객+승무원 합산)
- `inboundAnomaly` / `outboundAnomaly` — `'up' | 'down' | null`
- `inboundMoM` / `outboundMoM` — 전월 대비 변화율(첫 달은 `null`)

### CountryEntry (국가별 상세 — 외국인 입국 전용)
- `country` (required) — 국적지역명
- `inbound` — 그 달 **외국인** 입국자 수 (15099989는 외국인 국적별만 제공 — 국민 미포함)

> ⚠️ **집계 기준 비대칭**: 시계열 `inbound`(15099985) = 국민+외국인, 공항 `inbound`(15099993) = 국민+외국인이지만, 국가별 `inbound`(15099989) = **외국인만**. 따라서 국가별 상세 합은 시계열 입국 총계보다 항상 작다(국민 제외분). 드릴다운을 **병렬(parallel)**로 설계한 이유(api-research 확정)와 일치 — 국가별은 시계열의 분해가 아니라 "외국인 국적 구성"을 보여주는 별도 뷰. UI에 **"외국인 입국 기준"** 라벨로 명시한다.

### AirportEntry (공항별 상세 — 입·출국)
- `airport` (required) — 공항만명
- `inbound` / `outbound` — 그 달 입국·출국 인원

### DashboardData (단일 payload)
- `coverage` — `{ start: "2022-01", end: "2023-04" }`
- `timeseries` → MonthPoint[] (16개)
- `countriesByMonth` — `Record<ym, CountryEntry[]>` (내림차순 정렬)
- `airportsByMonth` — `Record<ym, AirportEntry[]>` (입출국 합 내림차순)

## 필요 스킬

| 스킬 | 적용 Task | 용도 |
|---|---|---|
| `shadcn` | 2, 3, 4, 5 | `chart`(recharts 동반 설치), `skeleton` 컴포넌트 add. 현재 `components/ui`에 chart·skeleton 없음 |
| `next-best-practices` | 2, 3 | Next 16 Route Handler, 서버/클라이언트 경계, `fetch` 캐시 |
| `vercel-react-best-practices` | 2, 6 | 데이터 훅, RSC/CC 분리, 상태 관리 패턴 |
| `vercel-composition-patterns` | 6 | 상세 패널 합성(선택 상태 끌어올리기) |
| `web-design-guidelines` | 2, 4, 5, 6 | 시각 마감(범례·강조·밀도) |

## 영향 받는 파일

| 파일 경로 | 변경 유형 | 관련 Task |
|---|---|---|
| `types/dashboard.ts` | New | 1 |
| `config/odcloud.ts` | New | 1 |
| `lib/timeseries.ts` / `.test.ts` | New | 1 |
| `lib/aggregate-country.ts` / `.test.ts` | New | 4 |
| `lib/aggregate-airport.ts` / `.test.ts` | New | 5 |
| `services/odcloud.ts` | New | 2 (4,5에서 확장) |
| `app/api/dashboard/route.ts` | New | 2 (4,5에서 확장) |
| `hooks/use-dashboard.ts` | New | 2 (3에서 확장) |
| `components/dashboard/timeseries-chart.tsx` / `.test.tsx` | New | 2 (6에서 확장) |
| `components/dashboard/dashboard-states.tsx` | New | 3 |
| `components/dashboard/country-detail.tsx` / `.test.tsx` | New | 4 |
| `components/dashboard/airport-detail.tsx` / `.test.tsx` | New | 5 |
| `components/dashboard/detail-panel.tsx` | New | 6 |
| `components/ui/chart.tsx`, `components/ui/skeleton.tsx` | New (shadcn add) | 2, 3 |
| `app/page.tsx` | Modify | 2 (3,6에서 확장) |

## Tasks

### Task 1: 원천 응답 → 월별 시계열 집계 + 이상 판정 (순수 lib)

- **담당 시나리오**: Scenario 1 (데이터 규칙 부분), Scenario 2 (full — 이상 판정 규칙)
- **크기**: M (4 파일)
- **의존성**: None
- **참조**:
  - `api-research.md` — 15099985 실응답 필드(`년`,`월`,`국민 외국인 구분`,`승객 승무원 구분`,`출입국 구분`,`출입국자 수`)
- **구현 대상**:
  - `types/dashboard.ts`
  - `config/odcloud.ts` (dataset id·uddi, `COVERAGE`, `ANOMALY_THRESHOLD=0.25`, `COUNTRY_TOP_N=10`)
  - `lib/timeseries.ts` (`aggregateTimeseries(rows)`, `detectAnomalies(points)`)
  - `lib/timeseries.test.ts`
- **수용 기준**:
  - [ ] 15099985 형식 sample rows → 2022-01~2023-04 **16개** MonthPoint 반환
  - [ ] 각 점의 `inbound`/`outbound`가 국민+외국인·승객+승무원 합산과 일치
  - [ ] 커버리지 밖(예: 2023-05) 행이 섞여 있어도 결과에 포함되지 않음
  - [ ] 전월 대비 +25% 이상 → `'up'`, -25% 이하 → `'down'`, 임계 이내 → `null`
  - [ ] 첫 달(2022-01)의 anomaly는 항상 `null`(전월 없음)
  - [ ] 입국·출국이 각각 독립 판정(한 방향만 이상 가능)
- **검증**: `bun run test -- timeseries`

---

### Task 2: 월별 입출국 시계열이 실제 데이터로 화면에 뜬다 (walking skeleton)

- **담당 시나리오**: Scenario 1 (full), Scenario 2 (강조·hover 표시)
- **크기**: M (5 파일 + shadcn add)
- **의존성**: Task 1 (집계·이상 판정 결과 사용)
- **참조**:
  - `shadcn` — `chart`, `skeleton` add (recharts 설치 동반)
  - `next-best-practices` — Route Handler, 서버 전용 fetch
  - `api-research.md` — odcloud 엔드포인트/`serviceKey` 쿼리 방식, uddi 경로
- **구현 대상**:
  - `services/odcloud.ts` (`fetchDataset(id)` — 서버 전용, `API_KEY` 사용)
  - `app/api/dashboard/route.ts` (15099985 fetch → Task1 집계 → `{coverage, timeseries}` 반환)
  - `hooks/use-dashboard.ts` (`/api/dashboard` 호출, `{data, loading, error}`)
  - `components/dashboard/timeseries-chart.tsx` (Recharts, 입·출국 2계열, 이상 달 마커, hover 툴팁에 값·전월대비%)
  - `components/dashboard/timeseries-chart.test.tsx`
  - `app/page.tsx` (조립)
- **수용 기준**:
  - [ ] 로드 완료 시 x축에 16개월(2022.01~2023.04) 라벨이 표시된다
  - [ ] "입국"·"출국" 두 계열이 색·범례로 구분되어 그려진다
  - [ ] 이상(`up`/`down`) 판정 달이 정상 달과 시각적으로 구별된다
  - [ ] 급증(`up`)과 급감(`down`)이 서로 다른 색/마커로 구분된다
  - [ ] 강조된 달에 hover/포커스 → 그 달 값과 전월 대비 %가 보인다
  - [ ] 화면 어디에도 커버리지 밖 월이 없고 기준 기간(2022.01–2023.04)이 표기된다
- **검증**:
  - `bun run test -- timeseries-chart` (fixture 주입, 계열/마커/툴팁 DOM 단언)
  - `bun run build`
  - Browser MCP — `/`로 이동, 16개 x축·2계열·이상 마커 확인, 증거 `artifacts/입출국-대시보드/evidence/task-2.png`

---

### Checkpoint: Tasks 1–2 이후
- [ ] `bun run test` 통과
- [ ] `bun run build` 성공
- [ ] 실제 odcloud 데이터로 시계열+이상강조가 브라우저에서 end-to-end 동작(상세는 아직 없음)

---

### Task 3: 로딩 / 조회 실패 / 다시 시도 상태 (Scenario 6)

- **담당 시나리오**: Scenario 6 (로딩·조회 실패·다시 시도 — "빈 상세" 항목은 Task 6 소관)
- **크기**: S/M (3 파일: 신규 1 + 수정 2)
- **의존성**: Task 2 (훅·페이지 존재)
- **참조**:
  - `shadcn` — `skeleton`
  - `web-design-guidelines` — 빈/에러 상태 표현
- **구현 대상**:
  - `components/dashboard/dashboard-states.tsx` (스켈레톤 + 에러 카드 + "다시 시도")
  - `hooks/use-dashboard.ts` (Modify — `retry()` 노출)
  - `app/page.tsx` (Modify — loading/error 분기)
- **수용 기준**:
  - [ ] 로딩 중 차트·상세 자리에 스켈레톤이 나타난다
  - [ ] 조회 실패 시 에러 안내 문구와 "다시 시도" 수단이 표시된다
  - [ ] "다시 시도" → 재요청이 발생하고 성공 시 대시보드가 렌더된다
- **검증**:
  - `bun run test -- dashboard-states` (fetch mock으로 loading→error→retry→success 전이 단언)
  - `bun run build`

---

### Task 4: 국가별(입국) 상세 (Scenario 4)

- **담당 시나리오**: Scenario 4 (full)
- **크기**: M (lib 2 + component 2 + route/services 확장)
- **의존성**: Task 2 (payload·페이지)
- **참조**:
  - `api-research.md` — 15099989 필드(`년`,`월`,`국적지역`,`입국자수`), uddi
- **구현 대상**:
  - `lib/aggregate-country.ts` / `.test.ts` (월별 국적 집계 → 내림차순, Top-N + 기타)
  - `services/odcloud.ts` (Modify — 15099989 fetch 추가)
  - `app/api/dashboard/route.ts` (Modify — `countriesByMonth` 추가)
  - `components/dashboard/country-detail.tsx` / `.test.tsx` (순위·국가명·수치 + 상대 크기 막대 — wireframe minibar)
- **수용 기준**:
  - [ ] 선택 달의 국가별 입국자 수가 내림차순으로 표시된다
  - [ ] 상위 10개국이 보이고 나머지는 "기타"로 묶이거나 더보기로 확장된다
  - [ ] 각 항목에 국가명과 입국자 수가 함께 표시된다
  - [ ] "외국인 입국 기준"임이 드러난다(출국 국가별 없음 / 국민 미포함)
- **검증**: `bun run test -- aggregate-country country-detail`

---

### Task 5: 공항만별(입·출국) 상세 (Scenario 5)

- **담당 시나리오**: Scenario 5 (full)
- **크기**: M (lib 2 + component 2 + route/services 확장)
- **의존성**: Task 2 (payload·페이지)
- **참조**:
  - `api-research.md` — 15099993 필드(`년`,`월`,`공항만`,`국민외국인`,`입국출국`,`출입국자수`), uddi
- **구현 대상**:
  - `lib/aggregate-airport.ts` / `.test.ts` (월별 공항 집계 → 입·출국 분리, 입출국 합 내림차순)
  - `services/odcloud.ts` (Modify — 15099993 fetch 추가)
  - `app/api/dashboard/route.ts` (Modify — `airportsByMonth` 추가)
  - `components/dashboard/airport-detail.tsx` / `.test.tsx` (공항명·입출국 수치 + 상대 크기 막대: 입=채움·출=테두리 — wireframe minibar)
- **수용 기준**:
  - [ ] 선택 달의 공항만별 값이 입국·출국 두 방향으로 표시된다
  - [ ] 각 항목에 공항만명과 입·출국 수치가 함께 보인다
  - [ ] 입출국 합계 내림차순으로 정렬되어 주요 공항이 위에 온다
  - [ ] (불변규칙3) 선택 달의 공항 입국 합이 시계열 그 달 입국 총계와 동일 기준(국민+외국인)으로 정합한다 — 방향·집계 기준이 어긋나지 않음
- **검증**: `bun run test -- aggregate-airport airport-detail` (공항 입국 합 = 시계열 입국 총계 정합 단언 포함)

---

### Task 6: 달 클릭 → 국가·공항 상세 병렬 열림/갱신/닫힘 (Scenario 3)

- **담당 시나리오**: Scenario 3 (full)
- **크기**: M (container 1 + 차트/페이지 수정)
- **의존성**: Task 4, Task 5 (상세 뷰), Task 2 (차트 onClick)
- **참조**:
  - `vercel-composition-patterns` — 선택 상태 끌어올리기
  - `wireframe.html` — Screen 1 배치(컴팩트 차트 + 선택 달 강조 + 좌우 분할 → 모바일 스택)
- **구현 대상**:
  - `components/dashboard/detail-panel.tsx` (선택 달의 country-detail + airport-detail 병렬 / 미선택 시 "달을 클릭하세요" placeholder 카드 — wireframe Screen 0)
  - `components/dashboard/timeseries-chart.tsx` (Modify — `onMonthClick`, 선택 달 구분 표시)
  - `app/page.tsx` (Modify — `selectedYm` 상태, 열림/닫힘)
- **수용 기준**:
  - [ ] 정상 달을 포함해 어떤 달이든 클릭하면 상세가 열린다
  - [ ] 상세에 선택 연월이 명시된다(예: "2022년 10월")
  - [ ] 국가별·공항별 상세가 한 화면에서 동시에 보인다
  - [ ] 다른 달 클릭 → 상세가 그 달로 갱신된다
  - [ ] 상세가 열려도 차트는 유지되고 선택 달이 차트에서 구분된다
  - [ ] 상세 데이터가 비면 그 영역에 "데이터 없음"이 표시된다
- **검증**:
  - `bun run test -- detail-panel`
  - `bun run test:e2e` — 달 클릭→상세 열림→다른 달→갱신→닫힘 플로우
  - Browser MCP — 증거 `artifacts/입출국-대시보드/evidence/task-6.png`

---

### Checkpoint: Tasks 3–6 이후 (전체 완료)
- [ ] `bun run test` + `bun run test:e2e` 통과
- [ ] `bun run build` 성공
- [ ] spec 6개 시나리오가 브라우저에서 end-to-end 동작(랜딩→이상강조→달 클릭→병렬 상세→로딩/실패)
- [ ] 불변 규칙 3종 확인: 커버리지 경계 / 국가=외국인 입국만·공항=입출국(방향 비대칭) / 동일 기준(공항↔시계열) 정합 + 국가별은 "외국인 입국" 별도 기준으로 라벨링됨

---

## 미결정 항목 (구현 중 튜닝 — 변경 저비용)

- **이상 판정 임계값**: 기본 `±25%`. 16개월 실데이터로 몇 개 달이 잡히는지 보고 조정. (리오프닝 상승 추세라 급증이 과다 표시되면 상향 검토 — spec 미결정 항목과 동일)
- **국가 Top N**: 기본 `10 + 기타`. 화면 밀도 보고 조정.
- **공항 정렬 기준**: 입출국 합 내림차순(기본). 필요 시 입국 기준으로 변경 가능.
