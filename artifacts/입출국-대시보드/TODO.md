# 다음 할 일 — 입출국 현황 대시보드

## 지금까지
- `/idea-refine` 완료 → [idea.md](./idea.md) 저장됨
- 방향: 종합 대시보드가 아니라 **이상탐지(급증/급감) 중심** + 클릭 시 국가별/공항별 breakdown

## 다음 순서

### 1. API 조사 (가장 먼저, spec 작성 전에) — ✅ 조사 완료 → [api-research.md](./api-research.md)
- [x] 공공데이터포털에서 입출국 통계 데이터셋 후보 검색 (법무부 출입국심사 시리즈 #2~#8 전수 매핑)
- [x] 각 후보가 **국가별 / 공항별 / 월별** granularity를 지원하는지 확인
- [x] 발급 키로 실제 API 스모크 테스트 (odcloud, serviceKey 쿼리 방식) — 키 유효 확인
- **확정 결과**:
  - 3축 동시 교차 API 없음 → 월 축 공유 2슬라이스(월×국적 `15099989`, 월×공항 `15099993`) + 총계 `15099985`
  - 드릴다운 = **병렬 구조** 확정 / 국적 드릴다운 = **입국 한정** 확정(월별 국적별 출국 API 없음)
- [x] 활용신청 3종 완료 → 발급 키로 **정상 응답 검증 완료** (실응답 필드명·페이징 확인)
- [x] **데이터 소스 = 오픈 API 확정** (커버리지 2022-01~2023-04 16개월 감수)
- ✅ **Step 1 완료.** 남은 유의점: 오픈 API 데이터가 리오프닝 급증기 → 이상탐지는 추세 보정 필요(spec에서 결정)

### 2. write-spec — ✅ 완료 → [spec.md](./spec.md)
- 확정: 메인=입국·출국 2라인 / 이상=전월 대비 변화율 임계(방향별 독립) / 모든 달 클릭 가능 / 상세=국가별(입국)+공항별(입출국) 병렬
- 미결정(→ 구현 튜닝): 임계 %값(제안 ±25%), 국가 Top N(제안 10)
- 상세 배치는 다음 단계(wireframe)에서 결정

### 3. `/sketch-wireframe` — ✅ 완료 → [wireframe.html](./wireframe.html)

### 4. `/draft-plan` — ✅ 완료 → [plan.md](./plan.md)
- plan-reviewer 검토 반영(집계 기준 비대칭 등)

### 5. `/execute-plan` — ✅ 완료 → [learnings.md](./learnings.md)
- Task 1~6 전부 구현·커밋 (브랜치 `feat/entry-exit-dashboard`)
- 23 단위테스트 + 2 e2e 통과, `bun run build` 성공
- code-reviewer APPROVE, 리뷰 반영 커밋 완료
- 남은 것: 브랜치 머지(사용자 결정), 이상 임계값 튜닝(미결정)

## 참고
- 기술 스택: 이 repo(Next.js + shadcn/ui, preset `b39POmjB2` 적용됨) 그대로 사용
- 산출물 위치: `artifacts/입출국-대시보드/`
