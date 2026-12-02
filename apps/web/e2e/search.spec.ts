import { expect, test } from "@playwright/test";

test("typing in the search box updates the URL and shows results", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search the dictionary" }).fill("neko");
  await page.keyboard.press("Enter");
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
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/search\?k=%E7%8C%AB$/);
});

test("several kanji in a kanji query are all listed, the first open", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("searchbox", { name: "Search the dictionary" }).fill("梅香 #kanji");
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/search\?k=%E6%A2%85&ks=%E6%A2%85%E9%A6%99$/);
  await expect(page.locator('a[href*="k=%E9%A6%99"]').first()).toBeVisible();
});

test("a misspelled word still finds its entry (manakemono → namakemono)", async ({ page }) => {
  await page.goto("/search?q=manakemono");
  await expect(page.locator('a[href*="&id="]').first()).toBeVisible();
});

test("suggestions of words starting with the typed reading appear while typing, without a search", async ({
  page,
}) => {
  await page.goto("/");
  const box = page.getByRole("searchbox", { name: "Search the dictionary" });
  await box.pressSequentially("neko", { delay: 50 });
  const suggestion = page.locator("form button").filter({ hasText: "ねこ" }).first();
  await expect(suggestion).toBeVisible();
  expect(new URL(page.url()).search).toBe("");
  await suggestion.click();
  await page.waitForURL(/\/search\?q=.*&id=\d+/);
});

test("a ?kanji= link opens that kanji", async ({ page }) => {
  await page.goto("/search?kanji=%E7%8C%AB");
  await page.waitForURL(/\/search\?k=%E7%8C%AB$/);
  await expect(page.getByText("猫").first()).toBeVisible();
});

test("Enter opens the first suggestion while the list is shown", async ({ page }) => {
  await page.goto("/");
  const box = page.getByRole("searchbox", { name: "Search the dictionary" });
  await box.pressSequentially("neko", { delay: 50 });
  await expect(page.locator("form button").filter({ hasText: "ねこ" }).first()).toBeVisible();
  await box.press("Enter");
  await page.waitForURL(/\/search\?q=.*&id=1467640$/);
});
