# learnings — 입출국 현황 대시보드

구현 중 예상과 달랐던 것·우회한 것만 기록. Compound 정신.

## Task 실행 순서
plan.md 순서(1→2→3→4→5→6) 그대로. 재정렬 없음.

---
---
category: tooling
applied: not-yet
---
## Preview MCP가 세션 루트에 묶여 toy-project를 못 띄움

**상황**: Task 2 walking skeleton 브라우저 검증(Step 3). `preview_start`가 세션 primary cwd(`D:\code\클로드 세션용`)에서 dev 서버를 띄워, 실제 프로젝트(`D:\강의\toy-project`)가 아니라 그 폴더의 다른 todo 앱(Next 16.2.9)을 서빙했다. 내가 만든 `toy-project/.claude/launch.json`은 무시됨.
**판단**: preview MCP 포기. `bun run dev`(PORT=3100)를 Bash 백그라운드로 직접 띄우고, ① API는 `curl /api/dashboard`로, ② 차트는 로컬 playwright로 스크린샷·단언해 검증. `npx playwright install chromium` 선행 필요했다.
**다시 마주칠 가능성**: 높음 — 이 세션은 작업 대상 repo가 세션 cwd 밖(`D:\강의\`)이라, 이후 모든 브라우저 검증은 같은 우회가 필요.

---
category: tooling
applied: rule
---
## Vitest가 Playwright e2e 스펙을 잡아 실패

**상황**: Step 3, `bun run test` 전체 실행 시 `e2e/smoke.spec.ts`가 Vitest에 수집돼 test API 불일치로 파일 레벨 실패(테스트 케이스는 6/6 통과였음).
**판단**: `vitest.config.ts` exclude에 `e2e/**` 추가. Playwright는 `test:e2e`가 따로 담당. 기존 config 누락이었고 즉시 반영.
**다시 마주칠 가능성**: 낮음 — 한 번 고치면 끝. 단 새 프로젝트 스캐폴딩 시 재발 가능해 config 기본값으로 둘 만함.

---
category: spec-ambiguity
applied: not-yet
---
## 이상 판정: 리오프닝 급증기라 MoM ±25%가 전부 "급증"

**상황**: Step 3 실데이터 검증. 16개월 중 7개월이 이상으로 잡혔고 **전부 up(급증)**, down은 0건. 2022년 리오프닝 상승 추세가 지배적이라 단순 전월 대비 %는 상승만 잡는다(api-research가 예고한 문제).
**판단**: walking skeleton은 정상 동작이므로 그대로 진행. 임계값·판정 방식(추세 보정/전년동월 대비)은 plan 미결정 항목으로 남겨 상세까지 붙인 뒤 튜닝. 사용자 판단 필요 지점.
**다시 마주칠 가능성**: 중간 — 추세가 강한 시계열 이상탐지에서 반복되는 함정.

---
category: tooling
applied: discarded
---
## recharts 커스텀 dot 타입 + jsdom 한계

**상황**: Step 3. recharts `dot` 렌더러 prop의 `key`가 React19 `Key`(bigint 포함)라 좁은 타입과 충돌(빌드 실패). 또 jsdom(폭 0)에선 ResponsiveContainer가 차트 내부를 렌더 안 해 축·마커·툴팁 단위테스트 불가.
**판단**: dot param `key?: Key | null`로 맞춤. 단위테스트는 결정적 DOM(범례)+순수 함수(anomalyColor)만, 차트 내부는 playwright로 검증. 일회성 처리라 discarded.
**다시 마주칠 가능성**: 낮음.

---
category: tooling
applied: not-yet
---
## recharts 차트 onClick state에는 activePayload가 없다

**상황**: Task 6 달 클릭 연동. 차트 클릭이 상세를 안 열어 임시 로그로 state를 확인하니, LineChart `onClick` 콜백 state에 `activePayload`가 **없고** `activeLabel`/`activeIndex`만 있었다(툴팁 hover는 정상). 또 클릭은 hover로 카테고리가 활성화된 뒤에만 인덱스가 잡힌다(playwright는 move→click 순서 필요).
**판단**: `activeIndex`로 `points[idx].ym`을 찾도록 변경. e2e도 hover→click으로 작성.
**다시 마주칠 가능성**: 중간 — recharts 클릭 연동 시 반복될 함정.

---
category: code-review
applied: not-yet
---
## React key를 형제 중 하나에만 주면 remount가 안 될 수 있다

**상황**: 코드리뷰 Suggestion(달 전환 시 국가 "더보기" 확장 상태 잔존) 수정. 처음엔 상세 그리드 `<div key={selectedYm}>`에만 key를 줬는데, 형제(헤더 div)는 무키라 React가 리마운트를 안 해 상태가 유지됐다.
**판단**: key를 부모(page)에서 `<DetailPanel key={selectedYm}>`로 올려 컴포넌트 전체를 리마운트 → useState 리셋. 확장→닫기→재선택으로 브라우저 검증.
**다시 마주칠 가능성**: 중간 — "특정 상태만 리셋하고 싶을 때 key를 안쪽에 부분 적용"하는 실수는 재발 가능. 형제는 all-or-nothing keying.

---
category: code-review
applied: not-yet
---
## 불변규칙3(공항↔시계열 정합)은 실데이터로도 정확히 성립

**상황**: 코드리뷰 Important — plan이 요구한 "공항 입국 합 = 시계열 입국 총계" 단언이 테스트에 없었음.
**판단**: ① 공유 fixture 단위테스트로 구조 정합을 잠그고 ② 실데이터 3개월(2022-01/10, 2023-04)에서 **차이 0.00%** 확인. 두 원천(15099985/15099993)이 국민+외국인 동일 기준으로 완전 정합. 국가별(외국인만)은 별도 기준이라 정합 대상 아님(라벨로 명시).
**다시 마주칠 가능성**: 낮음(이 데이터 특정) — 단, 교차 데이터셋 정합은 항상 실증으로 확인할 가치.
