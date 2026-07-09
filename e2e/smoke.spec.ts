import { expect, test } from "@playwright/test";

test("home page loads", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("입출국 현황 대시보드");
  await expect(
    page.getByRole("heading", { name: "입출국 현황 대시보드" }),
  ).toBeVisible();
});
