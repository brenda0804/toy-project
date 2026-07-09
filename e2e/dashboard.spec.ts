import { expect, test } from "@playwright/test";

// Scenario 3: 달 클릭 → 국가·공항 상세 병렬 열림 / 갱신 / 닫힘
test("달을 클릭하면 상세가 열리고, 다른 달로 갱신되고, 닫힌다", async ({
  page,
}) => {
  await page.goto("/");

  // 차트 로드 대기 (범례)
  await expect(page.getByText("전월 대비 임계 초과")).toBeVisible();

  // 처음엔 상세 미선택 placeholder
  const placeholder = page.getByText(
    /달을 클릭하면 그 달의 국가별·공항별 상세가/,
  );
  await expect(placeholder).toBeVisible();

  // 차트의 한 지점을 클릭 → 상세 열림 (recharts는 hover로 활성화 후 클릭)
  const chart = page.locator("svg.recharts-surface").first();
  const box = (await chart.boundingBox())!;
  const clickAt = async (fx: number) => {
    const x = box.x + box.width * fx;
    const y = box.y + box.height * 0.5;
    await page.mouse.move(x, y);
    await page.waitForTimeout(200);
    await page.mouse.click(x, y);
  };
  await clickAt(0.72);

  // 상세(국가별 + 공항별) 병렬 표시
  await expect(page.getByText("국가별 입국자")).toBeVisible();
  await expect(page.getByText("공항만별 입·출국")).toBeVisible();
  await expect(page.getByText(/\d{4}년 \d{1,2}월 상세/)).toBeVisible();
  await expect(placeholder).toBeHidden();

  const firstTitle = await page
    .getByText(/\d{4}년 \d{1,2}월 상세/)
    .textContent();

  // 다른 달 클릭 → 상세 갱신
  await clickAt(0.28);
  await expect
    .poll(async () =>
      page.getByText(/\d{4}년 \d{1,2}월 상세/).textContent(),
    )
    .not.toBe(firstTitle);

  // 닫기 → placeholder 복귀
  await page.getByRole("button", { name: /상세 닫기/ }).click();
  await expect(placeholder).toBeVisible();
});
