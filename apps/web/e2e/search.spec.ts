import { expect, test } from "@playwright/test";

test("typing in the search box updates the URL and shows results", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search the dictionary" }).fill("neko");
  await page.waitForURL(/\/search\?q=neko$/);
  await expect(page.locator('a[href*="&id="]').first()).toBeVisible();
});

test("a result opens the word page with its kanji", async ({ page }) => {
  await page.goto("/search?q=neko");
  await page.locator('a[href*="&id="]').first().click();
  await expect(page).toHaveURL(/\/search\?q=.*&id=\d+/);
  await expect(page.getByText("猫").first()).toBeVisible();
});

test("a kanji query opens the kanji details", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search the dictionary" }).fill("猫 #kanji");
  await page.waitForURL(/\/search\?k=%E7%8C%AB$/);
});

test("a misspelled word still finds its entry (manakemono → namakemono)", async ({ page }) => {
  await page.goto("/search?q=manakemono");
  await expect(page.locator('a[href*="&id="]').first()).toBeVisible();
});
